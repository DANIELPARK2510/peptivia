# BioSíntesis MX — Tienda de péptidos de investigación 🇲🇽

Tienda de péptidos **de grado investigación** para México: catálogo, carrito, filtros,
búsqueda, cuenta de cliente y avisos legales de **"solo para investigación"**. El pago se
procesa con Shopify por debajo, pero la marca "Shopify" no aparece en ningún texto visible
para el cliente (ver sección de pagos más abajo).

Está hecha con HTML, CSS y JavaScript puro (sin instalaciones, sin compilar). Se publica
gratis en GitHub Pages (sitio actual: https://danielpark2510.github.io/peptivia/), y
también funcionaría igual en Netlify, Vercel, o dentro de una página de Shopify.

> ⚠️ **Importante:** revisa `legal.html` con un abogado antes de vender — sobre todo la
> lista de productos (algunos llevan nombre de fármacos de prescripción) y el marco de
> "solo investigación". Los **precios** en `catalog.js` ya llevan margen (x2 sobre el
> costo de mayoreo original), pero no se revisaron producto por producto.

### Qué se cargó (desde el "Product Catalog" del proveedor)
- **46 péptidos liofilizados** con **92 concentraciones** (Tirzepatide, Retatrutide,
  BPC-157, TB-500, GHK-Cu, CJC-1295, Ipamorelin, MOTS-c, NAD+, blends, etc.), repartidos
  en las 8 líneas de color.
- **Calculadora de concentración** (mg del vial + mL de agua → mg/mL y mcg/mL). Es solo
  aritmética — no calcula dosis, unidades de jeringa ni frecuencia de aplicación.
- **Sección de manejo y almacenamiento** (buenas prácticas de laboratorio).
- Aviso legal reforzado (declaración del comprador, jurisdicción, privacidad LFPDPPP).
- **Buscar por objetivo de investigación** (señalización GLP-1, reparación tisular,
  senescencia celular, neuromodulación…).
- **Badge de cadena de frío** ❄️ por producto, con filtro dedicado.
- **Precios por mayoreo** de referencia (3+, 5+, 10+) — ver aviso sobre Shopify más abajo.
- **Modo oscuro** con botón en el encabezado (recuerda tu preferencia).
- **Centro de certificados (COA)** — arma una solicitud por correo/WhatsApp (no inventa
  datos de pureza/lote).
- **Rastrear pedido** — abre el rastreo de la paquetería con tu número de guía.
- **Marca "BioSíntesis MX"** — nombre y logo (antes "Péptidos MX", luego "Peptivia").
- **Inicio de sesión** — ícono de perfil en el encabezado (cuenta de cliente de Shopify).
- **Verificación de edad** — checkboxes obligatorios (18+ e investigación) antes de
  entrar, con foco atrapado dentro del modal (no se puede tabular fuera de él).
- **Sección "¿Qué son los péptidos?"** — educativa, con ilustración de cadena de
  aminoácidos.
- **FAQ, "Sobre nosotros" y sección de envíos** con paqueterías/tiempos/cadena de frío.
- **Adaptada a celular**: menú y carrito en cajón lateral, catálogo en 2 columnas.
- **Sin menciones de "Shopify"** en el texto visible del sitio (badges, botones, avisos).

> **No se cargaron** los esteroides anabólicos ni las hormonas/inyectables en aceite del
> catálogo original del proveedor (testosterona, trembolona, nandrolona, estanozolol,
> boldenona, Dianabol, mezclas lipotrópicas, etc.): son sustancias controladas formuladas
> para uso humano/veterinario. No forman parte de una tienda "de grado investigación".

---

## 📁 Qué incluye

```
peptidos-mx/
├── index.html               Página principal (hero, catálogo, carrito, FAQ...)
├── legal.html                Aviso legal / solo investigación / privacidad / envíos
├── robots.txt / sitemap.xml  SEO básico
├── css/styles.css             Diseño, paleta, modo oscuro
├── js/
│   ├── config.js              ⭐ AQUÍ configuras negocio y Shopify
│   ├── catalog.js             ⭐ AQUÍ pones tus productos, líneas, objetivos y mayoreo
│   ├── vial.js                 Genera el frasco SVG de respaldo (si una línea no tiene foto)
│   ├── store.js                Motor de la tienda (catálogo, carrito, checkout, tema, a11y)
│   ├── tools.js                 Calculadora de concentración
│   ├── coa.js                   Centro de certificados (arma la solicitud, no inventa datos)
│   └── tracking.js             Rastreo de pedido
├── assets/                    Logos, favicons, imagen de vista previa (OG), fotos por línea
├── shopify-import/
│   └── catalogo-curado.csv    Para (re)crear el catálogo en Shopify con los SKU correctos
└── README.md                  Este archivo
```

---

## 🚀 Cómo verla en tu computadora

No hay build. Desde la carpeta del proyecto:

```
python -m http.server 8000
```

y abre `http://127.0.0.1:8000/index.html`. El catálogo se ve completo de inmediato aunque
Shopify tarde en responder — solo el botón de pago espera esa conexión.

---

## 🛍️ Cómo conectar Shopify (para cobrar de verdad)

**Ya está conectado en este proyecto** (`js/config.js` tiene `dominio` y
`storefrontToken`). Estos pasos son para referencia o si algún día cambias de tienda:

1. Crea tu tienda en **https://www.shopify.com** (el alta y el plan los haces tú).
2. En el **Admin de Shopify**: *Configuración → Aplicaciones y canales de venta →
   Desarrollar aplicaciones → Crear una app*.
3. Abre la pestaña **Storefront API** y activa los permisos de lectura de productos y de
   carrito/checkout.
4. **Instala** la app y copia el **Storefront API access token**.
5. Abre `js/config.js` y pega tus datos:

   ```js
   shopify: {
     dominio: "mi-tienda.myshopify.com",   // tu dominio .myshopify.com
     storefrontToken: "xxxxxxxxxxxxxxxx",  // el token de Storefront API
   }
   ```

   > ⚠️ **Este repositorio es público.** Ese token quedará visible para cualquiera
   > (en el código fuente del sitio y en el historial de git) — eso es normal y
   > seguro **solo si es el token de "Storefront API"** (diseñado para ser público:
   > solo lee productos y crea carritos). **Nunca** pegues aquí un token de
   > **"Admin API"** — ese sí es secreto (puede leer/modificar pedidos, clientes e
   > inventario) y no debe vivir en un sitio estático como este. `js/config.js`
   > trae el mismo aviso, más detallado.

6. Da de alta tus productos **dentro de Shopify** con el **SKU correcto** de cada
   variante: `"<sku del producto>-<concentración sin espacios>"` en mayúsculas — ej.
   `TR-5MG` para Tirzepatide 5 mg (los SKU de `catalog.js` están en cada bloque de
   producto). Puedes usar `shopify-import/catalogo-curado.csv` como base para
   importar/actualizar tu catálogo en Shopify con esos SKU ya listos (se importa como
   **borrador**: revísalo y actívalo/publícalo en el Admin antes de que la Storefront
   API lo pueda ver).
7. El sitio **sigue mostrando siempre el catálogo curado de `js/catalog.js`** (nombre,
   descripción, precio en MXN) — nunca lo reemplaza por el de Shopify. Solo usa Shopify
   por detrás para: (a) encontrar el `variantId` de cada concentración por SKU, y (b)
   crear el carrito/checkout real cuando el cliente da clic en "Pagar ahora".
8. **Descuentos de mayoreo:** el sitio muestra precios de referencia (3+/5+/10+) pero
   **no los aplica automáticamente en el cobro** — configura descuentos automáticos
   equivalentes en el Admin de Shopify (*Descuentos → Crear descuento → Automático*) o
   el cliente pagará el precio de lista completo.

---

## 🙈 Por qué no dice "Shopify" en ningún lado del sitio

Pediste quitar las menciones a Shopify de la tienda — así que **todo el texto visible** (botones,
insignias, avisos, el aviso legal) dice "pago seguro", "pagos activos", etc., sin nombrar la
plataforma. Por debajo, **la integración real sigue siendo Shopify** (es lo que procesa el pago
de verdad): los campos `shopify.dominio` / `shopify.storefrontToken` en `js/config.js` y los
comentarios de este README sí lo nombran, porque son documentación **para ti** (el dueño del
sitio), no para tus clientes. Si conectas otra pasarela de pagos en el futuro, esos son los
únicos lugares que tocarías.

**Inicio de sesión:** el ícono de perfil 👤 en el encabezado abre la página de cuentas de cliente
de tu tienda (`https://tu-tienda.myshopify.com/account/login`) — registro, login y recuperación
de contraseña los maneja Shopify de forma segura; este sitio nunca ve ni guarda contraseñas.

---

## ✏️ Cómo cambiar los productos

Edita `js/catalog.js`. El catálogo usa un **sistema por líneas** (categorías con color) y
**variantes de concentración**. Así escala a 90+ productos sin rediseñar nada.

**1) Las líneas** (arriba del archivo). Cada una tiene su color de marca y, si ese color
no tiene suficiente contraste con texto blanco, una versión oscurecida (`fill`):

