/* Animasi berjalan sekali ketika 20% bagian terlihat; refresh mereset status. */
(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const sections = document.querySelectorAll('.details, .character');
  const started = new WeakSet();
  let observer;

  function finish(section) {
    section.classList.add('is-revealed');
    section.classList.remove('is-revealing');
  }

  function reveal(section) {
    if (started.has(section)) return;
    started.add(section);
    observer?.unobserve(section);

    if (reducedMotion.matches) {
      finish(section);
      return;
    }

    section.classList.add('is-revealing');
    const animations = section.getAnimations({ subtree: true });
    Promise.allSettled(animations.map(animation => animation.finished))
      .then(() => finish(section));
  }

  // Browser tanpa IntersectionObserver tetap menampilkan semua konten.
  if (!('IntersectionObserver' in window) || reducedMotion.matches) {
    sections.forEach(finish);
    return;
  }

  observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting && entry.intersectionRatio >= 0.2) {
        reveal(entry.target);
      }
    }
  }, {
    root: null,
    rootMargin: '0px',
    threshold: 0.2
  });

  sections.forEach(section => {
    section.classList.add('motion-ready');
    observer.observe(section);
    // Tautan yang mendapat fokus keyboard tidak boleh tetap tersembunyi.
    section.addEventListener('focusin', () => reveal(section));
  });

  reducedMotion.addEventListener('change', () => {
    if (reducedMotion.matches) {
      observer.disconnect();
      sections.forEach(section => {
        started.add(section);
        finish(section);
      });
    }
  });
})();