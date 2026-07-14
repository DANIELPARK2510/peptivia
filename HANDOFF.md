# HANDOFF — BioSíntesis MX

Documento de traspaso. Léelo antes de tocar el proyecto si retomas esto en otra sesión,
otra computadora, o lo pasas a alguien más.

**Última actualización:** 2026-07-14. Último commit: `371a39a` ("Implementar auditoría de
preventa: legal, checkout, SEO, a11y, rendimiento"), subido a `origin/master`. Ese commit
implementó una auditoría de preventa completa (ver §4 y §10) — todo lo de este documento
ya refleja ese estado, no una lista de pendientes de esa auditoría.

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
- Catálogo completo: 46 productos, 92 concentraciones, 8 líneas de color, filtros
  (línea / objetivo de investigación / cadena de frío), búsqueda con debounce.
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
  `availableForSale`; los productos agotados se marcan "Agotado" y no se pueden agregar.
- Imágenes genéricas por línea (foto real de frasco por categoría, WebP, ~30 KB c/u) con
  una tarjeta de color que se revela con el nombre/concentración del producto al pasar el
  cursor (o al tocar, en móvil).
- Carrito: agregar/quitar/cambiar cantidad, botón de eliminar por artículo. El total
  **no aplica el descuento de mayoreo automáticamente** (ver nota abajo) y se limpia justo
  al entregar la compra a Shopify (no al volver — este sitio no tiene forma confiable de
  detectar un pago exitoso sin backend, ver `js/store.js` función `pagar()`).
- Modal de verificación de edad + investigación con **focus-trap** y foco inicial en el
  primer checkbox — no se puede cerrar salvo con "Confirmo y acepto" o "Salir".
- Menú móvil y carrito con focus-trap, `inert` cuando están cerrados, y devuelven el foco
  al botón que los abrió.
- Modo oscuro (recuerda preferencia, respeta el sistema operativo la primera vez).
- Calculadora de reconstitución — **solo aritmética de concentración** (mg del vial + mL
  de agua → mg/mL y mcg/mL). Ya NO tiene campos de dosis/frecuencia ni la jeringa animada
  (se quitaron: ver §4, eran una señal de uso humano inyectable).
- Centro de certificados (COA) — ya **no genera datos falsos**. Arma una solicitud
  (correo/WhatsApp) con el producto y el lote si lo indicas; el certificado real lo envía
  el dueño por ese canal.
- Rastreo de pedido (abre la paquetería con el número precargado).
- Botón de inicio de sesión (abre `/account/login` de Shopify).
- Datos estructurados JSON-LD (`Product` por catálogo + `Organization` estático) y
  metaetiquetas Open Graph/Twitter Card con imagen de vista previa (`assets/og-image.png`).
- `sitemap.xml` y `robots.txt` en la raíz.
- Adaptado a celular: menú y carrito recortados dentro de un contenedor fijo (sin scroll
  horizontal fantasma), catálogo en 2 columnas, tarjetas compactas.
- Content-Security-Policy básica (vía `<meta>`) y `rel="noopener noreferrer nofollow"` en
  enlaces externos/WhatsApp.

**⚠️ Nota importante sobre el mayoreo:** las tarjetas muestran precios de referencia por
cantidad (3+/5+/10+), pero **Shopify no los aplica solo** — hay que configurar descuentos
automáticos equivalentes en el Admin de Shopify (Descuentos → Automático). Mientras tanto
el carrito cobra precio de lista completo (no el descontado) para no cobrar de más ni de
menos de lo que el cliente ve.

**Sigue sin resolverse (decisión o acción del dueño, no de código):**
- **`js/config.js` sigue con WhatsApp y correo de relleno** (`521000000000` /
  `contacto@tudominio.com`) — hay que poner los reales. Mientras tanto el aviso de
  privacidad (LFPDPPP) no tiene un canal ARCO real, y el enlace de WhatsApp del pie no
  funciona.
- **Domicilio del responsable** en `ciudad` de `config.js` es genérico
  ("Ciudad de México, México") — el aviso de privacidad debería tener un domicilio real.
- **Descuentos de mayoreo** — configurarlos en el Admin de Shopify (ver nota arriba) o
  aceptar que hoy son solo de referencia.
- **Validar con la pasarela de pagos** que acepta la venta de péptidos de investigación
  (Shopify Payments / Stripe / PayPal suelen restringir "research chemicals" / GLP-1) —
  confírmalo por escrito antes de aceptar dinero real. Riesgo de que se congelen fondos.
- **Riesgo regulatorio:** el catálogo vende péptidos con nombres de fármacos de
  prescripción (Semaglutide, Tirzepatide, Retatrutide, etc.) al público. Se renombró la
  taxonomía de objetivos a lenguaje de investigación (ver §4) pero la decisión de fondo
  (vender o no estos productos, a quién) necesita asesoría legal + clasificación COFEPRIS
  producto por producto.
- Cero analítica instalada (nada de GA4/Meta Pixel) — decisión pendiente del dueño.
- Fotos reales **por producto** (hoy es una foto genérica por línea/categoría) — mejora de
  conversión, no bloqueante.
- 7 archivos JS sin empaquetar/minificar (sí tienen `defer`) — mejora de rendimiento menor.

## 3. Mapa de archivos

```
peptidos-mx/
├── index.html               Página principal
├── legal.html                Aviso legal + privacidad (LFPDPPP)
├── robots.txt / sitemap.xml  SEO
├── css/styles.css             Todo el diseño — paleta, modo oscuro, sin build de CSS
├── js/
│   ├── config.js              ⭐ Nombre de marca, WhatsApp, correo, credenciales Shopify
│   ├── catalog.js             ⭐ Los 46 productos + las 8 líneas (nombre/color/icono/fill)
│   ├── vial.js                 Genera el frasco SVG genérico de respaldo (sin foto)
│   ├── store.js                Motor: catálogo, carrito, checkout, filtros, tema, a11y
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
- Faltan (quick wins, horas): analítica (GA4/Meta Pixel), fotografía real por producto
  (hoy es una foto por línea/categoría), empaquetar/minificar los 7 JS.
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
- **Modo oscuro:** variables CSS en `:root`, redefinidas bajo `:root[data-theme="dark"]`.
  Ojo con el patrón `--c` / `--c-ui` / `--c-fill`: `--c` es el color de marca real de cada
  línea (fondos sólidos con texto blanco si tiene buen contraste, o iconos/bordes);
  `--c-ui` es la versión "segura para modo oscuro" (solo difiere para "premium", casi
  negro, que se volvía invisible en modo oscuro); `--c-fill` es la versión "segura para
  texto blanco" descrita arriba. También existe `--turq-text` (turquesa oscurecido para
  texto/foco legible sobre fondo claro; en modo oscuro vuelve al turquesa normal).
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

y abre `http://127.0.0.1:8000/index.html`. Para limpiar el estado (carrito, modal de
edad, tema) durante pruebas: `localStorage.clear()` en la consola del navegador.

Claves de `localStorage` usadas: `pmx_cart_v2` (carrito), `pmx_ack_v1` (aceptación del
modal de edad), `pmx_theme` (modo claro/oscuro).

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
