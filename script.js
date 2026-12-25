// @ts-check
document.addEventListener('DOMContentLoaded', () => {
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(pointer: fine)').matches;

  /** @param {string} selector @returns {HTMLElement|null} */
  const $ = (selector) => document.querySelector(selector);
  /** @param {string} selector @returns {HTMLElement[]} */
  const $$ = (selector) => [...document.querySelectorAll(selector)];

  // Smooth anchor scrolling
  document.querySelector('.nav')?.addEventListener('click', (event) => {
    const targetNode = /** @type {HTMLElement|null} */ (event.target);
    const link = targetNode?.closest('a[href^="#"]');
    if (!link) return;
    const href = link.getAttribute('href');
    if (!href) return;
    const target = document.querySelector(href);
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    history.replaceState(null, '', href);
  });

  // Music toggle
  const audio = /** @type {HTMLAudioElement|null} */ ($('#portfolioMusic'));
  const musicToggle = $('#musicToggle');
  const musicLabel = musicToggle?.querySelector('.music-label');
  /** @param {boolean} playing */
  const updateMusic = (playing) => {
    if (!musicToggle) return;
    musicToggle.classList.toggle('is-playing', playing);
    musicToggle.setAttribute('aria-pressed', String(playing));
    musicToggle.setAttribute('aria-label', playing ? 'Jeda musik' : 'Putar musik');
    if (musicLabel) musicLabel.textContent = playing ? 'Pause Music' : 'Play Music';
  };

  if (audio && musicToggle) {
    musicToggle.addEventListener('click', async () => {
      if (audio.paused) {
        try {
          await audio.play();
          updateMusic(true);
        } catch {
          updateMusic(false);
        }
      } else {
        audio.pause();
        updateMusic(false);
      }
    });
    audio.addEventListener('play', () => updateMusic(true));
    audio.addEventListener('pause', () => updateMusic(false));
  }

  const startMusic = () => {
    if (audio?.paused) audio.play().catch(() => updateMusic(false));
  };
  ['click', 'keydown', 'touchstart'].forEach((eventName) =>
    window.addEventListener(eventName, startMusic, { once: true, passive: true })
  );

  // Interactive 3D tilt + specular glass glare
  if (!reducedMotion && finePointer) {
    const tiltCards = $$('.project-card, .service-card, .exp-card, .technology-card, .profile-shell');
    tiltCards.forEach((card) => {
      const isHeroShell = card.classList.contains('profile-shell');
      const maxTilt = isHeroShell ? 10 : 7;

      card.addEventListener('pointermove', (event) => {
        const rect = card.getBoundingClientRect();
        const x = event.clientX - rect.left;
        const y = event.clientY - rect.top;
        const px = x / rect.width;
        const py = y / rect.height;
        const rotateY = (px - 0.5) * (maxTilt * 2);
        const rotateX = (0.5 - py) * (maxTilt * 2);

        card.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
        card.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
        card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-4px)`;
      });

      card.addEventListener('pointerleave', () => {
        card.style.transform = '';
      });
    });
  }

  // Scroll & entrance animations
  const reveals = $$('.reveal');
  if (!reducedMotion && window.gsap && window.ScrollTrigger && reveals.length) {
    reveals.forEach((item) => item.classList.add('gsap-ready'));
    window.gsap.registerPlugin(window.ScrollTrigger);
    window.gsap.utils.toArray('.reveal').forEach((section) => {
      window.gsap.fromTo(
        section,
        { autoAlpha: 0, y: 28 },
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.75,
          ease: 'power3.out',
          scrollTrigger: { trigger: section, start: 'top 88%', once: true }
        }
      );
    });
    window.gsap.from('.hero-copy > *', {
      autoAlpha: 0,
      y: 20,
      duration: 0.65,
      stagger: 0.08,
      delay: 0.1,
      ease: 'power3.out'
    });
    window.gsap.from('.hero-visual', {
      autoAlpha: 0,
      y: 24,
      scale: 0.96,
      duration: 0.85,
      delay: 0.2,
      ease: 'power3.out'
    });
  } else if ('IntersectionObserver' in window && reveals.length) {
    reveals.forEach((item) => item.classList.add('gsap-ready'));
    const observer = new IntersectionObserver(
      (entries, currentObserver) =>
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            currentObserver.unobserve(entry.target);
          }
        }),
      { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }
    );
    reveals.forEach((item) => observer.observe(item));
  } else {
    reveals.forEach((item) => item.classList.add('visible'));
  }
});
