#!/usr/bin/env node
// Builds a standalone, hand-editable HTML mockup from nidss/rcms-demo-app (Vite project) plus a Thai
// screen-index overlay. Run from the workspace root:  node tools/demo-mockup/build.mjs
//   docs/design/mockups/rcms-role-screens.html   1 account : many enterprises (DEC-126)   (variants/multi-company.*)
//   docs/design/mockups/rcms-role-screens-multi-company.html   redirect stub to the file above (old links keep their #hash)
// A variant = variants/<name>.js (patches injected inside the app IIFE, header lines `@vars:` / `@patches:` list the
// closure names it touches), <name>.screens.js (screen-index changes), optional <name>.overlay.js and <name>.css.
// Mockup layer: the files listed in build-order.json (core/ -> shared/capital-common -> data/ -> shared/ -> shell/ -> screens/, see the
// "why" notes there and README.md) are injected, in that order, into the app inside the closure BEFORE the variant js (so variants
// can wrap what the layer defines); the css list of build-order.json is appended after screens.css and before the variant css.
// Each js file may hold several sections (`// ==== from patches/<old file> ...`); every section's `@vars:` / `@patches:` header is
// checked like a variant's (a section may omit @patches). Every .js / .css under the layer folders must be listed in build-order.json.
// Needs Node >= 18, no npm dependencies. Fails loudly (exit 1) when upstream changes break an assumption.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..', '..');
const repo = path.join(root, 'Repo', 'FE', 'rcms-demo-app');
// The mockup layer (core/ data/ shared/ shell/ screens/) is written against this upstream commit. The build reads src/ from it (git archive into a temp dir),
// not from the working tree, so pulling upstream does not break the mockup. Pin moved 75db59f -> 2f6d51e on 16/11 after the
// old patches were reworked for upstream #28-#31 (per-document upload slots, compact slots, Checker step indicator removed then restored):
// the mockup keeps its own upload rows and sign-up drop boxes (see the review-2026-11-06.js section of shared/capital-common.js and the zzzzz-docs-2026-11-10.js section of shared/declare-form.js).
// Moving the pin again needs a trial build first.
// Override for a trial build: RCMS_DEMO_REF=<ref> (or RCMS_DEMO_REF=WORKTREE to read the working tree).
const UPSTREAM_REF = process.env.RCMS_DEMO_REF || '2f6d51e';
let srcDir = path.join(repo, 'src');
if (UPSTREAM_REF !== 'WORKTREE') {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'rcms-demo-src-'));
  try { execFileSync('sh', ['-c', 'git -C "$1" archive "$2" src | tar -x -C "$3"', 'sh', repo, UPSTREAM_REF, tmp]); }
  catch (e) { console.error('BUILD FAILED: cannot extract ' + UPSTREAM_REF + ' from ' + repo); process.exit(1); }
  srcDir = path.join(tmp, 'src');
}
const srcFile = path.join(srcDir, 'index.html');
const outDir = path.join(root, 'docs', 'design', 'mockups');

const DESIGNS = [
  { n: 1, variant: 'multi-company', out: path.join(outDir, 'rcms-role-screens.html'), title: 'RCMS role screens - 1 account : many enterprises (DEC-126)' }
];
// Old name of the mockup: a tiny redirect so bookmarked links (with #hash) still open the main file.
const REDIRECT_OUT = path.join(outDir, 'rcms-role-screens-multi-company.html');
const REDIRECT_HTML = '<!DOCTYPE html>\n<html lang="th"><head><meta charset="utf-8"><title>RCMS mockup (moved)</title>\n' +
  '<meta http-equiv="refresh" content="0; url=rcms-role-screens.html">\n' +
  "<script>location.replace('rcms-role-screens.html'+location.hash)</script></head>\n" +
  '<body><p><a href="rcms-role-screens.html">\u0e22\u0e49\u0e32\u0e22\u0e44\u0e1b\u0e17\u0e35\u0e48 rcms-role-screens.html</a></p></body></html>\n';

