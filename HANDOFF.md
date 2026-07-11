# HANDOFF — BioSíntesis MX

Documento de traspaso. Léelo antes de tocar el proyecto si retomas esto en otra sesión,
otra computadora, o lo pasas a alguien más.

---

## 1. Qué es esto

Tienda web estática (HTML/CSS/JS puro, **sin build, sin framework, sin backend propio**)
para vender péptidos de grado investigación en México. Integra opcionalmente **Shopify
Storefront API** para el checkout real y cuentas de cliente.

- **Repo:** https://github.com/DANIELPARK2510/peptivia *(el repo sigue llamándose
  "peptivia" — ver §6, "Cosas pendientes / raras")*
- **Sitio en vivo:** https://danielpark2510.github.io/peptivia/
- **Carpeta local:** `C:\Users\leona\OneDrive\Documentos\peptidos-mx`
  (⚠️ es un repo git **separado** del proyecto BIONETSIM — no los confundas)
- **Marca actual:** BioSíntesis MX *(antes "Péptidos MX", luego "Peptivia")*

## 2. Estado actual — qué funciona y qué no

**Funciona hoy:**
- Catálogo completo: 46 productos, 92 concentraciones, 8 líneas de color, filtros
  (línea / objetivo / cadena de frío), búsqueda.
- Carrito con precios por mayoreo automáticos (3+/5+/10+).
- Modal de verificación de edad + investigación — dos checkboxes obligatorios, **no se
  puede cerrar** salvo con "Confirmo y acepto" (verificado: ni clic afuera ni Escape lo
  cierran).
- Modo oscuro (recuerda preferencia, respeta el sistema operativo la primera vez).
- Calculadora de reconstitución con jeringa animada (mg / mL / mcg / frecuencia →
  concentración, volumen, duración estimada del vial).
- Centro de certificados (COA) — busca por producto o lote.
- Rastreo de pedido (abre la paquetería con el número precargado).
- Botón de inicio de sesión (abre `/account/login` de Shopify una vez conectado).
- Datos estructurados (JSON-LD schema.org/Product) para buscadores.

