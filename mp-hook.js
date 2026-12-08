// Se ejecuta en el mundo de la página (escritorio de proveedor de Mercado Público) antes que su código.
// Observa las respuestas de los servicios del escritorio y pasa una copia de las que traen el
// tablero al script de la extensión. No modifica las peticiones ni las respuestas.
// Por privacidad solo se envía la ruta del servicio, nunca los parámetros (lo que va después del "?").
(() => {
  if (window.__caExtHook) return;
  window.__caExtHook = true;
  const interesa = (url) => /servicios-(escritorio|prd)\.mercadopublico\.cl/i.test(url) && /escritorio|application-stage|stage/i.test(url);
  const ruta = (url) => { try { const u = new URL(url, location.href); return u.host + u.pathname; } catch { return ''; } };
  const avisar = (url, texto) => {
    if (!texto || texto.length > 5e6) return;
    let datos; try { datos = JSON.parse(texto); } catch { return; }
    window.postMessage({ __caExt: 'respuesta', ruta: ruta(url), datos }, location.origin);
  };

  const fetchOriginal = window.fetch;
  window.fetch = async function (...args) {
    const res = await fetchOriginal.apply(this, args);
    try {
      const url = typeof args[0] === 'string' ? args[0] : (args[0] && args[0].url) || '';
      if (interesa(url)) res.clone().text().then((t) => avisar(url, t)).catch(() => {});
    } catch {}
    return res;
  };

  const abrir = XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open = function (metodo, url, ...resto) {
    this.__caUrl = String(url || '');
    return abrir.call(this, metodo, url, ...resto);
  };
  const enviar = XMLHttpRequest.prototype.send;
  XMLHttpRequest.prototype.send = function (...args) {
    if (interesa(this.__caUrl || '')) {
      this.addEventListener('load', () => {
        try { if (!this.responseType || this.responseType === 'text') avisar(this.__caUrl, this.responseText); else if (this.responseType === 'json') avisar(this.__caUrl, JSON.stringify(this.response)); } catch {}
      });
    }
    return enviar.apply(this, args);
  };
})();
