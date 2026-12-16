// Animal builder in the shared style (rules learned from the reference's dinosaurs, giraffe, raptors):
// one main body colour; far limbs darker; lighter form shapes on thighs/cheeks; markings (spots/stripes/patches) in a
// brighter or contrasting tone; small eye = dark pupil + coloured iris ring + tiny highlight in a darker socket patch;
// nostril/nose as a coloured ring or dark shape; cream claws/hooves; small bright accent tufts; no outlines.
// Every builder draws facing right with the feet on y = 0, roughly 300px long, and returns SVG.

// detail pass (STYLE-RULES detail rules): every body shape gets a lit top-left rim (shape in a lighter tone, the same
// shape in the base tone shifted down-right on top), heads shade the necks they sit on, limbs/tails are two-tone.
const AD = o => o.detail !== false;
const formLit = (clip, d, C, k = 7) => `<g clip-path="url(#${clip})"><path d="${d}" fill="${tone(C, .12)}"/><path d="${d}" fill="${C}" transform="translate(${k * .7} ${k})"/></g>`;
function aEye(x, y, r, body, iris = '#2ED3E6') {
  return `<ellipse cx="${x}" cy="${y}" rx="${r * 1.9}" ry="${r * 1.6}" fill="${tone(body, -.14)}"/><circle cx="${x + r * .1}" cy="${y}" r="${r}" fill="${iris}"/>
          <circle cx="${x + r * .2}" cy="${y}" r="${r * .6}" fill="#140A30"/><circle cx="${x - r * .25}" cy="${y - r * .35}" r="${r * .22}" fill="#fff"/>`;
}
function marks(kind, clipId, box, col, seed) {
  if (!kind) return ''; srand(seed); const [x0, y0, w, h] = box; let s = '';
  if (kind === 'spots') for (let i = 0; i < 14; i++) { const r = rr(5, 12); s += `<ellipse cx="${x0 + rr(0, w)}" cy="${y0 + rr(0, h * .6)}" rx="${r * 1.25}" ry="${r}" fill="${col}"/>`; }
  if (kind === 'patches') for (let i = 0; i < 12; i++) { srand(seed + i); s += `<path d="${blob(x0 + rr(0, w), y0 + rr(0, h), rr(9, 16), 6, .5)}" fill="${col}"/>`; }
  if (kind === 'stripes') for (let i = 0; i < 8; i++) { const x = x0 + w * (i + .5) / 8; s += `<path d="${rrect(x - 4, y0 - 10, 9, h * .75, 4.5)}" fill="${col}" transform="rotate(${rr(-12, 12)} ${x} ${y0})"/>`; }
  if (kind === 'belly') s += `<ellipse cx="${x0 + w / 2}" cy="${y0 + h}" rx="${w * .42}" ry="${h * .32}" fill="${col}"/>`;
  return `<g clip-path="url(#${clipId})">${s}</g>`;
}

// ---------- eyes: every animal type has its own eye (studied from the reference) ----------
// a simple disc whose mood comes from a LID shape cutting it, in the body's own colour:
//  crescent (mouse: dark crescent moon) · lid (dog: dark half-moon with a flat top) · heavy (elephant: dark lower half
//  under a skin-coloured lid dome) · white (whale/birds: white eye under a lid) · insect (big dark disc, light ring,
//  white dot) · ring (fish: big pale ring, dark pupil) · iris (reptiles/dinosaurs: coloured iris ring in a darker socket)
function animalEye(x, y, r, type, body, iris) {
  const ink = '#1A1030';
  if (type === 'crescent') return `<circle cx="${x}" cy="${y}" r="${r}" fill="${ink}"/><circle cx="${x + r * .42}" cy="${y + r * .42}" r="${r * .8}" fill="${body}"/>`;
  if (type === 'lid') return `<path d="M${x - r} ${y - r * .05} L${x + r} ${y - r * .3} C${x + r * 1.1} ${y + r * 1.25} ${x - r * 1.0} ${y + r * 1.4} ${x - r} ${y - r * .05}Z" fill="${ink}"/>`;
  if (type === 'heavy') return `<path d="M${x - r} ${y} A${r} ${r} 0 0 0 ${x + r} ${y}Z" fill="${tone(body, -.45)}"/><path d="M${x - r * 1.08} ${y + r * .05} A${r * 1.08} ${r * 1.05} 0 0 1 ${x + r * 1.08} ${y + r * .05}Z" fill="${tone(body, .12)}"/>`;
  if (type === 'arc-white') return `<path d="M${x - r * 1.1} ${y + r * .3} Q${x} ${y - r * 1.2} ${x + r * 1.1} ${y + r * .3}" stroke="#FFFFFF" stroke-width="${r * .55}" fill="none" stroke-linecap="round"/>`;
  if (type === 'open') return `<circle cx="${x}" cy="${y}" r="${r}" fill="#FFFFFF"/><circle cx="${x + r * .22}" cy="${y + r * .05}" r="${r * .55}" fill="${ink}"/><circle cx="${x + r * .05}" cy="${y - r * .18}" r="${r * .17}" fill="#FFFFFF"/>`;
  if (type === 'white') return `<circle cx="${x}" cy="${y}" r="${r}" fill="#FFFFFF"/><circle cx="${x + r * .25}" cy="${y + r * .1}" r="${r * .5}" fill="${ink}"/><path d="M${x - r * 1.08} ${y - r * .15} A${r * 1.08} ${r * 1.0} 0 0 1 ${x + r * 1.08} ${y - r * .15}Z" fill="${tone(body, .14)}"/>`;
  if (type === 'insect') return `<circle cx="${x}" cy="${y}" r="${r}" fill="${tone(body, .25)}"/><circle cx="${x}" cy="${y}" r="${r * .72}" fill="#141038"/><circle cx="${x + r * .08}" cy="${y - r * .05}" r="${r * .26}" fill="#FFFFFF"/>`;
  if (type === 'ring') return `<circle cx="${x}" cy="${y}" r="${r}" fill="#D8FFF0"/><ellipse cx="${x + r * .08}" cy="${y}" rx="${r * .62}" ry="${r * .74}" fill="#141030"/><circle cx="${x - r * .2}" cy="${y - r * .3}" r="${r * .18}" fill="#FFFFFF" opacity=".9"/>`;
  return aEye(x, y, r * .55, body, iris);
}

// ---------- canines (dog / fox / wolf): flat angular planes, our own proportions on the reference's construction ----
// light haunch plate + light near legs, darker far legs, a darker saddle on the back, a thick neck rising into a small
// head with tall ears, a darker wedge muzzle (tongue out when happy), a flame tail, a flat-topped half-moon eye.
function canine(o, id) {
  const k = (o.size || 1) * .36, P = (x, y) => `${((x - 500) * k).toFixed(1)} ${((y - 785) * k).toFixed(1)}`, path = (pts, z = 'Z') => 'M' + pts.map(([x, y]) => P(x, y)).join(' L') + z;
  const C = o.col, Cl = o.light || tone(C, .14), Cm = tone(C, -.06), Cd = o.dark || tone(C, -.2), mz = o.muzzle || Cd;
  const cv = (d) => d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (m, x, y) => P(+x, +y));   // map a ref-space path
  let s = '';
  s += `<path d="${cv('M330 450 C240 470 150 540 85 600 C150 625 210 640 245 632 C290 610 330 585 360 560 Z')}" fill="${o.tailCol || Cd}"/>`;
  if (o.tip) s += `<path d="${cv('M85 600 C110 580 135 565 160 556 C170 590 190 615 205 632 C150 630 115 618 85 600 Z')}" fill="${o.tip}"/>`;
  s += `<path d="${cv('M300 590 L440 575 L450 615 L345 700 L405 748 L412 785 L306 785 L262 722 Z')}" fill="${Cd}"/>`;
  s += `<path d="${cv('M640 560 L700 560 L702 752 L745 758 L745 785 L650 785 Z')}" fill="${Cd}"/>`;
  const TORSO = cv('M262 480 C300 420 410 400 560 385 L650 350 L715 410 C735 485 718 560 676 596 L316 596 C262 576 250 530 262 480 Z');
  s += `<clipPath id="t${id}"><path d="${TORSO}"/></clipPath><path d="${TORSO}" fill="${C}"/><g clip-path="url(#t${id})"><path d="${cv('M200 545 L760 545 L760 640 L200 640 Z')}" fill="${Cm}"/><path d="${cv('M650 380 C735 425 742 530 700 600 L650 600 Z')}" fill="${Cm}"/>`;
  if (o.saddle !== false) s += `<path d="${cv('M405 400 L575 380 L525 478 C505 505 482 505 462 478 Z')}" fill="${o.saddle || Cd}"/>`;
  s += `</g>`;
  const NECK = cv('M540 410 C590 345 650 275 708 236 L800 250 L815 300 L790 395 L705 440 Z');
  s += `<path d="${NECK}" fill="${C}"/><path d="${cv('M790 330 L790 395 L705 440 L715 405 C760 390 780 360 790 330 Z')}" fill="${Cm}"/>`;
  s += `<path d="${cv('M778 196 L812 140 C818 134 826 136 826 144 L830 214 Z')}" fill="${Cd}"/><path d="${cv('M728 212 L758 120 C762 110 774 110 776 120 L796 210 Z')}" fill="${C}"/><path d="${cv('M748 204 L762 140 L776 204 Z')}" fill="${o.earIn || Cm}"/>`;
  const HEAD = cv('M705 230 C720 185 800 178 835 230 C845 262 840 292 828 308 L745 320 C718 300 700 268 705 230 Z');
  s += `<path d="${HEAD}" fill="${C}"/>`;
  s += `<path d="${cv('M744 300 C760 260 842 256 902 280 C918 298 906 322 876 332 L812 344 C776 350 746 332 744 300 Z')}" fill="${mz}"/><path d="${cv('M786 334 L874 330 C858 348 826 356 804 354 C792 352 786 344 786 334 Z')}" fill="${tone(mz, -.16)}"/>`;
  if (o.tongue) s += `<path d="${cv('M812 342 C808 370 818 392 836 392 C852 390 852 366 846 342 Z')}" fill="#FF5A7A"/><path d="${cv('M830 340 L832 372')}" stroke="#E0405E" stroke-width="${6 * k * 2.2}" stroke-linecap="round"/>`;
  s += `<circle cx="${P(905, 284).split(' ')[0]}" cy="${P(905, 284).split(' ')[1]}" r="${13 * k}" fill="${o.nose || '#14203A'}"/>`;
  const [ex, ey] = P(784, 240).split(' ').map(Number); s += animalEye(ex, ey, 22 * k, o.eye || 'lid', C);
  s += `<path d="${cv('M335 432 C412 420 452 472 440 528 C430 575 380 615 330 640 L238 748 L282 752 L286 785 L168 785 L172 742 L250 610 C238 560 250 470 335 432 Z')}" fill="${Cl}"/>`;
  s += `<path d="${cv('M598 438 C612 400 690 398 702 445 L702 760 L708 785 L626 785 L614 760 Z')}" fill="${Cl}"/>`;
  return s;
}

