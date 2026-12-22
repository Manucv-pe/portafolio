// Celular en 3D de la portada y demostraciones inventadas de las páginas de detalle.
(() => {
  const movil = document.querySelector('.movil3d');
  if (movil && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const apps = [['midia', 'Mi día'], ['escaner', 'Escáner de envíos'], ['encargo', 'Encargo']];
    const foto = movil.querySelector('.frente img');
    const nombre = document.querySelector('.nombre-app');
    apps.forEach(([archivo]) => { new Image().src = `img/${archivo}.jpg`; });
    let vuelta = 0, x = 4, y = -22, i = 0;
    const pintar = () => { movil.style.transform = `rotateX(${x}deg) rotateY(${vuelta + y}deg)`; };
    addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      y = (e.clientX / innerWidth - 0.5) * 56;
      x = (0.5 - e.clientY / innerHeight) * 18;
      pintar();
    });
    setInterval(() => {
      if (document.hidden) return;
      vuelta += 360;
      pintar();
      // La pantalla cambia cuando el celular está de espaldas.
      setTimeout(() => {
        i = (i + 1) % apps.length;
        foto.src = `img/${apps[i][0]}.jpg`;
        nombre.textContent = apps[i][1];
      }, 330);
    }, 4200);
  }

  const embudo = document.querySelector('.embudo');
  if (embudo) {
    const columnas = [...embudo.querySelectorAll('div')];
    embudo.addEventListener('click', (e) => {
      const ficha = e.target.closest('button');
      if (!ficha) return;
      const siguiente = columnas[(columnas.indexOf(ficha.parentElement) + 1) % columnas.length];
      siguiente.append(ficha);
      ficha.focus();
    });
  }

  const lector = document.querySelector('.lector');
  if (lector) {
    const salida = lector.querySelector('.resultado');
    const cuenta = lector.querySelector('strong');
    const pases = ['Pase 001', 'Pase 002', 'Pase 003'];
    const dentro = new Set();
    let n = 0;
    lector.querySelector('button').addEventListener('click', () => {
      const pase = pases[n % pases.length];
      n += 1;
      const repetido = dentro.has(pase);
      dentro.add(pase);
      cuenta.textContent = dentro.size;
      salida.className = `resultado ${repetido ? 'no' : 'ok'}`;
      salida.textContent = repetido ? `${pase}: ya había ingresado` : `${pase}: ingreso registrado`;
    });
  }

  const corte = document.querySelector('#corte');
  if (corte) corte.addEventListener('input', () => {
    document.querySelector('.comparar').style.setProperty('--corte', `${corte.value}%`);
  });

  // Carrusel de fotos: se desliza con el dedo, con los puntos o solo cada 4 segundos.
  const fotos = document.querySelector('.carrusel .fotos');
  if (fotos) {
    const puntos = Object.assign(document.createElement('div'), { className: 'puntos-foto' });
    const actual = () => Math.round(fotos.scrollLeft / fotos.clientWidth);
    const ir = (n) => fotos.scrollTo({ left: n * fotos.clientWidth });
    const botones = [...fotos.children].map((_, n) => {
      const b = Object.assign(document.createElement('button'), { type: 'button', ariaLabel: `Foto ${n + 1}` });
      b.addEventListener('click', () => ir(n));
      puntos.append(b);
      return b;
    });
    const marcar = () => botones.forEach((b, n) => b.setAttribute('aria-current', n === actual()));
    fotos.after(puntos);
    fotos.addEventListener('scroll', marcar, { passive: true });
    marcar();
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      fotos.style.scrollBehavior = 'smooth';
      setInterval(() => { if (!document.hidden && !fotos.parentElement.matches(':hover')) ir((actual() + 1) % botones.length); }, 4000);
    }
  }
})();
