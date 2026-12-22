// Ventana de ejemplo del Revisor de equipos. Todos los datos son inventados.
(() => {
  const app = document.querySelector('.revisor');
  if (!app) return;
  const crear = (tag, clase = '', texto = '') => {
    const el = document.createElement(tag);
    if (clase) el.className = clase;
    if (texto) el.textContent = texto;
    return el;
  };
  const secciones = {
    'Repositorios': [
      ['tienda-web', 'riesgo', 'Sin repositorio remoto: si falla el disco, se pierde.'],
      ['app-recetas', 'pendiente', '3 archivos sin guardar y 2 cambios sin subir.'],
      ['blog', 'bien', 'Todo subido.'],
    ],
    'Enlaces de notas': [
      ['notas de app-recetas', 'pendiente', 'Falta el enlace a la carpeta de notas.'],
      ['notas de blog', 'bien', 'Enlazadas.'],
    ],
    'Respaldos de clientes': [
      ['panaderia-ejemplo', 'riesgo', 'El último respaldo tiene 94 días.'],
      ['taller-ejemplo', 'bien', 'Respaldo de hace 5 días.'],
    ],
  };
  const nombres = { riesgo: 'En riesgo', pendiente: 'Pendiente', bien: 'Al día' };
  let soloPendientes = true;
  let aviso = 'Datos de ejemplo.';

  function dibujar() {
    const todos = Object.values(secciones).flat();
    const cabecera = crear('div', 'rv-cabecera');
    const filtro = crear('label');
    const casilla = crear('input');
    casilla.type = 'checkbox';
    casilla.checked = soloPendientes;
    casilla.addEventListener('change', () => { soloPendientes = casilla.checked; dibujar(); });
    filtro.append(casilla, ' Solo pendientes');
    const revisar = crear('button', '', 'Revisar de nuevo');
    revisar.type = 'button';
    revisar.addEventListener('click', () => {
      aviso = `Revisado a las ${new Date().toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' })}`;
      dibujar();
    });
    cabecera.append(crear('strong', '', 'Revisor de equipos'), filtro, revisar);
    const resumen = crear('div', 'rv-resumen');
    Object.entries(nombres).forEach(([nivel, texto]) => {
      const t = crear('div', `rv-cifra ${nivel}`);
      t.append(crear('small', '', texto), crear('b', '', String(todos.filter((x) => x[1] === nivel).length)));
      resumen.append(t);
    });
    const partes = [cabecera, crear('p', 'rv-aviso', aviso), resumen];
    Object.entries(secciones).forEach(([titulo, items]) => {
      const rejilla = crear('div', 'rv-rejilla');
      items.filter((x) => !soloPendientes || x[1] !== 'bien').forEach(([nombre, nivel, detalle]) => {
        const t = crear('div', `rv-item ${nivel}`);
        t.append(crear('b', '', nombre), crear('small', '', nombres[nivel]), crear('span', '', detalle));
        rejilla.append(t);
      });
      partes.push(crear('h3', '', titulo), rejilla);
    });
    app.replaceChildren(...partes);
  }
  dibujar();
})();
