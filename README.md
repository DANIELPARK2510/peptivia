# BioSíntesis MX — Tienda de péptidos de investigación 🇲🇽

Tienda de péptidos **de grado investigación** para México: catálogo, carrito, filtros,
búsqueda, cuenta de cliente y avisos legales de **"solo para investigación"**. El pago se
procesa con Shopify por debajo, pero la marca "Shopify" no aparece en ningún texto visible
para el cliente (ver sección de pagos más abajo).

Está hecha con HTML, CSS y JavaScript puro (sin instalaciones, sin compilar). Se puede
publicar gratis en Netlify, Vercel, GitHub Pages, o dentro de una página de Shopify.

> ⚠️ **Importante:** revisa `legal.html` con un abogado antes de vender. Los **precios** en
> `catalog.js` vienen del catálogo mayorista (costo): ajústales tu margen de venta.

### Qué se cargó (desde tu "Product Catalog.pdf")
- **46 péptidos liofilizados** con **92 concentraciones** (Tirzepatide, Retatrutide,
  BPC-157, TB-500, GHK-Cu, CJC-1295, Ipamorelin, MOTS-c, NAD+, blends, etc.), repartidos
  en las 8 líneas de color.
- **Calculadora de reconstitución** (aritmética de laboratorio).
- **Sección de manejo y almacenamiento** (buenas prácticas de laboratorio).
- Aviso legal reforzado (declaración del comprador, jurisdicción, etc.).
- **Buscar por objetivo** (pérdida de peso, recuperación, sueño, piel, rendimiento…).
- **Badge de cadena de frío** ❄️ por producto, con filtro dedicado.
- **Precios por mayoreo** automáticos (3+, 5+, 10+) en tarjetas y carrito.
- **Modo oscuro** con botón en el encabezado (recuerda tu preferencia).
- **Centro de certificados (COA)** — busca por producto o número de lote.
- **Rastrear pedido** — abre el rastreo de la paquetería con tu número de guía.
- **Marca "BioSíntesis MX"** — nombre y logo (antes "Péptidos MX", luego "Peptivia").
- **Inicio de sesión** — ícono de perfil en el encabezado (cuenta de cliente).
- **Verificación de edad** — checkboxes obligatorios (18+ e investigación) antes de entrar.
- **Sección "¿Qué son los péptidos?"** — educativa, con ilustración de cadena de aminoácidos.
- **Calculadora ampliada** — ahora con frecuencia, duración estimada del vial y una
  **jeringa animada** que se llena según tu medida objetivo.
- **Sin menciones de "Shopify"** en el texto visible del sitio (badges, botones, avisos).

> **No se cargaron** los esteroides anabólicos ni las hormonas/inyectables en aceite del PDF
> (testosterona, trembolona, nandrolona, estanozolol, boldenona, Dianabol, mezclas lipotrópicas,
> etc.): son sustancias controladas formuladas para uso humano/veterinario. Consúltalo con un
> abogado; no forman parte de una tienda "de grado investigación".

---

## 📁 Qué incluye

```
peptidos-mx/
├── index.html          Página principal (hero, catálogo, carrito)
├── legal.html          Aviso legal / solo investigación / privacidad / envíos
├── css/styles.css      Diseño, paleta y animaciones
├── js/
│   ├── config.js       ⭐ AQUÍ configuras negocio y Shopify
│   ├── catalog.js      ⭐ AQUÍ pones tus productos, líneas, objetivos y mayoreo
│   ├── vial.js         Genera las imágenes de vial/caja (SVG, sistema visual)
│   ├── store.js        Motor de la tienda (catálogo, carrito, filtros, tema)
│   ├── tools.js        Calculadora de reconstitución
│   ├── coa.js           Centro de certificados (COA)
│   └── tracking.js     Rastreo de pedido
├── assets/             Logos, favicon, imagen del hero, iconos de línea (SVG)
└── README.md           Este archivo
```

---

## 🚀 Cómo verla en tu computadora

Solo abre `index.html` en tu navegador (doble clic). Arrancará en **modo demostración**:
se ve todo y el carrito funciona, pero el botón de pago está desactivado hasta conectar Shopify.

---

## 🛍️ Cómo conectar Shopify (para cobrar de verdad)

1. Crea tu tienda en **https://www.shopify.com** (el alta y el plan los haces tú).
2. En el **Admin de Shopify**: *Configuración → Aplicaciones y canales de venta →
   Desarrollar aplicaciones → Crear una app*.
3. Abre la pestaña **Storefront API** y activa los permisos de:
   - leer productos (`unauthenticated_read_product_listings`)
   - checkout (`unauthenticated_write_checkouts`, `unauthenticated_read_checkouts`)
