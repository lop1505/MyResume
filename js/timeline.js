(() => {
  // The static, bilingual CV is the source of truth even without JS.
  const roles = document.querySelectorAll('#tl-host .grid3 li');
  const projects = document.querySelectorAll('#prj-list-all li');
  const titles = [
    ['SiBoost 2.0', 'SiBoost 2.0'],
    ['Spaix/VSX CPQ 2.0', 'Spaix/VSX CPQ 2.0'],
    ['VC-Analyse & AVC', 'VC Analysis & AVC'],
    ['CPQ Encoway', 'CPQ Encoway'],
    ['Agilität LO-VC', 'Agile in LO-VC'],
    ['Preispolitik ETO', 'ETO Pricing Policy'],
    ['Stammdaten PO', 'Master Data PO']
  ];
  projects.forEach((project, index) => {
    const role = roles[Number(project.dataset.role)];
    let list = role.querySelector('ul');
    if (!list) {
      list = document.createElement('ul');
      list.className = 'tl-projects';
      role.append(list);
    }
    const row = document.createElement('li');
    const link = document.createElement('a');
    link.className = 'tl-pip';
    link.href = '#' + project.id;
    const date = document.createElement('span');
    date.textContent = project.querySelector('.period').textContent;
    const title = document.createElement('span');
    [title.dataset.de, title.dataset.en] = titles[index];
    title.textContent = title.dataset.de;
    link.append(date, title);
    link.addEventListener('click', () => {
      document.getElementById('projekte').open = true;
      if (project.classList.contains('hidden')) {
        document.querySelector('[data-filter="alle"]').click();
      }
      project.focus({preventScroll:true});
    });
    row.append(link);
    list.append(row);
  });

  // No pre-hiding. A missed callback, reduced motion or a failed observer
  // leaves all dates, links and skill labels fully visible.
  if (!window.IntersectionObserver || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('in-view');
      observer.unobserve(entry.target);
    }
  }, {threshold: 0});
  document.querySelectorAll('#tl-host .cv-items > li, .tl-pip, #prj-list-all li, .skill-row')
    .forEach(el => observer.observe(el));
})();
