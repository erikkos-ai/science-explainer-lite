// Character builder in the reference's human style.
// Construction rules (see ref/STYLE-RULES.md + memory): big imperfect head, features low and wide, round dark eyes
// WITHOUT shine, usually no nose, mouth = one thick even-width line (or a thick filled shape when open), short thick
// rounded brows, pink cheek circles, C-curl ears in front of the hair edge, hair = one simple mass (+ one darker shape),
// short thick neck under a collar ring, tapered torso with a big shade shape on one side, tube arms, mitten hands with
// finger bumps + thumb lobe, tube legs, rounded shoes. Two tones per material, no outlines.

function person(x, y, o) {
  // x,y = feet centre on the ground. o = options (see cast below). Facing slightly right (3/4) unless o.face = -1.
  const S = o.scale || 1, f = o.face || 1;
  const skin = o.skin, skinS = tone(skin, -.14), hair = o.hair, hairS = tone(hair, -.16);
  const top = o.top, topS = tone(top, -.18), pants = o.pants, pantsS = tone(pants, -.16);
  const D = o.detail !== false;   // detail pass: 3-4 tones per material + cast shadows (STYLE-RULES detail rules)
  let s = '';
  const g = (inner) => `<g transform="translate(${x} ${y}) scale(${S * f} ${S})">${inner}</g>`;
  // ground shadow
  s += `<ellipse cx="${x}" cy="${y + 4}" rx="${110 * S}" ry="${16 * S}" fill="#000" opacity=".18"/>`;
  let b = '';
  const hip = o.kid ? -230 : -262, sh = o.kid ? -470 : -512, headY = -610;           // body landmarks (local coords, feet at 0)
  // pants: rounded pelvis splitting into two tapered legs; soft rounded shoes
  const hipY = o.kid ? -170 : hip, pw = o.kid ? 70 : 66;
  const PANTS = `M${-pw} ${hipY} C${-pw - 4} ${hipY + 60} ${-pw + 6} ${-120} ${-pw + 14} -30 L-8 -30 C-6 ${hipY + 120} -2 ${hipY + 90} 0 ${hipY + 70} C2 ${hipY + 90} 6 ${hipY + 120} 8 -30 L${pw - 14} -30 C${pw - 6} -120 ${pw + 4} ${hipY + 60} ${pw} ${hipY}Z`;
  b += `<clipPath id="pt${o.id}"><path d="${PANTS}"/></clipPath><path d="${PANTS}" fill="${pants}"/><g clip-path="url(#pt${o.id})"><rect x="0" y="${hipY}" width="${pw}" height="${-hipY}" fill="${pantsS}"/></g>`;
  if (o.skirt) b += `<path d="M${-pw - 6} ${hipY - 10} L${pw + 6} ${hipY - 10} C${pw + 20} ${hipY + 50} ${pw + 34} ${hipY + 90} ${pw + 30} ${hipY + 104} Q0 ${hipY + 126} ${-pw - 30} ${hipY + 104} C${-pw - 34} ${hipY + 90} ${-pw - 20} ${hipY + 50} ${-pw - 6} ${hipY - 10}Z" fill="${o.skirt}"/><path d="M8 ${hipY - 10} L${pw + 6} ${hipY - 10} C${pw + 20} ${hipY + 50} ${pw + 34} ${hipY + 90} ${pw + 30} ${hipY + 104} Q${pw * .4} ${hipY + 120} 10 ${hipY + 122}Z" fill="${tone(o.skirt, -.15)}"/>`;
  if (D && !o.skirt) b += `<g clip-path="url(#pt${o.id})"><rect x="${-pw - 10}" y="-52" width="${pw * 2 + 20}" height="18" fill="${tone(pants, -.1)}"/><path d="M${-pw + 14} ${hipY + 30} L${-pw + 14} ${-160}" stroke="${tone(pants, .1)}" stroke-width="6" stroke-linecap="round" opacity=".8"/></g>`;
  b += `<path d="M${-pw + 6} -34 C${-pw - 10} -34 ${-pw - 14} 4 ${-pw + 4} 4 L-6 4 C2 4 2 -34 -14 -34Z" fill="${o.shoes}"/><path d="M14 -34 C-2 -34 -2 4 8 4 L${pw + 14} 4 C${pw + 30} 4 ${pw + 22} -34 ${pw - 6} -34Z" fill="${tone(o.shoes, -.12)}"/>`;
  if (D) b += `<path d="M${-pw - 8} -4 L-4 -4 L-4 4 L${-pw + 4} 4 C${-pw - 6} 4 ${-pw - 9} 0 ${-pw - 8} -4Z" fill="${tone(o.shoes, .28)}"/><path d="M10 -4 L${pw + 24} -4 C${pw + 25} 0 ${pw + 22} 4 ${pw + 14} 4 L8 4Z" fill="${tone(o.shoes, .14)}"/><ellipse cx="${-pw + 2}" cy="-24" rx="10" ry="5" fill="${tone(o.shoes, .2)}" opacity=".8"/><ellipse cx="${pw + 2}" cy="-24" rx="9" ry="4.5" fill="${tone(o.shoes, .06)}" opacity=".8"/>`;
  // torso: tapered, shade on the far side
  const tw = o.kid ? 86 : 84, ty = o.kid ? -400 : sh, tb = hipY + 16;
  const TOR = `M${-tw + 8} ${tb + 10} C${-tw - 10} ${tb - 40} ${-tw - 6} ${ty + 110} ${-tw + 4} ${ty + 50} C${-tw + 10} ${ty + 16} ${-tw + 30} ${ty} ${-tw + 50} ${ty} L${tw - 50} ${ty} C${tw - 30} ${ty} ${tw - 10} ${ty + 16} ${tw - 4} ${ty + 50} C${tw + 6} ${ty + 110} ${tw + 10} ${tb - 40} ${tw - 8} ${tb + 10} Q0 ${tb + 30} ${-tw + 8} ${tb + 10}Z`;
  b += `<clipPath id="tor${o.id}"><path d="${TOR}"/></clipPath><path d="${TOR}" fill="${top}"/>`;
  b += `<g clip-path="url(#tor${o.id})"><path d="M${-tw - 10} ${ty} C${-tw + 40} ${ty + 80} ${-tw + 60} ${tb - 80} ${-tw + 54} ${tb + 10} L${-tw - 10} ${tb + 10}Z" fill="${topS}"/>
        ${o.stripe ? `<rect x="${-tw}" y="${ty + 90}" width="${tw * 2}" height="26" fill="${o.stripe}"/><rect x="${-tw}" y="${ty + 150}" width="${tw * 2}" height="26" fill="${o.stripe}"/>` : ''}
        ${o.coat ? `<path d="M-14 ${ty} L-30 ${tb} L-${tw} ${tb} L-${tw} ${ty}Z" fill="${o.coat}"/><path d="M14 ${ty} L30 ${tb} L${tw} ${tb} L${tw} ${ty}Z" fill="${tone(o.coat, -.06)}"/>` : ''}</g>`;
  if (D) b += `<g clip-path="url(#tor${o.id})"><path d="M${tw - 34} ${ty + 6} C${tw - 6} ${ty + 30} ${tw} ${ty + 90} ${tw - 6} ${ty + 150}" stroke="${tone(top, .12)}" stroke-width="12" fill="none" stroke-linecap="round" opacity=".8"/><ellipse cx="0" cy="${ty + 26}" rx="60" ry="20" fill="${topS}" opacity=".7"/><rect x="${-tw - 10}" y="${tb - 12}" width="${tw * 2 + 20}" height="30" fill="${tone(top, -.1)}"/></g>`;
  if (!o.kid && !o.coat && !o.stripe) b += `<path d="${rrect(20, ty + 70, 40, 34, 8)}" fill="${topS}"/><path d="${rrect(20, ty + 70, 40, 10, 5)}" fill="${tone(top, -.26)}"/>`;
  if (o.belt) b += `<rect x="${-tw + 4}" y="${tb - 26}" width="${tw * 2 - 8}" height="18" rx="6" fill="${o.belt}"/>`;
  // arms (tube) + mitten hands; pose per side: 'down' | 'wave' | 'hip' | 'hold'
  // hands like the reference: ONE soft silhouette made of round lobes: a rounded palm + finger capsules of equal width
  // + a thumb that is the same kind of lobe (same thickness, shorter, angled out). No squares, no inner lines.
  const handM = (hx, hy, rot, type) => {
    const F = 8.6, lobe = (x1, y1, x2, y2) => limb(x1, y1, x2, y2, F, F, skin);
    let p = D ? `<ellipse cx="1" cy="2" rx="19" ry="17" fill="${skinS}"/><ellipse cx="-1" cy="-1" rx="17" ry="15" fill="${skin}"/>` : `<ellipse cx="0" cy="0" rx="19" ry="17" fill="${skin}"/>`;
    if (type === 'open') {           // fingers spread, thumb out to the side
      p += lobe(-12, 6, -16, 26) + lobe(0, 8, 0, 31) + lobe(12, 6, 15, 26) + lobe(15, -4, 28, 8);
    } else if (type === 'fist') {    // fingers curled: knuckle lobes along the front edge, thumb lobe tucked on top
      p += [-12, -4, 4, 12].map(x => `<circle cx="${x}" cy="15" r="${F + .8}" fill="${skin}"/>`).join('') + lobe(14, -6, 22, 6);
    } else {                         // relaxed: fingers hang together, slightly curled, thumb lobe forward
      p += lobe(-11, 6, -12, 22) + lobe(0, 8, 0, 25) + lobe(11, 6, 12, 21) + lobe(15, -2, 23, 11);
    }
    return `<g transform="translate(${hx} ${hy}) rotate(${rot}) scale(1.45)">${p}</g>`; };
  const arm = (side, pose, shadowOnly) => {
    const sx = side * (tw - 18), sy = ty + 30, sleeve = side < 0 ? topS : top;
    let ex, ey, hx, hy, rot;
    if (pose === 'wave') { ex = sx + side * 70; ey = sy - 30; hx = sx + side * 96; hy = sy - 130; rot = side * 160; }
    else if (pose === 'hip') { ex = sx + side * 80; ey = sy + 80; hx = sx + side * 20; hy = sy + 150; rot = side * -60; }
    else if (pose === 'hold') { ex = sx + side * 40; ey = sy + 110; hx = sx - side * 20; hy = sy + 130; rot = side * -90; }
    else { ex = sx + side * 20; ey = sy + 100; hx = sx + side * 26; hy = sy + 196; rot = 0; }
    if (shadowOnly) return limb(sx, sy, ex, ey, 30, 26, '#1A0A3A') + limb(ex, ey, hx, hy, 26, 23, '#1A0A3A') + `<circle cx="${hx}" cy="${hy + 6}" r="30" fill="#1A0A3A"/>`;
    const lit = D ? limb(sx - 8, sy - 6, ex - 8, ey - 4, 8, 6, tone(sleeve, .08)) + limb(ex - 7, ey - 3, hx - 6, hy - 14, 6, 4, tone(sleeve, .08)) : '';
    return limb(sx, sy, ex, ey, 30, 26, sleeve) + limb(ex, ey, hx, hy, 26, 23, sleeve) + lit + `<circle cx="${hx + (ex - hx) * .12}" cy="${hy + (ey - hy) * .12}" r="25" fill="${tone(sleeve, -.14)}"/>` + handM(hx, hy + 6, rot, pose === 'wave' ? 'open' : (pose === 'hip' || pose === 'hold') ? 'fist' : 'relaxed'); };
  const armsBack = arm(-1, o.poseL || 'down'), armsFront = arm(1, o.poseR || 'down');
  // neck + collar ring
  const neck = `<path d="M-30 ${ty - 34} L30 ${ty - 34} L34 ${ty + 6} L-34 ${ty + 6}Z" fill="${skinS}"/>`;
  const collar = `<path d="M-46 ${ty - 4} Q0 ${ty + 30} 46 ${ty - 4} Q40 ${ty + 14} 0 ${ty + 20} Q-40 ${ty + 14} -46 ${ty - 4}Z" fill="${o.collar || tone(top, .25)}"/><path d="M-46 ${ty - 4} Q0 ${ty + 22} 46 ${ty - 4}" stroke="${o.collar || tone(top, .25)}" stroke-width="14" fill="none" stroke-linecap="round"/>`;
  const armShadow = D ? `<g clip-path="url(#tor${o.id})"><g opacity=".2" transform="translate(-10 12)">${arm(1, o.poseR || 'down', true)}</g></g>` : '';
  const chinShadow = D ? `<ellipse cx="6" cy="${ty - 10}" rx="44" ry="18" fill="${tone(skin, -.3)}" opacity=".55"/>` : '';
  b = armsBack + b + armShadow + neck + chinShadow + collar;
  // head
  const hr = o.kid ? 104 : 80, R = hr, hy0 = ty - R * 1.2;
  const HEAD = `M${-8} ${hy0 - R * 1.02} C${R * .78} ${hy0 - R * 1.06} ${R * 1.3} ${hy0 - R * .66} ${R * 1.34} ${hy0 - R * .04} C${R * 1.4} ${hy0 + R * .46} ${R * 1.18} ${hy0 + R * .86} ${R * .62} ${hy0 + R * 1.02}
    C${R * .2} ${hy0 + R * 1.14} ${-R * .4} ${hy0 + R * 1.1} ${-R * .82} ${hy0 + R * .86} C${-R * 1.22} ${hy0 + R * .62} ${-R * 1.34} ${hy0 + R * .2} ${-R * 1.3} ${hy0 - R * .22} C${-R * 1.26} ${hy0 - R * .8} ${-R * .8} ${hy0 - R * 1.0} ${-8} ${hy0 - R * 1.02}Z`;
  let h = `<g transform="translate(0 ${hy0}) scale(.82 1.12) translate(0 ${-hy0})">`;
  // hair behind the head (long styles)
  if (o.hairStyle === 'long') h += `<path d="M${-R * 1.36} ${hy0 - R * .3} C${-R * 1.62} ${hy0 + R * .8} ${-R * 1.4} ${hy0 + R * 1.8} ${-R * .7} ${hy0 + R * 1.9} C${-R * .9} ${hy0 + R * 1.2} ${-R * .9} ${hy0 + R * .4} ${-R * .6} ${hy0 - R * .3}Z" fill="${hairS}"/>`;
  h += `<clipPath id="hd${o.id}"><path d="${HEAD}"/></clipPath><path d="${HEAD}" fill="${skin}"/><g clip-path="url(#hd${o.id})"><path d="${HEAD}" fill="${skinS}"/><path d="${HEAD}" fill="${skin}" transform="translate(${R * .16} ${-R * .04})"/></g>`;
  // hair styles (simple masses)
  const hairShadowSlot = '__HS__';
  h += hairShadowSlot;

  const hairPath = {
    curly: () => { const bumps = [[-1.3, .1, .32], [-1.38, -.36, .36], [-1.2, -.84, .38], [-.8, -1.18, .4], [-.28, -1.34, .4], [.26, -1.36, .4], [.76, -1.22, .38], [1.14, -.9, .34], [1.32, -.5, .28]];
      return bumps.map(([dx, dy, r]) => `<circle cx="${dx * R}" cy="${hy0 + dy * R}" r="${r * R}"/>`).join('') + `<path d="M${-R * 1.12} ${hy0 - R * .4} C${-R * .9} ${hy0 - R * .1} ${-R * .56} ${hy0 - R * .16} ${-R * .44} ${hy0 - R * .44} C${-R * .3} ${hy0 - R * .18} ${R * .06} ${hy0 - R * .22} ${R * .12} ${hy0 - R * .52} C${R * .3} ${hy0 - R * .3} ${R * .66} ${hy0 - R * .34} ${R * .74} ${hy0 - R * .62} C${R * .92} ${hy0 - R * .46} ${R * 1.16} ${hy0 - R * .5} ${R * 1.28} ${hy0 - R * .66} L${R * 1.2} ${hy0 - R * 1.2} L${-R * 1.2} ${hy0 - R * 1.2}Z"/>`; },
    bun: () => `<circle cx="${R * .1}" cy="${hy0 - R * 1.32}" r="${R * .46}"/><path d="M${-R * 1.36} ${hy0 + R * .1} C${-R * 1.5} ${hy0 - R * .9} ${-R * .7} ${hy0 - R * 1.26} ${R * .1} ${hy0 - R * 1.2} C${R * .9} ${hy0 - R * 1.2} ${R * 1.46} ${hy0 - R * .74} ${R * 1.4} ${hy0 - R * .1} C${R * 1.1} ${hy0 - R * .44} ${R * .5} ${hy0 - R * .54} ${R * .1} ${hy0 - R * .5} C${-R * .5} ${hy0 - R * .5} ${-R * 1.0} ${hy0 - R * .3} ${-R * 1.36} ${hy0 + R * .1}Z"/>`,
    long: () => `<path d="M${-R * 1.4} ${hy0 + R * .9} C${-R * 1.6} ${hy0 - R * .9} ${-R * .7} ${hy0 - R * 1.3} ${R * .1} ${hy0 - R * 1.24} C${R * .96} ${hy0 - R * 1.2} ${R * 1.4} ${hy0 - R * .74} ${R * 1.26} ${hy0 - R * .36} C${R * 1.1} ${hy0 - R * .46} ${R * 1.06} ${hy0 - R * .5} ${R * .7} ${hy0 - R * .56} C${R * .2} ${hy0 - R * .62} ${-R * .3} ${hy0 - R * .6} ${-R * .8} ${hy0 - R * .44} C${-R * 1.1} ${hy0 - R * .3} ${-R * 1.24} ${hy0} ${-R * 1.4} ${hy0 + R * .4}Z"/>`,
    short: () => `<path d="M${-R * 1.34} ${hy0 + R * .06} C${-R * 1.46} ${hy0 - R * .9} ${-R * .8} ${hy0 - R * 1.24} ${R * .06} ${hy0 - R * 1.2} C${R * .8} ${hy0 - R * 1.2} ${R * 1.34} ${hy0 - R * .84} ${R * 1.36} ${hy0 - R * .36} C${R * 1.1} ${hy0 - R * .62} ${R * .74} ${hy0 - R * .74} ${R * .4} ${hy0 - R * .7} C${R * .5} ${hy0 - R * .9} ${R * .2} ${hy0 - R * 1.0} ${-R * .1} ${hy0 - R * .88} C${-R * .5} ${hy0 - R * .74} ${-R * 1.0} ${hy0 - R * .5} ${-R * 1.34} ${hy0 + R * .06}Z"/>
      <path d="M${R * .2} ${hy0 - R * 1.18} C${R * .4} ${hy0 - R * 1.5} ${R * .8} ${hy0 - R * 1.46} ${R * .9} ${hy0 - R * 1.28} C${R * .7} ${hy0 - R * 1.34} ${R * .5} ${hy0 - R * 1.26} ${R * .4} ${hy0 - R * 1.1}Z"/>`,
    bald: () => `<path d="M${-R * 1.36} ${hy0 + R * .1} C${-R * 1.4} ${hy0 - R * .2} ${-R * 1.3} ${hy0 - R * .5} ${-R * 1.1} ${hy0 - R * .62} C${-R * 1.04} ${hy0 - R * .3} ${-R * 1.1} ${hy0} ${-R * 1.2} ${hy0 + R * .3}Z"/>`,
  }[o.hairStyle]();
  h = h.replace(hairShadowSlot, D ? `<g clip-path="url(#hd${o.id})"><g fill="${tone(skin, -.22)}" opacity=".6" transform="translate(${R * .05} ${R * .12})">${hairPath}</g></g>` : '');
  h += `<g fill="${hair}">${hairPath}</g>`;
  if (D && o.hairStyle !== 'bald' && o.hairStyle !== 'curly') { const hc = uid('hc'); h += `<clipPath id="${hc}">${hairPath}</clipPath><g clip-path="url(#${hc})"><g fill="${hairS}" transform="translate(${-R * .1} ${R * .08})" opacity=".0">${hairPath}</g><path d="M${-R * .2} ${hy0 - R * 1.02} C${R * .3} ${hy0 - R * 1.18} ${R * .8} ${hy0 - R * 1.0} ${R * 1.06} ${hy0 - R * .66}" stroke="${tone(hair, .16)}" stroke-width="${R * .1}" fill="none" stroke-linecap="round"/></g>`; }
  if (o.hairStyle === 'curly') h += `<path d="M${-R * .3} ${hy0 - R * 1.16} C${-R * .06} ${hy0 - R * 1.0} ${R * .3} ${hy0 - R * .98} ${R * .54} ${hy0 - R * 1.12}" stroke="${hairS}" stroke-width="${R * .09}" fill="none" stroke-linecap="round"/>`;
  if (o.hairStyle === 'long' || o.hairStyle === 'bun') h += `<path d="M${R * .1} ${hy0 - R * .52} C${R * .2} ${hy0 - R * .8} ${R * .3} ${hy0 - R * .96} ${R * .2} ${hy0 - R * 1.14}" stroke="${hairS}" stroke-width="${R * .08}" fill="none" stroke-linecap="round"/>`;
  // ear (C-curl), on the far side
  const exx = -R * 1.2, eyy = hy0 + R * .14;
  h += `<path d="M${exx + 12} ${eyy - 28} C${exx - 22} ${eyy - 32} ${exx - 28} ${eyy + 22} ${exx + 4} ${eyy + 28} C${exx + 18} ${eyy + 30} ${exx + 24} ${eyy + 8} ${exx + 22} ${eyy - 6}Z" fill="${skin}"/>
        <path d="M${exx + 9} ${eyy - 15} C${exx - 7} ${eyy - 15} ${exx - 11} ${eyy + 13} ${exx + 5} ${eyy + 15} C${exx + 2} ${eyy + 7} ${exx + 2} ${eyy - 5} ${exx + 11} ${eyy - 7}Z" fill="${tone(skin, -.22)}"/>`;
  if (o.earring) h += `<circle cx="${exx + 4}" cy="${eyy + 34}" r="8" fill="${o.earring}"/>`;
  h += `</g>`;
  // face: eyes low and wide, brows, cheeks, mouth (one thick line)
  const fx = R * .2, ey = hy0 + R * .26, e1 = fx - R * .38, e2 = fx + R * .38, SP = e2 - e1, er = SP * .41 / 2 * (o.eyeK || 1);
  h += `<circle cx="${e1}" cy="${ey}" r="${er}" fill="${o.eye || '#2A1238'}"/><circle cx="${e2}" cy="${ey}" r="${er}" fill="${o.eye || '#2A1238'}"/>`;
  if (o.glasses) h += `<g fill="none" stroke="${o.glasses}" stroke-width="${R * .07}"><circle cx="${e1}" cy="${ey}" r="${er * 1.55}"/><circle cx="${e2}" cy="${ey}" r="${er * 1.55}"/><path d="M${e1 + er * 1.55} ${ey} L${e2 - er * 1.55} ${ey}"/><path d="M${e1 - er * 1.55} ${ey - 4} L${-R * 1.1} ${ey - 16}"/></g>`;
  const browC = o.brow || hairS, bh = R * .13, bw = R * .4;
  h += `<path d="${rrect(e1 - bw / 2, ey - R * .44, bw, bh, bh / 2)}" fill="${browC}" transform="rotate(${o.browAng || -5} ${e1} ${ey - R * .38})"/><path d="${rrect(e2 - bw / 2, ey - R * .44, bw, bh, bh / 2)}" fill="${browC}" transform="rotate(${-(o.browAng || -5)} ${e2} ${ey - R * .38})"/>`;
  h += `<g filter="url(#b2)"><circle cx="${e1 - SP * .2}" cy="${ey + SP * .36}" r="${SP * .22}" fill="#FF6F7E" opacity=".4"/><circle cx="${e2 + SP * .22}" cy="${ey + SP * .34}" r="${SP * .2}" fill="#FF6F7E" opacity=".4"/></g>`;
  if (o.freckles) [[-.2, .24], [-.1, .3], [-.02, .24], [.74, .24], [.84, .3]].forEach(([dx, dy]) => h += `<circle cx="${e1 + dx * R}" cy="${ey + dy * R}" r="${R * .03}" fill="${tone(skin, -.3)}" opacity=".8"/>`);
  const mx = (e1 + e2) / 2 + R * .02, my = ey + SP * .36, mw = SP * .26 * (o.mouthK || 1), lw = er * 2 * .42;
  const mouth = { smile: `<path d="M${mx - mw} ${my - mw * .12} Q${mx} ${my + mw * .42} ${mx + mw} ${my - mw * .12}" stroke="#6E1E3A" stroke-width="${lw}" fill="none" stroke-linecap="round"/>`,
    open: `<path d="M${mx - mw * 1.2} ${my - 4} Q${mx} ${my + mw * 1.8} ${mx + mw * 1.2} ${my - 4}Z" fill="#6E1E3A" stroke="#6E1E3A" stroke-width="${lw * .5}" stroke-linejoin="round"/><ellipse cx="${mx}" cy="${my + mw * .62}" rx="${mw * .55}" ry="${mw * .28}" fill="#E0566E"/>`,
    flat: `<path d="M${mx - mw * .7} ${my} L${mx + mw * .7} ${my}" stroke="#6E1E3A" stroke-width="${lw}" stroke-linecap="round"/>`,
    o: `<ellipse cx="${mx}" cy="${my + 2}" rx="${mw * .6}" ry="${mw * .75}" fill="#6E1E3A"/>` }[o.mouth || 'smile'];
  h += mouth;
  h += `<g transform="translate(0 ${hy0}) scale(.82 1.12) translate(0 ${-hy0})">`;
  if (o.beard) { const BR = `M${-R * 1.16} ${hy0 + R * .1} C${-R * 1.2} ${hy0 + R * 1.0} ${-R * .5} ${hy0 + R * 1.56} ${R * .3} ${hy0 + R * 1.5} C${R * 1.1} ${hy0 + R * 1.44} ${R * 1.4} ${hy0 + R * .9} ${R * 1.34} ${hy0 + R * .14}
        C${R * 1.1} ${hy0 + R * .5} ${R * .8} ${my - R * .2} ${mx + mw * 1.6} ${my - R * .14} C${mx} ${my - R * .3} ${mx - mw * 1.8} ${my - R * .2} ${mx - mw * 2.2} ${my - R * .04} C${-R * .4} ${hy0 + R * .66} ${-R * .9} ${hy0 + R * .5} ${-R * 1.16} ${hy0 + R * .1}Z`;
    h += `<path d="${BR}" fill="${o.beard}"/><path d="M${-R * .9} ${hy0 + R * .9} C${-R * .4} ${hy0 + R * 1.4} ${R * .4} ${hy0 + R * 1.44} ${R * 1.0} ${hy0 + R * 1.0} C${R * .5} ${hy0 + R * 1.3} ${-R * .4} ${hy0 + R * 1.3} ${-R * .9} ${hy0 + R * .9}Z" fill="${tone(o.beard, -.12)}"/>
          <path d="M${mx - mw * .9} ${my + R * .04} Q${mx} ${my + R * .16} ${mx + mw * .9} ${my + R * .04}" stroke="#6E1E3A" stroke-width="${lw}" fill="none" stroke-linecap="round"/>`; }
  if (o.hat) h += `<path d="M${-R * 1.36} ${hy0 - R * .44} C${-R * 1.4} ${hy0 - R * 1.36} ${R * 1.3} ${hy0 - R * 1.44} ${R * 1.36} ${hy0 - R * .5} Q0 ${hy0 - R * .62} ${-R * 1.36} ${hy0 - R * .44}Z" fill="${o.hat}"/><path d="M${R * .4} ${hy0 - R * .58} Q${R * 1.4} ${hy0 - R * .66} ${R * 1.86} ${hy0 - R * .4} Q${R * 1.4} ${hy0 - R * .3} ${R * .5} ${hy0 - R * .42}Z" fill="${tone(o.hat, -.15)}"/><circle cx="${-R * .02}" cy="${hy0 - R * 1.38}" r="${R * .1}" fill="${tone(o.hat, -.15)}"/>`;
  h += `</g>`;
  // held prop
  let prop = '';
  if (o.prop === 'book') prop = `<g transform="translate(${-14} ${ty + 150}) rotate(-8)"><path d="${rrect(-70, -50, 140, 96, 10)}" fill="#2CC6B0"/><path d="${rrect(-70, -50, 140, 18, 8)}" fill="#1E9A88"/><rect x="-6" y="-50" width="12" height="96" fill="#1E9A88"/></g>`;
  if (o.prop === 'flask') prop = `<g transform="translate(${-30} ${ty + 140})"><path d="M-16 -70 L16 -70 L16 -30 L46 30 Q50 44 36 44 L-36 44 Q-50 44 -46 30 L-16 -30Z" fill="#E8F4FF" opacity=".9"/><path d="M-34 10 L34 10 L46 30 Q50 44 36 44 L-36 44 Q-50 44 -46 30Z" fill="#2ED3E6"/><circle cx="-8" cy="22" r="6" fill="#B8F5FF"/><circle cx="10" cy="-6" r="4" fill="#2ED3E6"/></g>`;
  s += g(b + `<g transform="translate(0 ${o.bob || 0})">${h}</g>` + armsFront + prop);
  return s;
}
