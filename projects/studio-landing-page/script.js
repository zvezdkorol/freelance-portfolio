/**
 * KOVA® Studio — Interactive Scroll Engine, Counters, Spotlight & Case Study Drawer
 */

document.addEventListener('DOMContentLoaded', () => {
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Live Studio Clock (Berlin / CET)
  const clockEl = document.getElementById('studio-clock');
  const updateClock = () => {
    if (!clockEl) return;
    try {
      const now = new Date();
      const formatted = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Europe/Berlin',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
      }).format(now);
      clockEl.textContent = `BER ${formatted}`;
    } catch {
      clockEl.textContent = 'BER LIVE';
    }
  };
  updateClock();
  setInterval(updateClock, 1000);

  // 2. Scroll Progress & Subtle Parallax Engine (rAF-throttled)
  const parallaxItems = Array.from(document.querySelectorAll('[data-parallax]'));
  const navbar = document.getElementById('site-header');
  let ticking = false;

  const updateScrollEffects = () => {
    const scrollY = window.scrollY;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const progress = maxScroll > 0 ? Math.min(Math.max(scrollY / maxScroll, 0), 1) : 0;

    document.documentElement.style.setProperty('--scroll-progress', progress.toFixed(4));

    if (navbar) {
      if (scrollY > 40) {
        navbar.classList.add('bg-[#070709]/85', 'backdrop-blur-xl', 'border-white/[0.08]');
        navbar.classList.remove('border-transparent');
      } else {
        navbar.classList.remove('bg-[#070709]/85', 'backdrop-blur-xl', 'border-white/[0.08]');
        navbar.classList.add('border-transparent');
      }
    }

    if (!prefersReducedMotion) {
      parallaxItems.forEach((el) => {
        const speed = parseFloat(el.dataset.parallax || '0.08');
        const rect = el.getBoundingClientRect();
        const viewportCenter = window.innerHeight / 2;
        const elementCenter = rect.top + rect.height / 2;
        const offset = (elementCenter - viewportCenter) * speed;
        el.style.transform = `translate3d(0, ${offset.toFixed(2)}px, 0)`;
      });
    }

    ticking = false;
  };

  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        window.requestAnimationFrame(updateScrollEffects);
        ticking = true;
      }
    },
    { passive: true }
  );
  updateScrollEffects();

  // 3. IntersectionObserver for Scroll-Triggered Reveals
  const revealElements = document.querySelectorAll('[data-reveal]');
  if (prefersReducedMotion) {
    revealElements.forEach((el) => el.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.14,
        rootMargin: '0px 0px -48px 0px',
      }
    );
    revealElements.forEach((el) => revealObserver.observe(el));
  }

  // 4. Animated Metric Counters
  const counters = document.querySelectorAll('[data-count]');
  const animateCounter = (el) => {
    const target = parseFloat(el.dataset.count || '0');
    const suffix = el.dataset.suffix || '';
    const decimals = parseInt(el.dataset.decimals || '0', 10);

    if (prefersReducedMotion) {
      el.textContent = `${target.toFixed(decimals)}${suffix}`;
      return;
    }

    const duration = 1400;
    const startTime = performance.now();

    const step = (now) => {
      const elapsed = now - startTime;
      const t = Math.min(elapsed / duration, 1);
      // Expo ease out
      const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
      const current = target * eased;
      el.textContent = `${current.toFixed(decimals)}${suffix}`;
      if (t < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = `${target.toFixed(decimals)}${suffix}`;
      }
    };

    requestAnimationFrame(step);
  };

  const counterObserver = new IntersectionObserver(
    (entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.4 }
  );
  counters.forEach((el) => counterObserver.observe(el));

  // 5. Spotlight Hover Glow on Interactive Cards
  document.querySelectorAll('.spotlight-card').forEach((card) => {
    card.addEventListener('pointermove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      card.style.setProperty('--mouse-x', `${x}px`);
      card.style.setProperty('--mouse-y', `${y}px`);
    });
  });

  // 6. Mobile Menu Drawer Toggle
  const menuToggle = document.getElementById('mobile-menu-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const mobileLinks = document.querySelectorAll('.mobile-nav-link');

  const toggleMenu = (forceState) => {
    if (!mobileDrawer || !menuToggle) return;
    const isOpen = typeof forceState === 'boolean' ? forceState : mobileDrawer.classList.contains('hidden');
    mobileDrawer.classList.toggle('hidden', !isOpen);
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    document.body.classList.toggle('overflow-hidden', isOpen);
  };

  menuToggle?.addEventListener('click', () => toggleMenu());
  mobileLinks.forEach((link) => {
    link.addEventListener('click', () => toggleMenu(false));
  });

  // 7. Interactive Case Study Modal
  const caseStudies = {
    aether: {
      index: 'CASE 01 / 2026',
      title: 'Aether Spatial OS',
      client: 'Aether Computing Inc.',
      role: 'Design System, 3D Art Direction, WebGL Flagship',
      year: '2026',
      summary:
        'We reimagined the flagship web presence and spatial design language for Aether—merging glassmorphic depth planes, kinetic variable typography, and sub-60ms interactive shaders.',
      deliverables: ['Visual Identity', 'Spatial UI Kit', 'Motion System', 'Interactive WebGL'],
      impact: '+240% Demo Conversion · 99 Lighthouse Score',
      image: './assets/work-monolith.jpg',
    },
    sonic: {
      index: 'CASE 02 / 2026',
      title: 'Sonic Labs MK-II',
      client: 'Sonic Acoustics Berlin',
      role: 'Industrial Interface, Product Launch, Interactive Configurator',
      year: '2026',
      summary:
        'A tactile, dark-room product showcase built around precision macro photography, responsive audio-reactive UI controls, and zero-latency pre-order engineering.',
      deliverables: ['Product Direction', 'Tailwind UI System', 'Audio Visualizer', 'E-Commerce'],
      impact: 'First Batch Sold Out in 14 Hours',
      image: './assets/work-hardware.jpg',
    },
    kunsthalle: {
      index: 'CASE 03 / 2025',
      title: 'Kunsthalle Nord',
      client: 'Nordic Contemporary Foundation',
      role: 'Exhibition Identity, Editorial Grid, Ticketing Experience',
      year: '2025',
      summary:
        'An architectural exhibition platform pairing monumental Swiss-style grid discipline with volumetric light studies and seamless mobile ticketing.',
      deliverables: ['Editorial Typography', 'Wayfinding System', 'Responsive Grid Web', 'Archive'],
      impact: '120k+ Digital Exhibition Visitors',
      image: './assets/work-spatial.jpg',
    },
    verve: {
      index: 'CASE 04 / 2025',
      title: 'Verve Protocol',
      client: 'Verve Network',
      role: 'Brand Architecture, Design Engineering, Interactive Docs',
      year: '2025',
      summary:
        'Stripping away visual noise in favor of high-contrast monospace telemetry, modular bento grids, and instantaneous developer documentation.',
      deliverables: ['Brand Identity', 'Design Tokens', 'Interactive Playground', 'Docs Engine'],
      impact: 'Red Dot & FWA Site of the Day',
      image: './assets/work-monolith.jpg',
    },
  };

  const modal = document.getElementById('case-modal');
  const modalBackdrop = document.getElementById('case-modal-backdrop');
  const modalClose = document.getElementById('case-modal-close');
  const modalIndex = document.getElementById('modal-index');
  const modalTitle = document.getElementById('modal-title');
  const modalClient = document.getElementById('modal-client');
  const modalSummary = document.getElementById('modal-summary');
  const modalImpact = document.getElementById('modal-impact');
  const modalImage = document.getElementById('modal-image');
  const modalDeliverables = document.getElementById('modal-deliverables');

  const openModal = (id) => {
    const data = caseStudies[id];
    if (!data || !modal) return;

    modalIndex.textContent = data.index;
    modalTitle.textContent = data.title;
    modalClient.textContent = `${data.client} · ${data.role}`;
    modalSummary.textContent = data.summary;
    modalImpact.textContent = data.impact;
    modalImage.src = data.image;
    modalImage.alt = data.title;

    modalDeliverables.innerHTML = data.deliverables
      .map(
        (item) =>
          `<span class="px-3 py-1 rounded-full border border-white/10 bg-white/[0.03] text-xs font-mono-tech text-[#f4f3ee]/80">${item}</span>`
      )
      .join('');

    modal.classList.remove('hidden');
    modal.classList.add('flex');
    document.body.classList.add('overflow-hidden');
  };

  const closeModal = () => {
    if (!modal) return;
    modal.classList.add('hidden');
    modal.classList.remove('flex');
    document.body.classList.remove('overflow-hidden');
  };

  document.querySelectorAll('[data-case]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      openModal(trigger.dataset.case);
    });
  });

  modalClose?.addEventListener('click', closeModal);
  modalBackdrop?.addEventListener('click', closeModal);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeModal();
      toggleMenu(false);
    }
  });

  // 8. Interactive Scope Selector & Copy Email Toast
  const scopeButtons = document.querySelectorAll('[data-scope]');
  const selectedScopeInput = document.getElementById('selected-scope-label');
  scopeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      btn.classList.toggle('bg-[#d4ff33]');
      btn.classList.toggle('text-[#070709]');
      btn.classList.toggle('border-[#d4ff33]');
      btn.classList.toggle('bg-white/[0.03]');
      btn.classList.toggle('text-[#f4f3ee]/80');
      btn.classList.toggle('border-white/10');

      const active = Array.from(scopeButtons)
        .filter((b) => b.classList.contains('bg-[#d4ff33]'))
        .map((b) => b.dataset.scope);

      if (selectedScopeInput) {
        selectedScopeInput.textContent = active.length
          ? `Selected scope: ${active.join(' + ')}`
          : 'Select disciplines above to tailor your brief';
      }
    });
  });

  const copyBtn = document.getElementById('copy-email-btn');
  const copyToast = document.getElementById('copy-toast');
  copyBtn?.addEventListener('click', async () => {
    const email = 'hello@kova.studio';
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      // Fallback for non-HTTPS local preview if needed
    }
    if (copyToast) {
      copyToast.classList.remove('opacity-0', 'translate-y-2', 'pointer-events-none');
      copyToast.classList.add('opacity-100', 'translate-y-0');
      setTimeout(() => {
        copyToast.classList.add('opacity-0', 'translate-y-2', 'pointer-events-none');
        copyToast.classList.remove('opacity-100', 'translate-y-0');
      }, 2400);
    }
  });
});