function fail(msg) { console.error('BUILD FAILED: ' + msg); process.exit(1); }
function once(haystack, needle, what) {
  const i = haystack.indexOf(needle);
  if (i < 0) fail('anchor not found: ' + what);
  if (haystack.indexOf(needle, i + 1) >= 0) fail('anchor found more than once: ' + what);
  return i;
}
const read = (f) => { if (!fs.existsSync(f)) fail('missing file: ' + f); return fs.readFileSync(f, 'utf8'); };
const readOpt = (f) => (fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : '');

if (!fs.existsSync(srcFile)) fail('source not found: ' + srcFile);
const html = fs.readFileSync(srcFile, 'utf8');
let sha = 'unknown';
try { sha = execFileSync('git', ['-C', repo, 'rev-parse', '--short', UPSTREAM_REF === 'WORKTREE' ? 'HEAD' : UPSTREAM_REF], { encoding: 'utf8' }).trim(); }
catch (e) { fail('cannot read git sha of ' + repo); }

// ---- build id: one id per run ----------------------------------------------------
const bkk = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Bangkok', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
  .formatToParts(new Date()).filter((x) => x.type !== 'literal').map((x) => [x.type, x.value]));
let noteSha = 'nogit', noteDirty = '';
try {
  noteSha = execFileSync('git', ['-C', root, 'rev-parse', '--short', 'HEAD'], { encoding: 'utf8' }).trim();
  if (execFileSync('git', ['-C', root, 'status', '--porcelain', '--', 'tools/demo-mockup'], { encoding: 'utf8' }).trim()) noteDirty = '+';
} catch (e) { console.warn('warning: cannot read notes-repo git state, build id uses "nogit"'); }
const BUILD = {
  id: bkk.year + bkk.month + bkk.day + '-' + bkk.hour + bkk.minute + '-' + noteSha + noteDirty,
  label: bkk.year + '-' + bkk.month + '-' + bkk.day + ' ' + bkk.hour + ':' + bkk.minute + ' \u00b7 ' + noteSha + noteDirty,
  short: bkk.day + '/' + bkk.month + ' ' + bkk.hour + ':' + bkk.minute + ' \u00b7 ' + noteSha + noteDirty
};
const buildMeta = '<meta name="rcms-build" content="' + BUILD.id + '">\n<meta name="rcms-build-label" content="' + BUILD.label + '">\n';
const buildGlobal = '<script>window.__RCMS_BUILD=' + JSON.stringify(BUILD) + ';</script>\n';

const MIME = { '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.svg': 'image/svg+xml', '.gif': 'image/gif' };
const dataUri = (file) => {
  const ext = path.extname(file).toLowerCase();
  if (!MIME[ext]) fail('unsupported asset type: ' + file);
  return 'data:' + MIME[ext] + ';base64,' + fs.readFileSync(file).toString('base64');
};

// ---- shared transforms of the upstream page  ----------------------------
const OPEN = '<script type="module">';
const openAt = once(html, OPEN, '<script type="module">');
const closeAt = html.lastIndexOf('</script>');
if (closeAt < openAt) fail('closing </script> not found');
const baseHead = html.slice(0, openAt);
let baseCode = html.slice(openAt + OPEN.length, closeAt);
const tail = html.slice(closeAt + '</script>'.length);

