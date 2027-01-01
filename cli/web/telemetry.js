// What a game asks for with `telemetry` (CONTRACT.md, "Telemetry"): how the engine does while somebody plays, and the game's own gauges.
// All of it is only read. The recording holds what was pressed, too, so that `orc play` can do the same again.
import { writePlay } from './play.js';

const KEPT = 60 * 300;            // pictures: five minutes at 60 a second
const LONGEST = 60 * 60 * 120;    // steps: a play is at most this long, two hours
const RUNS = 200000;              // changes of what is held; more would fill the memory
const EVERY = 6;                  // steps between two looks at the game's numbers
const MARKS = 200;
export const FIELDS = ['step', 'between', 'work', 'game', 'draw', 'card', 'high', 'triangles', 'draws', 'memory'];
const r3 = (x) => Math.round(x * 1000) / 1000;

/** The value that a part of them stays below. */
export function below(values, part) {
  if (!values.length) return null;
  const v = [...values].sort((a, b) => a - b);
  return v[Math.min(v.length - 1, Math.floor(v.length * part))];
}

export class Recorder {
  constructor(gauges = [], { kept = KEPT, longest = LONGEST, saved = false } = {}) {
    Object.assign(this, { gauges, kept, longest, frames: [], runs: [], marks: [], told: [], steps: 0, slowest: null, sharpened: [], full: null, saved, exact: !saved });      // a play begins without a save, and what lay in it is missing there
  }
  /** What a step gets. The numbers are rounded here, before the game hears of them, so that a play can say them. */
  input(i) {
    const now = { held: i.held, look: [...i.look], point: i.point.map((x) => Math.round(x * 10000) / 10000), wheel: i.wheel };
    this.steps += 1;
    if (now.look[0] || now.look[1]) this.exact = false;      // a play says turns in degrees, and they come back rounded
    if (this.full) return now;
    const last = this.runs.at(-1);
    if (last && !now.wheel && !last.wheel && last.held === now.held && ['look', 'point'].every((k) => last[k][0] === now[k][0] && last[k][1] === now[k][1])) last.n += 1;
    else this.runs.push({ ...now, n: 1 });
    if (this.steps >= this.longest || this.runs.length >= RUNS) { this.full = `it is longer than a play can be: what was pressed after step ${this.steps} is not in it`; }
    return now;
  }
  /** One picture. `card` is null when nobody knows how long the graphics card took. */
  frame({ between, work, stepMs, drawMs, card = null, high = null, triangles = 0, draws = 0, memory = 0, valid = true }) {
    if (!valid) return;
    const last = this.frames.at(-1), f = [this.steps, r3(between), r3(work), r3(stepMs), r3(drawMs), card === null ? null : r3(card), high, triangles, draws, memory];
    if (last && high !== null && last[6] !== null && last[6] !== high && this.sharpened.length < 1000) this.sharpened.push({ step: this.steps, from: last[6], to: high });
    this.frames.push(f);
    if (this.frames.length > this.kept) this.frames.shift();
    if (!this.slowest || between > this.slowest.between) this.slowest = { step: this.steps, between: r3(between) };
  }
  /** Whether it is time to look at the game's numbers. */
  get due() { return this.gauges.length > 0 && this.steps % EVERY === 0 && this.told.at(-1)?.[0] !== this.steps; }
  numbers(all) {
    this.told.push([this.steps, ...this.gauges.map((g) => (typeof all[g.name] === 'number' ? all[g.name] : null))]);
    if (this.told.length > this.kept / EVERY) this.told.shift();
  }
  mark() { if (this.marks.length < MARKS) this.marks.push({ step: this.steps }); return this.marks.length; }
  /** The last `n` values of a field of the pictures. */
  series(field, n = 300) { const k = FIELDS.indexOf(field); return this.frames.slice(-n).map((f) => f[k]); }
  gauge(name, n = 300) { const k = this.gauges.findIndex((g) => g.name === name) + 1; return this.told.slice(-n).map((t) => t[k]); }
  summary(n = Infinity) {
    const part = this.frames.slice(-Math.min(n, this.frames.length)), col = (k) => part.map((f) => f[k]).filter((x) => x !== null);
    const between = col(1), sum = between.reduce((a, b) => a + b, 0);
    return {
      pictures: part.length, fps: sum ? Math.round(10000 * part.length / sum) / 10 : 0,
      slowest: between.length ? Math.max(...between) : 0, late: between.filter((x) => x > 25).length,
      between95: below(between, 0.95), game95: below(col(3), 0.95), draw95: below(col(4), 0.95), card95: below(col(5), 0.95), high: part.at(-1)?.[6] ?? null,
    };
  }
  /** The whole recording as text. `card` says which graphics card, `size` how large the picture was. */
  file(game, { seed, level, scene = null, card = '', size = null, ua = '' }) {
    const last = this.marks.map((m, i) => `# mark ${i + 1} at step ${m.step}`), title = `recorded in ${game.about.name}`;
    const play = this.runs.length ? writePlay(game, this.runs, { seed, level, scene, title, last }) : null;
    return JSON.stringify({
      orc: 'recording', version: 1, game: game.about.name, seed: String(seed), level, scene, card, size, ua, steps: this.steps,
      exact: this.exact && !this.full, ...(this.saved && { saved: true }), ...(this.full && { cut: this.full }), summary: this.summary(), slowest: this.slowest, sharpened: this.sharpened, marks: this.marks,
      fields: FIELDS, frames: this.frames, gauges: this.gauges.map((g) => g.name), told: this.told, play,
    });
  }
}