4. **Instala** la app y copia el **Storefront API access token**.
5. Abre `js/config.js` y pega tus datos:

   ```js
   shopify: {
     dominio: "mi-tienda.myshopify.com",   // tu dominio .myshopify.com
     storefrontToken: "xxxxxxxxxxxxxxxx",  // el token de Storefront API
     coleccion: ""                          // opcional: handle de una colección
   }
   ```

   > ⚠️ **Este repositorio es público.** Ese token quedará visible para cualquiera
   > (en el código fuente del sitio y en el historial de git) — eso es normal y
   > seguro **solo si es el token de "Storefront API"** (diseñado para ser público:
   > solo lee productos y crea carritos). **Nunca** pegues aquí un token de
   > **"Admin API"** — ese sí es secreto (puede leer/modificar pedidos, clientes e
   > inventario) y no debe vivir en un sitio estático como este. `js/config.js`
   > trae el mismo aviso, más detallado.

6. Da de alta tus productos **dentro de Shopify** (con nombre, precio en MXN, fotos, inventario).
   La tienda los mostrará automáticamente y el botón **"Pagar ahora"** llevará al checkout
   seguro de tu pasarela (ahí se procesan tarjeta, OXXO, envío e impuestos — este sitio nunca toca datos de pago).

> Cuando Shopify está conectado, el catálogo se toma de Shopify y `js/catalog.js` deja de usarse.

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
de contraseña los maneja tu pasarela de forma segura; este sitio nunca ve ni guarda contraseñas.
En modo demostración (sin `dominio` configurado), el botón muestra un aviso pidiendo conectar el
pago primero.

---

## ✏️ Cómo cambiar los productos de ejemplo (sin Shopify aún)

Edita `js/catalog.js`. El catálogo usa un **sistema por líneas** (categorías con color) y
**variantes de concentración**. Así escala a 90+ productos sin rediseñar nada.

**1) Las líneas** (arriba del archivo). Cada una tiene su color:

```js
window.LINEAS = {
  metabolicos:  { nombre:"Metabólicos",   color:"#00C389", icon:'...svg...' },
  recuperacion: { nombre:"Recuperación",  color:"#2563EB", icon:'...svg...' },
  longevidad:   { nombre:"Longevidad",    color:"#7C3AED", icon:'...svg...' },
  hormonal:     { nombre:"Hormonales",    color:"#EC4899", icon:'...svg...' },
  vitaminas:    { nombre:"Vitaminas",     color:"#F59E0B", icon:'...svg...' },
  investigacion:{ nombre:"Investigación", color:"#14B8A6", icon:'...svg...' },
  premium:      { nombre:"Premium",       color:"#111827", icon:'...svg...' },
  laboratorio:  { nombre:"Suministro",    color:"#64748B", icon:'...svg...' }
};
```

Cada línea tiene un **icono** (trazo SVG) que aparece en las tarjetas de categoría, los
filtros y el distintivo de cada producto, y hereda el color de la línea. Los archivos
originales están en `assets/icons/`. Para cambiar un icono, pega el trazo interno del SVG
en el campo `icon`.

**2) Cada producto** es un bloque así. Solo cambias nombre, iniciales, línea y las
concentraciones; el vial, el color y la etiqueta se generan solos:

```js
{
  sku:"TIRZ",                 // código único
  nombre:"Tirzepatide",
  initials:"TR",              // iniciales grandes en la etiqueta
  linea:"metabolicos",        // debe existir en LINEAS (define el color)
  descripcion:"Reactivo de investigación in vitro (sin uso humano).",
  variantes:[                 // una por concentración → cada una con su precio
    { mg:"5 mg",  vials:1, precio:1990 },
    { mg:"10 mg", vials:1, precio:3290 },
    { mg:"15 mg", vials:1, precio:4490 }
  ]
}
```

Copia/pega el bloque para añadir productos o bórralos. En la tienda, cada producto muestra
botones de **concentración** que cambian el precio y la imagen del vial. Si prefieres **fotos
reales**, súbelas en Shopify (ahí se muestran tal cual en vez del vial generado).

**3) Objetivo y cadena de frío** — en el mismo bloque de producto:

```js
{
  ...
  obj:  ["perdida-peso","energia"],  // claves de window.OBJETIVOS (filtro "Buscar por objetivo")
  frio: true                          // muestra el badge ❄️ y entra al filtro "Cadena de frío"
}
```

Los objetivos disponibles están en `window.OBJETIVOS` (arriba de `catalog.js`); agrega una
clave nueva ahí y úsala en cualquier producto para que aparezca como filtro.

**4) Precios por mayoreo** — un solo lugar controla los descuentos de todo el catálogo:

```js
window.MAYOREO = [
  { min:3,  off:0.05, label:"3+"  },  // 3 o más unidades de la misma concentración: 5% off
  { min:5,  off:0.10, label:"5+"  },
  { min:10, off:0.15, label:"10+" }
];
```

Se aplica automáticamente por línea del carrito (misma concentración) — no requiere código
de cupón. Cambia los porcentajes o quita niveles editando este arreglo.

---

## 🎨 Cómo cambiar la marca, colores y datos de contacto

- **Nombre, correo, WhatsApp, ciudad, moneda:** en `js/config.js`.
- **Logo:** reemplaza `assets/logo.svg` y `assets/logo-dark.svg`.
- **Paleta del sitio:** en `css/styles.css`, arriba, variables `--navy`, `--blue`, `--turq`.
- **Colores de las líneas:** en `js/catalog.js` (campo `color` de cada línea).
- **Diseño del vial / caja:** en `js/vial.js` (SVG paramétrico; avanzado).
- **Textos legales:** en `legal.html` y en `avisoInvestigacion` de `config.js`.

Todo el sitio tiene **animaciones y transparencias** (glassmorphism en el encabezado,
degradado animado en el hero, aparición al hacer scroll, brillo al pasar el mouse por los
productos). Se atenúan solos si el visitante activa "reducir movimiento" en su sistema.

**Modo oscuro:** botón 🌙 en el encabezado (junto al carrito). Respeta la preferencia del
sistema operativo la primera vez, y recuerda la elección del visitante después. Los colores
oscuros se definen en `css/styles.css` bajo `:root[data-theme="dark"]`.

---

## 💉 Calculadora + jeringa animada

La calculadora (`#herramientas`) ahora tiene 4 campos: **cantidad del vial (mg)**, **agua
bacteriostática (mL)**, **objetivo (mcg)** y **frecuencia (veces por semana)**. Con los cuatro
llenos calcula además la **duración estimada del vial** (medidas totales ÷ frecuencia). Sigue
siendo solo aritmética — no es una recomendación de dosis.

Debajo aparece una **jeringa U-100 animada** (`js/tools.js`, funciones `renderSyringeSVG()` /
`updateSyringe()`) que se llena hasta la marca correspondiente a tu objetivo en mcg, con una
animación suave. Si el objetivo supera las 100 unidades, se muestra una advertencia (hay que
dividirlo en más de una aplicación). La animación usa `setInterval` en vez de
`requestAnimationFrame` a propósito: en pestañas en segundo plano los navegadores limitan
mucho el `requestAnimationFrame`, y con eso la jeringa se quedaba congelada — verificado durante
las pruebas de este cambio.

## 🧪 Centro de certificados (COA) — ¡léelo antes de publicar!

La sección "Centro de certificados" (`#coas`) **genera certificados de ejemplo automáticamente**
(lote, pureza, fechas) a partir del nombre del producto, para que puedas ver cómo luce la función
sin tener que cargar nada. **No son certificados reales.**

Antes de operar: sustituye la función `coaFor()` en `js/coa.js` para que devuelva tus datos reales
(puedes conectarla a una hoja de cálculo, un JSON con tus lotes, o a archivos PDF/imagen por lote),
o al menos deja claro en el sitio que el certificado mostrado es ilustrativo hasta que lo conectes.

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

## ☁️ Cómo publicarla en internet (gratis)

**Opción rápida (Netlify Drop):** entra a https://app.netlify.com/drop y arrastra la carpeta
`peptidos-mx` completa. Te da una URL al instante. Luego puedes conectar tu dominio.

**GitHub Pages / Vercel:** sube la carpeta a un repositorio y actívalo; al ser archivos estáticos,
funciona sin configuración.

---

## ⚖️ Cumplimiento (leer)

Esta plantilla incluye, de forma intencional, medidas de cumplimiento porque lo pediste y porque
es lo correcto para este giro:

- Aviso permanente **"Solo para investigación"** en la barra superior y el pie.
- **Modal de verificación con dos checkboxes independientes** (mayoría de edad + uso de
  investigación) — el botón "Confirmo y acepto" está deshabilitado hasta marcar ambos.
- **Descripciones de reactivo** (sin dosis ni indicaciones de uso humano).
- Sección **"¿Qué son los péptidos?"** con contexto científico y enlaces a reconstitución,
  almacenamiento y certificados — refuerza que son reactivos de laboratorio, no medicamentos.
- Página `legal.html` con referencia a **COFEPRIS** y a la Ley General de Salud.

**No soy abogado.** Antes de operar comercialmente, valida con un profesional legal y con COFEPRIS
la clasificación de cada producto y los requisitos aplicables en México. La responsabilidad legal
del sitio y de las ventas es de quien lo publica.
