// Constantes compartidas por los scripts de la extensión
const CA = {
  // Estados internos que usa el escritorio de proveedor para las 4 columnas del tablero
  ETAPAS: ['FOLLOWING', 'OPEN', 'CLOSED', 'RESULTS'],
  // Títulos de cada columna tal como se ven en pantalla (para leer el tablero si no hay datos del servicio)
  TITULOS: {
    FOLLOWING: /procesos seguidos/i,
    OPEN: /siguen abiertos/i,
    CLOSED: /ya cerrados/i,
    RESULTS: /resultados publicados/i,
  },
  CODIGO: /(?<![\d-])\d+-\d+-COT\d{2}(?!\d)/gi,
  CODIGO_EXACTO: /^\d+-\d+-COT\d{2}$/i,
};
