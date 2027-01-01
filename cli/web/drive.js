// Steering with one thumb and pedals under the other, for a game that asks for it with `drive` (CONTRACT.md, "Actions"). The left thumb comes
// down anywhere on the left half and slides sideways. On the right are two pedals: the higher the thumb on one, the more of it.
const FULL = 0.55;                // from this part of a pedal's height on it is all the way down
const LEAST = 0.25;               // at its foot
const r3 = (x) => Math.round(x * 1000) / 1000;

/** Where the pedals lie, how far a thumb slides for full steering, and the small keys along the upper edge. */
export function layout(many, { left, top, width, height }) {
  const wide = Math.min(110, width * 0.15), high = Math.min(210, height * 0.55), foot = top + height - 12, right = left + width - 14;
  // the page's own button lies in the middle of the upper edge: what has no room beside it goes into a second row
  const row = Math.max(1, Math.floor((width / 2 - 64) / 68));
  return {
    reach: Math.min(110, width * 0.14),
    gas: { x: right - wide, y: foot - high, w: wide, h: high },
    brake: { x: right - 2 * wide - 14, y: foot - high, w: wide, h: high },
    keys: Array.from({ length: many }, (_, i) => ({ x: right - 30 - i % row * 68, y: top + 34 + Math.floor(i / row) * 62, r: 28 })),
    middle: left + width / 2,
  };
}
/** How far down a pedal is under a thumb at this height. */
export const pressed = (p, y) => r3(Math.min(1, LEAST + (1 - LEAST) * Math.max(0, (p.y + p.h - y) / (p.h * FULL))));

/** How large a name can be written on a small key without running over its rim. */
export const letters = (name, r) => Math.min(10, Math.round(2 * r * 1.25 / Math.max(1, name.length) * 10) / 10);

