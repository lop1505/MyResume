// The original level class is the only source of the four-segment rating.
// Keep graphics outside translated text nodes so language changes preserve them.
(() => {
  const ns = 'http://www.w3.org/2000/svg';
  for (const label of document.querySelectorAll('.skill-level')) {
    const level = [1, 2, 3, 4].find(n => label.classList.contains('level-' + n));
    if (!level) continue;
    const ring = document.createElementNS(ns, 'svg');
    ring.setAttribute('class', 'skill-ring');
    ring.setAttribute('viewBox', '0 0 64 64');
    ring.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < 4; i++) {
      const segment = document.createElementNS(ns, 'path');
      segment.setAttribute('d', 'M36 6 A26.3 26.3 0 0 1 58 28');
      segment.setAttribute('transform', 'rotate(' + i * 90 + ' 32 32)');
      segment.setAttribute('class', i < level ? 'filled' : 'empty');
      segment.setAttribute('pathLength', '1');
      ring.append(segment);
    }
    const value = document.createElementNS(ns, 'text');
    value.setAttribute('x', '32');
    value.setAttribute('y', '37');
    value.setAttribute('text-anchor', 'middle');
    value.textContent = level + '/4';
    ring.append(value);
    label.parentElement.prepend(ring);
  }
})();
