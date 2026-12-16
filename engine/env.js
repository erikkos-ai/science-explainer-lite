// Environment builder in the shared style. Canvas 960x675 (scaled into tiles).
// Rules: smooth sky gradient; sun/moon with stepped halo; 3-4 depth layers of flat silhouettes that shift toward the
// sky colour with distance (aerial perspective); mid-ground details with 2-3 tones; dark big foreground shapes framing
// the shot; stepped light pools; particles (stars/dust/snow/bubbles); no outlines.
const EW = 960, EH = 675;
const TIMES = {
  day:    { top: '#7FC8FF', bot: '#D6F0FF', sun: '#FFF4C8', haze: '#BFE4FF', amb: .0 },
  sunset: { top: '#3A1A7A', bot: '#FF8A5B', sun: '#FFE0A0', haze: '#FF9E8A', amb: .25 },
  night:  { top: '#070B33', bot: '#2A2A8A', sun: '#F2EED8', haze: '#3A3AA0', amb: .5 },
  mist:   { top: '#8FA8C8', bot: '#E8EEF6', sun: '#FFFFFF', haze: '#D8E2EE', amb: .15 },
  alien:  { top: '#2A0A5A', bot: '#18C9A8', sun: '#FFB3F0', haze: '#7A5AD8', amb: .35 },
};
// colour of a layer at depth k (0 = far, 1 = near) given its base colour
const at = (base, T, k) => mix(mix(base, T.haze, (1 - k) * .75), '#0B0830', T.amb * k * .6);
// detail pass: every ridge gets a lit top rim (lighter copy under, base copy shifted down-right on top); sharp
// mountains get a shadow face on the side away from the light and optional snow caps; trees are two-tone with a
// shadow side and a cast shadow on the ground; clouds have a shaded underside. Shapes, never thin lines.
function ridge(y0, amp, col, seed, bumps = 7, sharp = false, o = {}) { srand(seed); let d = `M0 ${EH} L0 ${y0}`; const P = [];
  for (let i = 0; i <= bumps; i++) { const x = EW * i / bumps, y = y0 - rr(.3, 1) * amp, vx = x, vy = y0 - amp * .2; if (sharp) P.push([x - EW / bumps / 2, y, vx, vy]);
    d += sharp ? ` L${x - EW / bumps / 2} ${y} L${vx} ${vy}` : ` Q${x - EW / bumps / 2} ${y} ${x} ${y0 - rr(0, amp * .4)}`; }
  d += ` L${EW} ${EH}Z`; const id = uid('rg');
  let s = `<path d="${d}" fill="${tone(col, .1)}"/><path d="${d}" fill="${col}" transform="translate(3 6)"/><clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">`;
  if (sharp) P.forEach(([px, py, vx, vy]) => { s += `<path d="M${px} ${py} L${vx} ${vy} L${vx + 20} ${EH} L${px + 10} ${EH}Z" fill="${tone(col, -.1)}"/>`;
    if (o.snow) { const k = (y0 - py) * .32; s += `<path d="M${px} ${py} L${px + k * .9} ${py + k} L${px + k * .5} ${py + k * .8} L${px + k * .1} ${py + k * 1.15} L${px - k * .3} ${py + k * .8} L${px - k * .8} ${py + k}Z" fill="${o.snow}"/><path d="M${px} ${py} L${px + k * .9} ${py + k} L${px + k * .5} ${py + k * .8} L${px + k * .1} ${py + k * 1.15} L${px} ${py + k * .6}Z" fill="${tone(o.snow, -.1)}"/>`; } });
  return s + `</g>`; }
const pine = (x, y, h, c) => { const P = `M${x} ${y - h} L${x + h * .28} ${y - h * .55} L${x + h * .16} ${y - h * .55} L${x + h * .36} ${y - h * .2} L${x + h * .06} ${y - h * .2} L${x + h * .06} ${y} L${x - h * .06} ${y} L${x - h * .06} ${y - h * .2} L${x - h * .36} ${y - h * .2} L${x - h * .16} ${y - h * .55} L${x - h * .28} ${y - h * .55}Z`;
  return `<ellipse cx="${x + h * .22}" cy="${y + 2}" rx="${h * .3}" ry="${h * .05}" fill="#0B0830" opacity=".25"/><path d="${P}" fill="${c}"/><path d="M${x} ${y - h} L${x + h * .28} ${y - h * .55} L${x + h * .16} ${y - h * .55} L${x + h * .36} ${y - h * .2} L${x + h * .06} ${y - h * .2} L${x + h * .06} ${y} L${x} ${y}Z" fill="${tone(c, -.12)}"/><path d="M${x - h * .02} ${y - h * .9} L${x - h * .2} ${y - h * .58} L${x - h * .08} ${y - h * .6}Z" fill="${tone(c, .1)}"/>`; };
