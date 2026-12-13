// Orthographic section through three circular decks. All labels
// are HTML, so the diagram never needs to scale its text down with the SVG.
(() => {
  const svg = document.getElementById('architecture');
  const copper = 'var(--copper-lt)', ivory = 'var(--warm-wh)';
  const bronze = 'var(--copper)', shade = 'var(--copper-dk)';
  const ink = 'var(--ink)', slate = 'var(--slate)', line = 'var(--rule)';
  const ns = svg.namespaceURI;
  function add(tag, attrs, parent = svg) {
    const node = document.createElementNS(ns, tag);
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v);
    parent.append(node);
    return node;
  }
  const defs = add('defs', {});
  function gradient(id, colors, radial = false) {
    const g = add(radial ? 'radialGradient' : 'linearGradient', { id }, defs);
    colors.forEach(([color, opacity = 1], i) => add('stop', {
      offset: i / (colors.length - 1), 'stop-color': color, 'stop-opacity': opacity
    }, g));
  }
  gradient('light', [[ivory], [copper, .62], [bronze, .22], [shade, 0]], true);
  gradient('glass', [[copper, .42], [shade, .6], [ink, .93], [slate], [ink]], true);
  gradient('metal', [[shade], [ink], [slate], [shade, .52], [ink], [bronze]]);
  gradient('shaft', [[bronze, .05], [copper, .52], [ivory], [copper, .52], [bronze, .05]]);
  const path = (d, stroke, width = 1, opacity = 1, attrs = {}) =>
    add('path', { d, stroke, 'stroke-width': width, opacity, fill: 'none', ...attrs });
  const ellipse = (y, r, h, fill, stroke = 'none', opacity = 1, attrs = {}) =>
    add('ellipse', { cx: 340, cy: y, rx: r, ry: h, fill, stroke, opacity, ...attrs });
  function light(x, y, color, size = 3) {
    add('circle', {cx: x, cy: y, r: size * 2.8, fill: color, opacity: .14});
    add('circle', {cx: x, cy: y, r: size, fill: color, stroke: ivory, 'stroke-width': .6});
  }
  const point = (angle, r, y) => [340 + Math.cos(angle) * r, y + Math.sin(angle) * r * .34];
  // Perspective ribs and the wiring behind the three levels.
  for (let i = -10; i <= 10; i++) {
    path('M340 180 L' + (340 + 104 * i) + ' 550', bronze, .8, .26);
    path('M' + (340 + 32 * i) + ' 0 v360', bronze, .7, .17);
  }
  for (let i = 0; i < 10; i++) path('M0 ' + (217 + i * i * 4) + ' h680', bronze, .8, .22);
  for (const side of [-1, 1]) {
    for (let i = 0; i < 7; i++) {
      const x = 340 + side * (166 + i * 13);
      const y = 52 + i * 24;
      const color = i % 3 === 1 ? ivory : copper;
      path('M' + x + ' 0 V' + y + ' l' + (-side * 42) + ' 32 v225', color, 1, .32);
      light(x, y, color, 1.7);
    }
  }

  function deck(y, r, level) {
    const h = r * .34;
    const edge = 'M' + (340 - r) + ' ' + y + ' a' + r + ' ' + h + ' 0 0 0 ' + r * 2 + ' 0';
    path(edge + ' v16 a' + r + ' ' + h + ' 0 0 1 -' + r * 2 + ' 0Z',
      shade, 1, 1, {fill: 'url(#metal)'});
    path(edge, copper, 1.5, .7, { transform: 'translate(0 11)', 'stroke-dasharray': '48 6 2 6 5 28' });
    ellipse(y, r, h, 'url(#glass)', copper);
    for (const scale of [.96, .87, .78, .54, .49, .31]) {
      ellipse(y, r * scale, h * scale, 'none', copper, scale === .87 ? .72 : .34,
        { 'stroke-dasharray': scale === .78 ? '2 5' : 'none' });
    }
    for (let i = 0; i < 72; i++) {
      const a = i * Math.PI / 36;
      const major = i % 6 === 0;
      const color = i % 18 === 6 ? ivory : copper;
      path('M' + point(a, r * .98, y) + ' L' + point(a, r * (major ? .54 : .9), y), color, major ? 1.3 : 1, .52);
      if (major) light(...point(a, r * .87, y), color, 2.2);
    }
    for (let i = 0; i < 3; i++) {
      const a = (i * 2 / 3 + .2 + level * .26) * Math.PI;
      const [x, endY] = point(a, r * .78, y);
      const d = 'M340 ' + y + ' L' + point(a - .28, r * .5, y) + ' L' + x + ' ' + endY +
        ' l' + (x < 340 ? -36 : 36) + ' 25 H' + (x < 340 ? 0 : 680);
      path(d, i === 1 ? ivory : copper, 1.4, .45);
      path(d, level === 1 ? ivory : copper, 3, 1, {class: 'route tier-' + level, pathLength: 1});
      light(x, endY, level === 1 ? ivory : copper);
    }
    ellipse(y, r * .67, h * .72, 'url(#light)');
    ellipse(y, r * .36, h * .36, 'none', ivory, .95, {'stroke-width': 2});
    ellipse(y, r * .41, h * .41, 'none', ivory, .95, {'stroke-width': 2, 'stroke-dasharray': '19 7 3 6'});
    path(edge, ivory, 4, 0, {'data-motion':'trace', 'data-level':level, pathLength:1});
  }

  deck(420, 253, 2);
  for (const [top, bottom, radius] of [[266, 420, 209], [112, 266, 148]]) {
    add('rect', { x: 312, y: top, width: 56, height: bottom - top, fill: 'url(#shaft)', opacity: .82 });
    for (const dx of [-92, -74, -42, 42, 74, 92]) {
      path('M' + (340 + dx) + ' ' + top + ' V' + bottom, Math.abs(dx) === 74 ? ivory : copper, 1.4, .7,
        {'stroke-dasharray': '19 4 5 3 57 4'});
    }
    for (let k = 1; k < 5; k++) ellipse(top + k * 30, 44, 13, 'none', copper, .46);
    deck(top, radius, top === 112 ? 0 : 1);
  }
  // Faceted core suspended just above the rules deck.
  ellipse(218, 125, 117, 'url(#light)');
  path('M340 155 L394 182 340 210 286 182Z', ivory, 2, 1, {fill:line});
  path('M286 182 L340 210 V266 L286 238Z', ivory, 2, 1, {fill:copper});
  path('M394 182 L340 210 V266 L394 238Z', ivory, 2, 1, {fill:shade});
  path('M340 155 V211 M286 238 L340 211 394 238', ivory, 1, .72);
  for (let i = 0; i < 3; i++) {
    const x = 266 + i * 74;
    const y = i === 1 ? 76 : 96;
    path('M' + x + ' ' + y + ' L340 112', copper, 1.7);
    add('rect', {x:x-8, y:y-8, width:16, height:16, fill:slate, stroke:copper, transform:'rotate(45 '+x+' '+y+')'});
    light(x, y, i === 1 ? ivory : copper, 4);
  }
  for (const [d, x, y, color] of [
    ['M0 104 H158 L213 132 H262',262,132,copper],
    ['M680 257 H509 L458 287 H404',404,287,ivory],
    ['M0 430 H182 L234 399 H305',305,399,copper]
  ]) {
    path(d, color, 6, .18);
    path(d, color, 1.7);
    light(x, y, color, 4);
  }

  // Match the projected front edges of the three plates in the original image.
  const overlay = document.createElementNS(ns, 'svg');
  overlay.setAttribute('class', 'drawing-light-run');
  overlay.setAttribute('viewBox', '0 0 680 540');
  overlay.setAttribute('preserveAspectRatio', 'none');
  overlay.setAttribute('aria-hidden', 'true');
  svg.parentElement.querySelector('.technical-drawing').after(overlay);
  [[107, .83], [266, 1], [417, 1.14]].forEach(([y, scale], level) => {
    add('path', {
      d:'M-182 0 0 74 182 0', transform:`translate(340 ${y}) scale(${scale})`,
      stroke:shade, 'stroke-width':5, fill:'none', opacity:0, pathLength:1,
      'data-motion':'trace', 'data-level':level
    }, overlay);
  });
  const reset = window.bindIllustrationMotion(svg.parentElement, () => 'architecture');
  document.getElementById('theme-toggle').addEventListener('click', reset);
})();