// ---------- four-legged mammals (v3, rebuilt from the reference's mouse / dog / elephant) ----------
// Big simple masses, not anatomy: a bean body, a round head, a wedge snout. Near legs and the hip/shoulder plates are
// LIGHTER than the body, far legs DARKER. Legs are plain columns or flat angular shapes (no knobbly joints).
// Eyes are tiny: dot, closed arc or sleepy lid. Ears are big simple shapes with an inner colour.
function mammalEye(x, y, r, style) {
  const ink = '#1A1030';
  if (style === 'arc') return `<path d="M${x - r * 1.2} ${y + r * .3} Q${x} ${y - r * 1.4} ${x + r * 1.2} ${y + r * .3}" stroke="${ink}" stroke-width="${r * .75}" fill="none" stroke-linecap="round"/>`;
  if (style === 'sleepy') return `<path d="M${x - r * 1.1} ${y} A${r * 1.1} ${r * 1.1} 0 0 0 ${x + r * 1.1} ${y}Z" fill="${ink}"/><path d="M${x - r * 1.4} ${y - r * .1} L${x + r * 1.3} ${y - r * .1}" stroke="${ink}" stroke-width="${r * .45}" stroke-linecap="round"/>`;
  return `<circle cx="${x}" cy="${y}" r="${r}" fill="${ink}"/><circle cx="${x - r * .3}" cy="${y - r * .35}" r="${r * .28}" fill="#FFFFFF" opacity=".85"/>`;
}
function quadruped(o, id) {
  const C = o.col, Cd = tone(C, -.2), Cl = tone(C, .1), L = o.leg || 90, bh = o.bodyH || 70, bw = o.bodyW || 170, hr = o.headR || 30;
  const lw = o.legW || Math.max(12, bh * .22), type = o.legType || (L < 45 ? 'tiny' : lw >= 15 ? 'column' : L >= 100 ? 'slim' : 'dog');
  const cy = -L - bh * .42, top = cy + bh * .05;
  let s = '';
  // tail (behind everything)
  const tx = -bw / 2 + 4, ty = cy - bh * .2;
  if (o.tail === 'bushy') { const T = `M${tx + 8} ${ty} C${tx - 40} ${ty - 30} ${tx - 96} ${ty + 6} ${tx - 104} ${ty + 54} C${tx - 70} ${ty + 40} ${tx - 30} ${ty + 34} ${tx + 6} ${ty + 22}Z`;
    s += `<path d="${T}" fill="${tone(C, -.1)}"/><path d="M${tx - 104} ${ty + 54} C${tx - 100} ${ty + 30} ${tx - 84} ${ty + 16} ${tx - 70} ${ty + 12} C${tx - 76} ${ty + 30} ${tx - 84} ${ty + 44} ${tx - 104} ${ty + 54}Z" fill="${o.tip || '#F4F0FF'}"/>`; }
  else if (o.tail === 'long') s += `<path d="M${tx + 4} ${ty} C${tx - 50} ${ty + 10} ${tx - 70} ${ty + 70} ${tx - 120} ${ty + 50}" stroke="${o.tailCol || Cd}" stroke-width="${Math.max(6, lw * .5)}" fill="none" stroke-linecap="round"/>`;
  else if (o.tail === 'tuft') s += `<path d="M${tx + 4} ${ty} C${tx - 20} ${ty + 20} ${tx - 26} ${ty + 50} ${tx - 24} ${ty + 70}" stroke="${Cd}" stroke-width="6" fill="none" stroke-linecap="round"/><path d="${blob(tx - 24, ty + 78, 10, 6, .4)}" fill="${o.tip || tone(C, -.3)}"/>`;
  else s += `<circle cx="${tx - 2}" cy="${ty + 8}" r="${bh * .14}" fill="${o.tip || Cl}"/>`;
  // legs: shape per type; near = light, far = dark
  const foot = (x, w, c) => `<path d="${rrect(x - w * .58, -w * .42, w * 1.16, w * .42, w * .2)}" fill="${o.hoof || tone(c, -.22)}"/>` + (AD(o) ? `<path d="${rrect(x - w * .45, -w * .38, w * .45, w * .12, w * .06)}" fill="${tone(o.hoof || tone(c, -.22), .22)}"/>` : '');
  const leg = (x, near, front) => { const c = near ? Cl : Cd, w = lw * (front ? 1 : 1.1);
    if (type === 'tiny') return `<ellipse cx="${x}" cy="${-lw * .3}" rx="${lw * .75}" ry="${lw * .45}" fill="${o.paw || tone(C, .18)}"/>`;
    if (type === 'column') return `<path d="${rrect(x - w * .62, top, w * 1.24, -top, w * .5)}" fill="${c}"/>` + foot(x, w * 1.24, c);
    if (type === 'slim' || front) { const tw = w * (type === 'slim' ? .95 : 1.05), bw2 = w * .6; return `<path d="M${x - tw} ${top} L${x + tw} ${top} L${x + bw2} -6 Q${x} 0 ${x - bw2} -6Z" fill="${c}"/>` + foot(x, bw2 * 1.6, c); }
    // dog-like hind leg: flat angular haunch -> hock -> foot
    const hx = x - w * 1.6, hy = -L * .38; return `<path d="M${x - w * 1.3} ${top} L${x + w * 1.2} ${top} L${x + w * .2} ${hy} L${hx + w * 1.4} -6 L${hx + w * .2} -6 L${hx - w * .1} ${hy + 6} Z" fill="${c}"/>` + foot(hx + w * .8, w * 1.2, c); };
  const rx = -bw * .3, fx = bw * .3, off = lw * 1.1;
  s += leg(rx + off, false, false) + leg(fx + off, false, true);
  // body: bean, rear rounder, shoulder higher
  const B = `M${-bw / 2} ${cy} C${-bw / 2} ${cy - bh * .62} ${bw * .05} ${cy - bh * .6} ${bw / 2 - bh * .1} ${cy - bh * .45} C${bw / 2 + bh * .3} ${cy - bh * .3} ${bw / 2 + bh * .2} ${cy + bh * .52} ${bw * .2} ${cy + bh * .52} L${-bw * .22} ${cy + bh * .52} C${-bw / 2 - bh * .1} ${cy + bh * .52} ${-bw / 2} ${cy + bh * .3} ${-bw / 2} ${cy}Z`;
  s += `<clipPath id="b${id}"><path d="${B}"/></clipPath><path d="${B}" fill="${C}"/>` + (AD(o) ? formLit(`b${id}`, B, C, 8) : '');
  s += `<g clip-path="url(#b${id})">`;
  if (o.belly) s += `<ellipse cx="${bw * .02}" cy="${cy + bh * .55}" rx="${bw * .42}" ry="${bh * .3}" fill="${o.belly}"/>`;
  s += `<rect x="${-bw}" y="${cy + bh * .32}" width="${bw * 2}" height="${bh}" fill="${tone(C, -.1)}" opacity=".5"/>`;
  s += `</g>`;
  // hip + shoulder plates (lighter), as in the reference
  if (type !== 'tiny') s += `<g clip-path="url(#b${id})"><ellipse cx="${rx - bh * .02}" cy="${cy + bh * .12}" rx="${bh * .42}" ry="${bh * .5}" fill="${Cl}" transform="rotate(-12 ${rx} ${cy})"/><ellipse cx="${fx}" cy="${cy + bh * .16}" rx="${bh * .32}" ry="${bh * .46}" fill="${Cl}" transform="rotate(8 ${fx} ${cy})"/></g>`;
  else s += `<g clip-path="url(#b${id})"><ellipse cx="${-bw * .16}" cy="${cy - bh * .1}" rx="${bh * .28}" ry="${bh * .2}" fill="${tone(C, .14)}" transform="rotate(28 ${-bw * .16} ${cy})"/></g>`;
  s += marks(o.marks, `b${id}`, [-bw / 2, cy - bh * .55, bw, bh * .9], o.markCol || Cd, o.seed);
  if (o.hump) s += `<path d="${blob(-bw * .05, cy - bh * .55, bh * .38, 8, .2)}" fill="${C}"/><path d="${blob(-bw * .08, cy - bh * .62, bh * .2, 8, .2)}" fill="${Cl}"/>`;
  // neck + head
  const nl = o.neck || 20, hx = bw / 2 + hr * .2 + nl * .35, hy = cy - bh * .4 - nl;
  s += `<path d="M${bw / 2 - bh * .5} ${cy - bh * .2} C${bw / 2 - bh * .4} ${cy - bh * .5 - nl * .5} ${hx - hr * .9} ${hy + hr * .2} ${hx - hr * .5} ${hy - hr * .2} L${hx + hr * .5} ${hy + hr * .4} C${hx + hr * .2} ${hy + hr * 1.2} ${bw / 2 + bh * .2} ${cy - bh * .1} ${bw / 2 + bh * .05} ${cy + bh * .2}Z" fill="${C}"/>`;
  if (o.marks === 'patches' && nl > 60) [0.25, .5, .75].forEach(k => s += `<path d="${blob(bw / 2 - bh * .2 + (hx - bw / 2) * k, cy - bh * .3 - (cy - bh * .3 - hy) * k, 9, 6, .5)}" fill="${o.markCol}"/>`);
  if (o.mane) s += `<path d="${blob(hx - hr * .3, hy + hr * .15, hr * 1.5, 12, .3)}" fill="${o.mane}"/><path d="${blob(hx - hr * .2, hy + hr * .05, hr * 1.2, 12, .3)}" fill="${tone(o.mane, .1)}"/>`;
  // ears behind the head
  const ec = o.earCol || Cd, ei = o.earIn || '#FF9AB0';
  if (o.ears === 'pointy') s += `<path d="M${hx - hr * .65} ${hy - hr * .3} L${hx - hr * .35} ${hy - hr * 1.7} L${hx + hr * .1} ${hy - hr * .6}Z" fill="${ec}"/><path d="M${hx - hr * .2} ${hy - hr * .5} L${hx + hr * .1} ${hy - hr * 1.8} L${hx + hr * .5} ${hy - hr * .55}Z" fill="${C}"/><path d="M${hx - hr * .02} ${hy - hr * .7} L${hx + hr * .1} ${hy - hr * 1.4} L${hx + hr * .32} ${hy - hr * .7}Z" fill="${ei}"/>`;
  if (o.ears === 'round') s += `<circle cx="${hx - hr * .45}" cy="${hy - hr * .8}" r="${hr * .42}" fill="${ec}"/><circle cx="${hx + hr * .05}" cy="${hy - hr * .88}" r="${hr * .46}" fill="${C}"/><circle cx="${hx + hr * .08}" cy="${hy - hr * .84}" r="${hr * .26}" fill="${ei}"/>`;
  if (o.ears === 'long') s += `<path d="${rrect(hx - hr * .6, hy - hr * 2.4, hr * .5, hr * 1.9, hr * .25)}" fill="${ec}" transform="rotate(-12 ${hx} ${hy})"/><path d="${rrect(hx - hr * .1, hy - hr * 2.5, hr * .55, hr * 2, hr * .27)}" fill="${C}" transform="rotate(8 ${hx} ${hy})"/><path d="${rrect(hx + hr * .02, hy - hr * 2.3, hr * .28, hr * 1.5, hr * .14)}" fill="${ei}" transform="rotate(8 ${hx} ${hy})"/>`;
  if (o.ears === 'big') s += `<path d="${blob(hx - hr * .9, hy + hr * .1, hr * 1.15, 9, .15)}" fill="${ec}"/>`;
  if (o.horns) s += `<path d="M${hx - hr * .3} ${hy - hr * .7} C${hx - hr * .4} ${hy - hr * 1.6} ${hx + hr * .3} ${hy - hr * 1.9} ${hx + hr * .4} ${hy - hr * 1.5} C${hx + hr * .1} ${hy - hr * 1.4} ${hx} ${hy - hr * 1.0} ${hx + hr * .05} ${hy - hr * .7}Z" fill="${o.horns}"/>`;
  if (o.antlers) s += [[-.1, 0], [-.4, -.5], [-.8, -1]].map(([a, b]) => `<path d="M${hx + hr * a} ${hy - hr * .7 + hr * b * .6} L${hx + hr * (a - .45)} ${hy - hr * (1.3 - b * .6)}" stroke="${o.antlers}" stroke-width="${hr * .2}" stroke-linecap="round"/>`).join('') + `<path d="M${hx - hr * .1} ${hy - hr * .7} C${hx - hr * .3} ${hy - hr * 1.5} ${hx - hr * .8} ${hy - hr * 1.9} ${hx - hr * 1.2} ${hy - hr * 2.2}" stroke="${o.antlers}" stroke-width="${hr * .22}" fill="none" stroke-linecap="round"/>`;
  // head
  srand(o.seed + 3); const HB = blob(hx, hy, hr, 10, .06), sn = o.snout ?? .9;
  if (AD(o)) s += `<g clip-path="url(#b${id})"><ellipse cx="${hx - hr * .2}" cy="${hy + hr * 1.2}" rx="${hr}" ry="${hr * .5}" fill="${tone(C, -.3)}" opacity=".3"/></g>`;
  s += `<clipPath id="h${id}"><path d="${HB}"/></clipPath><path d="${HB}" fill="${C}"/>` + (AD(o) ? formLit(`h${id}`, HB, C, 5) : '');
  const mz = o.muzzle || tone(C, -.06), tipX = hx + hr * (.7 + sn * .75);
  const SN = `M${hx + hr * .1} ${hy - hr * .45} C${hx + hr * .6} ${hy - hr * .4} ${tipX - hr * .2} ${hy - hr * .2} ${tipX} ${hy - hr * .02} C${tipX + hr * .08} ${hy + hr * .3} ${tipX - hr * .3} ${hy + hr * .55} ${hx + hr * .5} ${hy + hr * .6} C${hx + hr * .2} ${hy + hr * .62} ${hx} ${hy + hr * .45} ${hx - hr * .1} ${hy + hr * .25}Z`;
  if (sn > .25) s += `<path d="${SN}" fill="${mz}"/>` + (AD(o) ? `<path d="M${hx + hr * .4} ${hy + hr * .3} C${hx + hr * .8} ${hy + hr * .45} ${tipX - hr * .2} ${hy + hr * .35} ${tipX - hr * .02} ${hy + hr * .2} C${tipX - hr * .1} ${hy + hr * .5} ${hx + hr * .7} ${hy + hr * .62} ${hx + hr * .4} ${hy + hr * .5}Z" fill="${tone(mz, -.12)}"/>` : '');
  if (o.tongue) s += `<path d="M${tipX - hr * .5} ${hy + hr * .5} q${hr * .1} ${hr * .55} ${hr * .32} ${hr * .3} l${-hr * .05} ${-hr * .3}Z" fill="#FF5A7A"/>`;
  if (o.horn) s += `<path d="M${tipX - hr * .3} ${hy - hr * .25} L${tipX - hr * .05} ${hy - hr * 1.3} L${tipX - hr * .65} ${hy - hr * .4}Z" fill="#FFE7B8"/><path d="M${tipX - hr * .3} ${hy - hr * .25} L${tipX - hr * .05} ${hy - hr * 1.3} L${tipX - hr * .2} ${hy - hr * .3}Z" fill="#E8C890"/>`;
  if (o.trunk) { const t0 = [tipX - hr * .4, hy + hr * .1]; s += limb(t0[0], t0[1], t0[0] + hr * .3, t0[1] + hr * 1.1, hr * .38, hr * .3, C) + limb(t0[0] + hr * .3, t0[1] + hr * 1.1, t0[0] - hr * .1, t0[1] + hr * 2.1, hr * .3, hr * .2, C) + limb(t0[0] - hr * .1, t0[1] + hr * 2.1, t0[0] + hr * .25, t0[1] + hr * 2.5, hr * .2, hr * .18, C);
    if (o.tusk) s += `<path d="M${hx + hr * .2} ${hy + hr * .5} Q${hx + hr * .3} ${hy + hr * 1.2} ${hx - hr * .6} ${hy + hr * 1.1} Q${hx + hr * .05} ${hy + hr * .95} ${hx - hr * .1} ${hy + hr * .5}Z" fill="#F8F4EC"/>`; }
  if (o.ears === 'big') { srand(o.seed + 7); s += `<path d="${blob(hx - hr * .72, hy + hr * .05, hr * .82, 9, .15)}" fill="${tone(C, -.14)}"/>`; srand(o.seed + 7); s += `<path d="${blob(hx - hr * .78, hy - hr * .02, hr * .6, 9, .15)}" fill="${tone(C, -.08)}"/>`; }
  if (sn > .25) s += `<ellipse cx="${tipX - hr * .06}" cy="${hy - hr * .02}" rx="${hr * .16}" ry="${hr * .13}" fill="${o.nose || '#1A1030'}"/>`;
  s += animalEye(hx + hr * (.2 + sn * .12), hy - hr * .28, hr * .14, o.eye || 'lid', C);
  if (o.cheek !== false) s += `<ellipse cx="${hx + hr * .1}" cy="${hy + hr * .18}" rx="${hr * .2}" ry="${hr * .12}" fill="#FF7E9E" opacity=".35"/>`;
  s += leg(rx, true, false) + leg(fx, true, true);
  return s;
}

