import copy, hashlib, json, math, os, re, sys, time
import scipy.sparse as sp
from jax.flatten_util import ravel_pytree
from lean import *
import lean

F32 = np.float32
RELS = ("calls", "shows", "types", "uses", "opens", "asks")
WHO = {"calls": ("function", "hook", "class", "component", "value"), "shows": ("component", "page", "value"), "types": ("type", "class"),
       "uses": ("function", "hook", "class", "component", "value", "type", "page"), "opens": ("page",), "asks": ("api",)}
EVIDENCE = ("its name is in the words around", "its name is like the asker's", "it lives nearby", "its name is in the address", "these words were around it before",
            "askers like this used it before", "places like this used it before", "this file already uses it", "this folder already uses it", "it is in the same file",
            "it is private to another file", "it is used a lot", "the old network saw them together", "it means the same", "this file already uses its file")
NF, HEADS, BATCH, TOP, REST = len(EVIDENCE), 3, 128, 64, 32
FOLDS = 4


def md5(*a):
    return int(hashlib.md5("|".join(map(str, a)).encode()).hexdigest()[:12], 16)


def split(t):
    return [w.lower() for w in re.findall(r"[A-Z]+(?![a-z])|[A-Z]?[a-z]+|\d+", t) if len(w) > 1]


def unit(m):
    n = np.sqrt(np.asarray(m.multiply(m).sum(1)).ravel()) if sp.issparse(m) else np.linalg.norm(m, axis=1)
    return (sp.diags((1 / np.maximum(1e-9, n)).astype(F32)) @ m).tocsr() if sp.issparse(m) else m / np.maximum(1e-9, n)[:, None]


# ------------------------------------------------------------------------- what the app is made of
class Book:
    """The app as the network sees it: one neuron for every part, and a connection for every place
    where one part leans on another. All of it is read from the code; none of it is made up here."""

    def __init__(self, app, old=None):
        self.parts = P = app["parts"]
        self.app, n = app, len(P)
        self.key = [f"{p['file']}#{p['name']}" for p in P]
        self.at = {k: i for i, k in enumerate(self.key)}
        self.word, add = {}, lambda ws: [self.word.setdefault(w, len(self.word)) for w in ws]
        for p in P:
            p["route"] = [w for w in split(p.get("at") or "") if w not in ("page", "api")]
            add((*p["words"], *p["place"], *p["route"]))
        for u in app["uses"]:
            add(u[3])
        for l in app["links"]:
            add((*l["near"], *split(l["route"])))
        df = np.ones(len(self.word))
        for p in P:
            for w in {*p["words"], *p["place"]}:
                df[self.word[w]] += 1
        self.idf = np.log(n / df).clip(0.2)
        self.names = self.bag([[*p["words"], *p["route"]] for p in P])
        self.places = self.bag([p["place"] for p in P])
        self.kind, self.out = np.array([p["kind"] for p in P]), np.array([p["exported"] for p in P])
        self.files = {f: i for i, f in enumerate(sorted({p["file"] for p in P}))}
        self.file = np.array([self.files[p["file"]] for p in P])
        folder = [f.rsplit("/", 1)[0] for f in self.files]
        self.folders = {f: i for i, f in enumerate(dict.fromkeys(folder))}
        self.folder = np.array([self.folders[f] for f in folder])
        self.may = np.stack([np.isin(self.kind, WHO[r]) for r in RELS])
        U = [u for u in app["uses"] if P[u[1]]["kind"] in WHO[u[2]]]
        self.rel, self.a, self.b = (np.array([v(u) for u in U]) for v in (lambda u: RELS.index(u[2]), lambda u: u[0], lambda u: u[1]))
        self.rows = self.context([(P[u[0]]["words"], P[u[0]]["place"], u[3], P[u[1]]["route"] if u[2] in ("opens", "asks") else []) for u in U])
        h = np.array([md5(self.key[u[0]], self.key[u[1]]) % 100 for u in U])
        self.exam, self.choose, self.learn = np.flatnonzero(h < 6), np.flatnonzero((h >= 6) & (h < 12)), np.flatnonzero(h >= 12)
        self.fold = h % FOLDS
        self.old = None
        if old:                          # word vectors the earlier network learned from this same code
            words, vec = old
            m = np.zeros((len(self.word), vec.shape[1]), F32)
            for i, w in enumerate(words):
                if w in self.word:
                    m[self.word[w]] = vec[i]
            self.old = unit(m)

    def bag(self, lists):
        """Each list of words as one row, rare words counting more, every row the same length."""
        r = [i for i, ws in enumerate(lists) for w in set(ws) if w in self.word]
        c = [self.word[w] for ws in lists for w in set(ws) if w in self.word]
        return unit(sp.csr_matrix((self.idf[c], (r, c)), (len(lists), len(self.word)), dtype=F32))

    def context(self, rows):
        """Who asks, where it is, the words around it, and the address asked for, if any."""
        return [self.bag(c) for c in (zip(*rows) if rows else [(), (), (), ()])]


