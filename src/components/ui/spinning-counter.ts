/* eslint-disable id-length -- ported from the transitions.dev recipe and kept close to its source, so a recipe update diffs cleanly (short names are its maths). */
/**
 * transitions.dev 26 (spinning counter), the script half, ported from the recipe: every digit is a drum of 0-9 that rolls through
 * the numbers up to its target, the neighbours sitting behind it smaller, fainter and blurrier, and the target landing with an
 * anticipation and a spring past 100%. The CSS half (`t-reel*`, the `--reel-*` tokens) is theme/transitions/spinning-counter.css.
 * AnimatedNumber `variant="spin"` is the one user; it never calls `roll` under reduced motion or in low-power mode.
 */
const STEP = (50 * Math.PI) / 180; // drum angle between two digits
const ENTER_MS = 120; // rest to rolling
const FADE_END = 1.8; // steps from the middle where a digit is gone
const LAND_AT = 0.6; // steps from the middle where the target starts landing
const ARRIVE_AT = 0.29; // share of the spring where it reaches the middle
const CLEAR_MS = 200; // blur + neighbours clearing at the start of the spring

interface Tokens {
  stepDur: number;
  stagger: number;
  ease: (x: number) => number;
  offset: number;
  sideScale: number;
  sideBlur: number;
  sideOpacity: number;
  centerScale: number;
  centerBlur: number;
  anticDur: number;
  anticScale: number;
  anticLift: number;
  landDur: number;
  landPeak: number;
}
interface Column {
  cells: HTMLElement[];
  digit: number;
  from?: number;
  done?: boolean;
  landAt?: number;
  landFrom?: Look;
}
interface Look {
  angle: number;
  scale: number;
  back: number;
}
interface Land {
  scale: number;
  lift: number;
  opacity: number;
  arrive: number;
}

function token(name: string, fallback: number): number {
  const value = parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name));
  return Number.isNaN(value) ? fallback : value;
}

/** Lengths are in em (blur is a max() curve on the font size), so they are measured in px on the drum itself and follow the number's size. */
function length(el: HTMLElement, name: string, fallbackEm: number): number {
  const probe = document.createElement('span');
  probe.style.cssText = `position:absolute;visibility:hidden;width:var(${name})`;
  el.appendChild(probe);
  const px = probe.getBoundingClientRect().width;
  probe.remove();
  return px || fallbackEm * (parseFloat(getComputedStyle(el).fontSize) || 24);
}

function bezier([x1, y1, x2, y2]: number[]): (x: number) => number {
  const at = (a: number, b: number, t: number) =>
    3 * a * t * (1 - t) * (1 - t) + 3 * b * t * t * (1 - t) + t * t * t;
  return (x) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let lo = 0;
    let hi = 1;
    let t = x;
    for (let i = 0; i < 20; i++) {
      if (at(x1 ?? 0, x2 ?? 0, t) < x) lo = t;
      else hi = t;
      t = (lo + hi) / 2;
    }
    return at(y1 ?? 0, y2 ?? 0, t);
  };
}

function readTokens(el: HTMLElement): Tokens {
  const ease = getComputedStyle(document.documentElement)
    .getPropertyValue('--reel-ease')
    .match(/cubic-bezier\(([^)]+)\)/);
  return {
    stepDur: token('--reel-step-dur', 130),
    stagger: token('--reel-stagger', 90),
    ease: bezier(ease?.[1] ? ease[1].split(',').map(parseFloat) : [0.35, -0.02, 0.43, 1]),
    offset: length(el, '--reel-side-offset', 0.52),
    sideScale: token('--reel-side-scale', 0.7),
    sideBlur: length(el, '--reel-side-blur', 0.083),
    sideOpacity: token('--reel-side-opacity', 0.17),
    centerScale: token('--reel-center-scale', 0.9),
    centerBlur: length(el, '--reel-center-blur', 0.042),
    anticDur: token('--reel-antic-dur', 100),
    anticScale: token('--reel-antic-scale', 0.94),
    anticLift: length(el, '--reel-antic-lift', 0.125),
    landDur: token('--reel-land-dur', 740),
    landPeak: token('--reel-land-peak', 1.03),
  };
}

const smooth = (x: number) => {
  const c = Math.max(0, Math.min(1, x));
  return c * c * (3 - 2 * c);
};

/** Damped wave: starts at 1, crosses 0, swings negative (the bounce), ends at 0. */
const wave = (s: number) => (s >= 1 ? 0 : Math.exp(-3 * s) * Math.cos(3 * Math.PI * s) * (1 - s));
const WAVE_TROUGH = (() => {
  let low = 0;
  for (let i = 1; i < 400; i++) low = Math.min(low, wave(i / 400));
  return -low;
})();

/** One column per digit (a hidden sizer for the width plus ten stacked cells); other characters are plain separators. */
export function buildColumns(el: HTMLElement, text: string): Column[] {
  el.replaceChildren();
  const cols: Column[] = [];
  for (const ch of text) {
    if (ch < '0' || ch > '9') {
      const sep = document.createElement('span');
      sep.className = 't-reel-sep';
      sep.textContent = ch;
      el.appendChild(sep);
      continue;
    }
    const col = document.createElement('span');
    col.className = 't-reel-col';
    const sizer = document.createElement('span');
    sizer.className = 't-reel-sizer';
    sizer.textContent = '0';
    col.appendChild(sizer);
    const cells: HTMLElement[] = [];
    for (let d = 0; d < 10; d++) {
      const cell = document.createElement('span');
      cell.className = 't-reel-digit';
      cell.textContent = String(d);
      col.appendChild(cell);
      cells.push(cell);
    }
    el.appendChild(col);
    cols.push({ cells, digit: Number(ch) });
  }
  return cols;
}

