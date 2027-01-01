// The readers of written things: plays, numbers, words, and the film file. Needs no tools.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import zlib from 'node:zlib';
import { oneFileWithReport } from '../lib/onefile.mjs';
import { fromBlood } from '../lib/project.mjs';
import { summarizeOneFile } from '../lib/publish.mjs';
import { opusHead, webm } from '../lib/webm.mjs';
import { Game, keyHints, pointed, readAbout, readNumbers } from '../web/game.js';
import { Player, longest, readPlay, steps, writePlay } from '../web/play.js';
import { SoundLog, clipSoundEvents } from '../web/sound.js';
import { isInk, readWords } from '../web/words.js';

/** A game in JavaScript: x goes right while `right` is held, and it has won at 5. */
class Fake {
  constructor() { this.x = 0; this.steps = 0; this.turned = 0; this.log = []; this.about = { actions: [{ name: 'right' }, { name: 'jump' }] }; }
  held(names) { return names.reduce((b, n) => { const k = this.about.actions.findIndex((a) => a.name === n); if (k < 0) throw Object.assign(new Error(n), {}); return b | (1 << k); }, 0); }
  step(i) { this.steps += 1; this.x += i.held & 1; this.turned += i.look[0]; this.log.push(i); }
  numbersText() { return `state ${this.x >= 5 ? 'won' : 'playing'}\nx ${this.x}\n`; }
  told() { return { ...Object.fromEntries(readNumbers(this.numbersText())), 'sound.step': this.x }; }      // it steps with each metre
}
const run = (text) => { const g = new Fake(), play = readPlay(text), p = new Player(g, play); assert.deepEqual(play.wrong, []); while (p.next()); return { g, p }; };

test('times: steps and seconds', () => {
  assert.deepEqual(['60', '1s', '1.5s', '0.5', '0', '-3', 'x', undefined, '99999999'].map(steps), [60, 60, 90, null, null, null, null, null, null]);
});

test('a play: hold, tap, look, until and expect', () => {
  const { g, p } = run('seed 7\nhold right 3 look 90 0   # turn\ntap right+jump\nexpect x = 4\nuntil state = won within 10 hold right\nexpect x >= 5\nexpect state != lost\n');
  assert.equal(g.x, 5);
  assert.ok(Math.abs(g.turned - Math.PI / 2) < 1e-9);
  assert.deepEqual(g.log.map((i) => i.held), [1, 1, 1, 3, 0, 1]);
  assert.deepEqual(p.judged.map((j) => j.ok), [true, true, true, true]);
});

test('a play: an until that never comes true fails and ends it', () => {
  const { g, p } = run('until state = won within 4\nexpect x = 99\n');
  assert.equal(g.steps, 4);
  assert.deepEqual(p.judged.map((j) => [j.ok, j.got]), [[false, 'playing']]);
});

test('a play: see checkpoints take zero steps and record exact reached steps', () => {
  const text = 'see start\nhold right 2\nsee mid\nuntil state = won within 20 hold right\nsee won\nsee at 0s zero\nsee at 3\nexpect state = won\n';
  const play = readPlay(text);
  assert.deepEqual(play.wrong, []);
  assert.equal(longest(play), 22, 'see directives add 0 steps to longest()');
  const { g, p } = run(text);
  assert.equal(g.steps, 5);
  assert.deepEqual(p.sees, [
    { line: 1, step: 0, label: 'start' },
    { line: 3, step: 2, label: 'mid' },
    { line: 5, step: 5, label: 'won' },
    { line: 6, step: 0, label: 'zero', at: true },
    { line: 7, step: 3, at: true },
  ]);
  const failed = run('until state = won within 2\nsee never\n');
  assert.deepEqual(failed.p.sees, [], 'see after a failed until is not reached');
  const bad = readPlay('see at\nsee at nope\nsee two words\nsee at 10 two words\nsee bad/label\n');
  assert.deepEqual(bad.wrong.map((w) => w.line), [1, 2, 3, 4, 5]);
});