const roundTree = (x, y, h, c, t) => { const id = uid('rt'), B = blob(x, y - h * .65, h * .38, 9, .2);
  return `<ellipse cx="${x + h * .2}" cy="${y + 2}" rx="${h * .34}" ry="${h * .06}" fill="#0B0830" opacity=".25"/><path d="${rrect(x - h * .05, y - h * .5, h * .1, h * .5, 3)}" fill="${t}"/><path d="${rrect(x, y - h * .5, h * .05, h * .5, 2)}" fill="${tone(t, -.15)}"/>
    <clipPath id="${id}"><path d="${B}"/></clipPath><path d="${B}" fill="${c}"/><g clip-path="url(#${id})"><circle cx="${x + h * .26}" cy="${y - h * .4}" r="${h * .34}" fill="${tone(c, -.12)}"/></g><path d="${blob(x - h * .1, y - h * .76, h * .2, 8, .3)}" fill="${tone(c, .1)}"/>`; };
const palm = (x, y, h, c, t) => { let p = `<path d="M${x - 5} ${y} Q${x + h * .1} ${y - h * .5} ${x + h * .05} ${y - h} L${x + h * .1} ${y - h} Q${x + h * .16} ${y - h * .5} ${x + 5} ${y}Z" fill="${t}"/>`;
  for (let k = 0; k < 6; k++) { const a = (-150 + k * 50) * Math.PI / 180, L = h * .45, tx = x + h * .08 + Math.cos(a) * L, ty = y - h + Math.sin(a) * L * .6 + L * .25;
    p += `<path d="M${x + h * .08} ${y - h} Q${(x + h * .08 + tx) / 2} ${ty - L * .3} ${tx} ${ty} Q${(x + h * .08 + tx) / 2} ${ty - L * .1} ${x + h * .08} ${y - h + 8}Z" fill="${c}"/>`; } return p; };
const cloud = (x, y, s, c) => { const parts = [[x, y, 40], [x + 36 * s, y + 6, 30], [x - 34 * s, y + 8, 26]], seed = _seed;
  const draw = (col, dx, dy) => { srand(seed); return parts.map(([px, py, r], i) => `<path d="${blob(px + dx, py + dy, r * s, 9 - (i ? 1 : 0), .3)}" fill="${col}"/>`).join(''); };
  const out = draw(tone(c, -.1), 0, 0) + draw(c, -2, -5); srand(seed + 1); return out; };

// composition pieces: cloud banks, crisp foreground bushes/rocks with a lit rim, corals, kelp, fish schools, jellyfish
const litCluster = (pts, col, k = 9) => { const d = (c, dx, dy) => pts.map(([x, y, r]) => `<circle cx="${x + dx}" cy="${y + dy}" r="${r}" fill="${c}"/>`).join(''); return d(tone(col, .14), 0, 0) + d(col, k * .7, k); };
const cloudBank = (x, y, sgn, c) => { const P = []; for (let i = 0; i < 9; i++) P.push([x + sgn * (i * 34 + rr(-10, 10)), y - Math.max(0, 4 - i) * 26 + rr(-10, 10), rr(46, 80) - i * 3]);
  return P.map(([px, py, r]) => `<circle cx="${px}" cy="${py + 8}" r="${r}" fill="${tone(c, -.12)}"/>`).join('') + P.map(([px, py, r]) => `<circle cx="${px - 2}" cy="${py - 2}" r="${r * .94}" fill="${c}"/>`).join(''); };
