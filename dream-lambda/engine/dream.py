"""DREAM Lambda: the rounds. Read the app, learn it, write code for it, check it, remember."""
import datetime
import shutil
import signal
import sys
import traceback

from write import *

HOME, FOLDER, MEMORY = "dream-lambda", "dream-lambda/repository", "dream-lambda/memory"
ENGINE = os.path.dirname(os.path.abspath(__file__))
PRACTICE, FIRST = 40, 160          # steps of practice in a round, and before the very first one
KEEP, TRIES = 12, 24               # changes kept in a round at most, and how many it may try for them
HOURS = 5.2
T0 = time.time()


def say(*a):
    print(f"[{int(time.time() - T0) // 60:3d}:{int(time.time() - T0) % 60:02d}]", *a, flush=True)


# ------------------------------------------------------------------------------------- the memory
class Memory:
    """What it carries from run to run. memory.json can be read by a person; network.npz holds the
    weights, how hard each one has been set, and the state of the equations."""
    file, net = f"{MEMORY}/memory.json", f"{MEMORY}/network.npz"

    def __init__(self):
        m, self.words, self.moved = {}, None, None
        try:
            m = json.load(open(self.file, encoding="utf-8")) if os.path.exists(self.file) else {}
        except ValueError:
            m = {}
        if m and m.get("version") != 4:         # an earlier network lived here: it moves to its own folder and is still read
            for n in ("memory.json", "network.npz"):
                if os.path.exists(f"{MEMORY}/{n}"):
                    os.makedirs(f"{MEMORY}/second-network", exist_ok=True)
                    os.replace(f"{MEMORY}/{n}", f"{MEMORY}/second-network/{n}")
            self.moved = dict(rounds=m.get("rounds", 0), runs=m.get("runs", 0))
            m = dict(self.moved)                # the count goes on
        self.m = {"version": 4, "runs": 0, "rounds": 0, "refused": {}, "jobs": {}, "history": [], "made": [], "grown": [], "neurons_refused": {}, **m}
        try:                                    # word meanings the earlier network learned from this same code
            old = json.load(open(f"{MEMORY}/second-network/memory.json", encoding="utf-8"))["link_words"]
            self.words = old, np.load(f"{MEMORY}/second-network/network.npz")["lw"].astype(F32)
        except (OSError, KeyError, ValueError):
            pass

    def brain(self):
        """The network as it was left, or None if there is none that fits."""
        if "units" not in self.m or not os.path.exists(self.net):
            return None
        try:
            d = dict(np.load(self.net))
            y = born16()
            leaves, shape = jax.tree.flatten(y)
            z = Point(self.m.get("tick16", 0), jax.tree.unflatten(shape, [jnp.asarray(d[f"z{i}"]) for i in range(len(leaves))]))
            b = Brain(self.m["units"], self.m["grown"], {k[2:]: v for k, v in d.items() if k.startswith("w_")},
                      (Version(tuple(self.m.get("plan", start))), z), self.m["tick"], self.m["size"])
            b.s = jax.tree.unflatten(jax.tree.structure(b.s), [jnp.asarray(d[f"s{i}"]) for i in range(len(jax.tree.leaves(b.s)))])
            return b
        except (OSError, KeyError, ValueError) as e:
            say("The saved network could not be read, so a new one is born:", e)
            return None

    def save(self, b):
        f = b.mind.shape(b.hard)
        d = {**{f"w_{k}": v for k, v in b.weights.items()}, **{f"w_hard_{k}": np.asarray(v) for k, v in f.items()},
             **{f"z{i}": np.asarray(v) for i, v in enumerate(jax.tree.leaves(b.z[1].state))}, **{f"s{i}": np.asarray(v) for i, v in enumerate(jax.tree.leaves(b.s))}}
        os.makedirs(MEMORY, exist_ok=True)
        with open(self.net + ".dream-part", "wb") as h:
            np.savez_compressed(h, **d)
        os.replace(self.net + ".dream-part", self.net)
        self.m.update(units=b.units, grown=[list(p) for p in b.grown], tick=b.tick, size=b.size, plan=list(b.z[0].live), tick16=b.z[1].tick)
        put(self.file, (json.dumps(self.m, indent=1, ensure_ascii=False) + "\n").encode())


