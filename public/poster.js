// The image people share. Everything is measured first, then the text gets smaller until it all fits inside the margins.
import { PLEAS } from './court.js';
import { picture } from './art.js';
export const W = 1080, H = 1350, EDGE = 50, PAD = 130; // the card starts at EDGE, and nothing is drawn outside PAD
const font = (c, w, s) => { c.font = `${w} ${s}px Figtree,system-ui,sans-serif`; };
export function wrap(c, text, width) {
  const out = []; let row = ''; for (let w of String(text).split(/\s+/)) {
    if (row && c.measureText(`${row} ${w}`).width > width) { out.push(row); row = ''; }
    while (!row && c.measureText(w).width > width) { let n = w.length - 1; while (n > 1 && c.measureText(w.slice(0, n)).width > width) n--; out.push(w.slice(0, n)); w = w.slice(n); }
    row = row ? `${row} ${w}` : w; }
  return row ? [...out, row] : out;
}
export async function draw(v, day) {
  await Promise.all(['500', '600', '700', '800'].map((w) => document.fonts.load(`${w} 60px Figtree`))); const k = document.createElement('canvas'); k.width = W; k.height = H; const c = k.getContext('2d'), wide = W - 2 * PAD, top = 235, room = H - PAD - top;
  const grey = '#9aa1a8', white = '#fff', T = (text, w, size, color, after) => ({ text, w, size, color, after });
  const above = [T(v.c.title, 700, 78, white, 6), T(v.c.charge, 500, 44, grey, 26)], below = [T(v.c.brief, 600, 42, white, 20), T(`Me: “${PLEAS[v.plea].t(v.c)}”`, 500, 40, '#46abff', 10), T(`Judge: “${v.line}”`, 500, 40, white, 20), ...(v.guilty ? [T(`Sentence: ${v.s.text}`, 500, 38, grey, 0)] : [])];
  const set = (l, s) => l.map((b) => { const size = b.size * s; font(c, b.w, size); const lines = wrap(c, b.text, wide); return { ...b, size, lines, lh: size * 1.24, h: lines.length * size * 1.24 + b.after * s }; }), sum = (l) => l.reduce((a, b) => a + b.h, 0);
  let s = 1, a, b, art, stamp; for (;; s -= 0.03) { a = set(above, s); b = set(below, s); art = Math.max(150, 340 * s); stamp = 215 * s; if (sum(a) + art + stamp + sum(b) <= room || s < 0.35) break; }
  const spare = Math.max(0, room - sum(a) - art - stamp - sum(b)), gap = Math.min(50, spare / 3);
  c.fillStyle = '#000'; c.fillRect(0, 0, W, H); c.fillStyle = '#161618'; c.beginPath(); c.roundRect(EDGE, EDGE, W - 2 * EDGE, H - 2 * EDGE, 44); c.fill();
  c.textBaseline = 'alphabetic'; c.fillStyle = grey; font(c, 600, 36); c.fillText('MUSCLE COURT', PAD, 165); c.textAlign = 'right'; c.fillText(day, W - PAD, 165); c.textAlign = 'left';
  let y = top; const put = (l) => { for (const x of l) { font(c, x.w, x.size); c.fillStyle = x.color; x.lines.forEach((t, i) => c.fillText(t, PAD, y + i * x.lh + x.size)); y += x.h; } };
  put(a); y += gap; c.drawImage(await picture(v.c.who, v.guilty ? 'smug' : 'meh', 420), (W - art) / 2, y, art, art); y += art + gap / 2;
  c.save(); c.translate(W / 2, y + stamp / 2); c.scale(s, s); c.rotate(-0.06); c.textAlign = 'center'; font(c, 800, 104); c.fillStyle = c.strokeStyle = v.guilty ? '#ff6b6b' : '#56bd23'; const t = v.guilty ? 'GUILTY' : 'NOT GUILTY', w = c.measureText(t).width; c.lineWidth = 9; c.beginPath(); c.roundRect(-w / 2 - 44, -64, w + 88, 128, 18); c.stroke(); c.fillText(t, 0, 37); c.restore(); y += stamp + gap / 2;
  put(b); return k;
}