function bushes(x, sgn, col, n = 8) { const P = []; for (let i = 0; i < n; i++) P.push([x + sgn * rr(-40, 200), EH - rr(-20, 90) + i * 4, rr(50, 110)]); return litCluster(P, col, 10); }
function rocks(x, sgn, col) { let s = ''; for (let i = 0; i < 3; i++) { const cx = x + sgn * (i * 90 + rr(0, 40)), w = rr(90, 160), h = rr(70, 140), by = EH + 10;
    const A = [cx - w / 2, by], Bp = [cx - w * .3, by - h * .8], Cp = [cx + w * .1, by - h], Dp = [cx + w * .45, by - h * .5], E = [cx + w / 2, by];
    s += `<path d="M${A} L${Bp} L${Cp} L${Dp} L${E}Z" fill="${col}"/><path d="M${Bp} L${Cp} L${cx} ${by - h * .45}Z" fill="${tone(col, .16)}"/><path d="M${Cp} L${Dp} L${E} L${cx} ${by - h * .45}Z" fill="${tone(col, -.12)}"/>`; } return s; }
function coral(x, y, h, c) { const kind = Math.floor(rnd() * 3); let s = `<ellipse cx="${x + h * .2}" cy="${y + 4}" rx="${h * .4}" ry="${h * .07}" fill="#062040" opacity=".3"/>`;
  if (kind === 0) { for (let k = -2; k <= 2; k++) { const ex = x + k * h * .18, ey = y - h * (.7 + .25 * (1 - Math.abs(k) / 2)); s += limb(x + k * 4, y, ex, ey, h * .07, h * .05, tone(c, -.12)) + limb(x + k * 4 - 2, y - 3, ex - 2, ey - 2, h * .04, h * .03, c) + `<circle cx="${ex}" cy="${ey}" r="${h * .07}" fill="${tone(c, .12)}"/>`; } }
  else if (kind === 1) s += `<path d="M${x - h * .5} ${y} A${h * .5} ${h * .42} 0 0 1 ${x + h * .5} ${y}Z" fill="${tone(c, -.12)}"/><path d="M${x - h * .44} ${y - 4} A${h * .44} ${h * .36} 0 0 1 ${x + h * .36} ${y - 6}Z" fill="${c}"/>` + [0, 1, 2].map(i => `<path d="M${x - h * .3 + i * h * .2} ${y - h * .08} q${h * .06} ${-h * .14} 0 ${-h * .26}" stroke="${tone(c, -.16)}" stroke-width="${h * .05}" fill="none" stroke-linecap="round"/>`).join('');
  else { for (let k = 0; k < 3; k++) { const fx = x + (k - 1) * h * .3, fy = y - h * rr(.6, .95); s += `<path d="M${x} ${y} Q${(x + fx) / 2 - 10} ${(y + fy) / 2} ${fx} ${fy} Q${(x + fx) / 2 + 14} ${(y + fy) / 2} ${x + 8} ${y}Z" fill="${k === 1 ? c : tone(c, -.12)}"/>`; } }
  return s; }
const kelp = (x, y, h, c) => { const d = `M${x} ${y} C${x - 30} ${y - h * .3} ${x + 30} ${y - h * .6} ${x - 10} ${y - h}`; return `<path d="${d}" stroke="${tone(c, -.15)}" stroke-width="16" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${c}" stroke-width="7" fill="none" stroke-linecap="round" transform="translate(-3 -2)"/>`; };
const fishSchool = (x, y, n, c) => { let s = ''; for (let i = 0; i < n; i++) { const fx = x + rr(-120, 120), fy = y + rr(-50, 50), k = rr(.7, 1.2); s += `<ellipse cx="${fx}" cy="${fy}" rx="${14 * k}" ry="${6 * k}" fill="${c}"/><path d="M${fx - 13 * k} ${fy} L${fx - 22 * k} ${fy - 6 * k} L${fx - 22 * k} ${fy + 6 * k}Z" fill="${c}"/>`; } return s; };
const jelly = (x, y, r, c) => `${glow(x, y, r * 3, c, .45)}${[-.5, -.15, .2, .5].map(k => `<path d="M${x + k * r} ${y} q${r * .2} ${r * .8} 0 ${r * 1.6} t0 ${r * 1.2}" stroke="${tone(c, -.1)}" stroke-width="${r * .12}" fill="none" stroke-linecap="round" opacity=".8"/>`).join('')}<path d="M${x - r} ${y} A${r} ${r * .9} 0 0 1 ${x + r} ${y} Q${x} ${y + r * .25} ${x - r} ${y}Z" fill="${c}"/><path d="M${x - r * .6} ${y - r * .3} A${r * .6} ${r * .5} 0 0 1 ${x + r * .1} ${y - r * .7}" stroke="${tone(c, .25)}" stroke-width="${r * .14}" fill="none" stroke-linecap="round"/>`;