// ---------- birds (v3): bean body + merged round head, lighter belly, teardrop wing with a lit rim, two-tone beak,
// dot eye with a shine, short thick legs. Long-legged birds keep thin legs. ----------
function bird(o, id) {
  const C = o.col, Cd = tone(C, -.18), Cl = tone(C, .12), r = o.r || 60, ly = o.legL || 40, by = -ly - r * .78, lc = o.legCol || '#FF9A3D';
  let s = '';
  const legW = ly > 80 ? 4.5 : 7;
  [[-r * .18, true], [r * .14, false]].forEach(([x, far]) => { const c = far ? tone(lc, -.15) : lc; s += `<path d="M${x} ${by + r * .55} L${x - 2} 0" stroke="${c}" stroke-width="${legW}" stroke-linecap="round"/><path d="M${x - 14} 0 L${x + 12} 0" stroke="${c}" stroke-width="${legW + 1}" stroke-linecap="round"/>`; });
  // tail fan
  [0, 1, 2].forEach(i => { const c = [o.tail || Cd, tone(o.tail || Cd, .1), o.accent || Cl][i];
    s += `<path d="M${-r * .6} ${by - r * .05} C${-r * 1.3} ${by - r * .3 + i * r * .25} ${-r * 1.7} ${by - r * .1 + i * r * .3} ${-r * 1.75} ${by + r * .1 + i * r * .3} C${-r * 1.3} ${by + r * .2 + i * r * .2} ${-r * .9} ${by + r * .25} ${-r * .5} ${by + r * .3}Z" fill="${c}"/>`; });
  // body + head as one bean
  const B = `M${-r * .95} ${by + r * .1} C${-r * 1.0} ${by - r * .7} ${-r * .2} ${by - r * .95} ${r * .25} ${by - r * 1.25} C${r * .6} ${by - r * 1.55} ${r * 1.1} ${by - r * 1.3} ${r * 1.05} ${by - r * .8} C${r * 1.0} ${by - r * .4} ${r * .9} ${by + r * .2} ${r * .55} ${by + r * .55} C${r * .1} ${by + r * .9} ${-r * .8} ${by + r * .7} ${-r * .95} ${by + r * .1}Z`;
  s += `<clipPath id="b${id}"><path d="${B}"/></clipPath><path d="${B}" fill="${C}"/>` + (AD(o) ? formLit(`b${id}`, B, C, 9) : '');
  s += `<g clip-path="url(#b${id})"><ellipse cx="${r * .35}" cy="${by + r * .35}" rx="${r * .6}" ry="${r * .55}" fill="${o.belly || Cl}"/>${AD(o) ? `<ellipse cx="${r * .45}" cy="${by + r * .75}" rx="${r * .8}" ry="${r * .32}" fill="${tone(o.belly || Cl, -.12)}"/>` : ''}</g>`;
  if (o.crest) [0, 1, 2].forEach(i => s += `<path d="M${r * .45 + i * 10} ${by - r * 1.35} Q${r * .3 + i * 16} ${by - r * 1.95} ${r * .55 + i * 14} ${by - r * 2.0} Q${r * .55 + i * 12} ${by - r * 1.6} ${r * .62 + i * 10} ${by - r * 1.3}Z" fill="${i === 1 ? tone(o.crest, .1) : o.crest}"/>`);
  // wing: teardrop with lit rim
  const W = `M${-r * .55} ${by - r * .35} C${-r * .1} ${by - r * .75} ${r * .45} ${by - r * .4} ${r * .3} ${by + r * .1} C${r * .1} ${by + r * .45} ${-r * .5} ${by + r * .4} ${-r * 1.0} ${by + r * .35}Z`, wc = o.wing || Cd;
  s += `<path d="${W}" fill="${tone(wc, .12)}"/><path d="${W}" fill="${wc}" transform="translate(4 6)"/>`;
  const bl = o.beakL || .6, bx = r * 1.0, byk = by - r * .85;
  s += `<path d="M${bx - 6} ${byk - r * .16} L${bx + r * bl} ${byk + r * .02} L${bx - 6} ${byk + r * .2}Z" fill="${o.beak || '#FFB03A'}"/><path d="M${bx - 6} ${byk + r * .04} L${bx + r * bl} ${byk + r * .02} L${bx - 6} ${byk + r * .2}Z" fill="${tone(o.beak || '#FFB03A', -.18)}"/>`;
  s += animalEye(r * .62, by - r * 1.0, r * .16, o.eye || 'open', C) + `<ellipse cx="${r * .66}" cy="${by - r * .7}" rx="${r * .14}" ry="${r * .08}" fill="#FF7E9E" opacity=".35"/>`;
  return s;
}