```js
window.LINEAS = {
  metabolicos:  { nombre:"Metabólicos",   color:"#00C389", fill:"#047857", img:"assets/lineas/metabolicos.webp", icon:'...svg...' },
  recuperacion: { nombre:"Recuperación",  color:"#2563EB", img:"assets/lineas/recuperacion.webp", icon:'...svg...' },
  // ...
};
```

- `color` es el color de marca de la línea (se usa en bordes, iconos, textos).
- `fill` es **opcional**: solo si `color` no llega a 4.5:1 de contraste con texto blanco
  (chips activos, botón "Agregar", insignias). Si agregas una línea nueva con un color
  claro/brillante, revisa el contraste antes de omitirlo.
- `img` es la foto genérica del frasco de esa línea (fondo transparente, WebP). Si la
  quitas, el sitio genera un frasco SVG de respaldo automáticamente (`js/vial.js`).

Cada línea tiene un **icono** (trazo SVG) que aparece en las tarjetas de categoría, los
filtros y el distintivo de cada producto, y hereda el color de la línea. Los archivos
originales están en `assets/icons/`. Para cambiar un icono, pega el trazo interno del SVG
en el campo `icon`.

**2) Cada producto** es un bloque así. Solo cambias nombre, iniciales, línea y las
concentraciones; el frasco, el color y la etiqueta se generan solos:

```js
{
  sku:"TIRZ",                 // código único — también define el SKU de Shopify (ver §Shopify)
  nombre:"Tirzepatide",
  initials:"TR",              // iniciales grandes en el frasco de respaldo
  linea:"metabolicos",        // debe existir en LINEAS (define el color)
  descripcion:"Reactivo de investigación in vitro (sin uso humano).",
  variantes:[                 // una por concentración → cada una con su precio
    { mg:"5 mg",  vials:1, precio:1990 },
    { mg:"10 mg", vials:1, precio:3290 },
    { mg:"15 mg", vials:1, precio:4490 }
  ]
}
```

Copia/pega el bloque para añadir productos o bórralos. En la tienda, cada producto con
más de una concentración muestra un selector que cambia el precio y la imagen. Si prefieres
**fotos reales por producto** (en vez de la foto genérica por línea), agrega un campo
`imagen:"ruta/a/tu/foto.jpg"` al bloque del producto — tiene prioridad sobre la foto de línea.

**3) Objetivo de investigación y cadena de frío** — en el mismo bloque de producto:

```js
{
  ...
  obj:  ["perdida-peso","energia"],  // claves de window.OBJETIVOS (filtro "Buscar por objetivo")
  frio: true                          // muestra el badge ❄️ y entra al filtro "Cadena de frío"
}
```

Los objetivos disponibles están en `window.OBJETIVOS` (arriba de `catalog.js`) — las
**etiquetas** ya están redactadas como ejes de investigación (no como beneficios
corporales, a propósito: ver `HANDOFF.md` §4). Agrega una clave nueva ahí y úsala en
cualquier producto para que aparezca como filtro; mantén el mismo tono al redactarla.

**4) Precios por mayoreo** — un solo lugar controla los niveles de referencia de todo el catálogo:

```js
window.MAYOREO = [
  { min:3,  off:0.05, label:"3+"  },  // 3 o más unidades de la misma concentración: 5% de referencia
  { min:5,  off:0.10, label:"5+"  },
  { min:10, off:0.15, label:"10+" }
];
```

Estos niveles se muestran en la tarjeta de producto como referencia, pero **no se cobran
solos** — configura un descuento automático equivalente en el Admin de Shopify para que el
cliente de verdad pague ese precio (ver paso 8 de la sección de Shopify arriba).

---

## 🎨 Cómo cambiar la marca, colores y datos de contacto

- **Nombre, correo, WhatsApp, ciudad, moneda:** en `js/config.js`.
  > ⚠️ **Ahora mismo `whatsapp` y `email` siguen con valores de relleno**
  > (`521000000000` / `contacto@tudominio.com`) — cámbialos por los reales antes de
  > recibir clientes: el aviso de privacidad depende de un correo real para ejercer
  > derechos ARCO, y el botón de WhatsApp del pie no funciona hasta entonces.
