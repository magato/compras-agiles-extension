# compras-agiles-extension

Extensión de Chrome que lleva el tablero **Procesos** de tu escritorio de proveedor en Mercado Público
(`proveedor.mercadopublico.cl/escritorio`) a la sección **Compras Ágiles Enviadas** de tu plataforma
[Compras Ágiles](https://magato.github.io/compras-agiles/), para que las 4 columnas cuadren:

| Columna en Mercado Público | Estado interno | Pestaña en la plataforma |
|---|---|---|
| Procesos seguidos o con oferta pendiente de envío | `FOLLOWING` | Seguidos o con oferta pendiente |
| Procesos en los que participaste que siguen abiertos | `OPEN` | Siguen abiertos |
| Procesos en los que participaste ya cerrados | `CLOSED` | Ya cerrados |
| Procesos en los que participaste con resultados publicados | `RESULTS` | Con resultados publicados |

**Solo lectura:** no hace clic, no llena formularios y no envía nada en Mercado Público. No usa ni guarda
tu clave: lee lo que el escritorio ya muestra con tu sesión.

## Cómo funciona

1. `mp-hook.js` observa las respuestas de los servicios del escritorio (`servicios-escritorio` /
   `servicios-prd`) y pasa una copia al script de la extensión. Solo se usa la ruta del servicio, nunca
   los parámetros de la URL.
2. `mp-tablero.js` arma las 4 columnas con esos datos y, como respaldo, con lo que se ve en pantalla
   (títulos, códigos `…-COT26` y contadores). Lo guarda en el almacenamiento local de la extensión.
3. `plataforma.js`, en `magato.github.io/compras-agiles`, entrega ese tablero a la página. La plataforma
   usa la columna de Mercado Público como categoría de cada compra y registra sola (sin monto) las que
   no tenía, para que GitHub traiga su detalle (cotizaciones, montos de la competencia, resultado).

## Instalar (sin Chrome Web Store)

1. Descarga este repositorio: **Code → Download ZIP** y descomprímelo (o `git clone`).
2. En Chrome abre `chrome://extensions` y activa **Modo de desarrollador** (arriba a la derecha).
3. **Cargar descomprimida** → elige la carpeta del repositorio.
4. Abre tu escritorio en Mercado Público (`proveedor.mercadopublico.cl/escritorio`), espera que cargue el
   tablero y luego abre o recarga tu plataforma Compras Ágiles.

El ícono de la extensión muestra cuándo se leyó el tablero y cuántos procesos hay en cada columna.
Si una columna dice "x de y", baja hasta el final de esa columna en el escritorio para que cargue todo.

## Actualizar

Descarga la versión nueva sobre la misma carpeta y pulsa ↻ en la tarjeta de la extensión en
`chrome://extensions`.
