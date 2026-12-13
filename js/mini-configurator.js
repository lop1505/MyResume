// Both pages mount the same controls, model and drawing. The feature tree
// uses the same selection logic, with disclosure buttons around its groups.
window.mountProductLab = function ({id, host, product, model, title, groups, rule, thumbnail}) {
  const panel = document.getElementById(host);
  const opener = document.getElementById(id + '-open-btn');
  const tree = product === 'espresso';
  const heading = opener ? 'h2' : 'h1';
  const find = selector => panel.querySelector(selector);
  const t = pair => pair[document.documentElement.lang === 'en' ? 1 : 0];
  const label = ([de,en]) => `<span data-de="${de}" data-en="${en}">${de}</span>`;
  const defaults = Object.fromEntries(groups.map(group => [group.key, Object.keys(group.options)[0]]));
  const options = Object.assign({}, ...groups.map(group => group.options));
  const state = {...defaults};
  const locked = () => state[rule.driver] !== rule.requires;
  const disclosure = (name, content) => `<button type="button" class="branch" id="${id}-${name}"
    aria-controls="${id}-${name}-items" aria-expanded="true">${content}</button>`;
  const controls = groups.map(({key, name, options}) => {
    const groupLabel = tree ? disclosure(key, label(name) + '<small></small>') :
      `<p id="${id}-${key}">${label(name)}</p>`;
    return `<div class="feature">${groupLabel}
      <div class="choices" id="${id}-${key}-items" role="group" aria-labelledby="${id}-${key}">
        ${Object.entries(options).map(([value, name]) =>
          `<button type="button" class="choice" data-key="${key}" data-value="${value}"
            ${value === rule.target ? `aria-describedby="${id}-rule"` : ''}>${label(name)}<small></small></button>`
        ).join('')}
      </div>
    </div>`;
  }).join('');

  panel.innerHTML = `
    <div class="lab-heading">
      <div><p class="eyebrow">${label(['Fiktives Beispielmodell','Fictional example model'])} · ${model}</p>
        <${heading} id="${id}-title">${label(title)}</${heading}></div>
      ${opener ? `<button type="button" class="close-panel">${label(['Schließen','Close'])} ×</button>` : ''}
    </div>
    <div class="lab-body">
      <div class="preview" role="group">
        <div class="product-view">${window.productArt(product, id)}</div>
      </div>
      <div class="settings">
        ${tree ? `${disclosure('root', 'Riva · ' + label(['Siebträger','Espresso machine']))}
          <div class="branches" id="tree-root-items" role="group" aria-labelledby="tree-root">${controls}</div>` : controls}
        <p class="model-rule" id="${id}-rule"><strong>${label(['Modellregel','Model rule'])}</strong> ${label(rule.text)}</p>
        <div class="lab-result">
          <div role="status" aria-atomic="true">
            <strong>${label(['Ergebnis','Result'])}</strong>
            <p id="${id}-summary"></p>
            <p class="feedback"></p>
          </div>
          <button type="button" id="${id}-reset">${label(['Zurücksetzen','Reset'])}</button>
        </div>
      </div>
    </div>`;

  const choices = [...panel.querySelectorAll('.choice')];
  const branches = [...panel.querySelectorAll('.branch')];
  const preview = find('.preview');
  const resetMotion = window.bindIllustrationMotion(find('.product-view'), () => {
    if (!tree) return 'printer';
    return state.wand === 'plain' ? 'brew' : 'steam';
  });
  const parts = [...preview.querySelectorAll('[data-show]')];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let feedback = rule.blocked;
  const connection = rule.connect?.({find, options, rule, t, reduced});

  function render(changed = false) {
    const values = Object.values(state);
    const summary = values.map(value => t(options[value])).join(' · ');
    const blocked = locked();
    for (const choice of choices) {
      const {key, value} = choice.dataset;
      const selected = state[key] === value;
      const dependent = value === rule.target;
      choice.setAttribute('aria-pressed', String(selected));
      choice.setAttribute('aria-disabled', String(dependent && blocked));
      choice.querySelector('small').textContent = dependent && !selected
        ? t(blocked ? ['Gesperrt','Locked'] : ['Verfügbar','Available']) : '';
    }
    if (tree) {
      for (const {key} of groups) {
        find('#tree-' + key + ' small').textContent = t(options[state[key]]);
      }
      connection.update(state, blocked, feedback === rule.replaced);
    }
    preview.setAttribute('aria-label', model + ' · ' + summary);
    for (const part of parts) {
      const visible = values.includes(part.dataset.show);
      const wasHidden = part.getAttribute('display') === 'none';
      part.setAttribute('display', visible ? 'inline' : 'none');
      // Keep exported SVGs consistent in viewers that ignore display on groups.
      part.setAttribute('opacity', visible ? '1' : '0');
      if (changed && visible && wasHidden && !reduced.matches) {
        part.animate?.([{opacity: .18}, {opacity: 1}], {duration: 230, easing: 'ease-out'});
      }
    }
    if (changed) resetMotion();
    // Removals (for instance the steam wand) should also give brief feedback.
    if (changed && !reduced.matches) {
      preview.animate?.([{borderColor: 'var(--accent)'}, {borderColor: 'var(--edge)'}], {duration: 340});
    }
    find('#' + id + '-summary').textContent = summary;
    find('.feedback').textContent = t(feedback);
  }

  for (const button of choices) {
    button.addEventListener('click', () => {
      const {key, value} = button.dataset;
      if (value === rule.target && locked()) {
        feedback = rule.blocked;
        render();
        return;
      }
      if (state[key] === value) return;
      state[key] = value;
      // Resolve the dependent group before updating any visible or spoken output.
      if (locked() && state[rule.group] === rule.target) {
        state[rule.group] = defaults[rule.group];
        feedback = rule.replaced;
      } else {
        feedback = locked() ? rule.blocked : rule.available;
      }
      render(true);
    });
  }

  // Reverse tabbing can place focus beneath the sticky drawing on a small screen.
  find('.settings').addEventListener('focusin', event => {
    const button = event.target;
    if (!button.matches(':focus-visible')) return;
    const image = preview.getBoundingClientRect();
    const box = button.getBoundingClientRect();
    if (image.height && box.left < image.right && box.top < image.bottom + 5) {
      button.scrollIntoView({block:'center'});
    }
  });

  function expand(button, open) {
    button.setAttribute('aria-expanded', String(open));
    document.getElementById(button.getAttribute('aria-controls')).hidden = !open;
    connection?.markEndpoints();
  }
  branches.forEach(button => button.addEventListener('click', () =>
    expand(button, button.getAttribute('aria-expanded') !== 'true')));
  find('#' + id + '-reset').addEventListener('click', () => {
    Object.assign(state, defaults);
    branches.forEach(button => expand(button, true));
    feedback = ['Auswahl zurückgesetzt. ', 'Selection reset. '].map((s, i) => s + rule.blocked[i]);
    render(true);
  });

  if (opener) {
    const mini = opener.querySelector('.product-mini');
    mini.innerHTML = window.productArt(product, id + '-mini');
    mini.querySelectorAll('[data-show]').forEach(part => {
      if (!thumbnail.includes(part.dataset.show)) part.remove();
    });
    function close() {
      resetMotion();
      panel.hidden = true;
      opener.setAttribute('aria-expanded', 'false');
      opener.focus();
    }
    opener.addEventListener('click', () => {
      if (!panel.hidden) return close();
      panel.hidden = false;
      opener.setAttribute('aria-expanded', 'true');
      (branches[0] || choices[0]).focus({preventScroll:true});
      panel.scrollIntoView({block:'start'});
    });
    panel.addEventListener('keydown', event => {
      if (event.key === 'Escape') close();
    });
    find('.close-panel').addEventListener('click', close);
  }
  document.addEventListener('resume:lang-change', () => render());
  render();
};

