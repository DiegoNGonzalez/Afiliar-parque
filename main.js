(() => {
  const header = document.querySelector('.site-header');
  const form = document.getElementById('joinForm');
  const notice = document.getElementById('notice');
  const amountInput = document.getElementById('aporte');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const updateHeaderState = () => {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 12);
  };

  updateHeaderState();
  window.addEventListener('scroll', updateHeaderState, { passive: true });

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
      { threshold: 0.12 }
    );
    revealNodes.forEach((node) => observer.observe(node));
  }

  const showNotice = (message, kind) => {
    if (!notice) return;
    notice.hidden = false;
    notice.className = `notice notice--${kind}`;
    notice.setAttribute('role', kind === 'error' ? 'alert' : 'status');
    notice.textContent = message;
  };

  if (amountInput && notice) {
    amountInput.addEventListener('input', () => {
      if (notice.classList.contains('notice--error')) {
        notice.hidden = true;
      }
    });
  }

  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = new FormData(form);
      const amount = data.get('aporte');
      if (!amount || Number(amount) <= 0) {
        showNotice('Elegí o ingresá un aporte mensual válido.', 'error');
        if (amountInput) amountInput.focus();
        return;
      }
      showNotice(
        '¡Gracias, ' +
          data.get('nombre') +
          '! La página está preparada para recibir solicitudes. Para activar la adhesión real y el débito automático falta conectar el formulario con la cuenta de la asociación y el checkout del medio de pago. Todavía no se registró tu solicitud ni se realizó ningún cobro.',
        'success'
      );
      if (notice) {
        notice.scrollIntoView({
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
          block: 'nearest',
        });
      }
    });
  }
  // Automatic Hero Carousel
  const carousel = document.getElementById('heroCarousel');
  if (carousel) {
    const slides = Array.from(carousel.querySelectorAll('.hero-carousel__slide'));
    const dots = Array.from(carousel.querySelectorAll('.hero-carousel__dot'));
    const prevBtn = carousel.querySelector('[data-dir="prev"]');
    const nextBtn = carousel.querySelector('[data-dir="next"]');
    const INTERVAL_MS = 4500;
    let current = 0;
    let timer = null;
    let isPaused = false;
    let touchStartX = null;

    const setSlide = (nextIndex) => {
      if (!slides.length) return;
      current = (nextIndex + slides.length) % slides.length;
      slides.forEach((slide, i) => {
        const active = i === current;
        slide.classList.toggle('is-active', active);
        slide.setAttribute('aria-hidden', active ? 'false' : 'true');
      });
      dots.forEach((dot, i) => {
        const active = i === current;
        dot.classList.toggle('is-active', active);
        dot.setAttribute('aria-selected', active ? 'true' : 'false');
      });
    };

    const stopAuto = () => {
      if (timer !== null) {
        window.clearInterval(timer);
        timer = null;
      }
    };

    const startAuto = () => {
      if (prefersReducedMotion || isPaused || document.hidden || slides.length < 2) return;
      stopAuto();
      timer = window.setInterval(() => setSlide(current + 1), INTERVAL_MS);
    };

    const goManual = (targetIndex) => {
      setSlide(targetIndex);
      startAuto();
    };

    if (prevBtn) prevBtn.addEventListener('click', () => goManual(current - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => goManual(current + 1));

    dots.forEach((dot) => {
      dot.addEventListener('click', () => {
        const idx = Number(dot.dataset.slide);
        if (!Number.isNaN(idx)) goManual(idx);
      });
    });

    carousel.addEventListener('mouseenter', () => {
      isPaused = true;
      stopAuto();
    });

    carousel.addEventListener('mouseleave', () => {
      isPaused = false;
      startAuto();
    });

    carousel.addEventListener('focusin', () => {
      isPaused = true;
      stopAuto();
    });

    carousel.addEventListener('focusout', (e) => {
      if (!carousel.contains(e.relatedTarget)) {
        isPaused = false;
        startAuto();
      }
    });

    carousel.addEventListener(
      'touchstart',
      (e) => {
        if (e.changedTouches.length > 0) {
          touchStartX = e.changedTouches[0].clientX;
        }
      },
      { passive: true }
    );

    carousel.addEventListener(
      'touchend',
      (e) => {
        if (touchStartX === null || e.changedTouches.length === 0) return;
        const dx = e.changedTouches[0].clientX - touchStartX;
        touchStartX = null;
        if (Math.abs(dx) >= 40) {
          goManual(dx < 0 ? current + 1 : current - 1);
        }
      },
      { passive: true }
    );

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        stopAuto();
      } else {
        startAuto();
      }
    });

    setSlide(0);
    startAuto();
  }
})();