# -------------------------------------------------------------------------------- how it builds itself
START = {"file": "file", "part": "part", "who": "word", "near": "word", "address": "word"}


PLAIN = {"file": "the file it is in", "part": "the part it is in", "who": "the name of what asks", "near": "the words around it", "address": "the words in the address",
         "word goes with part": "parts those words go with", "word names part": "parts named with those words", "part goes with word": "the words around those", "part is named word": "the words in their names",
         "part uses part": "parts they use", "part used by part": "parts that use them", "file uses part": "parts used there", "part used by file": "files that use them", "file holds part": "the parts in there",
         "part is in file": "the files they are in", "file leans on file": "files those lean on", "file leaned on by file": "files that lean on those", "file is in folder": "the folder", "folder holds file": "files in that folder"}


def plainly(path):
    """A neuron it grew, in words: where it starts, and the way it follows to an answer."""
    return " → ".join(PLAIN[k] for k in path)


def new_neurons(book, sheets, brain, refused, seed, looks=40):
    """Looks for connections worth having: walks through the app that light up the right part. A walk
    that has helped before is changed a little; others are tried fresh. Gives the best few."""
    r = np.random.default_rng(seed)
    k = seed % FOLDS
    recall = sheets.without[k]
    mine = r.permutation(book.learn[book.fold[book.learn] == k])[:1200]
    n, blank = len(mine), r.random(len(mine)) < 0.5
    ctx, a, rel, right = [m[mine] for m in book.rows], book.a[mine], book.rel[mine], book.b[mine]
    # What the network itself says now, for each place, about the parts it finds likeliest.
    pick, base = np.zeros((n, 129), np.int64), np.zeros((n, 130))
    for c in range(0, n, 200):
        z = slice(c, min(n, c + 200))
        say = np.log(brain.say(recall, rel[z], [m[z] for m in ctx], a[z], book.may[rel[z]], blank[z]) + 1e-12)
        pick[z, 0] = right[z]
        pick[z, 1:] = np.argpartition(-say[:, :-1], 128, 1)[:, :128]
        base[z, :129], base[z, 129] = np.take_along_axis(say[:, :-1], pick[z], 1), say[:, -1]
    base[:, 1:129][pick[:, 1:] == right[:, None]] = -1e9
    half = np.arange(n) < n // 2

    def surprise(s):
        s = s - s.max(1, keepdims=True)
        p = np.exp(s)
        p /= p.sum(1, keepdims=True)
        return p, -np.log2(p[:, 0] + 1e-12)
    before = surprise(base)[1]

    def worth(path, base=base, before=before):
        x = np.pad(np.take_along_axis(recall.walk(path, ctx, a, blank), pick, 1), ((0, 0), (0, 1)))
        c = np.zeros(len(RELS))
        for _ in range(12):                 # how much each kind of connection should listen to it
            p, _ = surprise(base + c[rel][:, None] * x)
            m = (p * x).sum(1)
            up, bend = x[:, 0] - m, (p * x * x).sum(1) - m * m
            c = c + np.array([(up[half & (rel == q)].sum() - 0.5 * c[q]) / (bend[half & (rel == q)].sum() + 2.0) for q in range(len(RELS))])
        after = base + c[rel][:, None] * x
        return float((before - surprise(after)[1])[~half].mean()), c, after
    ways = {k: (k.split()[0], k.split()[-1]) for k in recall.ways}

    def onward(p, at, more):
        for _ in range(more):
            o = [k for k, (f, _) in ways.items() if f == at]
            p.append(o[r.integers(len(o))])
            at = ways[p[-1]][1]
        return p, at
    found, tried = {}, 0
    while tried < looks:
        good = sorted(found, key=lambda p: -found[p][0])[:4] + list(brain.grown)
        if good and r.random() < 0.5:
            p = list(good[r.integers(len(good))])
            p = p[:r.integers(1, len(p) + 1)]
        else:
            p = [list(START)[r.integers(len(START))]]
        at = START[p[0]] if len(p) == 1 else ways[p[-1]][1]
        p, at = onward(p, at, int(r.integers(1, 4)))
        p = tuple(p)
        if at != "part" or len(p) > 6 or p in found or p in brain.grown or " > ".join(p) in refused or p == ("part", "part uses part"):
            continue
        tried += 1
        found[p] = worth(p)
    # The best one first, then others that still add something once it is there.
    best, out = sorted(found, key=lambda p: (-found[p][0], p))[:8], []
    while best and len(out) < 3:
        fit = {p: worth(p, base, before) for p in best} if out else {p: found[p] for p in best}
        p = max(best, key=lambda p: (fit[p][0], p))
        if fit[p][0] < 0.02:
            break
        out.append((p, fit[p][0], fit[p][1]))
        base = fit[p][2]
        before = surprise(base)[1]
        best.remove(p)
    return out, tried


