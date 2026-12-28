/* ── dynamic.js ──
   Cinematic enhancements for the portfolio website.
   Features:
   1. Intro loader with percentage counter
   2. Scroll-driven neural network background
   3. Section navigator (position + prev/next)
   - Respects reduced-motion
   - Does not block clicks or cover existing UI
   - Works on mobile and desktop
   - Uses existing CSS variables for theming
*/

(function () {
  'use strict';

  // ── Reduced motion detection ──
  const prefersReducedMotion =
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ── Detect dark/light theme ──
  const isLightTheme = () =>
    document.documentElement.getAttribute('data-theme') === 'light';

  // ── Utility: throttle ──
  function throttle(fn, limit) {
    let inThrottle;
    return function () {
      const args = arguments;
      const context = this;
      if (!inThrottle) {
        fn.apply(context, args);
        inThrottle = true;
        setTimeout(() => (inThrottle = false), limit);
      }
    };
  }

  // ──────────────────────────────────────────────
  // 1. INTRO LOADER
  // ──────────────────────────────────────────────
  function initIntroLoader() {
    const loader = document.createElement('div');
    loader.className = 'dyn-loader';
    loader.innerHTML = `
      <div class="dyn-loader-content">
        <div class="dyn-loader-text">loading portfolio</div>
        <div class="dyn-loader-counter">0%</div>
        <div class="dyn-loader-bar">
          <div class="dyn-loader-bar-fill"></div>
        </div>
      </div>
    `;
    document.body.appendChild(loader);

    const counter = loader.querySelector('.dyn-loader-counter');
    const barFill = loader.querySelector('.dyn-loader-bar-fill');
    let pct = 0;

    const interval = setInterval(() => {
      pct += Math.random() * 8;
      if (pct > 100) pct = 100;
      counter.textContent = Math.floor(pct) + '%';
      barFill.style.width = Math.floor(pct) + '%';
      if (pct === 100) {
        clearInterval(interval);
        setTimeout(() => {
          loader.classList.add('dyn-loader--fade');
          setTimeout(() => {
            loader.remove();
            document.body.style.overflow = '';
          }, 600);
        }, 400);
      }
    }, 40);
  }

  // ──────────────────────────────────────────────
  // 2. NEURAL NETWORK BACKGROUND (scroll-driven)
  // ──────────────────────────────────────────────
  function initNeuralNetwork() {
    if (prefersReducedMotion) return;

    const canvas = document.createElement('canvas');
    canvas.className = 'dyn-neural-canvas';
    document.body.insertBefore(canvas, document.body.firstChild);

    const ctx = canvas.getContext('2d');
    let width, height, nodes, lines;

    function resize() {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resize);
    resize();

    const nodeCount = Math.min(40, Math.floor(width / 25));
    nodes = [];
    for (let i = 0; i < nodeCount; i++) {
      nodes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        r: Math.random() * 2 + 1,
      });
    }

    const maxDist = 150;

    function draw() {
      ctx.clearRect(0, 0, width, height);

      // Update positions
      nodes.forEach((n) => {
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 0 || n.x > width) n.vx *= -1;
        if (n.y < 0 || n.y > height) n.vy *= -1;
      });

      // Draw connections based on scroll position
      const scrollPct = window.scrollY / (document.body.scrollHeight - window.innerHeight);
      const activeDist = maxDist * (0.5 + scrollPct * 0.8);

      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i];
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < activeDist) {
            const opacity = 1 - dist / activeDist;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(224, 122, 95, ${opacity * 0.25})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
      }

      // Draw nodes
      nodes.forEach((n) => {
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(247, 197, 49, 0.6)';
        ctx.fill();
      });

      requestAnimationFrame(draw);
    }
    draw();
  }

  // ──────────────────────────────────────────────
  // 3. SECTION NAVIGATOR
  // ──────────────────────────────────────────────
  function initSectionNavigator() {
    if (prefersReducedMotion) return;

    const sections = [
      { id: 'hero', label: 'Hero' },
      { id: 'about', label: 'About' },
      { id: 'projects', label: 'Projects' },
      { id: 'experience', label: 'Journey' },
      { id: 'skills', label: 'Skills' },
      { id: 'vision', label: 'Vision' },
      { id: 'contact', label: 'Contact' },
    ];

    const nav = document.createElement('div');
    nav.className = 'dyn-section-nav';
    nav.innerHTML = `
      <button class="dyn-nav-btn dyn-nav-prev" aria-label="Previous section">
        <i class="bi bi-chevron-left"></i>
      </button>
      <div class="dyn-nav-display">
        <span class="dyn-nav-current">1</span>
        <span class="dyn-nav-sep">/</span>
        <span class="dyn-nav-total">${sections.length}</span>
        <span class="dyn-nav-label">Hero</span>
      </div>
      <button class="dyn-nav-btn dyn-nav-next" aria-label="Next section">
        <i class="bi bi-chevron-right"></i>
      </button>
    `;
    document.body.appendChild(nav);

    const currentEl = nav.querySelector('.dyn-nav-current');
    const labelEl = nav.querySelector('.dyn-nav-label');
    const prevBtn = nav.querySelector('.dyn-nav-prev');
    const nextBtn = nav.querySelector('.dyn-nav-next');

    let currentIdx = 0;

    function updateNav() {
      currentEl.textContent = currentIdx + 1;
      labelEl.textContent = sections[currentIdx].label;
      prevBtn.disabled = currentIdx === 0;
      nextBtn.disabled = currentIdx === sections.length - 1;
      prevBtn.style.opacity = currentIdx === 0 ? '0.4' : '1';
      nextBtn.style.opacity = currentIdx === sections.length - 1 ? '0.4' : '1';
    }

    function getCurrentSectionIndex() {
      const scrollY = window.scrollY + window.innerHeight * 0.25;
      let bestIdx = 0;
      let bestDist = Infinity;
      sections.forEach((s, i) => {
        const el = document.getElementById(s.id);
        if (!el) return;
        const top = el.offsetTop;
        const dist = Math.abs(top - scrollY);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = i;
        }
      });
      return bestIdx;
    }

    function scrollToSection(index) {
      const el = document.getElementById(sections[index].id);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }

    prevBtn.addEventListener('click', () => {
      if (currentIdx > 0) {
        currentIdx--;
        scrollToSection(currentIdx);
      }
    });

    nextBtn.addEventListener('click', () => {
      if (currentIdx < sections.length - 1) {
        currentIdx++;
        scrollToSection(currentIdx);
      }
    });

    const throttledUpdate = throttle(() => {
      const idx = getCurrentSectionIndex();
      if (idx !== currentIdx) {
        currentIdx = idx;
        updateNav();
      }
    }, 100);

    window.addEventListener('scroll', throttledUpdate);
    updateNav();
  }

  // ──────────────────────────────────────────────
  // Initialize
  // ──────────────────────────────────────────────
  function init() {
    // Only run loader on first visit (not on back-button return)
    const hasVisited = sessionStorage.getItem('dyn_visited');
    if (!hasVisited) {
      sessionStorage.setItem('dyn_visited', '1');
      initIntroLoader();
    } else {
      document.body.style.overflow = '';
    }

    initNeuralNetwork();
    initSectionNavigator();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