/** Reads what `file` wrote, and says what is wrong with anything else. */
export function readRecording(text) {
  let r;
  try { r = JSON.parse(text); } catch (e) { throw new Error(`this is no recording: ${e.message}`); }
  if (r?.orc !== 'recording') throw new Error('this is no recording of a game');
  if (r.version !== 1) throw new Error(`this recording has version ${r.version}, and this orc reads version 1`);
  return r;
}

const SOURCES = { rule: 'rule', public: 'public', estimate: 'estimate' };
const ENGINE = [
  { title: 'Picture', field: 'between', unit: 'ms', line: 1000 / 60, least: 34 },
  { title: 'Graphics card', field: 'card', unit: 'ms', line: 1000 / 60, least: 17, none: 'this browser doesn’t tell' },
  { title: 'Game steps', field: 'game', unit: 'ms', least: 4 },
  { title: 'Preparing the picture', field: 'draw', unit: 'ms', least: 4 },
  { title: 'Sharpness, lines', field: 'high', unit: '', least: 1100, digits: 0 },
];

/** The panel. `on`: { mark(), save(), scenes, scene, start(name) }. It draws four times a second, and nothing while it is shut. */
export class Panel {
  constructor(doc, recorder, on, signal) {
    Object.assign(this, { doc, recorder, on, open: false, page: 0, at: -Infinity });
    const make = (tag, text = '', css = '') => { const e = doc.createElement(tag); e.textContent = text; e.style.cssText = css; return e; };
    this.make = make;
    const button = 'font:600 13px/1 system-ui,sans-serif;color:#fff;background:#262b36;border:1px solid #ffffff2b;border-radius:6px;padding:0 12px;min-height:36px;cursor:pointer;touch-action:manipulation;';
    this.opener = make('button', 'Telemetry', `${button}position:fixed;z-index:9;left:50%;transform:translateX(-50%);top:calc(8px + env(safe-area-inset-top,0px));opacity:.8`);
    this.opener.id = 'orc-telemetry-open';
    this.root = make('section', '', 'position:fixed;z-index:9;left:calc(8px + env(safe-area-inset-left,0px));top:calc(8px + env(safe-area-inset-top,0px));width:min(340px,46vw);max-height:calc(100% - 16px);overflow:auto;box-sizing:border-box;padding:10px;border-radius:8px;background:#07080ce6;color:#e4e8ef;font:13px/1.35 system-ui,sans-serif;font-variant-numeric:tabular-nums');
    this.root.id = 'orc-telemetry';
    this.root.setAttribute('aria-label', 'Telemetry');
    this.root.hidden = true;
    const pages = ['Engine', ...new Set(recorder.gauges.map((g) => g.page))];
    const row = make('div', '', 'display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px');
    this.tabs = pages.map((name, i) => { const b = make('button', name, button); b.onclick = () => { this.page = i; this.lay(); }; return b; });
    const act = (name, then) => { const b = make('button', name, button); b.onclick = then; return b; };
    this.said = make('p', '', 'margin:6px 0 0;min-height:1.35em;color:#b9c2d0');
    this.said.setAttribute('role', 'status');
    row.append(...this.tabs, act('Close', () => this.show(false)));
    const does = make('div', '', 'display:flex;flex-wrap:wrap;gap:6px;margin-top:8px');
    does.append(act('Mark', () => this.mark()), act('Save recording', async () => { this.said.textContent = 'Saving…'; this.said.textContent = await on.save(); }));
    if (on.scenes.length) {
      const pick = make('select', '', `${button}max-width:100%`);
      pick.setAttribute('aria-label', 'Start in');
      for (const [value, text] of [['', on.scene ? 'Back to the normal start' : 'Start in…'], ...on.scenes.map((s) => [s, s])]) { const o = make('option', text); o.value = value; pick.append(o); }
      pick.value = on.scene ?? '';
      pick.onchange = () => on.start(pick.value || null);
      does.append(pick);
    }
    this.body = make('div');
    this.root.append(row, this.body, does, this.said);
    for (const e of ['pointerdown', 'pointerup', 'wheel', 'touchstart']) for (const el of [this.root, this.opener]) el.addEventListener(e, (x) => x.stopPropagation(), { passive: true });
    this.root.addEventListener('keydown', (e) => { if (!['F2', 'F8'].includes(e.code)) e.stopPropagation(); });
    this.opener.onclick = () => this.show(true);
    doc.defaultView.addEventListener('keydown', (e) => {
      if (e.repeat || (e.code !== 'F2' && e.code !== 'F8')) return;
      e.preventDefault();
      if (e.code === 'F2') this.show(!this.open); else this.mark();
    }, { signal });
    signal.addEventListener('abort', () => { this.root.remove(); this.opener.remove(); }, { once: true });
    doc.body.append(this.opener, this.root);
    this.lay();
  }
  mark() { const n = this.on.mark(); this.said.textContent = `Mark ${n} set.`; if (!this.open) this.opener.textContent = `Telemetry · mark ${n}`; }
  show(yes) {
    this.open = yes;
    this.root.hidden = !yes;
    this.opener.hidden = yes;
    this.at = -Infinity;
    // the keys go back to the game
    if (!yes) this.doc.querySelector('canvas')?.focus();
  }
  lay() {
    const pages = ['Engine', ...new Set(this.recorder.gauges.map((g) => g.page))], page = pages[this.page];
    this.tabs.forEach((b, i) => { b.setAttribute('aria-pressed', i === this.page); b.style.background = i === this.page ? '#4b5a78' : '#262b36'; });
    const list = this.page === 0 ? ENGINE : this.recorder.gauges.filter((g) => g.page === page).map((g) => ({ title: g.title, gauge: g.name, unit: g.unit, source: g.source, least: g.most || 1, digits: g.digits ?? 0 }));
    this.head = this.make('div', '', 'white-space:pre-line;margin-bottom:6px');
    this.rows = list.map((what) => {
      const row = this.make('div', '', 'margin-top:6px'), top = this.make('div', '', 'display:flex;gap:6px;justify-content:space-between'), name = this.make('span', what.title), value = this.make('strong');
      if (what.source) name.append(' ', this.make('small', SOURCES[what.source] ?? what.source, `padding:0 5px;border-radius:4px;color:#fff;background:${{ rule: '#2f6f4f', public: '#2d5f8f' }[what.source] ?? '#7a5a1e'}`));
      const canvas = this.make('canvas', '', 'display:block;width:100%;height:28px;background:#ffffff0d;border-radius:3px');
      canvas.width = 300; canvas.height = 28;
      top.append(name, value);
      row.append(top, canvas);
      return { what, value, canvas, row };
    });
    this.body.replaceChildren(this.head, ...this.rows.map((r) => r.row));
    this.at = -Infinity;
  }
  /** Once a picture. */
  paint(now) {
    if (!this.open || now - this.at < 250) return;
    this.at = now;
    const s = this.recorder.summary(300), last = this.recorder.frames.at(-1);
    this.head.textContent = this.page === 0 && last ? `${s.fps.toFixed(1)} pictures a second, slowest ${s.slowest.toFixed(1)} ms, ${s.late} late\n${last[7].toLocaleString('en')} triangles, ${last[8]} draws, ${(last[9] / 1e6).toFixed(0)} MB` : '';
    for (const { what, value, canvas } of this.rows) {
      const v = what.field ? this.recorder.series(what.field) : this.recorder.gauge(what.gauge), known = v.filter((x) => x !== null), c = canvas.getContext('2d');
      const digits = what.digits ?? 1;
      value.textContent = known.length ? `${known.at(-1).toFixed(digits)}${what.unit ? ` ${what.unit}` : ''}` : what.none ?? '–';
      const low = Math.min(0, ...known), high = Math.max(what.least, ...known), y = (x) => 27 - (x - low) / (high - low || 1) * 26;
      c.clearRect(0, 0, 300, 28);
      if (what.line || low < 0) { c.fillStyle = '#ffffff40'; c.fillRect(0, y(low < 0 ? 0 : what.line), 300, 1); }
      c.strokeStyle = '#7fd0ff';
      c.beginPath();
      let up = true;
      v.forEach((x, i) => { if (x === null) { up = true; return; } const px = 300 - v.length + i; if (up) c.moveTo(px, y(x)); else c.lineTo(px, y(x)); up = false; });
      c.stroke();
    }
  }
}