def rebuild(brain, book, sheets, m, seed):
    """DREAMRewrite again, this time for the network itself. It practises, and so does a bigger version of
    it, for exactly as long. The bigger one is only installed if it is Better: less surprised by
    connections neither of them has practised on, by more than its extra neurons cost."""
    new, looked = new_neurons(book, sheets, brain, m["neurons_refused"], seed)
    own = lambda b: {**b.weights, **{f"hard_{k}": np.asarray(v) for k, v in b.mind.shape(b.hard).items()}}
    was, sheet, score, grew = (own(brain), brain.z, brain.tick, brain.size, brain.s), {id(brain): sheets}, {}, {}

    def bigger(paths, more=0):
        weights, z, tick, size, s = was
        c = Brain(brain.units + more, (*brain.grown, *(p for p, _, _ in paths)), weights, z, tick, size)
        w = {k: np.array(v) for k, v in c.weights.items()}
        for i, (_, _, say) in enumerate(paths):         # it is listened to as much as the search found right
            w["care"][:, :, NF + len(brain.grown) + i] = say
        c.rest = ravel_pytree({k: jnp.asarray(v) for k, v in w.items()})[0]
        c.s = jax.tree.map(lambda new, old: old if new.shape == old.shape else new, c.s, s)      # it goes on from the same state of mind
        sheet[id(c)] = sheets.grow(c.grown) if paths else sheets
        grew[id(c)] = [plainly(p) for p, _, _ in paths] + [f"{more} ring neurons"] * (more > 0)
        c.practise(sheet[id(c)], PRACTICE)
        return c

    def ideas():
        if new:
            yield bigger(new)
        if len(new) > 1:
            yield bigger(new[:1])
        if not new:
            yield bigger([], 2)

    def bits(b):
        if id(b) not in score:
            score[id(b)] = b.exam(sheet[id(b)].all, book.choose)
        return score[id(b)]
    brain.practise(sheets, PRACTICE)
    k = Kernel(lambda p: Executable(lambda x: None, lambda x, y: ideas()), lambda b: bits(b)["bits"] + 0.002 * (b.units + len(b.grown)),
               lambda b: math.isfinite(bits(b)["bits"]), lambda p, q: bits(q)["ten"] >= bits(p)["ten"] - 0.005, lambda n: ())
    s, _ = advance(k)((Version(brain), None))
    added = grew.get(id(s.live), []) if s.history else []
    for p, _, _ in new:
        if plainly(p) not in added:
            m["neurons_refused"][" > ".join(p)] = 1
    return s.live, sheet[id(s.live)], added