for (const imp of ["import Leaflet from 'leaflet';\n", "import 'leaflet/dist/leaflet.css';\n", "import LOGO from './moic-logo.png';\n"]) {
  once(baseCode, imp, imp.trim());
  baseCode = baseCode.replace(imp, '');
}
if (/^\s*import\s/m.test(baseCode) || /\bimport\s*\(/.test(baseCode)) fail('an unhandled import statement remains in the app script');

const MAP_ANCHOR = "var el=$('#regmap');if(!el)return;";
once(baseCode, MAP_ANCHOR, 'mountRegMap element lookup');
baseCode = baseCode.replace(MAP_ANCHOR, MAP_ANCHOR + 'if(!Leaflet)return;');

// 09/11 Status workflow sheet (DEC-064): invoice status is PENDING / PAID / WAIVED, not UNPAID. Patches use 'PENDING', so the upstream checks must too.
const unpaidLits = baseCode.match(/(['"])UNPAID\1/g);
if (!unpaidLits) fail("no 'UNPAID' string literal found in the upstream app code - the DEC-064 invoice status rename in build.mjs needs a review");
baseCode = baseCode.replace(/(['"])UNPAID\1/g, '$1PENDING$1');

const RESET = 'reset();';
const lastReset = baseCode.lastIndexOf(RESET);
if (lastReset < 0 || baseCode.slice(lastReset + RESET.length).trim() !== '') fail('final `reset();` is not the last statement of the app script');
const hasFn = (code, fn) => new RegExp('function\\s+' + fn + '\\s*\\(').test(code);
const hasVar = (code, v) => new RegExp('var\\s+' + v + '\\s*=').test(code);
for (const fn of ['render', 'go', 'reset', 'switchRole', 'payNew', 't', 'logout', 'clearCache']) {
  if (!hasFn(baseCode, fn) && !hasVar(baseCode, fn)) fail('expected function not found: ' + fn);
}
const HOOK = "window.__rcms={getS:function(){return S},render:render,go:go,reset:reset,switchRole:switchRole," +
  "getLang:function(){return lang},setLang:function(l){lang=l},payNew:payNew,t:t,logout:logout,clearCache:clearCache};\n";

let newHeadBase = baseHead.replace(/url\(\s*(['"]?)([^)'"]+)\1\s*\)/g, (m, q, ref) => {
  if (/^(data:|https?:|#|\/\/)/.test(ref)) return m;
  const f = path.resolve(srcDir, ref);
  if (!fs.existsSync(f)) fail('CSS url() points to a missing file: ' + ref);
  return "url('" + dataUri(f) + "')";
});
const prelude = "'use strict';\nvar Leaflet=window.L;\nvar LOGO='" + dataUri(path.join(srcDir, 'moic-logo.png')) + "';\n";
for (const f of fs.readdirSync(srcDir).filter((x) => x !== 'index.html')) {
  if (newHeadBase.includes(f) || baseCode.includes(f)) fail('unresolved reference to asset ' + f);
}
if (/(?:src|href)=["']\.{0,2}\/?[\w.-]+\.(png|webp|jpe?g|svg|gif|css|js)["']/i.test(newHeadBase + baseCode)) fail('unresolved relative src/href remains');

// ---- mockup layer (build-order.json: core/ data/ shared/ shell/ screens/), applied to the mockup --------------------
const LAYER_DIRS = ['core', 'data', 'shared', 'shell', 'screens'];
const ORDER_FILE = path.join(here, 'build-order.json');
let order;
try { order = JSON.parse(read(ORDER_FILE)); } catch (e) { fail('build-order.json is not valid JSON: ' + e.message); }
if (!Array.isArray(order.js) || !Array.isArray(order.css)) fail('build-order.json needs "js" and "css" arrays');
{ // every listed file exists once; every layer file on disk is listed (screen state lists *.states.js and screens/_lib.js are loaded with screens.js)
  const listed = new Set();
  for (const f of order.js.concat(order.css, order.states || [])) {
    if (listed.has(f)) fail('build-order.json lists ' + f + ' twice');
    listed.add(f);
    if (!fs.existsSync(path.join(here, f))) fail('build-order.json lists a missing file: ' + f);
  }
  for (const dir of LAYER_DIRS) {
    if (!fs.existsSync(path.join(here, dir))) continue;
    for (const f of fs.readdirSync(path.join(here, dir))) {
      if (!/\.(js|css)$/.test(f) || /\.states\.js$/.test(f) || f === '_lib.js') continue;
      if (!listed.has(dir + '/' + f)) fail(dir + '/' + f + ' is not listed in build-order.json');
    }
  }
}
const listOf = (src, tag) => { const m = src.match(new RegExp('@' + tag + ':\\s*([^\\n]*)')); return m ? m[1].split(',').map((x) => x.trim()).filter(Boolean) : []; };
const layerJs = order.js.map((f) => ({ name: f, src: read(path.join(here, f)) }));
for (const p of layerJs) {
  if (/<\/script/i.test(p.src)) fail(p.name + ' contains </script>');
  // one header check per section (each section is one old patch file and keeps its header)
  for (const sec of p.src.split(/^\/\/ ==== from /m)) {
    for (const v of listOf(sec, 'vars')) if (!hasVar(baseCode, v)) fail(p.name + ': patched variable not found in source: ' + v);
    for (const f of listOf(sec, 'patches')) if (!hasFn(baseCode, f)) fail(p.name + ': patched function not found in source: ' + f);
  }
}
const sharedJs = layerJs.map((p) => '/* ---- mockup layer: ' + p.name + ' ---- */\n' + p.src + '\n/* ---- end ' + p.name + ' ---- */\n').join('');
const sharedCss = order.css.map((f) => read(path.join(here, f))).join('\n');

// ---- screen index: screens/_lib.js (helpers, R) + screens/<slug>.states.js (build-order.json "states") + screens.js (picker) ----
// composed into ONE classic script (one closure, as the old single screens.js was); picker order = screens/_order.json.
if (!Array.isArray(order.states)) fail('build-order.json needs a "states" array (screens/<slug>.states.js files)');
const screenOrder = (() => { try { return JSON.parse(read(path.join(here, 'screens', '_order.json'))); } catch (e) { fail('screens/_order.json is not valid JSON: ' + e.message); } })();
const statesSrc = order.states.map((f) => {
  const src = read(path.join(here, f));
  if (/<\/script/i.test(src)) fail(f + ' contains </script>');
  return '/* ---- ' + f + ' ---- */\n' + src;
}).join('\n');
for (const f of fs.readdirSync(path.join(here, 'screens')).filter((x) => x.endsWith('.states.js'))) {
  if (order.states.indexOf('screens/' + f) < 0) fail('screens/' + f + ' is not listed in build-order.json "states"');
}
const screensLib = read(path.join(here, 'screens', '_lib.js'));
if (/<\/script/i.test(screensLib)) fail('screens/_lib.js contains </script>');
const screensMain = read(path.join(here, 'screens.js'));
if (/<\/script/i.test(screensMain)) fail('screens.js contains </script>');
const screensJs = '(function () {\n' + screensLib + '\n' + statesSrc + '\n  var SCREEN_ORDER = ' + JSON.stringify(screenOrder) + ';\n' + screensMain + '})();\n';
{ // the order list names every registered screen exactly once
  const sb = { window: { __rcmsScreensTest: true, __rcms: {}, __rcmsD2: {} } };
  vm.createContext(sb);
  try { vm.runInContext(screensJs.replace('var SCREEN_ORDER =', 'window.__ids = SCREENS.map(function (s) { return s.id; });\n  var SCREEN_ORDER ='), sb, { filename: 'screens (composed)' }); }
  catch (e) { fail('screen index (screens/_lib.js + states + screens.js) throws: ' + e.message); }
  const ids = sb.window.__ids, seen = new Set(screenOrder);
  if (seen.size !== screenOrder.length) fail('screens/_order.json lists an id twice');
  for (const id of ids) if (!seen.has(id)) fail('screen ' + id + ' is missing from screens/_order.json (add it where it should show in the picker)');
  for (const id of screenOrder) if (ids.indexOf(id) < 0) fail('screens/_order.json lists an unknown screen id: ' + id);
}
const screensCss = read(path.join(here, 'screens.css'));
const autofillJs = read(path.join(here, 'autofill.js'));
if (/<\/script/i.test(autofillJs)) fail('autofill.js contains </script>');

// ---- screen lists: load screens.js + variant screens headless, validate ------------------------
function loadScreens(d) {
  const vs = read(path.join(here, 'variants', d.variant + '.screens.js'));
  const sandbox = { window: { __rcmsScreensTest: true, __rcms: {}, __rcmsD2: {} } };
  vm.createContext(sandbox);
  vm.runInContext(screensJs, sandbox, { filename: 'screens (composed)' });
  vm.runInContext(vs, sandbox, { filename: d.variant + '.screens.js' });
  const screens = sandbox.window.RCMS_SCREENS;
  const order = sandbox.window.RCMS_GROUP_ORDER;
  if (!Array.isArray(screens) || !screens.length) fail(d.variant + ': no screens defined');
  const seen = new Set();
  for (const s of screens) {
    if (!s.id || seen.has(s.id)) fail(d.variant + ': duplicate or empty screen id: ' + s.id);
    seen.add(s.id);
    if (order.indexOf(s.group) < 0) fail(d.variant + ': screen ' + s.id + ' uses an unknown group: ' + s.group);
    if (typeof s.run !== 'function') fail(d.variant + ': screen ' + s.id + ' has no run()');
  }
  const cases = sandbox.window.RCMS_CASES;
  if (cases !== undefined) {
    if (!Array.isArray(cases)) fail(d.variant + ': RCMS_CASES must be an array');
    for (const g of cases) {
      if (!Array.isArray(g) || g.length !== 3 || typeof g[0] !== 'string' || typeof g[1] !== 'string' || !Array.isArray(g[2])) fail(d.variant + ': RCMS_CASES group must be [label, icon, [[id, label], ...]]');
      for (const c of g[2]) {
        if (!Array.isArray(c) || c.length !== 2 || typeof c[0] !== 'string' || typeof c[1] !== 'string') fail(d.variant + ': RCMS_CASES entry in "' + g[0] + '" must be [screenId, label]');
        if (!seen.has(c[0])) fail(d.variant + ': RCMS_CASES references an unknown screen id: ' + c[0]);
      }
    }
  }
  return { ids: screens.map((s) => s.id), count: screens.length, vs };
}
for (const d of DESIGNS) Object.assign(d, loadScreens(d));

// ---- assemble one design ------------------------------------------------------------------------
const today = new Date().toISOString().slice(0, 10);
function build(d) {
  const vdir = path.join(here, 'variants');
  const variantJs = read(path.join(vdir, d.variant + '.js'));
  const variantCss = readOpt(path.join(vdir, d.variant + '.css'));
  const overlayJs = readOpt(path.join(vdir, d.variant + '.overlay.js'));
  for (const [nm, src] of [['variant js', variantJs], ['variant screens', d.vs], ['variant overlay', overlayJs]]) {
    if (/<\/script/i.test(src)) fail(d.variant + ': ' + nm + ' contains </script>');
  }
  // names the variant declares it touches must exist in the upstream source
  const list = (tag) => listOf(variantJs, tag);
  for (const v of list('vars')) if (!hasVar(baseCode, v)) fail(d.variant + ': patched variable not found in source: ' + v);
  for (const f of list('patches')) if (!hasFn(baseCode, f)) fail(d.variant + ': patched function not found in source: ' + f);
  if (!list('patches').length) fail(d.variant + ': variant js has no @patches line');

  const code = baseCode.slice(0, lastReset) + sharedJs + '/* ---- variant: ' + d.variant + ' ---- */\n' + variantJs + '\n/* ---- end variant ---- */\n' + HOOK + baseCode.slice(lastReset);
  const appScript = '(function(){\n' + prelude + code.replace(/^\n/, '') + '})();\n';

  const banner =
    '<!--\n' +
    '  GENERATED FILE - ' + d.title + '\n' +
    '  generated from nidss/rcms-demo-app @ ' + sha + ' on ' + today + ', by tools/demo-mockup/build.mjs (variant: ' + d.variant + ').\n' +
    '  Source of truth is upstream (Repo/FE/rcms-demo-app/src/index.html) + tools/demo-mockup/screens.js|css + variants/' + d.variant + '.*\n' +
    '  WARNING: re-running `node tools/demo-mockup/build.mjs` OVERWRITES this file, so new designs added by hand\n' +
    '  here would be lost. Copy your edited version to another name before rebuilding.\n' +
    '  คำเตือน: การรัน build.mjs ซ้ำจะเขียนทับไฟล์นี้ ดีไซน์ใหม่ที่แก้ด้วยมือในไฟล์นี้จะหายทั้งหมด\n' +
    '  ให้คัดลอกไฟล์ที่แก้แล้วไปเก็บเป็นชื่ออื่นก่อน build ใหม่\n' +
    '  Offline: fonts, Leaflet and map tiles come from CDNs; everything else is inline.\n' +
    '-->\n';
  const LEAFLET_CSS = '<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css">\n';
  const LEAFLET_JS = '<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>\n';
  let head = newHeadBase;
  const firstStyle = once(head, '<style>', 'first <style> in <head>');
  head = head.slice(0, firstStyle) + buildMeta + LEAFLET_CSS + head.slice(firstStyle);
  if (!head.startsWith('<!DOCTYPE html>')) fail('document does not start with <!DOCTYPE html>');
  head = '<!DOCTYPE html>\n' + banner + head.slice('<!DOCTYPE html>'.length).replace(/^\n/, '');

  const out = head + LEAFLET_JS + buildGlobal + '<script>\n' + appScript + '</script>\n' +
    '<style>\n' + screensCss + (sharedCss ? sharedCss + '\n' : '') + (variantCss ? variantCss : '') + '</style>\n' +
    '<script>\n' + screensJs + '</script>\n' +
    '<script>\n' + d.vs + '</script>\n' +
    '<script>\n' + autofillJs + '</script>' +
    (overlayJs ? '\n<script>\n' + overlayJs + '</script>' : '') + tail;

  if (/<script type="module"/.test(out)) fail('module script tag remains');
  if (/^\s*import\s/m.test(appScript)) fail('an import statement remains in the app script');
  if (/['"(]\.\/(moic-logo\.png|MOIC01\.webp)/.test(out) || /url\(['"]?MOIC01\.webp/.test(out)) fail('relative asset reference remains');
  const tmp = path.join(os.tmpdir(), 'rcms-role-screens-app-check-' + d.n + '.js');
  fs.writeFileSync(tmp, appScript);
  try { execFileSync(process.execPath, ['--check', tmp], { stdio: 'pipe' }); }
  catch (e) { fail(d.variant + ': syntax check of the app script failed:\n' + String(e.stderr || e)); }
  fs.unlinkSync(tmp);
  for (const f of [path.join(vdir, d.variant + '.screens.js'), path.join(vdir, d.variant + '.overlay.js')]) {
    if (fs.existsSync(f)) { try { execFileSync(process.execPath, ['--check', f], { stdio: 'pipe' }); } catch (e) { fail('syntax error in ' + f + '\n' + String(e.stderr || e)); } }
  }
  fs.mkdirSync(path.dirname(d.out), { recursive: true });
  fs.writeFileSync(d.out, out);
  console.log('output : ' + d.out + '  (' + (Buffer.byteLength(out) / 1024).toFixed(0) + ' KB, ' + d.count + ' screens) - ' + d.title);
}
DESIGNS.forEach(build);
fs.writeFileSync(REDIRECT_OUT, REDIRECT_HTML);
console.log('source : nidss/rcms-demo-app @ ' + sha);
console.log('build  : ' + BUILD.label + '  (' + BUILD.id + ')');
