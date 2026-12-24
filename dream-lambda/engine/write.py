"""The writer. It finds what the app asks for and does not have, writes it out of the app's own
pieces, and keeps it only if it compiles, runs, breaks nothing, and leaves the app better off:
    loss = 1,000,000 x (things asked for that are not there) + (how much code there is)
This is the same kind of score as DREAMFusion.score, and accepting goes through the same
Better, seek, Phi and install as everything else in DREAMRewrite."""
import collections
import itertools
import subprocess

from net import *

BIG = 1_000_000


def tidy(lines):
    """Import lines, one for each place they come from."""
    by, out = {}, []
    for l in dict.fromkeys(lines):
        m = re.match(r"import (type )?\{ (.*) \} from (['\"].*['\"]);$", l)
        if m:
            by.setdefault((m[3], m[1] or ""), []).append(m[2])
        else:
            out.append(l)
    return sorted(out) + [f"import {k}{{ {', '.join(sorted(dict.fromkeys(v)))} }} from {f};" for (f, k), v in sorted(by.items())]


DULL = set("value values result results data res style item items temp tmp out ret obj val default children return next prev initial current type key props args body handler callback the and for with not true false null undefined string number boolean object array function const let new class name div span button from use set get on is has to of in by math json map filter find reduce slice push length fff error err event aria checked click change label role id ref href src alt title eslint disable date iso now stringify json headers application method post put patch content head".split())
CSS = set("position absolute relative sticky fixed top left right bottom width height min max border radius background box shadow transition color font size weight padding margin display flex align items center justify content gap letter spacing text transform uppercase lowercase var de rgba px none solid inline block grid template columns rows auto fit minmax opacity cursor pointer overflow hidden z index line white space nowrap ellipsis bold italic family serif sans mono scale translate rotate deg blur backdrop filter webkit linear gradient ease all inset between column row wrap start end stretch dim mist surface accent style class className vh vw rem em outline shrink grow self decoration direction resize animation fill stroke x y cx cy r d svg path view georgia cormorant inherit semibold rounded full sm lg xl xs".split())
WORDS = set("break case catch class const continue debugger default delete do else enum export extends false finally for function if import in instanceof new null return super switch this throw true try typeof var void while with let static yield async await of".split())
# Shapes everybody writes, and what they are called.
SHAPES = [(r"^\(?\(?\w+(?:, \w+)*\)? => (?:void )?\w+\.key === 'Enter' && ", "onEnter"),
          (r"\.reduce\(\((\w+), (\w+)\) => \1 \+ \2, 0\) / [\w.]+\.length$", "meanOf"), (r"\.reduce\(\((\w+), (\w+)\) => \1 \+ \2, 0\)$", "sumOf"),
          (r"^Math\.max\(\S+, Math\.min\(", "clampTo"), (r"^Math\.min\(\S+, Math\.max\(", "clampTo"), (r"^Math\.sqrt\( ?(\S+) \* \1 \+ (\S+) \* \2", "lengthOf"), (r"^(\S+) \* \1 \+ (\S+) \* \2(?: \+ (\S+) \* \3)?$", "lengthSquaredOf"),
          (r"^typeof crypto !== 'undefined'.*randomUUID", "newId"), (r"^set\w+\(\(?\w+\)? => \w+\.filter\(\(?(\w+)\)? => \1\.\w+ !== ", "drop<1>"), (r"^\(?\w+\)? => \w+\.filter\(\(?(\w+)\)? => \1\.\w+ !== ", "without<1>"),
          (r"^[a-z]\w*\.find\(\(?(\w+)\)? => \1\.(\w+) === [\w.]+\)$", "by<2>"), (r"^!(\w+) \|\| typeof \1 !== 'object' \|\| Array\.isArray\(\1\)$", "notAnObject"), (r"^on([A-Z]\w+)\(", "watch<1>"),
          (r"\.toLowerCase\(\)\.replace\(/\[\^", "slugOf"), (r"^new Date\(\)\.toISOString\(\)$", "timeNow"), (r"error: '([\w ]{4,24})'.*status: \d+", "<1>Response"), (r"^\{ method: '(\w+)', headers: \{ 'Content-Type': 'application/json' \}, body: JSON\.stringify\(", "json<1>")]
TAGS = {"button": "Button", "a": "Link", "Link": "Link", "input": "Input", "textarea": "Input", "select": "Select", "header": "Header", "img": "Image", "p": "Text", "span": "Text", "h1": "Title", "h2": "Title", "h3": "Title", "h4": "Title",
        "label": "Label", "pre": "Code", "code": "Code", "section": "Section", "li": "Item", "ul": "List", "svg": "Icon", "canvas": "Canvas", "main": "Page", "form": "Form", "nav": "Nav", "div": "Box"}


def looks(css):
    """What a style looks like, the way a person would say it: a small dim text, a raised card, a row."""
    has = lambda r: re.search(r, css)
    num = lambda k: float(m[1]) if (m := re.search(rf"\b{k}: ['\"]?(\d+(?:\.\d+)?)", css)) else 0
    kind = ("StickyBar" if has(r"position: ['\"]sticky") else "Overlay" if has(r"\binset: 0\b") else "Floating" if has(r"position: ['\"]fixed") else "Knob" if has(r"position: ['\"]absolute") and has(r"borderRadius: ['\"](50%|999)") else "Pinned" if has(r"position: ['\"]absolute")
            else "Grid" if has(r"display: ['\"]grid") else "Bar" if has(r"border(Top|Bottom):") and has(r"\bbackground") else "Dot" if has(r"borderRadius: ['\"]50%") and num("width") < 30 and has(r"\bwidth:") else "Pill" if num("borderRadius") >= 99
            else "Card" if has(r"\bbackground") and has("borderRadius") else "Column" if has(r"flexDirection: ['\"]column") else "Row" if has(r"display: ['\"](inline-)?flex") else "Text" if has(r"fontSize|fontWeight|lineHeight|letterSpacing|\bcolor:") else "")
    how = [w for w, r in (("glass", "backdropFilter"), ("caps", r"textTransform: ['\"]uppercase"), ("dim", r"\bcolor:[^,}]*(dim|muted|mist)"), ("accent", r"\bcolor:[^,}]*accent"), ("raised", "boxShadow"), ("spread", "space-between"), ("wrapping", "flexWrap"),
                           ("centered", r"justifyContent: ['\"]center"), ("bold", r"fontWeight: ['\"]?([6-9]00|bold)"), ("wide", r"\bwidth: ['\"]100%")) if has(r)]
    size = num("fontSize")
    return kind, how + (["tiny"] if 0 < size <= 10 else ["small"] if 0 < size <= 13 else ["big"] if size >= 20 else [])




