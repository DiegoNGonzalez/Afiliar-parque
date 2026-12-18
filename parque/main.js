(() => {
  const header = document.querySelector('.site-header');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const updateHeaderState = () => {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 12);
  };

  updateHeaderState();
  window.addEventListener('scroll', updateHeaderState, { passive: true });

  // Progressive section reveals
  const revealNodes = document.querySelectorAll('[data-reveal]');
  if (revealNodes.length > 0 && !prefersReducedMotion && 'IntersectionObserver' in window) {
    document.documentElement.classList.add('js-reveal');
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.08 }
    );
    revealNodes.forEach((node) => observer.observe(node));
  }

  // Slideshow Gallery
  const thumbs = Array.from(document.querySelectorAll('#galleryThumbs .gallery__thumb'));
  const mainImg = document.getElementById('galleryMainImg');
  const counterEl = document.getElementById('galleryCounter');
  const prevBtn = document.getElementById('galleryPrev');
  const nextBtn = document.getElementById('galleryNext');
  const openBtn = document.getElementById('galleryOpenBtn');
  const totalSlides = thumbs.length;
  let currentIndex = 0;

  const galleryItems = thumbs.map((btn, idx) => ({
    src: btn.dataset.src,
    alt: `Foto ${idx + 1} de ${totalSlides} del Parque de la Estación`,
  }));

  const setSlide = (nextIdx, scrollThumb = true) => {
    if (!totalSlides || !mainImg) return;
    currentIndex = (nextIdx + totalSlides) % totalSlides;
    const item = galleryItems[currentIndex];
    mainImg.src = item.src;
    mainImg.alt = item.alt;
    if (counterEl) {
      counterEl.textContent = `${currentIndex + 1} / ${totalSlides}`;
    }
    thumbs.forEach((btn, i) => {
      const active = i === currentIndex;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-current', active ? 'true' : 'false');
    });
    if (scrollThumb && thumbs[currentIndex]) {
      thumbs[currentIndex].scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        inline: 'nearest',
        block: 'nearest',
      });
    }
  };

  thumbs.forEach((btn, idx) => {
    btn.addEventListener('click', () => setSlide(idx));
  });
  if (prevBtn) prevBtn.addEventListener('click', () => setSlide(currentIndex - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => setSlide(currentIndex + 1));

  // Lightbox Dialog (shared by gallery and architectural masterplan)
  const lightbox = document.getElementById('lightbox');
  const lbImg = document.getElementById('lightboxImg');
  const lbClose = document.getElementById('lightboxClose');
  const lbPrev = document.getElementById('lightboxPrev');
  const lbNext = document.getElementById('lightboxNext');
  const lbCounter = document.getElementById('lightboxCounter');
  const closeTargets = document.querySelectorAll('[data-lightbox-close]');
  let lbMode = 'gallery';
  let lastTrigger = null;

  const renderLightbox = () => {
    if (!lightbox || !lbImg) return;
    if (lbMode === 'gallery') {
      const item = galleryItems[currentIndex];
      lbImg.src = item.src;
      lbImg.alt = item.alt;
      if (lbPrev) lbPrev.hidden = false;
      if (lbNext) lbNext.hidden = false;
      if (lbCounter) lbCounter.textContent = `${currentIndex + 1} / ${totalSlides}`;
    } else {
      if (lbPrev) lbPrev.hidden = true;
      if (lbNext) lbNext.hidden = true;
      if (lbCounter) lbCounter.textContent = '';
    }
  };

  const openLightbox = (mode, triggerEl, customSrc, customAlt) => {
    if (!lightbox || !lbImg) return;
    lbMode = mode;
    lastTrigger = triggerEl || document.activeElement;
    if (mode === 'single') {
      lbImg.src = customSrc;
      lbImg.alt = customAlt || '';
    }
    renderLightbox();
    lightbox.hidden = false;
    document.body.classList.add('lightbox-open');
    if (lbClose) lbClose.focus();
  };

  const closeLightbox = () => {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.classList.remove('lightbox-open');
    if (lastTrigger && typeof lastTrigger.focus === 'function') {
      lastTrigger.focus();
    }
  };

  if (openBtn) {
    openBtn.addEventListener('click', () => openLightbox('gallery', openBtn));
  }

  document.querySelectorAll('[data-lightbox-src]').forEach((btn) => {
    btn.addEventListener('click', () => {
      openLightbox('single', btn, btn.dataset.lightboxSrc, btn.dataset.lightboxAlt);
    });
  });

  if (lbClose) lbClose.addEventListener('click', closeLightbox);
  closeTargets.forEach((el) => el.addEventListener('click', closeLightbox));

  if (lbPrev) {
    lbPrev.addEventListener('click', () => {
      setSlide(currentIndex - 1, false);
      renderLightbox();
    });
  }
  if (lbNext) {
    lbNext.addEventListener('click', () => {
      setSlide(currentIndex + 1, false);
      renderLightbox();
    });
  }

  document.addEventListener('keydown', (e) => {
    if (!lightbox || lightbox.hidden) return;
    if (e.key === 'Escape') {
      closeLightbox();
    } else if (lbMode === 'gallery' && e.key === 'ArrowLeft') {
      setSlide(currentIndex - 1, false);
      renderLightbox();
    } else if (lbMode === 'gallery' && e.key === 'ArrowRight') {
      setSlide(currentIndex + 1, false);
      renderLightbox();
    }
  });
})();