// ---------- fish (v3): colour bands that follow the form (dark back, body, light belly) with soft wavy edges,
// many spots in 2-3 sizes and tones, a ringed eye (light ring + dark pupil + shine), fins darker with thick ribs ----------
function fish(o, id) {
  const C = o.col, Cd = tone(C, -.25), Cl = tone(C, .14), w = o.w || 150, h = o.h || 70, y = -110, fc = o.fin || tone(C, -.15);
  srand(o.seed || 1); let s = '';
  const finRib = (x1, y1, x2, y2) => `<path d="M${x1} ${y1} L${x2} ${y2}" stroke="${tone(fc, -.15)}" stroke-width="${h * .06}" stroke-linecap="round"/>`;
  s += `<path d="M${-w * .42} ${y} L${-w * .78} ${y - h * .55} Q${-w * .66} ${y} ${-w * .78} ${y + h * .55}Z" fill="${fc}"/>` + finRib(-w * .5, y - h * .1, -w * .72, y - h * .4) + finRib(-w * .5, y + h * .1, -w * .72, y + h * .4);
  s += `<path d="M${-w * .15} ${y - h * .42} C${-w * .05} ${y - h * .95} ${w * .18} ${y - h * .9} ${w * .2} ${y - h * .38}Z" fill="${fc}"/>`;
  const B = `M${-w * .5} ${y} C${-w * .3} ${y - h * .62} ${w * .32} ${y - h * .62} ${w * .5} ${y - h * .02} C${w * .32} ${y + h * .6} ${-w * .3} ${y + h * .6} ${-w * .5} ${y}Z`;
  s += `<clipPath id="b${id}"><path d="${B}"/></clipPath><path d="${B}" fill="${C}"/><g clip-path="url(#b${id})">`;
  let back = `M${-w} ${y - h} L${w} ${y - h} L${w} ${y - h * .22}`; for (let i = 6; i >= 0; i--) back += ` Q${-w * .5 + i * w / 6 + w / 12} ${y - h * (.3 + (i % 2) * .08)} ${-w * .5 + i * w / 6} ${y - h * .22}`;
  s += `<path d="${back} L${-w} ${y - h * .22}Z" fill="${Cd}"/>`;
  let belly = `M${-w} ${y + h} L${w} ${y + h} L${w} ${y + h * .16}`; for (let i = 6; i >= 0; i--) belly += ` Q${-w * .5 + i * w / 6 + w / 12} ${y + h * (.08 + (i % 2) * .08)} ${-w * .5 + i * w / 6} ${y + h * .16}`;
  s += `<path d="${belly} L${-w} ${y + h * .16}Z" fill="${o.belly || '#FFE9A8'}"/><path d="M${-w} ${y + h * .4} L${w} ${y + h * .4} L${w} ${y + h} L${-w} ${y + h}Z" fill="${tone(o.belly || '#FFE9A8', -.1)}" opacity=".7"/>`;
  if (o.stripes) for (let i = 0; i < 3; i++) s += `<path d="${rrect(-w * .25 + i * w * .22, y - h, w * .08, h * 2, 6)}" fill="${o.stripes}"/><path d="${rrect(-w * .25 + i * w * .22 + w * .055, y - h, w * .025, h * 2, 3)}" fill="${tone(o.stripes, -.1)}"/>`;
  const spots = o.spots || tone(C, .16); for (let i = 0; i < 16; i++) { const sx = rr(-w * .42, w * .25), sy = y + rr(-h * .38, h * .1), r = rr(2.5, 7); s += `<circle cx="${sx}" cy="${sy}" r="${r}" fill="${sy < y - h * .22 ? tone(Cd, .1) : i % 4 === 0 ? tone(spots, -.1) : spots}" opacity=".9"/>`; }
  s += `</g>` + (AD(o) ? formLit(`b${id}`, B, 'none', 0).replace(/<g clip.*$/, '') : '');
  s += `<path d="M${w * .02} ${y + h * .06} C${w * .1} ${y + h * .28} ${-w * .06} ${y + h * .44} ${-w * .14} ${y + h * .3}Z" fill="${fc}"/>` + finRib(w * .0, y + h * .12, -w * .1, y + h * .3);
  const ex = w * .3, ey = y - h * .08, er = h * .13;
  s += animalEye(ex, ey, er * 1.25, o.eye || 'ring', C);
  s += `<path d="M${w * .43} ${y + h * .1} Q${w * .47} ${y + h * .16} ${w * .41} ${y + h * .19}" stroke="#2A1238" stroke-width="${h * .05}" fill="none" stroke-linecap="round"/>`;
  return s;
}

