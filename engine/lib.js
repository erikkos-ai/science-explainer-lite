// Flat-vector explainer drawing kit (rules: ../../ref/STYLE-RULES.md).
// Pure SVG strings. Every helper returns markup; scenes compose them.

// ---------- colour: hue-shifted shading ----------
function hex2hsl(h) {
  h = h.replace('#', ''); const r = parseInt(h.slice(0, 2), 16) / 255, g = parseInt(h.slice(2, 4), 16) / 255, b = parseInt(h.slice(4, 6), 16) / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b); let H = 0, S = 0; const L = (mx + mn) / 2;
  if (mx !== mn) { const d = mx - mn; S = L > .5 ? d / (2 - mx - mn) : d / (mx + mn);
    H = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; H *= 60; }
  return [H, S, L];
}
function hsl2hex(H, S, L) {
  H = ((H % 360) + 360) % 360; S = Math.max(0, Math.min(1, S)); L = Math.max(0, Math.min(1, L));
  const k = n => (n + H / 30) % 12, a = S * Math.min(L, 1 - L);
  const f = n => L - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return '#' + [f(0), f(8), f(4)].map(v => Math.round(v * 255).toString(16).padStart(2, '0')).join('');
}
// amt > 0 lighter (hue drifts warm, toward 55°), amt < 0 darker (hue drifts to violet 265°, more saturated)
function tone(hex, amt) {
  let [H, S, L] = hex2hsl(hex);
  const target = amt > 0 ? 55 : 265; let d = ((target - H + 540) % 360) - 180;
  H += d * Math.min(1, Math.abs(amt) * 0.42);
  S += amt < 0 ? -amt * 0.25 : -amt * 0.1;
  L += amt * 0.55;
  return hsl2hex(H, S, L);
}
function mix(a, b, t) {
  const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); const A = p(a), B = p(b);
  return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join('');
}

// ---------- seeded random ----------
let _seed = 1; const srand = s => { _seed = s; }; const rnd = () => (_seed = (_seed * 16807) % 2147483647) / 2147483647;
const rr = (a, b) => a + rnd() * (b - a);

// ---------- shared defs ----------
let _gid = 0; const uid = p => p + (++_gid);
function blurFilter(id, sd) { return `<filter id="${id}" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="${sd}"/></filter>`; }
const BASE_DEFS = `<defs>${[2, 4, 8, 14, 22, 40, 70].map(s => blurFilter('b' + s, s)).join('')}</defs>`;

function linGrad(stops, x1 = 0, y1 = 0, x2 = 0, y2 = 1) {
  const id = uid('lg');
  return [id, `<defs><linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient></defs>`];
}
function radGrad(stops, cx = .5, cy = .5, r = .5) {
  const id = uid('rg');
  return [id, `<defs><radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</radialGradient></defs>`];
}

// ---------- primitives ----------
// 2.5D slab: thickness copy offset (dx,dy) in a darker tone, then the face, then a highlight strip on top edge
function slab(d, color, { dx = 0, dy = 10, edge = -0.28, hi = 0.18, hiPath = null } = {}) {
  return `<path d="${d}" fill="${tone(color, edge)}" transform="translate(${dx} ${dy})"/>
          <path d="${d}" fill="${color}"/>${hiPath ? `<path d="${hiPath}" fill="${tone(color, hi)}"/>` : ''}`;
}
function rrect(x, y, w, h, r) { r = Math.min(r, w / 2, h / 2);
  return `M${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + h - r}Q${x + w} ${y + h} ${x + w - r} ${y + h}H${x + r}Q${x} ${y + h} ${x} ${y + h - r}V${y + r}Q${x} ${y} ${x + r} ${y}Z`; }
function circ(cx, cy, r) { return `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`; }
// tapered limb: from (x1,y1) radius r1 to (x2,y2) radius r2, round caps
function limb(x1, y1, x2, y2, r1, r2, color) {
  const a = Math.atan2(y2 - y1, x2 - x1), n = a + Math.PI / 2;
  const p = (x, y, r, s) => `${x + Math.cos(n) * r * s} ${y + Math.sin(n) * r * s}`;
  return `<path d="M${p(x1, y1, r1, 1)}L${p(x2, y2, r2, 1)}L${p(x2, y2, r2, -1)}L${p(x1, y1, r1, -1)}Z" fill="${color}"/>
          <circle cx="${x1}" cy="${y1}" r="${r1}" fill="${color}"/><circle cx="${x2}" cy="${y2}" r="${r2}" fill="${color}"/>`;
}

