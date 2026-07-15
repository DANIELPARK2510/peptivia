# HANDOFF — BioSíntesis MX

Documento de traspaso. Léelo antes de tocar el proyecto si retomas esto en otra sesión,
otra computadora, o lo pasas a alguien más.

**Última actualización:** 2026-07-15. Siete rondas de cambios — la **3ª ronda revierte
dos decisiones de la 2ª** (pasó de "aparece siempre" a "aparece una vez", y de "barra fija
sin cerrar" a "burbuja que se cierra"). **Si vas a leer solo un párrafo, que sea este:** el
estado real y actual es el de la ronda 7, no las rondas 1-3.

1. Quitó el modo oscuro, movió "Legal" del menú al pie, agregó un banner de descuento de
   bienvenida (10%) y una ficha de producto por SKU (`producto.html`) con contenido
   científico para los 46 productos.
2. Rediseño de UX: agregar al carrito directo desde la página principal, aviso de edad
   siempre visible, mayoreo por WhatsApp, banner de descuento como barra fija sin cerrar,
   botón flotante de WhatsApp, miniatura real + recomendación de agua bacteriostática en
   el carrito, y nuevas secciones (¿Cómo funciona?, Clientes y reseñas, Contacto,
   productos relacionados en la ficha).
3. **Ajustes finos, algunos revierten la ronda 2:** el aviso de edad/investigación vuelve
   a aparecer **una sola vez** (se recuerda la aceptación, como al principio). El
   descuento de bienvenida vuelve a ser una **burbuja flotante cerrable** (esquina
   inferior izquierda, con ×) en vez de la barra fija sin cerrar. El filtro "Objetivo" es
   ahora **colapsable** (empieza cerrado). Se **quitó el chip/filtro "Cadena de frío"**
   de la barra de herramientas (el badge ❄️ informativo en cada tarjeta/ficha **se
   conservó** — ver nota en §4, es contenido de envío, no un filtro). La sección "¿Cómo
   funciona?" tiene ahora íconos por paso.
4. **Correcciones sobre la ronda 3:** el clic en la tarjeta del catálogo ahora navega a la
   ficha del producto desde la imagen **y** desde el resto de la tarjeta (nombre,
   descripción, precio) — solo el selector y el botón "Agregar" quedan fuera. Y se
   corrigió un bug real: el filtro "Objetivo" **no colapsaba de verdad** pese a "probarlo"
   en la ronda 3 — ver §13, un bug de especificidad CSS idéntico en naturaleza al de §10.
5. **Dos pendientes de la auditoría de preventa, resueltos:** se integró **Google
   Analytics 4** de forma condicional (`js/analytics.js` + `config.js` →
   `analytics.ga4MeasurementId`; vacío por defecto = no carga nada), con su disclosure en
   `legal.html` §9.6 (que de paso también dejó de mencionar la preferencia de modo
   claro/oscuro, que ya no existe desde la ronda 1). Y se unificó el tiempo de entrega:
   el paso "Recibe" de "¿Cómo funciona?" ya no dice "24 a 72 horas" sino lo mismo que
   "Envíos" y el FAQ ("1–3 días hábiles zona metropolitana, 3–6 días hábiles resto del
   país").
6. **Lista de precios de venta al público reemplazada** (46 productos, 92 variantes) por
   la que definió el dueño — ver `js/catalog.js` y `shopify-import/catalogo-curado.csv`
   (este último es lo que se importa manualmente en el Admin de Shopify; no se tocó
   Shopify desde este repo — ver §5, regla que ya existía). Y se agregó **aviso de
   disponibilidad**: cuando una concentración está agotada (dato real de Shopify), la
   tarjeta/ficha se ve en gris y aparece un formulario para dejar correo o WhatsApp — ver
   §2 y la nota de `avisarDisponibilidad()` ahí mismo.
7. **Tanda grande de funcionalidades nuevas** (ver §2 para el detalle de cada una):
   orden del catálogo (precio/alfabético), favoritos con `localStorage` (sin cuenta),
   insignia opcional "Más vendido"/"Nuevo" (mecanismo listo, sin asignar a ningún
   producto — necesita que el dueño diga cuáles), comparador de 2-3 productos lado a
   lado, eventos de e-commerce en GA4 (`add_to_cart`/`begin_checkout`/`view_item`),
   gancho de chat en vivo listo para Tidio/Crisp/etc. (necesita cuenta propia del dueño
   + tocar la CSP), página 404 personalizada, y una pasada de SEO local (título/
   descripción de cada ficha de producto ahora incluyen "México", FAQPage en JSON-LD,
   `sitemap.xml` con las 46 fichas de producto).

Ver §2, §4 y §11/§12/§13 (bugs no obvios). Sigue subido a `origin/master` desde
`371a39a`/`fda2809` (auditoría de preventa anterior); todo lo de este documento ya refleja
el estado más reciente, no una lista de pendientes.

---

## 1. Qué es esto

Tienda web estática (HTML/CSS/JS puro, **sin build, sin framework, sin backend propio**)
para vender péptidos de grado investigación en México. El checkout real corre con
**Shopify** por detrás (Storefront API, API de Cart) — ver §5.

- **Repo:** https://github.com/DANIELPARK2510/peptivia *(el repo sigue llamándose
  "peptivia" — ver §6, "Cosas pendientes / raras")*
- **Sitio en vivo:** https://danielpark2510.github.io/peptivia/
- **Carpeta local:** `C:\Users\leona\OneDrive\Documentos\peptidos-mx`
  (⚠️ es un repo git **separado** del proyecto BIONETSIM — no los confundas)
- **Marca actual:** BioSíntesis MX *(antes "Péptidos MX", luego "Peptivia")*
- **Tienda Shopify conectada:** `peptivia.myshopify.com` (el checkout del cliente pasa
  por ese dominio — ver §6 sobre la marca vieja ahí visible)

## 2. Estado actual — qué funciona y qué no

**Funciona hoy (verificado extremo a extremo):**
- Catálogo completo: 46 productos, 92 concentraciones, 8 líneas de color, filtros por
  línea y por objetivo de investigación (este último **colapsable**, empieza cerrado —
  botón `#objetivos-toggle`), búsqueda con debounce. **Ya no hay filtro de "Cadena de
  frío"** (se quitó el chip/botón a propósito) — el badge ❄️ informativo por producto
  (en la tarjeta y en `producto.html`) **sigue ahí**, es contenido de envío, no un filtro.
- El catálogo mostrado **siempre** es el curado de `js/catalog.js` (nombres, precios en
  MXN, descripciones) — Shopify nunca lo reemplaza. Se pinta de inmediato al cargar la
  página, sin esperar respuesta de Shopify.
- **Checkout real con Shopify** (API de Cart, no el SDK viejo de Checkout que Shopify ya
  retiró): cada concentración se vincula a su `variantId` de Shopify por SKU
  (`"<sku>-<MG-SIN-ESPACIOS>"`, ej. `TR-5MG`) y el botón "Pagar ahora" lleva al checkout
  real. **Probado de punta a punta el 2026-07-14:** agregar Tirzepatide 5 mg al carrito →
  "Pagar ahora" → llegó a `peptivia.myshopify.com/checkouts/...` con el resumen correcto
  (Tirzepatide 5 mg × 1 = **$982.00 MXN**, país México preseleccionado). No se completó
  ninguna orden real, solo se verificó que el flujo llega bien hasta ahí.
- **Disponibilidad real:** si Shopify está conectado, cada variante trae su
  `availableForSale`; los productos agotados se marcan "Agotado", la tarjeta/ficha se ve
  en **gris** (`filter:grayscale`) y no se pueden agregar. En su lugar aparece un formulario
  de aviso ("Tu correo o WhatsApp" + botón "Avisarme") — sin backend propio, la solicitud
  se envía como mensaje de WhatsApp prellenado al negocio (`avisarDisponibilidad()` en
  `store.js`, expuesta también en `window.PMX` para `producto.js`), igual que el resto de
  formularios "sin servidor" del sitio (mayoreo, contacto). No se guarda ninguna lista de
  espera real: si el cliente no envía el WhatsApp, no hay registro.
- Imágenes genéricas por línea (foto real de frasco por categoría, WebP, ~30 KB c/u) con
  una tarjeta de color que se revela con el nombre/concentración del producto al pasar el
  cursor (o al tocar, en móvil).
- Carrito: agregar/quitar/cambiar cantidad, botón de eliminar por artículo. Se limpia
  justo al entregar la compra a Shopify (no al volver — este sitio no tiene forma
  confiable de detectar un pago exitoso sin backend, ver `js/store.js` función `pagar()`).
  Cada artículo muestra la **imagen real del vial/línea** (no solo iniciales — busca el
  producto en `state.products` por SKU al pintar, ver `citemThumbHTML()`).
- **Recomendación de agua bacteriostática:** al agregar cualquier péptido (que no sea BAC)
  y si BAC no está ya en el carrito, aparece un aviso arriba de la lista con "Agregar agua
  bacteriostática" / "Ya tengo agua bacteriostática" (`state.bacPromptDismissed`, solo en
  memoria — no persiste entre recargas).
