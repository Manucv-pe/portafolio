// Demostración de Mi día. Todos los datos son inventados y no se guarda nada.
(() => {
  const app = document.querySelector('.midia');
  if (!app) return;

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
  const soles = (n) => `S/ ${n.toFixed(2)}`;

  let datos, pestana, menu = false, claro = false;

  function reiniciar() {
    datos = {
      cuentas: [{ nombre: 'Cuenta sueldo', saldo: 1850 }, { nombre: 'Efectivo', saldo: 120 }],
      movimientos: [
        { texto: 'Sueldo', monto: 2000, cuenta: 'Cuenta sueldo' },
        { texto: 'Mercado', monto: -86.5, cuenta: 'Cuenta sueldo' },
        { texto: 'Pasajes', monto: -12, cuenta: 'Efectivo' },
      ],
      tareas: [
        { texto: 'Pagar el internet', hora: '09:00', hecha: false },
        { texto: 'Gimnasio', hora: '18:30', hecha: false },
        { texto: 'Llamar a casa', hora: '20:00', hecha: true },
      ],
      rutina: [{ texto: 'Tomar agua', hecha: true }, { texto: 'Estirar 10 minutos', hecha: false }, { texto: 'Planear el día', hecha: false }],
      chat: [{ de: 'jarvis', texto: 'Hola, soy Jarvis. Dime qué gastaste o qué quieres recordar.' }],
      porElegir: null,
    };
    pestana = 'inicio';
    menu = false;
    dibujar();
  }

  const ir = (id) => { pestana = id; menu = false; dibujar(); };
  const tarjeta = (titulo, ...hijos) => caja('md-tarjeta', crear('small', 'md-titulo', titulo), ...hijos);
  const fila = (izquierda, derecha, clase = '') => caja(`md-fila ${clase}`, crear('span', '', izquierda), crear('b', '', derecha));

  const lista = (items) => items.map((t) => {
    const b = boton(t.hecha ? 'md-tarea hecha' : 'md-tarea', `${t.hecha ? '☑' : '☐'}  ${t.texto}`, () => { t.hecha = !t.hecha; dibujar(); });
    b.setAttribute('aria-pressed', String(t.hecha));
    if (t.hora) b.append(crear('small', '', t.hora));
    return b;
  });

  const movimiento = (m) => fila(`${m.texto} · ${m.cuenta}`, `${m.monto < 0 ? '−' : '+'} ${soles(Math.abs(m.monto))}`,
    m.monto < 0 ? 'gasto' : 'ingreso');

  const total = () => datos.cuentas.reduce((s, c) => s + c.saldo, 0);
  const gastado = () => datos.movimientos.filter((m) => m.monto < 0).reduce((s, m) => s - m.monto, 0);

  // Jarvis: entiende gastos, ingresos y recordatorios simples.
  function registrar(pendiente, cuenta) {
    const c = datos.cuentas.find((x) => x.nombre === cuenta);
    if (c.saldo + pendiente.monto < 0) return `No alcanza el saldo de ${cuenta}. No registré nada.`;
    c.saldo += pendiente.monto;
    datos.movimientos.unshift({ ...pendiente, cuenta });
    return `Registrado exitosamente: ${pendiente.texto}, ${soles(Math.abs(pendiente.monto))} en ${cuenta}.`;
  }

  function responder(frase) {
    const texto = frase.trim();
    if (!texto) return;
    const bajo = texto.toLowerCase();
    let respuesta;
    const recordar = bajo.match(/^recu[eé]rdame\s+(.+)/);
    const monto = bajo.match(/\d+([.,]\d{1,2})?/);
    if (recordar) {
      const tarea = texto.slice(texto.length - recordar[1].length);
      datos.tareas.push({ texto: tarea.charAt(0).toUpperCase() + tarea.slice(1), hora: '', hecha: false });
      datos.porElegir = null;
      respuesta = 'Anotado en tu agenda.';
    } else if (monto && Number(monto[0].replace(',', '.')) > 0) {
      const ingreso = /(recib|ingres|cobr|me pagaron|me yapearon)/.test(bajo);
      const concepto = bajo.match(/\b(?:en|de|por)\s+([a-záéíóúñ ]+?)(?:\s+con\b|$)/);
      const nombre = concepto ? concepto[1].trim() : ingreso ? 'ingreso' : 'gasto';
      const pendiente = {
        texto: nombre.charAt(0).toUpperCase() + nombre.slice(1),
        monto: Number(monto[0].replace(',', '.')) * (ingreso ? 1 : -1),
      };
      const cuenta = /yape|plin|sueldo/.test(bajo) ? 'Cuenta sueldo' : /efectivo/.test(bajo) ? 'Efectivo' : null;
      datos.porElegir = cuenta ? null : pendiente;
      respuesta = cuenta ? registrar(pendiente, cuenta) : '¿Desde qué cuenta?';
    } else {
      respuesta = 'En la demo entiendo gastos («gasté 15 en almuerzo con yape») y «recuérdame…».';
    }
    datos.chat.push({ de: 'yo', texto }, { de: 'jarvis', texto: respuesta });
    dibujar();
  }

  const vistas = {
    inicio: () => [
      tarjeta('SALDO TOTAL', crear('p', 'md-cifra', soles(total())), crear('small', '', `Gastado este mes: ${soles(gastado())}`)),
      tarjeta('HOY', ...lista(datos.tareas)),
      tarjeta('ÚLTIMOS MOVIMIENTOS', ...datos.movimientos.slice(0, 3).map(movimiento)),
    ],
    dinero: () => [
      tarjeta('CUENTAS', ...datos.cuentas.map((c) => fila(c.nombre, soles(c.saldo))), crear('small', '', 'Yape descuenta de tu cuenta sueldo.')),
      tarjeta('MOVIMIENTOS', ...datos.movimientos.map(movimiento)),
    ],
    agenda: () => [tarjeta('PENDIENTES', ...lista(datos.tareas))],
    rutina: () => [tarjeta('RUTINA DE LA MAÑANA', ...lista(datos.rutina))],
    lectura: () => [tarjeta('PLAN DE LECTURA', crear('p', 'md-cifra', 'Día 12'), crear('small', '', 'de 90 · vas al día'))],
    notas: () => [tarjeta('NOTA', crear('p', '', 'Ideas para el fin de semana: ordenar el escritorio y probar una receta nueva.'))],
    jarvis: () => {
      const chat = caja('md-chat', ...datos.chat.map((m) => crear('p', `md-globo ${m.de}`, m.texto)));
      const opciones = caja('md-chips');
      if (datos.porElegir) {
        datos.cuentas.forEach((c) => opciones.append(boton('', c.nombre, () => {
          datos.chat.push({ de: 'yo', texto: c.nombre }, { de: 'jarvis', texto: registrar(datos.porElegir, c.nombre) });
          datos.porElegir = null;
          dibujar();
        })));
      } else {
        ['Gasté 15 en almuerzo con yape', 'Gasté 8 en pasajes', 'Recuérdame comprar pan']
          .forEach((f) => opciones.append(boton('', f, () => responder(f))));
      }
      const entrada = crear('input');
      Object.assign(entrada, { type: 'text', placeholder: 'Escribe a Jarvis…', maxLength: 80, autocomplete: 'off' });
      entrada.setAttribute('aria-label', 'Mensaje para Jarvis');
      const formulario = crear('form', 'md-escribir');
      const enviar = crear('button', '', '➤');
      enviar.type = 'submit';
      enviar.setAttribute('aria-label', 'Enviar');
      formulario.append(entrada, enviar);
      formulario.addEventListener('submit', (e) => { e.preventDefault(); responder(entrada.value); });
      return [chat, opciones, formulario];
    },
  };
  const titulos = { inicio: 'Tu día', dinero: 'Dinero', agenda: 'Agenda', rutina: 'Rutina', lectura: 'Lectura', notas: 'Notas', jarvis: 'Jarvis' };
  const iconos = { inicio: '🏠', dinero: '👛', agenda: '🗓', rutina: '🌅', lectura: '📖', notas: '📝', jarvis: '🤖' };

  function dibujar() {
    app.dataset.tema = claro ? 'claro' : 'oscuro';
    const abrir = boton('md-icono', '☰', () => { menu = true; dibujar(); });
    abrir.setAttribute('aria-label', 'Abrir menú');
    const tema = boton('md-icono', claro ? '🌙' : '☀', () => { claro = !claro; dibujar(); });
    tema.setAttribute('aria-label', 'Cambiar tema');
    const barra = caja('md-barra', abrir, crear('strong', '', titulos[pestana]), tema);
    const cuerpo = caja(pestana === 'jarvis' ? 'md-cuerpo jarvis' : 'md-cuerpo', ...vistas[pestana]());
    const abajo = crear('nav', 'md-abajo');
    ['inicio', 'dinero', 'agenda', 'jarvis'].forEach((id) => {
      const b = boton(id === pestana ? 'activo' : '', '', () => ir(id));
      b.append(crear('span', '', iconos[id]), crear('small', '', id === 'inicio' ? 'Inicio' : titulos[id]));
      abajo.append(b);
    });
    app.replaceChildren(barra, cuerpo, abajo);
    if (menu) {
      const panel = crear('div', 'md-panel');
      panel.append(crear('b', '', 'Mi día'));
      Object.keys(titulos).forEach((id) => panel.append(boton(id === pestana ? 'activo' : '', `${iconos[id]}  ${id === 'inicio' ? 'Inicio' : titulos[id]}`, () => ir(id))));
      panel.append(boton('', '↺  Reiniciar demo', reiniciar));
      const fondo = caja('md-fondo', panel);
      fondo.addEventListener('click', (e) => { if (e.target === fondo) { menu = false; dibujar(); } });
      app.append(fondo);
    }
    const chat = app.querySelector('.md-chat');
    if (chat) chat.scrollTop = chat.scrollHeight;
  }

  reiniciar();
})();