// flat atom: base disc + lighter disk offset to top-left (no outline, no halo)
function atom(x, y, r, c, { face = false, look = 1 } = {}) {
  let s = `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>
           <circle cx="${x - r * .16}" cy="${y - r * .18}" r="${r * .72}" fill="${tone(c, .1)}"/>`;
  if (face) {
    const ex = r * .26, ey = y - r * .02, bl = Math.max(.12, 1 - (face.blink || 0));
    s += `<ellipse cx="${x - ex + look * r * .1}" cy="${ey}" rx="${r * .09}" ry="${r * .12 * bl}" fill="#1A0B3B"/>
          <ellipse cx="${x + ex + look * r * .1}" cy="${ey}" rx="${r * .09}" ry="${r * .12 * bl}" fill="#1A0B3B"/>
          <ellipse cx="${x - ex * 1.6}" cy="${ey + r * .26}" rx="${r * .14}" ry="${r * .08}" fill="#FF6F9A" opacity=".55"/>
          <ellipse cx="${x + ex * 1.6}" cy="${ey + r * .26}" rx="${r * .14}" ry="${r * .08}" fill="#FF6F9A" opacity=".55"/>`;
  }
  return s;
}
// molecule kinds. rot in radians. returns markup.
const MOL = {
  N2: { a: '#7B8CFF', n: 2 }, O2: { a: '#2ED3E6', n: 2 },
  CO2: { a: '#FF3D5E', c: '#5B3BB5' }, Ar: { a: '#B07CFF' }, H2O: { a: '#E8F4FF', o: '#2ED3E6' },
};
function molecule(kind, x, y, r, rot = 0, opts = {}) {
  const ca = Math.cos(rot), sa = Math.sin(rot);
  if (kind === 'N2' || kind === 'O2') {
    const c = MOL[kind].a, d = r * .72;
    // back atom darker, front atom lighter
    return atom(x - ca * d, y - sa * d, r, tone(c, -.1)) + atom(x + ca * d, y + sa * d, r, c, opts);
  }
  if (kind === 'CO2') {
    const o = MOL.CO2.a, d = r * 1.25;
    return atom(x - ca * d, y - sa * d, r * .85, tone(o, -.08)) + atom(x + ca * d, y + sa * d, r * .85, tone(o, -.02)) + atom(x, y, r, MOL.CO2.c, opts);
  }
  if (kind === 'Ar') return atom(x, y, r * 1.1, MOL.Ar.a, opts);
  if (kind === 'H2O') {
    const ca2 = Math.cos(rot), sa2 = Math.sin(rot), hp = (dx, dy) => [x + dx * ca2 - dy * sa2, y + dx * sa2 + dy * ca2];
    const [ax, ay] = hp(-r * .9, -r * .7), [bx, by] = hp(r * .9, -r * .7);
    return atom(ax, ay, r * .6, '#E9F6FF') + atom(bx, by, r * .6, '#F5FBFF') + atom(x, y, r, '#FF9F43', opts);
  }
}

