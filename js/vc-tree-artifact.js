// The diagram is a read-only view of the same rule used by the configurator.
function connectWaterRule({find, options, rule, t, reduced}) {
  const water = find('#tree-water');
  const brew = find('#tree-brew');
  const waterItems = find('#tree-water-items');
  const target = find('[data-value="' + rule.target + '"]');
  const note = find('#tree-rule');
  const strip = document.createElement('div');
  strip.className = 'rule-strip';
  strip.innerHTML = `
    <div class="rule-path" aria-hidden="true">
      <span class="rule-source"></span>
      <span class="rule-link"></span>
      <span class="rule-target"><span></span><strong></strong></span>
    </div>`;
  // Keep the connection outside both collapsible lists and in normal flow.
  water.parentElement.after(strip);
  strip.append(note);
  const link = strip.querySelector('.rule-link');
  const source = strip.querySelector('.rule-source');
  const destination = strip.querySelector('.rule-target');
  for (const node of [water, brew, ...waterItems.children]) {
    node.setAttribute('aria-describedby', note.id);
  }

  let marked = [];
  function markEndpoints() {
    for (const node of marked) node.removeAttribute('data-rule-end');
    const from = waterItems.hidden ? water : waterItems.querySelector('[aria-pressed=true]');
    const to = brew.getAttribute('aria-expanded') === 'true' ? target : brew;
    from.dataset.ruleEnd = 'source';
    to.dataset.ruleEnd = 'target';
    marked = [from, to];
  }

  function update(state, blocked, reverted) {
    const supply = state[rule.driver];
    const changed = strip.dataset.source && strip.dataset.source !== supply;
    strip.dataset.source = supply;
    strip.dataset.target = rule.target;
    strip.dataset.state = blocked ? 'locked' : 'available';
    source.textContent = t(options[supply]);
    destination.firstElementChild.textContent = t(['2. Brühgruppe', 'Second brew group']);
    destination.lastElementChild.textContent = t(blocked ? ['Gesperrt','Locked'] : ['Freigegeben','Available']);
    note.lastElementChild.textContent = t(reverted ? rule.replaced : blocked ? rule.text : rule.available);
    if (state[rule.group] !== rule.target) {
      brew.querySelector('small').textContent += t(blocked
        ? [' · zweite gesperrt',' · second locked']
        : [' · zweite frei',' · second available']);
    }
    markEndpoints();
    if (changed && !reduced.matches) {
      link.animate?.([{transform:'scaleX(0)'}, {transform:'scaleX(1)'}], {duration:260, easing:'ease-out'});
      marked.forEach((node, index) => node.animate?.([
        {boxShadow:'inset .22rem 0 var(--accent)'},
        {boxShadow:'inset .22rem 0 var(--accent), inset 0 0 0 2px var(--accent)'},
        {boxShadow:'inset .22rem 0 var(--accent)'}
      ], {duration:420, delay:index * 180}));
    }
  }
  return {update, markEndpoints};
}

window.mountProductLab({
  id:'tree', host:'vc-tree-artifact', product:'espresso', model:'Riva',
  title:['Merkmalsbaum · Siebträger', 'Feature tree · Espresso machine'],
  thumbnail:['two','line','steam','flat'],
  groups: [
    {key:'water', name:['Wasserzufuhr','Water supply'], options:{
      tank:['Tank','Tank'], line:['Festwasser','Mains water']
    }},
    {key:'brew', name:['Brühgruppen','Brew groups'], options:{
      one:['Eine Gruppe','One group'], two:['Zwei Gruppen','Two groups']
    }},
    {key:'wand', name:['Dampf','Steam'], options:{
      steam:['Klassische Lanze','Classic wand'], insulated:['Isolierte Lanze','Insulated wand'], plain:['Ohne Lanze','No wand']
    }},
    {key:'tray', name:['Tassenauflage','Cup tray'], options:{
      flat:['Flache Auflage','Flat tray'], raised:['Erhöhte Auflage','Raised tray']
    }}
  ],
  rule: {
    driver:'water', requires:'line', group:'brew', target:'two',
    connect:connectWaterRule,
    text:['Die zweite Brühgruppe der Riva braucht Festwasser.', 'The Riva’s second brew group requires mains water.'],
    blocked:['Zweite Brühgruppe gesperrt. Wählen Sie Festwasser.', 'Second brew group locked. Choose mains water.'],
    available:['Festwasser gibt die zweite Brühgruppe frei.', 'Mains water unlocks the second brew group.'],
    replaced:['Auf eine Brühgruppe umgestellt. Die zweite braucht Festwasser.', 'Switched to one brew group. The second requires mains water.']
  }
});
