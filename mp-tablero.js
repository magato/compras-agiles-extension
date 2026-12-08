// Lee el tablero "Procesos" del escritorio de proveedor y lo guarda en el almacenamiento de la extensión.
// Dos fuentes, se combinan:
//   1. Las respuestas de los servicios del escritorio (las captura mp-hook.js): lo más completo.
//   2. Lo que se ve en pantalla (títulos de columna, códigos y contadores): respaldo.
// Solo lectura: no hace clic ni envía nada.
(() => {
  const porApi = new Map(); // código -> { etapa, nombre }
  let ultimoGuardado = '';

  // ── 1. Datos de los servicios ──
  // Recorre el JSON buscando objetos con un código de Compra Ágil; la etapa sale de un campo del
  // objeto (FOLLOWING / OPEN / CLOSED / RESULTS), de la clave que lo contiene o de la ruta del servicio.
  const etapaDe = (v) => (typeof v === 'string' && CA.ETAPAS.includes(v.toUpperCase()) ? v.toUpperCase() : null);
  function recorrer(nodo, etapaCtx, prof = 0) {
    if (!nodo || typeof nodo !== 'object' || prof > 12) return;
    if (Array.isArray(nodo)) { for (const x of nodo) recorrer(x, etapaCtx, prof + 1); return; }
    let etapa = etapaCtx, codigo = null, nombre = '';
    for (const [k, v] of Object.entries(nodo)) {
      const e = etapaDe(v); if (e) etapa = e;
      if (typeof v === 'string') {
        const t = v.trim();
        if (!codigo && CA.CODIGO_EXACTO.test(t)) codigo = t.toUpperCase();
        else if (!nombre && /^(nombre|name|titulo|title|descripcion|description|glosa)/i.test(k) && t.length > 3) nombre = t;
      }
    }
    if (codigo && etapa) porApi.set(codigo, { etapa, nombre: nombre || (porApi.get(codigo) || {}).nombre || '' });
    for (const [k, v] of Object.entries(nodo)) if (v && typeof v === 'object') recorrer(v, etapaDe(k) || etapa, prof + 1);
  }
  window.addEventListener('message', (e) => {
    if (e.source !== window || !e.data || e.data.__caExt !== 'respuesta') return;
    const etapaRuta = (String(e.data.ruta).match(/(FOLLOWING|OPEN|CLOSED|RESULTS)/i) || [])[1];
    const antes = porApi.size;
    recorrer(e.data.datos, etapaRuta ? etapaRuta.toUpperCase() : null);
    if (porApi.size !== antes) programar();
  });

  // ── 2. Lo que se ve en pantalla ──
  function leerPantalla() {
    const titulos = {};
    // El elemento más pequeño cuyo texto es el título de cada columna
    for (const el of document.querySelectorAll('body *')) {
      const t = el.textContent || '';
      if (t.length > 120) continue;
      for (const [etapa, re] of Object.entries(CA.TITULOS)) {
        // Solo el elemento más interno con el título (ninguno de sus hijos lo contiene completo)
        if (!titulos[etapa] && re.test(t) && ![...el.children].some((h) => re.test(h.textContent || ''))) titulos[etapa] = el;
      }
    }
    if (Object.keys(titulos).length < 3) return null; // no es el tablero
    const columnas = {}, totales = {};
    const otros = (etapa) => Object.entries(CA.TITULOS).filter(([e]) => e !== etapa).map(([, re]) => re);
    for (const [etapa, el] of Object.entries(titulos)) {
      // Sube hasta el contenedor de la columna: el último ancestro que no incluye otro título
      let col = el;
      while (col.parentElement && !otros(etapa).some((re) => re.test(col.parentElement.textContent || ''))) col = col.parentElement;
      const codigos = [...new Set(textos(col).flatMap((t) => t.match(CA.CODIGO) || []).map((c) => c.toUpperCase()))];
      columnas[etapa] = codigos.map((codigo) => ({ codigo, nombre: nombreEnPantalla(col, codigo) }));
      // Contador de la columna: el primer número "suelto" junto al título
      let cab = el;
      while (cab.parentElement && cab.parentElement !== col && !(cab.parentElement.textContent || '').match(CA.CODIGO)) cab = cab.parentElement;
      const num = textos(cab).find((s) => /^\d{1,5}$/.test(s));
      if (num != null) totales[etapa] = Number(num);
    }
    return { columnas, totales };
  }
  // Textos visibles de un elemento, uno por nodo de texto (así no se pegan números de elementos vecinos)
  function textos(raiz) {
    const out = [], w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) { const t = n.nodeValue.trim(); if (t) out.push(t); }
    return out;
  }
  function nombreEnPantalla(col, codigo) {
    const el = [...col.querySelectorAll('*')].find((x) => !x.children.length && (x.textContent || '').trim().toUpperCase() === codigo);
    if (!el) return '';
    let card = el;
    while (card.parentElement && card.parentElement !== col && !(textos(card.parentElement).join(' ').match(CA.CODIGO) || []).some((c) => c.toUpperCase() !== codigo)) card = card.parentElement;
    return textos(card).find((t) => t.toUpperCase() !== codigo && t.length > 2) || '';
  }

  // ── Combinar y guardar ──
  let timer = null;
  function programar() { clearTimeout(timer); timer = setTimeout(guardar, 800); }
  function guardar() {
    const pantalla = leerPantalla();
    if (!pantalla && !porApi.size) return;
    const col = { FOLLOWING: new Map(), OPEN: new Map(), CLOSED: new Map(), RESULTS: new Map() };
    if (pantalla) for (const [etapa, l] of Object.entries(pantalla.columnas)) for (const x of l) col[etapa].set(x.codigo, x);
    // Los datos del servicio mandan: si un código aparece en otra columna, se mueve
    for (const [codigo, x] of porApi) {
      for (const m of Object.values(col)) m.delete(codigo);
      col[x.etapa].set(codigo, { codigo, nombre: x.nombre });
    }
    const datos = {
      version: 1,
      actualizado: new Date().toISOString(),
      fuente: porApi.size && pantalla ? 'servicio+pantalla' : porApi.size ? 'servicio' : 'pantalla',
      columnas: Object.fromEntries(Object.entries(col).map(([e, m]) => [e, [...m.values()]])),
      totales: (pantalla && pantalla.totales) || {},
    };
    const firma = JSON.stringify([datos.columnas, datos.totales]);
    if (firma === ultimoGuardado) return;
    ultimoGuardado = firma;
    chrome.storage.local.set({ tablero: datos });
  }

  new MutationObserver(programar).observe(document.documentElement, { childList: true, subtree: true, characterData: true });
  programar();
})();