// stepped light pool (concentric flat ellipses)
function pool(cx, cy, rx, ry, colors) {
  return colors.map((c, i) => { const k = 1 - i / colors.length; return `<ellipse cx="${cx}" cy="${cy}" rx="${rx * k}" ry="${ry * k}" fill="${c}"/>`; }).join('');
}
// soft glow blob for real light sources only
function glow(cx, cy, r, c, a = .55) {
  const [id, d] = radGrad([[0, c, a], [.45, c, a * .35], [1, c, 0]]);
  return d + `<circle cx="${cx}" cy="${cy}" r="${r}" fill="url(#${id})"/>`;
}
// bokeh dust
function dust(n, box, c, { rmin = 2, rmax = 9, amin = .15, amax = .5, blur = true } = {}) {
  let s = ''; for (let i = 0; i < n; i++) { const r = rr(rmin, rmax);
    s += `<circle cx="${rr(box[0], box[2])}" cy="${rr(box[1], box[3])}" r="${r}" fill="${c}" opacity="${rr(amin, amax)}" ${blur && r > 6 ? 'filter="url(#b2)"' : ''}/>`; }
  return s;
}
// 4-point sparkle star
function sparkle(x, y, s, c = '#FFFFFF', a = 1) {
  return `<path d="M${x} ${y - s}Q${x + s * .14} ${y - s * .14} ${x + s} ${y}Q${x + s * .14} ${y + s * .14} ${x} ${y + s}Q${x - s * .14} ${y + s * .14} ${x - s} ${y}Q${x - s * .14} ${y - s * .14} ${x} ${y - s}Z" fill="${c}" opacity="${a}"/>`;
}
function stars(n, box, { sp = .12 } = {}) {
  let s = ''; for (let i = 0; i < n; i++) { const x = rr(box[0], box[2]), y = rr(box[1], box[3]);
    s += rnd() < sp ? sparkle(x, y, rr(4, 9), '#FFFFFF', rr(.5, .95)) : `<circle cx="${x}" cy="${y}" r="${rr(.8, 2.2)}" fill="#fff" opacity="${rr(.25, .8)}"/>`; }
  return s;
}
// label tag with pointer
function tag(x, y, text, bg, { fs = 34, pointer = 'down' } = {}) {
  const w = text.length * fs * .58 + fs * 1.1, h = fs * 1.6;
  const tri = pointer === 'down' ? `M${x - 12} ${y + h / 2 - 1}L${x} ${y + h / 2 + 14}L${x + 12} ${y + h / 2 - 1}Z` : '';
  return `<g><path d="${rrect(x - w / 2, y - h / 2, w, h, 6)}" fill="${tone(bg, -.2)}" transform="translate(0 5)"/>
    <path d="${rrect(x - w / 2, y - h / 2, w, h, 6)}" fill="${bg}"/><path d="${tri}" fill="${bg}"/>
    <text x="${x}" y="${y + fs * .36}" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="800" font-size="${fs}" fill="#fff">${text}</text></g>`;
}

// smooth closed blob through n polar points (Catmull-Rom -> cubic)
function blob(cx, cy, r, n = 9, jit = .35) {
  const pts = []; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, k = r * (1 - jit / 2 + rnd() * jit); pts.push([cx + Math.cos(a) * k, cy + Math.sin(a) * k]); }
  return smoothClosed(pts);
}
function smoothClosed(p) {
  const n = p.length; let d = `M${p[0][0]} ${p[0][1]}`;
  for (let i = 0; i < n; i++) { const p0 = p[(i - 1 + n) % n], p1 = p[i], p2 = p[(i + 1) % n], p3 = p[(i + 2) % n];
    d += `C${p1[0] + (p2[0] - p0[0]) / 6} ${p1[1] + (p2[1] - p0[1]) / 6} ${p2[0] - (p3[0] - p1[0]) / 6} ${p2[1] - (p3[1] - p1[1]) / 6} ${p2[0]} ${p2[1]}`; }
  return d + 'Z';
}
// tapered streak along a quadratic curve: thin ends, fat middle
function streak(x0, y0, x1, y1, bend, wmax) {
  const top = [], bot = [], N = 16;
  for (let i = 0; i <= N; i++) { const t = i / N, mx = (x0 + x1) / 2, my = (y0 + y1) / 2 + bend;
    const x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * mx + t * t * x1, y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * my + t * t * y1;
    const dx = 2 * (1 - t) * (mx - x0) + 2 * t * (x1 - mx), dy = 2 * (1 - t) * (my - y0) + 2 * t * (y1 - my), L = Math.hypot(dx, dy) || 1;
    const w = wmax * Math.pow(Math.sin(t * Math.PI), .7) + .5; top.push([x - dy / L * w, y + dx / L * w]); bot.push([x + dy / L * w, y - dx / L * w]); }
  return smoothClosed(top.concat(bot.reverse()));
}

// pop-in with overshoot: returns scale for time since appear (s)
function popScale(dt, dur = .35) { if (dt <= 0) return 0; const k = Math.min(1, dt / dur); const e = t => 1 - Math.pow(1 - t, 3);
  return k < .6 ? e(k / .6) * 1.08 : 1.08 - .08 * e((k - .6) / .4); }
function popWrap(markup, x, y, sc) { return sc <= 0 ? '' : `<g transform="translate(${x} ${y}) scale(${sc}) translate(${-x} ${-y})">${markup}</g>`; }