export class Drive {
  constructor({ drive }, settings, canvas, signal, area, page = globalThis) {
    const { document } = page;
    Object.assign(this, { settings, area, actions: drive, fingers: new Map(), taps: new Set(), shown: null });
    this.place = document.createElement('div');
    this.place.id = 'drive';
    this.place.setAttribute('aria-hidden', 'true');
    this.place.style.cssText = 'position:fixed;inset:0;pointer-events:none;overflow:hidden;font:600 13px/1 system-ui,sans-serif;color:#fff;text-shadow:0 1px 3px #000c';
    const box = (says) => { const e = document.createElement('div'), fill = document.createElement('div'), text = document.createElement('span'); e.style.cssText = 'position:absolute;box-sizing:border-box;border:2px solid #ffffff59;background:#1c1f2666;overflow:hidden;display:grid;place-content:center;text-align:center'; fill.style.cssText = 'position:absolute;left:0;right:0;bottom:0;height:0'; text.style.position = 'relative'; text.textContent = says; e.append(fill, text); this.place.append(e); return { e, fill }; };
    this.gas = box('GAS');
    this.brake = box('BRAKE');
    this.gas.fill.style.background = '#2fae66cc';
    this.brake.fill.style.background = '#d8433bcc';
    this.bar = box('');
    this.knob = box('');
    this.keys = drive.map((k) => box(settings.actions[k].name.replace(/[-_]/g, ' ').toUpperCase()));
    document.querySelector('#words').after(this.place);
    signal.addEventListener('abort', () => this.place.remove(), { once: true });
    Object.assign(document.documentElement.style, { userSelect: 'none', webkitUserSelect: 'none', webkitTouchCallout: 'none' });
    this.fit();
    this.show(page.matchMedia('(any-pointer: coarse)').matches && !page.matchMedia('(any-pointer: fine)').matches);
    const mine = (e) => { e.preventDefault(); e.stopImmediatePropagation(); };
    canvas.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'touch') return;
      mine(e);
      if (settings.open) return;
      if (e.isPrimary) this.fingers.clear();      // nobody told that those before went up
      this.show(true);
      this.fingers.set(e.pointerId, this.take(e.clientX, e.clientY));
      this.paint();
    }, { capture: true, signal });
    const of = (type, then) => page.addEventListener(type, (e) => { const f = this.fingers.get(e.pointerId); if (f) { mine(e); then(f, e); this.paint(); } }, { capture: true, signal });
    of('pointermove', (f, e) => this.move(f, e.clientX, e.clientY));
    of('pointerup', (f, e) => this.fingers.delete(e.pointerId));
    of('pointercancel', (f, e) => { if (f.is === 'key') this.taps.delete(f.key); this.fingers.delete(e.pointerId); });
    page.addEventListener('keydown', (e) => { if (!settings.open && !/^F\d/.test(e.code)) this.show(false); }, { signal });
    page.addEventListener('resize', () => this.resized(), { signal });
  }
  fit() {
    const a = this.area(), size = `${a.left} ${a.top} ${a.width} ${a.height}`;
    if (size === this.size) return false;
    this.size = size;
    this.at = layout(this.actions.length, a);
    return true;
  }
  resized() { if (this.fit()) this.none(); }
  show(yes) {
    if (yes === this.shown) return;
    this.shown = yes;
    this.place.hidden = !yes;
    this.place.style.display = yes ? '' : 'none';
    this.none();
  }
  /** A finger that comes down. */
  take(x, y) {
    const key = this.at.keys.findIndex((k) => Math.hypot(x - k.x, y - k.y) <= k.r + 6);
    if (key >= 0) { this.taps.add(key); return { is: 'key', key }; }
    if (x < this.at.middle) return [...this.fingers.values()].some((f) => f.is === 'steer') ? { is: 'nothing' } : { is: 'steer', x0: x, y, x };
    return { is: 'pedal', x, y };
  }
  move(f, x, y) {
    f.x = x; f.y = y;
    if (f.is !== 'steer') return;
    // Past the end the middle comes along, so that the way back is never long.
    const { reach } = this.at, d = x - f.x0;
    if (Math.abs(d) > reach) f.x0 = x - Math.sign(d) * reach;
  }
  /** [steering, pedals]: -1 left to 1 right, -1 brake to 1 gas. The brake counts when both are down. */
  point() {
    let steer = 0, gas = 0, brake = 0;
    for (const f of this.fingers.values()) {
      if (f.is === 'steer') steer = r3(Math.max(-1, Math.min(1, (f.x - f.x0) / this.at.reach)));
      if (f.is === 'pedal') { if (f.x >= (this.at.gas.x + this.at.brake.x + this.at.brake.w) / 2) gas = Math.max(gas, pressed(this.at.gas, f.y)); else brake = Math.max(brake, pressed(this.at.brake, f.y)); }
    }
    return [steer, brake > 0 ? -brake : gas];
  }
  held() {
    let bits = 0;
    this.actions.forEach((k, i) => { if (this.taps.has(i) || [...this.fingers.values()].some((f) => f.is === 'key' && f.key === i)) bits |= 1 << k; });
    return bits;
  }
  stepped() { this.taps.clear(); }
  /** Lets go of everything. A finger that is still down does nothing more until it comes down anew. */
  none() { for (const f of this.fingers.values()) f.is = 'nothing'; this.taps.clear(); this.paint(); }
  paint() {
    if (!this.shown) return;
    const [steer, pedal] = this.point(), put = ({ e }, x, y, w, h, r) => Object.assign(e.style, { left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${h}px`, borderRadius: `${r}px` });
    for (const [b, p, on] of [[this.gas, this.at.gas, Math.max(0, pedal)], [this.brake, this.at.brake, Math.max(0, -pedal)]]) { put(b, p.x, p.y, p.w, p.h, 14); b.fill.style.height = `${on * 100}%`; }
    this.at.keys.forEach((k, i) => { put(this.keys[i], k.x - k.r, k.y - k.r, 2 * k.r, 2 * k.r, k.r); this.keys[i].e.style.fontSize = `${letters(this.settings.actions[this.actions[i]].name, k.r)}px`; });
    const f = [...this.fingers.values()].find((g) => g.is === 'steer'), { reach } = this.at, a = this.area(), x = f?.x0 ?? a.left + reach + 40, y = f?.y ?? a.top + a.height - 80;
    put(this.bar, x - reach - 24, y - 24, 2 * reach + 48, 48, 24);
    put(this.knob, x + steer * reach - 24, y - 24, 48, 48, 24);
    this.knob.e.style.background = '#e8ecf2b3';
  }
}
