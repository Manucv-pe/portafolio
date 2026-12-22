// Portada: palabra que cambia, cinta de tecnologías e inclinación de las vitrinas.
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const giro = document.querySelector('.giro');
  const palabras = ['apps móviles', 'sistemas web', 'herramientas'];
  let i = 0;
  setInterval(() => {
    i = (i + 1) % palabras.length;
    giro.textContent = palabras[i];
    giro.classList.remove('cambia');
    void giro.offsetWidth; // reinicia la animación
    giro.classList.add('cambia');
  }, 2600);

  // La lista se duplica para que la cinta no tenga cortes.
  const lista = document.querySelector('.tecnologias');
  const cinta = document.createElement('div');
  cinta.className = 'cinta';
  lista.before(cinta);
  cinta.append(lista);
  [...lista.children].forEach((li) => {
    li.classList.remove('revelar');
    const copia = li.cloneNode(true);
    copia.setAttribute('aria-hidden', 'true');
    lista.append(copia);
  });
  lista.querySelectorAll('img').forEach((img) => { img.loading = 'eager'; });

  document.querySelectorAll('.vitrina').forEach((v) => {
    const pieza = v.firstElementChild;
    v.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const r = v.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      pieza.style.transform = `rotateY(${x * 10}deg) rotateX(${-y * 8}deg)`;
    });
    v.addEventListener('pointerleave', () => { pieza.style.transform = ''; });
  });
})();