test('a play: each line that can\'t be read says its number and what to write', () => {
  const { wrong } = readPlay('hold right\nexpect score\njump 3\nuntil x > 3\nwait 5 look 3\nexpect state > won\nwait 1\nseed 3\nhold right 10 hold left\nwait 3 look 1 2 look 3 4\n');
  assert.deepEqual(wrong.map((w) => w.line), [1, 2, 3, 4, 5, 6, 8, 9, 10]);
  for (const w of wrong) assert.ok(w.fix.length > 10, w.what);
});

test('a play: numbers, words and true or false are not compared with each other', () => {
  for (const line of ['expect state != 3', 'expect x = won', 'expect x != true']) assert.throws(() => run(`${line}\n`), (e) => e.name === 'GameError' && e.line === 1 && /Compare it with/.test(e.fix), line);
});

test('a play can expect sounds', () => {
  const { p } = run('hold right 3\nexpect sound.step = 3\nexpect sound.step < 3');
  assert.deepEqual(p.judged.map((j) => j.ok), [true, false]);
});
test('a play that is written down does the same again', () => {
  const inputs = [...Array(5).fill({ held: 1, look: [0.02, 0], point: [0, 0], wheel: 0 }), { held: 3, look: [0, 0], point: [0.5, 0], wheel: 1 }, { held: 0, look: [0, 0], point: [0, 0], wheel: 0 }];
  const text = writePlay(new Fake(), inputs, { seed: 7n, level: 1, title: 'test', last: ['expect state = won'] }), again = run(text);
  assert.match(text, /hold right 5 look 5\.729578 0\nhold right\+jump 1 point 0\.5 0 wheel 1\nwait 1 point 0 0\n/);
  assert.equal(readPlay(text).seed, 7n);
  assert.deepEqual(again.g.log.map((i) => [i.held, i.point, i.wheel]), inputs.map((i) => [i.held, i.point, i.wheel]));
  assert.equal(longest(readPlay(text)), 7);
});

test('numbers: the rules of the contract', () => {
  assert.deepEqual(readNumbers('state won\nship.x -1.25\nok true\nwhere cave\n'), [['state', 'won'], ['ship.x', -1.25], ['ok', true], ['where', 'cave']]);
  for (const bad of ['x 1\nstate won\n', 'state winning\n', 'state won\nx nan\n', 'state won\nx 1e-5\n', 'state won\nx 1.5E+3\n', 'state won\nx 0.12345\n', 'state won\nx 1\nx 2\n', 'state won\ntwo words here\n', '']) assert.throws(() => readNumbers(bad), (e) => e.name === 'GameError' && e.fix.length > 10, bad);
});

/** What the page makes of an orc_about with `more` in it. */
const about = (more) => Game.prototype.readAbout.call({ i: { text: () => JSON.stringify({ name: 'A', mouse: 'point', actions: [], ...more }) } });
test('the arrow: from edge to edge, or with even in halves of the height', () => {
  for (const [w, h] of [[1600, 900], [500, 500], [300, 900]]) {
    assert.deepEqual([[0, 0], [w, h], [w / 2, h / 2]].map(([x, y]) => pointed(x, y, w, h)), [[-1, 1], [1, -1], [0, 0]]);
    assert.deepEqual([[0, 0], [w, h], [w / 2, h / 2]].map(([x, y]) => pointed(x, y, w, h, true)), [[-w / h, 1], [w / h, -1], [0, 0]]);
  }
  assert.deepEqual([about({}).even, about({ even: true }).even, about({}).modifiers, about({ modifiers: true }).modifiers], [undefined, true, undefined, true]);
  for (const bad of [{ even: 'yes' }, { touch: 1 }, { modifiers: 'yes' }]) assert.throws(() => about(bad), /form of the contract/);
});

