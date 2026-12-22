// Encargo: Chofer (carga, viaje, llegada) y Destino (descargar, entregar con clave).
(window.vistasEncargo ||= []).push((E) => {
  const { crear, caja, boton, titulo, vacio } = E;
  const volver = (vista, a, nombre) => { E.atras[vista] = a; E.titulos[vista] = nombre; };
  const aBordo = () => E.envios.filter((e) => e.enViaje && e.estado === 1);
  const enRuta = () => E.envios.filter((e) => e.estado === 2);

  // Si ya se usó todo, vuelve a haber un viaje de práctica.
  const reponer = () => {
    if (!aBordo().length && !enRuta().length) {
      E.envios.push(E.envio(E.siguiente++, 'Ica', 'Caja', 'Pepe', { estado: 1, enViaje: true }),
        E.envio(E.siguiente++, 'Ica', 'Sobre', 'Lucía', { estado: 1, enViaje: true }));
      E.cargaLista = false;
    }
  };

  volver('carga', 'inicio', 'Revisar carga');
  E.vistas.carga = () => {
    reponer();
    if (!aBordo().length) return [vacio('El viaje ya salió. Ve a «Llegada».')];
    const kilos = aBordo().reduce((s, e) => s + Number(e.peso), 0);
    return [
      caja('en-ficha', crear('b', '', 'Unidad 07 · Lima → Ica'), crear('span', '', `📦 ${aBordo().length} paquetes · ${kilos.toFixed(2)} kg`),
        crear('small', '', E.cargaLista ? '✓ Carga revisada' : 'Falta revisar')),
      boton('en-principal suave', '📄  Ver guía del viaje', () => E.ir('guia')),
      E.cargaLista
        ? boton('en-principal suave', '↺  Deshacer revisión', () => { E.cargaLista = false; E.avisar('Revisión deshecha'); })
        : boton('en-principal verde', '✓  Está todo conforme', () => { E.cargaLista = true; E.ir('inicio', 'Carga revisada'); }),
      titulo('A bordo'), ...aBordo().map((e) => E.tarjeta(e)),
    ];
  };

  // Guía de broma: sin RUC, series ni códigos oficiales.
  volver('guia', 'carga', 'Guía del viaje');
  E.vistas.guia = () => [caja('en-papel',
    crear('b', '', 'GUÍA DE VIAJE DE MENTIRITA'),
    crear('p', '', `ENC-000-JAJA · ${new Date().toLocaleDateString('es-PE')}`),
    crear('p', '', 'Ruta: Lima → Ica (parando a comprar tejas)'),
    ...aBordo().map((e) => crear('p', '', `${e.codigo} · ${e.tipo} para ${e.para} · ${e.peso} kg`)),
    crear('p', '', 'Observaciones: el chofer no abre los paquetes, aunque huelan a panetón.'),
    crear('p', 'en-sello', 'DEMO · SIN VALOR'))];

  volver('salida', 'inicio', 'Iniciar viaje');
  E.vistas.salida = () => {
    reponer();
    if (!aBordo().length) return [vacio('Ya estás en ruta. Ve a «Llegada».')];
    const iniciar = boton('en-principal verde', '▶  Iniciar viaje', () => E.confirmar('¿Salir ahora hacia Ica?', () => {
      aBordo().forEach((e) => { e.estado = 2; });
      E.ir('llegada', 'Viaje iniciado');
    }));
    iniciar.disabled = !E.cargaLista;
    return [
      caja('en-ficha', crear('b', '', 'Unidad 07'), crear('span', '', '📍 Lima → Ica'), crear('span', '', '🕤 Salida 21:30'),
        crear('small', '', `${aBordo().length} paquetes a bordo`)),
      ...(E.cargaLista ? [] : [vacio('Antes de salir hay que revisar la carga.'),
        boton('en-principal suave', '📋  Revisar carga', () => E.ir('carga'))]),
      iniciar,
    ];
  };

  volver('llegada', 'inicio', 'Llegada');
  E.vistas.llegada = () => {
    if (!enRuta().length) {
      return [vacio('Todavía no hay un viaje en ruta.'), boton('en-principal', '🛣  Iniciar viaje', () => E.ir('salida'))];
    }
    const incidencia = () => {
      E.dialogo = () => [crear('b', '', '¿Qué pasó en el camino?'),
        ...['Tráfico', 'Falla mecánica', 'Se antojó un ceviche'].map((t) => boton('en-principal suave', t, () => {
          E.incidencia = t;
          E.dialogo = null;
          E.avisar('Incidencia registrada');
        })),
        boton('en-principal', 'Cancelar', () => { E.dialogo = null; E.dibujar(); })];
      E.dibujar();
    };
    return [
      caja('en-mapa', crear('span', '', '🛻'), crear('b', '', 'En ruta a Ica'),
        crear('small', '', E.incidencia ? `⚠ ${E.incidencia}` : 'Sin incidencias')),
      boton('en-principal suave', '⚠  Agregar incidencia', incidencia),
      boton('en-principal verde', '🏁  Confirmar llegada', () => E.confirmar('¿Ya llegaste a Ica?', () => {
        enRuta().forEach((e) => { e.estado = 3; e.enViaje = false; });
        E.incidencia = '';
        E.ir('inicio', 'Llegada confirmada');
      })),
      titulo('A bordo'), ...enRuta().map((e) => E.tarjeta(e)),
    ];
  };

  // Destino
  let bajados = [];
  const porBajar = () => E.envios.filter((e) => e.estado === 3 && !e.descargado);
  volver('descargar', 'inicio', 'Descargar');
  E.vistas.descargar = () => {
    if (!porBajar().length) {
      E.envios.push(E.envio(E.siguiente++, 'Ica', 'Bulto', 'Marco', { estado: 3 }),
        E.envio(E.siguiente++, 'Ica', 'Caja', 'Elena', { estado: 3 }));
    }
    const abrir = () => {
      bajados = [];
      E.escanear({
        nombre: 'Descargar Unidad 07', atras: 'descargar',
        pendientes: porBajar, leidos: () => bajados.filter((e) => e.descargado && e.estado === 3),
        leer: (e) => { e.descargado = true; bajados.push(e); },
        deshacer: (e) => { e.descargado = false; bajados = bajados.filter((x) => x !== e); },
        final: ['Terminar descarga', () => E.ir('inicio', 'Paquetes descargados')],
      });
    };
    return [caja('en-ficha', crear('b', '', '🚚 Unidad 07 llegó'), crear('span', '', `${porBajar().length} paquetes por bajar`)),
      boton('en-principal', '⌗  Escanear para descargar', abrir), titulo('Por bajar'), ...porBajar().map((e) => E.tarjeta(e))];
  };

  const listos = () => E.envios.filter((e) => e.estado === 3 && e.descargado);
  volver('entregar', 'inicio', 'Entregar');
  E.vistas.entregar = () => {
    if (!listos().length) E.envios.push(E.envio(E.siguiente++, 'Ica', 'Sobre', 'Teo', { estado: 3, descargado: true }));
    return [titulo('Listos para entregar'), ...listos().map((e) => E.tarjeta(e, boton('en-mini', '🔑 Entregar', () => {
      E.actual = e;
      E.clave = '';
      E.ir('clave');
    })))];
  };

  volver('clave', 'entregar', 'Clave de entrega');
  E.vistas.clave = () => {
    const e = E.actual;
    const tecla = (t) => boton('', t, () => {
      if (t === '⌫') E.clave = E.clave.slice(0, -1);
      else if (E.clave.length < 4) E.clave += t;
      if (E.clave.length === 4 && E.clave !== e.clave) {
        E.clave = '';
        E.avisar('Clave incorrecta');
      } else if (E.clave === e.clave) {
        e.estado = 4;
        E.clave = '';
        E.ir('entregar', `${e.codigo} entregado`);
      } else E.dibujar();
    });
    const borrar = tecla('⌫');
    borrar.setAttribute('aria-label', 'Borrar');
    return [
      crear('p', 'en-pista', `Pídele la clave a ${e.para}. En la demo es ${e.clave}.`),
      caja('en-puntos', ...[0, 1, 2, 3].map((i) => crear('i', i < E.clave.length ? 'lleno' : ''))),
      caja('en-teclado', ...['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(tecla), crear('span'), tecla('0'), borrar),
    ];
  };
});
