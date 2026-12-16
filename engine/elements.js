// Recurring "explainer" elements in the shared style: molecules, atoms, viruses, bacteria, immune cells,
// red blood cells, proteins/antibodies, DNA, planets, cells/neurons. Every builder: (o) -> SVG string drawn around (0,0).
// Rules: no outlines; each ball = base disc + lighter disk to the top-left; thickness = same shape in a darker tone
// shifted down; rims lighter, cores darker; tiny minimal faces (heroFaceMini) only on the "hero" of a group.
const cap = (x1, y1, x2, y2, r, c) => limb(x1, y1, x2, y2, r, r, c);
const ball = (x, y, r, c) => atom(x, y, r, c);
const face = (x, y, r, expr) => expr ? heroFaceMini(x, y, r, expr) : '';
const ring = (n, f) => Array.from({ length: n }, (_, i) => f(i, i / n * Math.PI * 2)).join('');

// ---------- detail helpers (every part = shadow side + lit side + highlight + the shadow it casts) ----------
const hue = (c, d) => { const [H, S, L] = hex2hsl(c); return hsl2hex(H + d, S, L); };
const LIT = [-.6, -.8];                                   // light comes from the upper left
function sball(x, y, r, c, o = {}) { const sh = o.sh ?? .17;  // shaded sphere: shadow base, lit body, highlight disk
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="${tone(c, -sh)}"/><circle cx="${x - r * .1}" cy="${y - r * .13}" r="${r * .86}" fill="${c}"/>` +
    (o.hi === false ? '' : `<circle cx="${x - r * .3}" cy="${y - r * .34}" r="${r * .36}" fill="${tone(c, o.hiAmt ?? .1)}"/>`); }
const castC = (x, y, r, a = .22, k = .2) => `<circle cx="${x + r * k * .6}" cy="${y + r * k}" r="${r}" fill="#1A0A3A" opacity="${a}"/>`;
function stalk(x1, y1, x2, y2, w, c) { const a = Math.atan2(y2 - y1, x2 - x1); let nx = -Math.sin(a), ny = Math.cos(a); if (nx * LIT[0] + ny * LIT[1] < 0) { nx = -nx; ny = -ny; }
  const ox = nx * w * .42, oy = ny * w * .42, p = t => [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t];
  const [ax, ay] = p(.12), [bx, by] = p(.88);
  return cap(x1, y1, x2, y2, w, tone(c, -.1)) + cap(ax + ox, ay + oy, bx + ox, by + oy, w * .42, tone(c, .1)); }

// 1. molecule cluster: every ball its own tone + hue drift, balls cast shadows on the ones behind them
function elMolecule(o) { srand(o.seed); const c = o.col, n = o.n || 6, R = 34, B = [];
  ring(n, (i, a) => { a += .3; const k = Math.sin(a); B.push({ x: Math.cos(a) * R * 1.5, y: Math.sin(a) * R * 1.45, r: R * rr(.93, 1.05), z: -k,
    c: hue(tone(c, (k > .2 ? -.2 : k > -.4 ? -.07 : .05) + rr(-.04, .04)), rr(-12, 12)) }); return ''; });
  B.sort((a, b) => a.z - b.z); let s = '';
  B.forEach((b, i) => { if (i) s += castC(b.x, b.y, b.r, .2); s += sball(b.x, b.y, b.r, b.c, { sh: b.z > .2 ? .14 : .2, hiAmt: b.z > .2 ? .1 : .05 }); });
  s += castC(0, 4, R * .92, .26) + sball(0, 4, R * .92, hue(tone(c, .04), 6));
  if (o.sat) ring(o.sat, (i, a) => { a += .9; const x = Math.cos(a) * R * 2.35, y = Math.sin(a) * R * 2.25, sc = o.sat2 || '#2ED3E6'; s += castC(x, y, R * .55, .25) + sball(x, y, R * .55, hue(sc, rr(-8, 8)), { sh: .14 }); return ''; });
  return s + face(-4, 10, R * 1.05, o.expr); }


// 2. atom: shaded nucleons (own hue each, cast shadows), orbits split into a dim back half and a bright front half
function elAtom(o) { srand(o.seed); const n = o.n || 9, orbits = o.orbits || 3, E = o.e || '#7FF0FF'; let s = '', nuc = [];
  for (let i = 0; i < n; i++) { const a = i * 2.4, rad = 17 * Math.sqrt(i); nuc.push([Math.cos(a) * rad, Math.sin(a) * rad, hue(tone(i % 2 ? o.p || '#FF5A6B' : o.q || '#3E7BFF', rr(-.04, .04)), rr(-8, 8))]); }
  const rot = k => k * 180 / orbits + 20, half = (k, front) => `<path d="M-150 0 A150 46 0 0 ${front ? 0 : 1} 150 0" fill="none" stroke="${o.orb || '#BFD8FF'}" stroke-width="${front ? 5 : 3.5}" opacity="${front ? .6 : .22}" transform="rotate(${rot(k)})"/>`;
  for (let k = 0; k < orbits; k++) s += half(k, false);
  s += glow(0, 0, 100, o.p || '#FF5A6B', .3);
  nuc.reverse().forEach(([x, y, c], i) => s += (i ? castC(x, y, 24, .25) : '') + sball(x, y, 24, c, { sh: .2 }));
  for (let k = 0; k < orbits; k++) { s += half(k, true); const a = rot(k) * Math.PI / 180, t = rr(.3, 2.8), ex = Math.cos(t) * 150, ey = Math.sin(t) * 46, x = ex * Math.cos(a) - ey * Math.sin(a), y = ex * Math.sin(a) + ey * Math.cos(a);
    s += glow(x, y, 32, E, .7) + sball(x, y, 11, E, { sh: .15, hiAmt: .15 }); }
  return s; }

// 3. virus: spikes two-tone (darker on the shadow side), shaded capsid, front knobs on a real sphere with their own
//    cast shadows + perspective shrink; icosahedron is a true 3D solid lit face by face; phage keeps its simple build
function elVirus(o) { srand(o.seed); const c = o.col, R = 70, n = o.n || 12, sp = o.spike || tone(c, -.2), kn = o.knob || '#FFC23A'; let s = '';
  const knob = (x, y, r, k = kn) => sball(x, y, r, hue(tone(k, rr(-.05, .04)), rr(-8, 8)), { sh: .2 });
  if (o.shape === 'phage') { s = cap(0, 30, 0, 120, 12, tone(c, -.25)) + stalk(0, 30, 0, 120, 12, tone(c, -.2)) + ring(6, (i, a) => { const sx = (i - 2.5) * 22; return stalk(sx * .4, 120, sx * 1.6, 160, 4.5, tone(c, -.3)); });
    const hex = r => ring(6, (i, a) => `${i ? 'L' : 'M'}${Math.cos(a + Math.PI / 6) * r} ${Math.sin(a + Math.PI / 6) * r - 40}`) + 'Z';
    return s + `<path d="${hex(68)}" fill="${tone(c, -.15)}" transform="translate(4 7)"/><path d="${hex(68)}" fill="${c}"/><path d="M0 -40 L${Math.cos(-Math.PI / 6) * 68} ${Math.sin(-Math.PI / 6) * 68 - 40} L${Math.cos(Math.PI / 6) * 68} ${Math.sin(Math.PI / 6) * 68 - 40}Z" fill="${tone(c, -.08)}"/><path d="${hex(44)}" fill="${tone(c, .1)}" transform="translate(-8 -8)"/>` + face(0, -38, 58, o.expr); }
  if (o.shape === 'ico') return ico3D(o, R, c, sp, kn, knob);
  // spikes around the rim (behind the body); the ones on the lower right sit in shadow
  ring(n, (i, a) => { a += .2; const k = Math.cos(a) * LIT[0] + Math.sin(a) * LIT[1], L = R * rr(1.26, 1.36), d = k < 0 ? -.1 : .03;
    const x1 = Math.cos(a) * R * .85, y1 = Math.sin(a) * R * .85, x2 = Math.cos(a) * L, y2 = Math.sin(a) * L;
    s += stalk(x1, y1, x2, y2, 6, tone(sp, d)) + (o.shape === 'club' ? cap(x2, y2, Math.cos(a) * (L + R * .1), Math.sin(a) * (L + R * .1), 12, tone(kn, d)) + cap(x2 - 3, y2 - 3, Math.cos(a) * (L + R * .1) - 3, Math.sin(a) * (L + R * .1) - 3, 5, tone(kn, .1)) : knob(x2, y2, 11, tone(kn, d))); return ''; });
  const vc = uid('vc'); s += `<clipPath id="${vc}"><circle r="${R}"/></clipPath>` + sball(0, 0, R, c, { sh: .2, hiAmt: .04 });
  const inner = [];
  if (o.dots) { const P = [], N = 34; for (let i = 0; i < N; i++) { const y = 1 - (i + .5) / N * 2, rad = Math.sqrt(1 - y * y), t = i * 2.39996 + o.seed;
      const p = [Math.cos(t) * rad, y, Math.sin(t) * rad]; if (p[2] > .38) P.push(p); }
    P.sort((a, b) => a[2] - b[2]).forEach(([px, py, pz]) => { const x = px * R * .84, y = py * R * .84, r = R * .14 * (.5 + .5 * pz), tx = x + px * r * .5, ty = y + py * r * .5;
      inner.push(`<ellipse cx="${x + r * .45}" cy="${y + r * .7}" rx="${r * 1.05}" ry="${r * .8}" fill="${tone(c, -.28)}" opacity=".55"/>` + knob(tx, ty, r)); }); }
  else ring(9, (i, a) => { const x = Math.cos(a) * R * .55, y = Math.sin(a) * R * .55; inner.push(`<circle cx="${x + 2}" cy="${y + 3}" r="${R * .1}" fill="${tone(c, -.14)}"/><circle cx="${x}" cy="${y}" r="${R * .085}" fill="${tone(c, .06)}"/>`); return ''; });
  s += `<g clip-path="url(#${vc})">${inner.join('')}<circle cx="${R * .1}" cy="${R * .12}" r="${R * 1.0}" fill="none" stroke="${tone(c, -.14)}" stroke-width="${R * .12}" opacity=".45"/></g>`;
  return s + face(0, 0, R * .8, o.expr); }

function ico3D(o, R, c, sp, kn, knob) { const phi = (1 + Math.sqrt(5)) / 2; let s = '';
  const V0 = [[0, 1, phi], [0, -1, phi], [0, 1, -phi], [0, -1, -phi], [1, phi, 0], [-1, phi, 0], [1, -phi, 0], [-1, -phi, 0], [phi, 0, 1], [-phi, 0, 1], [phi, 0, -1], [-phi, 0, -1]];
  const F = []; for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) for (let k = j + 1; k < 12; k++) { const d = (a, b) => V0[a].reduce((t, v, q) => t + (v - V0[b][q]) ** 2, 0); if (d(i, j) < 4.1 && d(j, k) < 4.1 && d(i, k) < 4.1) F.push([i, j, k]); }
  const ax = o.rx ?? .45, ay = o.ry ?? .55, rot = ([x, y, z]) => { let C = Math.cos(ax), S = Math.sin(ax); [y, z] = [y * C - z * S, y * S + z * C]; C = Math.cos(ay); S = Math.sin(ay); [x, z] = [x * C + z * S, -x * S + z * C]; return [x * R / 1.9, y * R / 1.9, z * R / 1.9]; };
  const V = V0.map(rot), Ln = (() => { const l = [-.45, -.6, .66], m = Math.hypot(...l); return l.map(v => v / m); })();
  const spike = (v, back) => { const [x, y, z] = v, m = Math.hypot(x, y, z), ex = x / m * R * 1.42, ey = y / m * R * 1.42, d = back ? -.14 : (x * Ln[0] + y * Ln[1]) / m > 0 ? .05 : -.06;
    return stalk(x, y, ex, ey, 4.8, tone(sp, d)) + knob(ex, ey, 10, tone(kn, d)); };
  V.forEach(v => { if (v[2] < -R * .15) s += spike(v, true); });
  const vis = F.map(f => { const [a, b, q] = f.map(i => V[i]), u = b.map((t, i) => t - a[i]), w = q.map((t, i) => t - a[i]);
      let nrm = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; const cz = [0, 1, 2].map(i => (a[i] + b[i] + q[i]) / 3);
      if (nrm.reduce((t, v, i) => t + v * cz[i], 0) < 0) nrm = nrm.map(v => -v); const m = Math.hypot(...nrm); nrm = nrm.map(v => v / m);
      return { f, nrm, z: cz[2] }; }).filter(x => x.nrm[2] > 0).sort((a, b) => a.z - b.z);
  vis.forEach(({ f, nrm }) => { const lam = nrm.reduce((t, v, i) => t + v * Ln[i], 0); s += `<path d="M${f.map(i => V[i][0].toFixed(1) + ' ' + V[i][1].toFixed(1)).join(' L')}Z" fill="${hue(tone(c, (lam - .45) * .6), (lam - .5) * 14)}" stroke="${hue(tone(c, (lam - .45) * .6), (lam - .5) * 14)}" stroke-width="1" stroke-linejoin="round"/>`; });
  vis.forEach(({ f, nrm }) => { if (nrm[2] > .25) s += `<path d="M${f.map(i => V[i][0].toFixed(1) + ' ' + V[i][1].toFixed(1)).join(' L')}Z" fill="none" stroke="${tone(c, .28)}" stroke-width="2.6" stroke-linejoin="round" opacity=".55"/>`; });
  V.forEach(v => { if (v[2] >= -R * .15 && v[2] < R * .3) s += spike(v, false); });
  V.forEach(v => { if (v[2] >= R * .3) s += castC(v[0], v[1], 9, .28) + knob(v[0], v[1], 9.5); });
  return s + face(0, 6, R * .6, o.expr); }

// 4. bacteria: three-tone body (shadow band, body, lit stripe + specular), pili two-tone with knobs in several greens,
//    front pili foreshortened with their own shadows on the body
function elBacteria(o) { srand(o.seed); const c = o.col, R = o.r || 36, L = o.L || 110, sp = tone(c, -.28); let s = '';
  const PK = [tone(c, -.4), hue(tone(c, -.32), -14), tone(c, -.5), hue(tone(c, -.36), 10)], pk = () => PK[Math.floor(rnd() * PK.length)];
  const flag = (x, y, dir) => { const d = `M${x} ${y} q${dir * 22} -18 ${dir * 44} 0 t${dir * 44} 0 t${dir * 44} 0`; return `<path d="${d}" stroke="${tone(c, -.3)}" stroke-width="8" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${tone(c, -.12)}" stroke-width="3" fill="none" stroke-linecap="round" transform="translate(-1 -2)"/>`; };
  if (o.kind === 'cocci') { const pts = [[-70, 10], [-24, -6], [22, 6], [68, -8]]; pts.forEach(([x, y], i) => s += (i ? castC(x, y, R + 4, .2) : '') + sball(x, y, R + 4, hue(tone(c, rr(-.04, .04)), rr(-8, 8)), { sh: .2 }));
    return s + face(-24, -6, R * 1.3, o.expr); }
  if (o.kind === 'spiral') { const d = `M-150 0 q37 -50 75 0 t75 0 t75 0 t75 0`; return `<path d="${d}" stroke="${tone(c, -.22)}" stroke-width="${R * 1.1}" fill="none" stroke-linecap="round" transform="translate(0 7)"/><path d="${d}" stroke="${c}" stroke-width="${R * 1.1}" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${tone(c, .12)}" stroke-width="${R * .4}" fill="none" stroke-linecap="round" transform="translate(-3 -7)"/><path d="${d}" stroke="${tone(c, .25)}" stroke-width="${R * .1}" fill="none" stroke-linecap="round" stroke-dasharray="40 60" transform="translate(-4 -10)"/>` + face(-75, -2, R * .8, o.expr); }
  const bend = o.kind === 'vibrio' ? 26 : 0;
  if (o.flag) s += flag(L / 2 + R * .6, 0, 1) + (o.flag > 1 ? flag(-L / 2 - R * .6, 0, -1) : '');
  if (o.pili) { const PER = 2 * L + 2 * Math.PI * R, n = Math.round(PER / 30);
    for (let i = 0; i < n; i++) { let d = (i + rr(-.2, .2)) / n * PER, bx, by, nx, ny;
      if (d < L) { bx = -L / 2 + d; by = -R; nx = 0; ny = -1; } else if ((d -= L) < Math.PI * R) { const a = -Math.PI / 2 + d / R; nx = Math.cos(a); ny = Math.sin(a); bx = L / 2 + nx * R; by = ny * R; }
      else if ((d -= Math.PI * R) < L) { bx = L / 2 - d; by = R; nx = 0; ny = 1; } else { d -= L; const a = Math.PI / 2 + d / R; nx = Math.cos(a); ny = Math.sin(a); bx = -L / 2 + nx * R; by = ny * R; }
      const len = R * rr(.6, .85), x0 = bx - nx * R * .2, y0 = by - ny * R * .2, ox = bx + nx * len, oy = by + ny * len, shade = nx * LIT[0] + ny * LIT[1] < 0 ? -.08 : .04;
      s += stalk(x0, y0, ox, oy, 4, tone(sp, shade)) + sball(ox, oy, rr(10, 13), tone(pk(), shade), { sh: .22 }); } }
  const body = (dy, col, r) => bend ? `<path d="M${-L / 2} ${dy} Q0 ${dy - bend * 2} ${L / 2} ${dy}" stroke="${col}" stroke-width="${r * 2}" fill="none" stroke-linecap="round"/>` : cap(-L / 2, dy, L / 2, dy, r, col);
  s += body(R * .14, tone(c, -.2), R) + body(-R * .06, c, R * .9);
  s += bend ? body(-8, tone(c, .1), R * .5) + body(-12, tone(c, .22), R * .12) : cap(-L / 2 + R * .1, -R * .42, L / 2 - R * .3, -R * .42, R * .3, tone(c, .2)) + cap(-L / 2 + R * .4, -R * .5, -L / 2 + R * 1.6, -R * .5, R * .08, tone(c, .26));
  if (o.pili && !o.expr) { const P = []; for (let i = 0; i < Math.round(L / 32); i++) P.push([rr(-L / 2 - R * .2, L / 2 + R * .2), rr(-.75, .85)]);
    P.sort((a, b) => a[1] - b[1]).forEach(([u, v]) => { const pz = Math.sqrt(1 - v * v), x = u, y = v * R * .82 - R * .04, r = 12 * (.55 + .45 * pz), ty = y + v * R * .5 - 4 * pz, tx = x + 2;
      s += `<ellipse cx="${tx + r * .6}" cy="${ty + r * .9}" rx="${r * 1.1}" ry="${r * .75}" fill="${tone(c, -.26)}" opacity=".5"/>` + stalk(x, y, tx, ty, 3.2, sp) + sball(tx, ty, r, pk(), { sh: .2 }); }); }
  else if (o.spots) for (let i = 0; i < 6; i++) { const x = rr(-L / 2, L / 2), y = rr(-R * .3, R * .5), r = rr(4, 8); if (o.expr && Math.abs(x + L * .1) < R * 1.4) continue; s += `<circle cx="${x + 1.5}" cy="${y + 2}" r="${r}" fill="${tone(c, -.18)}"/><circle cx="${x}" cy="${y}" r="${r}" fill="${o.spots}" opacity=".9"/>`; }
  return s + face(bend ? 0 : -L * .1, bend ? -bend * .8 : 0, R * 1.35, o.expr); }