test('keyHints: warns on browser-owned modifiers and Ctrl+W tab-close hazard', () => {
  assert.deepEqual(keyHints({ actions: [{ name: 'sprint', keys: ['ShiftLeft'] }, { name: 'forward', keys: ['KeyW'] }] }), []);
  const plain = keyHints({ actions: [{ name: 'crouch', keys: ['ControlLeft'] }, { name: 'forward', keys: ['KeyW'] }, { name: 'look', keys: ['AltLeft'] }, { name: 'os', keys: ['MetaLeft'] }] });
  assert.equal(plain.length, 4, JSON.stringify(plain));
  assert.ok(plain.some((h) => h.where === 'action crouch' && /ControlLeft/.test(h.what) && /ShiftLeft/.test(h.fix)));
  assert.ok(plain.some((h) => h.where === 'action look' && /AltLeft/.test(h.what) && /KeyC/.test(h.fix)));
  assert.ok(plain.some((h) => h.where === 'action os' && /MetaLeft/.test(h.what)));
  assert.ok(plain.some((h) => /ControlLeft/.test(h.what) && /KeyW/.test(h.what) && /Ctrl\+W/.test(h.what)));
  const optIn = keyHints({ modifiers: true, actions: [{ name: 'crouch', keys: ['ControlLeft'] }, { name: 'left', keys: ['KeyA'] }, { name: 'alt', keys: ['AltLeft'] }] });
  assert.deepEqual(optIn, [], 'opt-in without tab-close or Meta bindings is clean');
  const optInRisk = keyHints({ modifiers: true, actions: [{ name: 'crouch', keys: ['ControlLeft'] }, { name: 'forward', keys: ['KeyW'] }, { name: 'os', keys: ['MetaRight'] }] });
  assert.equal(optInRisk.length, 2, JSON.stringify(optInRisk));
  assert.ok(optInRisk.some((h) => /MetaRight/.test(h.what)));
  assert.ok(optInRisk.some((h) => /Ctrl\+W/.test(h.what)));
});

test('a font: a .ttf in assets/, and nothing else', () => {
  assert.deepEqual([about({}).font, about({ font: 'a/own.ttf' }).font], [undefined, 'a/own.ttf']);
  for (const font of ['../own.ttf', '/own.ttf', 'a\\own.ttf', 'own.woff2', 'own', '', 3, null]) assert.throws(() => about({ font }), (e) => e.name === 'GameError' && /has to be a \.ttf/.test(e.fix), String(font));
});

test('actions: 24 pass, 25+ name action #25 and the limit, duplicates and bad names say which', () => {
  const mk = (names) => ({ text: () => JSON.stringify({ name: 'A', mouse: 'none', actions: names.map((name) => ({ name, keys: [] })) }) });
  const twentyFour = Array.from({ length: 24 }, (_, i) => `a${i}`);
  assert.equal(readAbout(mk(twentyFour)).actions.length, 24);
  assert.throws(() => readAbout(mk([...twentyFour, 'aux18'])), (e) => e.name === 'GameError'
    && /25 actions/.test(e.message) && /24/.test(e.message) && /#25/.test(e.message) && /"aux18"/.test(e.message)
    && !/more/.test(e.message) && /24/.test(e.fix));
  assert.throws(() => readAbout(mk([...twentyFour, 'aux18', 'aux19', 'aux20'])), (e) => e.name === 'GameError'
    && /27 actions/.test(e.message) && /24/.test(e.message) && /"aux18"/.test(e.message) && /2 more/.test(e.message));
  assert.throws(() => readAbout(mk(['jump', 'fire', 'jump'])), (e) => e.name === 'GameError'
    && /two actions are called "jump"/.test(e.message) && e.fix.length > 10);
  assert.throws(() => readAbout(mk(['Jump'])), (e) => e.name === 'GameError'
    && /"Jump"/.test(e.message) && /small letter/.test(e.fix));
});

