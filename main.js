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
})();
