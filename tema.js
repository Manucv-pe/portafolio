// Tema claro, oscuro o el del sistema. Va en <head> para aplicarlo antes de pintar.
(() => {
  const raiz = document.documentElement;
  const aplicar = (tema) => {
    if (tema === 'light' || tema === 'dark') raiz.dataset.tema = tema;
    else delete raiz.dataset.tema;
  };
  const guardado = () => { try { return localStorage.getItem('tema') || 'system'; } catch { return 'system'; } };
  aplicar(guardado());

  addEventListener('DOMContentLoaded', () => {
    const barra = document.querySelector('.barra');
    if (!barra) return;
    const caja = Object.assign(document.createElement('div'), { className: 'tema' });
    caja.innerHTML = '<button type="button" aria-label="Cambiar tema" aria-expanded="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/></svg></button>'
      + '<ul hidden><li><button type="button" data-v="light">Claro</button></li><li><button type="button" data-v="dark">Oscuro</button></li><li><button type="button" data-v="system">Sistema</button></li></ul>';
    barra.append(caja);
    const abrir = caja.firstElementChild;
    const lista = caja.querySelector('ul');
    const mostrar = (ver) => { lista.hidden = !ver; abrir.setAttribute('aria-expanded', ver); };
    const marcar = () => lista.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === guardado()));
    abrir.addEventListener('click', () => { marcar(); mostrar(lista.hidden); });
    lista.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      try { localStorage.setItem('tema', b.dataset.v); } catch { /* sin almacenamiento: vale solo en esta visita */ }
      aplicar(b.dataset.v);
      mostrar(false);
    });
    addEventListener('click', (e) => { if (!caja.contains(e.target)) mostrar(false); });
    addEventListener('keydown', (e) => { if (e.key === 'Escape') mostrar(false); });
  });
})();
