// Axonometric studio drawings. x/y are the front left corner in screen space.
// One unit across the front rises 0.13 down the page, one unit back rises 0.44 up.
window.productArt = (() => {
  const repeat = (count, draw) => Array.from({length: count}, (_, i) => draw(i)).join('');
  const front = (x, y) => `matrix(1 .13 0 1 ${x} ${y})`;
  const side = (x, y) => `matrix(1 -.44 0 1 ${x} ${y})`;
  const plane = (x, y) => `matrix(1 .13 1 -.44 ${x} ${y})`;
  const metal = (name, colors, vertical = false) => `
    <linearGradient id="@${name}" ${vertical ? 'x2="0" y2="1"' : ''}>
      ${colors.split(' ').map((color, i, stops) =>
        `<stop offset="${i / (stops.length - 1)}" stop-color="#${color}"/>`).join('')}
    </linearGradient>`;
  const finishes = `
    ${metal('ivory', 'bdb5aa fffbf1 f2ece0 d8cfc0 fff8eb')}
    ${metal('edge', 'fffaf0 cec4b5 9c9285', true)}
    ${metal('smoke', '77777b 37383b 202125 3f4146')}
    ${metal('black', '48494d 25262b 101114', true)}
    ${metal('steel', '605f60 fffffb a6a5a1 555456 212123 8f8e89 f5eee1 535151')}
    ${metal('rail', '39383b fffffb a8a7a5 242427', true)}
    ${metal('brass', '753714 d9954f ffda99 c07b3a 8a4721 b4652d')}
    ${metal('amber', 'ffda99 d9954f b5612b 713316', true)}
    <linearGradient id="@glass" x2="1" y2=".6">
      <stop stop-color="#ffffff" stop-opacity=".5"/><stop offset=".29" stop-color="#d4d7da" stop-opacity=".18"/>
      <stop offset=".3" stop-color="#161b21" stop-opacity=".23"/><stop offset=".7" stop-color="#17181a" stop-opacity=".38"/>
      <stop offset="1" stop-color="#c5c6c8" stop-opacity=".28"/>
    </linearGradient>
    <radialGradient id="@shade"><stop stop-color="#09090a" stop-opacity=".72"/><stop offset="1" stop-color="#09090a" stop-opacity="0"/></radialGradient>`;
  const box = (x, y, w, h, depth, face='black', roof='smoke', flank='black') => `
    <g stroke="#19191d" stroke-width="1.25" stroke-linejoin="round">
      <rect transform="${plane(x,y)}" width="${w}" height="${depth}" fill="url(#@${roof})"/>
      <rect transform="${side(x+w,y+w*.13)}" width="${depth}" height="${h}" fill="url(#@${flank})"/>
      <rect transform="${front(x,y)}" width="${w}" height="${h}" fill="url(#@${face})"/>
    </g>`;
  const bolt = (x,y) => `<circle cx="${x}" cy="${y}" r="3" fill="#17181b" stroke="#969698"/>
    <path d="M${x-1.6} ${y+1}l3.2-2" stroke="#dbd6d1"/>`;

  // A reel is seen slightly off-axis, with the rim in front of the windings.
  function reel(x,y,color) {
    return `<g transform="translate(${x} ${y})">
      <path d="M-22 52V0H21V52" fill="none" stroke="#27272a" stroke-width="9"/>
      <ellipse cx="22" cy="-9" rx="36" ry="43" fill="url(#@smoke)" stroke="#16171a" stroke-width="2"/>
      <path d="M-3 -38L19 -47C65 -49 63 26 25 29L2 38Z" fill="${color}" stroke="#141518"/>
      ${repeat(10,i=>`<path d="M${i*2.35} ${-38-i}c42 -2 43 75 2 76" fill="none" stroke="#141414" opacity=".35"/>`)}
      <g transform="matrix(.84 .1 0 1 0 0)" stroke="#18181c">
        <circle r="43" fill="url(#@smoke)" stroke="#aaa9a5" stroke-width="1.5"/>
        <circle r="38" fill="#141517"/>
        ${repeat(6,i=>`<path transform="rotate(${i*60})" d="M-12 -31Q0 -36 12 -31L5 -14H-5Z" fill="${color}"/>`)}
        <circle r="13" fill="url(#@steel)"/><circle r="8" fill="#17181a"/><circle r="4" fill="url(#@edge)"/>
      </g>
    </g>`;
  }

  // Keep the centre under the nozzle as both edges of the plate move.
  function bed(size, width, depth) {
    const x = 292 - (width + depth) / 2;
    const y = 327 - width * .065 + depth * .22;
    return `<g data-part="${size}-bed" data-show="${size}">
      ${box(x+14, y+8, width-16, 10, depth-12, 'steel','smoke','smoke')}
      ${box(x, y, width, 10, depth, 'amber','black','amber')}
      <g transform="${plane(x,y)}" stroke="#afaaa0" opacity=".55">
        ${repeat(Math.floor(width/20), i=>`<path d="M${i*20+12} 4v${depth-8}"/>`)}
        ${repeat(Math.floor(depth/16), i=>`<path d="M8 ${i*16+8}h${width-16}"/>`)}
        <rect x="4" y="4" width="${width-8}" height="${depth-8}" fill="none" stroke="#ffe0ab" stroke-width="2"/>
      </g>
    </g>`;
  }

  function printer() {
    const post = (x,y) => `${box(x,y,16,232,11,'smoke')}
      <path d="M${x+4} ${y}v232m6 -232v232" stroke="#141519" stroke-width="2"/>
      <path d="M${x+1} ${y}v232" stroke="#d2cbc1"/>`;
    return `
    <ellipse cx="306" cy="425" rx="267" ry="64" fill="url(#@shade)"/>
    ${box(103,416,42,13,22)}${box(317,444,45,13,25)}${box(436,398,27,13,29)}
    ${box(88,372,292,46,124,'smoke','black','black')}
    <g transform="${front(88,372)}">
      <path d="M0 4H292" stroke="#ffb75c" stroke-width="3"/>
      ${repeat(12,i=>`<rect x="${18+i*5}" y="15" width="2.6" height="19" rx="1" fill="#101114"/>`)}
      <text x="99" y="29" fill="#fff5df" font-size="13" letter-spacing="3">FOLD 03</text>
      <rect x="195" y="10" width="76" height="30" rx="4" fill="#0b0c0f" stroke="#7b7b7d"/>
      <path d="M203 19h32m-32 6h21m-21 6h27" stroke="#efae68" stroke-width="2.6"/>
      <circle cx="256" cy="25" r="10" fill="url(#@steel)"/><circle cx="256" cy="25" r="7" fill="#323337"/>
    </g>
    <g transform="${side(380,410)}">
      ${repeat(14,i=>`<rect x="${11+i*5}" y="12" width="3" height="22" fill="#101114"/>`)}
      ${bolt(113,34)}
    </g>
    ${post(201,90)}${post(477,126)}
    ${box(201,106,276,24,11,'black')}
    <g data-part="back" data-show="closed">${box(205,114,270,209,5,'smoke')}</g>
    ${repeat(2,i=>`<g transform="translate(${221+i*235} ${111+i*31})">
      <rect width="8" height="208" fill="url(#@steel)"/>
      ${repeat(48,j=>`<path d="M0 ${j*4+10}l8 -2" stroke="#111114" opacity=".75"/>`)}
    </g>`)}
    ${repeat(2, i => box(181+i*128,355+i*16.64,18,29,92,'smoke','steel'))}
    ${bed('standard',166,68)}
    ${bed('xl',250,106)}
    <g transform="translate(292 327)">
      <ellipse cy="3" rx="65" ry="18" fill="url(#@shade)"/>
      ${repeat(29,i=>{
        const r = 31 + Math.sin(i*.18)*10;
        return `<ellipse cy="${-i*2.5}" rx="${r}" ry="8" fill="url(#@brass)" stroke="#9e501e" stroke-width=".8"/>`;
      })}
      <ellipse cy="-70" rx="17" ry="5" fill="#693619" stroke="#ffcf83" stroke-width="2"/>
    </g>
    ${box(140,193,271,21,17,'smoke')}
    <g transform="${front(140,193)}">
      <rect y="4" width="271" height="7" fill="url(#@rail)"/>
      <path d="M0 16h271" stroke="#0e0e0f" stroke-width="4" stroke-dasharray="2 1"/>
    </g>
    <g data-motion="cable">
      <path d="M282 193C282 127 429 155 422 245" fill="none" stroke="#161719" stroke-width="10"/>
      <path d="M282 193C282 127 429 155 422 245" fill="none" stroke="#65666b" stroke-width="7" stroke-dasharray="3 4"/>
    </g>
    <g data-motion="print-head">
      ${box(255,182,61,51,19,'ivory','edge','smoke')}
      <g transform="${front(255,182)}">
        <rect x="4" y="4" rx="4" width="53" height="43" fill="url(#@black)"/>
        <circle cx="30" cy="25" r="18" fill="#18181a" stroke="#bf8043" stroke-width="2"/>
        ${repeat(8,i=>`<path transform="rotate(${i*45} 30 25)" d="M30 25q-8 -7 -1 -15l6 1Z" fill="#77777b"/>`)}
        <circle cx="30" cy="25" r="5" fill="url(#@steel)"/>
        <circle data-motion="head-marker" opacity="0" cx="30" cy="25" r="21" fill="none" stroke="#ffce80" stroke-width="4"/>
        <path d="M23 51h24v7l-9 7h-5l-10 -7Z" fill="url(#@brass)" stroke="#342515"/>
      </g>
    </g>
    ${post(88,140)}${post(364,176)}
    <g data-part="cladding" data-show="closed" transform="${side(380,178)}">
      <rect width="124" height="232" fill="url(#@edge)" stroke="#28282a"/>
      <rect x="10" y="13" width="104" height="205" rx="8" fill="url(#@ivory)" stroke="#938775"/>
      ${repeat(6,i=>`<rect x="24" y="${160+i*8}" width="76" height="4" rx="2" fill="#373739"/>`)}
    </g>
    <g data-part="filter" data-show="filter" transform="${side(395,213)}">
      <rect width="100" height="126" rx="10" fill="#151519" stroke="#141417"/>
      <rect x="10" y="9" width="100" height="126" rx="10" fill="url(#@black)" stroke="#141417"/>
      <circle cx="60" cy="65" r="42" stroke="#d9954f" stroke-width="4" fill="#111114"/>
      ${repeat(9,i=>`<path transform="rotate(${40*i} 60 65)" d="M60 65Q30 46 53 29L68 29Z" fill="url(#@smoke)"/>`)}
      ${repeat(5,i=>`<circle cx="60" cy="65" r="${10+6*i}" stroke="#b3b0ac" stroke-width="1.6" fill="none"/>`)}
      <circle cx="60" cy="65" r="9" fill="url(#@steel)"/>
      <rect x="40" y="117" width="40" height="4" rx="2" fill="#ffb05b"/>
    </g>
    <g data-part="door" data-show="closed" transform="${front(88,140)}">
      <rect x="3" y="7" width="286" height="223" rx="6" fill="url(#@glass)" stroke="url(#@edge)" stroke-width="13"/>
      <path d="M12 18H280V220H12Z" stroke="#28282a" fill="none" stroke-width="4"/>
      <path d="M42 216L143 20h40L82 216Z" fill="#fff" opacity=".13"/>
      <path d="M259 77h-10v71h10" stroke="#18181c" stroke-width="11" fill="none"/>
      <rect x="242" y="72" width="12" height="81" rx="5" fill="url(#@brass)"/>
      <rect x="-3" y="33" width="14" height="35" rx="3" fill="url(#@steel)"/>
      <rect x="-3" y="163" width="14" height="35" rx="3" fill="url(#@steel)"/>
    </g>
    ${box(88,123,292,24,124,'smoke','smoke','black')}
    <g transform="${plane(88,123)}">
      <rect x="17" y="12" width="255" height="99" rx="4" fill="#161619" stroke="#8c8c8c" stroke-width="2"/>
      <rect data-part="lid" data-show="closed" x="17" y="12" width="255" height="99" fill="url(#@glass)"/>
    </g>
    <g transform="${front(88,123)}">${bolt(10,12)}${bolt(282,12)}
      <path d="M24 13H89" stroke="#e99847" stroke-width="4"/>
      <path d="M0 1H292" stroke="#aba8a3"/></g>
    <g data-part="single-feed" data-show="single">
      ${box(218,105,107,9,38,'black')}
      ${reel(261,57,'url(#@amber)')}
    </g>
    <g data-part="dual-feed" data-show="dual">
      ${box(171,102,194,12,39,'amber')}
      ${reel(210,53,'url(#@ivory)')}${reel(308,66,'url(#@amber)')}
    </g>
    <g data-part="triple-feed" data-show="multi">
      ${box(126,97,283,12,39,'amber')}
      ${reel(164,48,'url(#@ivory)')}${reel(258,60,'url(#@amber)')}${reel(352,72,'#b86547')}
    </g>`;
  }

  function cup(tray, transform) {
    return `<g data-show="${tray}" transform="${transform}">
        <ellipse cy="25" rx="53" ry="15" fill="url(#@shade)"/>
        <path d="M27 -9C61 -18 50 14 23 14" stroke="#ded6c9" stroke-width="8" fill="none"/>
        <ellipse cy="20" rx="48" ry="11" fill="url(#@edge)" stroke="#504741"/>
        <path d="M-33 -12Q-31 16 -12 19H12Q31 16 33 -12Z" fill="url(#@ivory)" stroke="#aaa297"/>
        <ellipse cy="-12" rx="33" ry="8" fill="#723516" stroke="#fff9ee" stroke-width="4"/>
        <ellipse cy="-11" rx="27" ry="5" fill="#b46b33"/>
        <path d="M-29 -4Q0 3 29 -4" fill="none" stroke="#c07b3a" stroke-width="2"/>
      </g>`;
  }

  function brewGroup(x) {
    const y = 206 + (x-90)*.13;
    return `<g transform="translate(${x} ${y})">
      ${cup('flat','translate(-18 121)')}
      ${cup('raised','translate(-18 108) scale(.74 .65)')}
      <rect x="-24" y="-10" width="48" height="51" fill="url(#@steel)"/>
      ${repeat(3,i=>`<rect x="-28" y="${5+i*7}" width="56" height="4" rx="2" fill="url(#@steel)" stroke="#222"/>`)}
      <g transform="translate(-11 37)">
        <path d="M-15 28v8q0 6 8 6h13q8 0 8 -6v-8M0 42v9" fill="none" stroke="url(#@rail)" stroke-width="9"/>
        <ellipse cy="26" rx="33" ry="9" fill="#17181a"/>
        <rect x="-33" width="66" height="27" rx="6" fill="url(#@steel)" stroke="#333"/>
        <ellipse rx="33" ry="8" fill="url(#@edge)" stroke="#393838"/>
        <path d="M-33 10q33 11 66 0" fill="none" stroke="#322a24" stroke-width="4"/>
        <path d="M-33 23q33 11 66 0" fill="none" stroke="#e2dfd9" stroke-width="2"/>
        <g data-motion="brew" opacity="0" fill="none" stroke-linecap="round">
          <path d="M-31 10q31 11 62 0" stroke="#c07b3a" stroke-width="10"/>
          <path d="M-31 10q31 11 62 0" stroke="#ffedbd" stroke-width="4"/>
          <ellipse rx="32" ry="8" stroke="#ffce80" stroke-width="3"/>
        </g>
        <g transform="translate(-19 20) rotate(-16) scale(.93 1)">
          <rect x="-39" y="-6" width="42" height="12" rx="4" fill="url(#@rail)" stroke="#171717"/>
          <path d="M-32 -9L-92 -12Q-107 -12 -107 0Q-107 12 -92 12L-32 9Z" stroke="#111114" stroke-width="2" fill="url(#@black)"/>
          <path d="M-94 -7L-46 -5" stroke="#878787" stroke-width="2.5" stroke-linecap="round"/>
          <rect x="-42" y="-10" width="8" height="20" fill="url(#@amber)"/>
        </g>
      </g>
    </g>`;
  }

  // The wisps share the nozzle's local origin, including on the angled sleeve.
  function steam(x, y) {
    return `<g transform="translate(${x} ${y})" fill="none" stroke="#fffaf1" stroke-linecap="round">
      <path data-motion="steam" opacity="0" pathLength="1" stroke-width="6"
        d="M0 0c18 9 44 -1 30 -24s-7 -32 8 -43 6 -29 -2 -39"/>
      <path data-motion="steam" opacity="0" pathLength="1" stroke-width="4"
        d="M1 0c25 15 58 -3 47 -26s-2 -34 11 -43 14 -23 7 -39"/>
      <path data-motion="steam" opacity="0" pathLength="1" stroke-width="3"
        d="M-1 0c9 5 26 -6 16 -22s-11 -24 -2 -36 2 -19 -3 -28"/>
    </g>`;
  }

  function espresso() {
    return `
    <ellipse cx="311" cy="404" rx="282" ry="68" fill="url(#@shade)"/>
    ${box(82,386,46,16,30)}${box(349,420,46,16,30)}${box(473,373,32,14,24)}
    ${box(160,129,336,232,44,'steel','edge','black')}
    <g transform="${front(160,129)}">
      <rect y="80" width="336" height="149" fill="url(#@black)" opacity=".67"/>
      <path d="M13 101H312" stroke="#fdd59c" stroke-width="4"/>
    </g>
    ${box(69,358,347,30,125,'steel','edge','black')}
    <g data-part="flat-tray" data-show="flat" transform="${plane(69,358)}">
      <rect x="10" y="6" width="313" height="91" rx="6" fill="url(#@rail)" stroke="#504741"/>
      ${repeat(34,i=>`<rect x="${19+9*i}" y="12" width="5" height="78" rx="2" fill="#1e1e21"/>`)}
      <path d="M11 45H322M11 50H322" stroke="#cec9c3" stroke-width="2"/>
    </g>
    <g data-part="raised-tray" data-show="raised">
      <g transform="${plane(69,358)}">
        <rect x="267" y="6" width="56" height="91" rx="6" fill="url(#@rail)" stroke="#504741"/>
        ${repeat(5,i=>`<rect x="${273+i*10}" y="12" width="5" height="78" rx="2" fill="#1e1e21"/>`)}
      </g>
      ${box(90,337,245,21,80,'amber','smoke','black')}
      <g transform="${plane(90,337)}">
        <rect x="5" y="4" width="235" height="72" rx="5" fill="url(#@rail)" stroke="#27272a"/>
        ${repeat(25,i=>`<rect x="${12+9*i}" y="9" width="4" height="62" rx="2" fill="#252529"/>`)}
      </g>
      <g transform="${front(90,337)}">
        ${bolt(10,11)}${bolt(235,11)}
        ${repeat(10,i=>`<rect x="${27+i*20}" y="7" width="12" height="6" rx="3" fill="#372c25"/>`)}
      </g>
    </g>
    <g transform="${front(69,358)}">
      <rect y="7" width="347" height="19" fill="url(#@black)"/>
      <path d="M0 6H347" stroke="#f1ad6d" stroke-width="3"/>
      <rect x="142" y="10" width="63" height="9" rx="4" fill="#111114" stroke="#787570"/>
    </g>
    <g transform="${side(416,175)}">
      <rect width="126" height="231" rx="9" fill="url(#@amber)" stroke="#45281e" stroke-width="2"/>
      <rect x="8" y="17" width="110" height="204" rx="9" fill="none" stroke="#ffda99"/>
      ${repeat(9,i=>`<rect x="16" y="${114+i*10}" width="30" height="5" rx="2" fill="#522e1d"/>`)}
      ${bolt(17,92)}${bolt(16,210)}
    </g>
    <g data-show="tank" data-part="reservoir" transform="${side(470,164)}">
      <rect y="18" width="80" height="191" rx="13" fill="url(#@smoke)" stroke="#29282b" stroke-width="2"/>
      <rect x="7" y="37" width="66" height="162" rx="8" fill="#d6dfe0" stroke="#222"/>
      <path d="M7 86Q23 77 40 86T73 86V190Q73 199 65 199H15Q7 199 7 190Z" fill="#73959a"/>
      <rect x="7" y="37" width="66" height="162" rx="8" fill="url(#@glass)"/>
      <path d="M14 43v145" stroke="#fff" stroke-width="4" opacity=".8"/>
      ${repeat(7,i=>`<path d="M60 ${60+19*i}h13" stroke="#252528" stroke-width="3"/>`)}
      <rect x="-4" y="15" width="89" height="17" rx="4" fill="url(#@black)"/>
    </g>
    <g data-show="line" data-part="inlet">
      <g transform="${side(471,220)}">
        <rect width="63" height="127" rx="8" fill="url(#@black)" stroke="#353537"/>
        ${bolt(11,12)}${bolt(51,114)}
        <circle cx="32" cy="59" r="25" fill="url(#@steel)"/>
        <circle cx="32" cy="59" r="19" fill="#161619"/>
      </g>
      <path d="M505 265l40 6q25 4 25 29v70q0 25 -25 36l-28 12" fill="none" stroke="#1b1b1e" stroke-width="19"/>
      <path d="M505 262l40 6q22 4 22 29v70q0 25 -25 36l-28 12" fill="none" stroke="#65666b" stroke-width="5"/>
      <g transform="${front(496,247)}">
        <rect width="37" height="36" rx="5" fill="url(#@amber)" stroke="#291d12"/>
        <rect x="9" y="-3" width="13" height="42" rx="3" fill="url(#@rail)"/>
      </g>
      <rect x="504" y="410" width="26" height="27" rx="3" transform="rotate(-25 517 423)" fill="url(#@amber)" stroke="#211914"/>
    </g>
    <g data-show="one" data-part="central-group">${brewGroup(260)}</g>
    <g data-show="two" data-part="paired-groups">${brewGroup(176)}${brewGroup(319)}</g>
    ${box(89,117,329,88,125,'ivory','edge','amber')}
    <g transform="${plane(89,117)}">
      <rect x="14" y="11" width="300" height="103" rx="8" fill="url(#@smoke)" stroke="#343437" stroke-width="2"/>
      ${repeat(9,i=>`<path d="M26 ${20+i*10}h276" stroke="#bdb9b2" stroke-width="3"/>`)}
      <path d="M13 18v91h302V18" fill="none" stroke="#161619" stroke-width="9" transform="translate(-26 26)"/>
      <path d="M13 18v91h302V18" fill="none" stroke="#ccc7c1" stroke-width="5" transform="translate(-26 26)"/>
    </g>
    ${repeat(2,i=>`<path d="M${120+301*i} ${111+39*i}v-14" stroke="#a9a7a4" stroke-width="6"/>`)}
    <g transform="${front(89,117)}">
      <rect width="329" height="90" rx="7" fill="url(#@ivory)" stroke="#534940" stroke-width="1.5"/>
      <path d="M4 5H325" stroke="#fffaf4" stroke-width="3"/>
      <rect y="75" width="329" height="15" rx="3" fill="url(#@black)"/>
      <rect y="72" width="329" height="5" fill="url(#@brass)"/>
      <text x="125" y="32" font-size="16" font-weight="bold" letter-spacing="4" fill="#373336">RIVA</text>
      ${repeat(4,i=>`<rect x="${123+i*20}" y="46" width="14" height="12" rx="3" fill="url(#@black)" stroke="#5f574c"/>
        <path d="M${127+i*20} 50h6" stroke="#fdb763" stroke-width="2"/>`)}
      <g transform="translate(49 36)">
        <circle r="30" fill="url(#@steel)" stroke="#292625" stroke-width="2"/>
        <circle r="24" fill="#faf6eb" stroke="#262524" stroke-width="3"/>
        ${repeat(15,i=>`<path transform="rotate(${i*18-126})" d="M0 -21v${i%2?3:6}" stroke="#28282a" stroke-width="1.8"/>`)}
        <path d="M-4 5L12 -14" stroke="#a74e23" stroke-width="3"/>
        <circle r="4" fill="#272527"/>
      </g>
    </g>
    <g data-part="steam-wand" data-show="steam">
      <path d="M394 246v30q0 11 -11 18l-16 10q-11 7 -8 19l11 47" fill="none" stroke="#1b1b1d" stroke-width="13"/>
      <path d="M393 246v30q0 11 -11 18l-16 10q-11 7 -8 19l11 47" fill="none" stroke="#dad8d4" stroke-width="7"/>
      <path d="M391 246v30q0 11 -11 18l-16 10q-11 7 -8 19l11 47" fill="none" stroke="#fff" stroke-width="2"/>
      <rect x="350" y="311" width="18" height="30" rx="6" transform="rotate(-13 359 326)" fill="url(#@black)"/>
      <rect x="363" y="361" width="15" height="18" rx="4" transform="rotate(-13 370 370)" fill="url(#@steel)" stroke="#232327"/>
      ${steamDial()}
      ${steam(372,379)}
    </g>
    <g data-part="insulated-wand" data-show="insulated">
      <path d="M394 246v17q0 12 -7 25l-14 40q-6 15 1 27l9 15" fill="none" stroke="#151518" stroke-width="16"/>
      <path d="M392 246v17q0 12 -7 25l-14 40q-6 15 1 27l9 15" fill="none" stroke="#c7c5c2" stroke-width="8"/>
      <g transform="translate(390 278) rotate(19)">
        <rect x="-15" y="-8" width="30" height="76" rx="10" fill="url(#@brass)" stroke="#38251a" stroke-width="2"/>
        <rect x="-16" y="4" width="32" height="51" rx="6" fill="url(#@smoke)" stroke="#171719" stroke-width="2"/>
        ${repeat(7,i=>`<path d="M-14 ${10+i*6}q14 5 28 0" fill="none" stroke="#121214" stroke-width="3"/>`)}
        <path d="M-11 0h22M-11 60h22" stroke="#ffe1ae" stroke-width="2"/>
      </g>
      <rect x="372" y="357" width="19" height="23" rx="4" transform="rotate(-28 382 368)" fill="url(#@brass)" stroke="#252528"/>
      ${steamDial()}
      ${steam(387,378)}
    </g>`;
  }

  function steamDial() {
    return `<g>
      <circle cx="386" cy="196" r="28" fill="url(#@steel)" stroke="#272727"/>
      <circle cx="376" cy="201" r="25" fill="url(#@black)" stroke="#161619" stroke-width="2"/>
      ${repeat(18,i=>`<path transform="rotate(${20*i} 376 201)" d="M376 177v5" stroke="#77777b" stroke-width="2"/>`)}
      <circle cx="376" cy="201" r="16" fill="url(#@smoke)" stroke="#d9954f" stroke-width="2"/>
      <path d="M376 187v10" stroke="#fff" stroke-width="3"/>
    </g>`;
  }

  return (product, prefix) => {
    const drawing = product === 'printer' ? printer() : espresso();
    // Use independent paint servers for the hero thumbnails and the large previews.
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -18 600 508" aria-hidden="true" focusable="false">
      <defs>${finishes}</defs>${drawing}</svg>`.replaceAll('@', prefix + '-');
  };
})();
