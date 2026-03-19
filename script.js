/**
 * VQuint Expeditions — script.js
 * ─────────────────────────────────────────────────────────────────
 * Features:
 *   1. Sticky Header Shrink  — adds `.scrolled` class on scroll
 *   2. Fade-in on Scroll     — Intersection Observer for `.fade-in`
 *   3. Mobile Nav Toggle     — hamburger menu
 *   4. Form: Floating Labels — select sync + submission feedback
 *   5. Smooth Anchor Scroll  — offset for fixed header height
 * ─────────────────────────────────────────────────────────────────
 */

(function () {
  'use strict';

  /* ──────────────────────────────────────────────────────────────
     1. STICKY HEADER SHRINK
     Adds `.scrolled` when user has scrolled > SCROLL_THRESHOLD px
  ─────────────────────────────────────────────────────────────── */
  const SCROLL_THRESHOLD = 60;

  const header = document.getElementById('site-header');

  function handleHeaderScroll() {
    if (!header) return;
    if (window.scrollY > SCROLL_THRESHOLD) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  }

  // Throttle with requestAnimationFrame for 60 fps performance
  let ticking = false;
  window.addEventListener('scroll', function () {
    if (!ticking) {
      window.requestAnimationFrame(function () {
        handleHeaderScroll();
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });

  // Run on init in case page is loaded mid-scroll
  handleHeaderScroll();


  /* ──────────────────────────────────────────────────────────────
     2. FADE-IN ON SCROLL — Intersection Observer
     Elements with class `.fade-in` animate when they enter viewport.
     The `.is-visible` class triggers the CSS transition.
  ─────────────────────────────────────────────────────────────── */
  const fadeEls = document.querySelectorAll('.fade-in');

  if ('IntersectionObserver' in window && fadeEls.length > 0) {
    const fadeObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            // Unobserve after first trigger — no need to re-animate
            observer.unobserve(entry.target);
          }
        });
      },
      {
        root: null,            // viewport
        rootMargin: '0px 0px -80px 0px',  // trigger 80px before bottom edge
        threshold: 0.1         // fire when 10% of element is visible
      }
    );

    fadeEls.forEach(function (el) {
      fadeObserver.observe(el);
    });
  } else {
    // Fallback: make all elements immediately visible
    fadeEls.forEach(function (el) {
      el.classList.add('is-visible');
    });
  }


  /* ──────────────────────────────────────────────────────────────
     3. MOBILE NAV TOGGLE
     Toggles the `.mobile-open` class on the nav links list and
     `.open` class on the hamburger button.
  ─────────────────────────────────────────────────────────────── */
  const navToggle = document.querySelector('.nav-toggle');
  const navLinks  = document.querySelector('.nav-links');

  if (navToggle && navLinks) {
    navToggle.addEventListener('click', function () {
      const isOpen = navLinks.classList.toggle('mobile-open');
      navToggle.classList.toggle('open', isOpen);
      navToggle.setAttribute('aria-expanded', String(isOpen));
      // Prevent body scroll when menu is open
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    // Close menu when a nav link is clicked
    navLinks.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        navLinks.classList.remove('mobile-open');
        navToggle.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      });
    });

    // Close on Escape key
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && navLinks.classList.contains('mobile-open')) {
        navLinks.classList.remove('mobile-open');
        navToggle.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
        navToggle.focus();
      }
    });
  }


  /* ──────────────────────────────────────────────────────────────
     4. FLOATING LABEL — SELECT SYNC
     The CSS :not([value='']) selector doesn't work reliably on
     <select> elements in all browsers. We add a data-filled
     attribute on change and use JS to drive the label state.
  ─────────────────────────────────────────────────────────────── */
  const selects = document.querySelectorAll('.float-group select');

  selects.forEach(function (sel) {
    // Sync on change
    sel.addEventListener('change', function () {
      if (this.value) {
        this.setAttribute('data-filled', 'true');
      } else {
        this.removeAttribute('data-filled');
      }
    });

    // Also sync on init in case browser remembers value
    if (sel.value) sel.setAttribute('data-filled', 'true');
  });

  // Update CSS to use data-filled for floated labels on selects
  // (Injected as a <style> tag to avoid modifying the CSS file)
  const selectLabelStyle = document.createElement('style');
  selectLabelStyle.textContent = `
    .float-group select[data-filled] ~ label {
      top: 0.2rem;
      font-size: 0.62rem;
      letter-spacing: 0.16em;
      color: var(--gold);
      text-transform: uppercase;
      font-weight: 600;
    }
  `;
  document.head.appendChild(selectLabelStyle);


  /* ──────────────────────────────────────────────────────────────
     5. SMOOTH ANCHOR SCROLL — offset for fixed header
     Native `scroll-behavior: smooth` doesn't account for the
     fixed header. We intercept hash links and apply the offset.
  ─────────────────────────────────────────────────────────────── */
  function getHeaderHeight() {
    return header ? header.offsetHeight : 0;
  }

  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    anchor.addEventListener('click', function (e) {
      const hash = this.getAttribute('href');
      if (!hash || hash === '#') return;

      const target = document.querySelector(hash);
      if (!target) return;

      e.preventDefault();

      const offsetTop = target.getBoundingClientRect().top + window.scrollY;
      const padding   = 24; // extra breathing room below header
      const scrollTo  = offsetTop - getHeaderHeight() - padding;

      window.scrollTo({
        top: Math.max(0, scrollTo),
        behavior: 'smooth'
      });

      // Update URL hash without jumping
      history.pushState(null, '', hash);
    });
  });


  /* ──────────────────────────────────────────────────────────────
     6. CONCIERGE FORM — submission handling
     Provides tactile submit feedback and basic front-end validation.
  ─────────────────────────────────────────────────────────────── */
  const form      = document.querySelector('.concierge-form');
  const submitBtn = form ? form.querySelector('.submit-btn') : null;

  if (form && submitBtn) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();

      // Simple required-field validation
      const requiredFields = form.querySelectorAll('[required]');
      let valid = true;

      requiredFields.forEach(function (field) {
        field.classList.remove('field-error');
        if (!field.value.trim()) {
          field.classList.add('field-error');
          valid = false;
        }
      });

      if (!valid) {
        // Shake effect on the button
        submitBtn.classList.add('btn-shake');
        setTimeout(() => submitBtn.classList.remove('btn-shake'), 600);
        return;
      }

      // ── Simulate async submission ──
      const btnText = submitBtn.querySelector('.btn-text');
      const originalText = btnText.textContent;

      submitBtn.disabled = true;
      btnText.textContent = 'Sending…';

      setTimeout(function () {
        submitBtn.disabled = false;
        btnText.textContent = 'Vision Received ✓';
        submitBtn.style.background = '#2e7d52';

        // Reset after 3.5 s
        setTimeout(function () {
          btnText.textContent = originalText;
          submitBtn.style.background = '';
          form.reset();

          // Remove data-filled from selects after reset
          selects.forEach(function (sel) {
            sel.removeAttribute('data-filled');
          });
        }, 3500);
      }, 1400);
    });
  }

  // Inject shake + error-field styles
  const formFeedbackStyle = document.createElement('style');
  formFeedbackStyle.textContent = `
    @keyframes btn-shake {
      0%, 100% { transform: translateX(0); }
      20%       { transform: translateX(-6px); }
      40%       { transform: translateX(6px); }
      60%       { transform: translateX(-4px); }
      80%       { transform: translateX(4px); }
    }
    .btn-shake { animation: btn-shake 0.55s var(--ease-luxury); }

    .field-error {
      border-bottom-color: #e53e3e !important;
    }
    .field-error ~ label {
      color: #e53e3e !important;
    }
    .field-error ~ .focus-bar {
      width: 100% !important;
      background: #e53e3e !important;
    }
  `;
  document.head.appendChild(formFeedbackStyle);


  /* ──────────────────────────────────────────────────────────────
     7. MARQUEE — pause on hover / respect prefers-reduced-motion
  ─────────────────────────────────────────────────────────────── */
  const marqueeTrack = document.querySelector('.marquee-track');

  if (marqueeTrack) {
    // Respect user's motion preference
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    function applyMotionPreference() {
      if (motionQuery.matches) {
        marqueeTrack.style.animationPlayState = 'paused';
      } else {
        marqueeTrack.style.animationPlayState = 'running';
      }
    }

    applyMotionPreference();
    motionQuery.addEventListener('change', applyMotionPreference);

    // Pause on hover
    marqueeTrack.closest('.marquee-ribbon').addEventListener('mouseenter', function () {
      marqueeTrack.style.animationPlayState = 'paused';
    });
    marqueeTrack.closest('.marquee-ribbon').addEventListener('mouseleave', function () {
      if (!motionQuery.matches) {
        marqueeTrack.style.animationPlayState = 'running';
      }
    });
  }


  /* ──────────────────────────────────────────────────────────────
     8. ACTIVE NAV HIGHLIGHT — highlight current section in nav
     Updates nav link appearance based on which section is in view.
  ─────────────────────────────────────────────────────────────── */
  const sections   = document.querySelectorAll('section[id]');
  const navAnchors = document.querySelectorAll('.nav-links a[href^="#"]');

  if (sections.length > 0 && navAnchors.length > 0) {
    const sectionObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            const id = entry.target.id;
            navAnchors.forEach(function (a) {
              a.classList.remove('nav-active');
              if (a.getAttribute('href') === '#' + id) {
                a.classList.add('nav-active');
              }
            });
          }
        });
      },
      {
        root: null,
        rootMargin: '-40% 0px -40% 0px',
        threshold: 0
      }
    );

    sections.forEach(function (sec) {
      sectionObserver.observe(sec);
    });

    // Style the active nav link
    const navActiveStyle = document.createElement('style');
    navActiveStyle.textContent = `
      .nav-links a.nav-active {
        color: var(--pearl) !important;
      }
      .nav-links a.nav-active::after {
        width: 100% !important;
      }
    `;
    document.head.appendChild(navActiveStyle);
  }

})();