test('words: boxes, texts, icons and images, and nothing else', () => {
  assert.deepEqual(readWords('box tr 3 4 20 5 1 ff0000aa\ntext c 0 -5 8 ffffffff a <b> c\nicon b -12 5 4.5 f6e3b4ff M10,10 L90 10 a5 5 0 0 1 -5 5 z\nimage tl 3 4 12 8 ui/banner.webp\nimage b -9.8 3.5 7.6 7.6 ui/skill.jpg 0.35\nimage c 0 0 8 6 icon_1-a.png 1\n'), [
    { corner: 'tr', x: 3, y: 4, w: 20, h: 5, round: 1, colour: '#ff0000aa' },
    { corner: 'c', x: 0, y: -5, size: 8, colour: '#ffffffff', says: 'a <b> c' },
    { corner: 'b', x: -12, y: 5, size: 4.5, colour: '#f6e3b4ff', path: 'M10,10 L90 10 a5 5 0 0 1 -5 5 z' },
    { corner: 'tl', x: 3, y: 4, w: 12, h: 8, file: 'ui/banner.webp', dim: 1 },
    { corner: 'b', x: -9.8, y: 3.5, w: 7.6, h: 7.6, file: 'ui/skill.jpg', dim: 0.35 },
    { corner: 'c', x: 0, y: 0, w: 8, h: 6, file: 'icon_1-a.png', dim: 1 },
  ]);
  for (const bad of [
    'text c 0 0 8 white hello',
    'icon tl 1 1 4 ffffffff M0 0 <script>',
    'icon tl 1 1 4 ffffffff M0 0 X10 10',
    'icon tl 1 1 4 ffffffff M0 0 1e5 0',
    'icon tl 1 1 4 ffffffff ',
    `icon tl 1 1 4 ffffffff ${'M0 0 '.repeat(301)}`,
    'image tl 1 1 8 8 ../secret.png',
    'image tl 1 1 8 8 /abs.webp',
    'image tl 1 1 8 8 ui//double.png',
    'image tl 1 1 8 8 UI/caps.webp',
    'image tl 1 1 8 8 ui/bad.svg',
    'image tl 1 1 8 8 ui/bad.gif',
    'image tl 1 1 8 8 ui/space name.png',
    'image tl 1 1 8 8 .webp',
    'image tl 1 1 8 8 ui/.webp',
    'image tl 1 1 8 8 ui/ok.webp 1.5',
    'image tl 1 1 8 8 ui/ok.webp -0.1',
    'image tl 1.2.3 1 8 8 ui/ok.webp',
    'image tl 1 1 8 ui/missing_height.webp',
  ]) assert.throws(() => readWords(bad), /can't be read/, bad);
});

test('a film: the parts of the file are as long as they say', () => {
  const b = webm([{ at: 0, key: true, data: Buffer.from('abc') }, { at: 33, key: false, data: Buffer.from('d') }, { at: 4000, key: true, data: Buffer.from('e') }], { width: 64, height: 48, long: 4033 });
  const read = (at, end) => { const out = []; while (at < end) { let n = 1; while (!(b[at] & (0x80 >> (n - 1)))) n += 1; const id = b.toString('hex', at, at + n), size = Number(b.readBigUInt64BE(at + n) & 0xffffffffffffffn); out.push([id, at + n + 8, size]); at += n + 8 + size; } assert.equal(at, end); return out; };
  const top = read(0, b.length);
  assert.deepEqual(top.map((t) => t[0]), ['1a45dfa3', '18538067']);
  assert.doesNotThrow(() => webm([{ at: 0, key: true, data: Buffer.from('a') }, { at: 90000, key: false, data: Buffer.from('b') }], { width: 64, height: 48, long: 90033 }), 'a long time without a key picture');
  assert.deepEqual(read(top[1][1], top[1][1] + top[1][2]).map((t) => t[0]), ['1549a966', '1654ae6b', '1f43b675', '1f43b675']);
});

test('a film with sound: two tracks (V_VP8 + A_OPUS with OpusHead) and interleaved SimpleBlocks', () => {
  const b = webm(
    [{ at: 0, key: true, data: Buffer.from('v0') }, { at: 33, key: false, data: Buffer.from('v1') }, { at: 67, key: false, data: Buffer.from('v2') }],
    { width: 64, height: 48, long: 100, audio: { packets: [{ at: 0, data: Buffer.from('a0') }, { at: 20, data: Buffer.from('a1') }, { at: 40, data: Buffer.from('a2') }, { at: 60, data: Buffer.from('a3') }], rate: 48000, channels: 2 } },
  );
  const read = (at, end) => { const out = []; while (at < end) { let n = 1; while (!(b[at] & (0x80 >> (n - 1)))) n += 1; const id = b.toString('hex', at, at + n), size = Number(b.readBigUInt64BE(at + n) & 0xffffffffffffffn); out.push([id, at + n + 8, size]); at += n + 8 + size; } assert.equal(at, end); return out; };
  const top = read(0, b.length), seg = read(top[1][1], top[1][1] + top[1][2]);
  const tracks = read(seg[1][1], seg[1][1] + seg[1][2]);
  assert.deepEqual(tracks.map((t) => t[0]), ['ae', 'ae'], 'two tracks');
  const audioTrack = read(tracks[1][1], tracks[1][1] + tracks[1][2]);
  const byId = Object.fromEntries(audioTrack.map(([id, at, sz]) => [id, b.subarray(at, at + sz)]));
  assert.equal(byId['86'].toString(), 'A_OPUS');
  assert.equal(byId['63a2'].length, 19);
  assert.deepEqual(byId['63a2'], opusHead(2, 48000, 312));
  const cluster = read(seg[2][1], seg[2][1] + seg[2][2]);
  const blocks = cluster.filter(([id]) => id === 'a3').map(([, at, sz]) => ({ track: b[at] & 0x7f, dt: b.readInt16BE(at + 1), data: b.subarray(at + 4, at + sz).toString() }));
  assert.deepEqual(blocks, [
    { track: 1, dt: 0, data: 'v0' },
    { track: 2, dt: 0, data: 'a0' },
    { track: 2, dt: 20, data: 'a1' },
    { track: 1, dt: 33, data: 'v1' },
    { track: 2, dt: 40, data: 'a2' },
    { track: 2, dt: 60, data: 'a3' },
    { track: 1, dt: 67, data: 'v2' },
  ]);
});

test('SoundLog and clipSoundEvents: deduplicates plays, tracks loop phase, drops pre-begin one-shots', () => {
  const log = new SoundLog([{ name: 'click', loops: false, vary: 0 }, { name: 'hum', loops: true, vary: 0 }], 60);
  // Step 30 (0.5s): duplicate clicks (louder wins) and loop starts.
  log.record('play click 0.3 1\nplay click 0.9 1\nhold hum 0.6 1\n', 30);
  // Steps 31..180: loop stays held; pitch changes at step 60.
  for (let s = 31; s <= 180; s++) log.record(s < 60 ? 'hold hum 0.6 1\n' : 'hold hum 0.6 1.5\n', s);
  // Step 181: loop released.
  log.record('', 181);
  // Clip starting at 1.5s (step 90) for 2s: pre-begin click is excluded, loop enters mid-loop with exact elapsed phase.
  const clipped = clipSoundEvents(log.events, { begin: 90, duration: 2, stepRate: 60 });
  assert.equal(clipped.plays.length, 0, 'click at 0.5s excluded from clip starting at 1.5s');
  assert.equal(clipped.holds.length, 1);
  assert.equal(clipped.holds[0].enteredMidLoop, true);
  assert.equal(clipped.holds[0].clipStart, 0);
  // 0.5s at pitch 1.0 + 0.5s at pitch 1.5 = 1.25s elapsed loop phase
  assert.ok(Math.abs(clipped.holds[0].elapsed - 1.25) < 1e-9, String(clipped.holds[0].elapsed));
  assert.ok(Math.abs(clipped.holds[0].clipStop - (181 - 90) / 60) < 1e-9, String(clipped.holds[0].clipStop));
});

test('fromBlood names commands that work in a game', () => {
  const said = (help) => fromBlood(process.cwd(), { code: 1, err: '', out: JSON.stringify({ ok: false, diagnostics: [`[types] rejected odd_one: no such method at game/game.blood:3:1\n  help: ${help}`] }) })[0].fix;
  assert.match(said('find it with `blood map --sig`'), /`orc blood map --sig 'kit\.\*'`/);
  assert.match(said('see `blood guide traps`'), /`orc blood guide traps`/);
  assert.match(said('run `orc blood show Vec3`'), /run `orc blood show Vec3`/);
});

test('fromBlood attaches a split-chain hint for resolve-depth errors', () => {
  const out = JSON.stringify({
    ok: false,
    diagnostics: [
      '[resolve] rejected syntax_error: nesting exceeds maximum resolve depth at game/game.blood:12:9\n  12 | kit.about("Big")',
    ],
  });
  const [p] = fromBlood(process.cwd(), { code: 1, out, err: '' });
  assert.equal(p.where, 'game/game.blood:12');
  assert.match(p.what, /nesting exceeds maximum resolve depth/);
  assert.match(p.fix, /let a = kit\.about/);
  assert.match(p.fix, /a = a\.model/);
  assert.match(p.fix, /\.Model\(n\)/);
  assert.doesNotMatch(p.fix, /Fix the form at the caret/);
});

test('summarizeOneFile tags usage, sorts descending, groups extensions, and reconciles bytes', () => {
  const html = 'x'.repeat(1000);
  const entries = [
    { file: 'assets/small.wav', inputBytes: 80, compression: 'none', compressedBytes: 80, embeddedBytes: 108 },
    { file: 'assets/unused.glb', inputBytes: 900, compression: 'gzip', compressedBytes: 300, embeddedBytes: 400 },
    { file: 'game.wasm', inputBytes: 500, compression: 'gzip', compressedBytes: 150, embeddedBytes: 200 },
    { file: 'assets/late.glb', inputBytes: 400, compression: 'gzip', compressedBytes: 90, embeddedBytes: 120 },
  ];
  const { assets, summary } = summarizeOneFile({ html, entries, overheadBytes: 172 }, new Set(['game.wasm', 'assets/small.wav']), new Set(['assets/small.wav', 'assets/late.glb']));
  assert.deepEqual(assets.map((a) => [a.file, a.requested]), [
    ['assets/unused.glb', 'unknown'],
    ['game.wasm', 'startup'],
    ['assets/late.glb', 'replay'],
    ['assets/small.wav', 'both'],
  ]);
  assert.equal(summary.payloadBytes, 828);
  assert.equal(summary.overheadBytes, 172);
  assert.equal(summary.payloadBytes + summary.overheadBytes, summary.totalBytes);
  assert.equal(summary.unknownCount, 1);
  assert.equal(summary.unknownEmbeddedBytes, 400);
  assert.deepEqual(summary.byExtension['.glb'], { count: 2, inputBytes: 1300, compressedBytes: 390, embeddedBytes: 520 });
});

test('oneFileWithReport counts raw inputBytes and gzip compression for pre-packed .glb/.wasm files', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'orc-onefile-'));
  try {
    fs.mkdirSync(path.join(dir, 'assets'), { recursive: true });
    fs.writeFileSync(path.join(dir, 'index.html'), '<!doctype html><link rel="license" href="licences.html"><style>@font-face{src:url(letters.ttf)}</style><script type="module" src="main.js"></script>');
    fs.writeFileSync(path.join(dir, 'licences.html'), '<!doctype html><h1>Licences</h1><a href="./">Back</a></html>');
    fs.writeFileSync(path.join(dir, 'letters.ttf'), Buffer.from('font'));
    fs.writeFileSync(path.join(dir, 'main.js'), 'console.log(1);');
    fs.writeFileSync(path.join(dir, 'worker.js'), '');
    fs.writeFileSync(path.join(dir, 'sound-worker.js'), '');
    const rawGlb = Buffer.concat([Buffer.from('glTF'), Buffer.alloc(4000, 0x41)]);
    const gzGlb = zlib.gzipSync(rawGlb, { level: 9 });
    const rawWasm = Buffer.concat([Buffer.from('\0asm'), Buffer.alloc(2000, 0x42)]);
    const gzWasm = zlib.gzipSync(rawWasm, { level: 9 });
    fs.writeFileSync(path.join(dir, 'game.wasm'), gzWasm);
    fs.writeFileSync(path.join(dir, 'assets/prepacked.glb'), gzGlb);
    const { html, entries, overheadBytes } = oneFileWithReport(dir);
    const glb = entries.find((e) => e.file === 'assets/prepacked.glb');
    const wasm = entries.find((e) => e.file === 'game.wasm');
    assert.deepEqual([glb.inputBytes, glb.compression, glb.compressedBytes], [rawGlb.length, 'gzip', gzGlb.length]);
    assert.deepEqual([wasm.inputBytes, wasm.compression, wasm.compressedBytes], [rawWasm.length, 'gzip', gzWasm.length]);
    assert.match(html, /data-file="assets\/prepacked\.glb" data-packed>/);
    const embedded = /data-file="assets\/prepacked\.glb" data-packed>([^<]+)</.exec(html)[1];
    assert.ok(zlib.gunzipSync(Buffer.from(embedded, 'base64')).equals(rawGlb));
    assert.equal(entries.reduce((n, e) => n + e.embeddedBytes, 0) + overheadBytes, Buffer.byteLength(html));
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

import { bindings, sample } from '../web/controls.js';

test('a standard pad has a dead zone and a turn limit per step', () => {
  const pad = (axes) => sample({ axes, buttons: [{ pressed: true }, { value: 0.1 }] });
  assert.deepEqual(sample().look, [0, 0]);
  assert.deepEqual(sample({ buttons: [null] }), sample({}));
  for (const pads of ['abc', [0, 1, 2]]) assert.equal(bindings([{ name: 'length' }], JSON.stringify({ pads })).pads.size, 0);
  assert.deepEqual(pad([0, 0, 0.19, 0]).look, [0, 0]);
  const diagonal = pad([-0.5, 0.9, 1, -1]);
  assert.deepEqual([...diagonal.held], [0, 13, 14]);
  assert.ok(Math.abs(Math.hypot(...diagonal.look) - 0.05) < 1e-8 && diagonal.look[1] > 0);
});

test('settings from the store cannot bind shortcuts or name actions the game lacks', () => {
  const actions = [{ name: 'go' }], defaults = bindings(actions);
  for (const text of ['none', 'null', '[]', ' '.repeat(16384) + '{"scale":1.5}', '{"scale":2,"contrast":1,"pads":{"go":8}}'])
    assert.deepEqual(bindings(actions, text), defaults);
  for (const go of ['MetaLeft', 'F5', 'Escape', 'ControlLeft', 'Tab', 'F12', 6, ''])
    assert.deepEqual(bindings(actions, JSON.stringify({ keys: { go } })), defaults);
  const own = bindings(actions, '{"keys":{"go":"KeyI","other":"KeyJ"},"pads":{"go":0},"scale":1.25,"contrast":true}');
  assert.deepEqual([...own.keys], [['go', 'KeyI']]);
  assert.deepEqual([...own.pads], [['go', 0]]);
  assert.ok(own.contrast && own.scale === 1.25 && own.reduce === null);
  assert.deepEqual(['true', 'false', '1', '"true"'].map((v) => bindings(actions, `{"reduce":${v}}`).reduce), [true, false, null, null]);
});

test('dark letters are known from pale ones', () => {
  assert.deepEqual(['#0B0E13FF', '#38424CFF', '#FFFFFFFF', '#00D7B9FF', '#FF4A3AFF'].map(isInk), [true, true, false, false, false]);
});