- **Modal de verificación de edad + investigación:** aparece **una vez** — al aceptarlo se
  guarda en `localStorage` (`pmx_ack_v1`) y `gate()` en `store.js` ya no lo vuelve a
  mostrar en visitas siguientes (la ronda 2 de esta misma fecha lo había puesto a mostrar
  siempre; la ronda 3 revirtió eso a pedido explícito). Tiene **focus-trap** y foco inicial
  en el primer checkbox — no se puede cerrar salvo con "Confirmo y acepto" o "Salir".
- Menú móvil y carrito con focus-trap, `inert` cuando están cerrados, y devuelven el foco
  al botón que los abrió.
- **Solo tema claro** — se quitó el modo oscuro a propósito (ver §4, decisión de esta
  sesión). `--c-ui` sigue existiendo en el CSS como alias de `--c` (ya no diverge nunca)
  para no tocar cada regla que lo usa — ver nota en §7.
- **Ficha de producto** (`producto.html?sku=<SKU>`) — cada tarjeta del catálogo (el nombre,
  y en general cualquier parte de la tarjeta salvo el selector y el botón "Agregar") lleva
  ahí. Es una plantilla única (`js/producto.js` lee `?sku=` y pinta desde
  `window.CATALOGO`, no hay 46 archivos HTML): imagen, selector de concentración, botón
  "Agregar al carrito" (respeta la concentración elegida) y la sección "Información
  científica y técnica" (área de investigación, mecanismo de acción, especificaciones
  técnicas, sinergias) — viene del campo `cientifico` de cada producto en `catalog.js`.
  SKU inválido o ausente en la URL → mensaje "Producto no encontrado" con link al catálogo
  (no crashea, no redirige solo).