export function rest(col: Column, digit: number) {
  col.cells.forEach((cell, d) => {
    cell.style.transform = 'none';
    cell.style.filter = 'none';
    cell.style.zIndex = '';
    cell.style.opacity = d === digit ? '1' : '0';
  });
}

function look(dist: number, middle: number, o: Tokens): Look {
  const angle = Math.min(dist * STEP, Math.PI / 2);
  // 1 in the middle, 0 at one step away, below 0 further back.
  const face = (Math.cos(angle) - Math.cos(STEP)) / (1 - Math.cos(STEP));
  return {
    angle,
    scale: o.sideScale + (middle - o.sideScale) * face,
    back:
      dist <= 1
        ? 1 + (o.sideOpacity - 1) * dist
        : o.sideOpacity * (1 - (dist - 1) / (FADE_END - 1)),
  };
}

function place(
  col: Column,
  pos: number,
  spread: number,
  middle: number,
  o: Tokens,
  land: Land | null,
) {
  const radius = o.offset / Math.sin(STEP);
  col.cells.forEach((cell, d) => {
    let p = (((d - pos) % 10) + 10) % 10;
    if (p > 5) p -= 10;
    const dist = Math.abs(p);
    if (dist >= FADE_END) {
      cell.style.opacity = '0';
      return;
    }
    const l = look(dist, middle, o);
    // Upcoming digits sit above the middle, so the drum turns downward.
    let y = (p < 0 ? 1 : -1) * radius * Math.sin(l.angle);
    const blur = (o.centerBlur + (o.sideBlur - o.centerBlur) * Math.min(dist, 1)) * spread;
    const away = Math.max(0, Math.min(1, (dist - 0.3) / 0.5));
    let opacity = l.back * (1 - (1 - spread) * away);
    let scale = l.scale;
    let z = 100 - Math.round(dist * 10);
    if (land && d === col.digit) {
      y = y * land.arrive + land.lift;
      scale = land.scale;
      opacity = land.opacity;
      z = 200;
    }
    cell.style.transform = `translateY(${y.toFixed(2)}px) scale(${scale.toFixed(4)})`;
    cell.style.filter = blur > 0.01 ? `blur(${blur.toFixed(2)}px)` : 'none';
    cell.style.opacity = opacity.toFixed(3);
    cell.style.zIndex = String(z);
  });
}

/** The landing of one column at `since` ms after it reached the target: anticipation, then the spring past 100%. */
function landing(
  col: Column,
  since: number,
  o: Tokens,
  total: number,
  pos: number,
  middle: number,
) {
  col.landFrom ??= look((col.from ?? 0) + total - pos, middle, o);
  const from = col.landFrom;
  const arrive = 1 - smooth(since / (o.anticDur + o.landDur * ARRIVE_AT));
  if (since < o.anticDur) {
    const a = smooth(since / o.anticDur);
    return {
      spread: undefined,
      land: {
        scale: from.scale + (o.anticScale - from.scale) * a,
        lift: -o.anticLift * a,
        opacity: from.back + (1 - from.back) * a,
        arrive,
      },
    };
  }
  const sp = since - o.anticDur;
  const sn = sp / o.landDur;
  const w = wave(sn);
  return {
    spread: 1 - Math.min(1, sp / CLEAR_MS),
    land: {
      scale: sn < 1 / 6 ? 1 + (o.anticScale - 1) * w : 1 - ((o.landPeak - 1) * w) / WAVE_TROUGH,
      lift: -o.anticLift * w,
      opacity: 1,
      arrive,
    },
  };
}

/**
 * Builds the drums for `to` in `el` and rolls them from the digits of `from` (aligned from the right). Returns a function that
 * cancels it (the drums then stay where they are: call `rest` or `buildColumns` again).
 */
export function roll(el: HTMLElement, from: string, to: string): () => void {
  const cols = buildColumns(el, to);
  const o = readTokens(el);
  const fromDigits = from.replace(/\D/g, '').padStart(cols.length, '0').slice(-cols.length);
  cols.forEach((c, i) => {
    c.from = Number(fromDigits[i] ?? 0);
    rest(c, c.from);
    if (c.from === c.digit) c.done = true;
  });
  const t0 = performance.now();
  let raf = 0;
  const tick = () => {
    const t = performance.now() - t0;
    let running = false;
    cols.forEach((c, i) => {
      if (c.done) return;
      const local = t - i * o.stagger;
      if (local <= 0) {
        running = true;
        return;
      }
      const start = c.from ?? 0;
      const total = (c.digit - start + 10) % 10;
      // Time per number is fixed, so a longer roll takes longer.
      const pos = start + total * o.ease(local / (total * o.stepDur));
      const enter = Math.min(1, local / ENTER_MS);
      if (c.landAt === undefined && start + total - pos < LAND_AT) c.landAt = t;
      const since = c.landAt === undefined ? -1 : t - c.landAt;
      if (since >= o.anticDur + o.landDur) {
        rest(c, c.digit);
        c.done = true;
        return;
      }
      running = true;
      const middle = 1 + (o.centerScale - 1) * enter;
      let spread = enter;
      let land: Land | null = null;
      if (since >= 0) {
        const step = landing(c, since, o, total, pos, middle);
        land = step.land;
        if (step.spread !== undefined) spread = step.spread;
      }
      place(c, pos, spread, middle, o, land);
    });
    if (running) raf = requestAnimationFrame(tick);
  };
  tick();
  return () => cancelAnimationFrame(raf);
}

/** The digits of `text` at rest (the first paint, and a value that did not change). */
export function paint(el: HTMLElement, text: string) {
  buildColumns(el, text).forEach((col) => rest(col, col.digit));
}