class Known:
    """What the writer asks the network."""

    def __init__(self, book, sheets, brain):
        self.book, self.recall, self.brain = book, sheets.all, brain
        # How sure it has to be: on addresses it never practised on, the point from which it was right 9 times in 10.
        x = brain.exam(sheets.all, book.choose, blank=False)["rows"]
        x = x[np.isin(x[:, 0], [RELS.index("opens"), RELS.index("asks")])]
        x = x[np.argsort(-x[:, 3])]
        right = np.cumsum(x[:, 4]) / np.arange(1, len(x) + 1)
        good = np.flatnonzero(right >= 0.9)
        self.sure = max(0.5, float(x[good[-1], 3])) if len(good) else 0.9

    def rare(self, w):
        return float(self.book.idf[self.book.word[w]]) if w in self.book.word else float(self.book.idf.max())

    def answer(self, rel, rows, who, may):
        ok = np.zeros(len(self.book.parts), bool)
        ok[may] = True
        k = np.full(len(rows), RELS.index(rel))
        return self.brain.say(self.recall, k, self.book.context(rows), np.array(who), np.tile(ok, (len(rows), 1))).mean(0)


# ------------------------------------------------------------------------------- does the whole app build?
class Build:
    """next build, on everything in the folder, while the network practises. It is the last word."""

    def __init__(self):
        self.keep = {}
        for f in ("tsconfig.json", "next-env.d.ts"):          # the build rewrites these two; they are put back after
            p = f"{FOLDER}/{f}"
            self.keep[p] = open(p, "rb").read() if os.path.exists(p) else None
        shutil.rmtree(f"{FOLDER}/.next", ignore_errors=True)
        self.t = time.time()
        self.out = open(os.path.join(os.environ.get("RUNNER_TEMP", "/tmp"), "dream-build.txt"), "w+", encoding="utf-8", errors="replace")
        env = {**os.environ, "NEXT_TELEMETRY_DISABLED": "1", "CI": "1", "NODE_OPTIONS": "--max-old-space-size=5000"}
        for k in ("GITHUB_TOKEN", "ACTIONS_RUNTIME_TOKEN", "ACTIONS_ID_TOKEN_REQUEST_TOKEN"):
            env.pop(k, None)
        self.p = subprocess.Popen(["node", "node_modules/next/dist/bin/next", "build"], cwd=FOLDER, env=env, stdout=self.out, stderr=subprocess.STDOUT, start_new_session=True)

    def wait(self, limit=1200):
        """Whether it built, and if not, the first things it said."""
        try:
            code = self.p.wait(max(1, limit - (time.time() - self.t)))
        except subprocess.TimeoutExpired:
            self.stop()
            code = -1
        for p, b in self.keep.items():
            if b is not None:
                put(p, b)
            elif os.path.exists(p):
                os.remove(p)
        self.out.seek(0)
        text = re.sub(r"\x1b\[[0-9;]*m", "", self.out.read())
        shutil.rmtree(f"{FOLDER}/.next", ignore_errors=True)
        lines = [l.strip() for l in text.split("\n")]
        why = [l for l in dict.fromkeys(lines) if re.search(r"Module not found|Type error|Error:|error TS|Export .* doesn't exist|Failed", l)][:6]
        return code == 0, why or ([] if code == 0 else [l for l in lines if l][-3:]), round(time.time() - self.t)

    def stop(self):
        try:
            os.killpg(self.p.pid, signal.SIGKILL)
        except (ProcessLookupError, PermissionError):
            pass
        self.p.wait()


# ----------------------------------------------------------------------------------------- the log for José
HEAD = "# DREAM Lambda log\n\nNewest run first.\n"
EQUATIONS = ("DREAMLambda (the sixteen equations and how they are linked)", "DREAMRewrite (Kernel, Better, seek, Phi, install, undo, advance)",
             "DREAMFusion (share, sharedJoint, the plan that picks the cheaper of two equal ways)", "DREAMMachine (the network's own state and all its next… equations)",
             "DREAMJoint (gain, guided, grid, pick, winner)", "DREAMBridge (feed, opticalScale, DREAM16Joint)")


def pc(x):
    return f"{100 * x:.0f}%"


def many(n, one, more=None):
    return f"{n:,} {one if n == 1 else more or one + 's'}"