- **Banner de bienvenida (10% en la primera compra)** — es una **burbuja flotante**
  (`.promo-bubble`, esquina inferior izquierda, `position:fixed`) en las 3 páginas
  (index/producto/legal), con botón de cerrar (×) — al cerrarla no se vuelve a mostrar
  (`localStorage` → `pmx_promo_v1` = `"descartado"`). (La ronda 2 de esta fecha la había
  puesto como barra fija de ancho completo sin botón de cerrar; la ronda 3 revirtió eso a
  pedido explícito — "quiero que sea una burbuja que puedes cerrar".) Invita a crear
  cuenta en la página de registro de Shopify (`/account/register`, igual que "Iniciar
  sesión" abre `/account/login`: este sitio no maneja contraseñas propias) y, si se
  acepta, la burbuja cambia su texto a "descuento activo" y el sitio envía el código
  (`js/config.js` → `promoBienvenida.codigo`, hoy `BIENVENIDA10`) dentro de
  `discountCodes` al crear el carrito de pago. **El código en sí hay que crearlo en el
  Admin de Shopify** con "Limitar a un uso por cliente" — este sitio no tiene backend
  propio para verificar "primera compra" por su cuenta, se apoya en esa restricción de
  Shopify. Estados: `ofrecido` / `aceptado` / `descartado`.
- **Botón flotante de WhatsApp** — fijo en la esquina inferior **derecha**, en las 3
  páginas (`.whatsapp-fab`), con mensaje prellenado vía `data-wa-text`. Ya no necesita
  desplazarse para no encimarse con la burbuja de descuento (esa quedó en la esquina
  izquierda, `body.has-promo-bar` ya no existe).
- Calculadora de reconstitución — **solo aritmética de concentración** (mg del vial + mL
  de agua → mg/mL y mcg/mL). Ya NO tiene campos de dosis/frecuencia ni la jeringa animada
  (se quitaron: ver §4, eran una señal de uso humano inyectable).
- Centro de certificados (COA) — ya **no genera datos falsos**. Arma una solicitud
  (correo/WhatsApp) con el producto y el lote si lo indicas; el certificado real lo envía
  el dueño por ese canal.
- Rastreo de pedido (abre la paquetería con el número precargado).
- Botón de inicio de sesión (abre `/account/login` de Shopify).
- Datos estructurados JSON-LD (`Product` por catálogo + `Organization` estático +
  **`FAQPage`**, generado leyendo el propio HTML de `#faq` así nunca queda
  desincronizado — `injectFAQData()` en `store.js`) y metaetiquetas Open Graph/Twitter
  Card con imagen de vista previa (`assets/og-image.png`).
- `sitemap.xml` (incluye las 46 fichas `producto.html?sku=X`, no solo home/legal) y
  `robots.txt` en la raíz. **404.html** personalizado (GitHub Pages lo sirve solo con
  status 404 real para cualquier ruta que no exista).
- **SEO local:** título/descripción de cada ficha de producto (`producto.js` →
  `pintarSEO()`) incluyen "México" (ej. *"Tirzepatide México · BioSíntesis MX"*) — es la
  intención de búsqueda más común para este catálogo. El H1 del home también lo dice
  ahora explícitamente.
- **Ordenar catálogo** (`#orden` en la barra de herramientas): relevancia / precio ↑ / precio
  ↓ / alfabético. Precio usa el más bajo entre las concentraciones del producto
  (`precioDesde()`), así no cambia si el cliente mueve el selector de concentración.
- **Favoritos (wishlist)** — corazón en cada tarjeta y en la ficha de producto,
  persistido en `localStorage` (`pmx_fav_v1`, sin cuenta). El chip "Favoritos" de la
  barra de herramientas filtra el catálogo a solo lo marcado.
- **Insignia opcional "Más vendido"/"Nuevo"** — mecanismo listo (`badge` en
  `catalog.js`, valores `"mas-vendido"` o `"nuevo"`) pero **sin asignar a ningún
  producto todavía**: solo el dueño sabe qué se vende más, así que aquí no se inventa.
  Para activarla, agrega `badge:"mas-vendido"` (o `"nuevo"`) al producto que quieras en
  `catalog.js`.
- **Comparador de productos** — checkbox "Comparar" en cada tarjeta/ficha (máx. 3 a la
  vez, sin persistir entre recargas), bandeja flotante inferior y modal con tabla lado a
  lado (línea, precio desde, área, mecanismo, especificaciones).
- **Eventos de e-commerce en GA4** (`add_to_cart`, `begin_checkout`, `view_item`) vía
  `trackEvent()` en `store.js` — no-op si `analytics.ga4MeasurementId` sigue vacío.
- **Gancho de chat en vivo** (`js/chat.js` + `config.js` → `chatWidget.scriptSrc`) —
  vacío por defecto. Yo no puedo crear la cuenta en Tidio/Crisp/etc.; cuando el dueño
  tenga una, además de pegar el script aquí hay que agregar el dominio del proveedor a
  la CSP de las 4 páginas (`index.html`, `producto.html`, `legal.html`, `404.html`) —
  ver el comentario grande en `config.js`.
- Adaptado a celular: menú y carrito recortados dentro de un contenedor fijo (sin scroll
  horizontal fantasma), catálogo en 2 columnas, tarjetas compactas.
- Content-Security-Policy básica (vía `<meta>`) y `rel="noopener noreferrer nofollow"` en
  enlaces externos/WhatsApp.

**⚠️ Nota sobre el mayoreo (cambió esta sesión):** ya no hay tabla de precios por cantidad
en las tarjetas (`window.MAYOREO` se quitó de `catalog.js`, `mayoreoHTML()` se quitó de
`store.js`). En su lugar, tanto el catálogo como `producto.html` muestran un texto
discreto ("¿Necesitas precios de mayoreo? Contáctanos por WhatsApp") que abre WhatsApp con
un mensaje prellenado. Si en algún momento quieres mayoreo real y automático, sigue siendo
un descuento configurado en el Admin de Shopify (Descuentos → Automático) — pero hoy el
flujo esperado es que el cliente pregunte por WhatsApp y tú confirmes el precio ahí antes
de que pague.

**Sigue sin resolverse (decisión o acción del dueño, no de código):**
- **`js/config.js` sigue con WhatsApp y correo de relleno** (`521000000000` /
  `contacto@tudominio.com`) — hay que poner los reales. Mientras tanto el aviso de
  privacidad (LFPDPPP) no tiene un canal ARCO real, y el enlace de WhatsApp del pie no
  funciona.
- **Domicilio del responsable** en `ciudad` de `config.js` es genérico
  ("Ciudad de México, México") — el aviso de privacidad debería tener un domicilio real.
- **Descuentos de mayoreo** — el sitio ya solo invita a WhatsApp (ver nota arriba); si
  quieres automatizarlo de verdad, configúralo en el Admin de Shopify.
- **Insignia "Más vendido"/"Nuevo" sin asignar** — el mecanismo ya existe (ver §2); dime
  qué SKUs quieres marcar y los agrego, o edítalos tú mismo en `catalog.js` (`badge:
  "mas-vendido"` / `"nuevo"`).
- **Chat en vivo sin activar** — hay que crear la cuenta en Tidio/Crisp/Tawk (yo no puedo
  hacerlo por ti) y, aparte de pegar el script en `config.js`, agregar su dominio a la
  CSP de las 4 páginas (ver comentario en `config.js` → `chatWidget`).
- **⚠️ Testimonios de "Clientes y reseñas" son de EJEMPLO**, no reseñas reales (pediste
  "reales o de ejemplo"; el sitio aún no tiene pedidos completados de los que sacarlas).
  Reemplázalos en `index.html` (`#resenas`) en cuanto tengas reseñas reales — a propósito
  no llevan insignia de "verificado" ni estrellas para no parecer reseñas auditadas.
- ~~Discrepancia de tiempos de entrega~~ **resuelta (ronda 5):** el paso "Recibe" de
  "¿Cómo funciona?" ahora dice lo mismo que "Envíos" y el FAQ ("1–3 días hábiles zona
  metropolitana, 3–6 días hábiles resto del país"). Si el tiempo real es otro, hay que
  actualizar los tres lugares a la vez (`index.html`: sección `#como-funciona`, sección de
  envíos, y el FAQ).
- **Validar con la pasarela de pagos** que acepta la venta de péptidos de investigación
  (Shopify Payments / Stripe / PayPal suelen restringir "research chemicals" / GLP-1) —
  confírmalo por escrito antes de aceptar dinero real. Riesgo de que se congelen fondos.
- **Riesgo regulatorio:** el catálogo vende péptidos con nombres de fármacos de
  prescripción (Semaglutide, Tirzepatide, Retatrutide, etc.) al público. Se renombró la
  taxonomía de objetivos a lenguaje de investigación (ver §4) pero la decisión de fondo
  (vender o no estos productos, a quién) necesita asesoría legal + clasificación COFEPRIS
  producto por producto.
- **Google Analytics 4 ya está integrado (ronda 5)** pero necesita tu ID de medición: pon
  el `G-XXXXXXXXX` en `js/config.js` → `analytics.ga4MeasurementId` (vacío por defecto =
  no se carga ningún script ni cookie). Ver `js/analytics.js`. El aviso de privacidad
  (`legal.html` §9.6) ya declara su uso. No se instaló Meta Pixel — si lo quieres, dilo y
  se agrega igual (condicionado a un ID, igual que GA4).
- Fotos reales **por producto** (hoy es una foto genérica por línea/categoría) — mejora de
  conversión, no bloqueante.
- 7 archivos JS sin empaquetar/minificar (sí tienen `defer`) — mejora de rendimiento menor.

## 3. Mapa de archivos

```
peptidos-mx/
├── index.html               Página principal
├── producto.html             Ficha de producto — plantilla única, ?sku=XX
├── legal.html                Aviso legal + privacidad (LFPDPPP)
├── robots.txt / sitemap.xml  SEO
├── css/styles.css             Todo el diseño — paleta, sin build de CSS (solo tema claro)
├── js/
│   ├── config.js              ⭐ Marca, WhatsApp, correo, credenciales Shopify, promoBienvenida
│   ├── catalog.js             ⭐ Los 46 productos + las 8 líneas + ficha "cientifico" por producto
│   ├── vial.js                 Genera el frasco SVG genérico de respaldo (sin foto)
│   ├── store.js                Motor: catálogo, carrito, checkout, filtros, promo, a11y
│   ├── producto.js              Pinta producto.html desde catalog.js (imagen, variantes, ficha)
│   ├── tools.js                 Calculadora de concentración (mg/mL, mcg/mL)
│   ├── coa.js                   Centro de certificados (solicitud real, sin datos falsos)
│   └── tracking.js              Rastreo de pedido (abre paqueterías)
├── assets/
│   ├── lineas/*.webp           Foto genérica de frasco por línea (8, ~30 KB c/u)
│   ├── logo.svg / logo-dark.svg / favicon.svg / favicon.ico / apple-touch-icon.png
│   └── og-image.png            Vista previa al compartir (Open Graph/Twitter)
├── shopify-import/
│   └── catalogo-curado.csv     Para (re)crear el catálogo en Shopify con los SKU correctos
├── .gitignore                  Higiene general (NO oculta config.js — ver §5)
├── README.md                    Documentación para configurar/publicar
└── HANDOFF.md                   Este archivo
```

## 4. Decisiones de negocio ya tomadas (no las repitas/deshagas sin querer)

- **Se excluyeron a propósito** los esteroides anabólicos, hormonas inyectables y
  mezclas lipotrópicas del catálogo original del proveedor — solo se dejaron péptidos
  liofilizados de investigación. Decisión de cumplimiento, no un olvido.
- **Los 92 precios se duplicaron (margen x2)** sobre el costo de mayoreo original. Es
  un multiplicador parejo, no una optimización de margen por producto. **Ojo:** hay al
  menos una incoherencia conocida sin resolver — algunos blends de la línea Premium
  cuestan menos que uno de sus componentes vendido suelto (ej. TB-500 10 mg suelto vs.
  el mismo TB-500 dentro de un blend) — vale la pena revisarlo producto por producto.
- **No se menciona "Shopify" en ningún texto visible para el cliente** (botones,
  insignias, avisos) — sigue siendo Shopify por debajo, pero el dueño pidió quitar la
  marca de la experiencia visible. Los comentarios de código y este documento sí lo
  mencionan (son para el dueño, no para el cliente).
- Se quitó la barra superior fija "SOLO PARA INVESTIGACIÓN" — su mensaje se movió
  **dentro** del modal de verificación de edad en vez de estar siempre visible.
- Se quitó la sección "Sistema visual" y el badge "Modo demostración".
- Se quitaron animaciones ambientales (degradado del hero, burbujas flotantes,
  aparecer al hacer scroll, zoom/brillo de imágenes al pasar el mouse) — pedido
  explícito de "página más estática". Se conservó el hover sutil (levantar tarjetas).
- **Se quitó la jeringa U-100 animada y los campos de dosis/frecuencia** de la
  calculadora — una auditoría de preventa identificó que planear una dosis + mostrar una
  jeringa llenándose es una señal fuerte de uso humano inyectable, contradice el marco
  "solo investigación" y es un disparador típico de suspensión de pasarela de pago. Si en
  algún momento se quiere reintroducir algo similar, que sea SIN referencias a jeringa,
  unidades de aplicación o frecuencia — solo concentración.
- **Se desactivó el generador de certificados (COA) falsos.** Antes inventaba pureza,
  lote y fechas de forma determinista y las mostraba con un sello "Vigente" — eso es
  publicidad engañosa real (no solo un placeholder de diseño) y un riesgo legal/de
  pasarela. Ahora el Centro de COA arma una solicitud por correo/WhatsApp; el dueño
  responde con el certificado real del lote.
- **Se renombraron los "objetivos" de búsqueda** (`window.OBJETIVOS` en `catalog.js`) de
  lenguaje de beneficio corporal ("Pérdida de peso", "Antienvejecimiento"...) a lenguaje
  de investigación ("Señalización GLP-1", "Senescencia celular"...) — mismo mecanismo de
  filtro, mismas claves internas, solo cambia la etiqueta visible. Por la misma razón se
  cambiaron los subtítulos en inglés de las líneas (`en:` en `LINEAS`) de términos tipo
  "Weight Loss"/"Hormones" a términos de investigación.
- **Se quitó "Envío discreto"** de toda la página (era una señal negativa para
  pasarelas/aduana, sugiere ocultar el contenido) — ahora dice "Envío con guía".
- **legal.html ya no tiene las notas dirigidas al dueño** que antes eran visibles para
  cualquier cliente (confesando que el sitio era una plantilla / que los COA eran de
  mentira). Esa clase de nota debe vivir solo en este documento o en comentarios de
  código, nunca en una página pública.
- **Se quitó el modo oscuro por completo** (CSS, botón del encabezado, `applyTheme`/
  `toggleTheme`/`initTheme` de `store.js`, `localStorage.pmx_theme`) — pedido explícito.
  Si se quiere reintroducir, ver `--c-ui` en §7 antes de tocar los colores por línea.
- **"Legal" salió del menú superior** (index.html y legal.html) — sigue en el pie de
  página de index.html ("Aviso legal", ya existía ahí) y en el pie de legal.html
  ("← Volver a la tienda"). No se quitó la página ni el acceso, solo el lugar.
- **Descuento de bienvenida — arquitectura elegida a propósito:** el sitio NO construyó
  un login/registro propio (habría significado manejar contraseñas de clientes en este
  código, revirtiendo la decisión de §7.1 de legal.html). En su lugar: banner → botón que
  abre `/account/register` de Shopify → el sitio envía un código de descuento fijo
  (`BIENVENIDA10`) al carrito. La verificación real de "un uso por cliente" la hace
  Shopify (hay que configurar esa restricción en el Admin, ver §6) — este sitio no puede
  verificar "primera compra" por su cuenta al no tener backend propio.
- **Ficha de producto — plantilla única, no 46 páginas estáticas:** consistente con la
  arquitectura "sin build" del sitio (el catálogo ya vive todo en `catalog.js`).
  `producto.html?sku=XX` + `producto.js` leen el mismo `window.CATALOGO` que pinta las
  tarjetas — un solo lugar para editar cada producto.
- **Contenido científico (`cientifico` en catalog.js) — reglas de redacción, no las
  rompas al editar productos:** (1) nunca mencionar dosis, frecuencia o vía de
  administración humana/animal; (2) nunca afirmar un % de pureza o dato de certificado
  como si fuera de un lote específico — el certificado real se pide aparte, en el Centro
  de COA (mismo motivo por el que se quitaron los COA falsos, ver arriba); (3) los
  productos cuyo nombre coincide con un fármaco de prescripción (Semaglutide,
  Tirzepatide, Retatrutide, Cagrilintide, Mazdutide, Survodutide, Tesamorelin,
  Bremelanotida/PT-141) deben aclarar que el producto es un material de referencia de
  laboratorio, distinto del medicamento aprobado; (4) todo en lenguaje "se ha reportado/
  en modelos in vitro", nunca como beneficio garantizado en personas; (5) las sinergias
  solo pueden mencionar productos/blends que existan de verdad en el catálogo.
- **Aviso de edad/investigación — aparece UNA VEZ (estado final, tras revertir la ronda
  2):** la ronda 2 de esta fecha lo puso a mostrarse siempre; la ronda 3, a pedido
  explícito, restauró el `if (ok) { m.remove(); return; }` en `gate()` (`store.js`) —
  vuelve a recordar la aceptación vía `localStorage` (`pmx_ack_v1`). Si en el futuro se
  quiere que aparezca siempre otra vez, hay que quitar ese `if` de nuevo — ya pasó de ida
  y vuelta una vez en la misma fecha, confirma bien cuál es el comportamiento deseado
  antes de tocarlo por tercera vez.
- **Clic en la tarjeta del catálogo (estado final, tras ida y vuelta):** primero se
  implementó que TODA la tarjeta navegara a `producto.html`; luego se redujo a solo la
  imagen/nombre para no "forzar" la salida de la página; el pedido explícito final fue
  que la imagen **y** el resto de la tarjeta (nombre, descripción, precio) naveguen — solo
  el selector de concentración y el botón "Agregar" quedan fuera (`[data-add],.conc__select`
  en el `if` de exclusión, ver `renderProductos()` en `store.js`). Si en el futuro alguien
  pide "que no navegue toda la tarjeta", ya se intentó dos veces en sentidos opuestos — no
  lo cambies sin confirmar bien cuál de los dos comportamientos se quiere. De paso se quitó
  el "peek" táctil (tocar la imagen ya no revela la tarjeta de color, ahora navega directo
  — mismo comportamiento en escritorio y móvil).
- **Descuento de bienvenida — burbuja cerrable (estado final, tras revertir la ronda 2):**
  la ronda 2 la había puesto como barra fija de ancho completo sin botón de cerrar; la
  ronda 3, a pedido explícito ("quiero que sea una burbuja que puedes cerrar"), la volvió
  una burbuja flotante compacta (esquina inferior izquierda) con × que la oculta para
  siempre (`localStorage` → `pmx_promo_v1` = `"descartado"`, el mismo mecanismo que existía
  en la ronda 1, reintroducido). El botón flotante de WhatsApp quedó en la esquina
  derecha — ya no hace falta desplazarlo, no se encima con la burbuja.
- **Filtro "Objetivo" colapsable, filtro "Cadena de frío" eliminado:** el filtro de
  objetivo de investigación (10 chips) ahora empieza cerrado, con un botón
  `#objetivos-toggle` que lo expande/contrae (`state.objetivosAbierto`, no persiste entre
  recargas). El chip/botón "Cadena de frío" (`#filtro-frio`, `toggleFrio()`,
  `state.frioOnly`) se quitó por completo de la barra de herramientas del catálogo — a
  propósito **se conservó** el badge ❄️ informativo que aparece en cada tarjeta y en
  `producto.html` para los productos con `frio:true`, porque es información real de
  envío (qué productos necesitan cadena de frío), no una preferencia de filtrado. Si en
  el futuro se pide "quitar también el badge de cadena de frío", eso es un cambio
  distinto (afecta `coldBadge`/`.card__cold` en `store.js` y `producto.js`), confírmalo
  aparte antes de tocarlo.
- **Testimonios de ejemplo, no reales — ver aviso en §2 "Sigue sin resolverse".** Se
  redactaron genéricos (nombre abreviado + rol/ciudad, sin insignias de "verificado" ni
  conteo de estrellas) para no cruzar la línea de publicidad engañosa que ya causó
  problemas antes en este sitio (COA falsos). No agregues fotos de personas ni nombres
  completos que puedan parecer de alguien real hasta que sean reseñas reales.

## 5. Credenciales de Shopify — cómo funciona aquí (importante)

`js/config.js` trae un aviso grande explicando esto, pero en resumen:

- El campo `shopify.storefrontToken` es para el **token de Storefront API** —
  Shopify lo diseñó para ser público (solo lee productos y crea carritos). Que quede
  visible en el código fuente del sitio es **normal y seguro**. Ya está configurado
  (dominio `peptivia.myshopify.com` + token) y el checkout funciona.
- **Nunca** debe ir ahí un token de **Admin API** (ese sí es secreto: puede leer/escribir
  pedidos, clientes e inventario).
- Por eso **`js/config.js` sigue subiéndose a git a propósito** (no está en
  `.gitignore`) — el sitio se publica directo desde el repo vía GitHub Pages, sin paso
  de build; si se ocultara el archivo, el sitio en vivo se rompería.
- El repo es **público** (confirmado con `gh api repos/DANIELPARK2510/peptivia`).
- **Yo (el asistente) no debo pegar tokens/credenciales en archivos directamente** —
  es una regla fija, aunque el usuario los proporcione. Si en una sesión futura te
  pasan un token nuevo (p. ej. al rotar credenciales), pide que lo peguen ellos mismos.
- **Cómo se emparejan las variantes:** `js/store.js` consulta la Storefront API por SKU
  (`"<sku>-<MGSLUG>"`) y guarda `variantId` + `disponible` en cada variante de
  `window.CATALOGO`, en segundo plano (no bloquea el primer pintado del catálogo). Si
  reimportas el catálogo a Shopify, usa `shopify-import/catalogo-curado.csv` — trae los
  SKU correctos, pero se importa como **borrador**; hay que activarlo/publicarlo en el
  Admin para que la Storefront API lo vea.

## 6. Cosas pendientes / raras que vale la pena resolver

- **El repo, la URL en vivo y el dominio de Shopify siguen diciendo "peptivia"** aunque
  la marca ya es "BioSíntesis MX" — el cliente lo ve en el checkout y en `/account`. Si se
  quiere consistencia total, hay que configurar un dominio propio como dominio principal
  en Shopify (con su propio branding de checkout) y, aparte, renombrar el repo/GitHub
  Pages con una redirección — ambos cambian URLs públicas, coordínalo con cuidado.
- Faltan (quick wins, horas): pegar el ID real de GA4 en `config.js` (el código ya está,
  ver §2), fotografía real por producto (hoy es una foto por línea/categoría),
  empaquetar/minificar los 7 JS.
- Faltan (trabajo mayor): decidir softamente sobre los productos de mayor riesgo
  regulatorio (GLP-1 con nombre de fármaco de prescripción), configurar descuentos de
  mayoreo reales en Shopify, revisar precios de blends vs. componentes sueltos, conseguir
  reseñas reales (no inventarlas).
- Oportunidades de crecimiento: ampliar descripciones/ficha técnica de los 8-10 productos
  más buscados → reseñas (esperar a que existan pedidos reales) → sitio bilingüe (baja
  prioridad).

Hay un análisis mucho más detallado de la auditoría de preventa que originó todo esto (con
severidad y arreglo sugerido por cada punto, incluyendo los puntos que quedaron pendientes
de decisión del dueño) en la conversación donde se hizo — pídele al usuario que lo
recupere del historial de chat si lo necesitas; no quedó guardado como archivo aparte. Lo
que sí se implementó de esa auditoría ya está descrito en §4 y en el commit `371a39a`.

## 7. Sistema de diseño (para no romper la consistencia)

- **Paleta:** navy `#143D73`, azul `#2F80ED`, turquesa `#00B8C4`. 8 colores de línea
  definidos en `catalog.js` → `window.LINEAS`.
- **Contraste de texto blanco sobre color de línea:** el color de marca de 4 líneas
  (metabólicos, vitaminas, investigación, hormonales) NO alcanza 4.5:1 de contraste con
  texto blanco — por eso `LINEAS` tiene un campo opcional `fill` con una variante
  oscurecida, y `lineaStyle()` en `store.js` emite `--c-fill` además de `--c`/`--c-ui`.
  Úsalo (`var(--c-fill,var(--c))`) en cualquier fondo sólido nuevo que lleve texto blanco
  encima (chips activos, botones, insignias). Si agregas una línea nueva, verifica el
  contraste del color contra blanco antes de omitir `fill`.
- **Ya no hay modo oscuro** (se quitó en esta sesión — ver §4). El patrón `--c` / `--c-ui`
  / `--c-fill` sigue en el código tal cual estaba: `--c` es el color de marca real de cada
  línea (fondos sólidos con texto blanco si tiene buen contraste, o iconos/bordes);
  `--c-fill` es la versión "segura para texto blanco" descrita arriba. `--c-ui` **existía
  solo para el modo oscuro** (la línea "premium", casi negro, se volvía invisible ahí y
  pasaba a blanco) — ahora `lineaStyle()` en `store.js` lo fija siempre igual a `--c`, así
  que es un alias inerte. Se dejó así (en vez de borrarlo de todas las reglas CSS que lo
  usan, `var(--c-ui,var(--c))`) para no tocar decenas de líneas de CSS sin necesidad; si
  algún día limpias el CSS a fondo, es seguro reemplazar `var(--c-ui,var(--c))` por
  `var(--c)` en todo el archivo. `--turq-text` (turquesa oscurecido para texto/foco
  legible sobre fondo claro) se queda igual — ya no tiene variante de modo oscuro.
- **Tipografía:** pila de sistema (`Segoe UI`, `system-ui`, etc.) — no hay fuentes
  externas cargadas.
- El logo (`assets/logo.svg` / `logo-dark.svg`) cambia automáticamente según el tema
  (`applyTheme()` en `store.js`) — si cambias el nombre de marca otra vez, hay que
  editar el texto en AMBOS archivos SVG, en `assets/favicon.svg`, y regenerar
  `favicon.ico`/`apple-touch-icon.png`/`og-image.png` (ver script usado para generarlos,
  basado en Python + Pillow + numpy, dibuja el mismo trazo del logo a mano).

## 8. Cómo probarlo en local

No hay build. Desde la carpeta del proyecto:

```
python -m http.server 8000
```

y abre `http://127.0.0.1:8000/index.html`. El modal de edad/investigación aparece **una
vez** — para volver a verlo (o para limpiar carrito/burbuja de descuento) durante
pruebas: `localStorage.clear()` en la consola del navegador. Para probar la ficha de
producto:
`http://127.0.0.1:8000/producto.html?sku=BPC` (cualquier SKU de `catalog.js`).

Claves de `localStorage` usadas: `pmx_cart_v2` (carrito), `pmx_ack_v1` (aceptación del
modal de edad), `pmx_promo_v1` (estado del banner de bienvenida: ofrecido/aceptado/
descartado).

## 9. Git

- Repo local en `peptidos-mx/`, remoto `origin` → GitHub (`DANIELPARK2510/peptivia`).
- El usuario pide confirmar antes de cada `commit`/`push` — nunca lo hagas sin que lo
  pida explícitamente en esa misma conversación.
- Identidad de git configurada localmente: `Leonardo Park` / `parkleonardo1@gmail.com`
  (la misma que el proyecto BIONETSIM).
- Antes de comitear JS, `node --check js/archivo.js` (Node sí está instalado en esta
  máquina) — barato y detecta errores de sintaxis sin necesitar el navegador.

## 10. Bugs no obvios encontrados probando en navegador (2026-07-14)

Se probó todo en navegador real (no solo lectura de código) después de la auditoría de
preventa, y aparecieron 4 bugs que no eran evidentes leyendo el diff. Documentados aquí
porque el mismo tipo de error puede repetirse si se toca código parecido:

1. **Especificidad CSS silenciosa:** el arreglo de contraste de `.eyebrow` (`color:
   var(--turq-text)`) nunca se aplicaba, porque la regla ya existente `.section__head
   p{color:var(--ink-2)}` tiene más especificidad (una clase + un elemento vs. solo una
   clase) y le ganaba — sin ningún error, sin ningún aviso, el navegador simplemente
   usaba el color viejo. Se detectó comparando el color computado real
   (`getComputedStyle`) contra lo esperado, no leyendo el CSS. **Lección:** cuando cambies
   un color/estilo por accesibilidad, verifica el color *computado* en el navegador, no
   solo que la regla exista en el archivo — puede haber otra regla más específica
   ganando. Arreglado ampliando el selector a `.eyebrow,.section__head .eyebrow{...}`.
2. **URL de imagen absoluta rota en JSON-LD:** al construir la URL absoluta de la imagen
   del producto se usó `base` (que puede incluir `index.html`), dando URLs tipo
   `.../index.html/assets/...` (rotas). Se corrigió derivando la base de
   `location.origin + location.pathname` sin el nombre de archivo (`siteBase` en
   `injectStructuredData()`, `store.js`).
3. **Menú móvil de `legal.html` estaba roto** desde la sesión anterior (adaptación a
   celular): esa página nunca recibió el contenedor `.nav-host` ni el botón `#menu-btn`
   que sí se agregaron a `index.html`, así que en celular el `<nav>` quedaba con
   `transform:translateX(100%)` **sin ninguna forma de abrirlo** — los enlaces de
   navegación eran inalcanzables en móvil en esa página. Se replicó la misma estructura
   de `index.html` (nav-host + menu-btn + nav-overlay) en `legal.html`.
4. **Foco perdido tras cerrar el modal de edad:** se intentó mover el foco a `<main>`
   añadiendo `tabindex="-1"` justo antes de `.focus()` y quitándolo justo después — el
   navegador revierte el foco a `<body>` en cuanto se quita el `tabindex` del elemento
   enfocado. Se corrigió dejando `tabindex="-1"` **fijo** en el `<main id="main">` del
   HTML en vez de alternarlo por JS (también sirve para que el skip-link funcione bien).

Ninguno de estos se habría detectado solo leyendo el código — si vuelves a tocar
contraste, JSON-LD, el menú móvil o el manejo de foco, prueba en navegador de verdad
(`getComputedStyle`, clicks reales, no solo inspección del código).

## 11. Bugs no obvios de esta sesión (2026-07-14) — modo oscuro, descuento y ficha de producto

Al llegar a esta sesión ya existía en el árbol de trabajo (sin comitear) un avance parcial
de exactamente este mismo plan, hecho por un proceso en segundo plano dentro de la misma
sesión — no algo que yo hubiera pedido de forma consciente en la conversación visible.
Antes de seguir se revisó `git diff` y el contenido con cuidado (no se asumió que
funcionara solo porque ya estaba escrito), y sí apareció un bug real:

1. **Banner de bienvenida "escrito pero nunca conectado":** `js/store.js` y
   `js/config.js` ya tenían `cargarPromo()`, `renderPromoBanner()`, `promoAplicable()` y
   el objeto `promoBienvenida` completos — pero `init()` nunca llamaba a `cargarPromo()`
   ni a `renderPromoBanner()`, y no existía el contenedor `#promo-banner` en `index.html`
   ni su CSS. El banner **nunca se habría mostrado** en producción a pesar de que el
   código "parecía" completo. Se detectó leyendo el flujo completo de `init()`, no solo
   las funciones sueltas. **Lección:** cuando encuentres código ya escrito para una
   funcionalidad, verifica que esté *enganchado* (llamado desde `init()`, con su elemento
   HTML y su CSS) antes de asumir que funciona — "existe la función" no es lo mismo que
   "se ejecuta".
2. **Contenido científico sin revisión anti-fabricación en 4 de 8 líneas:** el mismo
   proceso en segundo plano había redactado la ficha `cientifico` de los 46 productos en
   dos pasadas (redacción + revisión anti-publicidad-engañosa), pero la pasada de
   revisión falló a la mitad (límite de sesión) en metabólicos, hormonales, investigación
   y premium — quedaron con el borrador sin auditar. Se completó manualmente esa
   revisión contra las mismas reglas que ya se habían aplicado a las otras 4 líneas
   (quitar % de pureza "certificados" inventados, aclarar que los productos con nombre de
   fármaco de prescripción son material de referencia distinto del medicamento aprobado —
   ver regla 3 en §4). Verificado con `grep` que no quedara ningún "98%"/"verificado por
   HPLC" tipo COA en `catalog.js` antes de darlo por bueno.

Ninguno de los dos se habría detectado sin ejecutar el sitio en navegador (el primero) o
sin releer el contenido campo por campo contra las reglas de cumplimiento (el segundo) —
si en el futuro aparece código o contenido ya generado que "se ve completo", trátalo como
un borrador a verificar, no como trabajo terminado.

## 12. Bugs no obvios de la segunda ronda (2026-07-14) — UX/carrito/secciones nuevas

1. **`#promo-banner` nunca existió en `producto.html`:** cuando se agregó el banner de
   descuento (§11, punto 1) se agregó el contenedor a `index.html` y `legal.html`, pero
   `producto.html` se había creado como archivo aparte y nunca recibió ese `<div>`. El
   código de `store.js` (`renderPromoBanner()`) hace `if (!cont) return;` así que no
   crasheaba — simplemente la barra de descuento **nunca se pintaba** en la ficha de
   producto, sin ningún error en consola. Se detectó probando `producto.html` en
   navegador y comparando contra `index.html`, no leyendo el código de `store.js` (que es
   idéntico para las 3 páginas — el bug estaba en el HTML, no en el JS). **Lección:**
   cuando una funcionalidad se agrega a varias páginas que comparten los mismos scripts,
   verifica el HTML de *cada* página por separado — el JS "silenciosamente no hace nada"
   si el contenedor no existe, no avisa.
2. **Duplicación de texto en este mismo archivo:** al agregar la §11 en la ronda anterior,
   el párrafo de cierre original de la §10 ("Ninguno de estos se habría detectado...")
   quedó desplazado *después* de la §11 en vez de quedarse pegado a la §10 — un desliz de
   edición de texto, no de código, pero vale la pena mencionarlo: al insertar una sección
   nueva entre el final de una lista y el párrafo de cierre de la sección anterior, revisa
   que ese párrafo de cierre no se quede huérfano más abajo.

Ninguno de los dos se habría detectado sin releer el archivo/probar cada página por
separado después de escribir el código — la ficha de producto comparte casi todo el HTML
con `index.html`/`legal.html`, pero "casi todo" no es "todo".

## 13. Bug real: el filtro "Objetivo" nunca colapsaba de verdad (2026-07-14)

Al hacerlo colapsable (§4) se usó el atributo nativo `hidden` en `#objetivos-chips` para
ocultar los chips. **Nunca funcionó**, y no tiraba ningún error: `#objetivos-chips` tiene
`class="filtros objetivos__chips"`, y `.filtros{display:flex}` en `styles.css` tiene la
**misma especificidad** (0-1-0, un selector de clase) que la regla nativa del navegador
`[hidden]{display:none}` (0-1-0, un selector de atributo) — en un empate de especificidad
gana la hoja de estilo del **autor** sobre la del navegador, así que `.filtros` ganaba
siempre y los chips se veían aunque tuvieran `hidden`. Es exactamente el mismo tipo de bug
que el punto 1 de §10 ("Especificidad CSS silenciosa") — ya había pasado antes en este
proyecto y volvió a pasar, esta vez con `[hidden]` en vez de una clase de color.

Se detectó porque el usuario reportó "la sección de objetivo no es colapsable" después de
que yo la diera por probada — al verificar con `getComputedStyle` en vez de solo mirar el
atributo `hidden` en el HTML, quedó claro que el `display` calculado real era `flex`, no
`none`. Se corrigió subiendo la especificidad a propósito: `.objetivos__chips[hidden]{display:none}`
(0-2-0, le gana a `.filtros` sin depender del orden de la cascada).

**Lección (ya van dos veces con el mismo tipo de bug en este proyecto):** cuando un
elemento tiene una clase que fija `display` (`.filtros`, o cualquier clase de layout) y
también necesitas ocultarlo condicionalmente (con `hidden`, o con una clase tipo
`.oculto`), verifica el `display` **calculado** de verdad en el navegador — nunca asumas
que "agregué el atributo/clase que oculta" es lo mismo que "ya no se ve". Si vas a ocultar
un elemento que ya tiene una clase de layout, sube la especificidad de la regla que oculta
a propósito, no confíes en el orden de la cascada.