// 5. immune cells: layered bodies (halo, shadow rim, lit body, inner glow), shaded nuclei and granules, two-tone tendrils
function elImmune(o) { srand(o.seed); const c = o.col, R = 82; let s = '';
  const body = (r, jit, seed) => { srand(seed); const sh = blob(0, 0, r, 9, jit); srand(seed); const lit = blob(-r * .06, -r * .08, r * .86, 9, jit); srand(seed); const glo = blob(-r * .16, -r * .2, r * .55, 9, jit);
    return `<path d="${sh}" fill="${tone(c, -.16)}"/><path d="${lit}" fill="${c}"/><path d="${glo}" fill="${tone(c, .07)}" opacity=".85"/>`; };
  const gran = (n, rad, col) => { let g = ''; for (let i = 0; i < n; i++) { const a = rr(0, 6.28), d = rr(rad * .3, rad), r = rr(4, 8); g += castC(Math.cos(a) * d, Math.sin(a) * d, r, .2) + sball(Math.cos(a) * d, Math.sin(a) * d, r, hue(col, rr(-10, 10)), { sh: .2 }); } return g; };
  if (o.kind === 'dendritic') { const ac = o.acc;
    for (let i = 0; i < 8; i++) { const a = i / 8 * 6.28 + rr(-.25, .25); let x = Math.cos(a) * R * .75, y = Math.sin(a) * R * .75, d = `M${x} ${y}`; const segs = 2 + Math.floor(rr(1, 3));
      for (let k = 0; k < segs; k++) { const step = rr(28, 40), nx = x + Math.cos(a + rr(-.3, .3)) * step, ny = y + Math.sin(a + rr(-.3, .3)) * step, sw = (k % 2 ? 1 : -1) * rr(10, 18); d += ` Q${(x + nx) / 2 - Math.sin(a) * sw} ${(y + ny) / 2 + Math.cos(a) * sw} ${nx} ${ny}`; x = nx; y = ny; }
      const lit = Math.cos(a) * LIT[0] + Math.sin(a) * LIT[1] > 0;
      s += `<path d="${d}" stroke="${tone(ac, -.18)}" stroke-width="18" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${lit ? tone(ac, .08) : ac}" stroke-width="8" fill="none" stroke-linecap="round" transform="translate(-2 -2.5)"/>`; }
    srand(o.seed); s += `<path d="${blob(0, 0, R * 1.14, 8, .22)}" fill="${tone(c, .14)}" opacity=".45"/>` + body(R, .22, o.seed);
    s += `<circle cx="-6" cy="2" r="36" fill="#1A0A3A" opacity=".18"/><circle cx="-12" cy="-4" r="31" fill="#C8104E"/><circle cx="16" cy="8" r="27" fill="#C8104E"/><circle cx="-14" cy="-8" r="27" fill="#FF2E6A"/><circle cx="12" cy="4" r="23" fill="#FF2E6A"/>`;
    s += `<ellipse cx="-6" cy="-10" rx="15" ry="10" fill="#FF8AB0" transform="rotate(-25 -6 -10)"/><circle cx="-14" cy="-15" r="3.5" fill="#FFE0EA"/>`;
    return s + gran(5, R * .7, tone(c, -.2)); }
  if (o.kind === 'macro') s += ring(4, (i, a) => { const ex = Math.cos(a + .5) * R * 1.45, ey = Math.sin(a + .5) * R * 1.35; return cap(Math.cos(a + .5) * R * .6, Math.sin(a + .5) * R * .6, ex, ey, 19, tone(c, -.16)) + cap(Math.cos(a + .5) * R * .6 - 2, Math.sin(a + .5) * R * .6 - 3, ex - 2, ey - 3, 15, c); });
  if (o.kind === 'tcell') s += ring(14, (i, a) => { const x = Math.cos(a) * R * 1.18, y = Math.sin(a) * R * 1.18, d = Math.cos(a) * LIT[0] + Math.sin(a) * LIT[1] < 0 ? -.1 : .04, ac = tone(o.acc || '#FFC23A', d);
    return stalk(Math.cos(a) * R * .9, Math.sin(a) * R * .9, x, y, 5, tone(c, -.2 + d)) + stalk(x, y, x + Math.cos(a - .5) * 13, y + Math.sin(a - .5) * 13, 4, ac) + stalk(x, y, x + Math.cos(a + .5) * 13, y + Math.sin(a + .5) * 13, 4, ac); });
  s += body(R, o.kind === 'macro' ? .3 : .1, o.seed);
  if (o.kind === 'neutro') s += [[-26, 50], [0, 56], [26, 48]].map(([x, y]) => castC(x, y, 13, .2) + sball(x, y, 13, o.acc || tone(c, -.12), { sh: .2 })).join('');
  if (o.kind === 'nk' || o.kind === 'macro') s += gran(7, R * .7, o.acc || tone(c, -.12));
  return s + face(0, -12, R * .7, o.expr || 'neutral'); }

