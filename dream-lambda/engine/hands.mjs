// DREAM Lambda: the hands. Reads the app in dream-lambda/repository the way the compiler
// does, writes candidate code, compiles it, and runs it. It never decides anything.
import { createRequire } from 'node:module';
import { fork } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import readline from 'node:readline';
import url from 'node:url';
import vm from 'node:vm';

const SELF = url.fileURLToPath(import.meta.url);
const ROOT = path.resolve(process.argv[2]);
const need = createRequire(path.join(ROOT, 'package.json'));
const ts = need('typescript');
const S = ts.SyntaxKind;
const TRY = ['', '.ts', '.tsx', '.d.ts', '.js', '.jsx', '.mjs', '.cjs', '.json', '/index.ts', '/index.tsx', '/index.js', '/index.mjs'];
const md5 = (s) => crypto.createHash('md5').update(s).digest('hex').slice(0, 16);
const isFile = (p) => { try { return fs.statSync(p).isFile(); } catch { return false; } };

if (process.argv[3] === 'run') box(); else hands();

// ------------------------------------------------------------------ the sealed box: runs code
// The app's own modules are loaded from the folder, with the candidate's files laid over them.
// Nothing in here can write a file, open a connection or start a program, and time and chance
// are fixed, so the same code always gives the same answer.
function box() {
  const real = { setTimeout, clearTimeout }, bye = process.exit.bind(process);
  process.on('disconnect', () => bye(0));        // when the engine is gone, so is this
  const deny = (what) => () => { throw new Error(`sealed: ${what}`); };
  for (const k of ['writeFile', 'writeFileSync', 'appendFile', 'appendFileSync', 'rm', 'rmSync', 'unlink', 'unlinkSync', 'rename',
    'renameSync', 'mkdir', 'mkdirSync', 'rmdir', 'rmdirSync', 'copyFile', 'copyFileSync', 'createWriteStream', 'cp', 'cpSync']) {
    fs[k] = deny(`fs.${k}`);
    if (fs.promises[k]) fs.promises[k] = async () => deny(`fs.${k}`)();
  }
  const builtin = createRequire(SELF);
  for (const [m, ks] of [['child_process', ['spawn', 'exec', 'execFile', 'fork', 'spawnSync', 'execSync', 'execFileSync']],
    ['net', ['connect', 'createConnection', 'createServer']], ['tls', ['connect']], ['dgram', ['createSocket']],
    ['http', ['request', 'get', 'createServer']], ['https', ['request', 'get', 'createServer']], ['http2', ['connect']]]) {
    const lib = builtin(m);
    for (const k of ks) try { lib[k] = deny(`${m}.${k}`); } catch { /* fixed by node */ }
  }
  globalThis.fetch = async () => { throw new Error('sealed: fetch'); };
  globalThis.WebSocket = class WebSocket { close() {} send() {} addEventListener() {} removeEventListener() {} };
  process.exit = deny('exit');
  process.env = { PATH: process.env.PATH, NODE_ENV: 'development', DEV_BYPASS_AUTH: 'true', DEV_ADMIN: 'true', TZ: 'UTC' };
  const NOW = Date.UTC(2026, 0, 2, 3, 4, 5);
  const RealDate = Date;
  globalThis.Date = class Date extends RealDate {
    constructor(...a) { if (a.length) super(...a); else super(NOW); }
    static now() { return NOW; }
  };
  let chance = 1;
  const roll = () => { chance = (Math.imul(chance ^ (chance >>> 15), 1 | chance) + 0x6d2b79f5) | 0; let t = chance; t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  Math.random = () => roll();
  try { performance.now = () => 0; } catch { /* fixed by node */ }
  const uuid = () => '00000000-0000-4000-8000-000000000000';
  try { Object.defineProperty(globalThis.crypto, 'randomUUID', { value: uuid }); } catch { /* fixed by node */ }
  const timers = new Set();
  globalThis.setTimeout = (f, ms, ...a) => { const t = real.setTimeout(f, Math.min(ms || 0, 5), ...a); timers.add(t); return t; };
  globalThis.setInterval = () => 0;
  globalThis.requestAnimationFrame = () => 0;
  globalThis.cancelAnimationFrame = () => {};
  console.log = console.info = console.warn = console.error = console.debug = () => {};
  process.on('unhandledRejection', () => {});
  process.on('uncaughtException', () => {});

  const React = need('react');
  const h = React.createElement;
  const plain = (tag, keep) => React.forwardRef((props, ref) => {
    const p = {}; for (const k in props) if (keep.has(k) || /^(aria|data)-/.test(k)) p[k] = props[k];
    return h(tag, { ...p, ref }, props.children);
  });
  const go = (to) => { throw Object.assign(new Error('redirect'), { goes: String(to) }); };
  const router = { push() {}, replace() {}, back() {}, forward() {}, refresh() {}, prefetch() {} };
  const jar = { get() {}, getAll: () => [], set() {}, delete() {}, has: () => false, toString: () => '' };
  const STUBS = {
    'next/navigation': { redirect: go, permanentRedirect: go, notFound: () => go('not-found'), useRouter: () => router, usePathname: () => '/',
      useSearchParams: () => new URLSearchParams(), useParams: () => ({}), useSelectedLayoutSegment: () => null, useSelectedLayoutSegments: () => [],
      useServerInsertedHTML() {} },
    'next/server': (() => {
      class NextResponse extends Response {
        static json(b, i) { return new NextResponse(JSON.stringify(b), { ...i, headers: { 'content-type': 'application/json', ...(i && i.headers) } }); }
        static redirect(u, i) { return new NextResponse(null, { status: typeof i === 'number' ? i : 307, headers: { location: String(u) } }); }
        static next() { return new NextResponse(null); }
        static rewrite() { return new NextResponse(null); }
        get cookies() { return jar; }
      }
      class NextRequest extends Request { get nextUrl() { const u = new URL(this.url); u.clone = () => new URL(this.url); return u; } get cookies() { return jar; } }
      return { NextResponse, NextRequest, connection: async () => {}, after() {}, userAgent: () => ({}) };
    })(),
    'next/headers': { cookies: async () => jar, headers: async () => new Headers(), draftMode: async () => ({ isEnabled: false }) },
    'next/cache': { revalidatePath() {}, revalidateTag() {}, unstable_cache: (f) => f, cacheLife() {}, cacheTag() {}, unstable_noStore() {}, updateTag() {}, refresh() {} },
    'next/link': plain('a', new Set(['href', 'className', 'style', 'id', 'title', 'role', 'children'])),
    'next/image': plain('img', new Set(['src', 'alt', 'width', 'height', 'className', 'style', 'id'])),
    'next/script': () => null,
    'next/dynamic': (load, o) => { const L = React.lazy(async () => { const m = await load(); return { default: m.default || m }; }); return (p) => h(React.Suspense, { fallback: o && o.loading ? h(o.loading) : null }, h(L, p)); },
    'server-only': {}, 'client-only': {},
  };
  const font = new Proxy({}, { get: (_, k) => (k === '__esModule' ? true : () => ({ className: '', variable: '', style: {} })) });

  const made = new Map();       // text hash -> compiled javascript
  let over = {}, mods = new Map(), counting = false;
  const textOf = (rel) => (rel in over ? over[rel] : fs.readFileSync(path.join(ROOT, rel), 'utf8')).replace(/^#!.*/, '');
  const there = (rel) => (rel in over ? over[rel] !== null : isFile(path.join(ROOT, rel)));
  function find(from, ref) {
    const b = ref.startsWith('@/') ? ref.slice(2) : ref.startsWith('.') ? path.posix.normalize(path.posix.join(path.posix.dirname(from), ref)) : null;
    if (b === null) return null;
    for (const t of TRY) if (there(b + t)) return b + t;
    const m = b.replace(/\.(m|c)?jsx?$/, '');
    for (const t of ['.ts', '.tsx']) if (there(m + t)) return m + t;
    throw new Error(`Cannot find module '${ref}'`);
  }
  function load(rel) {
    const old = mods.get(rel);
    if (old) return old.exports;
    const module = { exports: {} };
    mods.set(rel, module);
    if (/\.json$/.test(rel)) return (module.exports = JSON.parse(textOf(rel)));
    if (!/\.[cm]?[jt]sx?$/.test(rel)) return module.exports;
    const text = textOf(rel), key = md5(rel + text);
    let js = made.get(key);
    if (js === undefined) {
      js = ts.transpileModule(text, { fileName: rel, compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true, allowJs: true } }).outputText.replace(/\bimport\.meta\.url\b/g, '"file:///app"').replace(/\bimport\.meta\b/g, '({})');
      made.set(key, js);
    }
    const local = createRequire(path.join(ROOT, rel));
    const req = (ref) => {
      if (ref in STUBS) { const s = STUBS[ref]; return typeof s === 'function' || s.$$typeof ? { __esModule: true, default: s } : s; }
      if (ref.startsWith('next/font')) return font;
      if (/\.(css|scss|svg|png|jpe?g|webp|glsl|wgsl)(\?.*)?$/.test(ref)) return {};
      const at = find(rel, ref);
      return at ? load(at) : local(ref);
    };
    try {
      vm.runInThisContext(`(function(exports,require,module,__filename,__dirname){${js}\n})${counting ? ' // branches are counted' : ''}`, { filename: rel })(module.exports, req, module, path.join(ROOT, rel), path.join(ROOT, path.dirname(rel)));
    } catch (e) { mods.delete(rel); throw e; }
    return module.exports;
  }

  // values are written out the same way every time, so answers can be compared
  function show(v, d = 0, seen = new Set()) {
    if (v === null) return 'null';
    const t = typeof v;
    if (t === 'number') return Object.is(v, -0) ? '0' : Number.isInteger(v) || !Number.isFinite(v) ? String(v) : v.toPrecision(12).replace(/0+$/, '');
    if (t === 'string') return JSON.stringify(v.length > 4000 ? v.slice(0, 4000) + md5(v) : v);
    if (t === 'bigint') return v + 'n';
    if (t === 'function') return '[function]';
    if (t !== 'object') return String(v);
    if (seen.has(v) || d > 7) return '[again]';
    seen.add(v);
    let out;
    if (Array.isArray(v) || ArrayBuffer.isView(v)) out = '[' + Array.from(v.length > 400 ? v.slice(0, 400) : v, (x) => show(x, d + 1, seen)).join(',') + ']' + (v.length > 400 ? v.length : '');
    else if (v instanceof RealDate) out = `Date(${+v})`;
    else if (v instanceof Map) out = 'Map' + show([...v], d + 1, seen);
    else if (v instanceof Set) out = 'Set' + show([...v], d + 1, seen);
    else if (v instanceof Error) out = `Error(${v.message})`;
    else if (v instanceof Response) out = `Response(${v.status})`;
    else out = '{' + Object.keys(v).filter((k) => v[k] !== undefined).sort().map((k) => `${k}:${show(v[k], d + 1, seen)}`).join(',') + '}';
    seen.delete(v);
    return out;
  }

  // values made to fit a type
  const POOL = { s: ['', 'a', 'dream', 'Hello World', 'x-1', '2026-01-02T03:04:05Z', 'https://a.com/b?c=1', '#a1b2c3', '  two  words ', '12'], n: [0, 1, -1, 2, 0.5, 10, 100, -3.25, 1e6, 3] };
  let sparse = false;             // leave out whatever may be left out
  function make(t, rnd, pool, d = 0) {
    const one = (a) => a[Math.floor(rnd() * a.length)];
    switch (t.k) {
      case 's': return rnd() < 0.6 ? one(pool.s) : one(POOL.s);
      case 'n': return rnd() < 0.3 ? one(pool.n) : rnd() < 0.6 ? one(POOL.n) : Math.round((rnd() * 40 - 10) * 100) / 100;
      case 'b': return rnd() < 0.5;
      case 'v': return t.v;
      case 'null': return null;
      case 'undef': return undefined;
      case 'or': return make(one(t.of), rnd, pool, d);
      case 'list': return t.of.k === 'no' ? [] : Array.from({ length: d > 2 ? Math.floor(rnd() * 2) : t.n3 ? 3 * Math.floor(1 + rnd() * 3) : Math.floor(rnd() * 5) }, () => make(t.of, rnd, pool, d + 1));
      case 'tuple': return t.of.map((x) => make(x, rnd, pool, d + 1));
      case 'obj': { const o = {}; for (const [k, x, opt] of t.p) if (!opt || (!sparse && rnd() < 0.6)) o[k] = make(x, rnd, pool, d + 1); return o; }
      case 'dict': { const o = {}; if (t.of.k !== 'no') for (let i = Math.floor(rnd() * 4); i > 0; i--) o[one(pool.s) || 'k'] = make(t.of, rnd, pool, d + 1); return o; }
      case 'fn': { const back = t.r; return (...a) => (back ? make(back, seeded(md5(show(a))), pool, d + 1) : undefined); }
      case 'date': return new Date(NOW - Math.floor(rnd() * 1e9));
      case 'map': return new Map(Array.from({ length: Math.floor(rnd() * 3) }, () => [make(t.key, rnd, pool, d + 1), make(t.of, rnd, pool, d + 1)]));
      case 'set': return new Set(Array.from({ length: Math.floor(rnd() * 3) }, () => make(t.of, rnd, pool, d + 1)));
      case 'bytes': return (globalThis[t.of] || Uint8Array).from(Array.from({ length: t.n3 ? 9 : Math.floor(rnd() * 9) }, () => Math.floor(rnd() * 9)));
      case 'buffer': return new Uint8Array(Array.from({ length: Math.floor(rnd() * 9) }, () => Math.floor(rnd() * 255))).buffer;
      case 'any': return one([one(POOL.s), one(POOL.n), true, null, [1, 2], { a: 1, b: 'x' }]);
      default: throw new Error('cannot make a value of this type');
    }
  }
  function alter(args, rnd) {      // the same input with one small thing changed
    const spots = [];
    (function v(o, d) {
      if (!o || typeof o !== 'object' || d > 6) return;
      if (ArrayBuffer.isView(o)) { if (o.length) spots.push([o, Math.floor(rnd() * o.length)]); return; }
      for (const k of Object.keys(o)) { const x = o[k]; if (['number', 'string', 'boolean'].includes(typeof x)) spots.push([o, k]); else v(x, d + 1); }
    })(args, 0);
    if (!spots.length) return null;
    const [o, k] = spots[Math.floor(rnd() * spots.length)], x = o[k];
    o[k] = typeof x === 'number' ? x + 1 : typeof x === 'string' ? x + 'x' : !x;
    return args;
  }
  function seeded(text) {
    let a = parseInt(md5(text).slice(0, 8), 16);
    return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const within = (p, ms) => Promise.race([p, new Promise((_, no) => real.setTimeout(() => no(new Error('too slow')), ms).unref?.())]);
  function held(f, ms) {           // an endless loop is stopped, not waited for
    globalThis.__job = f;
    return new vm.Script('__job()').runInThisContext({ timeout: ms });
  }
  const tidy = () => { for (const t of timers) real.clearTimeout(t); timers.clear(); };
  async function answer(f, args, ms = 400) {
    chance = 7;
    try { let r = held(() => f(...args), ms); if (r && typeof r.then === 'function') r = await within(r, 900); return show(r); } catch (e) { return e && e.goes ? `goes to ${e.goes}` : `throws ${String((e && e.message) || e).slice(0, 160)}`; } finally { tidy(); }
  }
  async function paint(el) {
    const { renderToReadableStream } = need('react-dom/server.browser');
    let bad = null;
    const s = await within(renderToReadableStream(el, { onError(e) { bad = bad || e; } }), 4000);
    await within(s.allReady, 4000);
    const html = await new Response(s).text();
    if (bad && html.length < 40) throw bad;
    return { html, bad };
  }
  // Which branches of the app's code ran (V8 counts them itself), and which text patterns ever found something.
  const { Session } = builtin('inspector'), exec = RegExp.prototype.exec, found = new Map(); let probe = null, inside = false;
  function watch(on) {
    counting = on; mods = new Map();
    if (!probe) { probe = new Session(); probe.connect(); probe.post('Profiler.enable'); }
    if (on) probe.post('Profiler.startPreciseCoverage', { callCount: true, detailed: true }); else probe.post('Profiler.stopPreciseCoverage');
    RegExp.prototype.exec = on ? function (t) { const r = exec.call(this, t); if (inside) found.set(this.source, !!r || found.get(this.source) || false); return r; } : exec;
  }
  function unseen() {
    let r = []; const never = [...found.values()].includes(false); found.clear();
    probe.post('Profiler.takePreciseCoverage', (e, x) => { r = x ? x.result : []; });
    return never || r.some((x) => there(x.url) && x.functions.some((f) => f.ranges[0].count > 0 && (!f.isBlockCoverage || f.ranges.some((b) => b.count === 0))));
  }
  const JOBS = {
    async values({ calls, cover }) { // run functions on made-up inputs that fit their types
      const out = [];
      if (cover) watch(true);
      for (const c of calls) {
        let f;
        try { f = held(() => load(c.file), 4000)[c.name]; if (typeof f !== 'function') throw new Error('not a function here'); } catch (e) { out.push({ id: c.id, bad: String(e.message || e).slice(0, 160) }); continue; }
        const pool = { s: [...POOL.s, ...(c.words || [])], n: [...POOL.n, ...(c.numbers || [])] };
        const got = [], said = new Set(); let t0 = process.hrtime.bigint();
        if (cover) unseen();
        for (let i = 0; i < c.n; i++) {
          let args; const rnd = seeded(`${c.seed}|${i}`);
          try { args = c.types.map((t) => make(t, rnd, pool)); } catch (e) { got.push('unmade'); continue; }
          inside = !!cover; const a = await answer(f, args); inside = false;
          if (!a.startsWith('throws')) said.add(a);
          got.push(a + (args.some((x) => x && typeof x === 'object') ? '|' + md5(show(args)) : ''));
        }
        out.push({ id: c.id, got, says: said.size, whole: cover ? !unseen() : undefined, ms: Number(process.hrtime.bigint() - t0) / 1e6 });
      }
      if (cover) watch(false);
      return out;
    },
    async open({ pages }) {        // open pages the way a visitor would
      const out = [];
      for (const p of pages) {
        try {
          const m = held(() => load(p.file), 8000);
          const C = p.name && p.name !== 'default' ? m[p.name] : m.default;
          if (typeof C !== 'function' && !(C && C.$$typeof)) throw new Error('no page here');
          let el;
          if (p.part) el = h(C, {});
          else { const given = { params: Promise.resolve({}), searchParams: Promise.resolve({}) }; el = C.constructor && C.constructor.name === 'AsyncFunction' ? await within(C(given), 4000) : h(C, given); }
          const { html, bad } = await paint(el);
          out.push({ id: p.id, size: html.replace(/<[^>]*>/g, '').trim().length + (html.match(/<(input|button|canvas|img|a)\b/g) || []).length, html: html.length, print: md5(html), plain: md5(html.replace(/ href="[^"]*"/g, '')), part: bad ? String(bad.message).slice(0, 160) : undefined });
        } catch (e) { out.push(e && e.goes ? { id: p.id, goes: e.goes } : { id: p.id, bad: String((e && e.message) || e).slice(0, 200) }); } finally { tidy(); }
      }
      return out;
    },
    async load({ files }) {        // does each file still load and run?
      return files.map((f) => { try { held(() => load(f), 8000); return { file: f, ok: true }; } catch (e) { return { file: f, bad: String((e && e.message) || e).slice(0, 200) }; } });
    },
    async ask({ routes }) {        // call API routes with the request the app would send
      const out = [];
      const { NextRequest } = STUBS['next/server'];
      for (const r of routes) {
        try {
          const f = held(() => load(r.file), 8000)[r.method];
          if (typeof f !== 'function') throw new Error(`no ${r.method} here`);
          const res = await within(Promise.resolve(f(new NextRequest(`http://localhost${r.url}`, { method: r.method, ...(r.method === 'GET' ? {} : { body: '{}', headers: { 'content-type': 'application/json' } }) }), { params: Promise.resolve({}) })), 4000);
          if (!(res instanceof Response)) throw new Error('gives no response');
          out.push({ id: r.id, status: res.status, body: (await res.text()).slice(0, 200) });
        } catch (e) { out.push({ id: r.id, bad: String((e && e.message) || e).slice(0, 200) }); } finally { tidy(); }
      }
      return out;
    },
    async harvest({ makers, want }) {  // values of a type that the app itself makes
      const out = [];
      for (const c of makers) {
        let f; try { f = held(() => load(c.file), 4000)[c.name]; } catch { continue; }
        if (typeof f !== 'function') continue;
        for (let i = 0; i < 12 && out.length < 40; i++) {
          let r; const rnd = seeded(`${c.id}|${i}`);
          try { chance = 7; r = held(() => f(...c.types.map((t) => make(t, rnd, POOL))), 1500); if (r && r.then) r = await within(r, 900); } catch { continue; } finally { tidy(); }
          for (const k of c.path) r = r && r[k];
          if (r && typeof r === 'object' && want.every((k) => k in r)) out.push(r);
        }
      }
      return out.map((v) => JSON.parse(JSON.stringify(v)));
    },
    async trials({ file, names, types, given, n, truth }) {
      // What each candidate says, and whether it notices when one small thing in its input changes.
      const m = held(() => load(file), 8000), out = [];
      const inputs = (given || []).map((v) => () => v);
      if (types && types.length) for (let i = 0; i < n; i++) {
        const set = types[i % types.length], fill = () => set.map((t) => make(t, seeded(`trial|${i}`), POOL));
        if (!truth) { inputs.push(fill); continue; }
        let t; try { t = held(() => m[truth](...fill()), 1500); if (t && t.then) t = await within(t, 900); } catch { continue; }
        inputs.push(() => [...fill(), t]);
      }
      for (const name of names) {
        const says = [], seen = []; let bad = null;
        for (let i = 0; i < inputs.length; i++) {
          let a; try { a = inputs[i](); } catch { continue; }
          const one = await answer(m[name], a, 300), again = await answer(m[name], inputs[i](), 300);
          if (one.startsWith('throws')) { bad = one; break; }
          if (one !== again) { bad = 'not the same twice'; break; }
          says.push(one);
          for (let k = 0; k < 6; k++) { const b = alter(inputs[i](), seeded(`alter|${i}|${k}`)); if (b) seen.push(await answer(m[name], b, 300) !== one ? 1 : 0); }
        }
        out.push(bad ? { name, bad } : { name, says, seen });
      }
      return out;
    },
    async live({ steps, seeds }) {  // the app's own functions, one feeding the next, and what they say about themselves
      const out = [];
      for (let s = 0; s < seeds; s++) {
        const got = []; const said = [];
        for (let i = 0; i < steps.length; i++) {
          const c = steps[i];
          try {
            const f = held(() => load(c.file), 8000)[c.name];
            const pool = { s: c.words && c.words.length ? c.words : POOL.s, n: c.numbers && c.numbers.length ? c.numbers : POOL.n };
            const some = c.args.some((a) => a.make && a.make.k !== 'undef'); let r;
            const t0 = RealDate.now();
            for (let go = 0; ; go++) {   // made-up input is tried until the function accepts some
              sparse = go % 4 !== 3;
              const args = c.args.map((a, j) => { if (a.make) return make(a.make, seeded(`${s}|${i}|${j}|${go}`), go % 2 ? pool : { ...pool, s: pool.s.slice(0, 60) }); let v = got[a.from]; if (v === undefined) throw new Error('nothing to give it'); for (const k of a.path) v = v[k]; return v; });
              try { chance = 7; r = held(() => f(...args), 6000); if (r && r.then) r = await within(r, 4000); break; } catch (e) { if (!some || go >= 300 || RealDate.now() - t0 > 4000) throw e; } finally { sparse = false; }
            }
            got.push(r === null ? undefined : r);
            const flags = {}; (function look(v, at, d) { if (!v || typeof v !== 'object' || ArrayBuffer.isView(v) || d > 1) return; for (const k of Object.keys(v).slice(0, 60)) { if (typeof v[k] === 'boolean') flags[at + k] = v[k]; else if (Array.isArray(v[k]) && v[k].every((x) => typeof x === 'string')) flags[at + k] = v[k].length; else look(v[k], `${at}${k}.`, d + 1); } })(r, '', 0);
            said.push(typeof r === 'boolean' ? { '': r } : flags);
          } catch (e) { got.push(undefined); said.push({ bad: String((e && e.message) || e).slice(0, 160) }); } finally { tidy(); }
        }
        out.push(said);
      }
      return out;
    },
    async redirects() {
      const m = await import(url.pathToFileURL(path.join(ROOT, 'next.config.mjs')).href);
      const c = typeof m.default === 'function' ? await m.default('phase-production-build', {}) : m.default;
      return c && c.redirects ? (await c.redirects()).map((r) => [r.source, r.destination]) : [];
    },
  };
  process.on('message', async ({ id, job, over: o, ...rest }) => {
    over = o || {}; mods = new Map();
    let back;
    try { back = { id, ok: await JOBS[job](rest) }; } catch (e) { back = { id, bad: String((e && e.stack) || e).slice(0, 400) }; }
    process.send(back);
  });
  process.send({ ready: true });
}

// ------------------------------------------------------------------------------- the hands
function hands() {
  const SKIP = /(^|\/)(node_modules|tests|__tests__|\.next|\.git)(\/|$)|^(exports|assembly|dist|build)(\/|$)|^scripts\/archive(\/|$)|\.d\.ts$|\.(test|spec|stories)\.[tj]sx?$/;
  const config = ts.getParsedCommandLineOfConfigFile(path.join(ROOT, 'tsconfig.app.json'), {}, { ...ts.sys, onUnRecoverableConfigFileDiagnostic() {} });
  const options = { ...config.options, noEmit: true, incremental: false, composite: false, tsBuildInfoFile: undefined, plugins: undefined, skipLibCheck: true, types: ['node', '@webgpu/types'], pathsBasePath: ROOT };
  const abs = (rel) => path.posix.join(ROOT, rel);
  const rel = (p) => path.posix.relative(ROOT, p);
  const extra = config.fileNames.filter((f) => f.endsWith('.d.ts'));

  // ---- the app as text, and as the compiler sees it
  const live = new Map();
  (function walk(d) {
    for (const e of fs.readdirSync(path.join(ROOT, d), { withFileTypes: true })) {
      const p = d ? `${d}/${e.name}` : e.name;
      if (e.isSymbolicLink() || SKIP.test(p)) continue;
      if (e.isDirectory()) walk(p); else if (/\.tsx?$/.test(p)) live.set(p, fs.readFileSync(path.join(ROOT, p), 'utf8'));
    }
  })('');
  const plainHost = ts.createCompilerHost(options, true);
  const trees = new Map();
  function tree(name, text) {
    const key = md5(text), old = trees.get(name);
    if (old && old.key === key) return old.sf;
    const sf = ts.createSourceFile(name, text, { languageVersion: ts.ScriptTarget.ESNext, impliedNodeFormat: undefined }, true, name.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
    sf.version = key;
    return sf;
  }
  const libs = new Map();
  let program = null, checker = null;
  function build(over = {}) {
    const now = (p) => { const r = rel(p); return r in over ? over[r] : live.get(r); };
    const added = Object.keys(over).some((r) => over[r] !== null && !live.has(r));
    const host = {
      ...plainHost,
      getSourceFile(name, v) {
        const t = now(name);
        if (t === null) return undefined;
        if (t !== undefined) return tree(name, t);
        if (!libs.has(name)) { const sf = plainHost.getSourceFile(name, v); if (sf) sf.version = '1'; libs.set(name, sf); }
        return libs.get(name);
      },
      fileExists(name) { const t = now(name); return t === null ? false : t !== undefined ? true : plainHost.fileExists(name); },
      readFile(name) { const t = now(name); return t === null ? undefined : t !== undefined ? t : plainHost.readFile(name); },
      hasInvalidatedResolutions: () => added,
    };
    const names = new Set([...live.keys(), ...Object.keys(over)]);
    for (const r of Object.keys(over)) if (over[r] === null) names.delete(r);
    return ts.createProgram({ rootNames: [...[...names].map(abs), ...extra], options, host, oldProgram: program || undefined });
  }
  const said = (d) => `${d.code}|${ts.flattenDiagnosticMessageText(d.messageText, ' ').slice(0, 300)}`;
  const errorsIn = (p, r) => { const sf = p.getSourceFile(abs(r)); return sf ? [...p.getSyntacticDiagnostics(sf), ...p.getSemanticDiagnostics(sf)] : []; };
  let base = new Map();           // the errors each file has today
  const fresh = (p, files) => {   // errors that were not there before
    const bad = [];
    for (const r of files) {
      const old = [...(base.get(r) || [])];
      for (const d of errorsIn(p, r)) { const s = said(d), i = old.indexOf(s); if (i >= 0) old.splice(i, 1); else bad.push({ file: r, line: d.start === undefined ? 0 : ts.getLineAndCharacterOfPosition(d.file, d.start).line, say: s }); }
    }
    return bad;
  };
  function keep(p) {              // the compiler's view becomes the live one
    program = p; checker = p.getTypeChecker();
    for (const r of live.keys()) { const sf = p.getSourceFile(abs(r)); if (sf) trees.set(abs(r), { key: sf.version, sf }); }
  }

  // ---- parts: everything the app has made for itself
  const PART = /[A-Z]+(?![a-z])|[A-Z]?[a-z]+|\d+/g;
  const words = (t) => (t.match(PART) || []).map((w) => w.toLowerCase()).filter((w) => w.length > 1);
  const isFn = (n) => ts.isArrowFunction(n) || ts.isFunctionExpression(n);
  const flag = (n, k) => !!(ts.canHaveModifiers(n) && ts.getModifiers(n)?.some((m) => m.kind === k));
  const count = (n) => { let c = 0; (function v(x) { let k = 0; ts.forEachChild(x, (y) => { k++; v(y); }); if (!k) c++; })(n); return c; };
  const IMPURE = new Set(['window', 'document', 'fetch', 'localStorage', 'sessionStorage', 'process', 'navigator', 'console', 'setTimeout', 'setInterval', 'requestAnimationFrame', 'crypto', 'Date', 'performance', 'globalThis', 'location', 'require', 'Math.random', 'WebSocket', 'Worker', 'indexedDB', 'postMessage', 'self']);
  let parts = [], owner = new Map(), byKey = new Map(), uses = [], links = [], missing = [], imports = new Map();

  function declared(sf) {         // the top-level things a file declares
    const out = [];
    for (const s of sf.statements) {
      if (ts.isFunctionDeclaration(s) && s.body) out.push({ node: s, st: s, name: s.name ? s.name.text : 'default', fn: s });
      else if (ts.isClassDeclaration(s)) out.push({ node: s, st: s, name: s.name ? s.name.text : 'default', kind: 'class' });
      else if (ts.isInterfaceDeclaration(s) || ts.isTypeAliasDeclaration(s) || ts.isEnumDeclaration(s)) out.push({ node: s, st: s, name: s.name.text, kind: 'type' });
      else if (ts.isVariableStatement(s)) for (const d of s.declarationList.declarations) if (ts.isIdentifier(d.name)) {
        let i = d.initializer;
        while (i && (ts.isAsExpression(i) || ts.isSatisfiesExpression(i) || ts.isParenthesizedExpression(i))) i = i.expression;
        let f = i && isFn(i) ? i : null;
        if (!f && i && ts.isCallExpression(i) && i.arguments[0] && isFn(i.arguments[0]) && /^(React\.)?(memo|forwardRef|cache)$/.test(i.expression.getText(sf))) f = i.arguments[0];
        out.push({ node: d, st: s, name: d.name.text, fn: f, one: s.declarationList.declarations.length === 1, kind: f ? undefined : 'value' });
      }
    }
    return out;
  }
  // The same code with its private names taken out, so two copies look the same.
  function bones(node, sf, own) {
    const bound = new Map(), out = [], free = new Set();
    (function b(n) {
      if ((ts.isParameter(n) || ts.isVariableDeclaration(n) || ts.isBindingElement(n) || ts.isFunctionDeclaration(n) || ts.isTypeParameterDeclaration(n)) && n.name && ts.isIdentifier(n.name) && n !== node) bound.set(n.name.text, 0);
      ts.forEachChild(n, b);
    })(node);
    let k = 0;
    (function v(n) {
      if (ts.isIdentifier(n)) {
        const p = n.parent, t = n.text;
        const prop = (ts.isPropertyAccessExpression(p) && p.name === n) || ((ts.isPropertyAssignment(p) || ts.isPropertySignature(p) || ts.isJsxAttribute(p) || ts.isMethodDeclaration(p)) && p.name === n) || (ts.isBindingElement(p) && p.propertyName === n);
        if (n === own) out.push('@');
        else if (!prop && bound.has(t)) { if (!bound.get(t)) bound.set(t, ++k); out.push('$' + bound.get(t)); } else { if (!prop) free.add(n); out.push(!prop && own && t === own.text ? '@' : t); }
      } else if (n.kind === S.ExportKeyword || n.kind === S.DefaultKeyword) { /* where it lives does not change what it does */ } else {
        let c = 0; ts.forEachChild(n, () => { c = 1; });
        if (!c) out.push(n.kind === S.StringLiteral ? JSON.stringify(n.text) : n.getText(sf)); else { out.push('(' + n.kind); ts.forEachChild(n, v); out.push(')'); }
      }
    })(node);
    return { text: out.join(' '), free };
  }
  const symbolAt = (n) => { let s = checker.getSymbolAtLocation(n); if (s && s.flags & ts.SymbolFlags.Alias) try { s = checker.getAliasedSymbol(s); } catch { return undefined; } return s; };
  const partOf = (s) => { for (const d of (s && s.declarations) || []) { const id = owner.get(d); if (id !== undefined) return id; } return undefined; };

  // ---- types, written so that values can be made for them
  function shape(t, d = 0) {
    const F = ts.TypeFlags;
    if (t.flags & (F.Any | F.Unknown)) return { k: 'any' };
    if (t.flags & (F.StringLiteral | F.NumberLiteral)) return { k: 'v', v: t.value };
    if (t.flags & F.BooleanLiteral) return { k: 'v', v: checker.typeToString(t) === 'true' };
    if (t.flags & (F.String | F.TemplateLiteral | F.StringMapping)) return { k: 's' };
    if (t.flags & F.Number) return { k: 'n' };
    if (t.flags & F.Boolean) return { k: 'b' };
    if (t.flags & F.Null) return { k: 'null' };
    if (t.flags & (F.Undefined | F.Void)) return { k: 'undef' };
    if (d > 5) return { k: 'no' };
    if (t.isUnion()) { const of = t.types.map((x) => shape(x, d + 1)).filter((x) => x.k !== 'no'); return of.length ? { k: 'or', of } : { k: 'no' }; }
    if (t.flags & F.TypeParameter) { const c = checker.getBaseConstraintOfType(t); return c && c !== t ? shape(c, d + 1) : { k: 'any' }; }
    const name = t.symbol && t.symbol.name;
    if (name === 'Date') return { k: 'date' };
    if (/^(Uint8|Uint8Clamped|Int8|Uint16|Int16|Uint32|Int32|Float32|Float64)Array$/.test(name)) return { k: 'bytes', of: name };
    if (name === 'ArrayBuffer') return { k: 'buffer' };
    if (checker.isTupleType(t)) { const of = checker.getTypeArguments(t).map((x) => shape(x, d + 1)); return of.some((x) => x.k === 'no') ? { k: 'no' } : { k: 'tuple', of }; }
    if (checker.isArrayType(t)) return { k: 'list', of: shape(checker.getTypeArguments(t)[0], d + 1) };
    if (/^(Readonly)?(Map|Set)$/.test(name)) { const a = checker.getTypeArguments(t).map((x) => shape(x, d + 1)); return a.length > 1 ? { k: 'map', key: a[0], of: a[1] } : { k: 'set', of: a[0] }; }
    const sigs = t.getCallSignatures();
    if (sigs.length) { const r = shape(sigs[0].getReturnType(), d + 2); return { k: 'fn', r: r.k === 'no' ? null : r }; }
    if (t.getConstructSignatures().length || (t.symbol && t.symbol.flags & ts.SymbolFlags.Class)) return { k: 'no' };
    const p = t.getProperties();
    const ix = checker.getIndexInfosOfType(t)[0];
    if (!p.length && ix) return { k: 'dict', of: shape(ix.type, d + 1) };
    if (p.length > 40 || !(t.flags & (F.Object | F.Intersection))) return { k: 'no' };
    if (t.symbol && (t.symbol.declarations || []).some((x) => /node_modules/.test(x.getSourceFile().fileName))) return { k: 'no' };
    const out = [];
    for (const s of p) {
      const x = shape(checker.getTypeOfSymbol(s), d + 1), opt = !!(s.flags & ts.SymbolFlags.Optional);
      if (x.k === 'no') { if (opt) continue; return { k: 'no' }; }
      if (x.k === 'list' && x.of.k === 'n' && /vert|posit|normal|indic|point|face/i.test(s.name)) x.n3 = 1;
      out.push([s.name, x, opt]);
    }
    return { k: 'obj', p: out };
  }
  const typeText = (t, at) => checker.typeToString(t, at, ts.TypeFormatFlags.NoTruncation | ts.TypeFormatFlags.UseFullyQualifiedType);
  function clean(t) {
    const lines = new Set();
    let text = checker.typeToString(t, undefined, ts.TypeFormatFlags.NoTruncation | ts.TypeFormatFlags.UseAliasDefinedOutsideCurrentScope);
    const names = new Map();
    (function v(x, d) {
      const s = x.aliasSymbol || x.symbol, id = s && partOf(s);
      if (id !== undefined) names.set(s.name, id);
      if (d > 3) return;
      for (const y of [...(x.aliasTypeArguments || []), ...(x.types || []), ...(x.objectFlags & ts.ObjectFlags.Reference ? checker.getTypeArguments(x) : [])]) v(y, d + 1);
    })(t, 0);
    text = text.replace(/<ArrayBuffer(Like)?>/g, '').replace(/import\("[^"]*"\)\./g, '');
    for (const [n, id] of names) if (new RegExp(`\\b${n}\\b`).test(text)) { const q = parts[id]; if (!q.exported) return { text: 'unknown', lines: [] }; lines.add(`import type { ${n} } from '${spec(q.file)}';`); }
    return { text: text.replace(/^((?!readonly )[\w.{}:;, ]+\[\])$/, 'readonly $1'), lines: [...lines] };
  }
  // the words and numbers a function and what it leans on are written with
  function said2(id, depth = 3) {
    const s = new Set(), n = new Set(), seen = new Set();
    (function v(i, d) {
      if (seen.has(i) || d < 0) return; seen.add(i);
      (function w(x) { if (ts.isStringLiteral(x) && x.text.length < 40 && !ts.isImportDeclaration(x.parent)) s.add(x.text); if (ts.isPropertyAssignment(x) && ts.isIdentifier(x.name) && parts[i].kind === 'value') s.add(x.name.text); if (ts.isNumericLiteral(x)) n.add(+x.text); ts.forEachChild(x, w); })(parts[i].d.node);
      for (const [, k] of parts[i].free) if (typeof k === 'number') v(k, d - 1);
    })(id, depth);
    return { words: [...s].slice(0, 300), numbers: [...n].slice(0, 60) };
  }
  // The app's own functions around some files, one feeding the next: what makes what each needs.
  function chains({ files }) {
    const steps = [], done = new Map(), busy = new Set();
    const makes = parts.filter((p) => p.kind === 'function' && p.exported && !p.isDef && p.d.fn && !p.d.fn.typeParameters).map((p) => { let r = checker.getSignatureFromDeclaration(p.d.fn).getReturnType(); if (r.symbol && r.symbol.name === 'Promise') r = checker.getTypeArguments(r)[0] || r; return [p, r]; });
    const same = (a, b) => a === b || (a.symbol && b.symbol && a.symbol === b.symbol && !/^(Array|__type|__object|Object)$/.test(a.symbol.name));
    const source = (t) => {
      for (const near of [true, false]) for (const [p, r] of makes) {
        if (near !== files.includes(p.file)) continue;
        if (same(r, t)) { const i = plan(p); if (i !== null) return { from: i, path: [] }; }
        if (near && r.flags & ts.TypeFlags.Object && !checker.isArrayType(r)) for (const s of r.getProperties().slice(0, 40)) if (same(checker.getNonNullableType(checker.getTypeOfSymbol(s)), t)) { const i = plan(p); if (i !== null) return { from: i, path: [s.name] }; }
      }
      return null;
    };
    function plan(p) {
      if (done.has(p.id)) return done.get(p.id);
      if (busy.has(p.id) || busy.size > 6) return null;
      busy.add(p.id);
      const args = []; let ok = true;
      for (const q of p.d.fn.parameters) {
        const t = checker.getNonNullableType(checker.getTypeAtLocation(q));
        const named = t.symbol && t.symbol.name && !/^(Array|ReadonlyArray|__type|__object|String|Number|Boolean)$/.test(t.symbol.name);
        const from = named ? source(t) : null;
        if (from) { args.push(from); continue; }
        if (q.questionToken || q.initializer) { args.push({ make: { k: 'undef' } }); continue; }
        const x = shape(t); if (x.k === 'no' || x.k === 'any') { ok = false; break; }
        args.push({ make: x });
      }
      busy.delete(p.id);
      const i = ok ? steps.push({ id: p.id, file: p.file, name: p.name, args, ...(args.some((a) => a.make && a.make.k !== 'undef') ? said2(p.id) : {}) }) - 1 : null;
      if (ok || !busy.size) done.set(p.id, i);
      return i;
    }
    for (const p of parts) if (files.includes(p.file) && p.kind === 'function' && p.exported && !p.isDef) plan(p);
    return steps;
  }
  function typesOf(fn) {
    const out = [];
    for (const p of fn.parameters) {
      const x = shape(checker.getTypeAtLocation(p));
      if (x.k === 'no') return null;
      if (x.k === 'list' && x.of.k === 'n' && /vert|posit|normal|indic|point|face/i.test(p.name.getText())) x.n3 = 1;
      out.push(p.questionToken || p.initializer ? { k: 'or', of: [x, { k: 'undef' }] } : x);
    }
    return out;
  }
  const mainFn = (p) => p.d.fn;

  // ---- addresses
  const routeOf = (f, leaf) => { const m = new RegExp(`^app/(.*?)/?${leaf}\\.tsx?$`).exec(f); return m ? '/' + m[1].split('/').filter((x) => x && !/^\(.*\)$/.test(x) && !x.startsWith('@')).join('/') : null; };
  function fits(ask, have) {
    const a = ask.split('/').filter(Boolean), b = have.split('/').filter(Boolean);
    for (let i = 0; i < b.length; i++) { if (/^\[?\[\.\.\./.test(b[i]) || /^:.*\*$/.test(b[i])) return true; if (i >= a.length || !(a[i] === b[i] || a[i] === '*' || /^[[:]/.test(b[i]))) return false; }
    return a.length === b.length;
  }

  // ---- reading the whole app: parts, what uses what, and what is asked for but is not there
  function read(redirects) {
    parts = []; owner = new Map(); byKey = new Map(); uses = []; links = []; missing = []; imports = new Map();
    const add = (p) => { p.id = parts.length; parts.push(p); byKey.set(`${p.file}#${p.name}`, p.id); return p.id; };
    const files = [...live.keys()].sort();
    for (const f of files) {
      const sf = program.getSourceFile(abs(f)); if (!sf) continue;
      const client = sf.statements[0] && ts.isExpressionStatement(sf.statements[0]) && /^['"]use client/.test(sf.statements[0].getText(sf));
      const mod = checker.getSymbolAtLocation(sf);
      const out = new Set((mod ? checker.getExportsOfModule(mod) : []).map((s) => { let x = s; if (x.flags & ts.SymbolFlags.Alias) try { x = checker.getAliasedSymbol(x); } catch { /* lost */ } return x; }).flatMap((s) => s.declarations || []));
      const def = mod && checker.tryGetMemberInModuleExports('default', mod);
      let defs = def; if (defs && defs.flags & ts.SymbolFlags.Alias) try { defs = checker.getAliasedSymbol(defs); } catch { defs = undefined; }
      for (const d of declared(sf)) {
        const jsx = d.fn && f.endsWith('x') && /^[A-Z]/.test(d.name);
        const page = routeOf(f, 'page'), api = routeOf(f, 'route');
        const isDef = !!(defs && defs.declarations && defs.declarations.includes(d.node)) || flag(d.st, S.DefaultKeyword);
        const kind = api !== null && /^(GET|POST|PUT|PATCH|DELETE)$/.test(d.name) ? 'api' : d.kind || (page !== null && isDef ? 'page' : jsx ? 'component' : /^use[A-Z]/.test(d.name) ? 'hook' : 'function');
        const id = add({ file: f, name: d.name, kind, d, sf, client, exported: out.has(d.node) || isDef, isDef, size: count(d.node), at: kind === 'page' ? page : kind === 'api' ? api : undefined });
        owner.set(d.node, id);
      }
      for (const s of sf.statements) if ((ts.isImportDeclaration(s) || ts.isExportDeclaration(s)) && s.moduleSpecifier && ts.isStringLiteral(s.moduleSpecifier)) {
        const ref = s.moduleSpecifier.text;
        if (!ref.startsWith('.') && !ref.startsWith('@/')) continue;
        const r = ts.resolveModuleName(ref, abs(f), options, { ...plainHost, fileExists: (n) => live.has(rel(n)) || plainHost.fileExists(n) }).resolvedModule;
        if (!r) { if (!/\.(css|scss|svg|png|jpg|glsl|wgsl|json)$/.test(ref)) { const names = ts.isImportDeclaration(s) && s.importClause && s.importClause.namedBindings && ts.isNamedImports(s.importClause.namedBindings) ? s.importClause.namedBindings.elements.map((e) => (e.propertyName || e.name).text) : []; missing.push({ kind: 'module', file: f, ref, names }); } continue; }
        const to = rel(r.resolvedFileName);
        if (!live.has(to)) continue;
        const typeOnly = !!(s.importClause && s.importClause.isTypeOnly);
        if (!imports.has(f)) imports.set(f, new Map());
        imports.get(f).set(to, (imports.get(f).get(to) ?? true) && typeOnly);
      }
    }
    const pages = parts.filter((p) => p.kind === 'page').map((p) => [p.at, p.id]), apis = parts.filter((p) => p.kind === 'api').map((p) => [p.at, p.id]);
    const seen = new Map();
    const use = (from, to, rl, near) => { const k = `${from}|${to}|${rl}`; const o = seen.get(k); if (o) { o[4]++; return; } const u = [from, to, rl, near, 1]; seen.set(k, u); uses.push(u); };
    const target = (route, set) => { let best; for (const [r, id] of set) if (fits(route, r) && (best === undefined || !r.includes('['))) best = id; return best; };
    for (const f of files) {
      const sf = program.getSourceFile(abs(f)); if (!sf) continue;
      const generated = /(^|\/)generated\//.test(f);
      const nearby = (n) => { let p = n; while (p.parent && !ts.isStatement(p) && !ts.isJsxElement(p) && !ts.isJsxSelfClosingElement(p) && !ts.isObjectLiteralExpression(p)) p = p.parent; const out = []; let c = 0; (function v(x) { if (c > 40) return; if ((ts.isIdentifier(x) || ts.isStringLiteral(x) || ts.isJsxText(x)) && x !== n && x.text !== n.text && x.text.length < 60) { c++; out.push(...words(x.text)); } ts.forEachChild(x, v); })(p); return [...new Set(out)].slice(0, 16); };
      let here = -1;
      const visit = (n) => {
        const before = here;
        const o = owner.get(n); if (o !== undefined) here = o;
        if (ts.isIdentifier(n) && here >= 0 && !generated) {
          const p = n.parent;
          if (!((ts.isPropertyAccessExpression(p) && p.name === n) || (ts.isPropertyAssignment(p) && p.name === n) || ts.isJsxAttribute(p) || ts.isPropertySignature(p) || ts.isParameter(p) || ts.isBindingElement(p) || (ts.isVariableDeclaration(p) && p.name === n))) {
            const id = partOf(symbolAt(n));
            if (id !== undefined && id !== here) {
              const rl = (ts.isJsxOpeningLikeElement(p) || ts.isJsxClosingElement(p)) && p.tagName === n ? 'shows' : (ts.isCallExpression(p) || ts.isNewExpression(p)) && p.expression === n ? 'calls' : ts.isTypeReferenceNode(p) || ts.isExpressionWithTypeArguments(p) ? 'types' : 'uses';
              use(here, id, rl, nearby(n));
            }
          }
        }
        const str = (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) ? n.text : ts.isTemplateExpression(n) ? n.head.text + n.templateSpans.map((x) => '*' + x.literal.text).join('') : null;
        if (str !== null && /^\/[a-z@[*]/i.test(str) && !generated && !/\s/.test(str)) {
          const p = n.parent, g = p.parent;
          const callee = ts.isCallExpression(p) ? p.expression.getText(sf) : '';
          const prop = ts.isPropertyAssignment(p) ? p.name.getText(sf).replace(/['"]/g, '') : ts.isJsxAttribute(p) ? p.name.getText(sf) : ts.isJsxExpression(p) && ts.isJsxAttribute(g) ? g.name.getText(sf) : '';
          const route = (str.split(/[?#]/)[0].replace(/([^/])\*+$/, '$1').replace(/\/+$/, '') || '/').replace(/\*+/g, '*');
          const isApi = route.startsWith('/api/');
          const asks = isApi ? /fetch|swr|api|axios|request|post|get|beacon|json/i.test(callee) || /^(href|action|endpoint|url)$/.test(prop) : /(^|\.)(push|replace|redirect|permanentRedirect|navigate|openRoute)$/.test(callee) || /^(href|route)$/i.test(prop);
          if (asks && !/\.\w{2,5}$/.test(route)) {
            let method = 'GET';
            if (isApi && ts.isCallExpression(p) && p.arguments[1]) { const m = /method:\s*['"](\w+)['"]/.exec(p.arguments[1].getText(sf)); if (m) method = m[1].toUpperCase(); }
            const id = target(route, isApi ? apis : pages);
            const near = nearby(n);
            const going = redirects.some(([a]) => fits(route, a));
            const asset = isFile(path.join(ROOT, 'public', route));
            if (id !== undefined) { if (here >= 0 && id !== here) use(here, id, isApi ? 'asks' : 'opens', near); } else if (!going && !asset && route !== '/*') links.push({ kind: isApi ? 'api' : 'page', route, method, file: f, at: n.getStart(sf), end: n.end, from: here, near, whole: !str.includes('*') && !/[?#]/.test(str) });
          }
        }
        ts.forEachChild(n, visit);
        here = before;
      };
      visit(sf);
    }
    // what each function looks like with its private names taken out, and what it leans on
    for (const p of parts) {
      const own = p.d.node.name && ts.isIdentifier(p.d.node.name) ? p.d.node.name : undefined;
      const b = bones(p.d.node, p.sf, own);
      p.free = []; p.pure = p.kind === 'function' && !p.d.fn.asteriskToken;
      for (const n of b.free) {
        const s = symbolAt(n), id = partOf(s);
        if (id === p.id) continue;
        if (IMPURE.has(n.text) || (n.text === 'Math' && /^Math\.random/.test(n.parent.getText(p.sf)))) p.pure = false;
        if (id !== undefined) p.free.push([n.text, id]);
        else if (s && s.declarations && s.declarations.length && ((checker.getSymbolAtLocation(n)?.flags ?? 0) & ts.SymbolFlags.Alias || !s.declarations.some((d) => /\/typescript\/lib\/|@types\//.test(d.getSourceFile().fileName)))) p.free.push([n.text, 'x:' + s.declarations[0].getSourceFile().fileName + s.name]);
        else if (!s) p.free.push([n.text, 'x:?' + p.file]);
      }
      p.hash = md5(b.text); p.lean = b.text.length;
    }
    for (let i = 0; i < 6; i++) for (const p of parts) if (p.pure && p.free.some(([, id]) => typeof id === 'string' || !['type', 'value'].includes(parts[id].kind) && !parts[id].pure)) p.pure = false;
  }
  const lightly = new Map();
  function light(f) {              // a module others can lean on: it pulls in nothing at run time
    const m = imports.get(f); return ![...(m || [])].some(([, typeOnly]) => !typeOnly) && !/^\s*import\s+(?!type\b)[^'"]*from\s*['"](?![@.]\/?)/m.test(live.get(f) || '') && !/^\s*['"]use (client|server)/.test(live.get(f) || '');
  }

  // ---- writing code
  const spec = (f) => '@/' + f.replace(/\.tsx?$/, '').replace(/\/index$/, '');
  function placeImport(text, line) {
    const sf = ts.createSourceFile('x.tsx', text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
    if (text.includes(line)) return text;
    const mine = /^import (?:type )?(?:\{ (?:\w+ as )?([\w$]+) \}|(?:\* as )?([\w$]+)) from/.exec(line), name = mine && (mine[1] || mine[2]);
    if (name) for (const s of sf.statements) { if (ts.isImportDeclaration(s) && s.importClause) { const c = s.importClause, b = c.namedBindings; if ((c.name && c.name.text === name) || (b && (ts.isNamespaceImport(b) ? b.name.text === name : b.elements.some((e) => e.name.text === name)))) return text; } else if ((ts.isInterfaceDeclaration(s) || ts.isTypeAliasDeclaration(s) || ts.isClassDeclaration(s) || ts.isFunctionDeclaration(s) || ts.isEnumDeclaration(s)) && s.name && s.name.text === name) return text; }
    let at = 0;
    for (const s of sf.statements) { if (ts.isImportDeclaration(s)) at = s.end; else if (at === 0 && ts.isExpressionStatement(s) && ts.isStringLiteral(s.expression)) at = s.end; else if (!ts.isImportDeclaration(s) && at) break; else if (!ts.isExpressionStatement(s)) break; }
    return at ? `${text.slice(0, at)}\n${line}${text.slice(at)}` : `${line}\n${text}`;
  }
  const lead = (p) => {            // where a declaration starts, with the comment that belongs to it
    const text = p.sf.text, s = p.d.st; let at = s.getStart(p.sf);
    const c = ts.getLeadingCommentRanges(text, s.pos) || [];
    if (c.length) { const last = c[c.length - 1]; if (!/\n\s*\n/.test(text.slice(last.end, at)) && s !== p.sf.statements[0]) at = last.pos; }
    return at;
  };
  const cut = (text, a, b) => { let e = b; while (e < text.length && /[ \t]/.test(text[e])) e++; if (text[e] === '\n') e++; return text.slice(0, a) + text.slice(e); };
  const freeNames = (p) => new Map(p.free.map(([n, id]) => [n, id]));

  // the import lines a piece of code needs once it lives in another file
  function needs(p, target, renamed = new Map()) {
    const lines = [];
    for (const [n, id] of freeNames(p)) {
      if (renamed.has(n)) continue;
      if (typeof id === 'number') { const q = parts[id]; if (q.file === target) continue; if (!q.exported) return null; lines.push(`import ${q.d.kind === 'type' ? 'type ' : ''}${q.isDef && q.name !== n ? n : q.isDef ? n : `{ ${q.name === n ? n : `${q.name} as ${n}`} }`} from '${spec(q.file)}';`); } else {
        for (const s of p.sf.statements) if (ts.isImportDeclaration(s) && s.importClause) {
          const c = s.importClause, m = s.moduleSpecifier.text; if (m.startsWith('.')) continue;
          if (c.name && c.name.text === n) lines.push(`import ${n} from '${m}';`);
          const b = c.namedBindings;
          if (b && ts.isNamespaceImport(b) && b.name.text === n) lines.push(`import * as ${n} from '${m}';`);
          if (b && ts.isNamedImports(b)) for (const e of b.elements) if (e.name.text === n) lines.push(`import ${c.isTypeOnly || e.isTypeOnly ? 'type ' : ''}{ ${e.propertyName ? `${e.propertyName.text} as ${n}` : n} } from '${m}';`);
        }
      }
    }
    return [...new Set(lines)];
  }
  // Where shared code lives: next to what uses it, in the part of the app that owns it.
  function homeFor(files, name, kind, plainOne) {
    const dirs = files.map((f) => f.split('/').slice(0, -1)); let c = dirs[0]; for (const d of dirs) { let k = 0; while (k < c.length && c[k] === d[k]) k++; c = c.slice(0, k); }
    const folder = c.length && !/^(app|lib|scripts)$/.test(c[0]) && !c.some((x) => /[[(@]/.test(x)) ? c.join('/') : { component: 'components/ui', hook: 'hooks', type: 'types' }[kind] || 'utils';
    const kin = [...live.keys()].filter((x) => x.startsWith(folder + '/') && x.endsWith('.tsx') && !x.slice(folder.length + 1).includes('/'));
    const like = kind === 'component' && kin.filter((x) => /\/dream\.[^/]*$/.test(x)).length * 2 > kin.length ? 'dream.' : '';
    return plainOne && kind !== 'component' ? `${folder}/shared.ts` : `${folder}/${like}${name}.${kind === 'component' ? 'tsx' : 'ts'}`;
  }
  function addTo(to, name, lines, made, client) {
    let t = live.get(to);
    if (t === undefined) return `${client ? "'use client';\n\n" : ''}${lines.length ? lines.join('\n') + '\n\n' : ''}${made}`;
    if (!to.endsWith('/shared.ts') || !light(to) || new RegExp(`\\b${name}\\b`).test(t)) return null;
    for (const l of lines) t = placeImport(t, l);
    return `${t.replace(/\n*$/, '\n\n')}${made}`;
  }
  // One shared version, and every place that had its own copy now uses it.
  function merge({ ids, home }) {
    const ps = ids.map((i) => parts[i]);
    const files = {}; const text = (f) => files[f] ?? live.get(f);
    const h = ps.find((p) => p.id === home) || ps[0];
    const name = h.name === 'default' ? null : h.name;
    if (!name) return { bad: 'no name' };
    let to = h.file;
    if (home === undefined || home === null || !light(h.file)) {
      const lines = needs(h, '\u0000'); if (!lines) return { bad: 'leans on something private' };
      to = homeFor(ps.map((p) => p.file), name, /<\w/.test(h.d.st.getText(h.sf)) && h.file.endsWith('x') ? 'component' : h.kind, !lines.some((l) => !/^import type/.test(l)));
      const s = h.d.st, body = h.sf.text.slice(lead(h), s.end).replace(/^((?:\/\*[\s\S]*?\*\/\s*|\/\/[^\n]*\n\s*)*)(export\s+default\s+|export\s+)?/, '$1export ');
      const client = ['component', 'hook'].includes(h.kind) && ps.some((p) => p.client);
      const t = addTo(to, name, lines, `${body}\n`, client); if (t === null) return { bad: 'that file is taken' };
      files[to] = t;
    } else if (!h.exported) { const at = h.d.st.getStart(h.sf); files[to] = text(to).slice(0, at) + 'export ' + text(to).slice(at); }
    const byFile = new Map();
    for (const p of ps) if (p.file !== to) byFile.set(p.file, [...(byFile.get(p.file) || []), p]);
    for (const [f, list] of byFile) {
      if (list.some((p) => p.d.one === false)) return { bad: 'declared together with other things' };
      let t = text(f);
      const tail = [];
      for (const p of list.sort((a, b) => b.d.st.pos - a.d.st.pos)) {
        t = cut(t, lead(p), p.d.st.end);
        const bit = p.name === name ? name : `${name} as ${p.name}`;
        const inside = new RegExp(`\\b${p.name.replace(/\$/g, '\\$')}\\b`).test(t.replace(/^\s*import[^;]*;/gm, ''));
        if (p.isDef) tail.push(`export { ${name} as default } from '${spec(to)}';`); else if (p.exported) tail.push(`export { ${bit} } from '${spec(to)}';`);
        if (inside && p.name !== 'default') t = placeImport(t, `import { ${bit} } from '${spec(to)}';`);
      }
      for (const l of tail) t = placeImport(t, l);
      files[f] = trim(t);
    }
    return { files, to };
  }
  // imports nothing uses any more go with the code that used them
  function trim(text) {
    const sf = ts.createSourceFile('x.tsx', text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
    const used = new Set(); let exp = 0;
    (function v(n) { if (ts.isImportDeclaration(n)) return; if (ts.isIdentifier(n)) used.add(n.text); if (ts.isJsxElement(n) || ts.isJsxSelfClosingElement(n)) used.add('React'); ts.forEachChild(n, v); exp++; })(sf);
    let out = text;
    for (const s of [...sf.statements].reverse()) {
      if (!ts.isImportDeclaration(s) || !s.importClause) continue;
      const c = s.importClause, b = c.namedBindings;
      const keepDef = c.name && used.has(c.name.text), keepNs = b && ts.isNamespaceImport(b) && used.has(b.name.text);
      const names = b && ts.isNamedImports(b) ? b.elements : [], kept = names.filter((e) => used.has(e.name.text));
      if ((!c.name || keepDef) && (!b || keepNs || (ts.isNamedImports(b) && kept.length === names.length))) continue;
      if (!keepDef && !keepNs && !kept.length) { out = cut(out, s.getStart(sf), s.end); continue; }
      const bits = [keepDef && c.name.text, keepNs && b.getText(sf), kept.length && `{ ${kept.map((e) => e.getText(sf)).join(', ')} }`].filter(Boolean);
      out = out.slice(0, s.getStart(sf)) + `import ${c.isTypeOnly ? 'type ' : ''}${bits.join(', ')} from ${s.moduleSpecifier.getText(sf)};` + out.slice(s.end);
    }
    return out;
  }
  // Every place that asks for an address that is not there now asks for one that is.
  function relink({ route, to, api }) {
    const files = {}, by = new Map();
    for (const l of links) if (l.route === route && (l.kind === 'api') === !!api) by.set(l.file, [...(by.get(l.file) || []), l]);
    for (const [f, ls] of by) {
      let t = live.get(f);
      for (const l of ls.sort((a, b) => b.at - a.at)) { const old = t.slice(l.at, l.end), i = old.indexOf(route); if (i < 0) return { bad: 'the address is put together as it runs' }; t = t.slice(0, l.at) + old.slice(0, i) + to + old.slice(i + route.length) + t.slice(l.end); }
      files[f] = t;
    }
    return { files };
  }
  // How the app writes a page that shows one thing: taken from its own pages.
  function patterns() {
    const out = [];
    for (const p of parts) if (p.kind === 'page' && !p.at.includes('[')) {
      const shows = []; let plainPage = !p.client, jsx = 0;
      (function v(n) { if (ts.isJsxOpeningLikeElement(n)) { jsx++; if (n.attributes.properties.length) plainPage = false; const id = ts.isIdentifier(n.tagName) ? partOf(symbolAt(n.tagName)) : undefined; if (id !== undefined && parts[id].file !== p.file) shows.push([id, n.tagName.text]); else plainPage = false; } ts.forEachChild(n, v); })(p.d.node);
      if (plainPage && jsx === 1 && shows.length === 1 && declared(p.sf).filter((d) => d.name !== 'metadata').length === 1) out.push({ id: p.id, at: p.at, shows: shows[0][0], tag: shows[0][1] });
    }
    return out;
  }
  function page({ route, show, like, title }) {
    const p = parts[like.id], c = parts[show];
    const file = `app${route}/page.tsx`;
    if (live.has(file)) return { bad: 'that page is there' };
    let name = c.isDef && c.name === 'default' ? 'Shown' : c.name;
    const own = words(route).map((w) => w[0].toUpperCase() + w.slice(1)).join('') + 'Page';
    if (own === name) name = name + 'View';
    let t = p.sf.text;
    const put = [];
    const was = like.tag;
    const imp = p.sf.statements.find((s) => ts.isImportDeclaration(s) && s.importClause && ((s.importClause.name && s.importClause.name.text === was) || (s.importClause.namedBindings && ts.isNamedImports(s.importClause.namedBindings) && s.importClause.namedBindings.elements.some((e) => e.name.text === was))));
    if (!imp) return { bad: 'pattern has no import' };
    put.push([imp.getStart(p.sf), imp.end, c.isDef ? `import ${name} from '${spec(c.file)}';` : `import { ${c.name}${name === c.name ? '' : ` as ${name}`} } from '${spec(c.file)}';`]);
    (function v(n) { if (ts.isIdentifier(n) && n.text === was && ts.isJsxOpeningLikeElement(n.parent)) put.push([n.getStart(p.sf), n.end, name]); ts.forEachChild(n, v); })(p.d.node);
    if (p.d.node.name) put.push([p.d.node.name.getStart(p.sf), p.d.node.name.end, own]);
    for (const s of p.sf.statements) if (ts.isVariableStatement(s) && /\bmetadata\b/.test(s.getText(p.sf))) (function v(n) {
      if (ts.isPropertyAssignment(n) && ts.isStringLiteral(n.initializer)) { const k = n.name.getText(p.sf), i = n.initializer; if (k === 'title') { const m = /(\s[–|-]\s.*)$/.exec(i.text); put.push([i.getStart(p.sf), i.end, JSON.stringify(title + (m ? m[1] : '')).replace(/^"|"$/g, "'").replace(/\\"/g, '"')]); } else if (k === 'description') put.push([i.getStart(p.sf), i.end, `'${title.replace(/'/g, '’')}'`]); }
      ts.forEachChild(n, v);
    })(s);
    for (const [a, b, x] of put.sort((q, r) => r[0] - q[0])) t = t.slice(0, a) + x + t.slice(b);
    // relative imports still have to find their files from the new place
    t = t.replace(/(from\s*['"])(\.[^'"]+)(['"])/g, (m, a, r, z) => `${a}${'@/' + path.posix.normalize(path.posix.join(path.posix.dirname(p.file), r))}${z}`);
    return { files: { [file]: trim(t).replace(/\n{3,}/g, '\n\n') } };
  }

  // ---- code the app calls for and does not have
  // what is asked: how each missing name is called, and what the caller does with the answer
  function wanted(ref) {
    const need = new Map(), files = new Set();
    for (const m of missing) if (m.ref === ref) files.add(m.file);
    for (const f of files) {
      const sf = program.getSourceFile(abs(f)), names = new Set(missing.filter((m) => m.file === f && m.ref === ref).flatMap((m) => m.names));
      const out = (n, d = 0) => {
        let p = n.parent; while (ts.isParenthesizedExpression(p) || ts.isNonNullExpression(p)) { n = p; p = p.parent; }
        if (ts.isPrefixUnaryExpression(p) && p.operator === S.ExclamationToken) return 'boolean';
        if ((ts.isIfStatement(p) || ts.isConditionalExpression(p)) && (p.expression === n || p.condition === n)) return 'boolean';
        if (ts.isBinaryExpression(p) && [S.AmpersandAmpersandToken, S.BarBarToken].includes(p.operatorToken.kind)) return 'boolean';
        if (ts.isTemplateSpan(p)) return 'string';
        if (ts.isBinaryExpression(p) && [S.EqualsEqualsEqualsToken, S.ExclamationEqualsEqualsToken].includes(p.operatorToken.kind)) { const o = p.left === n ? p.right : p.left, t = checker.getBaseTypeOfLiteralType(checker.getTypeAtLocation(o)); if (!(t.flags & ts.TypeFlags.Any)) return typeText(checker.getNonNullableType(t)); }
        const c = checker.getContextualType(n); if (c && !(c.flags & (ts.TypeFlags.Any | ts.TypeFlags.Unknown))) return typeText(checker.getNonNullableType(checker.getBaseTypeOfLiteralType(c)));
        if (ts.isReturnStatement(p)) { let q = p; while (q && !ts.isFunctionLike(q)) q = q.parent; if (q && q.type) return q.type.getText(sf); }
        if (ts.isVariableDeclaration(p) && ts.isIdentifier(p.name) && d < 3) { const s = checker.getSymbolAtLocation(p.name); let got = null; (function v(x) { if (got) return; if (ts.isIdentifier(x) && x !== p.name && x.text === p.name.text && (checker.getSymbolAtLocation(x) === s || ts.isShorthandPropertyAssignment(x.parent))) { if (ts.isShorthandPropertyAssignment(x.parent)) { const o = checker.getContextualType(x.parent.parent), q = o && o.getProperty(x.text); if (q) got = typeText(checker.getTypeOfSymbol(q)); } else got = out(x, d + 1); } ts.forEachChild(x, v); })(sf); return got; }
        return null;
      };
      (function v(n) {
        if (ts.isCallExpression(n) && ts.isIdentifier(n.expression) && names.has(n.expression.text)) {
          const k = n.expression.text, w = need.get(k) || { name: k, args: [], gives: [], files: [], near: [], kinds: [], sites: [] };
          w.kinds.push(n.arguments.map((a) => checker.getBaseTypeOfLiteralType(checker.getTypeAtLocation(a)))); w.sites.push(n);
          w.args.push(n.arguments.map((a) => { const t = checker.getBaseTypeOfLiteralType(checker.getTypeAtLocation(a)); return { type: typeText(t, n), text: a.getText(sf).slice(0, 80), name: ts.isIdentifier(a) ? a.text : ts.isPropertyAccessExpression(a) ? a.name.text : null, keys: t.getProperties && !checker.isArrayType(t) && t.flags & ts.TypeFlags.Object ? t.getProperties().map((s) => [s.name, typeText(checker.getTypeOfSymbol(s))]).slice(0, 40) : [], sym: t.aliasSymbol || t.symbol ? partOf(t.aliasSymbol || t.symbol) : undefined, any: !!(t.flags & ts.TypeFlags.Any) }; }));
          const g = out(n); if (g) w.gives.push(g);
          w.files.push(f); w.near.push(...words(n.parent.getText(sf).slice(0, 200)));
          need.set(k, w);
        }
        ts.forEachChild(n, v);
      })(sf);
      for (const k of names) if (!need.has(k)) need.set(k, { name: k, args: [], gives: [], files: [f], near: [], kinds: [], sites: [] });
    }
    for (const w of need.values()) {
      const n = Math.max(0, ...w.kinds.map((k) => k.length)); w.params = [];
      for (let i = 0; i < n; i++) {
        const ks = w.kinds.map((k) => k[i]).filter((t) => t && !(t.flags & ts.TypeFlags.Any)), names = w.args.map((a) => a[i] && a[i].name).filter(Boolean);
        const wide = ks.find((t) => ks.every((u) => checker.isTypeAssignableTo(u, t)));
        const p = { name: names.sort((a, b) => names.filter((x) => x === b).length - names.filter((x) => x === a).length || a.length - b.length)[0] || 'value', type: wide ? clean(wide) : { text: 'unknown', lines: [] }, optional: w.kinds.some((k) => k.length <= i), keys: wide && wide.flags & ts.TypeFlags.Object && !checker.isArrayType(wide) ? wide.getProperties().map((s) => [s.name, typeText(checker.getTypeOfSymbol(s))]).slice(0, 40) : [] };
        if (wide) p.part = partOf(wide.aliasSymbol || wide.symbol);
        w.params.push(p);
      }
      w.shapes = w.kinds.map((k) => k.map((t) => { const x = shape(t); if (x.k === 'list' && x.of.k === 'n') x.n3 = 1; return x; })).filter((k) => k.every((x) => x.k !== 'no' && x.k !== 'any'));
      w.compared = w.sites.some((n) => { let p = n.parent; if (ts.isVariableDeclaration(p) && ts.isIdentifier(p.name)) { const s = p.name.text, at = p; let q = at; while (q && !ts.isFunctionLike(q)) q = q.parent; return new RegExp(`[!=]==\\s*${s}\\b|\\b${s}\\s*[!=]==`).test((q || at.getSourceFile()).getText()); } return ts.isBinaryExpression(p) && /^[!=]==$/.test(p.operatorToken.getText()); });
      delete w.kinds; delete w.sites;
    }
    const checks = [...files].flatMap((f) => { const out = []; (function v(n) { if (n.kind === S.RegularExpressionLiteral && /^\/\^.*\$\/\w*$/.test(n.text)) out.push(n.text); ts.forEachChild(n, v); })(program.getSourceFile(abs(f))); return out; });
    return { ref, files: [...files], names: [...need.values()], checks: [...new Set(checks)] };
  }
  // Fragments: single expressions the app already writes, with their variables taken out.
  let frags = null;
  const lendable = (p) => p.file.endsWith('.ts') && !p.client && !/^(scripts|app|tests)\/|(^|\/)generated\//.test(p.file);
  function fragments() {
    if (frags) return frags;
    const got = new Map();
    for (const p of parts) if (lendable(p) && p.d.fn) (function v(n) {
      if ((ts.isCallExpression(n) || ts.isTemplateExpression(n)) && n.getWidth(p.sf) < 160 && !(ts.isPropertyAccessExpression(n.parent) && ts.isCallExpression(n.parent.parent))) {
        const holes = new Map(), lines = []; let ok = true, body = '', at = n.getStart(p.sf); const put = [];
        (function w(x) {
          if (!ok) return;
          if (isFn(x) || ts.isAwaitExpression(x) || x.kind === S.ThisKeyword || ts.isObjectLiteralExpression(x)) { ok = false; return; }
          if (ts.isIdentifier(x)) {
            const q = x.parent; if ((ts.isPropertyAccessExpression(q) && q.name === x) || ts.isPropertyAssignment(q)) return;
            const s = checker.getSymbolAtLocation(x), d = s && s.declarations && s.declarations[0];
            if (!d) { ok = false; return; }
            if (s.flags & ts.SymbolFlags.Alias) { const from = partOf(symbolAt(x)); const t = from !== undefined && !lendable(parts[from]) ? null : needs({ ...p, free: [[x.text, from ?? 'x:']] }, ''); if (!t || !t.length) ok = false; else lines.push(...t); return; }
            if (/\/typescript\/lib\/|@types\//.test(d.getSourceFile().fileName)) { if (IMPURE.has(x.text)) ok = false; return; }
            if (ts.isParameter(d) || ts.isVariableDeclaration(d) || ts.isBindingElement(d)) { if (d.parent.parent && ts.isVariableStatement(d.parent.parent) && ts.isSourceFile(d.parent.parent.parent)) { ok = false; return; } let e = x, up = x.parent; while (ts.isPropertyAccessExpression(up) && up.expression === e && !ts.isCallExpression(up.parent)) { e = up; up = up.parent; } const k = e.getText(p.sf); if (!holes.has(k)) holes.set(k, { i: holes.size, type: typeText(checker.getBaseTypeOfLiteralType(checker.getTypeAtLocation(e))) }); put.push([e.getStart(p.sf), e.end, holes.get(k).i]); } else ok = false;
          }
          ts.forEachChild(x, w);
        })(n);
        if (ok && holes.size && holes.size <= 2) {
          body = p.sf.text.slice(at, n.end); const once = new Map(put.map((q) => [q[0], q]));
          for (const [a, b, i] of [...once.values()].sort((q, r) => r[0] - q[0])) body = body.slice(0, a - at) + `\u0001${i}\u0002` + body.slice(b - at);
          const type = typeText(checker.getBaseTypeOfLiteralType(checker.getTypeAtLocation(n)));
          const k = body + '|' + type, o = got.get(k);
          if (o) { o.n++; if (!o.files.includes(p.file)) o.files.push(p.file); } else got.set(k, { body, type, holes: [...holes.values()].map((x) => x.type), lines: [...new Set(lines)], n: 1, files: [p.file], words: [...new Set([...words(body), ...words(p.name)])] });
        }
      }
      ts.forEachChild(n, v);
    })(p.d.fn.body);
    frags = [...got.values()];
    // and whole functions, called by name
    for (const p of parts) if (p.kind === 'function' && p.pure && p.exported && !p.isDef && lendable(p) && p.d.fn.parameters.length && p.d.fn.parameters.length <= 2 && !p.d.fn.typeParameters) {
      const sig = checker.getSignatureFromDeclaration(p.d.fn);
      frags.push({ body: `${p.name}(${p.d.fn.parameters.map((_, i) => `\u0001${i}\u0002`).join(', ')})`, type: typeText(checker.getBaseTypeOfLiteralType(sig.getReturnType())), holes: p.d.fn.parameters.map((x) => typeText(checker.getTypeAtLocation(x))), lines: [`import { ${p.name} } from '${spec(p.file)}';`], n: 1 + uses.filter((u) => u[1] === p.id).length, files: [p.file], part: p.id, words: [...new Set(words(p.name))] });
    }
    return frags;
  }
  // Expressions the app writes more than once, with their variables taken out: what a shared
  // helper could say once.
  let twice = [];
  function repeats({ least = 8 }) {
    const by = new Map();
    const LIKE = new Set([S.CallExpression, S.BinaryExpression, S.ConditionalExpression, S.TemplateExpression, S.ObjectLiteralExpression, S.ArrayLiteralExpression, S.NewExpression, S.ArrowFunction, S.JsxElement, S.JsxSelfClosingElement, S.PrefixUnaryExpression]);
    const outer = (s) => (s.declarations || []).some((d) => /\/typescript\/lib\/|\/node_modules\//.test(d.getSourceFile().fileName) || owner.has(d) || ts.isSourceFile(d) || ts.isImportSpecifier(d) || ts.isImportClause(d) || ts.isNamespaceImport(d));
    for (const p of parts) if (p.d.fn && p.d.fn.body && !/^(scripts|tests)\/|(^|\/)generated\//.test(p.file)) (function v(n) {
      if (LIKE.has(n.kind) && n.getWidth(p.sf) < 900) {
        const size = count(n);
        if (size >= least) {
          const holes = new Map(), out = [], names = []; let ok = true;
          const inside = (d) => d.getSourceFile() === p.sf && d.pos >= n.pos && d.end <= n.end;
          const own = new Map();
          (function w(x) {
            if (!ok) return;
            if (ts.isAwaitExpression(x) || ts.isYieldExpression(x) || x.kind === S.ThisKeyword || x.kind === S.SuperKeyword) { ok = false; return; }
            if (ts.isIdentifier(x)) {
              const q = x.parent;
              if ((ts.isPropertyAccessExpression(q) && q.name === x) || ((ts.isPropertyAssignment(q) || ts.isJsxAttribute(q) || ts.isMethodDeclaration(q)) && q.name === x) || (ts.isBindingElement(q) && q.propertyName === x)) { out.push(x.text); return; }
              let s = checker.getSymbolAtLocation(x); if (ts.isShorthandPropertyAssignment(q)) { ok = false; return; }
              if (!s || x.text === 'undefined') { out.push(x.text); return; }
              if (/^use[A-Z]/.test(x.text) && ts.isCallExpression(q) && q.expression === x) { ok = false; return; }
              const d = s.declarations && s.declarations[0];
              if (d && inside(d)) { if (!own.has(s)) own.set(s, own.size); out.push('%' + own.get(s)); return; }
              if (outer(s)) { const a = symbolAt(x), id = partOf(a); out.push(id !== undefined ? '#' + id : x.text); names.push([x.text, id ?? 'x:']); return; }
              if (ts.isTypeReferenceNode(q)) { ok = false; return; }
              if (!holes.has(s)) holes.set(s, { i: holes.size, name: x.text, at: x, spots: [] });
              holes.get(s).spots.push(x.getStart(p.sf));
              if ((ts.isBinaryExpression(q) && q.left === x && q.operatorToken.kind >= S.FirstAssignment && q.operatorToken.kind <= S.LastAssignment) || ts.isPostfixUnaryExpression(q)) { ok = false; return; }
              out.push('$' + holes.get(s).i); return;
            }
            let c = 0; ts.forEachChild(x, () => { c = 1; });
            if (!c) { out.push(x.kind === S.StringLiteral ? JSON.stringify(x.text) : x.getText(p.sf)); return; }
            out.push('(' + x.kind + (x.operatorToken ? ':' + x.operatorToken.kind : '')); ts.forEachChild(x, w); out.push(')');
          })(n);
          if (ok && holes.size <= 4) { const k = out.join(' '); if (!by.has(k)) by.set(k, { size, holes: holes.size, at: [] }); by.get(k).at.push({ p: p.id, file: p.file, from: n.getStart(p.sf), to: n.end, node: n, names, holes: [...holes.values()] }); }
        }
      }
      ts.forEachChild(n, v);
    })(p.d.fn.body);
    twice = [...by.values()].filter((g) => g.at.length > 1).map((g) => ({ ...g, files: new Set(g.at.map((a) => a.file)).size, save: g.at.length * (g.size - 1 - g.holes) - (g.size + 3 + 3 * g.holes) - 2 * new Set(g.at.map((a) => a.file)).size })).filter((g) => g.save > 0).sort((a, b) => b.save - a.save);
    return twice.map((g, i) => {
      const n = g.at[0].node, sf = parts[g.at[0].p].sf, jsx = ts.isJsxElement(n) || ts.isJsxSelfClosingElement(n);
      const kind = jsx ? 'jsx' : ts.isArrowFunction(n) ? 'handler' : ts.isObjectLiteralExpression(n) ? ((() => { const c = checker.getContextualType(n); return c && checker.getNonNullableType(c).symbol?.name === 'CSSProperties'; })() ? 'style' : 'data') : 'sum';
      const called = {}; for (const a of g.at) { const c = calledAt(a.node, parts[a.p].sf); if (c) called[c.join(' ')] = (called[c.join(' ')] || 0) + 1; }
      const by4 = made4(n); if (by4) called[`call ${by4}`] = 1;
      const text = live.get(g.at[0].file).slice(g.at[0].from, g.at[0].to);
      const round = {}; for (const a of g.at) for (const w of new Set([...words(parts[a.p].name), ...(function () { let q = a.node.parent; while (q && !ts.isStatement(q) && q.getWidth() < 500) q = q.parent; return q ? words(q.getText(parts[a.p].sf).slice(0, 600)) : []; })()])) round[w] = (round[w] || 0) + 1;
      const tag = kind === 'style' ? (() => { let q = n.parent; while (q && !ts.isJsxOpeningLikeElement(q) && !ts.isStatement(q)) q = q.parent; return q && ts.isJsxOpeningLikeElement(q) ? q.tagName.getText(sf) : ''; })() : jsx ? (ts.isJsxElement(n) ? n.openingElement : n).tagName.getText(sf) : '';
      return { i, kind, save: g.save, size: g.size, holes: g.at[0].holes.map((h) => h.name), n: g.at.length, files: [...new Set(g.at.map((a) => a.file))], text: text.slice(0, 600), called, round, tag, key: md5(text) };
    });
  }
  function typeAt(t, at, sf) {
    const none = { text: 'unknown', lines: [] }, lines = [], p = parts.find((x) => x.sf === sf);
    let text = checker.typeToString(t, at, ts.TypeFormatFlags.NoTruncation).replace(/<ArrayBuffer(Like)?>/g, '');
    const far = [];
    text = text.replace(/import\("([^"]+)"\)\.([A-Za-z_$][\w$]*)/g, (m, f, n) => { far.push([f, n]); return n; });
    for (const [f, n] of far) {
      const r = TRY.map((x) => (path.isAbsolute(f) ? rel(f) : '') + x).find((x) => live.has(x)), pkg = /node_modules\/(?:@types\/)?((?:@[^/]+\/)?[^/]+)/.exec(f);
      if (r) { const id = byKey.get(`${r}#${n}`); if (id === undefined || !parts[id].exported) return none; lines.push(`import type { ${n} } from '${spec(r)}';`); } else if (pkg || !path.isAbsolute(f)) lines.push(`import type { ${n} } from '${pkg ? pkg[1] : f}';`); else return none;
    }
    for (const n of new Set((text.replace(/"[^"]*"|'[^']*'/g, '').match(/(?<![.\w$])[A-Za-z_$][\w$]*(?!\s*\??:)/g) || []))) {
      if (far.some((x) => x[1] === n)) continue;
      const s = checker.resolveName(n, at, ts.SymbolFlags.Type | ts.SymbolFlags.Namespace | ts.SymbolFlags.Alias, false); if (!s) continue;
      let r = s; if (s.flags & ts.SymbolFlags.Alias) try { r = checker.getAliasedSymbol(s); } catch { return none; }
      const id = partOf(r);
      if (id === undefined && (r.declarations || []).some((d) => /\/typescript\/lib\/|@types\/node\//.test(d.getSourceFile().fileName))) continue;
      const l = needs({ ...p, free: [[n, id ?? 'x:']] }, '\u0000'); if (!l) return none;
      if (l.length) lines.push(...l.map((x) => x.replace(/^import (type )?/, 'import type '))); else if (n === 'React') lines.push("import type React from 'react';"); else return none;
    }
    return { text: text.replace(/^((?!readonly )[\w.{}:;, ]+\[\])$/, 'readonly $1'), lines };
  }
  // One shared version of an expression the app writes in many places, and every place uses it.
  const assigned = new Map();
  function changes(sf) {           // the variables a file gives a new value to after making them
    const key = sf.fileName + sf.version; if (assigned.has(key)) return assigned.get(key);
    const out = new Set(); const mark = (x) => { if (ts.isIdentifier(x)) { const s = checker.getSymbolAtLocation(x); if (s) out.add(s); } else if (ts.isArrayLiteralExpression(x) || ts.isObjectLiteralExpression(x)) ts.forEachChild(x, (y) => mark(ts.isPropertyAssignment(y) ? y.initializer : ts.isShorthandPropertyAssignment(y) ? y.name : y)); };
    (function v(n) { if (ts.isBinaryExpression(n) && n.operatorToken.kind >= S.FirstAssignment && n.operatorToken.kind <= S.LastAssignment) mark(n.left); else if ((ts.isPrefixUnaryExpression(n) || ts.isPostfixUnaryExpression(n)) && (n.operator === S.PlusPlusToken || n.operator === S.MinusMinusToken)) mark(n.operand); ts.forEachChild(n, v); })(sf);
    assigned.set(key, out); return out;
  }
  // What to call it: what the app already calls it where it is written, else the words it is made of.
  function calledAt(n, sf) {
    let p = n.parent; while (ts.isParenthesizedExpression(p) || ts.isAsExpression(p) || ts.isSatisfiesExpression(p) || ts.isNonNullExpression(p) || ts.isJsxExpression(p)) p = p.parent;
    if (ts.isVariableDeclaration(p) && ts.isIdentifier(p.name)) return ['var', p.name.text];
    if (ts.isPropertyAssignment(p) && ts.isIdentifier(p.name)) return ['var', p.name.text];
    if (ts.isReturnStatement(p) || ts.isArrowFunction(p)) {
      let f = p; while (f && !ts.isFunctionLike(f)) f = f.parent;
      if (f && (f.body === n || !ts.isBlock(f.body) || f.body.statements.length === 1)) { const q = f.name || (ts.isVariableDeclaration(f.parent) || ts.isPropertyAssignment(f.parent) ? f.parent.name : null); if (q && ts.isIdentifier(q)) return ['fn', q.text]; }
    }
    return null;
  }
  const made4 = (n) => { let c = n; if (ts.isCallExpression(c)) { c = c.expression; if (ts.isIdentifier(c)) return c.text; } return null; };
  function fold({ i, names, home }) {
    const g = twice[i]; if (!g) return { bad: 'gone' };
    // the same place is only replaced once
    const at = []; for (const a of [...g.at].sort((x, y) => (x.file < y.file ? -1 : x.file > y.file ? 1 : x.from - y.from || y.to - x.to))) { const l = at[at.length - 1]; if (!(l && l.file === a.file && a.from < l.to)) at.push(a); }
    if (at.length < 2) return { bad: 'only one place' };
    const files = [...new Set(at.map((a) => a.file))], first = at.find((a) => a.file === home) || at[0], p0 = parts[first.p], n0 = first.node, sf0 = p0.sf;
    const text = (f) => out[f] ?? live.get(f), out = {};
    const jsx = ts.isJsxElement(n0) || ts.isJsxSelfClosingElement(n0);
    if (jsx && (ts.isJsxElement(n0) ? n0.openingElement : n0).attributes.properties.some((a) => ts.isJsxAttribute(a) && a.name.getText(sf0) === 'key')) return { bad: 'each one is kept apart by a key' };
    let nested = false; (function v(x) { if (isFn(x)) nested = true; ts.forEachChild(x, v); })(n0);
    if (nested) for (const a of at) for (const h of a.holes) { const s = checker.getSymbolAtLocation(h.at); if (s && changes(parts[a.p].sf).has(s)) return { bad: 'it leans on something that changes later' }; }
    const need = [], params = [];
    for (let k = 0; k < g.holes; k++) {
      const ts_ = at.map((a) => checker.getTypeAtLocation(a.holes[k].at));
      const wide = ts_.find((t) => ts_.every((u) => checker.isTypeAssignableTo(u, t)));
      const said3 = (t) => { const a = at[ts_.indexOf(t)]; return typeAt(t, a.holes[k].at, parts[a.p].sf); };
      const cs = wide ? [said3(wide)] : [...new Map(ts_.map((t) => { const c = said3(t); return [c.text, c]; })).values()];
      if (cs.length > 3) return { bad: 'too many kinds of input' };
      if (cs.some((c) => c.text === 'unknown') && !ts_.some((t) => t.flags & (ts.TypeFlags.Any | ts.TypeFlags.Unknown))) return { bad: 'leans on a private type' };
      if (/\.(push|pop|splice|sort|reverse|shift|unshift|fill|copyWithin)\(/.test(sf0.text.slice(first.from, first.to))) for (const c of cs) c.text = c.text.replace(/^readonly /, '');
      for (const c of cs) need.push(...c.lines);
      // the name most places use for it
      const said4 = {}; for (const a of at) { const x = a.holes[k].name; if (x.length > 1 || !Object.keys(said4).length) said4[x] = (said4[x] || 0) + 1; }
      const best = Object.keys(said4).sort((a, b) => said4[b] - said4[a] || a.length - b.length)[0];
      const free = best === first.holes[k].name || (!new RegExp(`\\b${best}\\b`).test(sf0.text.slice(first.from, first.to)) && !params.some((x) => x[0] === best) && !first.holes.some((h) => h.name === best));
      params.push([free ? best : first.holes[k].name, cs.map((c) => (cs.length > 1 && /=>/.test(c.text) ? `(${c.text})` : c.text)).join(' | ')]);
    }
    const inside = files.length === 1;
    const name = names.find((x) => files.every((f) => !new RegExp(`\\b${x}\\b`).test(live.get(f)))) ; if (!name) return { bad: 'no free name' };
    const own = inside ? [] : needs({ ...p0, free: first.names }, '\u0000'); if (!own) return { bad: 'leans on something private' };
    let body = sf0.text.slice(first.from, first.to);
    for (const [k, x] of first.holes.flatMap((h, k) => h.spots.map((x) => [k, x])).sort((a, b) => b[1] - a[1])) body = body.slice(0, x - first.from) + params[k][0] + body.slice(x - first.from + first.holes[k].name.length);
    // what the place expects, so the shared one is typed the same
    const wants = (n) => { let c = checker.getContextualType(n); c = c && checker.getNonNullableType(c); return c && c.symbol && !(c.flags & (ts.TypeFlags.Any | ts.TypeFlags.Unknown)) ? c : null; };
    let gives = '', still = false;
    if (ts.isObjectLiteralExpression(n0) || ts.isArrayLiteralExpression(n0)) {
      const c = wants(n0);
      if (c && c.symbol.name === 'CSSProperties') { gives = ': CSSProperties'; need.push("import type { CSSProperties } from 'react';"); still = !g.holes && at.every((a) => wants(a.node)?.symbol.name === 'CSSProperties') && !/[(]/.test(body.replace(/'[^']*'|"[^"]*"|`[^`]*`/g, '')); } else if (c && partOf(c.aliasSymbol || c.symbol) !== undefined) { const t = clean(c); if (t.text !== 'unknown') { gives = `: ${t.text}`; need.push(...t.lines); } }
    }
    if (ts.isArrowFunction(n0) && n0.parameters.some((x) => !x.type)) { let c = checker.getContextualType(n0); c = c && checker.getNonNullableType(c); if (c) { const t = typeAt(c, n0, sf0); if (t.text !== 'unknown') { gives = `: ${t.text}`; need.push(...t.lines); } } }
    const pad = (t, by) => { const l = t.split('\n'); if (l.length < 2) return t; const m = Math.min(...l.slice(1).filter((x) => x.trim()).map((x) => /^\s*/.exec(x)[0].length)); return [l[0], ...l.slice(1).map((x) => (x.trim() ? by + x.slice(m) : ''))].join('\n'); };
    const exp = inside ? '' : 'export ';
    const made = still ? `${exp}const ${name}${gives} = ${pad(body, '')};\n`
      : jsx ? `${exp}function ${name}(${params.length ? `{ ${params.map((p) => p[0]).join(', ')} }: { ${params.map((p) => p.join(': ')).join('; ')} }` : ''}) {\n  return (\n    ${pad(body, '    ')}\n  );\n}\n`
        : `${exp}function ${name}(${params.map((p) => p.join(': ')).join(', ')})${gives} {\n  return ${pad(body, '  ')};\n}\n`;
    const lines = [...new Set([...own, ...need])];
    let to = files[0];
    if (!inside) {
      const plainOne = !lines.some((l) => !/^import type/.test(l)) && !jsx;
      to = homeFor(files, name, jsx || /<\w[^>]*\/?>/.test(body.replace(/'[^']*'/g, '')) ? 'component' : 'function', plainOne);
      const t = addTo(to, name, lines, made, false); if (t === null) return { bad: 'that file is taken' };
      out[to] = t;
    }
    for (const f of files) {
      let t = text(f);
      const mine = at.filter((a) => a.file === f).sort((a, b) => b.from - a.from);
      for (const a of mine) {
        const xs = a.holes.map((h) => h.name);
        const use = still ? name : jsx ? `<${name}${xs.map((x, k) => ` ${params[k][0]}={${x}}`).join('')} />` : `${name}(${xs.join(', ')})`;
        t = t.slice(0, a.from) + use + t.slice(a.to);
      }
      if (inside) { const p = parts[Math.min(...mine.map((a) => a.p))]; const q = parts.filter((x) => x.file === f && mine.some((a) => a.p === x.id)).sort((x, y) => x.d.st.pos - y.d.st.pos)[0] || p; const under = still ? Math.max(0, ...first.names.map(([, id]) => (typeof id === 'number' && parts[id].file === f ? parts[id].d.st.end : 0))) : 0;
        let l = lead(q); if (under > l) { const after = t.length - live.get(f).length; l = under + mine.filter((a) => a.from < under).reduce((k, a) => k + (still ? name.length : 0) - (a.to - a.from), 0); void after; t = `${t.slice(0, l)}\n\n${made.trimEnd()}${t.slice(l)}`; } else t = `${t.slice(0, l)}${made}\n${t.slice(l)}`; for (const x of lines) t = placeImport(t, x); } else t = placeImport(t, `import { ${name} } from '${spec(to)}';`);
      out[f] = trim(t);
    }
    return { files: out, to, name, made, places: at.length, across: files.length };
  }
  // functions of the app whose answer holds a value of this type
  function makers(id) {
    const out = [], want = parts[id].d.node, target = checker.getTypeAtLocation(want.name);
    for (const p of parts) if (p.kind === 'function' && p.exported && !p.isDef && p.d.fn) {
      const sig = checker.getSignatureFromDeclaration(p.d.fn); let r = sig.getReturnType(); const paths = [];
      if (r.symbol && r.symbol.name === 'Promise') r = checker.getTypeArguments(r)[0] || r;
      if (r === target) paths.push([]); else if (r.flags & ts.TypeFlags.Object) for (const s of r.getProperties().slice(0, 60)) if (checker.getNonNullableType(checker.getTypeOfSymbol(s)) === target) paths.push([s.name]);
      if (!paths.length) continue;
      const types = typesOf(p.d.fn); if (!types) continue;
      out.push({ id: p.id, file: p.file, name: p.name, types, path: paths[0] });
    }
    return { makers: out, want: target.getProperties().filter((s) => !(s.flags & ts.SymbolFlags.Optional)).map((s) => s.name) };
  }

  // ---- the box
  let child = null, waiting = null;
  const start = () => new Promise((ok) => { child = fork(SELF, [ROOT, 'run'], { stdio: ['ignore', 'ignore', 'ignore', 'ipc'], execArgv: ['--max-old-space-size=2048'] }); child.on('message', (m) => { if (m.ready) ok(); else if (waiting) { const w = waiting; waiting = null; w(m); } }); child.on('exit', () => { child = null; if (waiting) { const w = waiting; waiting = null; w({ bad: 'it broke the box' }); } }); });
  async function run(msg, ms = 60000) {
    if (!child) await start();
    return new Promise((ok) => {
      const t = setTimeout(() => { waiting = null; if (child) child.kill('SIGKILL'); child = null; ok({ bad: 'it never finished' }); }, ms);
      waiting = (m) => { clearTimeout(t); ok(m); };
      child.send({ id: 1, ...msg });
    });
  }

  const slim = (p) => ({ file: p.file, name: p.name, isDef: p.isDef, kind: p.kind, words: [...new Set(words(p.name))], place: [...new Set(words(p.file))], size: p.size, exported: p.exported, client: !!p.client, at: p.at, hash: p.hash, lean: p.lean, pure: p.pure, light: light(p.file), bare: p.kind === 'component' ? !p.d.fn.parameters.length || shapeless(p) : undefined, free: p.free, args: p.d.fn ? p.d.fn.parameters.length : undefined });
  function shapeless(p) { const t = checker.getTypeAtLocation(p.d.fn.parameters[0]); return !(t.flags & ts.TypeFlags.Any) && t.getProperties().every((s) => s.flags & ts.SymbolFlags.Optional); }
  let redirects = [];
  const DO = {
    async open({ known }) {
      keep(build());
      const print = md5([...live].sort().map(([f, t]) => f + md5(t)).join());
      base = new Map(known && known.print === print ? known.errors : []);
      if (!known || known.print !== print) for (const r of live.keys()) { const e = errorsIn(program, r).map(said); if (e.length) base.set(r, e); }
      const r = await run({ job: 'redirects' }); redirects = r.ok || [];
      return { print, files: live.size, errors: [...base].map(([f, e]) => [f, e]), redirects: redirects.length };
    },
    async read() { read(redirects); frags = null; return { parts: parts.map(slim), uses, links, missing, size: [...live.keys()].reduce((n, f) => { const sf = program.getSourceFile(abs(f)); return n + sf.statements.filter((s) => ts.isImportDeclaration(s) || ts.isExportDeclaration(s)).reduce((k, s) => k + count(s), 0); }, parts.reduce((s, p) => s + p.size, 0)), patterns: patterns(), imports: [...imports].map(([a, m]) => [a, [...m.keys()]]) }; },
    async write(a) { return ({ merge, relink, page, fold })[a.how](a); },
    // does it compile, together with every file that leans on it?
    async check({ files }) {
      const p = build(files), look = new Set(Object.keys(files).filter((f) => files[f] !== null));
      for (const [f, m] of imports) if ([...m.keys()].some((t) => t in files)) look.add(f);
      for (const m of missing) look.add(m.file);
      const bad = fresh(p, look);
      const size = (sf) => (sf ? declared(sf).reduce((n, d) => n + count(d.node), 0) + sf.statements.filter((s) => ts.isImportDeclaration(s) || ts.isExportDeclaration(s)).reduce((n, s) => n + count(s), 0) : 0);
      let more = 0, gone = 0;
      for (const f of Object.keys(files)) more += size(files[f] === null ? null : p.getSourceFile(abs(f))) - size(live.has(f) ? program.getSourceFile(abs(f)) : null);
      for (const [f, e] of base) if (look.has(f)) gone += Math.max(0, e.length - errorsIn(p, f).length);
      return { ok: !bad.length, looked: look.size, bad: bad.slice(0, 6), more, gone };
    },
    // the functions in some files that can be run on made-up input, and the pages that lead to those files
    async touched({ files, ids }) {
      const back = new Map(); for (const [f, m] of imports) for (const t of m.keys()) back.set(t, [...(back.get(t) || []), f]);
      const seen = new Map(files.map((f) => [f, 0])), line = [...files], pages = [];
      while (line.length) { const f = line.shift(); if (routeOf(f, 'page') !== null) pages.push(f); for (const g of back.get(f) || []) if (!seen.has(g)) { seen.set(g, seen.get(f) + 1); line.push(g); } }
      return { runs: await DO.types({ ids: parts.filter((p) => files.includes(p.file) && p.kind === 'function' && p.pure && p.exported && (!ids || ids.includes(p.id))).map((p) => p.id) }), pages };
    },
    // The address of everything the app can be asked for, and what it is made with.
    async lines({ file, text }) { const p = build({ [file]: text }); return fresh(p, [file]).map((d) => [d.line, d.say]); },
    async all({ files }) { const p = build(files || {}); const names = new Set([...live.keys(), ...Object.keys(files || {})]); const bad = fresh(p, names); let left = 0; for (const f of names) left += errorsIn(p, f).length; return { ok: !bad.length, bad: bad.slice(0, 20), left }; },
    async take({ files }) {        // the candidate becomes the app
      const p = build(files);
      for (const [f, t] of Object.entries(files)) { const at = path.join(ROOT, f); if (t === null) { live.delete(f); fs.rmSync(at, { force: true }); } else { live.set(f, t); fs.mkdirSync(path.dirname(at), { recursive: true }); fs.writeFileSync(at + '.dream-part', t); fs.renameSync(at + '.dream-part', at); } }
      keep(p);
      for (const f of new Set([...Object.keys(files), ...base.keys()])) { const e = errorsIn(p, f).map(said); if (e.length) base.set(f, e); else base.delete(f); }
      return { errors: [...base.values()].reduce((s, e) => s + e.length, 0) };
    },
    async known() { return { print: md5([...live].sort().map(([f, t]) => f + md5(t)).join()), errors: [...base] }; },
    async run({ job, ms, ...a }) { return run({ job, ...a }, ms); },
    async types({ ids }) { return ids.map((i) => { const p = parts[i]; const t = mainFn(p) ? typesOf(p.d.fn) : null; const lits = { s: new Set(), n: new Set() }; if (t) (function v(n) { if (ts.isStringLiteral(n) && n.text.length < 40) lits.s.add(n.text); if (ts.isNumericLiteral(n)) lits.n.add(+n.text); ts.forEachChild(n, v); })(p.d.node); return t && { id: i, file: p.file, name: p.name, types: t, sig: md5(JSON.stringify(t)), words: [...lits.s].slice(0, 30), numbers: [...lits.n].slice(0, 30) }; }); },
    async wanted({ ref }) { return wanted(ref); },
    async fragments() { return fragments(); },
    async makers({ part }) { return makers(part); },
    async repeats(a) { return repeats(a); },
    async chains(a) { return chains(a); },
    async text({ file }) { return live.get(file) ?? null; },
  };
  const out = (o) => process.stdout.write(JSON.stringify(o) + '\n');
  readline.createInterface({ input: process.stdin }).on('line', async (line) => {
    const { id, do: what, ...a } = JSON.parse(line);
    try { out({ id, ok: await DO[what](a) }); } catch (e) { out({ id, bad: String((e && e.stack) || e).slice(0, 1200) }); }
  }).on('close', () => { if (child) child.kill('SIGKILL'); process.exit(0); });
}
