/* ============================================================================
   CONFIGURACIÓN DE LA TIENDA
   ----------------------------------------------------------------------------
   Aquí conectas tu tienda con Shopify y ajustas los datos del negocio.
   NO necesitas saber programar: solo cambia los valores entre comillas.
   ========================================================================== */

window.CONFIG = {
  /* --- Datos del negocio (aparecen en toda la página) --- */
  marca: "BioSíntesis MX",
  eslogan: "Péptidos de grado investigación · Envíos a todo México",
  whatsapp: "521000000000",              // Sin +, ni espacios. Ej: 5215512345678
  email: "contacto@tudominio.com",
  ciudad: "Ciudad de México, México",

  /* --- Moneda (México) --- */
  moneda: "MXN",
  simboloMoneda: "$",
  localeMoneda: "es-MX",

  /* ==========================================================================
     CONEXIÓN CON SHOPIFY  (para cobrar de verdad)
     --------------------------------------------------------------------------
     1) Crea tu tienda en https://www.shopify.com  (plan y alta la haces tú).
     2) En el Admin de Shopify:  Configuración → Aplicaciones y canales de venta
        → "Desarrollar aplicaciones" → crea una app → pestaña "Storefront API"
        → activa los permisos de lectura de productos y de checkout, e instala.
     3) Copia el "Storefront API access token" y el dominio .myshopify.com.
     4) Pégalos abajo. Mientras estén vacíos, la tienda funciona en MODO DEMO
        (se ve todo, pero el botón de pago queda desactivado).

     ⚠️⚠️⚠️ IMPORTANTE — LEE ESTO ANTES DE PEGAR UN TOKEN ⚠️⚠️⚠️
     Este archivo se publica tal cual en tu sitio web: cualquiera que visite tu
     página puede ver este token en el código fuente. Eso es NORMAL y SEGURO
     para el token correcto:

     ✅ SÍ va aquí: el "Storefront API access token" (pestaña "Storefront API").
        Shopify lo diseñó para ser público — solo puede leer productos y crear
        un carrito de compra, nada más.

     ❌ NUNCA pegues aquí un "Admin API access token" (pestaña "Admin API" o
        cualquier token que empiece distinto). Ese token SÍ es secreto: puede
        leer y modificar pedidos, clientes e inventario. Si lo pegas aquí y
        subes el cambio a GitHub, quedará expuesto para siempre en el
        historial del repositorio — aunque lo borres después.

     Si alguna vez agregas una función que necesite un token de Admin API,
     esa función necesita un servidor por detrás (este sitio no tiene uno);
     jamás la pongas directamente en un archivo que se publique como este.
     ========================================================================== */
  /* El catálogo que se VE en la página siempre es el de js/catalog.js (curado,
     con precios en MXN). Esta conexión con Shopify solo sirve por detrás para
     encontrar el variantId de cada concentración y poder cobrar de verdad.
     Los variantId se emparejan por SKU: cada variante en Shopify debe tener
     el SKU "<sku del producto>-<concentración sin espacios>" en mayúsculas,
     ej. "TR-5MG" para Tirzepatide 5 mg. Usa shopify-import/catalogo-curado.csv
     para crear/actualizar tus productos en Shopify con esos SKU ya listos. */
  shopify: {
    dominio: "peptivia.myshopify.com",            // Ej: "mi-tienda.myshopify.com"
    storefrontToken: "f7df3b72b82a52d7df3cdbbf8d7154ec"    // Storefront API token (ver aviso arriba). Ej: "a1b2c3d4e5f6....."
  },

  /* --- Textos legales/obligatorios (edítalos con tu asesor legal) --- */
  avisoInvestigacion:
    "Todos los productos se comercializan EXCLUSIVAMENTE con fines de investigación " +
    "científica y de laboratorio. NO son medicamentos, NO están aprobados por COFEPRIS " +
    "para uso en humanos o animales, y NO son aptos para consumo humano, diagnóstico ni " +
    "tratamiento. La venta se realiza únicamente a mayores de edad e instituciones de investigación.",

  /* ==========================================================================
     PROMOCIÓN DE BIENVENIDA (10% en la primera compra al registrarse)
     --------------------------------------------------------------------------
     El banner invita a crear una cuenta en la página de registro de Shopify
     (no hay formulario propio: este sitio no maneja contraseñas, ver §7.1 de
     legal.html) y, si el visitante acepta, el sitio envía "codigo" dentro de
     `discountCodes` al crear el carrito de pago (ver pagar() en store.js).

     ⚠️ El código en sí NO se crea desde aquí: tienes que crearlo tú en el
     Admin de Shopify (Descuentos → Crear descuento → Código de descuento),
     con "Limitar a un uso por cliente" activado — así Shopify es quien
     garantiza que de verdad solo aplique una vez por cliente. Este sitio no
     tiene backend propio para verificar "primera compra" por su cuenta; solo
     ofrece aplicar el código automáticamente cuando el visitante acepta el
     banner, y Shopify es quien de verdad hace cumplir el límite de uso. */
  promoBienvenida: {
    activa: true,
    codigo: "BIENVENIDA10",
    porcentaje: 10
  },

  /* ==========================================================================
     ANALÍTICA (Google Analytics 4)
     --------------------------------------------------------------------------
     1) Crea una propiedad en https://analytics.google.com (gratis).
     2) Administrador → Flujos de datos → tu flujo "Web" → copia el
        "ID de medición" (empieza con "G-...").
     3) Pégalo abajo entre comillas. Mientras esté vacío, NO se carga ningún
        script de analítica (el sitio no envía datos a nadie).

     ⚠️ Al activarlo, Google Analytics coloca cookies propias para medir
     visitas. El aviso de privacidad (legal.html §9.6) ya lo declara — si
     cambias de herramienta de analítica, actualiza también ese texto. */
  analytics: {
    ga4MeasurementId: ""   // Ej: "G-ABC1234XYZ"
  },

  /* ==========================================================================
     CHAT EN VIVO (opcional — Tidio, Crisp, Tawk.to, etc.)
     --------------------------------------------------------------------------
     Yo (el asistente) no puedo crear la cuenta por ti en ninguno de estos
     servicios. Pasos:
     1) Crea una cuenta gratuita en el proveedor que prefieras (tidio.com,
        crisp.chat, tawk.to...).
     2) Copia la URL del script de instalación que te dan (algo como
        "//code.tidio.co/abc123.js" o "https://embed.tawk.to/xxx/yyy").
        Pégala abajo en "scriptSrc". Mientras esté vacío, no se carga nada.
     3) ⚠️ IMPRESCINDIBLE: agrega el dominio de ese script a la política de
        seguridad (CSP) — si no, el navegador lo bloquea aunque esté pegado
        aquí. Edita el <meta http-equiv="Content-Security-Policy"> en
        index.html, producto.html, legal.html y 404.html: agrega el dominio
        del proveedor a "script-src" (y a "connect-src"/"frame-src" si su guía
        de instalación lo pide — varía según el proveedor, revisa su doc). */
  chatWidget: {
    proveedor: "",   // Solo informativo, ej: "Tidio"
    scriptSrc: ""    // Ej: "//code.tidio.co/abc123def456.js"
  }
};
