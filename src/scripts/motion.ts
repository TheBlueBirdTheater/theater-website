const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function initReveal() {
  const items = document.querySelectorAll<HTMLElement>('[data-reveal]');
  if (items.length === 0) return;

  if (prefersReducedMotion()) {
    items.forEach((el) => el.classList.add('in-view'));
    return;
  }

  items.forEach((el) => {
    const delay = el.dataset.revealDelay;
    if (delay) el.style.setProperty('--reveal-delay', `${delay}ms`);
  });

  const observer = new IntersectionObserver(
    (entries, obs) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const el = entry.target as HTMLElement;
        el.classList.add('in-view');
        obs.unobserve(el);
      }
    },
    { threshold: 0.15, rootMargin: '0px 0px -40px 0px' },
  );

  items.forEach((el) => observer.observe(el));
}

function initNavbarScroll() {
  const header = document.querySelector<HTMLElement>('header[data-navbar]');
  if (!header) return;

  const updateScrolled = () => {
    header.classList.toggle('is-scrolled', window.scrollY > 80);
  };

  updateScrolled();
  window.addEventListener('scroll', updateScrolled, { passive: true });
}

function initLightbox() {
  document.addEventListener('click', (event) => {
    const target = event.target as HTMLElement;

    const opener = target.closest<HTMLElement>('[data-lightbox-open]');
    if (opener) {
      const id = opener.getAttribute('data-lightbox-open');
      const dialog = id ? document.getElementById(id) : null;
      if (dialog instanceof HTMLDialogElement) dialog.showModal();
      return;
    }

    const closer = target.closest<HTMLElement>('[data-lightbox-close]');
    if (closer) {
      closer.closest('dialog')?.close();
      return;
    }

    // A click that lands on the <dialog> element itself (not one of its
    // children) is a click on the backdrop area.
    if (target instanceof HTMLDialogElement && target.hasAttribute('data-lightbox')) {
      target.close();
    }
  });
}

initReveal();
initNavbarScroll();
initLightbox();
