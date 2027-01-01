// The recorder behind `telemetry`, and the thumbs behind `drive`: without a browser.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import path from 'node:path';
import { test } from 'node:test';
import { launch } from '../lib/browser.mjs';
import { Drive, layout, letters, pressed } from '../web/drive.js';
import { Player, readPlay } from '../web/play.js';
import { Recorder, below, readRecording } from '../web/telemetry.js';
import { game } from './kit.mjs';
import { APART, interrupt } from './windows.mjs';

const ORC = path.join(import.meta.dirname, '../orc.mjs');

const ABOUT = { name: 'Test Car', actions: [{ name: 'boost', keys: ['Space'] }, { name: 'restart', keys: ['KeyR'] }] };
/** Counts in a way in which each step and its order matter. */
class Sum {
  constructor() { this.about = ABOUT; this.steps = 0; this.sum = 0; }
  held(names) { return names.reduce((b, n) => b | (n ? 1 << ABOUT.actions.findIndex((a) => a.name === n) : 0), 0); }
  told() { return { sum: this.sum }; }
  step(i) { this.steps += 1; this.sum = Math.fround(this.sum * 0.99 + i.held + Math.fround(i.point[0]) * 3 + Math.fround(i.point[1]) * 7 + i.wheel); }
}
const wild = (n) => { let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; const out = []; let i = { held: 0, look: [0, 0], point: [0, 0], wheel: 0 }; for (let k = 0; k < n; k++) { if (r() < 0.2) i = { held: Math.floor(r() * 4), look: [0, 0], point: r() < 0.3 ? [0, 0] : [r() * 2 - 1, r() * 2 - 1], wheel: r() < 0.1 ? 1 : 0 }; out.push(i); } return out; };

