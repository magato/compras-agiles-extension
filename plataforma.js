// Se ejecuta en tu plataforma (magato.github.io/compras-agiles) y le entrega el último tablero leído
// desde el escritorio de Mercado Público. La plataforma decide qué hacer con él.
(() => {
  const ORIGEN = location.origin;
  const entregar = () => chrome.storage.local.get('tablero', ({ tablero }) => {
    window.postMessage({ __caExt: 'tablero', version: chrome.runtime.getManifest().version, datos: tablero || null }, ORIGEN);
  });
  document.documentElement.dataset.caExt = chrome.runtime.getManifest().version;
  window.addEventListener('message', (e) => {
    if (e.source === window && e.data && e.data.__caExt === 'pedir') entregar();
  });
  chrome.storage.onChanged.addListener((c, area) => { if (area === 'local' && c.tablero) entregar(); });
  entregar();
})();
