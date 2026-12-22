(() => {
  const header = document.querySelector('[data-header]');
  const menuBtn = document.querySelector('[data-menu-btn]');
  const nav = document.querySelector('[data-nav]');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Header: transparent over home cover, white after it ---------- */
  const heroEl = document.querySelector('.hero');
  const headerTrigger = () => (heroEl ? Math.max(120, heroEl.offsetHeight - 84) : 40);
  let lastY = window.scrollY;
  const updateHeader = () => {
    if (!header) return;
    const y = window.scrollY;
    const trigger = headerTrigger();
    if (header.classList.contains('menu-open')) {
      header.classList.remove('is-hidden', 'scrolled');
      lastY = y;
      return;
    }
    header.classList.toggle('scrolled', y > trigger);
    if (heroEl) {
      if (y > 60 && y > lastY + 2) header.classList.add('is-hidden');
      else if (y < lastY - 2 || y <= 60) header.classList.remove('is-hidden');
    } else if (y > trigger + 140 && y > lastY + 4) {
      header.classList.add('is-hidden');
    } else if (y < lastY - 4 || y <= trigger) {
      header.classList.remove('is-hidden');
    }
    lastY = y;
  };
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });
  window.addEventListener('resize', updateHeader);

  /* ---------- Mobile menu ---------- */
  const closeMenu = () => {
    if (!nav || !menuBtn || !header) return;
    nav.classList.remove('is-open');
    header.classList.remove('menu-open');
    document.body.classList.remove('menu-open');
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.textContent = 'Menu';
    updateHeader();
  };

  if (menuBtn && nav && header) {
    menuBtn.addEventListener('click', () => {
      const open = nav.classList.toggle('is-open');
      header.classList.toggle('menu-open', open);
      header.classList.remove('is-hidden', 'scrolled');
      document.body.classList.toggle('menu-open', open);
      menuBtn.setAttribute('aria-expanded', String(open));
      menuBtn.textContent = open ? 'Close' : 'Menu';
      if (!open) updateHeader();
    });
    nav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeMenu();
    });
  }

  /* ---------- Scroll reveal ---------- */
  const revealItems = document.querySelectorAll('[data-reveal]');
  if (revealItems.length) {
    if (reduceMotion || !('IntersectionObserver' in window)) {
      revealItems.forEach((el) => el.classList.add('is-visible'));
    } else {
      const observer = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          });
        },
        { threshold: 0.12, rootMargin: '0px 0px -6% 0px' }
      );
      revealItems.forEach((el) => observer.observe(el));
    }
  }

  /* ---------- Project cards: gentle image parallax ---------- */
  const cardImgs = Array.from(document.querySelectorAll('[data-card-img]'));
  if (cardImgs.length && !reduceMotion) {
    let ticking = false;
    const updateCards = () => {
      const vh = window.innerHeight;
      cardImgs.forEach((img) => {
        const row = img.closest('.project-row');
        if (!row) return;
        const rect = row.getBoundingClientRect();
        if (rect.bottom < -80 || rect.top > vh + 80) return;
        const progress = (rect.top + rect.height / 2 - vh / 2) / (vh / 2 + rect.height / 2);
        img.style.setProperty('--py', `${(progress * -44).toFixed(1)}px`);
      });
      ticking = false;
    };
    const onCardScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(updateCards);
    };
    updateCards();
    window.addEventListener('scroll', onCardScroll, { passive: true });
    window.addEventListener('resize', onCardScroll);
  }

  /* ---------- Metrics count-up ---------- */
  const metricsNodes = Array.from(document.querySelectorAll('.metric strong'));
  if (metricsNodes.length && !reduceMotion && 'IntersectionObserver' in window) {
    const animateCount = (el) => {
      const raw = el.textContent.trim();
      const match = raw.match(/^([^\d]*)(\d+(?:\.\d+)?)([\s\S]*)$/);
      if (!match) return;
      const prefix = match[1];
      const target = parseFloat(match[2]);
      const suffix = match[3];
      const decimals = (match[2].split('.')[1] || '').length;
      const duration = 1500;
      const start = performance.now();
      const step = (now) => {
        const p = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = prefix + (target * eased).toFixed(decimals) + suffix;
        if (p < 1) window.requestAnimationFrame(step);
        else el.textContent = raw;
      };
      window.requestAnimationFrame(step);
    };
    const metricObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const group = entry.target;
          group.querySelectorAll('.metric strong').forEach((el) => {
            if (el.dataset.counted) return;
            el.dataset.counted = '1';
            animateCount(el);
          });
          obs.unobserve(group);
        });
      },
      { threshold: 0.35 }
    );
    document.querySelectorAll('.metrics, .metrics-light').forEach((group) => metricObserver.observe(group));
  }

  /* ---------- Large title -> bottom-left auto shrink (on view, not scroll-scrubbed) ---------- */
  const morphEls = Array.from(document.querySelectorAll('[data-morph]'));
  if (morphEls.length && !reduceMotion) {
    const measureMorph = () => {
      morphEls.forEach((el) => {
        el.removeAttribute('data-animate');
        el.classList.remove('is-morphed');
      });
      morphEls.forEach((el) => {
        const title = el.querySelector('.morph-title');
        if (!title) return;
        const isHero = el.classList.contains('hero');
        const area = isHero ? el : (el.querySelector('.card-overlay') || el);
        const cr = area.getBoundingClientRect();
        const tr = title.getBoundingClientRect();
        const targetX = cr.left + cr.width * 0.5;
        const targetY = cr.top + cr.height * (isHero ? 0.44 : 0.46);
        const titleCx = tr.left + tr.width * 0.5;
        const titleCy = tr.top + tr.height * 0.5;
        const desired = isHero ? 1.55 : 1.8;
        const maxByWidth = (cr.width * 0.9) / Math.max(tr.width, 1);
        const maxByHeight = (cr.height * 0.66) / Math.max(tr.height, 1);
        const scale = Math.max(1.04, Math.min(desired, maxByWidth, maxByHeight));
        el.style.setProperty('--mx', `${(targetX - titleCx).toFixed(1)}px`);
        el.style.setProperty('--my', `${(targetY - titleCy).toFixed(1)}px`);
        el.style.setProperty('--ms', scale.toFixed(3));
        el.classList.add('is-morphed');
      });
      // flush styles so the reset does not animate, then enable transitions
      void document.documentElement.offsetWidth;
      morphEls.forEach((el) => el.setAttribute('data-animate', ''));
    };

    measureMorph();

    const pending = new Map();
    const delayFor = (el) => (el.classList.contains('hero') ? 1000 : 600);
    const morphObserver = new IntersectionObserver(
      (entries) => {
        const vh = window.innerHeight;
        entries.forEach((entry) => {
          const el = entry.target;
          const rect = entry.boundingClientRect;
          const fullyOut = !entry.isIntersecting || entry.intersectionRatio <= 0 || rect.bottom <= 0 || rect.top >= vh;
          const required = Math.min(0.95, (vh / Math.max(1, rect.height)) * 0.94);
          if (entry.isIntersecting && entry.intersectionRatio >= required) {
            if (!el.classList.contains('is-collapsed') && !pending.has(el)) {
              const timer = window.setTimeout(() => {
                pending.delete(el);
                el.classList.add('is-collapsed');
              }, delayFor(el));
              pending.set(el, timer);
            }
          } else if (fullyOut) {
            const timer = pending.get(el);
            if (timer) {
              window.clearTimeout(timer);
              pending.delete(el);
            }
            el.classList.remove('is-collapsed');
          }
        });
      },
      { threshold: [0, 0.4, 0.6, 0.75, 0.85, 0.9, 0.95, 1] }
    );
    morphEls
      .filter((el) => !el.closest('[data-carousel]'))
      .forEach((el) => morphObserver.observe(el));

    let morphResizeTimer;
    window.addEventListener('resize', () => {
      window.clearTimeout(morphResizeTimer);
      morphResizeTimer = window.setTimeout(measureMorph, 140);
    });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(measureMorph);
    }
  }

  /* ---------- Other Work carousel ---------- */
  const carousel = document.querySelector('[data-carousel]');
  if (carousel) {
    const slides = Array.from(carousel.querySelectorAll('[data-ow-slide]'));
    const prevBtn = carousel.querySelector('[data-ow-prev]');
    const nextBtn = carousel.querySelector('[data-ow-next]');
    const indexEl = carousel.querySelector('[data-ow-index]');
    const total = slides.length;

    if (total > 1 && prevBtn && nextBtn) {
      let index = Math.max(0, slides.findIndex((s) => s.classList.contains('is-active')));
      let collapseTimer = null;
      const collapseDelay = 650;

      const clearCollapseTimer = () => {
        if (collapseTimer) {
          window.clearTimeout(collapseTimer);
          collapseTimer = null;
        }
      };

      const resetSlide = (el) => {
        el.removeAttribute('data-animate');
        el.classList.remove('is-collapsed');
        void el.offsetWidth;
        el.setAttribute('data-animate', '');
      };

      const activeVisibleEnough = () => {
        const el = slides[index];
        const rect = el.getBoundingClientRect();
        const vh = window.innerHeight;
        const visible = Math.max(0, Math.min(rect.bottom, vh) - Math.max(rect.top, 0));
        const required = Math.min(0.95, (vh / Math.max(1, rect.height)) * 0.94);
        return rect.height > 0 && visible / rect.height >= required;
      };

      const scheduleCollapse = () => {
        if (reduceMotion) return;
        const el = slides[index];
        if (!el || !el.classList.contains('is-morphed') || el.classList.contains('is-collapsed')) return;
        if (!activeVisibleEnough()) return;
        clearCollapseTimer();
        collapseTimer = window.setTimeout(() => {
          collapseTimer = null;
          if (slides[index] === el) el.classList.add('is-collapsed');
        }, collapseDelay);
      };

      const show = (next, direction) => {
        const target = (next + total) % total;
        if (target === index) return;
        const dir = direction || (next > index ? 1 : -1);
        clearCollapseTimer();
        const outgoing = slides[index];
        const incoming = slides[target];

        // reset the incoming slide while it is still hidden so the title morph replays from full size
        resetSlide(incoming);
        // start the incoming card off to one side and send the outgoing card the opposite way
        incoming.style.setProperty('--s', String(dir));
        void incoming.offsetWidth;

        outgoing.classList.remove('is-active');
        outgoing.style.setProperty('--s', String(-dir));
        outgoing.setAttribute('inert', '');
        outgoing.setAttribute('aria-hidden', 'true');
        outgoing.setAttribute('tabindex', '-1');

        incoming.classList.add('is-active');
        incoming.removeAttribute('inert');
        incoming.removeAttribute('aria-hidden');
        incoming.removeAttribute('tabindex');

        index = target;
        if (indexEl) indexEl.textContent = String(index + 1).padStart(2, '0');

        // clean up the offset once the slide transition has finished
        window.setTimeout(() => {
          if (slides[index] !== outgoing) {
            resetSlide(outgoing);
            outgoing.style.removeProperty('--s');
          }
        }, 1000);
        window.setTimeout(() => {
          if (slides[index] === incoming) incoming.style.removeProperty('--s');
        }, 1050);

        scheduleCollapse();
      };

      prevBtn.addEventListener('click', () => show(index - 1, -1));
      nextBtn.addEventListener('click', () => show(index + 1, 1));

      carousel.addEventListener('keydown', (event) => {
        if (event.key === 'ArrowLeft') {
          event.preventDefault();
          show(index - 1, -1);
        } else if (event.key === 'ArrowRight') {
          event.preventDefault();
          show(index + 1, 1);
        }
      });

      if (!reduceMotion && 'IntersectionObserver' in window) {
        const carouselObserver = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.target !== slides[index]) return;
              const rect = entry.boundingClientRect;
              const vh = window.innerHeight;
              const fullyOut = !entry.isIntersecting || entry.intersectionRatio <= 0 || rect.bottom <= 0 || rect.top >= vh;
              const required = Math.min(0.95, (vh / Math.max(1, rect.height)) * 0.94);
              if (entry.isIntersecting && entry.intersectionRatio >= required) {
                scheduleCollapse();
              } else if (fullyOut) {
                clearCollapseTimer();
                entry.target.classList.remove('is-collapsed');
              }
            });
          },
          { threshold: [0, 0.4, 0.6, 0.75, 0.85, 0.9, 0.95, 1] }
        );
        slides.forEach((slide) => carouselObserver.observe(slide));
      }
    }
  }

  /* ---------- About background, slides & film players ---------- */
  const aboutSection = document.querySelector('#about');
  if (aboutSection) {
    const aboutDeck = aboutSection.querySelector('[data-about-deck]');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const bgProfile = aboutSection.querySelector('[data-about-bg="profile"]');
    const bgFilm = aboutSection.querySelector('[data-about-bg="film"]');
    const bgPhotos = Array.from(aboutSection.querySelectorAll('[data-about-bg-photo]'));
    const filmBgVideo = aboutSection.querySelector('[data-about-film-bg]');
    const pages = aboutDeck ? Array.from(aboutDeck.querySelectorAll('[data-about-page]')) : [];
    const nextPageBtn = aboutDeck ? aboutDeck.querySelector('[data-about-page-next]') : null;
    const prevPageBtn = aboutDeck ? aboutDeck.querySelector('[data-about-page-prev]') : null;
    const platformButtons = Array.from(aboutSection.querySelectorAll('[data-platform-choice]'));
    const filmEmbedMarkup = new Map();
    let activePlatform = 'youtube';
    let photoIndex = Math.max(0, bgPhotos.findIndex((photo) => photo.classList.contains('is-active')));
    let photoTimer = null;
    let currentPage = Math.max(0, pages.findIndex((page) => page.classList.contains('is-active')));
    let inView = true;

    if (aboutDeck) {
      aboutDeck.querySelectorAll('[data-film-embed]').forEach((embed) => {
        filmEmbedMarkup.set(embed, embed.innerHTML);
      });
    }

    const isFilmActive = () => currentPage === 1;

    const startPhotoLoop = () => {
      if (reduceMotion || photoTimer || bgPhotos.length < 2) return;
      photoTimer = window.setInterval(() => {
        const next = (photoIndex + 1) % bgPhotos.length;
        bgPhotos[photoIndex].classList.remove('is-active');
        bgPhotos[next].classList.add('is-active');
        photoIndex = next;
      }, 7000);
    };

    const stopPhotoLoop = () => {
      if (photoTimer) {
        window.clearInterval(photoTimer);
        photoTimer = null;
      }
    };

    const syncBackgroundPlayback = () => {
      const filmMode = isFilmActive();
      if (bgProfile) bgProfile.classList.toggle('is-active', !filmMode);
      if (bgFilm) bgFilm.classList.toggle('is-active', filmMode);
      if (filmBgVideo) {
        if (inView && filmMode && !reduceMotion) {
          const playback = filmBgVideo.play();
          if (playback && typeof playback.catch === 'function') playback.catch(() => {});
        } else {
          filmBgVideo.pause();
        }
      }
      if (inView && !filmMode) startPhotoLoop();
      else stopPhotoLoop();
    };

    const resetFilms = () => {
      aboutSection.querySelectorAll('[data-film-embed]').forEach((embed) => {
        if (embed.querySelector('iframe')) {
          embed.innerHTML = filmEmbedMarkup.get(embed) || '';
        }
      });
    };

    const setPlatform = (platform) => {
      if (platform !== 'youtube' && platform !== 'bilibili') return;
      activePlatform = platform;
      aboutSection.setAttribute('data-platform-mode', platform);
      platformButtons.forEach((button) => {
        const isActive = button.getAttribute('data-platform-choice') === platform;
        button.classList.toggle('is-active', isActive);
        button.setAttribute('aria-pressed', isActive ? 'true' : 'false');
      });
      resetFilms();
    };

    platformButtons.forEach((button) => {
      button.addEventListener('click', () => setPlatform(button.getAttribute('data-platform-choice')));
    });

    const showPage = (target) => {
      if (!aboutDeck || target < 0 || target >= pages.length || target === currentPage) return;
      const dir = target > currentPage ? 1 : -1;
      const outgoing = pages[currentPage];
      const incoming = pages[target];
      if (outgoing.classList.contains('about-page-film')) resetFilms();
      incoming.style.setProperty('--s', String(dir));
      void incoming.offsetWidth;
      outgoing.style.setProperty('--s', String(-dir));
      outgoing.classList.remove('is-active');
      outgoing.setAttribute('aria-hidden', 'true');
      incoming.classList.add('is-active');
      incoming.removeAttribute('aria-hidden');
      currentPage = target;
      aboutDeck.setAttribute('data-index', String(target));
      syncBackgroundPlayback();
    };

    if (nextPageBtn) nextPageBtn.addEventListener('click', () => showPage(1));
    if (prevPageBtn) prevPageBtn.addEventListener('click', () => showPage(0));

    aboutSection.addEventListener('click', (event) => {
      const playButton = event.target.closest('[data-film-play]');
      if (!playButton) return;
      const embed = playButton.closest('[data-film-embed]');
      if (!embed) return;
      const title = embed.getAttribute('data-video-title') || 'Film';
      let src = '';
      if (activePlatform === 'bilibili') {
        const bvid = embed.getAttribute('data-bilibili-bvid');
        const aid = embed.getAttribute('data-bilibili-aid');
        const cid = embed.getAttribute('data-bilibili-cid');
        src = 'https://player.bilibili.com/player.html?isOutside=true&bvid=' + encodeURIComponent(bvid) +
          '&aid=' + encodeURIComponent(aid) +
          '&cid=' + encodeURIComponent(cid) +
          '&p=1&autoplay=1&high_quality=1&danmaku=0';
      } else {
        src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(embed.getAttribute('data-youtube-id')) + '?autoplay=1&rel=0';
      }
      embed.innerHTML = '';
      const iframe = document.createElement('iframe');
      iframe.src = src;
      iframe.title = title + ' — ' + (activePlatform === 'bilibili' ? 'Bilibili' : 'YouTube');
      iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; fullscreen; gyroscope; picture-in-picture; web-share';
      iframe.referrerPolicy = 'strict-origin-when-cross-origin';
      iframe.allowFullscreen = true;
      embed.appendChild(iframe);
    });

    if ('IntersectionObserver' in window) {
      const aboutObserver = new IntersectionObserver((entries) => {
        inView = entries[0].isIntersecting;
        syncBackgroundPlayback();
      }, { threshold: 0.08 });
      aboutObserver.observe(aboutSection);
    }

    syncBackgroundPlayback();
  }

  /* ---------- Lightbox ---------- */
  const galleryImages = Array.from(document.querySelectorAll('.gallery img'));
  if (galleryImages.length) {
    const lightbox = document.createElement('div');
    lightbox.className = 'lightbox';
    lightbox.setAttribute('role', 'dialog');
    lightbox.setAttribute('aria-modal', 'true');
    lightbox.setAttribute('aria-label', 'Project image viewer');
    lightbox.innerHTML = `
      <button class="lightbox-close" type="button">Close</button>
      <img alt="">
    `;
    document.body.appendChild(lightbox);

    const lightboxImg = lightbox.querySelector('img');
    const closeBtn = lightbox.querySelector('.lightbox-close');

    const closeLightbox = () => {
      lightbox.classList.remove('is-open');
      document.body.classList.remove('menu-open');
      window.setTimeout(() => {
        if (lightbox.classList.contains('is-open')) return;
        lightboxImg.src = '';
        lightboxImg.alt = '';
      }, 360);
    };

    const openLightbox = (img) => {
      lightboxImg.src = img.currentSrc || img.src;
      lightboxImg.alt = img.alt || '';
      lightbox.classList.add('is-open');
      document.body.classList.add('menu-open');
      closeBtn.focus();
    };

    galleryImages.forEach((img) => {
      img.setAttribute('tabindex', '0');
      img.setAttribute('role', 'button');
      img.addEventListener('click', () => openLightbox(img));
      img.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          openLightbox(img);
        }
      });
    });

    closeBtn.addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', (event) => {
      if (event.target === lightbox) closeLightbox();
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && lightbox.classList.contains('is-open')) {
        closeLightbox();
      }
    });
  }
})();