test('a recording holds a play that does the same again, to the bit', () => {
  const r = new Recorder(), g = new Sum();
  for (const i of wild(3000)) g.step(r.input(i));
  r.mark();
  const rec = readRecording(r.file(g, { seed: 9n, level: 1, scene: 'spin' }));
  assert.equal(rec.exact, true);
  const play = readPlay(rec.play);
  assert.deepEqual(play.wrong, []);
  assert.equal(play.seed, 9n);
  assert.equal(play.scene, 'spin');
  const again = new Sum(), p = new Player(again, play);
  while (p.next());
  assert.equal(again.steps, 3000);
  assert.equal(again.sum, g.sum);
  assert.match(rec.play, /# mark 1 at step 3000/);
});
test('it stays bounded, keeps the slowest picture, and says when the play is cut', () => {
  const r = new Recorder([{ name: 'v' }], { kept: 100, longest: 50 });
  for (let k = 1; k <= 1000; k++) {
    r.input({ held: 0, look: [0, 0], point: [0, 0], wheel: 0 });
    r.frame({ between: k === 5 ? 90 : 16.7, work: 3, stepMs: 1, drawMs: 1, high: k < 500 ? 864 : 680 });
    if (r.due) r.numbers({ v: k });
  }
  assert.equal(r.frames.length, 100);
  assert.ok(r.told.length <= 17);
  assert.deepEqual(r.slowest, { step: 5, between: 90 });
  assert.deepEqual(r.sharpened, [{ step: 500, from: 864, to: 680 }]);
  const rec = readRecording(r.file(new Sum(), { seed: 1n, level: 1 }));
  assert.equal(rec.exact, false);
  assert.match(rec.cut, /after step 50/);
  assert.equal(rec.frames.at(-1)[rec.fields.indexOf('card')], null, 'an unknown time is not a 0');
});
test('a recording of a game that began from a save says that a play of it ends elsewhere', () => {
  const game = { about: { name: 'Game', actions: [] } }, of = (saved) => JSON.parse(new Recorder([], { saved }).file(game, { seed: 1n, level: 1 }));
  assert.deepEqual([of(true).exact, of(true).saved], [false, true]);
  assert.deepEqual([of(false).exact, of(false).saved], [true, undefined]);
});
test('pauses are not pictures, and other files are no recordings', () => {
  const r = new Recorder();
  r.frame({ between: 5000, work: 0, stepMs: 0, drawMs: 0, valid: false });
  assert.equal(r.summary().pictures, 0);
  assert.equal(r.summary().fps, 0);
  assert.equal(below([], 0.5), null);
  assert.throws(() => readRecording('x'), /no recording/);
  assert.throws(() => readRecording('{"orc":"recording","version":9}'), /version 9/);
});

/** As much of a page as the thumbs need. */
function page() {
  const on = new Map(), canvasOn = new Map(), el = () => ({ style: {}, append() {}, remove() {}, setAttribute() {}, after() {} });
  const add = (map) => (type, f) => map.set(type, [...map.get(type) ?? [], f]);
  const canvas = { addEventListener: add(canvasOn) };
  const page = { document: { createElement: el, querySelector: el, documentElement: { style: {} } }, matchMedia: (q) => ({ matches: q.includes('coarse') }), addEventListener: add(on) };
  const d = new Drive({ drive: [1] }, { open: false, actions: ABOUT.actions }, canvas, new AbortController().signal, () => ({ left: 0, top: 0, width: 800, height: 360 }), page);
  const tell = (map, type, e) => { for (const f of map.get(type) ?? []) f({ pointerType: 'touch', isPrimary: false, preventDefault() {}, stopImmediatePropagation() {}, ...e }); };
  return { d, down: (id, x, y, first = false) => tell(canvasOn, 'pointerdown', { pointerId: id, clientX: x, clientY: y, isPrimary: first }), move: (id, x, y) => tell(on, 'pointermove', { pointerId: id, clientX: x, clientY: y }), tell: (type, e) => tell(on, type, e) };
}
test('two thumbs steer and press at once, and letting go is 0', () => {
  const p = page(), { gas, brake, reach } = p.d.at;
  p.down(1, 200, 250, true);
  p.move(1, 200 + reach / 2, 250);
  p.down(2, gas.x + 5, gas.y + 1);
  assert.deepEqual(p.d.point(), [0.5, 1]);
  p.move(2, gas.x + 5, gas.y + gas.h);
  assert.equal(p.d.point()[1], 0.25);
  p.move(2, brake.x + 5, brake.y + 1);
  assert.deepEqual(p.d.point(), [0.5, -1]);
  p.tell('pointerup', { pointerId: 2 });
  assert.deepEqual(p.d.point(), [0.5, 0]);
  p.tell('pointercancel', { pointerId: 1 });
  assert.deepEqual(p.d.point(), [0, 0]);
});
test('a finger that was down when the page went away does nothing until it comes again', () => {
  const p = page(), { gas } = p.d.at;
  p.down(2, gas.x + 5, gas.y + 1, true);
  p.d.none();
  assert.deepEqual(p.d.point(), [0, 0]);
  p.move(2, gas.x + 6, gas.y + 2);
  assert.deepEqual(p.d.point(), [0, 0]);
});
test('a short tap on a small key is held for one step', () => {
  const p = page(), [k] = p.d.at.keys;
  p.down(3, k.x, k.y, true);
  p.tell('pointerup', { pointerId: 3 });
  assert.equal(p.d.held(), 2);
  p.d.stepped();
  assert.equal(p.d.held(), 0);
});
test('pedals and keys lie on every phone, apart from each other', () => {
  for (const [width, height] of [[568, 320], [740, 340], [932, 430], [390, 844]]) {
    const a = layout(5, { left: 0, top: 0, width, height });
    assert.ok(a.brake.x > a.middle - 1 || width < 400, `${width}`);
    assert.ok(a.brake.x + a.brake.w < a.gas.x);
    assert.ok(a.gas.y > a.keys[0].y + a.keys[0].r, `${width}x${height}`);
  }
  assert.equal(pressed({ y: 0, h: 100 }, 100), 0.25);
  assert.equal(pressed({ y: 0, h: 100 }, 0), 1);
});

test('a long name fits on a small key', () => {
  assert.equal(letters('view', 28), 10);
  assert.ok(letters('autopilot', 28) < 8);
  assert.ok(letters('autopilot', 28) * 0.7 * 9 < 56);
});
test('six keys lie above the pedals, none on another or under the button in the middle, also on a small phone', () => {
  for (const [width, height] of [[568, 320], [667, 375], [844, 390], [932, 430]]) {
    const a = layout(6, { left: 0, top: 0, width, height });
    a.keys.forEach((k, i) => {
      assert.ok(k.x - k.r >= width / 2 + 46 && k.y + k.r < a.gas.y, `${width} ${i}`);
      for (const o of a.keys.slice(0, i)) assert.ok(Math.hypot(o.x - k.x, o.y - k.y) >= 2 * k.r, `${width} ${i}`);
    });
  }
});

test('on a page: the panel opens and reads, the Controls button lies on no pedal, and a recording holds its marks', async () => {
  const g = game(({ swap }) => swap('game/game.blood', '"mouse": "none",', '"mouse": "none", "drive": [0], "telemetry": [{"name": "x", "page": "Square", "title": "Where it is", "unit": "m", "most": 3, "digits": 1, "source": "estimate"}],'));
  const browser = await launch(), c = spawn(process.execPath, [ORC, 'open', '--json'], { cwd: g.at, ...APART, stdio: ['ignore', 'pipe', 'pipe'], env: { ...process.env, ORC_NO_BROWSER: '1' } });
  const over = new Promise((done) => { c.on('close', done); });
  try {
    let out = '';
    const url = await new Promise((done, fail) => { c.stdout.on('data', (d) => { out += d; try { done(JSON.parse(out).url); } catch { /* not all of it yet */ } }); over.then(() => fail(Error(`orc open ended early: ${out}`))); });
    const page = await browser.newPage({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true });
    await page.goto(url);
    await page.waitForFunction(() => !document.querySelector('#loading') && typeof window.orcRecording === 'function', null, { timeout: 20000 });
    const box = (q) => page.locator(q).boundingBox();
    assert.equal(await page.locator('#drive').isVisible(), true);
    const keys = await box('#controls'), pedal = (await page.locator('#drive > div').first().boundingBox());
    assert.ok(keys.x + keys.width < pedal.x || keys.y + keys.height < pedal.y || keys.x > pedal.x + pedal.width, 'the Controls button lies on a pedal');
    assert.equal(await page.locator('#orc-telemetry').isVisible(), false);
    await page.locator('#orc-telemetry-open').tap();
    await page.waitForFunction(() => /Sharpness/.test(document.querySelector('#orc-telemetry').innerText));
    await page.locator('#orc-telemetry button', { hasText: 'Square' }).tap();
    await page.waitForFunction(() => /Where it is/.test(document.querySelector('#orc-telemetry').innerText) && /estimate/i.test(document.querySelector('#orc-telemetry').innerText));
    await page.locator('#orc-telemetry button', { hasText: 'Mark' }).tap();
    const sharp = await page.evaluate(() => window.orcStats().sharp);
    assert.ok(sharp === null || sharp.high > 0);
    const text = await page.evaluate(() => window.orcRecording()), r = readRecording(typeof text === 'string' ? text : JSON.stringify(text));
    assert.ok(r.steps > 0 && r.marks.length === 1 && r.frames.length > 0);
  } finally { await browser.close(); interrupt(c); await over; }
});