// 6. red blood cells: rim (shadow base, lit rim, top-left highlight arc), concave dent lit on the lower right and
//    shaded on the upper left, each cell its own hue, cells cast shadows on the ones behind
function elRBC(o) { srand(o.seed); const c0 = o.col || '#E8384F'; let s = '';
  const one = (x, y, r, rot, ex, first) => { const c = hue(tone(c0, rr(-.04, .04)), rr(-6, 6)), id = uid('rb');
    return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(1 ${o.tilt || .8})">${first ? '' : `<circle r="${r}" cx="${r * .12}" cy="${r * .22}" fill="#2A0418" opacity=".3"/>`}
    <circle r="${r}" fill="${tone(c, -.2)}" transform="translate(0 ${r * .12})"/><circle r="${r}" fill="${c}"/>
    <clipPath id="${id}"><circle r="${r * .6}"/></clipPath><circle r="${r * .6}" fill="${tone(c, -.08)}"/>
    <g clip-path="url(#${id})"><circle cx="${-r * .14}" cy="${-r * .16}" r="${r * .6}" fill="${tone(c, -.2)}"/><circle cx="${-r * .04}" cy="${-r * .02}" r="${r * .5}" fill="${tone(c, -.12)}"/></g>
    <path d="M${-r * .8} ${-r * .18} A${r * .84} ${r * .84} 0 0 1 ${r * .28} ${-r * .78}" stroke="${tone(c, .14)}" stroke-width="${r * .11}" fill="none" stroke-linecap="round"/>
    <path d="M${-r * .62} ${-r * .34} A${r * .72} ${r * .72} 0 0 1 ${-r * .2} ${-r * .66}" stroke="${tone(c, .28)}" stroke-width="${r * .05}" fill="none" stroke-linecap="round"/></g>` + (ex ? face(x, y - 2, r * .9, ex) : ''); };
  const n = o.n || 3; for (let i = 0; i < n; i++) s += one(i * 92 - (n - 1) * 46, rr(-24, 24), rr(48, 60), rr(-20, 20), i === Math.floor(n / 2) ? o.expr : null, i === 0);
  return s; }

// 7. proteins: arms = shadow rim + lit rim + dark core + core highlight, shaded bumps peeking from behind;
//    enzyme = extruded slab (solid side faces), bevelled top with highlight edge
function elProtein(o) { srand(o.seed); const c = o.col, k = tone(c, -.32); let s = '';
  const arm = (x1, y1, x2, y2, W = 1) => { let a = ''; const _s = W; const A = Math.atan2(y2 - y1, x2 - x1), nx = -Math.sin(A), ny = Math.cos(A), Ln = Math.hypot(x2 - x1, y2 - y1), n = Math.max(3, Math.round(Ln / 26));
    for (let i = 0; i <= n; i++) for (const sg of [-1, 1]) { const t = i / n, x = x1 + (x2 - x1) * t + nx * sg * 21, y = y1 + (y2 - y1) * t + ny * sg * 21; a += sball(x, y, 7.5, hue(tone(k, rr(-.04, .04)), rr(-8, 8)), { sh: .22 }); }
    return a + cap(x1, y1, x2, y2, 23, tone(c, -.14)) + cap(x1 - 2, y1 - 3, x2 - 2, y2 - 3, 20, c) + cap(x1 + 1, y1 + 2, x2 + 1, y2 + 2, 11, k) + cap(x1 + (x2 - x1) * .15 - 3, y1 + (y2 - y1) * .15 - 3, x1 + (x2 - x1) * .8 - 3, y1 + (y2 - y1) * .8 - 3, 3.5, tone(k, .14)); };
  if (o.kind === 'antibody') return arm(0, 10, 0, 110) + arm(0, 10, -78, -70) + arm(0, 10, 78, -70) + castC(0, 10, 24, .25) + sball(0, 10, 24, o.acc) + (o.expr ? face(0, 10, 26, o.expr) : '');
  if (o.kind === 'enzyme') { const tri = `M-92 -50 Q-100 -64 -82 -66 L82 -66 Q100 -64 92 -50 L14 70 Q0 86 -14 70Z`, ac = o.acc;
    s += `<g transform="scale(1.45)">` + arm(-40, 10, -125, 95) + arm(40, 10, 125, 95) + `</g><g transform="translate(0 -10) scale(1.75)">`;
    for (let d = 18; d > 0; d -= 3) s += `<path d="${tri}" fill="${tone(ac, -.3)}" transform="translate(${d * .3} ${d})"/>`;
    s += `<path d="${tri}" fill="${tone(ac, -.1)}"/><path d="${tri}" fill="${ac}" transform="translate(-3 -4) scale(.95)"/><path d="${tri}" fill="${tone(ac, .05)}" opacity=".7" transform="translate(-6 -8) scale(.78)"/>`;
    s += `<path d="M-80 -57 L78 -57" stroke="${tone(ac, .2)}" stroke-width="9" stroke-linecap="round"/><path d="M-70 -57 L-30 -57" stroke="${tone(ac, .34)}" stroke-width="4" stroke-linecap="round"/></g>`;
    return s + face(0, -46, 120, o.expr || 'neutral'); }
  s += `<rect x="-170" y="-26" width="340" height="52" rx="26" fill="${tone(o.acc, -.18)}"/><rect x="-170" y="-30" width="340" height="46" rx="23" fill="${o.acc}"/><rect x="-160" y="-26" width="320" height="12" rx="6" fill="${tone(o.acc, .12)}"/>`;
  return s + stalk(-26, -70, -26, 70, 22, tone(c, -.12)) + stalk(26, -70, 26, 70, 22, c) + (o.expr ? face(0, -60, 34, o.expr) : ''); }

// 8. DNA: backbones two-tone (back strand darker), rungs two-tone with a node at each end, the front strand casts
//    a soft shadow on the rungs; chromosome arms = shadow + lit + bands + highlight, shaded centromere
function elDNA(o) { srand(o.seed); const A = o.a || '#3E7BFF', B = o.b || '#FF5A8E', BP = o.bp || ['#FFC23A', '#2CC6B0', '#FF8A3D', '#8A55E8']; let s = '';
  if (o.kind === 'chromo') { const arm = (rot, col) => `<g transform="rotate(${rot})">${cap(2, 4, 2, -116, 30, tone(col, -.22))}${cap(-3, -3, -3, -122, 28, col)}${[-34, -64, -94].map(y => `<path d="M-30 ${y} Q-3 ${y + 8} 25 ${y}" stroke="${tone(col, -.14)}" stroke-width="9" fill="none" stroke-linecap="round"/>`).join('')}${cap(-14, -14, -14, -108, 7, tone(col, .16))}</g>`;
    return arm(-28, A) + arm(28, A) + arm(152, B) + arm(208, B) + castC(0, 0, 22, .3) + sball(0, 0, 22, o.acc || '#FFC23A') + (o.expr ? face(0, 0, 24, o.expr) : ''); }
  const W = 360, n = 13, amp = 56;
  const strand = (ph) => { let d = ''; for (let i = 0; i <= 60; i++) { const t = i / 60, x = -W / 2 + W * t, y = Math.sin(t * Math.PI * 2.2 + o.ph + ph) * amp; d += (i ? 'L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(1); } return d; };
  const line = (d, col, w, tr = '') => `<path d="${d}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round" ${tr ? `transform="${tr}"` : ''}/>`;
  s += line(strand(Math.PI), tone(B, -.28), 20) + line(strand(Math.PI), tone(B, -.14), 8, 'translate(-1 -4)');
  for (let i = 0; i < n; i++) { const t = (i + .5) / n, x = -W / 2 + W * t, y1 = Math.sin(t * Math.PI * 2.2 + o.ph) * amp, y2 = -y1, m = (y1 + y2) / 2, c1 = BP[i % 4], c2 = BP[(i + 2) % 4];
    s += stalk(x, y1, x, m, 6.5, c1) + stalk(x, m, x, y2, 6.5, tone(c2, -.04)); }
  s += line(strand(0), '#1A0A3A', 20, 'translate(4 7)').replace('/>', ' opacity=".25"/>') + line(strand(0), tone(A, -.12), 20) + line(strand(0), A, 13, 'translate(-1 -2)') + line(strand(0), tone(A, .18), 4, 'translate(-2 -6)');
  return s; }

// 9. space bodies: earth, gas giant (bands), ringed planet, moon (craters), sun (stepped glow), star
function elPlanet(o) { srand(o.seed); const R = 100, id = uid('pc'); let s = `<clipPath id="${id}"><circle r="${R}"/></clipPath>`;
  const shade = `<g clip-path="url(#${id})"><circle cx="${R * .55}" cy="${R * .4}" r="${R * 1.05}" fill="#0B0830" opacity=".38"/><circle cx="${-R * .3}" cy="${-R * .35}" r="${R * .55}" fill="#FFFFFF" opacity=".08"/></g>`;
  if (o.kind === 'sun') return pool(0, 0, R * 1.9, R * 1.9, [.78, .62, .45].map(k => mix(o.col, '#1E1A6A', k))) + glow(0, 0, R * 1.6, o.col, .5) + `<circle r="${R}" fill="${tone(o.col, -.1)}"/><circle cx="-6" cy="-8" r="${R * .9}" fill="${o.col}"/><circle cx="-18" cy="-22" r="${R * .6}" fill="${tone(o.col, .12)}"/>` + (() => { let g = ''; for (let i = 0; i < 9; i++) { const a = rr(0, 6.28), d = rr(10, R * .75); g += `<circle cx="${Math.cos(a) * d}" cy="${Math.sin(a) * d}" r="${rr(6, 14)}" fill="${tone(o.col, rnd() < .5 ? .16 : -.08)}" opacity=".55"/>`; } return g; })() + face(0, 0, R * .7, o.expr);
  s += o.kind === 'earth' ? [1.75, 1.5, 1.28].map((k, i) => `<circle r="${R * k}" fill="#1E3AA8" opacity="${.22 + i * .08}"/>`).join('') : glow(0, 0, R * 1.35, o.atm || '#7FD8FF', .4);
  if (o.kind === 'ringed') s += `<ellipse rx="${R * 1.9}" ry="${R * .42}" fill="none" stroke="${tone(o.ring, -.25)}" stroke-width="22" transform="rotate(-14)"/><ellipse rx="${R * 1.9}" ry="${R * .42}" fill="none" stroke="${tone(o.ring, -.12)}" stroke-width="8" transform="rotate(-14) translate(0 -5)"/>`;
  s += `<circle r="${R}" fill="${o.col}"/><g clip-path="url(#${id})">`;
  if (o.kind === 'earth') { const ld = o.land || '#5FCB4E';
    [[-110, -10, 10, 30], [-60, 46, -10, 26], [70, -60, 130, 22], [80, -18, 130, 22], [-40, -70, -30, 14]].forEach(([x1, y, x2, r]) => s += cap(x1, y + 3, x2, y + 3, r, tone(ld, -.12)) + cap(x1, y - 1, x2 - 3, y - 1, r * .86, ld) + cap(x1 + r * .4, y - r * .45, x1 + (x2 - x1) * .5, y - r * .45, r * .18, tone(ld, .14)));
    for (let i = 0; i < 4; i++) { const x = rr(-60, 70), y = o.expr ? [-75, -52, 48, 70][i] : rr(-70, 80), w = rr(26, 60); const r = rr(9, 13), two = rnd() < .5; s += `<g opacity=".22">${cap(x + 4, y + 7, x + w + 4, y + 7, r, '#061040')}${two ? cap(x + 18, y + 27, x + w + 14, y + 27, 11, '#061040') : ''}</g>` + cap(x, y, x + w, y, r, '#D8DEEA') + cap(x, y - 2, x + w - 2, y - 2, r * .8, '#F2F5FA') + (two ? cap(x + 14, y + 20, x + w + 10, y + 20, 11, '#D8DEEA') + cap(x + 14, y + 18, x + w + 8, y + 18, 8.8, '#F2F5FA') : ''); }
    }
  if (o.kind === 'gas' || o.kind === 'ringed') { for (let i = -5; i <= 5; i++) s += `<path d="M-120 ${i * 20} Q0 ${i * 20 + rr(-10, 10)} 120 ${i * 20}" stroke="${i % 2 ? tone(o.col, .1) : tone(o.col, -.1)}" stroke-width="${rr(8, 18)}" fill="none"/>`; for (let i = 0; i < 4; i++) { const y = rr(-70, 70), x = rr(-80, 10); s += cap(x, y, x + rr(30, 70), y, 3, tone(o.col, .2)).replace(/fill="([^"]+)"/g, 'fill="$1" opacity=".6"'); } if (o.spot) s += `<ellipse cx="33" cy="38" rx="27" ry="15" fill="${tone(o.spot, -.18)}"/><ellipse cx="30" cy="34" rx="25" ry="13" fill="${o.spot}"/><ellipse cx="25" cy="30" rx="12" ry="5" fill="${tone(o.spot, .14)}"/>`; }
  if (o.kind === 'moon') for (let i = 0; i < 7; i++) { const x = rr(-80, 80), y = rr(-80, 80), r = rr(8, 22); const cid = uid('cr'); s += `<clipPath id="${cid}"><circle cx="${x}" cy="${y}" r="${r}"/></clipPath><circle cx="${x}" cy="${y}" r="${r}" fill="${tone(o.col, -.1)}"/><g clip-path="url(#${cid})"><circle cx="${x + r * .3}" cy="${y + r * .35}" r="${r}" fill="${tone(o.col, -.2)}"/></g><path d="M${x - r * .2} ${y + r * .98} A${r} ${r} 0 0 0 ${x + r * .98} ${y + r * .2}" stroke="${tone(o.col, .14)}" stroke-width="${Math.max(2.5, r * .16)}" fill="none" stroke-linecap="round"/>`; }
  if (o.kind === 'earth') s += `<rect x="0" y="${-R}" width="${R}" height="${2 * R}" fill="#0B1E5A" opacity=".18"/>`;
  if (o.kind === 'ringed') s += `<path d="M${-R * 1.9} 0 A${R * 1.9} ${R * .42} 0 0 0 ${R * 1.9} 0" fill="none" stroke="#0B0830" stroke-width="16" opacity=".3" transform="rotate(-14) translate(6 22)"/>`;
  s += `</g>` + (o.kind === 'earth' ? `<circle r="${R + 6}" fill="none" stroke="#0A1238" stroke-width="12"/>` : shade);
  if (o.kind === 'ringed') s += `<path d="M${-R * 1.9} 0 A${R * 1.9} ${R * .42} 0 0 0 ${R * 1.9} 0" fill="none" stroke="${tone(o.ring, -.1)}" stroke-width="22" transform="rotate(-14)"/><path d="M${-R * 1.9} 0 A${R * 1.9} ${R * .42} 0 0 0 ${R * 1.9} 0" fill="none" stroke="${o.ring}" stroke-width="10" transform="rotate(-14) translate(0 -5)"/><path d="M${-R * 1.2} ${R * .33} A${R * 1.9} ${R * .42} 0 0 0 ${-R * .2} ${R * .42}" fill="none" stroke="${tone(o.ring, .2)}" stroke-width="4" stroke-linecap="round" transform="rotate(-14) translate(0 -7)"/>`;
  return s + face(0, 0, R * .6, o.expr); }

// 10. cells: animal cell (banded membrane, nucleus, mitochondria, vesicles) or neuron (soma, dendrites, myelin axon)
function elCell(o) { srand(o.seed); let s = '';
  if (o.kind === 'neuron') { const c = o.col, dk = tone(c, -.15);
    for (let i = 0; i < 6; i++) { const a = -2.4 + i * .75, x = Math.cos(a) * 120, y = Math.sin(a) * 90; const mx = x * .55, my = y * .55 + 10; const tx = x + rr(-30, 30), ty = y - rr(20, 40), ux = x + rr(15, 35) * Math.sign(x || 1), uy = y + rr(-5, 15), lt = tone(c, -.02);
      s += limb(0, 0, mx, my, 22, 11, dk) + limb(mx, my, x, y, 11, 7, dk) + limb(x, y, tx, ty, 7, 5, dk) + limb(x, y, ux, uy, 6, 4, dk) + limb(-2, -3, mx - 2, my - 3, 10, 5, lt) + limb(mx - 2, my - 3, x - 2, y - 3, 5, 3, lt) + limb(x - 1, y - 2, tx - 1, ty - 2, 3, 2, lt); }
    s += limb(0, 0, 210, 70, 14, 10, dk); [60, 110, 160].forEach(t => { const x = t, y = t / 3; s += `<g opacity=".25">${cap(x - 14, y, x + 22, y + 12, 15, '#1A0A3A')}</g>` + stalk(x - 18, y - 6, x + 18, y + 6, 15, o.acc || '#FFC23A'); });
    return s + castC(0, 0, 56, .2) + `<path d="${blob(0, 8, 56, 8, .25)}" fill="${tone(c, -.2)}"/><path d="${blob(0, 0, 56, 8, .25)}" fill="${c}"/><circle cx="-8" cy="-8" r="34" fill="${tone(c, .1)}"/>` + face(0, -4, 44, o.expr || 'curious'); }
  const L = o.layers || ['#FF7FA8', '#D9409A', '#6A1E7A', '#B0309A'], seed = o.seed;
  L.forEach((c, i) => { srand(seed); s += `<path d="${blob(0, 0, 130 - i * 13, 9, .22)}" fill="${c}"/>`; });
  srand(seed); s += `<path d="${blob(0, 0, 130 - L.length * 13, 9, .22)}" fill="${o.inside || '#FF8A6A'}"/>`;
  L.forEach((c, i) => { srand(seed); s += `<path d="${blob(0, 0, 130 - i * 13 - 6, 9, .22)}" fill="none" stroke="${tone(c, .22)}" stroke-width="5" stroke-linecap="round" stroke-dasharray="${60 + i * 25} 700" stroke-dashoffset="${-380 + i * 20}" opacity=".7"/>`; });
  const nc = o.nuc || '#8A55E8', mito = (x1, y1, x2, y2) => `<g opacity=".25">${cap(x1 + 4, y1 + 6, x2 + 4, y2 + 6, 12, '#1A0A3A')}</g>` + stalk(x1, y1, x2, y2, 12, '#FF5A3A') + `<path d="M${x1 + 4} ${y1 + 1} q${(x2 - x1) / 8} 6 ${(x2 - x1) / 4} 0 t${(x2 - x1) / 4} 0 t${(x2 - x1) / 4} 0" stroke="#FFC23A" stroke-width="3" fill="none" stroke-linecap="round" transform="rotate(${Math.atan2(y2 - y1, x2 - x1) * 57.3} ${x1} ${y1})"/>`;
  s += castC(-18, 2, 32, .22) + sball(-18, 2, 32, nc, { sh: .2 }) + castC(-10, 10, 10, .25) + sball(-10, 10, 10, tone(nc, -.25), { sh: .15 });
  s += mito(36, -40, 66, -24) + mito(26, 44, 58, 54);
  for (let i = 0; i < 6; i++) { const x = rr(-70, 70), y = rr(-60, 60), r = rr(4, 8); if (Math.hypot(x + 18, y - 2) > 40) s += castC(x, y, r, .2) + sball(x, y, r, '#FFE07A', { sh: .2 }); }
  return s + face(-16, -4, 38, o.expr); }
