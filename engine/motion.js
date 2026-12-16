// Motion toolkit built from the reference study (report/MOTION-REPORT.md).
// Pose-to-pose: hold a value, then move fast (0.15-0.4 s) with a small overshoot into the next key.
const _cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const backOut = (t, s = 1.6) => { t = _cl(t) - 1; return t * t * ((s + 1) * t + s) + 1; };
const inOut = t => { t = _cl(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
// keys: [[time, value, dur?, overshoot?], ...]  value can be a number or an array of numbers
function pose(t, keys, dur = .28) { let v = keys[0][1];
  for (let i = 1; i < keys.length; i++) { const [kt, kv, kd = dur, os = 1.4] = keys[i]; if (t < kt) break;
    const p = os ? backOut((t - kt) / kd, os) : inOut((t - kt) / kd), prev = v;
    v = Array.isArray(kv) ? kv.map((x, j) => prev[j] + (x - prev[j]) * p) : prev + (kv - prev) * p;
    if (t < kt + kd) return v; v = kv; }
  return v; }
// natural blinks: every ~2.6 s plus extra blink times; returns lid closure 0..1
function blinks(t, extra = [], every = 2.6, phase = .7) { const b = tt => { const d = Math.abs(t - tt); return d < .09 ? 1 : d < .16 ? 1 - (d - .09) / .07 : 0; };
  let v = 0; for (let k = Math.floor((t - phase) / every) - 1; k <= Math.floor((t - phase) / every) + 1; k++) v = Math.max(v, b(phase + k * every)); extra.forEach(e => v = Math.max(v, b(e))); return v; }
// idle breathing 0..1
const breathe = (t, rate = 1.6) => (Math.sin(t * rate * Math.PI) + 1) / 2;
// ---------- transitions (each takes progress p 0..1) ----------
// iris dive: next shot appears inside a growing circle with a white rim
function irisOpen(p, cx, cy, inner, id) { if (p <= 0) return ''; const r = inOut(p) * 2300;
  return `<clipPath id="ir${id}"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath><g clip-path="url(#ir${id})">${inner}</g>` + (p < 1 ? `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#FFFFFF" stroke-width="${8 + 10 * (1 - p)}"/>` : ''); }
// callout bubble: dot pops, line grows, circle scales in with overshoot showing `inner` (drawn around 0,0, radius R)
function callout(p, x0, y0, x1, y1, R, inner, id, col = '#FFC23A') { if (p <= 0) return ''; const pd = backOut(_cl(p / .25)), pl = inOut((p - .2) / .25), pc = backOut((p - .4) / .35, 1.8);
  let s = `<circle cx="${x0}" cy="${y0}" r="${10 * pd}" fill="#FFFFFF" stroke="${col}" stroke-width="5"/>`;
  if (pl > 0) s += `<path d="M${x0} ${y0} L${x0 + (x1 - x0) * pl} ${y0 + (y1 - y0) * pl}" stroke="#FFFFFF" stroke-width="6" stroke-linecap="round"/>`;
  if (pc > 0) s += `<g transform="translate(${x1} ${y1}) scale(${pc})"><circle r="${R + 10}" fill="${col}"/><clipPath id="co${id}"><circle r="${R}"/></clipPath><g clip-path="url(#co${id})">${inner}</g><circle r="${R}" fill="none" stroke="#FFFFFF" stroke-width="8"/></g>`;
  return s; }
// label pill that pops in with overshoot
function pill(p, x, y, txt, bg = '#FF3D7A') { if (p <= 0) return ''; const sc = backOut(p, 2), w = txt.length * 22 + 50;
  return `<g transform="translate(${x} ${y}) scale(${sc})"><rect x="${-w / 2}" y="-30" width="${w}" height="60" rx="14" fill="${tone(bg, -.25)}" transform="translate(0 6)"/><rect x="${-w / 2}" y="-30" width="${w}" height="60" rx="14" fill="${bg}"/><text y="13" text-anchor="middle" font-family="Nunito" font-weight="900" font-size="36" fill="#FFFFFF">${txt}</text></g>`; }
// liquid wipe rising from the bottom: covers the frame with `col` (wavy front)
function wipeUp(p, col, t = 0) { if (p <= 0) return ''; const y = 1180 - inOut(p) * 1400; let d = `M-50 ${y}`;
  for (let x = -50; x <= 1970; x += 120) d += ` Q${x + 60} ${y + Math.sin(x * .01 + t * 6) * 40} ${x + 120} ${y}`; return `<path d="${d} L1970 1200 L-50 1200Z" fill="${col}"/>`; }
// motion-blur whip: horizontal smear streaks across the frame
function whip(p, col = '#FFFFFF') { if (p <= 0 || p >= 1) return ''; const a = Math.sin(p * Math.PI); let s = '';
  for (let i = 0; i < 14; i++) { const y = 40 + i * 75, L = 600 + (i * 137 % 500); s += `<rect x="${-L + p * (1920 + L * 2)}" y="${y}" width="${L}" height="${18 + (i % 3) * 10}" rx="10" fill="${col}" opacity="${.35 * a}"/>`; }
  return `<g filter="url(#b8)">${s}</g>`; }
