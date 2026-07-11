/* ============================================================================
   CONFIGURACIÓN DE LA TIENDA
   ----------------------------------------------------------------------------
   Aquí conectas tu tienda con Shopify y ajustas los datos del negocio.
   NO necesitas saber programar: solo cambia los valores entre comillas.
   ========================================================================== */

window.CONFIG = {
  /* --- Datos del negocio (aparecen en toda la página) --- */
  marca: "Peptivia",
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
     ========================================================================== */
  shopify: {
    dominio: "",            // Ej: "mi-tienda.myshopify.com"
    storefrontToken: "",    // Ej: "a1b2c3d4e5f6....."
    // Opcional: mostrar solo los productos de una colección (deja "" para todos)
    coleccion: ""           // Ej: "peptidos" (el "handle" de la colección)
  },

  /* --- Textos legales/obligatorios (edítalos con tu asesor legal) --- */
  avisoInvestigacion:
    "Todos los productos se comercializan EXCLUSIVAMENTE con fines de investigación " +
    "científica y de laboratorio. NO son medicamentos, NO están aprobados por COFEPRIS " +
    "para uso en humanos o animales, y NO son aptos para consumo humano, diagnóstico ni " +
    "tratamiento. La venta se realiza únicamente a mayores de edad e instituciones de investigación."
};
