// Scenery kit learned from the reference's jungle / cliff frames. Every piece is smooth round shapes in 3-4 tones.
// trunk: tall column with vertical tone stripes (dark edge, mid, lit strip), bark dashes, flared roots
function trunk(x, yTop, yBot, w, c, o = {}) { const d = tone(c, -.18), l = tone(c, .1), dd = tone(c, -.32); let s = '';
  const R = `M${x - w * .5} ${yTop} L${x + w * .5} ${yTop} L${x + w * .5} ${yBot - w * .55} C${x + w * .55} ${yBot - w * .15} ${x + w * 1.0} ${yBot - w * .05} ${x + w * 1.25} ${yBot}
    L${x - w * 1.25} ${yBot} C${x - w * 1.0} ${yBot - w * .05} ${x - w * .55} ${yBot - w * .15} ${x - w * .5} ${yBot - w * .55} Z`, id = uid('tk');
  s += `<clipPath id="${id}"><path d="${R}"/></clipPath><path d="${R}" fill="${c}"/><g clip-path="url(#${id})">`;
  s += `<rect x="${x + w * .18}" y="${yTop}" width="${w * .34}" height="${yBot - yTop}" fill="${d}"/><rect x="${x + w * .36}" y="${yTop}" width="${w * .2}" height="${yBot - yTop}" fill="${dd}"/>`;
  s += `<rect x="${x - w * .34}" y="${yTop}" width="${w * .16}" height="${yBot - yTop}" fill="${l}"/>`;
  srand(o.seed || Math.round(x)); for (let y = yTop + 40; y < yBot - w; y += rr(70, 130)) { const bx = x + rr(-w * .2, w * .25); s += `<path d="${tube([[bx, y], [bx + w * .18, y]], 4, 4, 4)}" fill="${dd}" opacity=".8"/>`; }
  s += `<path d="M${x - w * 1.3} ${yBot} C${x - w * .6} ${yBot - w * .2} ${x - w * .3} ${yBot - w * .9} ${x - w * .1} ${yBot - w * 1.4} L${x - w * .1} ${yBot}Z" fill="${l}" opacity=".5"/>`;
  return s + `</g>`; }