class Recall:
    """What the counted connections say: which words, askers, places and files went with each part."""

    def __init__(self, book, rows, marks=None):
        b, n = book, len(book.parts)
        self.b = b
        one = sp.csr_matrix((np.ones(len(rows), F32), (b.b[rows], np.arange(len(rows)))), (n, len(rows)))
        who, where, near, _ = b.rows
        self.near, self.who, self.where = (unit(one @ m[rows]).T.tocsr() for m in (near, who, where))
        self.count = np.bincount(b.b[rows], minlength=n)
        ones, f = np.ones(len(rows), F32), b.file[b.a[rows]]
        self.uses = sp.csr_matrix((ones, (f, b.b[rows])), (len(b.files), n))
        self.beside = unit(sp.csr_matrix((ones, (b.folder[f], b.b[rows])), (len(b.folders), n)))
        self.leans = sp.csr_matrix((ones, (f, b.file[b.b[rows]])), (len(b.files), len(b.files)))
        # words that turn up in the same company mean the same: the 48 strongest patterns in the counts
        S = (unit(one @ (near[rows] + who[rows])) + 0.7 * b.names).tocsr()
        Q = np.random.default_rng(0).normal(size=(S.shape[1], 60)).astype(F32)
        for _ in range(3):
            Q, _ = np.linalg.qr(S.T @ np.linalg.qr(S @ Q)[0])
        U, s, W = np.linalg.svd(S @ Q, full_matrices=False)
        self.word = (Q @ W.T[:, :48]) / np.sqrt(np.maximum(1e-6, s[:48]))
        self.part = unit(U[:, :48] * np.sqrt(s[:48]))
        self.names, self.places = b.names.T.tocsr(), b.places.T.tocsr()
        if b.old is not None:
            self.old = unit(b.names @ b.old)

        # the ways to get from one thing in the app to another, for the neurons it grows itself
        m, f = len(b.files), b.file
        pp = sp.csr_matrix((ones, (np.maximum(0, b.a[rows]), b.b[rows])), (n, n))
        holds = sp.csr_matrix((np.ones(n, F32), (f, np.arange(n))), (m, n))
        home = sp.csr_matrix((np.ones(m, F32), (np.arange(m), b.folder)), (m, len(b.folders)))
        W = {"file uses part": self.uses, "part used by file": self.uses.T, "part uses part": pp, "part used by part": pp.T, "file holds part": holds, "part is in file": holds.T,
             "file leans on file": self.leans, "file leaned on by file": self.leans.T, "file is in folder": home, "folder holds file": home.T,
             "word names part": self.names, "part is named word": b.names, "word goes with part": self.near, "part goes with word": self.near.T}
        self.ways = {k: unit(sp.csr_matrix(v, dtype=F32)) for k, v in W.items()}

    def walk(self, path, ctx, a, blank=None):
        """A neuron it grew: start somewhere, follow connections, and see which parts light up."""
        b, first = self.b, path[0]
        if first in ("file", "part"):
            ok = np.flatnonzero(a >= 0)
            to = b.file[a[ok]] if first == "file" else a[ok]
            v = sp.csr_matrix((np.ones(len(ok), F32), (ok, to)), (len(a), len(b.files) if first == "file" else len(b.parts)))
        else:
            v = ctx[{"who": 0, "near": 2, "address": 3}[first]]
            if first == "address" and blank is not None:
                v = sp.diags((~blank).astype(F32)) @ v
        for k in path[1:]:
            v = v @ self.ways[k]
        v = np.asarray(v.todense(), F32)
        return v / np.maximum(1e-9, np.linalg.norm(v, axis=1, keepdims=True))

    def evidence(self, ctx, a, blank=None, grown=()):
        """Every kind of evidence, for each row, about every part of the app."""
        who, where, near, addr = ctx
        b, R = self.b, len(a)
        e = np.zeros((NF + room(len(grown)), R, len(b.parts)), F32)
        for k, path in enumerate(grown):
            e[NF + k] = self.walk(path, ctx, a, blank)
        for k, (m, t) in enumerate(((near, self.names), (who, self.names), (where, self.places), (addr, self.names), (near, self.near), (who, self.who), (where, self.where))):
            e[k] = (m @ t).toarray()
        if blank is not None:
            e[3][blank] = 0
        f = np.where(a >= 0, b.file[a], -1)
        ok = f >= 0
        g = f[ok]
        e[7][ok] = np.log1p(self.uses[g].toarray())
        e[8][ok] = self.beside[b.folder[g]].toarray()
        e[9] = f[:, None] == b.file[None]
        e[10] = ~(b.out[None] | (e[9] > 0))
        e[11] = np.log1p(self.count)[None] / 3
        both = near + who
        if b.old is not None:
            e[12] = unit(both @ b.old) @ self.old.T
        e[13] = unit((both + addr) @ self.word) @ self.part.T
        e[14][ok] = np.minimum(1, self.leans[g].toarray()[:, b.file])
        return e