**NO funciona todavía (bloqueante real):**
- **El checkout está bloqueado de verdad.** `js/config.js` no tiene `dominio` ni
  `storefrontToken` de Shopify (el usuario dijo que él configura esto — "ahorita lo
  veo"). Además, **ningún producto de `catalog.js` tiene un `variantId`** — hay que
  mapear cada uno de los 46 productos/92 variantes a un producto real de Shopify antes
  de que el botón de pago funcione (`store.js` lo bloquea a propósito si falta uno).
- El generador de COA **produce certificados de mentira** (deterministas: mismo
  producto = mismo folio siempre) — ya trae un aviso de que son ilustrativos, pero no
  son datos reales de laboratorio.
- Cero analítica instalada (nada de GA4/Meta Pixel).
- Todas las imágenes de producto son viales SVG generados — cero fotografía real.

## 3. Mapa de archivos

```
peptidos-mx/
├── index.html          Página principal
├── legal.html           Aviso legal + privacidad (LFPDPPP)
├── css/styles.css        Todo el diseño — paleta, modo oscuro, sin build de CSS
├── js/
│   ├── config.js         ⭐ Nombre de marca, WhatsApp, correo, credenciales Shopify
│   ├── catalog.js        ⭐ Los 46 productos + las 8 líneas (nombre/color/icono)
│   ├── vial.js            Genera las imágenes de vial/caja (SVG paramétrico)
│   ├── store.js           Motor: catálogo, carrito, filtros, tema, JSON-LD
│   ├── tools.js            Calculadora de reconstitución + jeringa animada
│   ├── coa.js              Centro de certificados (genera datos FALSOS/ilustrativos)
│   └── tracking.js         Rastreo de pedido (abre paqueterías)
├── assets/               Logos, favicon, iconos de línea (todo SVG, sin fotos)
├── .gitignore             Higiene general (NO oculta config.js — ver §5)
├── README.md              Documentación para configurar/publicar
└── HANDOFF.md             Este archivo
```

## 4. Decisiones de negocio ya tomadas (no las repitas/deshagas sin querer)

- **Se excluyeron a propósito** los esteroides anabólicos, hormonas inyectables y
  mezclas lipotrópicas del catálogo original del proveedor — solo se dejaron péptidos
  liofilizados de investigación. Decisión de cumplimiento, no un olvido.
- **Los 92 precios se duplicaron (margen x2)** sobre el costo de mayoreo original. Es
  un multiplicador parejo, no una optimización de margen por producto — vale la pena
  revisarlo producto por producto más adelante.
- **No se menciona "Shopify" en ningún texto visible para el cliente** (botones,
  insignias, avisos) — sigue siendo Shopify por debajo, pero el dueño pidió quitar la
  marca de la experiencia visible. Los comentarios de código y el README sí lo
  mencionan (son para el dueño, no para el cliente).
- Se quitó la barra superior fija "SOLO PARA INVESTIGACIÓN" — su mensaje se movió
  **dentro** del modal de verificación de edad en vez de estar siempre visible.
- Se quitó la sección "Sistema visual" y el badge "Modo demostración".
- Se quitaron animaciones ambientales (degradado del hero, burbujas flotantes,
  aparecer al hacer scroll, zoom/brillo de imágenes al pasar el mouse) — pedido
  explícito de "página más estática". Se conservó el hover sutil (levantar tarjetas).

## 5. Credenciales de Shopify — cómo funciona aquí (importante)

`js/config.js` trae un aviso grande explicando esto, pero en resumen:

- El campo `shopify.storefrontToken` es para el **token de Storefront API** —
  Shopify lo diseñó para ser público (solo lee productos y crea carritos). Que quede
  visible en el código fuente del sitio es **normal y seguro**.
- **Nunca** debe ir ahí un token de **Admin API** (ese sí es secreto: puede leer/escribir
  pedidos, clientes e inventario).
- Por eso **`js/config.js` sigue subiéndose a git a propósito** (no está en
  `.gitignore`) — el sitio se publica directo desde el repo vía GitHub Pages, sin paso
  de build; si se ocultara el archivo, el sitio en vivo se rompería.
- El repo es **público** (confirmado con `gh api repos/DANIELPARK2510/peptivia`).
- **Yo (el asistente) no debo pegar tokens/credenciales en archivos directamente** —
  es una regla fija, aunque el usuario los proporcione. Si en una sesión futura te
  pasan un token, pide que lo peguen ellos mismos y solo guía el proceso.

## 6. Cosas pendientes / raras que vale la pena resolver

- **El repo y la URL en vivo siguen diciendo "peptivia"** aunque la marca ya es
  "BioSíntesis MX". Si se quiere consistencia total, hay que renombrar el repositorio
  en GitHub (Settings → repo name) y/o configurar un dominio propio (`CNAME`) — ojo,
  esto cambia la URL pública y rompe la actual salvo que se configure una redirección.
- El hallazgo de la **calculadora con jeringa animada** (riesgo de que una pasarela de
  pago suspenda la cuenta por parecer producto de uso humano) **sigue sin resolverse**
  — es una decisión del dueño (consultar abogado/soporte de Shopify), no se tocó.
- Faltan (quick wins, horas): analítica (GA4/Meta Pixel), `sitemap.xml`/`robots.txt`,
  etiquetas Open Graph/Twitter + imagen de vista previa, corregir el contraste del
  texto "eyebrow" (falla WCAG AA), un "focus trap" en el modal de edad, convertir el
  enlace de WhatsApp de solo-salida a captura de interés.
- Faltan (trabajo mayor, semanas): empaquetar/minificar los 7 JS, cachear los SVG de
  vial generados (hoy se recalculan en cada tecla de búsqueda/filtro), fotografía real
  de producto, decidir qué hacer con el generador de COA falso antes de tráfico real,
  un chequeo mínimo de CI antes de conectar pagos reales.
- Oportunidades de crecimiento, en orden de retorno: captura de interés (WhatsApp/
  correo) → ampliar descripciones de los 8-10 productos más buscados → sección de
  FAQ/confianza → reseñas (esperar a que existan pedidos reales) → sitio bilingüe
  (baja prioridad, el mercado y las paqueterías ya apuntan a México).

Hay un análisis mucho más detallado (con severidad y arreglo sugerido por cada punto)
en un Artifact publicado durante el proyecto — pídele al usuario el link si lo necesitas,
no quedó guardado como archivo en este repo.

## 7. Sistema de diseño (para no romper la consistencia)

- **Paleta:** navy `#143D73`, azul `#2F80ED`, turquesa `#00B8C4`. 8 colores de línea
  definidos en `catalog.js` → `window.LINEAS`.
- **Modo oscuro:** variables CSS en `:root`, redefinidas bajo `:root[data-theme="dark"]`
  y `@media (prefers-color-scheme:dark)`. Ojo con el patrón `--c` / `--c-ui`: `--c` es
  el color de marca real de cada línea (úsalo en fondos sólidos con texto blanco
  encima — siempre es seguro); `--c-ui` es la versión "segura para modo oscuro" (solo
  difiere para la línea "premium", que es casi negro y se volvía invisible como borde/
  ícono en modo oscuro). Úsalo en bordes/íconos que se ven directo contra el fondo de
  la página/tarjeta.
- **Tipografía:** pila de sistema (`Segoe UI`, `system-ui`, etc.) — no hay fuentes
  externas cargadas.
- El logo (`assets/logo.svg` / `logo-dark.svg`) cambia automáticamente según el tema
  (`applyTheme()` en `store.js`) — si cambias el nombre de marca otra vez, hay que
  editar el texto en AMBOS archivos SVG y probablemente ajustar el `viewBox` si el
  nombre es más largo/corto.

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
