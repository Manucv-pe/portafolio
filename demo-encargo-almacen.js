// Encargo: escáner, Mostrador (registro) y Almacén (recibir, estantes, armar viaje).
(window.vistasEncargo ||= []).push((E) => {
  const { crear, caja, boton, titulo, vacio } = E;
  const volver = (vista, a = 'inicio', nombre) => { E.atras[vista] = a; E.titulos[vista] = nombre; };

  // Escáner: cada toque en la cámara lee el siguiente código pendiente.
  // config = { nombre, atras, pendientes(), leidos(), leer(e), deshacer(e), final: [texto, accion] }
  E.escanear = (config) => { E.escaneo = config; E.linterna = false; E.ir('escaner'); };
  volver('escaner', () => E.escaneo.atras, () => E.escaneo.nombre);
  E.vistas.escaner = () => {
    const c = E.escaneo;
    const pendientes = c.pendientes();
    const leidos = c.leidos();
    const siguiente = pendientes[0];
    const camara = boton(E.linterna ? 'en-camara luz' : 'en-camara', '', () => {
      c.leer(siguiente);
      E.avisar(`✓ ${siguiente.codigo} escaneado`);
    });
    camara.disabled = !siguiente;
    camara.append(crear('i', 'esq a'), crear('i', 'esq b'), crear('i', 'esq c'), crear('i', 'esq d'), crear('span', 'en-qr'),
      crear('b', '', siguiente ? `Toca para leer ${siguiente.codigo}` : 'No queda nada por leer'));
    if (siguiente) camara.append(crear('i', 'en-laser'));
    const linterna = boton('en-linterna', E.linterna ? '🔦 Apagar' : '🔦 Linterna', () => { E.linterna = !E.linterna; E.dibujar(); });
    const partes = [camara, caja('en-fila contador', crear('b', '', `${leidos.length}/${leidos.length + pendientes.length}`), linterna),
      titulo('Escaneados'),
      ...leidos.map((e) => {
        const quitar = boton('en-mini', '✕ Quitar', () => { c.deshacer(e); E.avisar(`${e.codigo} quitado`); });
        return E.tarjeta(e, quitar);
      })];
    if (!leidos.length) partes.push(vacio('Todavía no escaneas nada.'));
    if (c.final) {
      const [texto, accion] = c.final;
      const fin = boton('en-principal verde fijo', texto, accion);
      fin.disabled = !leidos.length;
      partes.push(fin);
    }
    return partes;
  };

  // Mostrador
  const precios = { Sobre: 8, Caja: 15, Bulto: 28 };
  volver('nuevo', 'inicio', 'Nuevo envío');
  E.vistas.nuevo = () => {
    const elegir = (etiqueta, campo, opciones) => [titulo(etiqueta), caja('en-opciones', ...opciones.map((o) => {
      const b = boton(E.formulario[campo] === o ? 'elegido' : '', o, () => { E.formulario[campo] = o; E.dibujar(); });
      b.setAttribute('aria-pressed', String(E.formulario[campo] === o));
      return b;
    }))];
    const registrar = () => {
      const nombres = ['Carla', 'Beto', 'Sandra', 'Iván'];
      const { destino, tipo } = E.formulario;
      E.actual = E.envio(E.siguiente, destino, tipo, nombres[E.siguiente % nombres.length]);
      E.siguiente += 1;
      E.envios.push(E.actual);
      E.ir('detalle', 'Envío registrado');
    };
    return [...elegir('Destino', 'destino', ['Ica', 'Huaral', 'Cañete']), ...elegir('Qué envías', 'tipo', Object.keys(precios)),
      caja('en-total', crear('span', '', 'Total'), crear('b', '', `S/ ${precios[E.formulario.tipo].toFixed(2)}`)),
      boton('en-principal', 'Registrar envío', registrar)];
  };

  volver('detalle', () => (E.origen === 'detalle' ? 'inicio' : E.origen || 'inicio'), 'Detalle');
  E.vistas.detalle = () => {
    const e = E.actual;
    const partes = [
      caja('en-ticket', crear('small', '', 'Código de envío'), crear('b', '', e.codigo), crear('span', 'en-qr oscuro'),
        crear('span', '', `${e.tipo} para ${e.para} · Lima → ${e.destino}`)),
      caja('en-linea', ...E.estados.map((nombre, i) => crear('p', i <= e.estado ? 'hecho' : '', nombre))),
    ];
    if (E.perfil === 'mostrador') partes.push(boton('en-principal suave', '📄  Ver comprobante', () => E.ir('comprobante')));
    return partes;
  };

  // Comprobante de broma: sin RUC, series ni códigos oficiales.
  volver('comprobante', 'detalle', 'Comprobante');
  E.vistas.comprobante = () => [caja('en-papel',
    crear('b', '', 'COMPROBANTE DE MENTIRITA'),
    crear('p', '', `${E.actual.codigo} · ${new Date().toLocaleDateString('es-PE')}`),
    crear('p', '', `1 ${E.actual.tipo.toLowerCase()} para ${E.actual.para}, en ${E.actual.destino}`),
    crear('p', '', 'Contenido declarado: cosas muy importantes (o medias)'),
    crear('p', '', 'Nota: el sobre no trae la plata que te deben.'),
    crear('p', 'en-sello', 'DEMO · SIN VALOR'))];

  // Recibir
  let lote = [];
  const porRecibir = () => E.envios.filter((e) => e.estado === 0);
  volver('recibir', 'inicio', 'Recibir');
  E.vistas.recibir = () => {
    lote = lote.filter((e) => e.estado === 0 && E.envios.includes(e));
    const pendientes = porRecibir().filter((e) => !lote.includes(e));
    const escanear = boton('en-principal', '⌗  Escanear paquetes', () => E.escanear({
      nombre: 'Escanear recepción', atras: 'recibir',
      pendientes: () => porRecibir().filter((e) => !lote.includes(e)), leidos: () => lote,
      leer: (e) => lote.push(e), deshacer: (e) => { lote = lote.filter((x) => x !== e); },
    }));
    escanear.disabled = !porRecibir().length;
    const confirmar = boton('en-principal verde', `✓  Confirmar recepción (${lote.length})`, () => {
      lote.forEach((e) => { e.estado = 1; });
      const n = lote.length;
      lote = [];
      E.ir('inicio', `${n} paquete(s) en almacén`);
    });
    confirmar.disabled = !lote.length;
    const fila = (e) => E.tarjeta(e, boton('en-mini', e.falla ? '⚠ Quitar aviso de daño' : '⚠ Reportar daño', () => {
      e.falla = !e.falla;
      E.avisar(e.falla ? 'Daño reportado' : 'Aviso retirado');
    }));
    return [escanear, confirmar, titulo(`Pendientes (${pendientes.length})`), ...pendientes.map(fila),
      titulo(`Escaneados (${lote.length})`), ...lote.map(fila)];
  };

  // Estantes
  let celda = 'A1';
  const sinEstante = () => E.envios.filter((e) => e.estado === 1 && !e.estante && !e.enViaje);
  volver('estantes', 'inicio', 'Estantes');
  E.vistas.estantes = () => {
    // Para probar este módulo sin pasar antes por Recibir.
    if (!E.envios.some((e) => e.estado === 1 && !e.enViaje)) {
      E.envios.push(E.envio(E.siguiente++, 'Ica', 'Caja', 'Ana', { estado: 1 }),
        E.envio(E.siguiente++, 'Huaral', 'Bulto', 'Luis', { estado: 1 }));
    }
    const rejilla = caja('en-rejilla', ...['A', 'B', 'C'].flatMap((f) => [1, 2, 3].map((c) => {
      const id = `${f}${c}`;
      const n = E.envios.filter((e) => e.estante === id && e.estado === 1 && !e.enViaje).length;
      const b = boton(id === celda ? 'elegido' : '', id, () => { celda = id; E.dibujar(); });
      b.append(crear('small', '', n ? `${n} 📦` : '—'));
      return b;
    })));
    const guardar = boton('en-principal', `⌗  Escanear para guardar en ${celda}`, () => {
      const destino = celda;
      E.escanear({
        nombre: `Estante ${destino}`, atras: 'estantes',
        pendientes: sinEstante, leidos: () => E.envios.filter((e) => e.estante === destino && e.estado === 1 && !e.enViaje),
        leer: (e) => { e.estante = destino; }, deshacer: (e) => { e.estante = null; },
      });
    });
    const enCelda = E.envios.filter((e) => e.estante === celda && e.estado === 1 && !e.enViaje);
    return [titulo('Elige un casillero'), rejilla, guardar, titulo(`En ${celda}`),
      ...(enCelda.length ? enCelda.map((e) => E.tarjeta(e)) : [vacio('Casillero vacío.')])];
  };

  // Armar viaje
  const enViaje = () => E.envios.filter((e) => e.enViaje && e.estado === 1);
  const libres = () => E.envios.filter((e) => e.estado === 1 && !e.enViaje);
  volver('viaje', 'inicio', 'Armar viaje');
  E.vistas.viaje = () => {
    if (!libres().length) E.envios.push(E.envio(E.siguiente++, 'Ica', 'Caja', 'Ana', { estado: 1 }));
    const ficha = caja('en-ficha', crear('b', '', 'Unidad 07 · Lima → Ica'), crear('span', '', '🕤 Hoy 21:30'),
      crear('span', '', '👤 Chofer Demo'), crear('small', '', `${enViaje().length} paquete(s) asignados`));
    const cargar = boton('en-principal', '⌗  Escanear para subir', () => E.escanear({
      nombre: 'Subir a Unidad 07', atras: 'viaje', pendientes: libres, leidos: enViaje,
      leer: (e) => { e.enViaje = true; E.cargaLista = false; }, deshacer: (e) => { e.enViaje = false; },
      final: ['Cerrar viaje', () => E.confirmar(`¿Cerrar el viaje con ${enViaje().length} paquete(s)?`,
        () => E.ir('inicio', 'Viaje cerrado y enviado al chofer'))],
    }));
    return [ficha, cargar, titulo('Asignados'), ...enViaje().map((e) => E.tarjeta(e))];
  };
});
