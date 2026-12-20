(() => {
  const header = document.querySelector('.site-header');
  const form = document.getElementById('joinForm');
  const notice = document.getElementById('notice');
  const submitBtn = document.getElementById('submitBtn');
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

  if (form) {
    const fieldIds = ['nombre', 'email', 'telefono', 'conociste'];
    const fields = fieldIds.map((id) => document.getElementById(id)).filter(Boolean);
    const defaultBtnLabel = submitBtn ? submitBtn.textContent : 'CONTINUAR CON MI ADHESIÓN';
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    fields.forEach((field) => {
      field.addEventListener('input', () => {
        field.classList.remove('is-invalid');
        if (notice && notice.classList.contains('notice--error')) {
          notice.hidden = true;
        }
      });
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      fields.forEach((field) => field.classList.remove('is-invalid'));

      const emptyFields = fields.filter((field) => !field.value.trim());
      if (emptyFields.length > 0) {
        emptyFields.forEach((field) => field.classList.add('is-invalid'));
        showNotice('Completá todos los campos obligatorios.', 'error');
        emptyFields[0].focus();
        return;
      }

      const emailField = document.getElementById('email');
      if (emailField && !emailPattern.test(emailField.value.trim())) {
        emailField.classList.add('is-invalid');
        showNotice('Ingresá una dirección de correo válida.', 'error');
        emailField.focus();
        return;
      }

      const nombreField = document.getElementById('nombre');
      const telefonoField = document.getElementById('telefono');
      const conocisteField = document.getElementById('conociste');
      const nombreVal = nombreField ? nombreField.value.trim() : '';

      const params = new URLSearchParams();
      params.append('fvv', '1');
      params.append('pageHistory', '0');
      if (nombreField) params.append(nombreField.name, nombreVal);
      if (emailField) params.append(emailField.name, emailField.value.trim());
      if (telefonoField) params.append(telefonoField.name, telefonoField.value.trim());
      if (conocisteField) params.append(conocisteField.name, conocisteField.value.trim());

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'ENVIANDO...';
      }

      try {
        await fetch(form.action, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
          body: params.toString(),
        });
        const firstName = nombreVal.split(/\s+/)[0] || nombreVal;
        showNotice(
          `¡Gracias, ${firstName}! Recibimos tus datos. Nos pondremos en contacto para contarte cómo asociarte a la Asociación Vecinal del Parque.`,
          'success'
        );
        form.reset();
        if (notice) {
          notice.scrollIntoView({
            behavior: prefersReducedMotion ? 'auto' : 'smooth',
            block: 'nearest',
          });
        }
      } catch (_err) {
        showNotice('No pudimos enviar el formulario. Revisá tu conexión e intentá nuevamente.', 'error');
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = defaultBtnLabel;
        }
      }
    });
  }
  // Automatic Hero Carousel (synchronized text + image)
  const heroRegion = document.getElementById('heroRegion');
  const carousel = document.getElementById('heroCarousel');
  if (carousel) {
    const pauseTarget = heroRegion || carousel;
    const slides = Array.from(carousel.querySelectorAll('.hero-carousel__slide'));
    const textSlides = Array.from(document.querySelectorAll('#heroTextStack .hero__text-slide'));
    const dots = Array.from(carousel.querySelectorAll('.hero-carousel__dot'));
    const prevBtn = carousel.querySelector('[data-dir="prev"]');
    const nextBtn = carousel.querySelector('[data-dir="next"]');
    const INTERVAL_MS = 6500;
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
      textSlides.forEach((panel, i) => {
        const active = i === current;
        panel.classList.toggle('is-active', active);
        panel.setAttribute('aria-hidden', active ? 'false' : 'true');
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

    pauseTarget.addEventListener('mouseenter', () => {
      isPaused = true;
      stopAuto();
    });

    pauseTarget.addEventListener('mouseleave', () => {
      isPaused = false;
      startAuto();
    });

    pauseTarget.addEventListener('focusin', () => {
      isPaused = true;
      stopAuto();
    });

    pauseTarget.addEventListener('focusout', (e) => {
      if (!pauseTarget.contains(e.relatedTarget)) {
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
