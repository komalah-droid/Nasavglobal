/**
 * AGENSI PEKERJAAN NASAV GLOBAL SDN. BHD.
 * Aldmere-Style Editorial Motion & Interaction Controller
 *
 * Implements:
 *  1. Lenis smooth inertial scrolling synced with GSAP ScrollTrigger
 *  2. 4-strip shutter curtain hero reveal + hero media zoom & scroll parallax
 *  3. Smart auto-hiding frosted navbar (transparent over hero -> solid after hero)
 *  4. Editorial inline-photo clip-wipe reveal & rolling digit counters
 *  5. Horizontal expanding interactive panels
 *  6. Sticky split-scroll service showcase (grayscale-to-color media + crossfading copy)
 *  7. Scroll-driven 7-stage hiring timeline progress & illumination
 *  8. Smooth morphing +/− FAQ accordion & category filters
 *  9. Image frame scroll parallax & staggered section rise reveals
 * 10. Character-by-character giant footer wordmark reveal & smooth back-to-top
 */

(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  document.addEventListener('DOMContentLoaded', () => {
    initSmoothScroll();
    initSmartNavbar();
    initHeroShutterAndParallax();
    initExpandingPanels();
    initStickyServiceShowcase();
    initFaqSystem();
    initStatementAndCounters();
    initParallaxFrames();
    initRiseAndStaggerReveals();
    initProcessRail();
    initWordmarkReveal();
    initBackToTop();
    initCertCarousel();
    initCertLightbox();
  });

  // -------------------------------------------------------------------------
  // 1. Lenis Smooth Inertial Scroll + GSAP Ticker Sync
  // -------------------------------------------------------------------------
  let lenisInstance = null;

  function initSmoothScroll() {
    if (prefersReducedMotion || typeof window.Lenis === 'undefined') return;
    try {
      lenisInstance = new window.Lenis({
        lerp: 0.1,
        wheelMultiplier: 1
      });
      window.nasavLenis = lenisInstance;

      if (window.gsap && window.ScrollTrigger) {
        window.gsap.registerPlugin(window.ScrollTrigger);
        lenisInstance.on('scroll', window.ScrollTrigger.update);
        window.gsap.ticker.add((time) => {
          lenisInstance.raf(time * 1000);
        });
        window.gsap.ticker.lagSmoothing(0);
      } else {
        const raf = (time) => {
          lenisInstance.raf(time);
          requestAnimationFrame(raf);
        };
        requestAnimationFrame(raf);
      }
    } catch (err) {
      console.warn('Smooth scroll skipped:', err);
    }
  }

  // -------------------------------------------------------------------------
  // 2. Smart Auto-Hide Frosted Glass Navbar
  // -------------------------------------------------------------------------
  function initSmartNavbar() {
    const nav = $('.ald-nav');
    if (!nav) return;

    const hero = $('.ald-hero');
    let lastScrollY = window.scrollY;

    const updateNav = () => {
      const y = window.scrollY;
      const heroThreshold = hero ? Math.max(140, hero.offsetHeight - nav.offsetHeight - 40) : 60;

      if (y > heroThreshold) {
        nav.classList.add('is-solid');
      } else {
        nav.classList.remove('is-solid');
      }

      const hideThreshold = hero ? hero.offsetHeight * 0.75 : 160;
      if (!prefersReducedMotion && y > hideThreshold) {
        if (y > lastScrollY + 6) {
          nav.classList.add('is-hidden');
        } else if (y < lastScrollY - 6) {
          nav.classList.remove('is-hidden');
        }
      } else {
        nav.classList.remove('is-hidden');
      }

      lastScrollY = y;
    };

    window.addEventListener('scroll', updateNav, { passive: true });
    nav.addEventListener('focusin', () => nav.classList.remove('is-hidden'));
    updateNav();
  }

  // -------------------------------------------------------------------------
  // 3. 4-Strip Shutter Curtain Hero Reveal, Moving Banner Slides & Parallax
  // -------------------------------------------------------------------------
  function initHeroShutterAndParallax() {
    const hero = $('.ald-hero');
    if (!hero) return;

    // Alternating crossfade between hero banner slides (even if GSAP is unavailable)
    const slides = $$('.ald-hero-slide', hero);
    if (slides.length > 1 && !prefersReducedMotion) {
      let slideIdx = 0;
      setInterval(() => {
        slides[slideIdx].classList.remove('is-active');
        slideIdx = (slideIdx + 1) % slides.length;
        slides[slideIdx].classList.add('is-active');
      }, 4200);
    }

    if (prefersReducedMotion || !window.gsap) return;

    const gsap = window.gsap;
    const shuttersWrap = $('.ald-hero-shutters', hero);
    const shutters = shuttersWrap ? $$('.ald-hero-shutter', shuttersWrap) : [];
    const mediaWrap = $('.ald-hero-media', hero);
    const mediaImg = slides.length ? null : $('.ald-hero-media img', hero);
    const shade = $('.ald-hero-shade', hero);
    const kicker = $('.ald-hero-kicker', hero);
    const title = $('.ald-hero-title', hero);
    const intro = $('.ald-hero-intro', hero);
    const navInner = $('.ald-nav-inner');

    if (shuttersWrap && shutters.length) {
      gsap.set(shuttersWrap, { display: 'flex' });
      gsap.set(shutters, { scaleY: 1, transformOrigin: 'top center' });

      const tl = gsap.timeline({
        onComplete: () => {
          gsap.set(shuttersWrap, { display: 'none' });
          gsap.set([kicker, title, intro, navInner].filter(Boolean), { clearProps: 'transform,opacity' });
        }
      });

      const zoomTarget = mediaImg || (hero.classList.contains('ald-hero--sky') ? null : mediaWrap);
      if (zoomTarget) {
        tl.fromTo(zoomTarget, { scale: 1.12 }, { scale: 1, duration: 2.0, ease: 'expo.out' }, 0.05);
      }
      tl.to(shutters, { scaleY: 0, duration: 1.35, stagger: 0.11, ease: 'expo.inOut' }, 0.05);

      const textTargets = [kicker, title, intro, navInner].filter(Boolean);
      tl.fromTo(
        textTargets,
        { opacity: 0, y: 28 },
        { opacity: 1, y: 0, duration: 1.15, stagger: 0.08, ease: 'expo.out' },
        0.72
      );
    }

    if (window.ScrollTrigger) {
      const parallaxTarget = mediaImg || mediaWrap;
      if (parallaxTarget) {
        gsap.to(parallaxTarget, {
          yPercent: hero.classList.contains('ald-hero--sky') ? 8 : 16,
          ease: 'none',
          scrollTrigger: {
            trigger: hero,
            start: 'top top',
            end: 'bottom top',
            scrub: true
          }
        });
      }
      if (shade) {
        gsap.to(shade, {
          opacity: 0.55,
          ease: 'none',
          scrollTrigger: {
            trigger: hero,
            start: 'top top',
            end: 'bottom top',
            scrub: true
          }
        });
      }
    }
  }

  // -------------------------------------------------------------------------
  // 4. Horizontal Expanding Interactive Panels (.ald-panels)
  // -------------------------------------------------------------------------
  function initExpandingPanels() {
    $$('.ald-panels').forEach((group) => {
      const panels = $$('.ald-panel', group);
      if (!panels.length) return;

      const activatePanel = (target) => {
        panels.forEach((p) => {
          const active = p === target;
          p.classList.toggle('is-open', active);
          p.setAttribute('aria-expanded', active ? 'true' : 'false');
        });
      };

      panels.forEach((panel) => {
        panel.addEventListener('click', () => activatePanel(panel));
        panel.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            activatePanel(panel);
          }
        });
      });
    });
  }

  // -------------------------------------------------------------------------
  // 5. Sticky Split-Scroll Care Services Showcase (.ald-showcase)
  // -------------------------------------------------------------------------
  function initStickyServiceShowcase() {
    const showcase = $('.ald-showcase');
    if (!showcase) return;

    const copies = $$('.ald-showcase-copy', showcase);
    const cards = $$('.ald-media-card', showcase);
    const dots = $$('.ald-showcase-dot', showcase);
    const currentNumEl = $('[data-showcase-current]', showcase);
    if (!cards.length || !copies.length) return;

    let activeIndex = 0;

    const setActiveService = (idx) => {
      if (idx === activeIndex || idx < 0 || idx >= cards.length) return;
      activeIndex = idx;

      if (currentNumEl) {
        currentNumEl.textContent = String(idx + 1).padStart(2, '0');
      }

      copies.forEach((c, i) => {
        const match = i === idx;
        c.classList.toggle('is-active', match);
        c.classList.remove('is-entering');
        if (match) {
          void c.offsetWidth;
          c.classList.add('is-entering');
        }
      });

      cards.forEach((card, i) => {
        card.classList.toggle('is-active', i === idx);
      });

      dots.forEach((dot, i) => {
        dot.classList.toggle('is-active', i === idx);
      });
    };

    dots.forEach((dot, idx) => {
      dot.addEventListener('click', () => {
        const targetCard = cards[idx];
        if (!targetCard) return;
        setActiveService(idx);
        if (lenisInstance) {
          lenisInstance.scrollTo(targetCard, { offset: -120, duration: 1.05 });
        } else {
          targetCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
      });
    });

    // Observe scrolling media cards to activate left sticky copy & color reveal
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const idx = cards.indexOf(entry.target);
              if (idx !== -1) setActiveService(idx);
            }
          });
        },
        { rootMargin: '-36% 0px -42% 0px', threshold: 0.05 }
      );
      cards.forEach((card) => observer.observe(card));
    }
  }

  // -------------------------------------------------------------------------
  // 6. Smooth Morphing +/− FAQ Accordion & Category Filter
  // -------------------------------------------------------------------------
  function initFaqSystem() {
    $$('.ald-faq-trigger').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = btn.closest('.ald-faq-item');
        if (!item) return;
        const wasOpen = item.classList.contains('active');
        const list = item.closest('.ald-faq-list');
        if (list) {
          $$('.ald-faq-item', list).forEach((el) => {
            el.classList.remove('active');
            $('.ald-faq-trigger', el)?.setAttribute('aria-expanded', 'false');
          });
        }
        if (!wasOpen) {
          item.classList.add('active');
          btn.setAttribute('aria-expanded', 'true');
        }
      });
    });

    $$('.ald-faq-pill').forEach((pill) => {
      pill.addEventListener('click', () => {
        const wrap = pill.closest('.ald-faq-pills');
        if (wrap) $$('.ald-faq-pill', wrap).forEach((p) => p.classList.remove('active'));
        pill.classList.add('active');

        const cat = pill.getAttribute('data-category');
        $$('.ald-faq-item[data-faq-cat]').forEach((item) => {
          const show = cat === 'all' || item.getAttribute('data-faq-cat') === cat;
          item.style.display = show ? '' : 'none';
        });

        if (window.ScrollTrigger) window.ScrollTrigger.refresh();
      });
    });
  }

  // -------------------------------------------------------------------------
  // 7. Editorial Inline-Photo Clip-Wipe & Odometer Counter Reveal
  // -------------------------------------------------------------------------
  function initStatementAndCounters() {
    if (prefersReducedMotion || !window.gsap || !window.ScrollTrigger) return;
    const gsap = window.gsap;

    $$('.ald-statement-text').forEach((statement) => {
      const pics = $$('.ald-inline-pic', statement);
      if (pics.length) {
        gsap.set(pics, { clipPath: 'inset(0% 100% 0% 0% round 12px)' });
        window.ScrollTrigger.create({
          trigger: statement,
          start: 'top 78%',
          once: true,
          onEnter: () => {
            gsap.to(pics, {
              clipPath: 'inset(0% 0% 0% 0% round 12px)',
              duration: 1.25,
              stagger: 0.16,
              ease: 'expo.inOut',
              clearProps: 'clipPath'
            });
            const imgs = pics.map((p) => $('img', p)).filter(Boolean);
            gsap.fromTo(
              imgs,
              { scale: 1.35 },
              { scale: 1, duration: 1.45, stagger: 0.16, ease: 'expo.out' }
            );
          }
        });
      }
    });

    // Smooth numeric count-up on [data-count-to]
    $$('[data-count-to]').forEach((el) => {
      const target = parseFloat(el.getAttribute('data-count-to'));
      const prefix = el.getAttribute('data-count-prefix') || '';
      const suffix = el.getAttribute('data-count-suffix') || '';
      if (!Number.isFinite(target)) return;

      const state = { val: 0 };
      window.ScrollTrigger.create({
        trigger: el,
        start: 'top 86%',
        once: true,
        onEnter: () => {
          gsap.to(state, {
            val: target,
            duration: 1.35,
            ease: 'power3.out',
            onUpdate: () => {
              el.textContent = `${prefix}${Math.round(state.val)}${suffix}`;
            }
          });
        }
      });
    });
  }

  // -------------------------------------------------------------------------
  // 8. Image Frame Scroll Parallax
  // -------------------------------------------------------------------------
  function initParallaxFrames() {
    if (prefersReducedMotion || !window.gsap || !window.ScrollTrigger) return;
    const gsap = window.gsap;

    $$('[data-ald-parallax]').forEach((frame) => {
      const img = $('img', frame);
      if (!img) return;
      gsap.set(img, { scale: 1.12 });
      gsap.fromTo(
        img,
        { yPercent: -5.5 },
        {
          yPercent: 5.5,
          ease: 'none',
          scrollTrigger: {
            trigger: frame,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true
          }
        }
      );
    });
  }

  // -------------------------------------------------------------------------
  // 9. Staggered Rise & Section Entrance Animations
  // -------------------------------------------------------------------------
  function initRiseAndStaggerReveals() {
    if (prefersReducedMotion || !window.gsap || !window.ScrollTrigger) return;
    const gsap = window.gsap;

    $$('[data-ald-rise]').forEach((el) => {
      gsap.from(el, {
        opacity: 0,
        y: 36,
        duration: 1.05,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
          once: true
        }
      });
    });

    $$('[data-ald-stagger]').forEach((group) => {
      const kids = Array.from(group.children);
      if (!kids.length) return;
      gsap.from(kids, {
        opacity: 0,
        y: 44,
        duration: 1.0,
        stagger: 0.09,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: group,
          start: 'top 84%',
          once: true
        }
      });
    });
  }

  // -------------------------------------------------------------------------
  // 10. Scroll-Driven 7-Stage Hiring Process Rail
  // -------------------------------------------------------------------------
  function initProcessRail() {
    const rail = $('.ald-process-rail');
    const fill = $('#timelineProgressBar');
    const steps = $$('.ald-step-card', rail || document);
    const liveBadge = $('[data-process-active-label]');
    if (!rail || !steps.length) return;

    const updateRail = () => {
      const rect = rail.getBoundingClientRect();
      const triggerY = (window.innerHeight || document.documentElement.clientHeight) * 0.58;
      const pct = Math.max(0, Math.min(100, ((triggerY - rect.top) / Math.max(1, rect.height)) * 100));
      if (fill) fill.style.height = `${pct}%`;

      let currentStage = 1;
      steps.forEach((step, idx) => {
        const sRect = step.getBoundingClientRect();
        if (sRect.top + 36 <= triggerY) {
          step.classList.add('active');
          currentStage = idx + 1;
        } else {
          step.classList.remove('active');
        }
      });

      if (liveBadge) {
        liveBadge.textContent = `Stage 0${currentStage} of 0${steps.length}`;
      }
    };

    window.addEventListener('scroll', updateRail, { passive: true });
    window.addEventListener('resize', updateRail, { passive: true });
    updateRail();
  }

  // -------------------------------------------------------------------------
  // 11. Character-by-Character Giant Footer Wordmark Reveal
  // -------------------------------------------------------------------------
  function initWordmarkReveal() {
    const wordmark = $('.ald-footer-wordmark');
    if (!wordmark || prefersReducedMotion || !window.gsap || !window.ScrollTrigger) return;

    const text = wordmark.textContent.trim();
    wordmark.textContent = '';
    const chars = [];
    for (const ch of text) {
      const span = document.createElement('span');
      span.className = 'ald-wordmark-char';
      span.textContent = ch === ' ' ? '\u00A0' : ch;
      wordmark.appendChild(span);
      chars.push(span);
    }

    window.gsap.from(chars, {
      yPercent: 115,
      duration: 1.25,
      stagger: 0.04,
      ease: 'expo.out',
      scrollTrigger: {
        trigger: wordmark,
        start: 'top 95%',
        once: true
      }
    });
  }

  // -------------------------------------------------------------------------
  // 12. Smooth Back-to-Top Link
  // -------------------------------------------------------------------------
  function initBackToTop() {
    $$('.ald-back-top').forEach((link) => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        if (lenisInstance) {
          lenisInstance.scrollTo(0, { duration: 1.25 });
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });
    });
  }

  // -------------------------------------------------------------------------
  // 13. Official Certificates Lightbox Viewer & Carousel Scroll Buttons
  // -------------------------------------------------------------------------
  function initCertCarousel() {
    $$('.ald-certs-grid').forEach((grid) => {
      if (grid.parentElement && grid.parentElement.classList.contains('ald-certs-carousel')) return;

      const wrapper = document.createElement('div');
      wrapper.className = 'ald-certs-carousel';
      grid.parentNode.insertBefore(wrapper, grid);
      wrapper.appendChild(grid);

      const prevBtn = document.createElement('button');
      prevBtn.type = 'button';
      prevBtn.className = 'ald-certs-nav ald-certs-nav--prev';
      prevBtn.setAttribute('aria-label', 'Scroll certificates left');
      prevBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>';

      const nextBtn = document.createElement('button');
      nextBtn.type = 'button';
      nextBtn.className = 'ald-certs-nav ald-certs-nav--next';
      nextBtn.setAttribute('aria-label', 'Scroll certificates right');
      nextBtn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"/></svg>';

      wrapper.appendChild(prevBtn);
      wrapper.appendChild(nextBtn);

      const getStep = () => {
        const firstCard = $('.ald-cert-card', grid);
        if (!firstCard) return 320;
        const styles = window.getComputedStyle(grid);
        const gap = parseFloat(styles.columnGap || styles.gap || '24') || 24;
        return firstCard.getBoundingClientRect().width + gap;
      };

      const updateNavState = () => {
        const maxScroll = Math.max(0, grid.scrollWidth - grid.clientWidth);
        prevBtn.disabled = grid.scrollLeft <= 2;
        nextBtn.disabled = grid.scrollLeft >= maxScroll - 2;
      };

      prevBtn.addEventListener('click', () => {
        grid.scrollBy({ left: -getStep(), behavior: 'smooth' });
      });

      nextBtn.addEventListener('click', () => {
        grid.scrollBy({ left: getStep(), behavior: 'smooth' });
      });

      grid.addEventListener('scroll', updateNavState, { passive: true });
      window.addEventListener('resize', updateNavState);
      requestAnimationFrame(updateNavState);
    });
  }

  function initCertLightbox() {
    const cards = $$('.ald-cert-card[data-cert-src]');
    if (!cards.length) return;

    const overlay = document.createElement('div');
    overlay.className = 'ald-cert-lightbox';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.innerHTML = `
      <div class="ald-cert-lightbox-dialog">
        <button type="button" class="ald-cert-lightbox-close" aria-label="Close certificate preview">&times;</button>
        <img src="" alt="">
        <div class="ald-cert-lightbox-caption"></div>
      </div>
    `;
    document.body.appendChild(overlay);

    const imgEl = $('img', overlay);
    const capEl = $('.ald-cert-lightbox-caption', overlay);
    const closeBtn = $('.ald-cert-lightbox-close', overlay);

    const close = () => overlay.classList.remove('is-open');

    cards.forEach((card) => {
      card.addEventListener('click', () => {
        imgEl.src = card.getAttribute('data-cert-src') || '';
        imgEl.alt = card.getAttribute('data-cert-title') || 'Official Certificate';
        capEl.textContent = card.getAttribute('data-cert-title') || '';
        overlay.classList.add('is-open');
      });
    });

    closeBtn.addEventListener('click', close);
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) close();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && overlay.classList.contains('is-open')) close();
    });
  }
})();