window.mountProductLab({
  id: 'cfg', host: 'cfg-mini-configurator', product: 'printer', model: 'Fold 03',
  title: ['3D-Drucker konfigurieren', 'Configure a 3D printer'],
  thumbnail: ['closed','multi','filter','xl'],
  groups: [
    {key:'frame', name:['Bauform','Frame'], options:{
      open:['Offen','Open'], closed:['Geschlossen','Enclosed']
    }},
    {key:'feed', name:['Filamentzufuhr','Filament feed'], options:{
      single:['Einfarbig','Single colour'], dual:['Zweifarbig','Two colours'], multi:['Mehrfarbig','Multicolour']
    }},
    {key:'module', name:['Zusatzmodul','Add-on module'], options:{
      bare:['Ohne Modul','No module'], filter:['Luftfilter','Air filter']
    }},
    {key:'bed', name:['Druckbettgröße','Print bed size'], options:{
      standard:['Standard','Standard'], xl:['XL','XL']
    }}
  ],
  rule: {
    driver:'frame', requires:'closed', group:'module', target:'filter',
    text:['Beim Fold 03 sitzt der Luftfilter in der Seitenwand. Wählen Sie „Geschlossen“, um ihn einzubauen.',
      'The Fold 03 air filter mounts on the side panel. Choose “Enclosed” to fit it.'],
    blocked:['Luftfilter gesperrt. Die Seitenwand fehlt.', 'Air filter locked. No side panel fitted.'],
    available:['Luftfilter freigegeben. Die Seitenwand ist montiert.', 'Air filter unlocked. The side panel is fitted.'],
    replaced:['Luftfilter mit der Seitenwand entfernt und gesperrt.', 'Air filter removed with the side panel and locked.']
  }
});

const resumeLink = document.getElementById('resume-link');
if (resumeLink) document.addEventListener('resume:lang-change', () => {
  resumeLink.href = './index.html?lang=' + document.documentElement.lang;
});