def write_log(run, ended):
    """The entry for this run, in plain English, on top of the older ones."""
    m, R = run.m, run.rounds
    when = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%d %H:%M UTC")
    L = [f"## Run {m['runs']} ({when})", ""]
    if ended:
        L += [f"**{ended}**", ""]
    if R:
        L += about(run, m, R)
    entry = "\n".join(L).rstrip("\n") + "\n"
    put(f"{HOME}/LOG.md", (HEAD + "\n" + entry + "\n" + (run.old[len(HEAD):].lstrip("\n") if run.old.startswith(HEAD) else run.old)).encode())
    if os.environ.get("GITHUB_STEP_SUMMARY"):
        with open(os.environ["GITHUB_STEP_SUMMARY"], "w", encoding="utf-8") as f:
            f.write(entry)


def about(run, m, R):
    first, now, last = run.first, run.now, next((r["build"] for r in reversed(R) if r["build"]), run.build)
    kept = [x for r in R for x in r["kept"]]
    keeping = sorted({f for r in R for f in r["changed"]})
    files = sorted({f for x in kept for f in x["files"]} - set(keeping))
    L = [f"**How well it knows your code: {pc(now['first'])}.** That is how often its first guess is right about which part of the app belongs in a place it was never shown. "
         f"Its never-trained twin gets {pc(run.twin['first'])}. The right answer is in its first ten guesses {pc(now['ten'])} of the time (the twin: {pc(run.twin['ten'])}).", "",
         "| | Before this run | After |", "| --- | --- | --- |",
         f"| Does the whole app build? | {'Yes' if run.build[0] else 'No'} | {'Yes' if last[0] else 'No'} |",
         f"| Things the app asks for that are not there | {first['asked']} | {now['asked']} |",
         f"| Compile errors | {first['errors']} | {now['errors']} |",
         f"| Size of the code (words and symbols) | {first['size']:,} | {now['size']:,} |",
         f"| Rounds in its life | {m['rounds'] - len(R):,} | {m['rounds']:,} |", ""]
    if not last[0]:
        L += ["What still stops the whole app from building:", ""] + [f"- {w}" for w in last[1]] + [""]
    L += [f"### What it wrote ({many(len(kept), 'change')} in {many(len(files), 'file')})", ""]
    L += ["Every change was compiled with everything that leans on it, then run and compared with how things worked before. The whole app was built after every round that changed something.", ""] if kept else ["Nothing new passed its checks this run.", ""]
    for x in kept:
        L.append(f"- {x['what']}" + (f" That is {x['saved']:,} words and symbols less code." if x["saved"] > 0 else "") + (f" It was {pc(x['sure'])} sure." if x["sure"] < 1 else ""))
    back = [w for r in R for w in r["back"]]
    if back:
        L += ["", "Put back, because the whole app did not build with it:", ""] + [f"- {w}" for w in back]
    if files:
        L += ["", f"<details><summary>Every file it changed ({len(files)})</summary>", ""] + [f"- `{f}`" for f in files] + ["", "</details>"]
    if keeping:
        L += ["", "Brought up to date in what was already built, so it matches the new code:", ""] + [f"- `{f}`" for f in keeping]
    if run.missing:
        L += ["", f"### Still missing ({len(run.missing)})", "", "The app sends people to these addresses, or asks these services for something, and nothing in the app fits well enough. They need something new from you.", "",
              "| Address | Closest thing in the app | How sure |", "| --- | --- | --- |"]
        L += [f"| `{r}` | {'`' + g + '`' if sure >= 0.15 else 'nothing fits'} | {pc(sure)} |" for r, g, sure in run.missing]
    L += ["", "### How it built itself", "", "Each round it writes code, practises on what the app is now, and looks for new neurons: ways through the app that point to the right part. New ones only stay if they make the whole network better at connections it never practised on.", "",
          "| Round | Changes kept | Tried | Whole app builds | First guess right | In its top ten | New neurons |", "| --- | --- | --- | --- | --- | --- | --- |"]
    for r in R:
        L.append(f"| {r['round']} | {len(r['kept'])} | {r['tried']} | {'yes' if r['build'] and r['build'][0] else 'no' if r['build'] else 'nothing changed'} | {pc(r['first'])} | {pc(r['ten'])} | {'; '.join(f'“{a}”' for a in r['added']) or 'none stayed'} |")
    L += ["", f"It now has {many(now['units'], 'ring neuron')} and {many(now['neurons'], 'evidence neuron')} ({now['grown']} of them it grew itself), {now['weights']:,} weights, and reads {now['parts']:,} parts of the app and {now['links']:,} places where they lean on each other. "
          f"It has taken {now['steps']:,} steps of `DREAM16Joint` in its life."]
    jobs = sorted(m["jobs"].items(), key=lambda kv: (-kv[1]["tried"], kv[0]))
    if jobs:
        L += ["", "How often each kind of change has worked, in its whole life (this decides what it tries first):", ""] + [f"- {JOBS.get(k.split(' ')[0], k)}{' (' + ' '.join(k.split(' ')[1:]) + ')' if ' ' in k and k.split(' ')[0] != 'same' else ''}: kept {w['kept']} of {w['tried']}" for k, w in jobs]
    why = collections.Counter(re.split(r"[:;]", w)[0] for r in R for w in r["refused"])
    if why:
        L += ["", "Why it threw ideas away this run (it remembers them, so it does not try them again):", ""] + [f"- {many(n, 'time')}: {w}" for w, n in why.most_common(8)]
    notes = run.notes + sorted({t for r in R for t in r["trouble"]})
    if notes:
        L += ["", "Good to know:", ""] + [f"- {n}" for n in notes]
    return L + ["", "<details><summary>Which parts of DREAM16_Joint run, and what a computer cannot do</summary>", ""] + [f"- {e}" for e in EQUATIONS] + [
        "- Not possible to run as written: `automatic`, `autoRun` and `DREAM` choose their own budget by a search that Lean proves exists but cannot carry out. `DREAM16Joint` is the same step with the budget given, and that is what runs.",
        "- `stationary` in equation 02 speaks about every possible variation. A computer reports it for chosen directions only.",
        "- Equation 16 (light) is worked out on a ring of 16 points. That is the only approximation; everything else is exact up to rounding.",
        "- Proven, and used here: nothing is installed unless it is `Better`, so by its own score the app can never get worse; and `undo` puts back exactly what was there. Not proven: that it finds every improvement, or that it gets better every single time.", "", "</details>"]