// ---- Expression system for our hero characters ----
// Emotion comes from eye shape (lids cutting the eye), brows and a tiny mouth: same principle as the
// reference, our own design (dark eyes with catchlight, not white pupil-less eyes).
// expr: neutral | curious | happy | laugh | surprised | worried | sad | sleepy | determined | love
function heroFace(x, y, r, expr = 'neutral', look = 0, skin = '#2B145E') {
  const ex = r * .34, ey = y - r * .08, erx = r * .19, ery = r * .25, ink = '#140A30', lid = skin;
  const E = { neutral: [0, 0, 0, 'smile'], curious: [0, 0, 10, 'o'], happy: [0, .8, 8, 'grin'], laugh: [0, 1, 8, 'open'],
    surprised: [0, 0, 0, 'O'], worried: [.15, 0, 22, 'wobble'], sad: [.3, 0, 24, 'frown'], sleepy: [.55, 0, 0, 'flat'],
    determined: [.35, 0, -22, 'flat'], love: [0, 0, 6, 'grin'] }[expr];
  const [topLid, botLid, browB, mouth] = E;
  let s = '';
  for (const side of [-1, 1]) {
    const cx = x + side * ex + look * r * .08, id = uid('eye');
    if (expr === 'laugh') { s += `<path d="M${cx - erx} ${ey + 2} Q${cx} ${ey - ery * 1.1} ${cx + erx} ${ey + 2}" stroke="${ink}" stroke-width="${r * .07}" stroke-linecap="round" fill="none"/>`; continue; }
    if (expr === 'love') { const h = erx * 1.2; s += `<path d="M${cx} ${ey + h} c${-h * 1.6} ${-h} ${-h * .6} ${-h * 2.2} 0 ${-h * 1.1} c${h * .6} ${-h * 1.1} ${h * 1.6} ${h * .1} 0 ${h * 1.1}z" fill="#FF3D6E"/>`; continue; }
    const big = expr === 'surprised' ? 1.25 : 1;
    // lids as a mask (no ghost edge): white = visible eye, black = covered by lid
    const tilt = expr === 'sad' || expr === 'worried' ? -side * ery * .5 : expr === 'determined' ? side * ery * .6 : 0;
    let lids = '';
    if (topLid > 0) lids += `<path d="M${cx - erx * 2} ${ey - ery * 2} L${cx + erx * 2} ${ey - ery * 2} L${cx + erx * 2} ${ey - ery + ery * 2 * topLid - tilt} L${cx - erx * 2} ${ey - ery + ery * 2 * topLid + tilt}Z" fill="#000"/>`;
    if (botLid > 0) lids += `<ellipse cx="${cx}" cy="${ey + ery * (2.1 - botLid * 1.1)}" rx="${erx * 1.6}" ry="${ery * 1.2}" fill="#000"/>`;
    s += `<mask id="${id}"><rect x="${cx - erx * 3}" y="${ey - ery * 3}" width="${erx * 6}" height="${ery * 6}" fill="#fff"/>${lids}</mask>`;
    s += `<g mask="url(#${id})"><ellipse cx="${cx}" cy="${ey}" rx="${erx * big}" ry="${ery * big}" fill="${ink}"/>
          <circle cx="${cx + erx * .35 + look * 2}" cy="${ey - ery * .4}" r="${erx * .38}" fill="#fff" opacity=".9"/></g>`;
    // brow: angle in degrees, positive = inner end up (worried)
    const by = ey - ery * (expr === 'surprised' ? 1.9 : 1.5), arch = expr === 'surprised' ? -ery * .35 : 0;
    s += `<path d="M${cx - erx * 1.05} ${by} Q${cx} ${by + arch} ${cx + erx * 1.05} ${by}" stroke="${ink}" stroke-width="${r * .08}" stroke-linecap="round" fill="none" transform="rotate(${side * browB} ${cx} ${by})"/>`;
  }
  const mx = x + look * r * .08, my = y + r * .3, mw = r * .14;
  const M = { smile: `<path d="M${mx - mw} ${my} Q${mx} ${my + mw * .9} ${mx + mw} ${my}" stroke="${ink}" stroke-width="${r * .055}" stroke-linecap="round" fill="none"/>`,
    grin: `<path d="M${mx - mw * 1.3} ${my - 2} Q${mx} ${my + mw * 1.6} ${mx + mw * 1.3} ${my - 2}Z" fill="${ink}"/><path d="M${mx - mw * .6} ${my + mw * .7} Q${mx} ${my + mw * 1.1} ${mx + mw * .6} ${my + mw * .7}" stroke="#FF6F8E" stroke-width="${r * .05}" fill="none" stroke-linecap="round"/>`,
    open: `<path d="M${mx - mw * 1.5} ${my - 4} Q${mx} ${my + mw * 2.4} ${mx + mw * 1.5} ${my - 4}Z" fill="${ink}"/><ellipse cx="${mx}" cy="${my + mw * 1.1}" rx="${mw * .7}" ry="${mw * .45}" fill="#FF6F8E"/>`,
    o: `<ellipse cx="${mx + mw * .3}" cy="${my + 2}" rx="${mw * .38}" ry="${mw * .48}" fill="${ink}"/>`,
    O: `<ellipse cx="${mx}" cy="${my + 4}" rx="${mw * .7}" ry="${mw * .95}" fill="${ink}"/>`,
    wobble: `<path d="M${mx - mw} ${my + 4} q${mw * .5} ${-mw * .4} ${mw} 0 q${mw * .5} ${mw * .4} ${mw} 0" stroke="${ink}" stroke-width="${r * .05}" stroke-linecap="round" fill="none"/>`,
    frown: `<path d="M${mx - mw} ${my + mw * .6} Q${mx} ${my - mw * .4} ${mx + mw} ${my + mw * .6}" stroke="${ink}" stroke-width="${r * .055}" stroke-linecap="round" fill="none"/>`,
    flat: `<path d="M${mx - mw * .8} ${my + 2} L${mx + mw * .8} ${my + 2}" stroke="${ink}" stroke-width="${r * .055}" stroke-linecap="round"/>` }[mouth];
  s += M;
  s += `<ellipse cx="${x - ex * 1.55}" cy="${ey + r * .26}" rx="${r * .13}" ry="${r * .07}" fill="#FF6F9A" opacity="${expr === 'sad' ? .25 : .55}"/><ellipse cx="${x + ex * 1.55}" cy="${ey + r * .26}" rx="${r * .13}" ry="${r * .07}" fill="#FF6F9A" opacity="${expr === 'sad' ? .25 : .55}"/>`;
  if (expr === 'sad') s += `<path d="M${x + ex + erx} ${ey + ery} q${r * .05} ${r * .12} 0 ${r * .16} q${-r * .05} ${-r * .04} 0 ${-r * .16}z" fill="#7FD8FF"/>`;
  if (expr === 'worried' || expr === 'surprised') s += `<path d="M${x + r * .78} ${y - r * .7} q${r * .06} ${r * .14} 0 ${r * .18} q${-r * .06} ${-r * .04} 0 ${-r * .18}z" fill="#7FD8FF"/>`;
  return s;
}
// hero CO2 body with an expressive face
function heroCO2(x, y, r, expr, rot = 0, look = 0) {
  const ca = Math.cos(rot), sa = Math.sin(rot), d = r * 1.25, o = MOL.CO2.a;
  return atom(x - ca * d, y - sa * d, r * .85, tone(o, -.08)) + atom(x + ca * d, y + sa * d, r * .85, tone(o, -.02)) + atom(x, y, r, MOL.CO2.c) + heroFace(x, y, r, expr, look, tone(MOL.CO2.c, .1));
}

