(() => {
  const storageKey = 'resume-theme';
  const toggleButton = document.getElementById('theme-toggle');
  const setStoredTheme = (theme) => {
    try {
      localStorage.setItem(storageKey, theme);
    } catch (error) {
      // Ignore storage errors, theme still applies for current session.
    }
  };

  const applyTheme = (theme) => {
    document.documentElement.setAttribute('data-theme', theme);
    if (!toggleButton) return;
    const isDark = theme === 'dark';
    const en = document.documentElement.lang === 'en';
    toggleButton.textContent = en ? (isDark ? 'Light' : 'Dark') : (isDark ? 'Hell' : 'Dunkel');
    toggleButton.setAttribute('aria-pressed', String(isDark));
    toggleButton.setAttribute('aria-label', en
      ? (isDark ? 'Switch to light mode' : 'Switch to dark mode')
      : (isDark ? 'Zum hellen Design wechseln' : 'Zum dunklen Design wechseln'));
  };

  applyTheme(document.documentElement.dataset.theme);
  document.addEventListener('resume:lang-change', () => applyTheme(document.documentElement.dataset.theme));

  if (toggleButton) {
    toggleButton.addEventListener('click', () => {
      const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
      const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';
      applyTheme(nextTheme);
      setStoredTheme(nextTheme);
    });
  }

})();