# What was already built to describe the app, and the scripts that keep it true.
UPKEEP = ("scripts/sync-build-memory.mjs", "scripts/wire-orphans.mjs", "repo-visualizer/analyzer.mjs")
KEPT = ("build-memory", "repo-visualizer", "src/engin/generated", "engine/generated")
CARE = re.compile(r"secret|redact|auth|passw|safety|crypt|saniti|escape|token|permission|consent|polic", re.I)
STAMP = re.compile(r"\d{4}-\d\d-\d\dT[\d:.]+Z")


def put(path, data):
    """Written beside the old one and swapped in, so a stop can never leave half a file behind."""
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path + ".dream-part", "wb") as f:
        f.write(data)
    os.replace(path + ".dream-part", path)


class Trouble(Exception):
    pass


class Hands:
    """hands.mjs, kept running. It reads, writes, compiles and runs code, and decides nothing."""

    def __init__(self, engine, root, known=None):
        self.args, self.known, self.p, self.root = ["node", "--max-old-space-size=6000", f"{engine}/hands.mjs", root], known, None, root
        self.start()

    def start(self):
        self.p = subprocess.Popen(self.args, stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True)
        o = self("open", known=self.known)
        self.known = {"print": o["print"], "errors": o["errors"]}

    def __call__(self, what, **a):
        try:
            self.p.stdin.write(json.dumps({"id": 1, "do": what, **a}) + "\n")
            self.p.stdin.flush()
            line = self.p.stdout.readline()
        except (BrokenPipeError, OSError):
            line = ""
        if not line:
            if what != "open":              # it starts again from the files as they are
                self.start()
            raise Trouble("the part that compiles code stopped and was started again")
        o = json.loads(line)
        if "ok" not in o:
            raise Trouble(o["bad"][:300])
        return o["ok"]

    def box(self, job, ms=60000, **a):
        o = self("run", job=job, ms=ms, **a)
        if "ok" not in o:
            raise Trouble(o.get("bad", "it stopped"))
        return o["ok"]

    def relook(self):
        self.known = self("known")

    def close(self):
        if self.p:
            self.p.kill()


@dataclass(frozen=True, eq=False)
class App:
    """One version of the app: the files that differ from the folder, and what is known about it."""
    files: Any              # path -> text
    asked: int              # things asked for that are not there
    size: Any               # how much code there is; None until the compiler has measured it
    job: str = ""
    how: str = ""           # what was tried, so the same thing is never tried twice
    what: str = ""          # one plain sentence for the log
    sure: float = 1.0
    proof: Any = None       # what it has to show when it runs
    calm: bool = False      # it changes where something leads, so pages may look different


