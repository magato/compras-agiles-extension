const NOMBRES = { FOLLOWING: 'Seguidos o con oferta pendiente', OPEN: 'Siguen abiertos', CLOSED: 'Ya cerrados', RESULTS: 'Con resultados publicados' };
chrome.storage.local.get('tablero', ({ tablero: t }) => {
  const estado = document.getElementById('estado');
  if (!t) { estado.textContent = 'Todavía no se ha leído el tablero. Abre tu escritorio en Mercado Público.'; return; }
  estado.textContent = `Leído el ${new Date(t.actualizado).toLocaleString('es-CL')} (${t.fuente}).`;
  const tabla = document.getElementById('tabla');
  tabla.innerHTML = Object.keys(NOMBRES).map((e) => {
    const n = (t.columnas[e] || []).length, total = t.totales[e];
    return `<tr><td>${NOMBRES[e]}</td><td class="n">${n}${total != null && total !== n ? ` <span class="meta">de ${total}</span>` : ''}</td></tr>`;
  }).join('');
  tabla.hidden = false;
});