// ---------- reptiles & dinosaurs ----------
function theropod(o, id) {
  const C = o.col, Cd = tone(C, -.2), Cl = tone(C, .12);
  let s = `<ellipse cx="0" cy="2" rx="110" ry="10" fill="#000" opacity=".18"/>`;
  s += `<path d="M-40 -130 C-110 -140 -170 -120 -230 -150 C-190 -100 -120 -90 -40 -96Z" fill="${Cd}"/>`;
  s += `<path d="M-30 -110 C-20 -60 -30 -30 -40 -6 L-10 0 L-16 -10 C-6 -40 0 -70 10 -100Z" fill="${tone(C, -.26)}"/>`;
  const B = 'M-60 -120 C-60 -170 10 -190 60 -170 C90 -160 100 -130 90 -100 C70 -76 -10 -70 -60 -120Z';
  s += `<clipPath id="b${id}"><path d="${B}"/></clipPath><path d="${B}" fill="${C}"/>` + (AD(o) ? formLit(`b${id}`, B, C, 9) + `<g clip-path="url(#b${id})"><path d="M-80 -96 C-20 -80 60 -86 100 -110 L100 -60 L-80 -60Z" fill="${Cd}" opacity=".55"/></g>` : '') + marks(o.marks, `b${id}`, [-60, -190, 150, 110], o.markCol || Cl, o.seed);
  s += `<path d="M10 -150 L60 -200 L100 -196 C126 -194 140 -176 140 -160 C140 -146 126 -138 110 -138 L60 -132Z" fill="${C}"/>`;
  s += `<path d="M86 -150 L138 -152 L136 -142 L90 -140Z" fill="${tone(C, -.3)}"/>` + [0, 1, 2, 3].map(i => `<path d="M${96 + i * 10} -151 L${100 + i * 10} -144 L${104 + i * 10} -151Z" fill="#FFF4E0"/>`).join('');
  s += aEye(104, -178, 6, C, o.iris || '#FFC24A') + `<circle cx="134" cy="-176" r="4" fill="${o.nose || '#2ED3E6'}"/>`;
  if (o.crest) s += [0, 1, 2].map(i => `<path d="M${60 + i * 12} -198 Q${54 + i * 14} -220 ${66 + i * 14} -224 Q${66 + i * 12} -210 ${72 + i * 10} -198Z" fill="${o.crest}"/>`).join('');
  s += `<ellipse cx="-10" cy="-120" rx="30" ry="24" fill="${Cl}"/><path d="M-6 -110 C10 -60 0 -30 -6 -6 L24 0 L18 -10 C24 -40 30 -80 24 -110Z" fill="${C}"/>`;
  s += `<path d="M60 -140 L84 -128 L80 -120" stroke="${Cd}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
  s += `<path d="M-14 -4 L-20 2 M-4 -4 L-6 4 M8 -4 L12 3" stroke="#FFE7B8" stroke-width="5" stroke-linecap="round"/>`;
  return s;
}
function lizard(o, id) {
  const C = o.col, Cd = tone(C, -.2), Cl = tone(C, .12), shell = o.shell;
  let s = '';
  const leg = (x, far) => { const c = far ? Cd : Cl; return `<path d="M${x - 12} -40 L${x + 12} -40 L${x + 6} -14 L${x + 18} -4 L${x - 10} -4 L${x - 8} -16Z" fill="${c}"/><ellipse cx="${x + 4}" cy="-4" rx="14" ry="5" fill="${tone(c, -.15)}"/>`; };
  s += leg(-34, true) + leg(56, true);
  const T = `M-60 -44 C-110 -52 -160 -30 -210 -40 C-170 -14 -110 -16 -60 -26Z`; s += `<path d="${T}" fill="${C}"/><path d="M-110 -34 C-150 -32 -180 -32 -205 -39 C-170 -22 -130 -22 -110 -28Z" fill="${Cd}" opacity=".6"/>`;
  if (shell) { const SH = 'M-74 -30 C-74 -112 74 -112 74 -30Z'; s += `<path d="${SH}" fill="${tone(shell, -.15)}" transform="translate(4 6)"/><path d="${SH}" fill="${shell}"/>` + [[-36, -60], [0, -76], [36, -60], [-14, -42], [20, -42]].map(([x, y]) => `<path d="${blob(x + 2, y + 3, 15, 6, .2)}" fill="${tone(shell, -.14)}"/><path d="${blob(x, y, 15, 6, .2)}" fill="${tone(shell, .14)}"/><circle cx="${x - 4}" cy="${y - 5}" r="4" fill="${tone(shell, .28)}"/>`).join('') + `<path d="M-80 -30 L80 -30" stroke="${tone(shell, .3)}" stroke-width="10" stroke-linecap="round"/>`; }
  else { const B = 'M-74 -32 C-74 -76 70 -78 86 -40 C76 -16 -40 -10 -74 -32Z'; s += `<clipPath id="b${id}"><path d="${B}"/></clipPath><path d="${B}" fill="${C}"/>` + (AD(o) ? formLit(`b${id}`, B, C, 6) : '') + `<g clip-path="url(#b${id})"><rect x="-100" y="-30" width="200" height="40" fill="${o.belly || Cl}"/></g>` + marks(o.marks, `b${id}`, [-74, -78, 160, 40], o.markCol || Cl, o.seed); }
  const H = 'M64 -48 C92 -70 136 -66 148 -44 C138 -26 100 -24 70 -30Z';
  s += `<path d="${H}" fill="${C}"/><path d="M80 -34 C100 -30 130 -32 146 -42 C138 -26 100 -24 76 -28Z" fill="${o.belly || Cl}"/>` + animalEye(106, -52, 8, o.eye || 'iris', C, o.iris || '#FFC24A') + `<path d="M118 -36 Q130 -34 142 -40" stroke="#2A1238" stroke-width="3.5" fill="none" stroke-linecap="round"/>`;
  s += leg(-20, false) + leg(70, false);
  return s;
}
function bug(o, id) {
  const C = o.col, Cd = tone(C, -.2), Cl = tone(C, .14);
  let s = '';
  const leg = (x, far, k) => { const c = far ? tone(C, -.3) : tone(C, -.12), kx = x + k * 30; return `<path d="M${x} -44 L${kx} -66 L${kx + k * 16} -2" stroke="${c}" stroke-width="7" fill="none" stroke-linejoin="round" stroke-linecap="round"/><path d="M${x} -46 L${kx - 1} -66" stroke="${tone(c, .2)}" stroke-width="2.5" stroke-linecap="round"/>`; };
  [-4, 30, 54].forEach((x, i) => s += leg(x, true, i - 1));
  if (o.wings) s += `<path d="M-10 -80 C-60 -175 -115 -125 -72 -70Z" fill="${tone(o.wings, -.1)}" opacity=".95"/><path d="M0 -80 C40 -185 105 -135 52 -74Z" fill="${o.wings}" opacity=".95"/><path d="M4 -86 C34 -160 80 -140 60 -110" stroke="${tone(o.wings, .2)}" stroke-width="7" fill="none" stroke-linecap="round" opacity=".8"/>` + (o.wingSpots ? `<circle cx="-62" cy="-112" r="11" fill="${o.wingSpots}"/><circle cx="52" cy="-122" r="12" fill="${o.wingSpots}"/>` : '');
  const seg = (cx, cy, rx, ry, c, sid) => { const P = `M${cx - rx} ${cy} A${rx} ${ry} 0 1 1 ${cx + rx} ${cy} A${rx} ${ry} 0 1 1 ${cx - rx} ${cy}Z`; return `<clipPath id="${sid}"><path d="${P}"/></clipPath><path d="${P}" fill="${tone(c, -.14)}"/><g clip-path="url(#${sid})"><ellipse cx="${cx - rx * .1}" cy="${cy - ry * .14}" rx="${rx * .9}" ry="${ry * .82}" fill="${c}"/><ellipse cx="${cx - rx * .3}" cy="${cy - ry * .45}" rx="${rx * .45}" ry="${ry * .2}" fill="${tone(c, .14)}"/></g>`; };
  s += seg(-30, -58, 52, 34, C, `ab${id}`);
  if (o.dots) s += `<g clip-path="url(#ab${id})">${[[-50, -74], [-30, -52], [-2, -76], [10, -50], [-58, -46]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="${o.dots}"/>`).join('')}</g>`;
  if (o.bands) s += `<g clip-path="url(#ab${id})">${[-52, -28, -4].map(x => `<rect x="${x}" y="-100" width="13" height="90" fill="${o.bands}"/>`).join('')}</g>`;
  s += seg(30, -60, 22, 18, Cd, `th${id}`) + seg(70, -66, 24, 22, C, `hd${id}`);
  s += `<path d="M76 -84 Q86 -114 104 -116 M84 -84 Q102 -104 118 -102" stroke="${Cd}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  s += animalEye(79, -70, 10, 'insect', C);
  [-12, 22, 46].forEach((x, i) => s += leg(x, false, i - 1));
  return s;
}

// ---------- giraffe (detailed, v3): upper legs are part of the body (same colour, spots continue onto them) and only the
// lower legs change tone, so legs grow out of the torso; neck curves smoothly into the chest; far legs darker and plain;
// cream socks, wedge hooves; small dark eye with a glint inside a darker ring (no white, no lashes); tufted horns; brush
// tail. Built in a 1920x1080 study space, then scaled. ----------
function giraffe(o, id) {
  const k = (o.size || 1) * .42, X = x => +((x - 950) * k).toFixed(1), Y = y => +((y - 935) * k).toFixed(1);
  const cv = d => d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (m, x, y) => `${X(+x)} ${Y(+y)}`);
  const C = o.col || '#FBAE3C', Cn = o.legCol || tone(C, -.07), Cd = o.dark || '#C24A22', sp1 = o.spot || '#C8323A', sp2 = o.spot2 || '#EE5A2C';
  const belly = o.belly || tone(C, .12), mane = o.mane || '#8E1C40', hoof = o.hoof || '#1F6A45', sock = o.sock || '#FFE3B0';
  const cap = (a, b, w1, w2, col) => limb(X(a[0]), Y(a[1]), X(b[0]), Y(b[1]), w1 * k, w2 * k, col);
  const hoofAt = (x, y, near) => { const w = 20 * k, hx = X(x), hy = Y(y), hc = near ? tone(hoof, .08) : tone(hoof, -.06);
    return `<path d="M${hx - w * .85} ${hy} L${hx + w * 1.2} ${hy} L${hx + w * .6} ${hy - w * .85} L${hx - w * .6} ${hy - w * .85}Z" fill="${hc}" stroke="${hc}" stroke-width="${w * .35}" stroke-linejoin="round"/><path d="M${hx + w * .15} ${hy} L${hx + w * 1.2} ${hy} L${hx + w * .6} ${hy - w * .85}Z" fill="${tone(hc, .2)}" stroke="${tone(hc, .2)}" stroke-width="${w * .25}" stroke-linejoin="round"/>`; };
  let s = '';
  // tail: thin curve ending in a ragged brush
  s += `<path d="${cv('M1104 562 C1150 600 1168 668 1212 676')}" stroke="${C}" stroke-width="${7 * k * 2}" fill="none" stroke-linecap="round"/>`;
  s += `<path d="${cv('M1206 668 C1222 652 1248 650 1262 656 L1252 664 C1266 664 1278 670 1282 678 L1266 680 C1276 688 1278 698 1272 704 L1258 694 C1256 706 1246 712 1236 712 C1222 704 1206 690 1206 668 Z')}" fill="${mane}"/>`;
  // far legs: dark, plain, jointed
  s += cap([850, 612], [858, 778], 25, 18, Cd) + cap([858, 778], [846, 892], 17, 14, Cd) + cap([846, 885], [846, 900], 14, 14, tone(sock, -.35)) + hoofAt(846, 908, false);
  s += cap([1012, 632], [1062, 778], 26, 18, Cd) + cap([1062, 778], [1006, 892], 17, 14, Cd) + cap([1006, 885], [1004, 900], 14, 14, tone(sock, -.35)) + hoofAt(1004, 908, false);
  // mane strip behind the neck
  s += `<path d="${cv('M748 206 C782 316 838 432 924 506')}" stroke="${mane}" stroke-width="${11 * k * 2}" fill="none" stroke-linecap="round" transform="translate(${7 * k} ${-3 * k})"/>`;
  // lower near legs (drawn before the upper legs so the rounded upper ends overlap them at the joint)
  s += cap([830, 772], [868, 884], 19, 15, Cn) + cap([868, 880], [870, 900], 15, 15, sock) + hoofAt(872, 908, true);
  s += cap([1136, 790], [1124, 884], 19, 15, Cn) + cap([1124, 880], [1124, 900], 15, 15, sock) + hoofAt(1126, 908, true);
  // body: torso + neck in one smooth shape, plus the near upper legs in the body colour
  const BODY = cv('M686 238 C690 212 722 194 750 200 C784 318 842 440 930 514 C990 498 1070 506 1102 538 C1126 562 1124 612 1104 640 C1070 660 1000 664 960 660 L882 660 C846 656 820 636 816 610 C808 520 742 380 686 238 Z');
  const UL = [[[870, 612], [832, 772], 33, 21], [[1080, 600], [1136, 790], 38, 21]];
  const ULP = UL.map(([a, b, w1, w2]) => cap(a, b, w1, w2, C)).join('');
  s += `<clipPath id="g${id}"><path d="${BODY}"/>${UL.map(([a, b, w1, w2]) => { const t = limb(X(a[0]), Y(a[1]), X(b[0]), Y(b[1]), w1 * k, w2 * k, '#000'); return t; }).join('').replace(/fill="#000"/g, '')}</clipPath>`;
  s += `<path d="${BODY}" fill="${C}"/>${ULP}`;
  s += `<g clip-path="url(#g${id})"><path d="${cv('M860 628 C900 640 1000 642 1070 628 L1070 670 L860 670 Z')}" fill="${belly}"/>`;
  // spots: big on the body, smaller on the upper legs and up the neck, two reds
  srand(o.seed || 7); const pts = [];
  for (let y = 534; y < 625; y += 54) for (let x = 868; x < 1100; x += 64) pts.push([x + rr(-8, 8) + (Math.round(y / 54) % 2) * 30, y + rr(-6, 6), rr(19, 24), 0]);
  for (let t = 0, i = 0; t < .92; t += .08, i++) { const nx = 905 - (905 - 718) * t, ny = 515 - (515 - 228) * t, sd = i % 2 ? 1 : -1; pts.push([nx + sd * (17 - 9 * t) + 4, ny + rr(-5, 5), 19 - 10 * t, 0]); }
  [[862, 662, 12], [848, 708, 10], [1098, 662, 13], [1112, 708, 11]].forEach(([x, y, r]) => pts.push([x, y, r, 1]));
  pts.forEach(([x, y, r, leg], i) => { srand((o.seed || 7) * 31 + i); s += `<path d="${blob(X(x), Y(y), r * k * 1.05, 7, .45)}" fill="${leg || i % 5 === 2 ? sp2 : sp1}"/>`; });
  s += `</g>`;
  // head
  s += `<circle cx="${X(688)}" cy="${Y(150)}" r="${11 * k * 1.3}" fill="${mane}"/><circle cx="${X(718)}" cy="${Y(144)}" r="${11 * k * 1.3}" fill="${mane}"/>` + cap([694, 178], [690, 154], 9, 8, tone(C, -.04)) + cap([716, 172], [718, 150], 9, 8, C);
  s += `<path d="${cv('M688 186 C672 164 676 142 686 150 C696 160 702 176 700 190 Z')}" fill="${tone(C, -.16)}"/>`;
  const HEAD = cv('M690 176 C730 160 768 184 762 214 C754 238 716 254 674 264 C652 268 640 254 648 238 C660 220 672 196 690 176 Z');
  s += `<path d="${HEAD}" fill="${C}"/>`;
  [[714, 194, 9], [736, 184, 6], [690, 226, 7], [740, 226, 7]].forEach(([x, y, r], i) => { srand(i + 11); s += `<path d="${blob(X(x), Y(y), r * k * 1.2, 6, .4)}" fill="${tone(C, -.1)}"/>`; });
  s += `<path d="${cv('M742 186 C766 156 800 150 798 166 C794 188 770 200 744 196 Z')}" fill="${tone(C, -.04)}"/><path d="${cv('M752 186 C770 168 786 166 784 174 C780 186 768 192 754 192 Z')}" fill="${tone(C, -.16)}"/>`;
  s += `<ellipse cx="${X(654)}" cy="${Y(246)}" rx="${6 * k * 1.3}" ry="${7 * k * 1.3}" fill="#2A3A7A"/><path d="${cv('M660 260 Q672 262 682 254')}" stroke="${mane}" stroke-width="${6 * k * 2}" fill="none" stroke-linecap="round"/>`;
  const ex = X(712), ey = Y(208), er = 8 * k * 1.25;
  s += `<circle cx="${ex}" cy="${ey}" r="${er * 1.6}" fill="${tone(C, -.12)}"/><circle cx="${ex}" cy="${ey}" r="${er}" fill="#1E2A5A"/><circle cx="${ex - er * .25}" cy="${ey - er * .25}" r="${er * .32}" fill="#FFFFFF"/>`;
  return s;
}


// round-capped outline around a sampled centre line: every tube/ribbon end is a half-circle, never a flat cut
function capOutline(S, W) { const N = S.length - 1, L = [], R = [], dir = i => { const a = S[Math.max(0, i - 1)], b = S[Math.min(N, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy) || 1; return [dx / m, dy / m]; };
  S.forEach((p, i) => { const [fx, fy] = dir(i), w = W[i]; L.push([p[0] - fy * w, p[1] + fx * w]); R.push([p[0] + fy * w, p[1] - fx * w]); });
  const cap = (i, back) => { const [fx, fy] = dir(i), w = W[i], c = S[i], pts = []; for (let j = 1; j < 6; j++) { const t = j / 6 * Math.PI, ca = Math.cos(t), sa = Math.sin(t), sg = back ? -1 : 1;
      pts.push([c[0] + w * (sg * -fy * ca + sg * fx * sa), c[1] + w * (sg * fx * ca + sg * fy * sa)]); } return pts; };
  return smoothClosed([...L, ...cap(N, false), ...R.reverse(), ...cap(0, true)]); }
// ---------- shared: map a study crop (facing left in the reference) into builder space facing right ----------
function studySpace(cx, gy, k, mirror = true) { const X = x => +(((mirror ? cx - x : x - cx)) * k).toFixed(1), Y = y => +((y - gy) * k).toFixed(1);
  return { X, Y, cv: d => d.replace(/(-?\d+(?:\.\d+)?) (-?\d+(?:\.\d+)?)/g, (m, x, y) => `${X(+x)} ${Y(+y)}`) }; }
// tapered ribbon along a cubic bezier (trunks, tails, necks): width w0 at the start -> w1 at the end
function ribbon(p0, c1, c2, p1, w0, w1) { const S = [], W = [], N = 18, B = (t, a, b, c, d) => (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t * t * c + t ** 3 * d;
  for (let i = 0; i <= N; i++) { const t = i / N; S.push([B(t, p0[0], c1[0], c2[0], p1[0]), B(t, p0[1], c1[1], c2[1], p1[1])]); W.push(w0 + (w1 - w0) * t); }
  return capOutline(S, W); }

// ---------- elephant (detailed): dome body with the head merged in, big darker ear flap, near legs = tall lighter
// arches rising high into the body, far legs darker, thin tapering trunk with a curl, tusk, heavy-lid eye, thin tail ----------
function elephant(o, id) {
  const k = (o.size || 1) * .42, { X, Y, cv } = studySpace(450, 716, k), C = o.col || '#3399FF', Cl = o.light || tone(C, .1), Cd = o.dark || tone(C, -.14), Ce = o.ear || tone(C, -.2);
  const P = (x, y) => [X(x), Y(y)]; let s = '';
  s += `<path d="${ribbon(P(790, 262), P(836, 330), P(832, 450), P(806, 522), 7 * k, 5 * k)}" fill="${C}"/><path d="${blob(X(806), Y(528), 9 * k, 6, .4)}" fill="${Cd}"/>`;
  s += `<path d="${cv('M300 430 L366 430 L360 560 C356 620 372 670 380 700 C382 716 370 720 354 720 L300 720 C292 690 306 620 304 560 Z')}" fill="${Cd}"/><path d="${cv('M548 560 L616 560 C620 620 640 670 648 700 C650 716 638 720 624 720 L566 720 C560 690 556 640 548 560 Z')}" fill="${Cd}"/>`;
  
  const BODY = cv('M150 205 C152 120 212 74 288 76 C320 76 342 66 372 52 C420 34 520 36 600 64 C700 100 770 170 790 280 C806 382 760 522 680 562 L420 582 C340 572 290 502 290 422 C228 332 160 300 150 200 Z');
  s += `<clipPath id="e${id}"><path d="${BODY}"/></clipPath><path d="${BODY}" fill="${C}"/>` + (AD(o) ? `<g clip-path="url(#e${id})"><path d="${BODY}" fill="${tone(C, .08)}"/><path d="${BODY}" fill="${C}" transform="translate(${-8 * k} ${10 * k})"/></g>` : '');
  s += `<path d="${ribbon(P(176, 222), P(138, 310), P(160, 410), P(186, 478), 30 * k, 18 * k)}" fill="${C}"/><path d="${ribbon(P(186, 476), P(214, 548), P(196, 600), P(132, 640), 18 * k, 9 * k)}" fill="${C}"/>`;
  s += `<path d="${cv('M330 122 C350 52 470 32 542 62 C602 92 622 202 592 242 C562 272 422 292 362 252 C332 222 320 162 330 122 Z')}" fill="${Ce}"/>`;
  if (AD(o)) s += `<path d="${cv('M352 126 C372 74 462 60 520 82 C470 78 400 92 352 126 Z')}" fill="${tone(Ce, .1)}"/>`;
  s += `<path d="${cv('M236 212 C250 262 210 306 120 306 C96 306 84 296 92 290 C160 290 200 260 200 216 Z')}" fill="#F8F4EC"/><path d="${cv('M236 212 C246 252 220 286 170 300 C206 280 222 250 220 214 Z')}" fill="#E4DCD0"/>`;
  s += animalEye(X(240), Y(160), 20 * k, 'heavy', C);
  s += `<path d="${cv('M366 336 C374 286 470 284 488 336 C494 420 470 500 452 560 C440 610 444 660 452 700 C454 716 442 720 430 720 L336 720 C326 700 334 650 338 600 C346 520 358 420 366 336 Z')}" fill="${Cl}"/><path d="${cv('M588 326 C598 284 706 284 724 340 C734 420 714 500 702 560 C694 620 708 660 716 700 C718 716 708 720 696 720 L604 720 C594 700 604 650 606 600 C608 520 582 420 588 326 Z')}" fill="${Cl}"/>`;
  
  return s;
}

// ---------- mouse (detailed): egg body with a big round rump, wedge head, darker far ear behind, near ear with a pink
// inside, crescent eye, darker cheek patch, lighter hip highlight, thin darker front leg, pink toe paws, thick pink tail ----------
function mouse(o, id) {
  const k = (o.size || 1) * .42, { X, Y, cv } = studySpace(340, 555, k), C = o.col || '#D08CFF', Cd = tone(C, -.14), pink = o.pink || '#FF8FA8', tail = o.tail || '#FF5A9A';
  const P = (x, y) => [X(x), Y(y)]; let s = '';
  s += `<path d="${ribbon(P(600, 450), P(700, 420), P(800, 400), P(900, 418), 12 * k, 9 * k)}" fill="${tail}"/>`;
  s += `<path d="${blob(X(298), Y(70), 62 * k, 9, .1)}" fill="${tone(C, -.24)}"/>`;
  s += `<path d="${cv('M248 520 C240 470 250 400 262 370 L292 380 C292 430 290 480 296 528 Z')}" fill="${tone(C, -.3)}"/><ellipse cx="${X(268)}" cy="${Y(536)}" rx="${22 * k}" ry="${14 * k}" fill="${tone(pink, -.12)}"/>`;
  const BODY = cv('M40 218 C60 160 120 100 210 82 C330 64 470 90 560 150 C640 210 662 330 640 430 C610 520 520 556 420 556 L300 556 C260 540 240 470 240 400 C200 370 120 330 60 290 C30 270 26 240 40 218 Z');
  s += `<clipPath id="m${id}"><path d="${BODY}"/></clipPath><path d="${BODY}" fill="${C}"/>`;
  if (AD(o)) s += `<g clip-path="url(#m${id})"><path d="${BODY}" fill="${tone(C, .07)}"/><path d="${BODY}" fill="${C}" transform="translate(${-6 * k} ${10 * k})"/></g>`;
  s += `<path d="${cv('M420 360 C440 300 520 262 580 290 C600 330 560 350 520 350 C480 350 450 360 420 378 Z')}" fill="${tone(C, .14)}"/>`;
  s += `<path d="${cv('M138 300 C150 262 240 244 296 256 C312 290 290 340 240 356 C200 362 150 344 138 300 Z')}" fill="${tone(C, -.1)}"/>`;
  s += `<path d="${blob(X(346), Y(148), 88 * k, 10, .08)}" fill="${tone(C, -.08)}"/><path d="${blob(X(332), Y(154), 54 * k, 9, .1)}" fill="${pink}"/>`;
  s += animalEye(X(122), Y(208), 26 * k, o.eye || 'crescent', C);
  s += `<ellipse cx="${X(40)}" cy="${Y(232)}" rx="${12 * k}" ry="${10 * k}" fill="${o.nose || '#FF7FA0'}"/>`;
  s += [[300, 538], [360, 530], [392, 534]].map(([x, y], i) => `<ellipse cx="${X(x)}" cy="${Y(y)}" rx="${26 * k}" ry="${20 * k}" fill="${i ? pink : tone(pink, -.06)}"/>`).join('');
  return s;
}

// mitten paw: palm + 3 toe lobes, two-tone
const mitten = (x, y, r, rot, c) => `<g transform="translate(${x} ${y}) rotate(${rot})"><ellipse cx="0" cy="0" rx="${r}" ry="${r * .85}" fill="${c}"/>${[-.6, 0, .6].map(t => `<circle cx="${t * r * .95}" cy="${-r * .85}" r="${r * .42}" fill="${c}"/>`).join('')}<ellipse cx="${-r * .2}" cy="${-r * .1}" rx="${r * .4}" ry="${r * .3}" fill="${tone(c, .1)}"/></g>`;

// ---------- raccoon (v4): everything is smooth round-ended lines. Arms are round-capped tubes that START INSIDE the
// body, so their round caps make the rounded shoulders; ears are capsules sitting ON TOP of the head; cheek fluff is a
// cluster of round lumps; mouth is a real open cat mouth (two lobes + centre notch under a short nose line); round-ended
// ringed tail. ----------
function raccoon(o, id) {
  const k = (o.size || 1) * .5, { X, Y, cv } = studySpace(230, 640, k, false), P = (x, y) => [X(x), Y(y)];
  const C = o.col || '#24106A', cream = o.cream || '#FFD9C4', mask = o.mask || '#4A3AA0', arm = o.arm || '#3E2A9A', eyeD = tone(C, .02);
  const paw = (x, y, r, rot, c) => `<g transform="translate(${X(x)} ${Y(y)}) rotate(${rot})"><ellipse rx="${r * k}" ry="${r * .8 * k}" fill="${c}"/>${[-.62, 0, .62].map(t => `<circle cx="${t * r * k}" cy="${-r * .74 * k}" r="${r * .42 * k}" fill="${c}"/>`).join('')}</g>`;
  const lumps = (pts, col) => pts.map(([x, y, r]) => `<circle cx="${X(x)}" cy="${Y(y)}" r="${r * k}" fill="${col}"/>`).join('');
  let s = '';
  // ringed tail: round-ended tube, rings follow its curve
  const T = tube([P(320, 600), P(410, 616), P(472, 572), P(478, 460)], 46 * k, 36 * k, 40), tid = uid('rt');
  s += `<clipPath id="${tid}"><path d="${T}"/></clipPath><path d="${T}" fill="${C}"/><g clip-path="url(#${tid})">${[[365, 608, 90, 16], [441, 594, 62, -44], [475, 516, 6, -112]].map(([cx, cy, dx, dy]) => { const m = Math.hypot(dx, dy), nx = -dy / m * 52, ny = dx / m * 52; return `<path d="${tube([P(cx - nx, cy - ny), P(cx + nx, cy + ny)], 13 * k, 13 * k, 6)}" fill="${cream}"/>`; }).join('')}</g>`;
  // body: smooth mass with rounded shoulders
  s += `<path d="${cv('M230 270 C150 270 96 300 80 380 C66 460 64 560 84 616 C96 640 140 644 230 644 C320 644 364 640 376 616 C396 560 394 460 380 380 C364 300 310 270 230 270 Z')}" fill="${C}"/>`;
  s += paw(170, 640, 34, 0, arm) + paw(290, 640, 34, 0, arm);
  // arms start inside the body: the tube's round start cap IS the rounded shoulder
  s += `<path d="${tube([P(146, 372), P(118, 450)], 42 * k, 36 * k, 12)}" fill="${arm}"/><path d="${tube([P(122, 458), P(188, 496)], 32 * k, 28 * k, 12)}" fill="${tone(arm, .06)}"/>` + paw(208, 498, 34, 82, tone(arm, .12));
  s += `<path d="${tube([P(318, 372), P(410, 376)], 40 * k, 34 * k, 12)}" fill="${arm}"/><path d="${tube([P(416, 372), P(470, 316)], 30 * k, 27 * k, 12)}" fill="${tone(arm, .06)}"/>` + paw(482, 292, 32, 30, tone(arm, .12));
  let hs = '';
  // hood with soft points where the ears sit
  hs += `<path d="${cv('M52 250 C40 170 62 112 108 86 C124 74 136 60 148 54 C166 60 180 66 200 66 L260 66 C280 66 294 60 312 54 C324 60 336 74 352 86 C398 112 420 170 408 250 C390 300 330 320 230 320 C130 320 70 300 52 250 Z')}" fill="${C}"/>`;
  // ears ON TOP of the head
  const ear = (x, rot) => `<g transform="rotate(${rot} ${X(x)} ${Y(70)})"><path d="${rrect(X(x) - 40 * k, Y(-8), 80 * k, 112 * k, 40 * k)}" fill="${cream}"/><path d="${rrect(X(x) - 26 * k, Y(6), 52 * k, 84 * k, 26 * k)}" fill="${mask}"/><circle cx="${X(x)}" cy="${Y(64)}" r="${25 * k}" fill="${C}"/></g>`;
  hs += ear(128, -14) + ear(332, 14);
  // cheek fluff: round lumps
  hs += lumps([[62, 206, 28], [50, 236, 26], [64, 266, 24], [86, 284, 18]], cream) + lumps([[398, 208, 26], [410, 238, 24], [398, 266, 22], [376, 284, 16]], cream);
  hs += `<path d="${cv('M70 262 C62 166 136 114 230 114 C324 114 398 166 390 262')}" stroke="${cream}" stroke-width="${30 * k}" fill="none" stroke-linecap="round"/>`;
  hs += `<path d="${cv('M86 214 C88 160 156 134 230 134 C304 134 372 160 374 214 C378 260 350 274 230 274 C110 274 82 260 86 214 Z')}" fill="${mask}"/>`;
  [[158, 202], [318, 202]].forEach(([x, y]) => hs += `<circle cx="${X(x)}" cy="${Y(y)}" r="${37 * k}" fill="${eyeD}"/><path d="M${X(x) - 16 * k} ${Y(y) + 5 * k} Q${X(x)} ${Y(y) - 10 * k} ${X(x) + 16 * k} ${Y(y) + 5 * k}" stroke="#F4EEFF" stroke-width="${14 * k}" fill="none" stroke-linecap="round"/>`);
  hs += `<circle cx="${X(238)}" cy="${Y(254)}" r="${48 * k}" fill="${cream}"/><path d="${cv('M216 220 C218 204 258 204 260 220 C260 234 250 242 238 242 C226 242 216 234 216 220 Z')}" fill="${C}"/><ellipse cx="${X(230)}" cy="${Y(214)}" rx="${8 * k}" ry="${5 * k}" fill="${tone(C, .25)}"/>`;
  hs += `<path d="${cv('M238 238 L238 252 M238 252 C237 262 230 268 223 267 C219 266 216 264 215 261 M238 252 C239 262 246 268 253 267 C257 266 260 264 261 261')}" stroke="#8E1650" stroke-width="${18 * k}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  hs += `<path d="${cv('M216 220 C218 204 258 204 260 220 C260 234 250 242 238 242 C226 242 216 234 216 220 Z')}" fill="${C}"/><ellipse cx="${X(230)}" cy="${Y(214)}" rx="${8 * k}" ry="${5 * k}" fill="${tone(C, .25)}"/>`;
  s += `<g transform="translate(${X(230)} ${Y(290)}) scale(1.12) translate(${-X(230)} ${-Y(290)})">${hs}</g>`;
  return s;
}

// ---------- toucan (v4): beak ends in a ROUNDED point (red hook), the thin lower jaw tapers along under it; the bib is a
// teardrop that starts at the eye and points down the chest (lime at the top-front, red at the tip); the tail grows out
// of the body's back line (one silhouette) with a red underside; slim wing along the back, slightly past the outline;
// feet GRIP a branch: short legs, two toes curling over the front of the branch, one behind. ----------
// toucan rig: o.head (deg, + = beak up), o.beakOpen (0..1), o.blink (0..1), o.look ([-1..1, -1..1]), o.breath (0..1),
// o.wingLift (deg ruffle/lift), o.squash (1 = rest, <1 squashed, >1 stretched), o.perch (false = no branch, feet tucked)
function toucan(o, id) {
  const k = (o.size || 1) * .5, { X, Y, cv } = studySpace(300, 700, k), P = (x, y) => [X(x), Y(y)];
  const hd = o.head || 0, bo = o.beakOpen || 0, bl = o.blink || 0, lk = o.look || [0, 0], br = o.breath || 0, wg = o.wingLift || 0, sq = o.squash || 1;
  const C = o.col || '#1E1E5A', W = o.wing || '#2B3A86', bib = o.bib || '#E8D800', feet = o.feet || '#3A86C0', wood = o.wood || '#8A3A2E';
  let s = '', perch = '', feetS = '';
  // red under-tail, then ONE silhouette: crown -> back -> tail -> belly -> throat
  const BODY = cv('M226 96 C240 40 330 20 392 48 C440 72 462 118 472 170 C488 250 520 330 552 400 C578 460 602 530 630 600 C640 630 646 660 640 682 C620 678 590 652 560 622 C520 600 460 590 410 580 C330 562 266 500 244 420 C226 350 222 260 224 190 C224 150 218 122 226 96 Z');
  s += `<clipPath id="tc${id}"><path d="${BODY}"/></clipPath><path d="${BODY}" fill="${C}"/><g clip-path="url(#tc${id})">`;
  s += `<path d="${cv('M462 572 C530 588 590 624 650 700 L650 740 L462 740 Z')}" fill="#D21C40"/>`;
  const BIB = cv('M234 150 C270 148 310 144 344 150 C352 220 334 300 304 372 C288 410 274 436 264 456 C248 404 236 330 232 260 C230 200 230 170 234 150 Z');
  s += `<clipPath id="bb${id}"><path d="${BIB}"/></clipPath><path d="${BIB}" fill="${bib}"/><g clip-path="url(#bb${id})">`;
  s += `<path d="${cv('M220 140 L330 140 C300 160 270 180 252 214 C240 238 236 262 236 290 L220 290 Z')}" fill="#A6D22A"/>`;
  s += `<path d="${cv('M230 360 C252 380 280 384 310 366 L330 470 L230 470 Z')}" fill="#D21C40"/></g></g>`;
  // slim wing along the back, tip past the outline toward the tail
  const WG = cv('M372 276 C436 246 534 284 568 360 C598 430 616 520 634 590 C594 552 540 522 488 498 C424 468 378 400 372 276 Z');
  s += `<path d="${WG}" fill="${tone(W, .14)}"/><path d="${WG}" fill="${W}" transform="translate(${5 * k} ${7 * k})"/>`;
  // branch (kept out of the body group so the body can breathe/squash while the perch stays put)
  if (o.perch !== false) perch += `<path d="${tube([P(150, 650), P(380, 646), P(640, 664)], 26 * k, 22 * k, 30)}" fill="${wood}"/><path d="${tube([P(170, 638), P(380, 634), P(600, 650)], 8 * k, 6 * k, 30)}" fill="${tone(wood, .14)}"/>`;
  // feet gripping the branch: short leg, two front toes curl over the front, one toe behind
  const foot = (x, col) => `<path d="${tube([P(x, 560), P(x - 4, 600), P(x - 6, 626)], 12 * k, 11 * k, 12)}" fill="${col}"/>` +
    `<path d="${tube([P(x - 6, 626), P(x - 34, 624), P(x - 52, 640), P(x - 48, 666)], 10 * k, 8 * k, 20)}" fill="${col}"/>` +
    `<path d="${tube([P(x - 6, 626), P(x - 22, 634), P(x - 26, 660)], 10 * k, 8 * k, 14)}" fill="${col}"/>` +
    `<path d="${tube([P(x - 6, 626), P(x + 18, 630), P(x + 30, 652)], 10 * k, 8 * k, 14)}" fill="${tone(col, -.1)}"/>`;
  if (o.perch !== false) feetS += foot(330, tone(feet, -.12)) + foot(410, feet);
  else feetS += [330, 410].map((x, i) => `<path d="${tube([P(x, 560), P(x + 40, 600), P(x + 80, 610)], 11 * k, 8 * k, 12)}" fill="${tone(feet, i ? 0 : -.12)}"/>`).join('');
  // wing ruffle: rotate the wing around the shoulder
  s = s.replace(`<path d="${WG}" fill="${tone(W, .14)}"/><path d="${WG}" fill="${W}" transform="translate(${5 * k} ${7 * k})"/>`, `<g transform="rotate(${-wg} ${X(390)} ${Y(300)})"><path d="${WG}" fill="${tone(W, .14)}"/><path d="${WG}" fill="${W}" transform="translate(${5 * k} ${7 * k})"/></g>`);
  // HEAD group (crown disc + beak + eye) rotates around the neck
  const head0 = s.length;
  s += `<circle cx="${X(318)}" cy="${Y(118)}" r="${92 * k}" fill="${C}"/>`;
  // beak (mirrored to face right), tilted up: rounded red point, lower jaw tapering along under it
  const b0 = s.length;
  const LOW = cv('M294 170 C230 184 150 184 66 162 C52 158 44 154 46 150 C140 160 220 156 292 146 Z');
  s += `<g transform="rotate(${bo * 14} ${X(292)} ${Y(158)})"><clipPath id="lj${id}"><path d="${LOW}"/></clipPath><path d="${LOW}" fill="#2A86C8"/><g clip-path="url(#lj${id})"><path d="${cv('M30 140 L96 140 L92 200 L30 200 Z')}" fill="#D2183C"/><path d="${cv('M232 140 L310 140 L310 200 L228 200 Z')}" fill="#A6D22A"/></g>`;
  s += [124, 160, 196].map(x => `<circle cx="${X(x)}" cy="${Y(166)}" r="${4 * k}" fill="#1E1E5A"/>`).join('') + `</g>`;
  if (bo > 0) s = s.replace(`<g transform="rotate(${bo * 14}`, `<path d="${cv('M292 150 C220 164 140 170 70 160 L70 170 C150 186 230 184 292 168 Z')}" fill="#8A1030"/><g transform="rotate(${bo * 14}`);
  const UB = cv('M300 166 C344 128 340 40 276 24 C200 10 120 22 72 46 C42 62 24 90 16 122 C12 138 18 150 32 152 C120 158 230 156 300 166 Z');
  s += `<clipPath id="ub${id}"><path d="${UB}"/></clipPath><path d="${UB}" fill="#78C41E"/><g clip-path="url(#ub${id})">`;
  s += `<path d="${cv('M10 112 C90 74 200 70 340 98 L340 180 L10 180 Z')}" fill="#FFB21E"/><path d="${cv('M10 146 C90 124 200 122 340 140 L340 180 L10 180 Z')}" fill="#FF8A1E"/>`;
  s += `<path d="${cv('M0 0 L96 0 C76 40 70 90 90 160 L0 160 Z')}" fill="#D2183C"/></g>`;
  s += `<path d="${cv('M150 44 C190 36 240 36 280 46 C284 56 280 64 270 64 C230 56 190 56 156 62 C146 60 144 50 150 44 Z')}" fill="#A6E044"/>`;
  s += [[132, 104, -10], [170, 100, -8], [208, 98, -5], [248, 100, -2]].map(([x, y, r]) => `<path d="${rrect(X(x) - 6 * k, Y(y), 12 * k, 40 * k, 6 * k)}" fill="#1E1E5A" transform="rotate(${-r} ${X(x)} ${Y(y + 20)})"/>`).join('');
  s = s.slice(0, b0) + `<g transform="rotate(-7 ${X(300)} ${Y(150)})">${s.slice(b0)}</g>`;
  // eye sits at the top-back corner of the bib; pupil off-centre toward the beak and up
  const ex = X(334), ey = Y(124), px = X(326) - lk[0] * 6 * k, py = Y(118) + lk[1] * 6 * k;
  s += `<circle cx="${ex}" cy="${ey}" r="${32 * k}" fill="#2EB044"/><circle cx="${ex}" cy="${ey}" r="${21 * k}" fill="#1E1E5A"/><circle cx="${px}" cy="${py}" r="${12 * k}" fill="#F2D840"/><circle cx="${px - 4 * k}" cy="${py - 4 * k}" r="${4 * k}" fill="#FFF8D0"/>`;
  if (bl > 0) { const eid = uid('el'); s += `<clipPath id="${eid}"><circle cx="${ex}" cy="${ey}" r="${33 * k}"/></clipPath><g clip-path="url(#${eid})"><rect x="${ex - 40 * k}" y="${ey - 40 * k}" width="${80 * k}" height="${80 * k * bl}" fill="${C}"/><path d="${tube([[ex - 30 * k, ey - 40 * k + 80 * k * bl], [ex + 30 * k, ey - 40 * k + 80 * k * bl]], 4 * k, 4 * k, 4)}" fill="${tone(C, -.2)}"/></g>`; }
  s = s.slice(0, head0) + `<g transform="rotate(${-hd} ${X(330)} ${Y(190)})">${s.slice(head0)}</g>`;
  // whole body breathes / squashes around the feet; perch stays still
  const bs = 1 + br * .025;
  return perch + `<g transform="translate(${X(370)} ${Y(600)}) scale(${1 / Math.sqrt(sq) * (2 - bs)} ${sq * bs}) translate(${-X(370)} ${-Y(600)})">${s}</g>` + feetS;
}

// scalloped patch: an ellipse whose edge is a row of soft bumps (feather masses, foliage, clouds)
function scallop(cx, cy, rx, ry, n = 9, depth = .14, rot = 0, seed = 1) { srand(seed); const pts = [];
  for (let i = 0; i < n * 2; i++) { const a = i / (n * 2) * Math.PI * 2, r = i % 2 ? 1 - depth * rr(.7, 1.2) : 1;
    const x = Math.cos(a) * rx * r, y = Math.sin(a) * ry * r, c = Math.cos(rot), sn = Math.sin(rot); pts.push([cx + x * c - y * sn, cy + x * sn + y * c]); }
  return smoothClosed(pts); }
// tube along a smooth spline through points (necks, trunks, tails): constant or tapering half-width, round ends
function tube(pts, w0, w1 = w0, N = 40) { const cr = (p0, p1, p2, p3, t) => { const t2 = t * t, t3 = t2 * t; return [0, 1].map(i => .5 * ((2 * p1[i]) + (-p0[i] + p2[i]) * t + (2 * p0[i] - 5 * p1[i] + 4 * p2[i] - p3[i]) * t2 + (-p0[i] + 3 * p1[i] - 3 * p2[i] + p3[i]) * t3)); };
  const S = [], W = [], n = pts.length - 1; for (let i = 0; i <= N; i++) { const u = i / N * n, k = Math.min(n - 1, Math.floor(u)), t = u - k;
    S.push(cr(pts[Math.max(0, k - 1)], pts[k], pts[k + 1], pts[Math.min(n, k + 2)], t)); W.push(w0 + (w1 - w0) * i / N); }
  return capOutline(S, W); }
// two-tone leg segment: base, lit strip on the front edge, shade strip on the back edge (shapes, not lines)
function legSeg(a, b, w0, w1, col, front = 1) { const dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy) || 1, nx = -dy / m * front, ny = dx / m * front;
  const off = (p, k) => [p[0] + nx * k, p[1] + ny * k];
  return `<path d="${tube([a, b], w0, w1, 6)}" fill="${col}"/><path d="${tube([off(a, -w0 * .45), off(b, -w1 * .45)], w0 * .42, w1 * .42, 6)}" fill="${tone(col, -.14)}"/><path d="${tube([off(a, w0 * .5), off(b, w1 * .5)], w0 * .28, w1 * .28, 6)}" fill="${tone(col, .14)}"/>`; }
// ---------- flamingo (v3): neck = ONE tube whose base is buried in the chest (same colour, no joint) rising in a smooth
// S and hooking over into a round crown; deep boxy flamingo beak (tall base wrapped by the face, straight run then a sharp
// downward bend, black bent half, pink lower keel, gape line); body = tilted egg with scalloped feather masses; legs are
// two-tone with knee knobs + shadow, thigh feathers overlapping the top, webbed feet. ----------
function flamingo(o, id) {
  const k = (o.size || 1) * .5, { X, Y, cv } = studySpace(760, 830, k, false), P = (x, y) => [X(x), Y(y)];
  const C = o.col || '#E35A6C', Cd = o.dark || '#C83A5E', leg = o.leg || '#F2987A', legD = mix(leg, '#B85068', .35);
  let s = '';
  const knee = (x, y, col) => `<ellipse cx="${X(x) + 2 * k}" cy="${Y(y) + 6 * k}" rx="${13 * k}" ry="${9 * k}" fill="${tone(col, -.2)}"/><circle cx="${X(x)}" cy="${Y(y)}" r="${13 * k}" fill="${tone(col, .06)}"/><circle cx="${X(x) - 4 * k}" cy="${Y(y) - 4 * k}" r="${5 * k}" fill="${tone(col, .18)}"/>`;
  const foot = (x, y, col) => `<path d="${cv(`M${x - 4} ${y - 10} L${x + 34} ${y - 2} C${x + 38} ${y + 4} ${x + 30} ${y + 6} ${x + 22} ${y + 4} L${x - 20} ${y + 4} C${x - 26} ${y} ${x - 12} ${y - 8} ${x - 4} ${y - 10} Z`)}" fill="${col}"/>`;
  // far leg
  s += legSeg(P(690, 646), P(600, 712), 10 * k, 8 * k, legD, -1) + legSeg(P(600, 712), P(612, 822), 8 * k, 7 * k, legD, -1) + knee(600, 712, legD) + foot(612, 826, tone(legD, -.06));
  // tail feathers continue the lower-rear contour
  s += `<path d="${cv('M560 560 C530 590 505 625 498 650 C525 640 548 628 566 612 C552 640 548 662 552 678 C575 660 592 636 604 612 Z')}" fill="${Cd}"/>`;
  // NECK first, base buried in the chest, same colour as the body -> no joint
  const NECK = tube([P(870, 520), P(872, 450), P(846, 390), P(840, 335), P(868, 298), P(918, 294), P(950, 326)], 30 * k, 28 * k, 60);
  s += `<path d="${NECK}" fill="${C}"/>`;
  // body
  const BODY = cv('M552 600 C520 540 540 430 640 388 C730 352 840 372 884 440 C910 486 898 560 840 610 C790 650 700 664 640 652 C600 646 570 630 552 600 Z');
  s += `<clipPath id="f${id}"><path d="${BODY}"/></clipPath><path d="${BODY}" fill="${C}"/><g clip-path="url(#f${id})">`;
  s += `<path d="${cv('M500 600 C600 640 760 640 900 560 L900 700 L500 700 Z')}" fill="${Cd}"/>`;
  const SC = (x, y, rx, ry, col, seed, rot = -.25) => `<path d="${scallop(X(x), Y(y), rx * k, ry * k, 5, .07, rot, seed)}" fill="${col}"/>`;
  s += SC(700, 500, 175, 115, '#EC7468', 1) + SC(670, 478, 128, 84, '#F08A6E', 2) + SC(740, 462, 86, 58, '#F4A07A', 3) + SC(650, 450, 58, 38, '#F4A07A', 7) + SC(752, 446, 44, 28, '#F8BA86', 4);
  s += SC(612, 560, 60, 42, '#EC7468', 5, -.6) + SC(790, 560, 70, 38, '#EE7C6C', 6, .1) + `</g>`;
  // neck shading inside the tube: darker inner side of the curve (shape)
  s += `<clipPath id="nk${id}"><path d="${NECK}"/></clipPath><g clip-path="url(#nk${id})"><path d="${tube([P(886, 470), P(872, 400), P(868, 345), P(890, 318)], 12 * k, 8 * k, 30)}" fill="${tone(C, -.08)}"/></g>`;
  // head: round crown at the tube's end
  s += `<circle cx="${X(950)}" cy="${Y(332)}" r="${38 * k}" fill="${C}"/><circle cx="${X(924)}" cy="${Y(326)}" r="${13 * k}" fill="${tone(C, .12)}"/>`;
  // beak: deep and boxy, face wraps the base
  const BK = cv('M966 312 C1000 312 1030 318 1048 334 C1060 350 1060 380 1052 412 C1048 428 1034 432 1030 420 C1028 400 1024 386 1012 380 C996 374 978 374 960 372 C954 350 956 322 966 312 Z');
  s += `<clipPath id="bk${id}"><path d="${BK}"/></clipPath><path d="${BK}" fill="#F7CDBE"/><g clip-path="url(#bk${id})">`;
  s += `<path d="${cv('M950 358 C980 362 1004 366 1020 380 L1020 450 L950 450 Z')}" fill="#E8708A"/>`;
  s += `<path d="${cv('M1026 300 L1080 300 L1080 460 L1000 460 L1010 380 C1018 356 1024 330 1026 300 Z')}" fill="#2E1450"/><path d="${cv('M1040 344 C1048 364 1048 392 1044 414 C1038 396 1034 376 1030 356 Z')}" fill="#4A2478"/></g>`;
  s += `<path d="${cv('M962 352 C984 354 1004 358 1018 368')}" stroke="#7A2040" stroke-width="${4 * k * 2}" fill="none" stroke-linecap="round"/><circle cx="${X(990)}" cy="${Y(328)}" r="${5 * k}" fill="#E05A72"/>`;
  s += `<path d="${cv('M958 312 C972 312 978 330 976 350 C974 368 966 382 956 384 C950 360 950 332 958 312 Z')}" fill="${C}"/>`;
  // eye: purple patch, ringed yellow iris
  srand(5); s += `<path d="${blob(X(946), Y(336), 19 * k, 7, .35)}" fill="#6A2A8A"/><circle cx="${X(948)}" cy="${Y(337)}" r="${10 * k}" fill="#F0D060"/><circle cx="${X(949)}" cy="${Y(337)}" r="${5 * k}" fill="#1A1030"/><circle cx="${X(946)}" cy="${Y(334)}" r="${2 * k}" fill="#FFF"/>`;
  // thigh feathers overlap the near leg top, then the near leg
  s += legSeg(P(724, 650), P(642, 726), 12 * k, 10 * k, leg, -1) + legSeg(P(642, 726), P(680, 822), 10 * k, 8 * k, leg, -1) + knee(642, 726, leg) + foot(686, 826, leg);
  s += `<path d="${cv('M700 636 C712 628 740 630 748 642 C748 656 736 664 722 664 C708 662 698 652 700 636 Z')}" fill="#9A2A64"/>`;
  return s;
}