# ------------------------------------------------------------------------------------ the network
def room(grown):
    """There is always room for a few more neurons than it has, so growing does not mean starting over."""
    return 8 * (grown // 8 + 1)


def birth(units, grown=0, seed=0):
    """Weights at birth: names count, nothing is known yet. Room for new neurons is there, and silent."""
    r, R = np.random.default_rng(seed), len(RELS)
    first = np.array([4, 2, 1, 6] + [0] * 5 + [1, -6] + [0] * 4, F32)
    w = dict(care=np.tile(first, (HEADS, R, 1)) * r.uniform(0.6, 1.4, (HEADS, R, NF)), none=np.full((HEADS, R), 3.0),
             into=r.normal(size=(units, NF)) * 0.5, tip=r.normal(size=units) * 0.5, kind=np.zeros((units, R)), back=np.zeros((HEADS, units)),
             go1=np.zeros((units, units)), go2=r.normal(size=(units, units)) * 0.1, go3=np.zeros(units), go4=np.zeros(units))
    w["care"] = np.concatenate([w["care"], np.zeros((HEADS, R, room(grown)))], -1)
    w["into"] = np.concatenate([w["into"], np.zeros((units, room(grown)))], -1)
    return {k: v.astype(F32) for k, v in w.items()}


def mind(w, e, rel, tilt, x, xp=jnp):
    """How well each part fits each row, by each of the network's explanations (heads). The last
    column is "nothing here fits". The same sum learns in JAX and answers in plain numpy."""
    c = w["care"][:, rel]                                                      # head, row, evidence
    fit = xp.einsum("rcf,hrf->hrc", e, c)
    unit = xp.tanh(e @ w["into"].T + (w["tip"] + w["kind"].T[rel])[:, None, :]) * (1 + x).astype(F32)     # the ring opens and closes these
    fit = fit + xp.einsum("rcu,hu->hrc", unit, w["back"]) + tilt
    fit = xp.concatenate([fit, w["none"][:, rel][..., None]], -1)
    top = fit.max(-1, keepdims=True)
    return fit - top - xp.log(xp.exp(fit - top).sum(-1, keepdims=True))


GATES = ((lambda g: g ** 3, 0.5), (lambda g: 0.1 * jnp.ones_like(g), -0.5))
_shut = lambda v: jax.nn.sigmoid(-v)
_source = lambda r, l: 0.05 * (1 - (r + l))
_net = lambda r, l: 0.1 * (r - l)
_drive = lambda a, b, c: (jnp.tanh(a) * jnp.array([[0, 1], [1, 0]], complex) + 0.5 * jnp.tanh(b) * jnp.array([[1, 0], [0, -1]], complex)
                          + 0.3 * jnp.tanh(c) * jnp.array([[0, -1j], [1j, 0]]))


class Mind:
    """The network at one size, and the machine of DREAM16_Joint that moves it."""

    def __init__(self, units, grown):
        self.units = n = units
        flat, self.shape = ravel_pytree({k: jnp.asarray(v) for k, v in birth(units, grown).items()})
        self.size, shape = flat.size, self.shape
        # data: the weights now, how soft each one is, and the sheet of exercises
        look = lambda data, th: shape(data[0] + data[1] * th)

        def rule(data, th, x, t):
            w = look(data, th)
            return w["go1"] @ jnp.tanh(w["go2"] @ x + w["go3"] + w["go4"] * t)

        def like(data, th, x):
            e, rel, tilt, right = data[2]
            return jnp.take_along_axis(mind(look(data, th), e, rel, tilt, x), jnp.broadcast_to(right[None, :, None], (HEADS, len(right), 1)), -1)[..., 0].ravel().astype(float)

        def q(data, th, x):
            l = like(data, th, x).reshape(HEADS, -1)
            return (jax.nn.softmax(l, 0) / l.shape[1]).ravel()
        self.p = Params(dt=0.05, cap=1.0, gs=GATES, alpha=jax.nn.sigmoid, beta=_shut, gam=0.3, aL=0.4, b2=-0.1, b3=0.05, emit=0.05,
                        W=jnp.array([0.5, 0.25, 0.1, -0.2]), vel=jnp.array([-1.0, -0.6, -0.2, 0.2, 0.6, 1.0]), mix=0.3, c1=0.1, d1=0.05, c2=0.1, d2=0.05,
                        src=_source, eps=jnp.ones(n), net=_net, relax=0.2, kap=jnp.ones(n) * 1.3, rule=rule, g=0.05, width=0.5, paths=3, q=q, like=like,
                        prior=jnp.ones(HEADS * BATCH) / (HEADS * BATCH), H=_drive, ch=((0.1, jnp.array([[0, 1], [0, 0]], complex)),),
                        goal=jnp.array([0, 1], complex), start=jnp.array([1, 0], complex), lam=0.01, data=None)

    def newborn(self, seed=0):
        """The ring at rest."""
        n, r = self.units, np.random.default_rng(seed)
        s = State(t=0.0, V=np.zeros(n), gate=np.full(n, 0.5), inp=r.normal(size=n) * 0.3, A=(r.normal(size=n) * 0.3).astype(complex), past=np.zeros((4, n)),
                  crowd=r.uniform(0.1, 0.2, (n, 6)), phi=np.zeros(n), psi=r.normal(size=(2, n)), theta=np.zeros(self.size), seen=r.normal(size=(5, n)) * 0.3,
                  rho=np.array([[0.8, 0.1], [0.1, 0.2]], complex), run=np.eye(2, dtype=complex))
        return jax.tree.map(lambda v: jnp.asarray(v, complex if np.iscomplexobj(v) else float), s)


class Sheets:
    """Exercises made from the app: here is a place in the code, which part belongs in it?"""

    def __init__(self, book, grown=(), seed=0):
        self.b, self.grown = book, grown
        b = book
        self.e, self.tilt, self.right, self.rows = [], [], [], []
        self.all, self.without, self.asked = Recall(b, b.learn), [], []
        for k in range(FOLDS):          # answers are never counted from the very row being asked about
            mine = b.learn[b.fold[b.learn] == k]
            r = Recall(b, b.learn[b.fold[b.learn] != k])
            self.without.append(r)
            for c in range(0, len(mine), 256):
                self.make(r, mine[c:c + 256], np.random.default_rng(md5(seed, k, c)))
        self.e, self.tilt, self.right, self.rows = (np.concatenate(v) for v in (self.e, self.tilt, self.right, self.rows))

    def make(self, recall, rows, r):
        b, n = self.b, len(self.b.parts)
        blank = r.random(len(rows)) < 0.5
        e = recall.evidence([m[rows] for m in b.rows], b.a[rows], blank, self.grown)
        may = b.may[b.rel[rows]] & (e[10] == 0)
        guess = np.tensordot(GUESS, e[:NF], 1)
        guess[~may] = -1e9
        guess[np.arange(len(rows)), b.b[rows]] = 1e9          # the right one always takes part
        top = np.argpartition(-guess, TOP, 1)[:, :TOP]        # then the ones most easily mistaken for it
        rest = r.integers(0, n, (len(rows), REST))            # then some at random, standing in for all the others
        pick = np.concatenate([top, rest], 1)
        tilt = np.zeros(pick.shape, F32)
        left = np.maximum(1, may.sum(1) - TOP)
        ok = np.take_along_axis(may, rest, 1) & ~(rest[:, :, None] == top[:, None, :]).any(2)
        tilt[:, TOP:] = np.where(ok, np.log(left[:, None] / np.maximum(1, ok.sum(1))[:, None]), -1e9)
        tilt[:, :TOP] = np.where(np.take_along_axis(guess, top, 1) < -1e8, -1e9, 0)
        right = (pick[:, :TOP] == b.b[rows][:, None]).argmax(1)
        gone = r.random(len(rows)) < 0.15                     # sometimes the right part is taken away: then "nothing fits" is right
        tilt[np.flatnonzero(gone), right[gone]] = -1e9
        self.asked.append((recall, rows, blank, pick))
        self.e.append(np.take_along_axis(e, pick[None], 2).transpose(1, 2, 0))
        self.tilt.append(tilt)
        self.right.append(np.where(gone, TOP + REST, right).astype(np.int32))
        self.rows.append(rows)

    def grow(self, grown):
        """The same exercises, seen by a network with more neurons."""
        if room(len(grown)) != room(len(self.grown)):
            return Sheets(self.b, grown)
        new = copy.copy(self)
        new.grown, new.e, at = grown, self.e.copy(), 0
        for recall, rows, blank, pick in self.asked:
            for k in range(len(self.grown), len(grown)):
                x = recall.walk(grown[k], [m[rows] for m in self.b.rows], self.b.a[rows], blank)
                new.e[at:at + len(rows), :, NF + k] = np.take_along_axis(x, pick, 1)
            at += len(rows)
        return new

    def sheet(self, tick):
        i = np.random.default_rng(md5("sheet", tick)).integers(0, len(self.rows), BATCH)
        return self.e[i], self.b.rel[self.rows[i]].astype(np.int32), self.tilt[i], self.right[i]


GUESS = np.array([4, 2, 1, 4, 4, 2, 2, 2, 1, 1, 0, 1, 1, 4, 1], F32)


# -------------------------------------------------------------------------- the first half of DREAM16_Joint
# Starting numbers for DREAMLambda's own state: small, quiet, and steady over any number of steps.
def solid(x):
    """Every number as a plain array, so nothing is compiled twice."""
    return jax.tree.map(lambda v: jnp.asarray(np.asarray(v), complex if np.iscomplexobj(v) else float), x)


_const = lambda c: lambda r: c
_X, _Y, _Z = np.array([[0, 1], [1, 0]], complex), np.array([[0, -1j], [1j, 0]]), np.diag([1.0, -1.0]).astype(complex)
_H = lambda u: 0.5 * _Z + jnp.tanh(jnp.real(u)) * _X + jnp.tanh(jnp.imag(u)) * _Y
_one, _tenth, _everything = _const(1.0), _const(0.1), lambda v: True
_field, _speed = _const(jnp.array([0.2, 0.0, -0.1])), _const(jnp.array([0.3, 0.1, 0.0]))
_pull, _shake = lambda x, t: -x, lambda t: 0.1
_cloud = lambda t, y: jnp.exp(-jnp.sum(y ** 2) / _shake(t) ** 2)
_swirl = lambda th, z, t: 0.3 * jnp.stack([-z[1], z[0]]) + 0.2 * jnp.tanh(th)
_flow = lambda th, x, t: th - t * x
_belief = lambda ph, z, x: jnp.exp(-jnp.sum((z - jnp.tanh(ph + x)) ** 2) / 2) / 3.0
_chance = lambda th, x, z: jnp.exp(-jnp.sum((x - th * z) ** 2) / 2) / (2 * jnp.pi)
_before = lambda z: jnp.exp(-jnp.sum(z ** 2) / 2) / 3.0
_stim, _spike = _const(0.5), _const(1.0)
_open, _close = lambda v: jax.nn.sigmoid(4 * v), lambda v: jax.nn.sigmoid(-4 * v)
_window = (lambda s: jnp.where(s > 0, jnp.exp(-s), -0.5 * jnp.exp(s)), lambda s: jnp.where(s > 0, 1.0 - jnp.exp(-s), 0.5 * (1.0 - jnp.exp(s))))
RING = 2 * np.pi * np.arange(16) / 16 - np.pi


def born16(seed=0):
    r = np.random.default_rng(seed)

    def wave(c0, dims, amp):
        c = r.normal(size=(3,) * dims) * amp + 1j * r.normal(size=(3,) * dims) * amp
        c = (c + np.conj(np.flip(c))) / 2 / 3 ** (dims / 2)
        c[(1,) * dims] = c0
        return Wave(jnp.asarray(c))
    q = Quantum(np.array([[0.9, 0.1], [0.1, 0.1]], complex), _H, ((0.5, np.array([[0, 1], [0, 0]], complex)),), np.array([1, 0], complex),
                np.array([0, 1], complex), 0.2 * np.exp(1j * np.arange(8)), 1.0, 0.5, _everything)
    b = Device(1.0, _field, wave(1.0, 3, 0.05), wave(1.0, 3, 0.05), _one, _one, _tenth, _tenth, wave(0.1, 3, 0), wave(0.1, 3, 0), _one, wave(0.0, 3, 0.05),
               _one, _one, _one, wave(0.0, 3, 0), (r.normal(size=(2, 3, 3, 3)) * 0.1).astype(complex), np.array([0.5, 1.0]), wave(0.5, 6, 0.01), _speed, wave(0.0, 6, 0))
    a = Learning(np.zeros(2), _pull, _shake, _cloud, r.normal(size=2) * 0.3, np.ones(2) * 0.1, np.zeros(2), np.zeros(2), np.zeros(2), np.zeros(2), _swirl, _flow,
                 (np.ones(8) / 8, (np.arange(8) + 0.5) / 8, r.normal(size=(8, 2)), 1 + 0.3 * r.normal(size=(8, 2))),
                 (np.ones(9) / 9, np.stack(np.meshgrid([-1, 0, 1], [-1, 0, 1]), -1).reshape(-1, 2) * 1.0), _belief, _chance, _before)
    v = Neuron(1.0, _stim, -0.5, 0.3, 0.6, 0.3, 1.2, 0.36, 0.03, 0.5, -0.77, -0.54, _open, _close, _window, _spike, (np.array([-0.5, 0.2]), np.array([-0.4, 0.3])))
    o = Optics((0.8 / np.cosh(1.5 * RING)).astype(complex), 0.0, 8, -0.005, 0.0005, 0.2, 3.0)
    return solid(LinkedState(Whole(Input(0.0, 1.0, q, b, a, v, o), 1.0, np.zeros(2), 0.0), 0.0, np.zeros(16)))


COUPLED = solid(Coupling(0, 1, np.array([0.3, 0.2, 0.1]), np.array([0.1, 0.0, 0.2]), 0, 0, 0, 1.2, (1 / np.cosh(1.5 * RING)).astype(complex),
                         np.ones(8, complex), np.full(16, 0.1), 0.3, 0.05))
_push = (np.ones(8, complex), np.sin(2 * np.pi * (np.arange(8) + 0.5) / 8).astype(complex))


def step16(tick):
    r = np.random.default_rng(tick)
    return solid(Step(0.05, -0.05, 0.3, r.normal(size=2) * 0.05 ** 0.5, r.normal(size=2) * 0.05 ** 0.5, 0.5, _push, 0.05, 0.05))


# ------------------------------------------------------------------------------- the network at work
SIZE, BUDGET = 0.12, 51          # the longest stride it takes, and how far it goes down Lean's list of rate pairs: number 50 is (0, 1)
_soften = jax.jit(lambda hard, size: jnp.sqrt(size / (1e-3 + jnp.sqrt(hard))))
_settle = jax.jit(lambda rest, soft, hard, move, toward: (rest + soft * move, hard + (toward / soft) ** 2))


@functools.lru_cache(None)
def mind_of(units, grown):
    """One size of network is only ever compiled once."""
    return Mind(units, grown)


class Brain:
    """The network: what it is built of, what it weighs, how hard each weight has been set, and the
    state of DREAM16_Joint that moves it."""

    def __init__(self, units, grown=(), saved=None, z=None, tick=0, size=SIZE):
        self.units, self.grown, self.tick, self.size = units, tuple(map(tuple, grown)), tick, size
        self.mind = mind_of(units, room(len(self.grown)) - 8)
        w = birth(units, len(self.grown))
        hard = {k: np.zeros_like(v) for k, v in w.items()}
        self.newborn = {k: v.copy() for k, v in w.items()}
        for k, v in (saved or {}).items():             # weights from a smaller self keep their place
            if k.startswith("hard_"):
                hard[k[5:]][tuple(map(slice, v.shape))] = v
            elif k in w:
                w[k][tuple(map(slice, v.shape))] = v
        flat = lambda t: ravel_pytree({k: jnp.asarray(v) for k, v in t.items()})[0]
        self.rest, self.hard = flat(w), flat(hard)
        self.s = self.mind.newborn()
        self.z = z or (Version(start), Point(0, born16()))

    @property
    def weights(self):
        return {k: np.asarray(v) for k, v in self.mind.shape(self.rest).items()}

    def practise(self, sheets, n):
        """n steps of DREAM16Joint. Both halves move together: the message from the network pushes the
        sixteen equations, and how close their light comes to its target says how boldly to learn."""
        before, went = self.rest, []
        for _ in range(n):
            r = np.random.default_rng(self.tick)
            w = Noise(jnp.asarray(r.normal(size=self.units)), jnp.asarray(r.normal(size=self.units)))
            soft = _soften(self.hard, self.size)
            p = replace(self.mind.p, data=(self.rest, soft, sheets.sheet(self.tick)))
            a = Contract(lambda t: COUPLED, step16, self.z[1], known={})
            (self.z, s), x, F = DREAM16Joint(a, p, w)(BUDGET, (self.z, self.s))
            if x[1] > 0:
                self.rest, self.hard = _settle(self.rest, soft, self.hard, s.theta, F.toward)
            self.size = min(SIZE, self.size * 1.1) if x[1] >= 0.5 else self.size * 0.8
            self.s = replace(s, theta=jnp.zeros_like(s.theta))
            went.append((F.lesson((0.0, 0.0)), *x))
            self.tick += 1
        # big changes stay, small ones fade
        d = self.rest - before
        self.rest = before + d * d ** 2 / (d ** 2 + jnp.median(jnp.abs(d)) ** 2 * 0.1 + 1e-30)
        return went

    def say(self, recall, rel, ctx, a, may, blank=None, weights=None):
        """For each row: how likely each part of the app is the one that belongs there, and last, that nothing is."""
        e = recall.evidence(ctx, a, blank, self.grown)
        tilt = np.where(may & (e[10] == 0), F32(0), F32(-1e9))
        l = mind(weights or self.weights, e.transpose(1, 2, 0), rel, tilt, np.asarray(self.s.seen[0]) * (weights is None), np)
        return np.exp(l).mean(0)

    def exam(self, recall, rows, weights=None, blank=True):
        """Connections it has never practised on: is its first guess right, is the answer among its
        first ten, and how surprised is it (in bits)?"""
        b, out = recall.b, []
        for c in range(0, len(rows), 128):
            j = rows[c:c + 128]
            p = self.say(recall, b.rel[j], [m[j] for m in b.rows], b.a[j], b.may[b.rel[j]], np.full(len(j), blank), weights)
            t = p[np.arange(len(j)), b.b[j]]
            out += [(k, r, -math.log2(x + 1e-9), q, w) for k, r, x, q, w in zip(b.rel[j], (p[:, :-1] > t[:, None]).sum(1), t, p[:, :-1].max(1), p[:, :-1].argmax(1) == b.b[j])]
        out = np.array(out)
        return {"first": float((out[:, 1] < 1).mean()), "ten": float((out[:, 1] < 10).mean()), "bits": float(out[:, 2].mean()), "rows": out}