class Writer:
    def __init__(self, hands, memory, say):
        self.h, self.m, self.say = hands, memory, say
        self.net = None
        self.done, self.refused, self.before, self.measured = [], [], {}, {}
        self.others, self.pairs = {}, None

    # ------------------------------------------------------------ looking
    def look(self):
        """What is here, what is asked for, and how much code it takes."""
        self.app = self.h("read")
        self.gaps = {}
        for m in self.app["missing"]:
            if m["names"]:
                self.gaps.setdefault(("write", m["ref"]), []).append(m)
        for l in self.app["links"]:
            self.gaps.setdefault(("open" if l["kind"] == "page" else "ask", l["route"]), []).append(l)
        self.asked = sum(len({n for m in v for n in m["names"]}) if k[0] == "write" else 1 for k, v in self.gaps.items())
        self.size = self.app["size"]
        return self.app

    def now(self):
        return App({}, self.asked, self.size)

    # ------------------------------------------------------------ judging: DREAMRewrite, for versions of the app
    def kernel(self, ideas):
        return Kernel(lambda p: Executable(lambda x: None, lambda x, y: ideas), self.loss, self.valid, self.keeps, lambda n: ())

    def compiled(self, q):
        if q.how not in self.measured:
            self.measured = {q.how: self.h("check", files=q.files)}
        return self.measured[q.how]

    def loss(self, q):
        return BIG * q.asked + (self.size + self.compiled(q)["more"] if q.size is None else q.size)

    def no(self, q, why):
        self.m["refused"][q.how] = why[:200]
        self.refused.append((q, why))
        return False

    def valid(self, q):
        """It compiles, together with everything that leans on it, and it does what it is for."""
        c = self.compiled(q)
        if not c["ok"]:
            b = c["bad"][0]
            return self.no(q, f"did not compile: {b['file']}: {b['say'].split('|', 1)[-1]}")
        why = q.proof(q) if q.proof else None
        return self.no(q, why) if why else True

    def keeps(self, p, q):
        """What worked before works the same after: every changed file still loads, functions give the
        same answers, and components and pages still draw the same thing."""
        files = [f for f in q.files if q.files[f] is not None]
        old = [f for f in files if self.h("text", file=f) is not None]
        a = {x["file"]: x for x in self.h.box("load", files=old)}
        b = {x["file"]: x for x in self.h.box("load", files=files, over=q.files)}
        for f in files:
            if "bad" in b[f] and "bad" not in a.get(f, {}):
                return self.no(q, f"{f} no longer loads: {b[f]['bad']}")
        t = self.h("touched", files=old)
        self.ran = 0
        calls = [{**r, "seed": "same", "n": 24} for r in t["runs"] if r][:50]
        if calls:
            for x, y in zip(self.h.box("values", calls=calls), self.h.box("values", calls=calls, over=q.files)):
                if "got" in x and x["got"] != y.get("got"):
                    return self.no(q, "a function gave a different answer afterwards")
                self.ran += "got" in x
        P = self.app["parts"]
        see = [dict(file=f, name=None) for f in t["pages"][:2]] + [dict(file=p["file"], name="default" if p["isDef"] else p["name"], part=1) for p in P if p["file"] in old and p.get("bare") and p["exported"]][:12]
        see = [{**x, "id": i} for i, x in enumerate(see)]
        if see:
            for x, y in zip(self.h.box("open", pages=see), self.h.box("open", pages=see, over=q.files)):
                same = x.get("plain") == y.get("plain") if q.calm else x.get("print") == y.get("print")
                if "bad" not in x and ("bad" in y or not same):
                    return self.no(q, f"{see[x['id']]['file']} did not look the same afterwards")
                self.ran += "print" in x
        return True

    def attempt(self, ideas):
        """DREAMRewrite.advance: the first idea that is Better is installed. If none is, nothing changes."""
        seen = []
        s, _ = advance(self.kernel(q for q in ideas if not seen.append(q)))((Version(self.now()), None))
        if not s.history:
            for q in seen:                       # what is not Better is remembered, whatever the reason
                if q.how not in self.m["refused"]:
                    self.no(q, "it would not make the app smaller or more complete")
            return None
        q = s.live
        size, asked = self.size, self.asked
        for f in q.files:
            self.before.setdefault(f, self.h("text", file=f))
        back = {f: self.h("text", file=f) for f in q.files}
        self.h("take", files=q.files)
        self.look()
        if BIG * self.asked + self.size >= BIG * asked + size:       # measured again on the real thing
            self.h("take", files=back)
            self.look()
            return self.no(q, "the app was not better off once it was in") or None
        self.done.append((q, size - self.size, list(q.files)))
        return q

    def upkeep(self):
        """What was already built to describe the app follows the new code: build-memory, the registry of
        what is connected, the graph and the official names. A file is only rewritten when something in it
        really changed, not just its date."""
        def look():
            out = {}
            for folder in KEPT:
                for base, _, names in os.walk(f"{self.h.root}/{folder}"):
                    for n in names:
                        out[f"{base}/{n}"[len(self.h.root) + 1:]] = open(f"{base}/{n}", "rb").read()
            for f in ("VISUAL-SCHEMATIC.md", "Dreamengin.names.json"):
                if os.path.isfile(f"{self.h.root}/{f}"):
                    out[f] = open(f"{self.h.root}/{f}", "rb").read()
            return out
        was, trouble = look(), []
        for script in UPKEEP:
            if os.path.exists(f"{self.h.root}/{script}"):
                try:
                    p = subprocess.run(["node", script], cwd=self.h.root, capture_output=True, text=True, timeout=300)
                    if p.returncode:
                        trouble.append(f"`{script}` stopped: {(p.stderr.strip().splitlines() or ['no message'])[-1][:160]}")
                except (OSError, subprocess.TimeoutExpired) as e:
                    trouble.append(f"`{script}` did not run: {type(e).__name__}")
        try:
            names = json.load(open(f"{self.h.root}/Dreamengin.names.json", encoding="utf-8"))
        except (OSError, ValueError):
            names = None
        if isinstance(names, dict):
            have = {p["name"] for p in self.app["parts"] if p["exported"] and p["name"] != "default"}
            last = max([int(k[1:]) for k in names if re.fullmatch(r"D\d+", k)] or [0])
            new = sorted(have - {v for v in names.values() if isinstance(v, str)}, key=lambda n: (len(n), n))
            if new:
                put(f"{self.h.root}/Dreamengin.names.json", (json.dumps({**names, **{f"D{last + i}": n for i, n in enumerate(new, 1)}}, indent=2, ensure_ascii=False) + "\n").encode())
        changed, text = [], lambda b: STAMP.sub("", b.decode("utf-8", "replace"))
        for f, now in look().items():
            if was.get(f) != now:
                if f in was and text(was[f]) == text(now):
                    put(f"{self.h.root}/{f}", was[f])
                else:
                    changed.append(f)
                    self.others.setdefault(f, was.get(f))
        code = {f: open(f"{self.h.root}/{f}", encoding="utf-8").read() for f in changed if re.search(r"\.tsx?$", f)}
        if code:
            self.h("take", files=code)
            self.look()
        return sorted(changed), trouble

    def put_back(self):
        """DREAMRewrite.undo, for everything this round wrote."""
        for f, was in self.others.items():
            if re.search(r"\.tsx?$", f):
                self.before.setdefault(f, None if was is None else was.decode("utf-8", "replace"))
            elif was is not None:
                put(f"{self.h.root}/{f}", was)
            elif os.path.exists(f"{self.h.root}/{f}"):
                os.remove(f"{self.h.root}/{f}")
        self.h("take", files=self.before)
        self.look()
        for q, *_ in self.done:
            self.no(q, "the whole app did not build with it")
        done, self.done, self.before, self.others = self.done, [], {}, {}
        return done

    # ------------------------------------------------------------ one round of writing
    def round(self, keep, tries):
        """What is missing comes first, then what is written more than once. How often each kind of
        change has worked before decides what is worth trying."""
        self.done, self.refused, self.before, self.others, self.pairs = [], [], {}, {}, None
        for (kind, ref) in [k for k in self.gaps if k[0] == "write" and f"write {k[1]}" not in self.m["refused"]]:
            self.try_one("write", self.write(ref))
        while len(self.done) < keep:                 # the surest address first; the app is looked at again after each
            idea = next(iter(self.point()), None)
            if idea is None:
                break
            self.try_one(idea.job, [idea])
        while len(self.done) < keep and tries > 0:
            best = self.best_repeat()
            if best is None:
                break
            job, make = best
            idea = make()
            tries -= 1
            if idea is not None:
                self.try_one(job, [idea])
        return self.done

    def try_one(self, job, ideas):
        w = self.m["jobs"].setdefault(job, {"tried": 0, "kept": 0})
        try:
            q = self.attempt(ideas)
        except Trouble as e:
            self.say(f"  {job}: {e}")
            self.look()
            q = None
        w["tried"] += 1
        w["kept"] += q is not None
        if q is not None:
            self.say(f"  + {q.what}")
        elif self.refused:
            self.say(f"  - {self.refused[-1][0].how[:90]}: {self.refused[-1][1][:150]}")
        return q

    def odds(self, job):
        w = self.m["jobs"].get(job, {"tried": 0, "kept": 0})
        return (w["kept"] + 1) / (w["tried"] + 2)

    # ------------------------------------------------------------ 3. one shared version of what is written more than once
    def best_repeat(self):
        P, out = self.app["parts"], []
        by = {}
        for i, p in enumerate(P):
            if p["size"] >= 10 and p["kind"] in ("function", "component", "hook", "type", "value") and p["name"] != "default" and not re.search(r"(^|/)generated/|^(scripts|tests)/", p["file"]):
                by.setdefault(p["hash"], []).append(i)
        for k, v in by.items():
            how = f"share {P[v[0]]['name']} {k}"
            if len(v) > 1 and how not in self.m["refused"]:
                out.append((P[v[0]]["size"] * (len(v) - 1) * self.odds("share " + P[v[0]]["kind"]), how, "share " + P[v[0]]["kind"], lambda v=v, how=how: self.share(v, how)))
        for v in self.twins():
            how = f"same {' '.join(sorted(P[i]['name'] + ' ' + P[i]['hash'] for i in v))}"
            if how not in self.m["refused"]:
                out.append((sum(P[i]["size"] for i in v[1:]) * self.odds("same function"), how, "same function", lambda v=v, how=how: self.same(v, how)))
        for g in self.h("repeats"):
            how = f"fold {g['key']}"
            if how not in self.m["refused"]:
                out.append((g["save"] * self.odds("fold " + g["kind"]), how, "fold " + g["kind"], lambda g=g, how=how: self.fold(g, how)))
        if not out:
            return None
        best = max(out, key=lambda x: (x[0], x[1]))
        return best[2], best[3]

    def twins(self):
        """Functions that are written differently but do the same. The same made-up input goes into every
        function the app has. Two are only the same if 400 tries went through every branch of both, every
        text pattern in them found something, and every answer matched: a part that never ran could be the
        part that differs. Anything about secrets or safety is left alone. The shortest is first."""
        P = self.app["parts"]
        name = lambda i: (P[i]["file"], P[i]["name"], P[i]["hash"])
        if self.pairs is not None:                    # looked for once a round
            at = {name(i): i for i in range(len(P))}
            return [[at[k] for k in v] for v in self.pairs if all(k in at for k in v)]
        ids = [i for i, p in enumerate(P) if p["kind"] == "function" and p["pure"] and p["exported"] and p["name"] != "default" and not re.search(r"(^|/)generated/|^(scripts|tests)/", p["file"]) and not CARE.search(p["file"] + " " + p["name"])]
        runs = [r for r in self.h("types", ids=ids) if r]
        by, out = {}, []
        for r, x in zip(runs, self.h.box("values", 240000, calls=[{**r, "words": [], "numbers": [], "seed": "twin", "n": 24} for r in runs])):
            if "got" in x and x["says"] >= 8:
                by.setdefault((r["sig"], str(md5("\n".join(x["got"])))), []).append(r)
        for v in by.values():
            if len({P[r["id"]]["hash"] for r in v}) < 2:
                continue
            words, numbers = (sorted({w for r in v for w in r.get(k) or []}) for k in ("words", "numbers"))
            hard = self.h.box("values", 60000, cover=True, calls=[{**r, "words": words, "numbers": numbers, "seed": "harder", "n": 400} for r in v])
            same = collections.Counter(str(md5("\n".join(x["got"]))) for x in hard if x.get("whole") and x["says"] >= 20)
            most = max(same, key=lambda k: (same[k], k), default=None)
            v = [r["id"] for r, x in zip(v, hard) if x.get("whole") and x["says"] >= 20 and str(md5("\n".join(x["got"]))) == most]
            leans = {u[0] for u in self.app["uses"] if u[0] in v and u[1] in v and u[0] != u[1]}      # one that only calls the other is not the original
            v = sorted(v, key=lambda i: (i in leans, P[i]["size"], P[i]["file"], P[i]["name"]))
            v = [i for k, i in enumerate(v) if P[i]["file"] not in {P[j]["file"] for j in v[:k]}]
            if len(v) > 1:
                out.append(v)
        self.pairs = [[name(i) for i in v] for v in out]
        return out

    def same(self, ids, how):
        P = self.app["parts"]
        w = self.h("write", how="merge", ids=ids, home=ids[0] if P[ids[0]]["light"] else None)
        if "bad" in w:
            return self.no(App({}, 0, 0, how=how), w["bad"]) or None
        others = ", ".join(f"`{P[i]['name']}` in `{P[i]['file']}`" for i in ids[1:])
        return App(w["files"], self.asked, None, "same", how, f"{others} did exactly what `{P[ids[0]]['name']}` in `{w['to']}` does, in more code. 400 tries went through every line of each and every answer matched, so now there is one.")

    def share(self, ids, how):
        P = self.app["parts"]
        uses = collections.Counter(u[1] for u in self.app["uses"])
        light = sorted((i for i in ids if P[i]["light"]), key=lambda i: (-P[i]["exported"], -uses[i], P[i]["file"]))
        w = self.h("write", how="merge", ids=ids, home=light[0] if light else None)
        if "bad" in w:
            return self.no(App({}, 0, 0, how=how), w["bad"]) or None
        name = P[light[0] if light else ids[0]]["name"]
        return App(w["files"], self.asked, None, "share", how, f"`{name}` was written out {len(ids)} times. Now it is written once, in `{w['to']}`.")

    def fold(self, g, how):
        w = self.h("write", how="fold", i=g["i"], names=self.names(g), home=None)
        if "bad" in w:
            return self.no(App({}, 0, 0, how=how), w["bad"]) or None
        where = f"in {w['across']} files" if w["across"] > 1 else "in one file"
        return App(w["files"], self.asked, None, "fold", how, f"Wrote `{w['name']}` in `{w['to']}`. The same code was written out in {w['places']} places {where}; they all use it now.")

    # ------------------------------------------------------------ 2. addresses that lead nowhere
    def point(self):
        """For every address the app sends people to that is not there, the network says what belongs
        there: a page that exists, a finished screen that no page shows yet, or nothing the app has."""
        P, out = self.app["parts"], []
        plain = lambda i: "[" not in (P[i].get("at") or "[")
        pages = [i for i, p in enumerate(P) if p["kind"] == "page" and plain(i)]
        shown = {u[1] for u in self.app["uses"] if u[2] == "shows" and P[u[0]]["kind"] == "page"}
        screens = [i for i, p in enumerate(P) if p["kind"] == "component" and p["bare"] and p["exported"] and i not in shown and not p["file"].startswith("app/")]
        self.missing = []
        for (kind, route), links in self.gaps.items():
            if kind == "write":
                continue
            rows = [(P[l["from"]]["words"] if l["from"] >= 0 else [], P[l["from"]]["place"] if l["from"] >= 0 else split(l["file"]), l["near"], split(route)) for l in links]
            may = [i for i, p in enumerate(P) if p["kind"] == "api" and p["name"] == links[0]["method"] and plain(i)] if kind == "ask" else pages + screens
            chance = self.net.answer("asks" if kind == "ask" else "opens", rows, [l["from"] for l in links], may)
            i = int(np.argmax(chance[:-1]))
            sure = float(chance[i])
            self.missing.append((kind, route, i, sure, float(chance[-1])))
            if sure < self.net.sure:
                continue
            p = P[i]
            if p["kind"] == "api" and not self.understands(route, links, p):
                if f"{kind} {route} at {p['at']}" not in self.m["refused"]:
                    self.no(App({}, 0, 0, how=f"{kind} {route} at {p['at']}"), "the closest service does not take the same questions or give the same answers")
                continue
            if p["kind"] in ("page", "api"):
                how = f"{kind} {route} at {p['at']}"
                w = self.h("write", how="relink", route=route, to=p["at"], api=kind == "ask")
                what = f"`{route}` led nowhere. {len(w.get('files', {}))} file{'s' * (len(w.get('files', {})) != 1)} that sent people there now send{'s' * (len(w.get('files', {})) == 1)} them to `{p['at']}`."
                proof = None
            else:
                how = f"open {route} with {self.net.book.key[i]}"
                title = " ".join(w[0].upper() + w[1:] for w in links[0]["near"] if w not in ("label", "href", "icon", "route", "id", "emoji", "key", "path", "to", "link", "title")) or " ".join(w[0].upper() + w[1:] for w in split(route))
                w, proof = {"bad": "no page to copy the shape of"}, None
                for like in self.app["patterns"]:
                    w = self.h("write", how="page", route=route, show=i, like=like, title=title)
                    if "bad" not in w:
                        break
                what = f"Wrote the page `{route}`. The app sent people there but it did not exist. It shows `{p['name']}`, which was finished but no page showed it."
                proof = self.opens(route, p)
            if how in self.m["refused"]:
                continue
            q = App(w.get("files", {}), self.asked - 1, None, kind, how, what, sure, proof, calm=True)
            if "bad" in w:
                self.no(q, w["bad"])
            else:
                out.append(q)
        return sorted(out, key=lambda q: (-q.sure, q.how))

    def understands(self, route, links, p):
        """A service only fits if it reads everything it is sent and answers in the words the app waits for."""
        there = self.h("text", file=p["file"]) or ""
        gives = {w for m in re.finditer(r"json\(\s*\{(.*?)\}\s*[,)]", there, re.S) for w in re.findall(r"(?:^|[{,])\s*(\w+)\s*(?=[:,}]|$)", m[1])}
        reads = set(re.findall(r"searchParams\.get\(\s*['\"](\w+)", there))
        common = 0
        for l in links:
            text = self.h("text", file=l["file"]) or ""
            for m in re.finditer(re.escape(route) + r"(?![\w/-])", text):
                after, before = text[m.end():m.end() + 1200], text[max(0, m.start() - 1500):m.start()]
                sent = set(re.findall(r"[?&](\w+)=", after.split("\n")[0]))
                if after.startswith("?${"):
                    sent |= set(re.findall(r"\.(?:set|append)\(\s*['\"](\w+)", before))
                body = re.search(r"JSON\.stringify\(\s*(\{[^}]*\}|\w+)", after[:500])
                told = set(re.findall(r"[{,]\s*(\w+)", body[1])) if body and body[1][0] == "{" else set()
                reply = re.search(r"(?:const|let)\s+(\{[^}]*\}|\w+)[^=\n]*=\s*\(?\s*await\s+\w+\.json\(\)", after)
                waits = set(re.findall(r"[{,]\s*(\w+)", reply[1]) if reply and reply[1][0] == "{" else re.findall(rf"\b{reply[1]}\??\.(\w+)", after) if reply else []) - {"error", "message", "ok", "catch"}
                if (body and body[1][0] != "{") or not sent <= reads or not waits <= gives or any(not re.search(rf"\b{w}\b", there) for w in told):
                    return False
                common += len(told) + len(waits)
        return common > 0

    def opens(self, route, p):
        def proof(q):
            page = next(f for f in q.files if f.endswith("/page.tsx"))
            a, b = self.h.box("open", pages=[dict(id=0, file=page), dict(id=1, file=p["file"], name="default" if p["isDef"] else p["name"], part=1)], over=q.files)
            if "bad" in a or a.get("part") or a.get("goes", "/login") not in ("/login", "/signin"):
                return f"the new page did not open: {a.get('bad') or a.get('part') or a.get('goes')}"
            return None if b.get("size", 0) > 0 and not b.get("part") else f"what it shows did not draw: {b.get('bad') or b.get('part') or 'it is empty'}"
        return proof

    # ------------------------------------------------------------ 1. code the app calls for and does not have
    def write(self, ref):
        """Finds a body for every missing name: pieces of the app's own code, put together, compiled, and run."""
        w = self.h("wanted", ref=ref)
        frags = self.frags = self.h("fragments")
        askers = set(w["files"])
        name = ref.rsplit("/", 1)[-1]
        tops = [f.split("/")[0] for f in w["files"]]
        home = max(dict.fromkeys(tops), key=tops.count)
        file = f"{home}/{name}.ts"
        if self.h("text", file=file) is not None:
            return
        own = {n["name"] for n in w["names"]}
        solved = {}                                             # name -> (parameters, body, import lines, answer type)
        order = sorted(w["names"], key=lambda n: ("boolean" in n["gives"], len(n["params"]), n["name"]))
        texts = {f: self.h("text", file=f) for f in w["files"]}
        spec = "@/" + file[:-3]
        moved = {f: re.sub(r"(['\"])" + re.escape(ref) + r"\1", lambda m: m[1] + spec + m[1], t) for f, t in texts.items()}

        def module(extra=()):
            lines, out = [], []
            for n in order:
                if n["name"] in solved:
                    ps, body, ls, gives = solved[n["name"]]
                    lines += ls
                    out.append((n["name"], ps, gives, body))
            for name, ps, gives, body, ls in extra:
                lines += ls
                out.append((name, ps, gives, body))
            lines = sorted(set(l for l in lines if spec not in l and ref not in l))
            return "\n".join(tidy(lines)) + "\n\n" + "\n\n".join(f"export function {n}({', '.join(ps)}): {g} {{\n  {b}\n}}" for n, ps, g, b in out) + "\n"

        for n in order:
            ps, gives = [], next((g for g in n["gives"] if g), "string")
            for i, p in enumerate(n["params"]):
                p["say"] = "value" if p["type"]["text"] == "unknown" else p["name"]
                p["say"] += str(i) if p["say"] in [x["say"] for x in n["params"][:i]] else ""
                ps.append(f"{p['say']}{'?' if p['optional'] else ''}: {p['type']['text']}")
            types = [l for p in n["params"] for l in p["type"]["lines"]]
            ideas = self.bodies(n, gives, frags, askers, solved, own)
            if not ideas:
                return
            # the compiler goes over all of them at once
            batch = [(f"try{i}", ps, gives, b, ls + types) for i, (s, b, ls, _) in enumerate(ideas)]
            text = module(batch)
            at, wrong = {}, set()
            for i, line in enumerate(text.split("\n")):
                m = re.match(r"export function (try\d+)\(", line)
                if m:
                    at[i] = at[i + 1] = at[i + 2] = m[1]
            for line, said in self.h("lines", file=file, text=text):
                wrong.add(at.get(line, ""))
            alive = [i for i in range(len(ideas)) if f"try{i}" not in wrong]
            # then each one runs: on made-up values, on values the app itself makes, and on both with one thing changed
            best = None
            for c in range(0, min(len(alive), 120), 40):
                some = alive[c:c + 40]
                kept = [batch[i] for i in some]
                shapes, given, truth = [x for x in n["shapes"] if len(x) == len(ps)], None, None
                if gives == "boolean":                           # a check is tried on things that are known to be right
                    given, truth = self.right(n, solved, {file: module(), **moved}, askers)
                    if truth:
                        kept, shapes = kept + [("truth", ps[:1], "string", f"return {truth[0]};", truth[1] + types)], [x[:1] for x in n["shapes"]]
                    elif not given:
                        break

                def tried(names):
                    """If one of them breaks the box, the rest still get their turn."""
                    k = [x for x in kept if x[0] in names or x[0] == "truth"]
                    try:
                        return self.h.box("trials", file=file, names=names, types=None if given else shapes, given=given, n=10, truth="truth" if truth else None, over={file: module(k), **moved})
                    except Trouble as e:
                        half = len(names) // 2
                        return tried(names[:half]) + tried(names[half:]) if half else [{"bad": str(e)}]
                res = tried([batch[i][0] for i in some])
                for i, r in zip(some, res):
                    good = self.fits(gives, r)
                    if good is not None and (best is None or good + ideas[i][0] > best[0]):
                        best = (good + ideas[i][0], i, r)
                if best:
                    break
            if best is None:
                self.no(App({}, 0, 0, how=f"write {ref}"), f"nothing made from the app's own pieces works as `{n['name']}`")
                return
            s, b, ls, made = ideas[best[1]]
            solved[n["name"]] = (ps, b, ls + types, gives)
            self.say(f"  {n['name']}: {len(ideas)} ideas, {len(alive)} compiled, kept  {b[:110]}")
        files = {file: module(), **moved}
        steps = self.h("chains", files=sorted(askers))

        def proof(q):
            """The app's own functions, fed to each other, have to be happy with it."""
            said = self.h.box("live", steps=steps, seeds=1, over=q.files)[0]
            glad = [k for x in said for k, v in x.items() if v is True or (v == 0 and v is not False and re.search("error|issue|problem", k, re.I))]
            sad = [k for x in said for k, v in x.items() if v is False and re.search("valid|verif|integrity|match", k, re.I)]
            self.proved = f"{sum('bad' not in x for x in said)} of the app's own functions ran on it, {len(glad)} of their checks passed"
            return None if len(glad) > len(sad) else "the app's own checks were not happy with it"
        yield App(files, self.asked - len(own), None, "write", f"write {ref}",
                  f"Wrote the missing file `{file}` with {', '.join(f'`{n}`' for n in sorted(own))}. {len(askers)} files were asking for it.", 1.0, proof)

    def bodies(self, n, gives, frags, askers, solved, own):
        """Ideas for one function, best first: (how likely, body, import lines, pieces used)."""
        P = [p["say"] for p in n["params"]]
        want = {w: self.net.rare(w) for w in split(n["name"])}
        near = set(n["near"])

        def worth(f):
            words = set(f["words"])
            hit = sum(v for w, v in want.items() if w in words) / max(1e-9, sum(want.values()))
            return 3 * hit + 0.3 * len(near & words) / (1 + len(words)) + 0.25 * math.log1p(f["n"]) + 0.8 * bool(askers & set(f["files"]))
        fill = lambda f, xs: re.sub("\x01(\\d+)\x02", lambda m: xs[int(m[1])], f["body"])
        mine = lambda f: any(re.search(rf"\b{o}\(", f["body"]) for o in own - set(solved))
        round_trip = [f"'@/{f.rsplit('.', 1)[0]}'" for f in askers]      # the askers lean on this code, so it cannot lean on them
        F = [f for f in frags if not mine(f) and not any(r in l for r in round_trip for l in f["lines"])]
        for k, (ps, body, ls, g) in solved.items():             # what it has just written is a piece too
            F.append(dict(body=f"{k}({', '.join(chr(1) + str(i) + chr(2) for i in range(len(ps)))})", type=g, holes=["any"] * len(ps), lines=[], n=8, files=list(askers), words=split(k)))
        one = [f for f in F if len(f["holes"]) == 1]
        text = sorted((f for f in one if f["type"] == "string"), key=worth, reverse=True)
        out = []
        if gives == "boolean":
            obj = n["params"][0]["keys"] if len(P) == 1 else []
            for f in text[:60]:
                if len(P) == 2:                                  # does one thing, worked out, equal the other?
                    for a, b in ((0, 1), (1, 0)):
                        out.append((worth(f) + 0.2 * (a == 0), f"return {fill(f, [P[a]])} === {P[b]};", f["lines"], [f]))
                for k, t in obj:                                 # does everything but one entry, worked out, equal that entry?
                    if t == "string":
                        same = len(set(split(k)) & near) + 2 * len(set(split(k)) & (set(split(f["body"])) | {w for w in want})) / max(1, len(split(k)))
                        out.append((worth(f) + same, f"const {{ {k}, ...rest }} = {P[0]};\n  return {fill(f, ['rest'])} === {k};", f["lines"], [f]))
            for f in F:
                if f["type"] == "boolean" and len(f["holes"]) == len(P):
                    out.append((worth(f), f"return {fill(f, P)};", f["lines"], [f]))
        else:
            fit = [f for f in F if f["type"] == gives]
            whole = P[0] if len(P) == 1 else "{ " + ", ".join(P) + " }"
            for f in fit:
                if len(f["holes"]) == len(P):
                    out.append((worth(f) + 0.3, f"return {fill(f, P)};", f["lines"], [f]))
                if len(P) > 1 and len(f["holes"]) == 1:
                    out.append((worth(f) + 0.3, f"return {fill(f, [whole])};", f["lines"], [f]))
            inner = sorted((f for f in one if f["type"] in ("string", "any") or "Uint8Array" in f["type"]), key=lambda f: 0.6 * math.log1p(f["n"]) + worth(f) * 0.3, reverse=True)[:40]
            for f in sorted((f for f in fit if len(f["holes"]) == 1), key=worth, reverse=True)[:40]:
                for g in inner:
                    if f is not g:
                        out.append((worth(f) + 0.3 * worth(g) - 0.4, f"return {fill(f, [fill(g, [whole])])};", f["lines"] + g["lines"], [f, g]))
        seen, best = set(), []
        out = [(s - 0.015 * len(b), b, ls, made) for s, b, ls, made in out]      # the less it takes, the better
        for x in sorted(out, key=lambda x: (-x[0], x[1])):
            if x[1] not in seen and "\n" not in x[1].split(";\n  return")[0]:
                seen.add(x[1])
                best.append(x)
        # the same idea with a wrapper taken off is a shorter idea
        for s, b, ls, made in best[:40]:
            for m in re.finditer(r"new \w+\((\w+)\)", b):
                c = b[:m.start()] + m[1] + b[m.end():]
                if c not in seen:
                    seen.add(c)
                    best.append((s + 0.1, c, ls, made))
        return sorted(best, key=lambda x: (-x[0], x[1]))[:700]

    # ------------------------------------------------------------ naming
    def names(self, g):
        """What to call a shared piece: what its shape says it is, then what the app itself calls it most
        often, then what it is made of."""
        have, jsx, style, n = {p["name"] for p in self.app["parts"]}, g["kind"] == "jsx", g["kind"] == "style", g["n"]
        text = re.sub(r"/\*.*?\*/|(?<!:)//[^\n]*|\{\s*\}", " ", g["text"], flags=re.S)
        cap = lambda ws: "".join(w[0].upper() + w[1:] for w in ws)
        low = lambda t: t[:1].lower() + t[1:]
        flat, out = " ".join(text.split()), []
        for shape, name in SHAPES:
            m = re.search(shape, flat)
            if m:
                out.append(low(m.expand(name)) if m.re.groups < 1 else low(re.sub(r"<(\d)>", lambda k: cap(split(m[int(k[1])])), name)))
        look, how = looks(text.split("}}")[0] if jsx else text)
        # what the app calls it, word by word; msg counts for message
        votes, names = collections.Counter(), {}
        for k, c in g["called"].items():
            kind, name = k.split(" ", 1)
            ws = [w for w in split(re.sub(r"^(create|make|build|get|to|compute|resolve|new|calc|calculate)(?=[A-Z])", "", name)) if w.isalpha()]
            if ws:
                names[tuple(ws)] = kind
                for w in ws:
                    votes[w] += c * (2 if kind == "fn" else 1)
        full = {x: next((y for y in sorted(votes, key=lambda y: (-votes[y], y)) if len(y) > len(x) and y[0] == x[0] and re.match(".*".join(map(re.escape, x)), y)), x) if len(x) < 4 or x in ("err", "msg", "resp") else x for x in votes}
        for x, y in full.items():
            if x != y:
                votes[y] += votes[x]
        bare = re.sub(r"style=\{\{.*?\}\}|className=(\"[^\"]*\"|\{[^}]*\})", " ", text, flags=re.S) if jsx else text
        own = [w for w in split(re.sub(r"\bvar\(--[^)]*\)|rgba?\([^)]*\)|#[0-9a-fA-F]{3,8}|HTML\w*", " ", bare)) if w.isalpha()]
        called = sorted((ws for ws in {tuple(full[w] for w in ws) for ws in names} if not all(w in CSS or w in DULL for w in ws)), key=lambda ws: (-sum(votes[w] for w in ws) / len(ws) - 0.5 * any(w in own for w in ws), len("".join(ws)), ws))
        fine = lambda w: w.isalpha() and len(w) > 2 and w not in CSS and w not in DULL and w not in WORDS
        first = split(m[1]) if g["kind"] == "data" and (m := re.match(r"\{ (\w+):", flat)) else []
        score = {w: (0.5 * (w in own) + (w in first) + 0.5 * (w + ":" in flat or cap([w]) in flat) + g["round"].get(w, 0) / n) * self.net.rare(w) for w in {*own, *(w for w, c in g["round"].items() if c > 0.5 * n)} if fine(w)}
        top = sorted(score, key=lambda w: (-score[w], w))[:6]
        tag = TAGS.get(g["tag"], cap(split(g["tag"])) if g["tag"][:1].isupper() else "")
        if jsx:
            end = tag if tag != "Box" else {"Text": "Text", "": "Box"}.get(look, look)
            for a in [w for w in top if w not in end.lower()][:4]:
                out.append(cap([a]) + end)
            out += [cap(how[:k]) + end for k in range(1, len(how) + 1)] + [cap([a, b]) + end for a, b in itertools.combinations(top[:4], 2)]
        elif style:
            end = tag if tag not in ("", "Box", "Text", "Section") else look
            out += [low(cap(how[:k]) + end) + "Style" for k in ((1, 2, 3, 0) if end in ("Text", "Row", "Column", "Card", "") else (0, 1, 2, 3))] if end or how else []
            out += [low(cap([a]) + end) + "Style" for a in top[:3]]
        else:
            end = "Of" if g["holes"] else "Now" if "(" in text else ""
            if g["kind"] == "handler":
                m = re.search(r"=>\s*\(?\s*<(\w+)|return\s*\(?\s*<(\w+)", text)
                shown = m and TAGS.get(m[1] or m[2], cap(split(m[1] or m[2])))
                end = (shown if shown != "Box" else {"": "Box"}.get(look, look)) + "For" if m else cap(split(g["tag"])) if g["tag"].startswith("on") else "Handler"
                out += [low(end)] if m else []
            elif "NextResponse" in text or "new Response" in text:
                end = "Response"
            elif "gradient(" in text:
                end = "Gradient"
            out += [low(cap(ws)) + end if end or len(ws) > 1 else "the" + cap(ws) for ws in called]
            out += [low(cap([a])) + end for a in top[:4] if end]
            out += [low(cap(ws)) + ("" if end in ("Of", "Now") else end) for ws in itertools.combinations(top[:4], 2)]
        return [n for n in dict.fromkeys(out) if n not in have and n.lower() not in DULL and not re.search(r"([a-z]{3,})\1", n.lower()) and re.fullmatch(r"[A-Za-z]\w{2,40}", n) and n not in WORDS]

    def fits(self, gives, r):
        """None if it failed its trials, otherwise how well they went."""
        if "bad" in r or not r["says"]:
            return None
        notice = sum(r["seen"]) / max(1, len(r["seen"]))
        if notice < 0.95:                                        # when the input changes, so must the answer
            return None
        if gives == "boolean":                                   # yes to what is right, no to the same thing altered
            return 1.0 if all(x == "true" for x in r["says"]) else None
        if gives == "string":                                    # a name for something is short and always as long
            said = [json.loads(x) for x in r["says"]]
            return 0.5 * sum(len(x) <= 80 for x in said) / len(said) + 0.5 * (len({len(x) for x in said}) == 1)
        return 0.0

    def right(self, n, solved, over, askers):
        """What a check has to say yes to: things the app makes itself, with what is written so far."""
        if len(n["params"]) == 1 and n["params"][0].get("part") is not None:
            m = self.h("makers", part=n["params"][0]["part"])
            near = [x for x in m["makers"] if x["file"] in askers] or m["makers"]
            return [[v] for v in self.h.box("harvest", makers=near[:4], want=m["want"], over=over)[:8]], None
        if len(n["params"]) == 2 and n["params"][1]["type"]["text"] == "string":
            # the app works the value out itself next to the place where it checks it
            for f in self.frags:
                if len(f["holes"]) == 1 and f["type"] == "string" and askers & set(f["files"]) and any(re.search(rf"\b{k}\(", f["body"]) for k in solved):
                    return None, (re.sub("\x01\\d+\x02", n["params"][0]["say"], f["body"]), [])
        return None, None
