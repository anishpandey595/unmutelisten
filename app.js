/**
 * Unmute — Interactive UI Controller
 * --------------------------------------------------------------------------
 * Handles:
 *  1. Config hydration from config.js
 *  2. Warm Light / Calm Dark theme toggle (no tracking cookies)
 *  3. Mobile drawer menu
 *  4. DPDP 4-checkbox booking consent gate (all start unchecked; iframe stays
 *     locked, hidden, and unloaded until all 4 are manually checked)
 *  5. Accessible FAQ accordion
 *  6. 2D "Unmute the Silence" visual waveform micro-animation (no audio)
 *  7. 60-Second 4-4-4-4 box-breathing widget
 *  8. Scroll-reveal animations, 3D perspective card tilt, active-nav & progress
 */
(function initUnmuteApp() {
  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)');

  // ===== 1. CONFIG HYDRATION =====
  const cfg = window.UNMUTE_CONFIG || {};
  const brandEmail = typeof cfg.BRAND_EMAIL === 'string' && cfg.BRAND_EMAIL.trim()
    ? cfg.BRAND_EMAIL.trim()
    : 'unmutelisten@gmail.com';

  document.querySelectorAll('[data-config-email]').forEach((el) => {
    el.setAttribute('href', `mailto:${brandEmail}`);
    el.textContent = brandEmail;
  });

  document.querySelectorAll('[data-config-href]').forEach((el) => {
    const key = el.getAttribute('data-config-href');
    const url = key && typeof cfg[key] === 'string' ? cfg[key].trim() : '';
    if (url) {
      el.setAttribute('href', url);
      el.hidden = false;
    } else {
      el.hidden = true;
    }
  });

  const calEmbedUrl = typeof cfg.CAL_EMBED_URL === 'string' ? cfg.CAL_EMBED_URL.trim() : '';

  // ===== 2. THEME TOGGLE (WARM LIGHT / CALM DARK LATE EVENING) =====
  const themeToggle = document.getElementById('themeToggle');
  const themeColorMeta = document.getElementById('themeColorMeta');

  function applyTheme(isDark, persist) {
    if (isDark) {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }

    if (themeColorMeta) {
      themeColorMeta.setAttribute('content', isDark ? '#0F171A' : '#1F4E5F');
    }

    if (themeToggle) {
      themeToggle.setAttribute('aria-pressed', String(isDark));
      themeToggle.setAttribute(
        'aria-label',
        isDark ? 'Switch to Warm Light theme' : 'Switch to Calm Dark Late Evening theme'
      );
      const iconEl = themeToggle.querySelector('.theme-icon');
      const labelEl = themeToggle.querySelector('.theme-label');
      if (iconEl) iconEl.textContent = isDark ? '☀️' : '🌙';
      if (labelEl) labelEl.textContent = isDark ? 'Warm Light' : 'Late Evening';
    }

    if (window.UnmuteScene && typeof window.UnmuteScene.setTheme === 'function') {
      window.UnmuteScene.setTheme(isDark);
    }

    if (persist) {
      try {
        localStorage.setItem('unmute_theme', isDark ? 'dark' : 'light');
      } catch (_e) {}
    }
  }

  applyTheme(document.documentElement.getAttribute('data-theme') === 'dark', false);

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const nextDark = document.documentElement.getAttribute('data-theme') !== 'dark';
      applyTheme(nextDark, true);
    });
  }

  // ===== 3. MOBILE MENU TOGGLE =====
  const menuBtn = document.getElementById('menuBtn');
  const mobileMenu = document.getElementById('mobileMenu');

  if (menuBtn && mobileMenu) {
    const closeMenu = () => {
      mobileMenu.classList.remove('open');
      menuBtn.setAttribute('aria-expanded', 'false');
      menuBtn.textContent = 'Menu';
    };

    menuBtn.addEventListener('click', () => {
      const isOpen = mobileMenu.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(isOpen));
      menuBtn.textContent = isOpen ? 'Close' : 'Menu';
    });

    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });
  }

  // ===== 4. DPDP & 18+ BOOKING CONSENT GATE =====
  const checkboxes = Array.from(document.querySelectorAll('.consent-cb'));
  const lockedMsg = document.getElementById('lockedMsg');
  const consentCount = document.getElementById('consentCount');
  const bookingEmbed = document.getElementById('bookingEmbed');
  const bookingIframe = document.getElementById('bookingIframe');

  function updateBookingGate() {
    const checkedCount = checkboxes.filter((cb) => cb.checked).length;
    const allChecked = checkboxes.length === 4 && checkedCount === 4;

    if (consentCount) {
      consentCount.textContent = `${checkedCount} of 4 confirmed`;
    }

    if (!lockedMsg || !bookingEmbed || !bookingIframe) return;

    if (allChecked) {
      lockedMsg.hidden = true;
      lockedMsg.style.display = 'none';
      bookingEmbed.hidden = false;
      bookingEmbed.classList.add('visible');
      if (calEmbedUrl && bookingIframe.getAttribute('src') !== calEmbedUrl) {
        bookingIframe.setAttribute('src', calEmbedUrl);
      }
    } else {
      lockedMsg.hidden = false;
      lockedMsg.style.display = 'flex';
      bookingEmbed.classList.remove('visible');
      bookingEmbed.hidden = true;
      if (bookingIframe.hasAttribute('src')) {
        bookingIframe.removeAttribute('src');
      }
    }
  }

  // Always enforce all 4 checkboxes start unchecked (even on browser bfcache restore)
  function resetConsentGate() {
    checkboxes.forEach((cb) => {
      cb.checked = false;
    });
    updateBookingGate();
  }

  resetConsentGate();
  window.addEventListener('pageshow', resetConsentGate);
  checkboxes.forEach((cb) => cb.addEventListener('change', updateBookingGate));

  // ===== 5. ACCESSIBLE FAQ ACCORDION =====
  document.querySelectorAll('.faq-q').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = btn.parentElement;
      if (!item) return;
      const isActive = item.classList.toggle('active');
      btn.setAttribute('aria-expanded', String(isActive));
    });
  });

  // ===== 6. 2D "UNMUTE THE SILENCE" INTERACTIVE WAVEFORM =====
  const waveformCard = document.getElementById('waveformCard');
  const waveformBtn = document.getElementById('waveformBtn');
  const waveformSvg = document.getElementById('waveformSvg');
  const waveformStateLabel = document.getElementById('waveformStateLabel');
  const waveformHint = document.getElementById('waveformHint');
  const waveformCaption = document.getElementById('waveformCaption');

  if (waveformCard && waveformBtn && waveformSvg) {
    const SVG_NS = 'http://www.w3.org/2000/svg';
    const BAR_COUNT = 26;
    const bars = [];

    for (let i = 0; i < BAR_COUNT; i++) {
      const rect = document.createElementNS(SVG_NS, 'rect');
      rect.setAttribute('class', 'wave-bar');
      rect.setAttribute('x', String(6 + i * 10.5));
      rect.setAttribute('y', '30');
      rect.setAttribute('width', '6');
      rect.setAttribute('height', '8');
      rect.setAttribute('rx', '3');
      waveformSvg.appendChild(rect);
      bars.push(rect);
    }

    let isUnmuted = false;
    let isHovered = false;
    let waveRaf = null;
    let waveTime = 0;

    const setRestingBars = () => {
      for (let i = 0; i < BAR_COUNT; i++) {
        // Gentle quiet baseline curve
        const env = Math.sin((i / (BAR_COUNT - 1)) * Math.PI);
        const h = isUnmuted ? 14 + env * 28 : 5 + env * 5;
        bars[i].setAttribute('height', h.toFixed(1));
        bars[i].setAttribute('y', ((68 - h) / 2).toFixed(1));
      }
    };

    const updateWaveformCopy = () => {
      waveformCard.classList.toggle('is-unmuted', isUnmuted);
      waveformCard.classList.toggle('is-peeking', !isUnmuted && isHovered);
      waveformBtn.setAttribute('aria-pressed', String(isUnmuted));
      if (waveformStateLabel) {
        waveformStateLabel.textContent = isUnmuted ? 'Unmuted • Listening' : 'Muted Silence';
      }
      if (waveformHint) {
        waveformHint.textContent = isUnmuted ? 'Tap to quiet' : 'Tap to unmute';
      }
      if (waveformCaption) {
        waveformCaption.innerHTML = isUnmuted
          ? '<strong>Silence unmuted</strong> — purely visual, zero audio. Your voice deserves room without judgment.'
          : '<strong>Click to unmute the silence</strong> — purely visual, no audio plays. Sometimes just letting thoughts out makes room to breathe.';
      }
    };

    const animateWave = () => {
      waveRaf = null;
      if ((!isUnmuted && !isHovered) || reducedMotionQuery.matches) {
        setRestingBars();
        return;
      }

      waveTime += isUnmuted ? 0.055 : 0.032;
      const amp = isUnmuted ? 1 : 0.42;

      for (let i = 0; i < BAR_COUNT; i++) {
        const norm = i / (BAR_COUNT - 1);
        const envelope = Math.sin(norm * Math.PI);
        const wave =
          Math.sin(waveTime * 1.8 + i * 0.48) * 0.55 +
          Math.cos(waveTime * 1.15 - i * 0.31) * 0.45;
        const height = Math.max(6, (10 + Math.abs(wave) * 44 * amp) * (0.4 + 0.6 * envelope));
        bars[i].setAttribute('height', height.toFixed(1));
        bars[i].setAttribute('y', ((68 - height) / 2).toFixed(1));
      }

      waveRaf = requestAnimationFrame(animateWave);
    };

    const syncWave = () => {
      if ((isUnmuted || isHovered) && !reducedMotionQuery.matches) {
        if (waveRaf === null) waveRaf = requestAnimationFrame(animateWave);
      } else {
        if (waveRaf !== null) {
          cancelAnimationFrame(waveRaf);
          waveRaf = null;
        }
        setRestingBars();
      }
    };

    waveformBtn.addEventListener('click', () => {
      isUnmuted = !isUnmuted;
      updateWaveformCopy();
      syncWave();
    });

    waveformBtn.addEventListener('pointerenter', () => {
      if (finePointerQuery.matches) {
        isHovered = true;
        updateWaveformCopy();
        syncWave();
      }
    });

    waveformBtn.addEventListener('pointerleave', () => {
      isHovered = false;
      updateWaveformCopy();
      syncWave();
    });

    setRestingBars();
    updateWaveformCopy();
  }

  // ===== 7. INTERACTIVE "60-SECOND CALM BREATHER" WIDGET =====
  const breatherFab = document.getElementById('breatherFab');
  const breatherModal = document.getElementById('breatherModal');
  const breatherClose = document.getElementById('breatherClose');
  const breatherCircle = document.getElementById('breatherCircle');
  const breatherPhase = document.getElementById('breatherPhase');
  const breatherCount = document.getElementById('breatherCount');
  const breatherTimer = document.getElementById('breatherTimer');
  const breatherPauseBtn = document.getElementById('breatherPauseBtn');
  const breatherRestartBtn = document.getElementById('breatherRestartBtn');

  if (breatherFab && breatherModal && breatherCircle && breatherPhase && breatherCount && breatherTimer) {
    const TOTAL_SECONDS = 60;
    const PHASES = [
      { label: 'Inhale', duration: 4, scaleStart: 0.76, scaleEnd: 1.48 },
      { label: 'Hold', duration: 4, scaleStart: 1.48, scaleEnd: 1.48 },
      { label: 'Exhale', duration: 4, scaleStart: 1.48, scaleEnd: 0.76 },
      { label: 'Hold', duration: 4, scaleStart: 0.76, scaleEnd: 0.76 },
    ];

    let isRunning = false;
    let isPaused = false;
    let elapsedSec = 0;
    let lastTick = 0;
    let breatherRaf = null;

    const formatClock = (secs) => {
      const s = Math.max(0, Math.ceil(secs));
      const mm = String(Math.floor(s / 60)).padStart(2, '0');
      const ss = String(s % 60).padStart(2, '0');
      return `${mm}:${ss}`;
    };

    const renderBreatherState = () => {
      if (elapsedSec >= TOTAL_SECONDS) {
        isRunning = false;
        breatherPhase.textContent = 'Complete';
        breatherCount.textContent = '✓';
        breatherTimer.textContent = '60 seconds complete — take your time.';
        breatherCircle.style.transform = 'scale(1.0)';
        if (breatherPauseBtn) breatherPauseBtn.textContent = 'Done';
        return;
      }

      const cyclePos = elapsedSec % 16;
      const phaseIdx = Math.floor(cyclePos / 4);
      const phase = PHASES[phaseIdx];
      const phaseElapsed = cyclePos - phaseIdx * 4;
      const progress = Math.min(1, Math.max(0, phaseElapsed / phase.duration));

      // Smooth ease-in-out curve for circle expansion/contraction
      const eased = 0.5 - 0.5 * Math.cos(progress * Math.PI);
      const scale = phase.scaleStart + (phase.scaleEnd - phase.scaleStart) * eased;

      breatherPhase.textContent = phase.label;
      breatherCount.textContent = String(Math.max(1, Math.ceil(phase.duration - phaseElapsed)));
      breatherTimer.textContent = `${formatClock(TOTAL_SECONDS - elapsedSec)} remaining`;
      breatherCircle.style.transform = reducedMotionQuery.matches
        ? 'scale(1.0)'
        : `scale(${scale.toFixed(3)})`;
    };

    const tickBreather = (now) => {
      breatherRaf = null;
      if (!isRunning || isPaused) return;

      const dt = Math.min((now - lastTick) * 0.001, 0.25);
      lastTick = now;
      elapsedSec = Math.min(TOTAL_SECONDS, elapsedSec + dt);
      renderBreatherState();

      if (isRunning && !isPaused) {
        breatherRaf = requestAnimationFrame(tickBreather);
      }
    };

    const startBreather = () => {
      elapsedSec = 0;
      isPaused = false;
      isRunning = true;
      if (breatherPauseBtn) breatherPauseBtn.textContent = 'Pause';
      renderBreatherState();
      lastTick = performance.now();
      if (breatherRaf) cancelAnimationFrame(breatherRaf);
      breatherRaf = requestAnimationFrame(tickBreather);
    };

    const openBreather = () => {
      breatherModal.hidden = false;
      breatherModal.classList.add('is-open');
      startBreather();
      if (breatherClose) breatherClose.focus();
    };

    const closeBreather = () => {
      isRunning = false;
      if (breatherRaf) {
        cancelAnimationFrame(breatherRaf);
        breatherRaf = null;
      }
      breatherModal.classList.remove('is-open');
      breatherModal.hidden = true;
      breatherFab.focus();
    };

    breatherFab.addEventListener('click', openBreather);
    if (breatherClose) breatherClose.addEventListener('click', closeBreather);

    breatherModal.addEventListener('click', (e) => {
      if (e.target === breatherModal) closeBreather();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && breatherModal.classList.contains('is-open')) {
        closeBreather();
      }
    });

    if (breatherPauseBtn) {
      breatherPauseBtn.addEventListener('click', () => {
        if (elapsedSec >= TOTAL_SECONDS) {
          closeBreather();
          return;
        }
        isPaused = !isPaused;
        breatherPauseBtn.textContent = isPaused ? 'Resume' : 'Pause';
        if (!isPaused && isRunning) {
          lastTick = performance.now();
          breatherRaf = requestAnimationFrame(tickBreather);
        }
      });
    }

    if (breatherRestartBtn) {
      breatherRestartBtn.addEventListener('click', startBreather);
    }
  }

  // ===== 8. SCROLL REVEAL, 3D CARD TILT, READING PROGRESS & ACTIVE SECTION =====
  // 8a. Scroll Reveal (safe progressive enhancement)
  const revealEls = document.querySelectorAll('[data-reveal]');
  if (revealEls.length > 0 && 'IntersectionObserver' in window && !reducedMotionQuery.matches) {
    document.documentElement.classList.add('js-reveal');
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -24px 0px' }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  // 8b. Subtle 3D Perspective Card Tilt on Desktop Hover
  const tiltCards = document.querySelectorAll('.tilt-card');
  if (finePointerQuery.matches && !reducedMotionQuery.matches) {
    tiltCards.forEach((card) => {
      card.addEventListener('pointermove', (e) => {
        if (reducedMotionQuery.matches) return;
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;
        const rotateY = (x - 0.5) * 6;
        const rotateX = (0.5 - y) * 6;

        card.classList.add('is-tilting');
        card.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`);
        card.style.setProperty('--my', `${(y * 100).toFixed(1)}%`);
        card.style.transform = `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-2px)`;
      });

      card.addEventListener('pointerleave', () => {
        card.classList.remove('is-tilting');
        card.style.transform = '';
      });
    });
  }

  // 8c. Reading Progress Bar & Active Section Indicator
  const progressFill = document.getElementById('readingProgressFill');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const trackedSections = navLinks
    .map((link) => {
      const id = link.getAttribute('href');
      return id && id.startsWith('#') ? document.querySelector(id) : null;
    })
    .filter(Boolean);

  function updateReadingProgress() {
    if (!progressFill) return;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = docHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / docHeight)) : 0;
    progressFill.style.transform = `scaleX(${ratio.toFixed(4)})`;
  }

  let scrollTicking = false;
  window.addEventListener(
    'scroll',
    () => {
      if (scrollTicking) return;
      scrollTicking = true;
      requestAnimationFrame(() => {
        updateReadingProgress();
        scrollTicking = false;
      });
    },
    { passive: true }
  );
  updateReadingProgress();

  if (trackedSections.length > 0 && 'IntersectionObserver' in window) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const activeId = `#${entry.target.id}`;
          navLinks.forEach((link) => {
            const matches = link.getAttribute('href') === activeId;
            link.classList.toggle('is-active', matches);
            if (matches) {
              link.setAttribute('aria-current', 'true');
            } else {
              link.removeAttribute('aria-current');
            }
          });
        });
      },
      { rootMargin: '-28% 0px -58% 0px', threshold: 0.01 }
    );
    trackedSections.forEach((sec) => sectionObserver.observe(sec));
  }
})();