// hanging vine loop (catenary) with drip tabs
function vineLoop(x1, y1, x2, y2, sag, w, c) { const mx = (x1 + x2) / 2, my = Math.max(y1, y2) + sag; let s = `<path d="M${x1} ${y1} Q${mx} ${my + sag * .6} ${x2} ${y2}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
  s += `<path d="M${x1} ${y1 - w * .2} Q${mx} ${my + sag * .6 - w * .2} ${x2} ${y2 - w * .2}" stroke="${tone(c, .12)}" stroke-width="${w * .3}" fill="none" stroke-linecap="round"/>`;
  const B = t => [(1 - t) ** 2 * x1 + 2 * (1 - t) * t * mx + t * t * x2, (1 - t) ** 2 * y1 + 2 * (1 - t) * t * (my + sag * .6) + t * t * y2];
  for (let t = .12; t < .92; t += .11) { const [px, py] = B(t), L = w * (1 + ((t * 37) % 1) * 1.6); s += `<path d="${tube([[px, py], [px, py + L]], w * .32, w * .3, 4)}" fill="${tone(c, (t * 13) % 1 > .5 ? .1 : -.06)}"/>`; }
  return s; }
// fern stalk with paired leaves
function fern(x, y, h, c, lean = 0) { let s = `<path d="${tube([[x, y], [x + lean * .5, y - h * .5], [x + lean, y - h]], 5, 3, 12)}" fill="${tone(c, -.3)}"/>`;
  for (let i = 1; i < 8; i++) { const t = i / 8, px = x + lean * t, py = y - h * t, L = h * .22 * (1 - t * .6);
    [-1, 1].forEach(sd => s += `<path d="${tube([[px, py], [px + sd * L * .6, py - L * .3], [px + sd * L, py - L * .1]], L * .22, L * .12, 8)}" fill="${sd < 0 ? c : tone(c, .1)}"/>`); }
  return s; }
// climbing round-leaf vine
function leafVine(pts, c, n = 6) { let s = `<path d="${tube(pts, 5, 4, 30)}" fill="${tone(c, -.15)}"/>`;
  for (let i = 1; i <= n; i++) { const k = Math.min(pts.length - 1, Math.floor(i / n * (pts.length - 1))), [x, y] = pts[k], sd = i % 2 ? 1 : -1, r = 26;
    s += `<circle cx="${x + sd * r}" cy="${y - 6}" r="${r}" fill="${i % 3 ? c : tone(c, .1)}"/><circle cx="${x + sd * r * 1.5}" cy="${y - r * .9}" r="${r * .8}" fill="${tone(c, -.08)}"/>`; } return s; }
// flower spike
function flowerSpike(x, y, h, c) { let s = `<path d="${tube([[x, y], [x + 6, y - h]], 4, 3, 8)}" fill="#5A9A3A"/>`; for (let i = 0; i < 4; i++) { const py = y - h * (.4 + i * .17); [-1, 1].forEach(sd => s += `<path d="${tube([[x + 3, py], [x + 3 + sd * 22, py - 14]], 7, 5, 6)}" fill="${i % 2 ? c : tone(c, .1)}"/>`); } return s; }
// big broad leaf plant (fan of leaves)
function broadPlant(x, y, s0, c, n = 5, spread = 140) { let s = ''; for (let i = 0; i < n; i++) { const a = -90 - spread / 2 + spread * i / (n - 1), r = a * Math.PI / 180, L = s0 * (.75 + .25 * Math.sin(i * 2.1)), ex = x + Math.cos(r) * L, ey = y + Math.sin(r) * L;
  s += `<path d="${tube([[x, y], [(x + ex) / 2, (y + ey) / 2 - L * .08], [ex, ey]], L * .16, L * .05, 14)}" fill="${i % 2 ? c : tone(c, .1)}"/><path d="${tube([[x, y], [ex * .92 + x * .08, ey * .92 + y * .08]], 2.5, 1.5, 8)}" fill="${tone(c, -.2)}"/>`; } return s; }
// dotted climbing line (lianas)
function dotted(pts, c, r = 5, step = 22) { let s = '', acc = 0; for (let i = 1; i < pts.length; i++) { const [a, b] = [pts[i - 1], pts[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  for (let d = (step - acc) % step; d < L; d += step) { const t = d / L; s += `<circle cx="${a[0] + (b[0] - a[0]) * t}" cy="${a[1] + (b[1] - a[1]) * t}" r="${r}" fill="${c}"/>`; } acc = (acc + L) % step; } return s; }
// stepped ground terraces
function terraces(y0, cols, w = 1920) { return cols.map((c, i) => { const y = y0 + i * 70; return `<path d="M-100 ${y} C${w * .3} ${y - 40 + i * 6} ${w * .7} ${y + 30 - i * 4} ${w + 100} ${y - 10} L${w + 100} 1200 L-100 1200Z" fill="${c}"/>`; }).join(''); }
// fog band
const fog = (y, h, c, a) => `<rect x="-200" y="${y}" width="2400" height="${h}" fill="${c}" opacity="${a}" filter="url(#b40)"/>`;
// palm tree
function palmT(x, y, h, c, t = 0) { let s = `<path d="${tube([[x, y], [x + h * .12, y - h * .5], [x + h * .05, y - h]], h * .045, h * .03, 16)}" fill="#8A5A3A"/>`;
  for (let i = 0; i < 7; i++) { const a = (-170 + i * 27 + Math.sin(t + i) * 3) * Math.PI / 180, L = h * .45, ex = x + h * .05 + Math.cos(a) * L, ey = y - h + Math.sin(a) * L * .55 + L * .28;
    s += `<path d="${tube([[x + h * .05, y - h], [(x + h * .05 + ex) / 2, (y - h + ey) / 2 - L * .18], [ex, ey]], h * .055, h * .012, 14)}" fill="${i % 2 ? c : tone(c, .1)}"/>`; } return s; }
// tall cliff with vertical banding, plants on top
function cliff(x, y, w, h, c, t = 0) { const id = uid('cf'); let s = ''; const P = `M${x} ${y} C${x + w * .05} ${y - h * .6} ${x + w * .2} ${y - h} ${x + w * .45} ${y - h} C${x + w * .75} ${y - h} ${x + w * .9} ${y - h * .7} ${x + w} ${y}Z`;
  s += `<clipPath id="${id}"><path d="${P}"/></clipPath><path d="${P}" fill="${c}"/><g clip-path="url(#${id})">`;
  for (let i = 0; i < 5; i++) s += `<path d="${tube([[x + w * (.2 + i * .14), y - h * .95], [x + w * (.18 + i * .15), y]], w * .03, w * .05, 8)}" fill="${tone(c, i % 2 ? .07 : -.07)}"/>`;
  s += `<rect x="${x + w * .6}" y="${y - h}" width="${w * .5}" height="${h}" fill="${tone(c, -.1)}" opacity=".6"/></g>`;
  s += `<path d="${scallop(x + w * .45, y - h + 10, w * .32, 40, 6, .2, 0, Math.round(x))}" fill="${tone(c, -.05)}"/>` + palmT(x + w * .4, y - h + 10, h * .35, tone(c, -.12), t);
  return s; }
