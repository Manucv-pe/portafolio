// «Encargo»: app de envíos de demostración, de diseño propio. Datos inventados; no guarda nada.
// Núcleo: estado, navegación y piezas comunes. Las pantallas vienen de demo-encargo-*.js.
(() => {
  const app = document.querySelector('.encargo');
  if (!app) return;

  const E = { vistas: {}, atras: {}, titulos: {} };
  const crear = (tag, clase = '', texto = '') => {
    const el = document.createElement(tag);
    if (clase) el.className = clase;
    if (texto) el.textContent = texto;
    return el;
  };
  const caja = (clase, ...hijos) => {
    const el = crear('div', clase);
    el.append(...hijos);
    return el;
  };
  const boton = (clase, texto, alTocar) => {
    const b = crear('button', clase, texto);
    b.type = 'button';
    b.addEventListener('click', alTocar);
    return b;
  };
  Object.assign(E, { crear, caja, boton });
  E.titulo = (texto) => crear('h4', '', texto);
  E.vacio = (texto) => crear('p', 'en-vacio', texto);

  E.estados = ['Registrado', 'En almacén', 'En ruta', 'En destino', 'Entregado'];
  const perfiles = {
    mostrador: { nombre: 'Mostrador', icono: '🧾', ayuda: 'Registra envíos', modulos: [['nuevo', '➕', 'Nuevo envío']] },
    almacen: {
      nombre: 'Almacén', icono: '📦', ayuda: 'Recibe, ordena y despacha',
      modulos: [['recibir', '📥', 'Recibir'], ['estantes', '🗄', 'Estantes'], ['viaje', '🚚', 'Armar viaje']],
    },
    chofer: {
      nombre: 'Chofer', icono: '🛻', ayuda: 'Revisa, viaja y llega',
      modulos: [['carga', '📋', 'Revisar carga'], ['salida', '🛣', 'Iniciar viaje'], ['llegada', '🏁', 'Llegada']],
    },
    destino: {
      nombre: 'Destino', icono: '🤝', ayuda: 'Descarga y entrega',
      modulos: [['descargar', '📤', 'Descargar'], ['entregar', '🔑', 'Entregar']],
    },
  };

  let temporizador;

  // Cada perfil empieza con envíos propios: ninguno depende de lo que haga otro.
  E.envio = (n, destino, tipo, para, extra = {}) => ({
    codigo: `ENG-${n}`, destino, tipo, para, clave: String(1000 + n * 37).slice(-4),
    peso: { Sobre: '0.30', Caja: '6.50', Bulto: '24.00' }[tipo],
    estado: 0, estante: null, enViaje: false, descargado: false, falla: false, ...extra,
  });

  function reiniciar() {
    const n = E.envio;
    E.envios = [
      n(101, 'Ica', 'Caja', 'Rosa'), n(102, 'Huaral', 'Sobre', 'Julio'), n(103, 'Cañete', 'Bulto', 'Nora'),
      n(104, 'Ica', 'Caja', 'Pepe', { estado: 1, enViaje: true }),
      n(105, 'Ica', 'Sobre', 'Lucía', { estado: 1, enViaje: true }),
      n(106, 'Ica', 'Bulto', 'Marco', { estado: 3 }), n(107, 'Ica', 'Caja', 'Elena', { estado: 3 }),
      n(108, 'Huaral', 'Sobre', 'Teo', { estado: 3, descargado: true }),
    ];
    E.siguiente = 109;
    E.formulario = { destino: 'Ica', tipo: 'Caja' };
    E.cargaLista = false;
    E.incidencia = '';
    E.perfil = null;
    E.ir('bienvenida');
  }

  E.ir = (vista, aviso = '') => {
    E.vista = vista;
    E.aviso = aviso;
    E.dialogo = null;
    dibujar();
  };
  E.dibujar = () => dibujar();
  E.avisar = (texto) => { E.aviso = texto; dibujar(); };

  E.tarjeta = (e, extra) => {
    const pasos = caja('en-pasos', ...E.estados.map((_, i) => crear('i', i <= e.estado ? 'hecho' : '')));
    const datos = boton('en-datos', '', () => { E.actual = e; E.origen = E.vista; E.ir('detalle'); });
    datos.append(caja('en-fila', crear('b', '', e.codigo), crear('span', `en-estado e${e.estado}`, E.estados[e.estado])),
      crear('span', '', `${e.tipo} · ${e.peso} kg · para ${e.para}`),
      crear('small', '', `Lima → ${e.destino}${e.estante ? ` · Estante ${e.estante}` : ''}${e.falla ? ' · ⚠ con daño' : ''}`), pasos);
    return caja('en-envio', datos, ...(extra ? [extra] : []));
  };

  E.confirmar = (pregunta, alAceptar) => {
    E.dialogo = () => [crear('b', '', pregunta),
      boton('en-principal', 'Sí, confirmar', () => { E.dialogo = null; alAceptar(); }),
      boton('en-principal suave', 'No', () => { E.dialogo = null; dibujar(); })];
    dibujar();
  };

  E.vistas.bienvenida = () => [
    caja('en-marca', crear('span', '', '📮'), crear('b', '', 'Encargo'), crear('small', '', 'Tus envíos, paso a paso')),
    E.titulo('¿Con qué perfil entras?'),
    ...Object.entries(perfiles).map(([id, p]) => {
      const b = boton('en-perfil', '', () => { E.perfil = id; E.ir('inicio'); });
      b.append(crear('span', '', p.icono), caja('', crear('b', '', p.nombre), crear('small', '', p.ayuda)));
      return b;
    }),
    boton('en-principal suave', '↺  Reiniciar demo', reiniciar),
  ];

  E.vistas.inicio = () => [
    caja('en-modulos', ...perfiles[E.perfil].modulos.map(([id, icono, texto]) => {
      const b = boton('en-modulo', '', () => E.ir(id));
      b.append(crear('span', '', icono), crear('b', '', texto));
      return b;
    })),
    ...(E.perfil === 'mostrador'
      ? [E.titulo('Por recibir'), ...E.envios.filter((e) => e.estado === 0).map((e) => E.tarjeta(e))]
      : []),
  ];
  E.vistas.rastrear = () => E.envios.slice().reverse().map((e) => E.tarjeta(e));
  E.titulos.rastrear = 'Todos los envíos';
  E.atras.rastrear = 'inicio';

  function dibujar() {
    const vista = E.vista;
    const marca = vista === 'bienvenida';
    const cuerpo = caja(marca ? 'en-cuerpo bienvenida' : 'en-cuerpo', ...E.vistas[vista]());
    const scroll = app.dataset.vista === vista ? app.querySelector('.en-cuerpo')?.scrollTop : 0;
    const partes = [cuerpo];
    if (!marca) {
      const barra = crear('div', 'en-barra');
      if (E.atras[vista]) {
        const volver = boton('en-volver', '←', () => E.ir(typeof E.atras[vista] === 'function' ? E.atras[vista]() : E.atras[vista]));
        volver.setAttribute('aria-label', 'Volver');
        barra.append(volver);
      }
      const nombre = typeof E.titulos[vista] === 'function' ? E.titulos[vista]() : E.titulos[vista];
      barra.append(crear('strong', '', nombre ?? `Hola, ${perfiles[E.perfil].nombre}`));
      partes.unshift(barra);
      const abajo = crear('nav', 'en-abajo');
      [['inicio', '🏠', 'Inicio'], ['rastrear', '🔎', 'Rastrear'], ['bienvenida', '👤', 'Perfil']].forEach(([id, icono, texto]) => {
        const b = boton(vista === id ? 'activo' : '', '', () => E.ir(id));
        b.append(crear('span', '', icono), crear('small', '', texto));
        abajo.append(b);
      });
      partes.push(abajo);
    }
    const mensaje = crear('p', 'en-aviso', E.aviso);
    mensaje.setAttribute('role', 'status');
    partes.push(mensaje);
    if (E.dialogo) partes.push(caja('en-fondo', caja('en-dialogo', ...E.dialogo())));
    app.replaceChildren(...partes);
    app.dataset.vista = vista;
    cuerpo.scrollTop = scroll || 0;
    clearTimeout(temporizador);
    if (E.aviso) temporizador = setTimeout(() => { E.aviso = ''; mensaje.textContent = ''; }, 2500);
  }

  (window.vistasEncargo || []).forEach((registrar) => registrar(E));
  reiniciar();
})();