JOBS = {"write": "write something missing", "open": "fix an address that led nowhere", "ask": "fix a service that was not there", "share": "share one copy", "same": "keep one of several that do the same", "fold": "write repeated code once"}


# --------------------------------------------------------------------------------------------- one run
class Stopped(BaseException):
    pass


TEMP = os.environ.get("RUNNER_TEMP", "/tmp")
OPEN = os.path.join(TEMP, "dream-open")          # this file is there while a round is not finished


def save(title, more=True):
    """Saves the dream-lambda folder to GitHub, on the same branch. Nothing else is touched. While a
    round is open, a stop puts the folder back to the last save instead."""
    put(os.path.join(TEMP, "dream-title"), title.encode())
    if os.path.exists(OPEN):
        os.remove(OPEN)
    script = os.path.join(TEMP, "dream-save.sh")
    if os.path.exists(script):
        p = subprocess.run(["bash", script], capture_output=True, text=True)
        said = p.stdout.strip().splitlines() + p.stderr.strip().splitlines()
        say("  " + (said or ["The save said nothing."])[-1 if not p.returncode else 0])
    if more:
        put(OPEN, b"open")


def go_back():
    """The folder as the last finished round left it."""
    for a in (["checkout", "--quiet", "HEAD", "--", HOME], ["clean", "-fdq", "--", HOME]):
        subprocess.run(["git", *a], capture_output=True)