- **Logo:** reemplaza `assets/logo.svg` y `assets/logo-dark.svg` (y, si cambias el nombre,
  también `assets/favicon.svg`, y regenera `favicon.ico`/`apple-touch-icon.png`/
  `assets/og-image.png` para que coincidan).
- **Paleta del sitio:** en `css/styles.css`, arriba, variables `--navy`, `--blue`, `--turq`.
- **Colores de las líneas:** en `js/catalog.js` (campos `color`/`fill` de cada línea).
- **Diseño del frasco de respaldo:** en `js/vial.js` (SVG paramétrico; avanzado).
- **Textos legales:** en `legal.html` y en `avisoInvestigacion` de `config.js`.

**Modo oscuro:** botón 🌙 en el encabezado (junto al carrito). Respeta la preferencia del
sistema operativo la primera vez, y recuerda la elección del visitante después. Los colores
oscuros se definen en `css/styles.css` bajo `:root[data-theme="dark"]`.

---

## 🧪 Centro de certificados (COA) — cómo funciona

La sección "Centro de certificados" (`#coas`) **ya no inventa datos**. El visitante elige
un producto (y, si lo tiene, su número de lote) y el sitio arma un enlace de correo/WhatsApp
prellenado con esa solicitud — tú respondes con el certificado real (PDF/imagen) por ese
mismo canal. No hay ningún dato de pureza, lote o fecha generado automáticamente.

## 📦 Rastreo de pedido — cómo funciona realmente

Este sitio **no tiene backend propio**, así que no puede consultar el estado real de un pedido.
La sección "Rastrea tu pedido" (`#rastreo`) hace dos cosas:

1. Abre la página de la paquetería (DHL, FedEx, UPS) con el número de guía ya cargado en la URL.
2. Para paqueterías sin un patrón de URL estable (Estafeta, Correos de México, Redpack), copia el
   número al portapapeles y abre la página de la paquetería para que el cliente lo pegue.

El **rastreo real y automático** lo envía Shopify por correo en cuanto generas la guía del pedido.
Si activas cuentas de cliente en Shopify, el botón "Ver mis pedidos" enlaza a
`https://tu-tienda.myshopify.com/account`.

---

## ☁️ Cómo publicarla en internet

**Actual:** GitHub Pages, directo desde este repo (`DANIELPARK2510/peptivia`), sin paso de
build — cualquier cambio subido a la rama principal se refleja solo.

**Alternativas:** Netlify Drop (arrastrar la carpeta a https://app.netlify.com/drop) o
Vercel — al ser archivos estáticos, funcionan sin configuración.

Si configuras un **dominio propio** en Shopify (para que el checkout no muestre
`peptivia.myshopify.com`), actualiza también `canonical`/Open Graph/`robots.txt`/
`sitemap.xml` en `index.html`/`legal.html` a la nueva URL, y agrega una redirección desde
la URL vieja de GitHub Pages.

---

## ⚖️ Cumplimiento (leer)

Este sitio incluye, de forma intencional, medidas de cumplimiento:

- Aviso permanente **"Solo para investigación"** en el modal de entrada y el pie.
- **Modal de verificación con dos checkboxes independientes** (mayoría de edad + uso de
  investigación) — el botón "Confirmo y acepto" está deshabilitado hasta marcar ambos, y
  el foco queda atrapado dentro del modal (no se puede tabular hacia el resto del sitio).
- **Descripciones de reactivo** (sin dosis ni indicaciones de uso humano) y una
  calculadora que **solo hace aritmética de concentración** — sin jeringa, sin unidades de
  aplicación, sin frecuencia (se quitó a propósito, ver `HANDOFF.md` §4).
- Sección **"¿Qué son los péptidos?"** con contexto científico y enlaces a reconstitución,
  almacenamiento y certificados — refuerza que son reactivos de laboratorio, no medicamentos.
- Página `legal.html` con referencia a **COFEPRIS** y a la Ley General de Salud, sin notas
  internas visibles al público.

**No soy abogado.** Antes de operar comercialmente, valida con un profesional legal y con COFEPRIS
la clasificación de cada producto (varios llevan nombre de fármacos de prescripción) y los
requisitos aplicables en México. La responsabilidad legal del sitio y de las ventas es de
quien lo publica.
