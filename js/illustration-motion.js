// Each drawing owns its playback. Cancelling a replay never touches a product
// transition, the configuration controls or the highlights in the feature tree.
window.bindIllustrationMotion = function (surface, getMode) {
  const labels = {
    printer: [['Druckkopf bewegen', 'Move print head'], ['Druckkopf markieren', 'Highlight print head']],
    steam: [['Dampf zeigen', 'Show steam'], ['Dampfaustritt markieren', 'Highlight steam outlet']],
    brew: [['Brühgruppe beleuchten', 'Light up brew group'], ['Brühgruppe markieren', 'Highlight brew group']],
    pair: [['Brühgruppen beleuchten', 'Light up brew groups'], ['Brühgruppen markieren', 'Highlight brew groups']],
    architecture: [['Lichtlauf starten', 'Run light sequence'], ['Lichtweg markieren', 'Highlight light path']]
  };
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'motion-button';
  surface.after(button);
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const still = () => reduced.matches || !surface.animate;
  const running = [];

  function stop() {
    for (const animation of running) animation.cancel();
    running.length = 0;
  }
  function updateLabel() {
    const mode = getMode();
    const pair = mode === 'brew' && surface.querySelector('[data-part=paired-groups][display=inline]');
    button.textContent = labels[pair ? 'pair' : mode][still() ? 1 : 0][document.documentElement.lang === 'en' ? 1 : 0];
  }
  function reset() {
    stop();
    surface.removeAttribute('data-still');
    if (still()) button.setAttribute('aria-pressed', 'false');
    else button.removeAttribute('aria-pressed');
    updateLabel();
  }
  function animate(element, frames, duration, delay = 0) {
    const animation = element.animate(frames, {
      duration, delay, easing:'ease-in-out', id:'illustration-' + element.dataset.motion
    });
    if (animation) running.push(animation);
  }

  function play() {
    stop();
    const mode = getMode();
    if (mode === 'printer') {
      // Travel left along the projected rail (slope .13), clear of both posts.
      // Stretch the cable from its fixed anchor at x=422 to follow the carriage.
      const roundTrip = transform => [
        {transform:'none', easing:'ease-in-out'}, {transform, easing:'ease-in-out'}, {transform:'none'}
      ];
      animate(surface.querySelector('[data-motion=print-head]'), roundTrip('translate(-56px, -7.28px)'), 1350);
      animate(surface.querySelector('[data-motion=cable]'),
        roundTrip('translateX(422px) matrix(1.4, .052, 0, 1, 0, 0) translateX(-422px)'), 1350);
      return;
    }
    if (mode === 'brew') {
      const lamps = surface.querySelectorAll('[data-part][display=inline] [data-motion=brew]');
      lamps.forEach((lamp, i) => animate(lamp, [{opacity:0}, {opacity:1}, {opacity:1}, {opacity:0}], 1050, i * 95));
      return;
    }
    // Normalised path lengths let a single dash travel once along each edge
    // or plume. The base path stays invisible before and after the animation.
    const steam = mode === 'steam';
    const layer = document.documentElement.dataset.theme === 'light' ? '.drawing-light-run' : '#architecture';
    const selector = steam ? '[data-part][display=inline] [data-motion=steam]' : layer + ' [data-motion=trace]';
    const length = steam ? .62 : .23;
    surface.querySelectorAll(selector).forEach((path, i) => {
      animate(path, [
        {opacity:0, strokeDashoffset:length},
        {opacity:1, offset:.22},
        {opacity:steam ? .76 : 1, offset:.68},
        {opacity:0, strokeDashoffset:-1}
      ], steam ? 1050 : 780, steam ? i * 105 : Number(path.dataset.level) * 295);
    });
  }

  function activate() {
    if (!still()) return play();
    const pressed = button.getAttribute('aria-pressed') !== 'true';
    button.setAttribute('aria-pressed', String(pressed));
    if (pressed) surface.dataset.still = getMode();
    else surface.removeAttribute('data-still');
  }

  // Native clicks cover taps, Enter and Space without intercepting touch gestures.
  surface.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'mouse' || event.buttons) return;
    if (still()) surface.dataset.still = getMode();
    else play();
  });
  surface.addEventListener('pointerleave', () => {
    if (button.getAttribute('aria-pressed') !== 'true') surface.removeAttribute('data-still');
  });
  surface.addEventListener('click', activate);
  button.addEventListener('click', activate);
  reduced.addEventListener('change', reset);
  document.addEventListener('resume:lang-change', updateLabel);
  reset();
  return reset;
};