function env(biome, time, seed) {
  const T = TIMES[time]; srand(seed); let s = '';
  const [sk, skd] = linGrad([[0, T.top], [1, T.bot]]); s += skd + `<rect width="${EW}" height="${EH}" fill="url(#${sk})"/>`;
  const space = biome === 'space' || biome === 'moon', under = biome === 'reef' || biome === 'deep';
  if (time === 'night' || space || time === 'alien') s += stars(space ? 160 : 90, [0, 0, EW, EH * .6], { sp: .1 });
  if (!under) { const sx = rr(200, 760), sy = time === 'sunset' ? 330 : rr(90, 200);
    s += `<g opacity=".5">${pool(sx, sy, 150, 150, [T.haze, tone(T.sun, -.05)])}</g><circle cx="${sx}" cy="${sy}" r="${time === 'night' ? 34 : 46}" fill="${T.sun}"/>`;
    if (time === 'night') s += `<circle cx="${sx + 14}" cy="${sy - 8}" r="30" fill="${T.top}" opacity=".0"/><circle cx="${sx - 12}" cy="${sy - 6}" r="7" fill="${tone(T.sun, -.12)}"/>`; }
  if (time === 'day' || time === 'mist') for (let i = 0; i < 3; i++) s += cloud(rr(80, 880), rr(70, 200), rr(.6, 1.1), mix('#FFFFFF', T.haze, .3));
  const B = {   // biome base colours [far, mid, near, ground]
    forest: ['#3A8A6A', '#2A7A4A', '#1E5A3A', '#3D9A4A'], jungle: ['#2A9A7A', '#1E8A4A', '#0E5A3A', '#2FB65A'], desert: ['#E8A86A', '#D9884E', '#C2683A', '#F2C27A'],
    snow: ['#C9D8F0', '#A8BCE0', '#7A94C8', '#F4F8FF'], beach: ['#6AC8E0', '#2CA6C8', '#F2D29A', '#F7DCA8'], reef: ['#1E6A9A', '#2CA6B0', '#FF7A6A', '#E8C89A'],
    deep: ['#0E1A4A', '#14306A', '#0A0A2A', '#1A1450'], city: ['#5A6AA8', '#3A4A88', '#24306A', '#2A2A5A'], space: ['#3A2A8A', '#6A3BC8', '#2A1A5A', '#4A3A9A'],
    moon: ['#A8A8C8', '#8888A8', '#6A6A8A', '#B8B8D0'], cave: ['#4A2A6A', '#3A1A5A', '#1E0E3A', '#5A3A7A'], volcano: ['#8A2A3A', '#6A1E3A', '#3A0E2A', '#5A1E2A'],
    savanna: ['#E8B86A', '#C89A4E', '#8A6A3A', '#F2C86A'], swamp: ['#4A7A5A', '#3A6A4A', '#1E4A3A', '#5A8A4A'], farm: ['#8AC86A', '#6AB84E', '#4A9A3A', '#A8D87A'],
    canyon: ['#E07A4A', '#C25A3A', '#8A3A2A', '#F29A5A'], ice: ['#BFE8FF', '#8AD0F0', '#5AA8D8', '#E8F8FF'], autumn: ['#E8904A', '#C8603A', '#8A3A2A', '#E8A85A'],
    room: ['#5A4AA8', '#3A2A88', '#24186A', '#6A4A3A'], lab: ['#2A8AA8', '#1E6A8A', '#14486A', '#C8D8E8'] }[biome];
  const L = k => at(B[k < .35 ? 0 : k < .7 ? 1 : 2], T, k);
  if (biome === 'room' || biome === 'lab') {
    // interiors: back wall, window with the time-of-day sky, shelf/benches, warm lamp light, floor
    s += `<rect width="${EW}" height="${EH}" fill="${mix(B[0], '#0B0830', T.amb * .5)}"/>` + glow(260, 260, 380, '#FFB060', .3);
    s += `<path d="${rrect(560, 90, 300, 240, 14)}" fill="${tone(B[1], -.1)}"/>` + skd + `<path d="${rrect(576, 106, 268, 208, 8)}" fill="url(#${sk})"/>` + `<rect x="706" y="106" width="10" height="208" fill="${tone(B[1], -.1)}"/>`;
    if (time === 'night') s += stars(20, [580, 110, 840, 300]);
    const lightC = time === 'night' ? '#9AA8FF' : time === 'sunset' ? '#FFB07A' : '#FFF4D0';
    s += `<path d="M576 314 L844 314 L700 ${EH * .78} L420 ${EH * .78}Z" fill="${lightC}" opacity=".12"/>`;
    if (biome === 'room') { s += `<path d="${rrect(66, 136, 260, 300, 10)}" fill="${tone(B[1], -.2)}"/><path d="${rrect(60, 130, 260, 300, 10)}" fill="${tone(B[1], -.06)}"/><path d="${rrect(60, 130, 260, 10, 5)}" fill="${tone(B[1], .1)}"/>`;
      for (let r = 0; r < 3; r++) { s += `<rect x="72" y="${222 + r * 96}" width="236" height="10" fill="${tone(B[1], -.18)}"/>`; for (let i = 0; i < 9; i++) { const bc = ['#FF5A6B', '#3E7BFF', '#FFC23A', '#2CC6B0', '#8A55E8'][(i + r) % 5], bh = 74 - (i * 7 + r * 3) % 14; s += `<path d="${rrect(76 + i * 26, 222 + r * 96 - bh, 20, bh, 4)}" fill="${bc}"/><path d="${rrect(88 + i * 26, 222 + r * 96 - bh, 8, bh, 3)}" fill="${tone(bc, -.14)}"/><rect x="${80 + i * 26}" y="${230 + r * 96 - bh}" width="12" height="5" rx="2" fill="${tone(bc, .2)}"/>`; } }
      s += `<ellipse cx="560" cy="${EH * .9}" rx="230" ry="34" fill="${tone('#C2338F', -.1)}" opacity=".9"/><ellipse cx="556" cy="${EH * .895}" rx="210" ry="27" fill="#E0418C" opacity=".9"/>`;
      s += `<path d="${rrect(380, 380, 340, 26, 10)}" fill="#6A3A22"/><path d="${rrect(380, 376, 340, 20, 10)}" fill="#9A5A36"/><path d="${rrect(390, 378, 160, 6, 3)}" fill="#C27A4A"/><path d="${rrect(400, 406, 20, 120, 8)}" fill="#5A2E1E"/><path d="${rrect(680, 406, 20, 120, 8)}" fill="#4A2216"/>`;
      s += `<path d="M640 376 L650 318 L690 318 L700 376Z" fill="#FFC23A"/><path d="M670 318 L690 318 L700 376 L676 376Z" fill="#E0A020"/><rect x="666" y="300" width="8" height="20" fill="#2A1E3A"/>` + glow(670, 330, 120, '#FFD36B', .35);
      s += `<path d="M820 ${EH * .78} L830 ${EH * .78 - 60} L880 ${EH * .78 - 60} L890 ${EH * .78}Z" fill="#C2602A"/><path d="M856 ${EH * .78 - 60} L880 ${EH * .78 - 60} L890 ${EH * .78} L862 ${EH * .78}Z" fill="#9A4A20"/>` + litCluster([[840, EH * .78 - 90, 26], [870, EH * .78 - 110, 30], [860, EH * .78 - 70, 24]], '#2FA84A', 6); }
    else { for (let i = 0; i < 3; i++) { const fx = 60 + i * 160; s += `<path d="${rrect(fx, 300, 130, 70, 10)}" fill="#C8DCEE"/><path d="${rrect(fx, 300, 130, 64, 10)}" fill="#E8F4FF"/><path d="${rrect(fx + 90, 300, 40, 70, 10)}" fill="#B8CCE0" opacity=".8"/>`;
        s += `<path d="M${fx + 30} 300 L${fx + 45} 250 L${fx + 60} 300Z" fill="#2ED3E6" opacity=".85"/><path d="M${fx + 45} 250 L${fx + 60} 300 L${fx + 50} 300Z" fill="#1EA8C0"/><circle cx="${fx + 40}" cy="285" r="4" fill="#B8F5FF"/>`; }
      s += `<path d="${rrect(40, 372, 520, 30, 10)}" fill="#9AB0C8"/><path d="${rrect(40, 370, 520, 20, 10)}" fill="#C8D8E8"/><rect x="60" y="402" width="20" height="110" fill="#7A90A8"/><rect x="520" y="402" width="20" height="110" fill="#6A8098"/>`;
      s += `<path d="${rrect(620, 400, 200, EH * .78 - 400, 8)}" fill="#1E6A8A"/><path d="${rrect(620, 400, 200, 12, 6)}" fill="#3A9AB8"/><rect x="718" y="400" width="4" height="${EH * .78 - 400}" fill="#14486A"/><circle cx="706" cy="460" r="5" fill="#C8D8E8"/><circle cx="734" cy="460" r="5" fill="#C8D8E8"/>`; }
    s += `<rect y="${EH * .78}" width="${EW}" height="${EH * .22}" fill="${B[3]}"/>` + `<g opacity=".6">${pool(480, EH * .84, 300, 34, [tone(B[3], .08), tone(B[3], .16)])}</g>`;
    s += dust(30, [0, 0, EW, EH], '#FFE8C0', { rmin: 2, rmax: 6, amin: .1, amax: .35 });
    return s; }
  if (under) { const [w, wd] = linGrad([[0, biome === 'deep' ? '#0E1A4A' : '#2AB8D8'], [1, biome === 'deep' ? '#050318' : '#0E4A7A']]); s += wd + `<rect width="${EW}" height="${EH}" fill="url(#${w})"/>`;
    s += `<g filter="url(#b14)" opacity=".25">${[200, 420, 680].map(x => `<path d="M${x} 0 L${x + 80} 0 L${x - 160} ${EH} L${x - 260} ${EH}Z" fill="#CFF8FF"/>`).join('')}</g>`;
    s += ridge(560, 60, at(B[0], T, .3), seed + 1) + ridge(610, 50, at(B[1], T, .6), seed + 2);
    if (biome === 'deep') { s += fishSchool(rr(300, 660), rr(250, 380), 10, '#1E3A7A');
      for (let i = 0; i < 4; i++) s += jelly(rr(100, 860), rr(140, 440), rr(18, 34), ['#FF7FD8', '#7FF0FF', '#C9A8FF', '#FFB07A'][i]);
      s += litCluster([[120, 640, 90], [220, 660, 70], [820, 650, 100], [720, 670, 60]], '#0E1A4A', 8);
      for (let i = 0; i < 14; i++) s += `<circle cx="${rr(60, 900)}" cy="${rr(600, 670)}" r="${rr(2.5, 5)}" fill="#7FF0FF" opacity=".9"/>`; }
    else { s += fishSchool(rr(260, 700), rr(200, 330), 12, at('#FFC23A', T, .5));
      for (let i = 0; i < 4; i++) s += kelp(rr(40, 920), 650, rr(160, 300), at('#2FB65A', T, .6));
      for (let i = 0; i < 9; i++) s += coral(60 + i * 105 + rr(-30, 30), 640 + rr(-10, 12), rr(70, 130), at(['#FF5A8E', '#FFC23A', '#FF7A3D', '#8A55E8', '#2ED3E6'][i % 5], T, .8));
      s += litCluster([[60, 690, 80], [900, 690, 90]], at('#0E5A7A', T, .9), 8); }
    s += dust(40, [0, 0, EW, EH], '#CFF8FF', { rmin: 2, rmax: 8, amin: .15, amax: .5 });
    return s; }
  // outdoor layering
  if (['day', 'sunset', 'mist'].includes(time) && !space) { const cc = time === 'sunset' ? mix('#FFB08A', T.haze, .3) : mix('#FFFFFF', T.haze, .35); s += cloudBank(-30, EH * .5, 1, cc) + cloudBank(EW + 30, EH * .48, -1, cc); }
  const sharp = ['snow', 'volcano', 'ice'].includes(biome);
  s += ridge(EH * .52, sharp ? 170 : 90, L(.1), seed + 1, sharp ? 5 : 6, sharp, { snow: biome === 'snow' || biome === 'ice' ? at('#FFFFFF', T, .2) : null });
  if (biome === 'snow' || biome === 'ice') s += ridge(EH * .52, sharp ? 170 : 90, '#F4F8FF', seed + 1, 5, true).replace('<path', '<path opacity=".0"');
  s += ridge(EH * .62, 70, L(.4), seed + 2, 7, biome === 'canyon');
  if (biome === 'volcano') s += `<path d="M330 ${EH * .62} L460 300 Q480 286 500 300 L630 ${EH * .62}Z" fill="${at('#4A1A3A', T, .5)}"/><path d="M460 300 Q480 286 500 300 L516 320 Q480 310 446 320Z" fill="#FF6A3A"/>` + [0, 1, 2, 3].map(i => `<path d="${blob(490 + i * 26, 260 - i * 50, 26 + i * 12, 9, .3)}" fill="${mix('#6A2A5A', T.haze, i * .15)}"/>`).join('');
  if (biome === 'city') for (let i = 0; i < 14; i++) { const x = i * 70 + rr(-10, 10), h = rr(120, 300), y = EH * .66; const bw = rr(46, 64); s += `<path d="${rrect(x, y - h, bw, h, 4)}" fill="${L(.5)}"/><path d="${rrect(x + bw * .62, y - h, bw * .38, h, 3)}" fill="${tone(L(.5), -.1)}"/><path d="${rrect(x, y - h, bw, 6, 3)}" fill="${tone(L(.5), .12)}"/>`;
    for (let wy = y - h + 16; wy < y - 10; wy += 22) for (let wx = x + 8; wx < x + 42; wx += 16) if (rnd() < (time === 'night' ? .5 : .2)) s += `<rect x="${wx}" y="${wy}" width="8" height="10" rx="2" fill="${time === 'night' ? '#FFD36B' : '#BFE4FF'}"/>`; }
  if (biome === 'space' || biome === 'moon') s += `<circle cx="760" cy="180" r="110" fill="${at('#FF8A5B', T, .5)}"/><ellipse cx="760" cy="180" rx="190" ry="30" fill="none" stroke="${at('#FFC23A', T, .6)}" stroke-width="10"/>`;
  s += ridge(EH * .74, 50, L(.75), seed + 3, 8);
  // mid details per biome
  const g0 = EH * .74;
  for (let i = 0; i < 12; i++) { const x = rr(-20, 980), y = g0 + rr(-10, 30), h = rr(60, 140), c = at(B[1], T, .65), t = at('#5A3A2A', T, .65);
    if (biome === 'forest' || biome === 'snow') s += pine(x, y, h, biome === 'snow' ? at('#2A6A5A', T, .6) : c);
    else if (biome === 'jungle' || biome === 'swamp') s += roundTree(x, y, h * 1.2, c, t);
    else if (biome === 'beach' || biome === 'desert' && i % 4 === 0) s += i % 3 === 0 ? palm(x, y, h, at('#2FB65A', T, .7), t) : '';
    else if (biome === 'savanna' && i % 3 === 0) s += `<path d="${rrect(x - 4, y - h * .6, 8, h * .6, 3)}" fill="${t}"/><path d="M${x - h * .5} ${y - h * .6} Q${x} ${y - h * .95} ${x + h * .5} ${y - h * .6}Z" fill="${at('#4A8A3A', T, .7)}"/>`;
    else if (biome === 'autumn') s += roundTree(x, y, h, at(['#E8603A', '#FFB03A', '#C8402A'][i % 3], T, .7), t);
    else if (biome === 'farm' && i % 2 === 0) s += roundTree(x, y, h * .8, c, t);
    else if (biome === 'cave' || biome === 'ice') s += `<path d="M${x} ${y} L${x + 14} ${y - h * .7} L${x + 28} ${y}Z" fill="${at(biome === 'cave' ? '#8A55E8' : '#BFE8FF', T, .7)}"/><path d="M${x + 14} ${y - h * .7} L${x + 28} ${y} L${x + 18} ${y}Z" fill="${at(biome === 'cave' ? '#C9A8FF' : '#F4FBFF', T, .7)}"/>`;
    else if (biome === 'moon' || biome === 'space') s += `<ellipse cx="${x}" cy="${y + 10}" rx="${h * .3}" ry="${h * .08}" fill="${tone(L(.8), -.12)}"/>`; }
  if (['forest', 'jungle', 'swamp', 'autumn', 'snow', 'farm'].includes(biome)) for (let i = 0; i < 5; i++) { const x = rr(-40, 1000), y = EH * .83 + rr(0, 20), h = rr(170, 240), c = at(biome === 'autumn' ? ['#E8603A', '#FFB03A'][i % 2] : biome === 'snow' ? '#2A6A5A' : B[2], T, .85), t = at('#5A3A2A', T, .85);
    if (Math.abs(x - 480) < 140) continue; s += biome === 'forest' || biome === 'snow' ? pine(x, y, h, c) : roundTree(x, y, h, c, t); }
  if (biome === 'beach') s += `<path d="M0 ${EH * .7} Q480 ${EH * .66} 960 ${EH * .7} L960 ${EH * .76} Q480 ${EH * .72} 0 ${EH * .76}Z" fill="${at('#2CA6C8', T, .6)}"/>`;
  if (biome === 'farm') for (let r = 0; r < 4; r++) s += `<path d="M0 ${g0 + 20 + r * 24} Q480 ${g0 + 10 + r * 24} 960 ${g0 + 20 + r * 24}" stroke="${at('#4A9A3A', T, .8)}" stroke-width="8" fill="none"/>`;
  // ground + stepped light pool
  s += `<path d="M0 ${EH * .8} Q480 ${EH * .76} 960 ${EH * .8} L960 ${EH} L0 ${EH}Z" fill="${at(B[3], T, .9)}"/>`;
  s += `<g opacity=".55">${pool(480, EH * .86, 260, 30, [tone(at(B[3], T, .9), .06), tone(at(B[3], T, .9), .12)])}</g>`;
  if (['forest', 'jungle', 'savanna', 'farm', 'autumn', 'snow', 'swamp'].includes(biome)) { const pc = tone(at(B[3], T, .9), .1); s += `<path d="M380 ${EH} C420 ${EH * .92} 520 ${EH * .9} 470 ${EH * .84} C440 ${EH * .8} 500 ${EH * .79} 520 ${EH * .78} L540 ${EH * .78} C520 ${EH * .8} 480 ${EH * .82} 520 ${EH * .86} C580 ${EH * .92} 560 ${EH * .96} 600 ${EH}Z" fill="${pc}"/>`; }
  // foreground framing (crisp, lit rim)
  const fg = mix(at(B[2], T, 1), '#0B0830', .45);
  if (biome === 'cave') { const rk = mix(B[2], '#0B0830', .3), O = `M140 ${EH} C110 420 250 150 480 140 C710 150 850 420 820 ${EH}Z`;
    for (let i = 0; i < 4; i++) { const cx = [180, 300, 680, 790][i], cy = EH * .84, h = rr(60, 110), cc = ['#C9A8FF', '#7FF0FF', '#FF9AE0', '#7FF0FF'][i]; s += glow(cx, cy - h * .5, h * 1.4, cc, .45) + `<path d="M${cx - 18} ${cy} L${cx} ${cy - h} L${cx + 18} ${cy}Z" fill="${cc}"/><path d="M${cx} ${cy - h} L${cx + 18} ${cy} L${cx + 4} ${cy}Z" fill="${tone(cc, -.18)}"/>`; }
    s += `<path d="M-10 -10 H${EW + 10} V${EH + 10} H-10Z ${O}" fill-rule="evenodd" fill="${tone(rk, .12)}"/><path d="M-10 -10 H${EW + 10} V${EH + 10} H-10Z ${O}" fill-rule="evenodd" fill="${rk}" transform="translate(-8 -10)"/>`;
    for (let i = 0; i < 7; i++) { const x = 250 + i * 75 + rr(-20, 20), y = 150 + Math.abs(i - 3) * 22, h = rr(40, 90); s += `<path d="M${x - 14} ${y - 20} L${x} ${y + h} L${x + 14} ${y - 20}Z" fill="${rk}"/><path d="M${x - 14} ${y - 20} L${x} ${y + h} L${x - 3} ${y - 20}Z" fill="${tone(rk, .12)}"/>`; } }
  const rocky = ['desert', 'canyon', 'moon', 'volcano', 'cave', 'ice', 'space'].includes(biome);
  s += rocky ? rocks(-20, 1, fg) + rocks(EW + 20, -1, fg) : bushes(-60, 1, fg) + bushes(EW + 60, -1, fg);
  // particles
  if (biome === 'snow' || biome === 'ice') s += dust(80, [0, 0, EW, EH], '#FFFFFF', { rmin: 2, rmax: 5, amin: .5, amax: .9, blur: false });
  else if (biome === 'volcano') s += dust(50, [200, 100, 760, 600], '#FF8A3D', { rmin: 2, rmax: 5, amin: .4, amax: .9, blur: false });
  else s += dust(30, [0, 0, EW, EH], '#FFFFFF', { rmin: 2, rmax: 6, amin: .08, amax: .3 });
  if (time === 'mist') s += `<rect y="${EH * .45}" width="${EW}" height="${EH * .4}" fill="${T.haze}" opacity=".35" filter="url(#b22)"/>`;
  const [vg, vgd] = radGrad([[.6, '#000', 0], [1, '#05031F', .45]], .5, .5, .8); s += vgd + `<rect width="${EW}" height="${EH}" fill="url(#${vg})"/>`;
  return s;
}