class Run:
    """One press of the button: it starts from what the last run left, does its rounds, and saves after each."""

    def __init__(self):
        put(OPEN, b"open")
        self.memory = Memory()
        self.m = m = self.memory.m
        path = f"{HOME}/LOG.md"
        self.old = open(path, encoding="utf-8").read() if os.path.exists(path) else HEAD
        self.hands, self.building, self.n = None, None, 0
        self.rounds, self.notes, self.missing = [], [], []
        m["runs"] += 1

    # ------------------------------------------------------------ the start
    def begin(self):
        m = self.m
        say(f"Run {m['runs']}. {many(m['rounds'], 'round')} in its life so far.")
        self.hands = Hands(ENGINE, FOLDER, m.get("known"))
        self.writer = Writer(self.hands, m, say)
        self.app = self.writer.look()
        m["known"] = self.hands.known
        say(f"Read the app: {many(len(self.app['parts']), 'part')}, {many(len(self.app['uses']), 'connection')}, {many(self.writer.asked, 'thing')} asked for that are not there, {many(self.errors(), 'compile error')}.")
        if m.get("built", {}).get("print") != self.hands.known["print"]:
            self.building = Build()
        self.book = Book(self.app, self.memory.words)
        self.brain = self.memory.brain()
        born = self.brain is None
        if born:                              # its first size comes from the size of the app
            self.brain = Brain(2 * round(math.log2(len(self.book.parts)) / 3) + 1)
        self.sheets = Sheets(self.book, self.brain.grown)
        self.twin = self.brain.exam(self.sheets.all, self.book.exam, self.brain.newborn)
        self.first = dict(asked=self.writer.asked, size=self.writer.size, errors=self.errors())
        if self.memory.moved:
            self.notes.append(f"The network from before ({many(self.memory.moved['rounds'], 'round')}) could not be carried over whole, because this one is built differently. It is kept in `dream-lambda/memory/second-network/`, and this one still reads what it learned about the words in your code.")
        if os.environ.get("DREAM_NOTE"):
            self.notes.append(os.environ["DREAM_NOTE"])
        if born:
            say("A new network is born from the app. Its first practice.")
            self.brain.practise(self.sheets, FIRST)
        if self.building:
            ok, why, took = self.built()
            m["built"] = {"print": self.hands.known["print"], "ok": ok, "why": why}
            say(f"The app as it is now {'builds' if ok else 'does not build'} ({took} seconds)." + (" " + why[0] if why and not ok else ""))
        self.build = (m["built"]["ok"], m["built"]["why"])
        self.now = self.measure()
        say(f"It knows the code {pc(self.now['first'])}. Its never-trained twin: {pc(self.twin['first'])}.")
        if born:
            self.memory.save(self.brain)
            save(f"DREAM Lambda run {m['runs']}: a new network is born")

    def errors(self):
        return sum(len(e) for _, e in self.hands.known["errors"])

    def built(self):
        out = self.building.wait()
        self.building = None
        return out

    def learn_app(self):
        """The app changed, so what it practises on changes too."""
        self.app = self.writer.app
        self.book = Book(self.app, self.memory.words)
        self.sheets = Sheets(self.book, self.brain.grown)

    def measure(self):
        x = self.brain.exam(self.sheets.all, self.book.exam)
        return dict(first=x["first"], ten=x["ten"], bits=x["bits"], asked=self.writer.asked, size=self.writer.size, errors=self.errors(), units=self.brain.units, neurons=NF + len(self.brain.grown),
                    grown=len(self.brain.grown), weights=self.brain.mind.size - (room(len(self.brain.grown)) - len(self.brain.grown)) * (HEADS * len(RELS) + self.brain.units), parts=len(self.book.parts), links=len(self.book.b), steps=self.brain.tick)

    # ------------------------------------------------------------ one round
    def round(self):
        m, w = self.m, self.writer
        # 1. write code with what it knows
        w.net = Known(self.book, self.sheets, self.brain)
        w.round(KEEP, TRIES)
        changed, trouble = [], []
        if w.done:
            changed, trouble = w.upkeep()
            self.building = Build()                     # 2. the whole app is built while it practises
            self.learn_app()
        # 3. practise on the app as it is now, and grow
        self.brain, self.sheets, grew = rebuild(self.brain, self.book, self.sheets, m, m["rounds"] + 1)
        say("  practised" + (", and grew: " + "; ".join(grew) if grew else ". No new neuron earned its place."))
        # 4. the last word: does everything still build?
        done, refused, back, built = w.done, [why for _, why in w.refused], [], None
        if self.building:
            ok, why, took = self.built()
            built = (ok, why)
            say(f"  the whole app {'builds' if ok else 'does not build'} ({took} seconds)" + ("" if ok or not why else ": " + why[0]))
            if not ok and (m["built"]["ok"] or set(why) - set(m["built"]["why"])):
                back, changed, done = [q.what for q, *_ in w.put_back()], [], []
                self.learn_app()
                built = (m["built"]["ok"], m["built"]["why"])
        # 5. remember
        self.hands.relook()
        m["known"] = self.hands.known
        m["built"] = {"print": self.hands.known["print"], "ok": built[0] if built else m["built"]["ok"], "why": built[1] if built else m["built"]["why"]}
        m["rounds"] += 1
        self.now = self.measure()
        w.net = Known(self.book, self.sheets, self.brain)
        w.point()                                       # what is still missing, the way it sees it now
        P = self.app["parts"]
        self.missing = [(route, P[i].get("at") or P[i]["name"], sure) for _, route, i, sure, _ in sorted(w.missing, key=lambda x: (-x[3], x[1]))]
        kept = [{"what": q.what, "sure": q.sure, "saved": saved, "files": files, "how": q.how} for q, saved, files in done]
        self.rounds.append(dict(round=m["rounds"], kept=kept, tried=len(done) + len(back) + len(refused), refused=refused, back=back, added=grew, build=built, first=self.now["first"], ten=self.now["ten"], changed=changed, trouble=trouble))
        m["made"] = (m["made"] + [dict(round=m["rounds"], how=k["how"], what=k["what"], files=k["files"]) for k in kept])[-3000:]
        m["history"] = (m["history"] + [dict(round=m["rounds"], first=round(self.now["first"], 4), ten=round(self.now["ten"], 4), bits=round(self.now["bits"], 4), kept=len(kept), grew=grew, asked=w.asked, size=w.size)])[-2000:]
        say(f"  kept {len(kept)}. It knows the code {pc(self.now['first'])}, top ten {pc(self.now['ten'])}. {many(w.asked, 'thing')} still missing, {w.size:,} pieces of code.")
        return bool(done or grew)

    # ------------------------------------------------------------ from the first round to the last
    def go(self, rounds):
        ended = ""
        try:
            self.begin()
            while self.n < rounds and time.time() - T0 < HOURS * 3600:
                self.n += 1
                say(f"Round {self.n} of {rounds}")
                moved = self.round()
                self.memory.save(self.brain)
                write_log(self, "")
                save(f"DREAM Lambda run {self.m['runs']}, round {self.m['rounds']}: {many(len(self.rounds[-1]['kept']), 'change')} kept")
                if not moved and self.writer.best_repeat() is None:
                    self.notes.append("It found nothing left to change in the app this time, so it stopped early.")
                    break
        except (Stopped, KeyboardInterrupt):
            ended = f"You stopped it in round {self.n}." if self.n else "You stopped it before its first round."
        except Exception as e:
            traceback.print_exc()
            ended = f"It broke in round {self.n}: {type(e).__name__}: {str(e)[:300]}"
        for x in (signal.SIGTERM, signal.SIGINT):
            signal.signal(x, signal.SIG_IGN)
        if self.building:
            self.building.stop()
        if self.hands:
            self.hands.close()
        if ended:
            say(ended)
            go_back()
        write_log(self, ended and ended + (" That round was not finished, so nothing from it was kept." if self.n else " Nothing was changed."))
        save(f"DREAM Lambda run {self.m['runs']}: {many(len(self.rounds), 'round')}, {many(sum(len(r['kept']) for r in self.rounds), 'change')} kept", more=False)
        say("Finished.")
        return 1 if ended.startswith("It broke") else 0


def stop(*_):
    raise Stopped()


if __name__ == "__main__":
    signal.signal(signal.SIGTERM, stop)
    signal.signal(signal.SIGINT, stop)
    sys.exit(Run().go(max(1, int(float(os.environ.get("ROUNDS") or 8)))))