// Minimal face, reference-style for molecules/cells: tiny dot eyes (no shine), dashes/arcs/chevrons for strong
// moods, a tiny mouth, brows only for angry/worried/sad. The face occupies ~1/3 of the body.
function heroFaceMini(x, y, r, expr = 'neutral') {
  const ink = '#1A0A30', ex = r * .2, ey = y - r * .04, d = r * .075, lw = r * .06, my = y + r * .2;
  const eyesDot = (k = 1) => `<circle cx="${x - ex}" cy="${ey}" r="${d * k}" fill="${ink}"/><circle cx="${x + ex}" cy="${ey}" r="${d * k}" fill="${ink}"/>`;
  const arcs = up => [-1, 1].map(s => `<path d="M${x + s * ex - d * 1.3} ${ey + (up ? d * .6 : -d * .3)} Q${x + s * ex} ${ey + (up ? -d * 1.2 : d * 1.2)} ${x + s * ex + d * 1.3} ${ey + (up ? d * .6 : -d * .3)}" stroke="${ink}" stroke-width="${lw}" fill="none" stroke-linecap="round"/>`).join('');
  const dashes = () => [-1, 1].map(s => `<path d="M${x + s * ex - d * 1.2} ${ey} L${x + s * ex + d * 1.2} ${ey}" stroke="${ink}" stroke-width="${lw}" stroke-linecap="round"/>`).join('');
  const chev = () => [-1, 1].map(s => `<path d="M${x + s * ex + s * d * 1.2} ${ey - d * 1.1} L${x + s * ex - s * d * .6} ${ey} L${x + s * ex + s * d * 1.2} ${ey + d * 1.1}" stroke="${ink}" stroke-width="${lw}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
  const brows = (ang, col = ink) => [-1, 1].map(s => `<path d="M${x + s * ex - d * 1.3} ${ey - d * 2.4} L${x + s * ex + d * 1.3} ${ey - d * 2.4}" stroke="${col}" stroke-width="${lw}" stroke-linecap="round" transform="rotate(${s * ang} ${x + s * ex} ${ey - d * 2.4})"/>`).join('');
  const mouth = { smile: `<path d="M${x - d * 1.2} ${my} Q${x} ${my + d * 1.1} ${x + d * 1.2} ${my}" stroke="#C2365E" stroke-width="${lw}" fill="none" stroke-linecap="round"/>`,
    frown: `<path d="M${x - d * 1.1} ${my + d * .6} Q${x} ${my - d * .5} ${x + d * 1.1} ${my + d * .6}" stroke="#C2365E" stroke-width="${lw}" fill="none" stroke-linecap="round"/>`,
    o: `<ellipse cx="${x}" cy="${my + d * .3}" rx="${d * .7}" ry="${d * .9}" fill="#C2365E"/>`,
    open: `<path d="M${x - d * 1.4} ${my - d * .2} Q${x} ${my + d * 2} ${x + d * 1.4} ${my - d * .2}Z" fill="#C2365E"/>`,
    flat: `<path d="M${x - d} ${my + d * .2} L${x + d} ${my + d * .2}" stroke="#C2365E" stroke-width="${lw}" stroke-linecap="round"/>`,
    squiggle: `<path d="M${x - d * 1.2} ${my} q${d * .6} ${-d * .6} ${d * 1.2} 0 q${d * .6} ${d * .6} ${d * 1.2} 0" stroke="#C2365E" stroke-width="${lw}" fill="none" stroke-linecap="round"/>` };
  const F = { neutral: eyesDot() + mouth.smile, curious: eyesDot() + mouth.o, happy: arcs(true) + mouth.smile, laugh: arcs(true) + mouth.open,
    surprised: eyesDot(1.35) + mouth.o, worried: eyesDot() + brows(14) + mouth.squiggle, sad: dashes() + brows(16) + mouth.frown,
    sleepy: dashes() + mouth.flat, determined: chev() + brows(-18, '#FFC23A') + mouth.flat, love: arcs(true) + mouth.smile + (() => { const hx = x + r * .55, hy = y - r * 1.35, k = r * .32;
      return `<path d="M${hx} ${hy + k * .9} C${hx - k * 1.6} ${hy - k * .1} ${hx - k * .9} ${hy - k * 1.4} ${hx} ${hy - k * .55} C${hx + k * .9} ${hy - k * 1.4} ${hx + k * 1.6} ${hy - k * .1} ${hx} ${hy + k * .9}Z" fill="#FF4F8B"/>
        <path d="M${hx - k * .75} ${hy - k * .55} C${hx - k * .6} ${hy - k * .85} ${hx - k * .3} ${hy - k * .85} ${hx - k * .2} ${hy - k * .6}" stroke="#FFC2D6" stroke-width="${k * .18}" fill="none" stroke-linecap="round"/>`; })() }[expr];
  const cheeks = `<ellipse cx="${x - ex * 1.9}" cy="${ey + d * 2.2}" rx="${d * 1.3}" ry="${d * .8}" fill="#FF7E9E" opacity=".45"/><ellipse cx="${x + ex * 1.9}" cy="${ey + d * 2.2}" rx="${d * 1.3}" ry="${d * .8}" fill="#FF7E9E" opacity=".45"/>`;
  return F + cheeks + (expr === 'love' ? cheeks : '');
}
function heroCO2Mini(x, y, r, expr, rot = 0) {
  const ca = Math.cos(rot), sa = Math.sin(rot), dd = r * 1.25, o = MOL.CO2.a;
  return atom(x - ca * dd, y - sa * dd, r * .85, tone(o, -.08)) + atom(x + ca * dd, y + sa * dd, r * .85, tone(o, -.02)) + atom(x, y, r, MOL.CO2.c) + heroFaceMini(x, y, r, expr);
}
