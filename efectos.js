// Aparición al bajar, barra de avance y sección activa del menú.
(() => {
  const avance = document.body.appendChild(Object.assign(document.createElement('div'), { className: 'avance' }));
  const enlaces = [...document.querySelectorAll('.barra nav a')];
  const alBajar = () => {
    const total = document.documentElement.scrollHeight - innerHeight;
    avance.style.transform = `scaleX(${total > 0 ? scrollY / total : 0})`;
    let actual = null;
    for (const a of enlaces) {
      const seccion = a.hash && document.querySelector(a.hash);
      if (seccion && seccion.getBoundingClientRect().top < innerHeight / 2) actual = a;
    }
    enlaces.forEach((a) => a.classList.toggle('activo', a === actual));
  };
  addEventListener('scroll', alBajar, { passive: true });
  alBajar();

  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const ojo = new IntersectionObserver((entradas) => entradas.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add('visto'); ojo.unobserve(e.target); }
  }), { threshold: 0.1 });
  document.documentElement.classList.add('animar');
  document.querySelectorAll('.revelar').forEach((el) => ojo.observe(el));
})();
