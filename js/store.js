/* ============================================================================
   MOTOR DE LA TIENDA  ·  BioSíntesis MX
   (líneas + concentraciones + objetivo + cadena de frío + mayoreo + promo)
   ========================================================================== */
(function () {
  "use strict";

  var CFG = window.CONFIG || {};
  var SHOP = CFG.shopify || {};
  var LINEAS = window.LINEAS || {};
  var OBJETIVOS = window.OBJETIVOS || {};
  var PROMO = CFG.promoBienvenida || {};
  // Insignia opcional por producto (campo "badge" en catalog.js: "mas-vendido" | "nuevo").
  // No se asigna por defecto a ningún producto — solo el dueño de la tienda conoce
  // los datos reales de ventas/novedad, así que aquí nunca se inventa cuál lo es.
  var BADGES = { "mas-vendido": "Más vendido", "nuevo": "Nuevo" };
  function badgeHTML(p) { return (p.badge && BADGES[p.badge]) ? '<span class="card__badge card__badge--'+esc(p.badge)+'">'+esc(BADGES[p.badge])+'</span>' : ""; }
  var STORAGE_CART = "pmx_cart_v2";
  var STORAGE_ACK = "pmx_ack_v1";
  var STORAGE_PROMO = "pmx_promo_v1";
  var STORAGE_FAV = "pmx_fav_v1";

  var state = {
    products: [],
    cart: [],
    shopifyStatus: "off",   // off | loading | on | error
    linea: "todas",
    objetivo: "todos",
    objetivosAbierto: false,
    busqueda: "",
    orden: "relevancia", // relevancia | precio-asc | precio-desc | alfabetico
    favoritos: [],   // SKUs marcados como favoritos (persistido en localStorage)
    soloFavoritos: false,
    comparar: [],    // SKUs elegidos para comparar (no se persiste: solo dura la sesión)
    selected: {},    // sku -> índice de variante elegida
    promo: "oculto", // oculto | ofrecido | aceptado
    bacPromptDismissed: false  // "ya tengo agua bacteriostática" — no se vuelve a preguntar esta sesión
  };

  function $(s, c) { return (c || document).querySelector(s); }
  function $all(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }
  function debounce(fn, wait) {
    var t;
    return function () {
      var args = arguments, ctx = this;
      clearTimeout(t);
      t = setTimeout(function () { fn.apply(ctx, args); }, wait);
    };
  }

  function money(n) {
    try { return new Intl.NumberFormat(CFG.localeMoneda || "es-MX", { style:"currency", currency:CFG.moneda||"MXN", maximumFractionDigits:0 }).format(n); }
    catch (e) { return (CFG.simboloMoneda||"$") + Number(n).toLocaleString("es-MX"); }
  }
  function esc(s) { return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;"); }
  function lineaInfo(k) { return LINEAS[k] || { nombre:"General", en:"", color:"#00B8C4" }; }
  function lineaStyle(key, li) { return "--c:" + esc(li.color) + ";--c-ui:" + esc(li.color) + (li.fill ? ";--c-fill:" + esc(li.fill) : ""); }
  // Color seguro para texto/fondo con blanco encima (ver comentario de "fill" en catalog.js).
  function lineaFillColor(li) { return li.fill || li.color; }
  function lineIcon(li) { return '<svg class="ico" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (li.icon || "") + '</svg>'; }
  function safeUid(s) { return String(s).replace(/[^a-zA-Z0-9]/g, ""); }
  function coldSVG() { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 2v20M4.2 7l15.6 10M19.8 7L4.2 17M2 12h20M6 4.5l3 3M18 4.5l-3 3M6 19.5l3-3M18 19.5l-3-3"/></svg>'; }

  function svgURI(svg) { return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg); }

  // Vial genérico por línea (mismo para todos los productos de una categoría).
  // Se cachea: solo hay 8 líneas, así se evita recalcular el SVG en cada
  // búsqueda/filtro. El nombre y la concentración se muestran en .card__reveal.
  var _vialCache = {};
  function imgProductoGenerico(p) {
    if (p.imagen) return esc(p.imagen);              // imagen específica del producto
    var li = lineaInfo(p.linea);
    if (li.img) return esc(li.img);                  // foto genérica de la línea
    var key = p.linea || "_";                        // si no hay foto: frasco SVG generado
    if (_vialCache[key]) return _vialCache[key];
    var svg = svgURI(window.renderVialGenerico({ color: li.color, catName: li.nombre, en: li.en, uid: safeUid(key) }));
    return (_vialCache[key] = svg);
  }
  // Logo (marca + texto) en blanco para la tarjeta de color que se revela.
  function logoMarkHTML() {
    return '<svg viewBox="0 0 150 26" fill="none" aria-hidden="true">' +
        '<g fill="none" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round">' +
          '<path d="M6 20 C12 7 16 7 22 20"/><path d="M6 8 C12 21 16 21 22 8"/>' +
          '<line x1="9" y1="11" x2="19" y2="11"/><line x1="8" y1="14" x2="20" y2="14"/><line x1="10" y1="17" x2="18" y2="17"/>' +
        '</g>' +
        '<text x="32" y="18" fill="#FFFFFF" font-family="Segoe UI, Arial, sans-serif" font-size="14" font-weight="700" letter-spacing="0.3">BioSíntesis MX</text>' +
      '</svg>';
  }

  /* ---------- Shopify (opcional) ----------
     El catálogo mostrado SIEMPRE es window.CATALOGO (el curado, con líneas,
     colores, descripciones y precios en MXN); se pinta de inmediato, sin
     esperar respuesta de Shopify. Shopify solo se usa por detrás para: (1)
     resolver el variantId y la disponibilidad de cada concentración, vía su
     SKU "<sku>-<MGSLUG>" (ver shopify-import/catalogo-curado.csv), y (2)
     crear el checkout real (API de Cart). Nunca reemplaza el catálogo que se
     ve en pantalla. Se usa fetch() directo a la Storefront API en vez del
     SDK "js-buy-sdk": ese SDK solo sabe hablar la API de Checkout clásica,
     que Shopify ya quitó de las tiendas nuevas (solo queda la API de Cart). */
  var SHOPIFY_API_VERSION = "2025-10";
  function shopifyGQL(query, variables) {
    return fetch("https://" + SHOP.dominio + "/api/" + SHOPIFY_API_VERSION + "/graphql.json", {
      method: "POST",
      headers: { "Content-Type":"application/json", "X-Shopify-Storefront-Access-Token": SHOP.storefrontToken },
      body: JSON.stringify({ query: query, variables: variables || {} })
    }).then(function (r) { return r.json(); }).then(function (json) {
      if (json && json.errors) throw new Error(JSON.stringify(json.errors));
      return json.data;
    });
  }
  function mgSlug(mg) { return String(mg == null ? "" : mg).toUpperCase().replace(/[^A-Z0-9]/g, ""); }
  function obtenerSkuVariantMap() {
    var query = "query($cursor:String){ products(first:50, after:$cursor){ pageInfo{ hasNextPage endCursor } edges{ node{ variants(first:50){ edges{ node{ id sku availableForSale } } } } } } }";
    var bySku = {};
    function pagina(cursor) {
      return shopifyGQL(query, { cursor: cursor || null }).then(function (data) {
        var d = data && data.products;
        if (!d) return;
        (d.edges || []).forEach(function (pe) {
          (pe.node.variants.edges || []).forEach(function (ve) {
            if (ve.node.sku) bySku[ve.node.sku] = { id: ve.node.id, availableForSale: ve.node.availableForSale };
          });
        });
        if (d.pageInfo && d.pageInfo.hasNextPage) return pagina(d.pageInfo.endCursor);
      });
    }
    return pagina(null).then(function () { return bySku; });
  }
  function vincularVariantIds() {
    return obtenerSkuVariantMap().then(function (bySku) {
      (window.CATALOGO || []).forEach(function (p) {
        (p.variantes || []).forEach(function (v) {
          var info = bySku[p.sku + "-" + mgSlug(v.mg)];
          v.variantId = info ? info.id : null;
          v.disponible = info ? (info.availableForSale !== false) : null; // null = no vinculado
        });
      });
    });
  }
  // Conecta con Shopify en segundo plano (el catálogo ya se pintó antes de
  // llamar esto). Reintentable: se puede volver a llamar si falló.
  function conectarShopify() {
    if (!(SHOP.dominio && SHOP.storefrontToken)) { state.shopifyStatus = "off"; renderCarrito(); return Promise.resolve(); }
    state.shopifyStatus = "loading"; renderCarrito();
    return vincularVariantIds().then(function () {
      state.shopifyStatus = "on";
    }).catch(function (e) {
      console.warn("Shopify off:", e);
      state.shopifyStatus = "error";
    }).then(function () { renderCarrito(); renderProductos(); });
  }

  /* ---------- Carrito ---------- */
  function cargarCarrito(){ try{ state.cart = JSON.parse(localStorage.getItem(STORAGE_CART))||[]; }catch(e){ state.cart=[]; } }
  function guardarCarrito(){ try{ localStorage.setItem(STORAGE_CART, JSON.stringify(state.cart)); }catch(e){} }

  /* ---------- Favoritos (wishlist, solo localStorage — sin cuenta) ---------- */
  function cargarFavoritos(){ try{ state.favoritos = JSON.parse(localStorage.getItem(STORAGE_FAV))||[]; }catch(e){ state.favoritos=[]; } }
  function guardarFavoritos(){ try{ localStorage.setItem(STORAGE_FAV, JSON.stringify(state.favoritos)); }catch(e){} }
  function esFavorito(sku){ return state.favoritos.indexOf(String(sku)) >= 0; }
  function toggleFavorito(sku){
    sku = String(sku);
    var i = state.favoritos.indexOf(sku);
    if (i >= 0) state.favoritos.splice(i, 1); else state.favoritos.push(sku);
    guardarFavoritos();
    return esFavorito(sku);
  }
  function heartSVG(filled) {
    return filled
      ? '<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M12 21s-7.5-4.6-10-9.3C.4 8.2 2 4.5 5.6 4.5c2 0 3.4 1 4.4 2.4C11 5.5 12.4 4.5 14.4 4.5c3.6 0 5.2 3.7 3.6 7.2C19.5 16.4 12 21 12 21z"/></svg>'
      : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7.5-4.6-10-9.3C.4 8.2 2 4.5 5.6 4.5c2 0 3.4 1 4.4 2.4C11 5.5 12.4 4.5 14.4 4.5c3.6 0 5.2 3.7 3.6 7.2C19.5 16.4 12 21 12 21z"/></svg>';
  }

  /* ---------- Comparador de productos (2-3 lado a lado, sin persistir) ---------- */
  var MAX_COMPARAR = 3;
  function enComparar(sku) { return state.comparar.indexOf(String(sku)) >= 0; }
  function toggleComparar(sku) {
    sku = String(sku);
    var i = state.comparar.indexOf(sku);
    if (i >= 0) { state.comparar.splice(i, 1); }
    else {
      if (state.comparar.length >= MAX_COMPARAR) { flash("Puedes comparar hasta " + MAX_COMPARAR + " productos a la vez", true); return enComparar(sku); }
      state.comparar.push(sku);
    }
    renderCompareTray();
    return enComparar(sku);
  }
  function renderCompareTray() {
    var cont = $("#compare-tray"); if (!cont) return;
    if (!state.comparar.length) { cont.hidden = true; cont.innerHTML = ""; return; }
    cont.hidden = false;
    var n = state.comparar.length;
    cont.innerHTML =
      '<span class="compare-tray__text">Comparando ' + n + ' ' + (n === 1 ? "producto" : "productos") + '</span>' +
      '<button type="button" class="btn btn--sm" id="compare-ver"' + (n < 2 ? " disabled" : "") + '>Ver comparación</button>' +
      '<button type="button" class="btn btn--sm btn--ghost" id="compare-vaciar">Vaciar</button>';
    var vb = $("#compare-ver"); if (vb) vb.addEventListener("click", abrirComparador);
    var xb = $("#compare-vaciar"); if (xb) xb.addEventListener("click", function () {
      state.comparar = []; renderCompareTray();
      $all("[data-compare]").forEach(function (c) { c.checked = false; });
    });
  }
  function escComparador(e) { if (e.key === "Escape") cerrarComparador(); }
  function cerrarComparador() {
    var m = $("#compare-modal"); if (m) m.remove();
    document.body.classList.remove("no-scroll");
    document.removeEventListener("keydown", escComparador);
  }
  function abrirComparador() {
    var productos = state.comparar.map(function (sku) {
      return state.products.filter(function (p) { return String(p.sku) === sku; })[0];
    }).filter(Boolean);
    if (productos.length < 2) return;
    var old = $("#compare-modal"); if (old) old.remove();
    var filas = [
      { label: "Línea", get: function (p) { return esc(lineaInfo(p.linea).nombre); } },
      { label: "Precio desde", get: function (p) { return esc(money(precioDesde(p))); } },
      { label: "Área de investigación", get: function (p) { return esc((p.cientifico && p.cientifico.area) || "—"); } },
      { label: "Mecanismo de acción", get: function (p) { return esc((p.cientifico && p.cientifico.mecanismo) || "—"); } },
      { label: "Especificaciones técnicas", get: function (p) {
          var lista = (p.cientifico && p.cientifico.especificaciones) || [];
          return lista.length ? "<ul>" + lista.map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + "</ul>" : "—";
        } }
    ];
    var head = "<th></th>" + productos.map(function (p) { return "<th>" + esc(p.nombre) + "</th>"; }).join("");
    var body = filas.map(function (f) {
      return '<tr><th scope="row">' + esc(f.label) + "</th>" + productos.map(function (p) { return "<td>" + f.get(p) + "</td>"; }).join("") + "</tr>";
    }).join("");
    var modal = document.createElement("div");
    modal.className = "modal compare-modal";
    modal.id = "compare-modal";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.setAttribute("aria-labelledby", "compare-title");
    modal.innerHTML =
      '<div class="modal__card compare-modal__card">' +
        '<button type="button" class="compare-modal__close" id="compare-cerrar" aria-label="Cerrar comparación">&times;</button>' +
        '<h2 id="compare-title">Comparar productos</h2>' +
        '<div class="compare-table-wrap"><table class="compare-table"><thead><tr>' + head + "</tr></thead><tbody>" + body + "</tbody></table></div>" +
      "</div>";
    document.body.appendChild(modal);
    document.body.classList.add("no-scroll");
    modal.addEventListener("click", function (e) { if (e.target === modal) cerrarComparador(); });
    var cb = $("#compare-cerrar", modal); if (cb) cb.addEventListener("click", cerrarComparador);
    document.addEventListener("keydown", escComparador);
  }
  function agregar(sku) {
    var p = state.products.filter(function (x){ return String(x.sku)===String(sku); })[0];
    if (!p) return;
    var vi = state.selected[sku] || 0;
    var v = p.variantes[vi]; if (!v) return;
    var li = lineaInfo(p.linea);
    var key = sku + "|" + vi;
    var it = state.cart.filter(function (x){ return x.key===key; })[0];
    if (it) it.qty += 1;
    else state.cart.push({ key:key, sku:sku, nombre:p.nombre, initials:p.initials, mg:v.mg,
                           precio:v.precio, color:lineaFillColor(li), frio:!!p.frio, variantId:v.variantId||null, qty:1 });
    guardarCarrito(); renderCarrito(); abrirCarrito(); flash(p.nombre + " " + v.mg + " agregado");
    trackEvent("add_to_cart", { currency: CFG.moneda || "MXN", value: v.precio,
      items: [{ item_id: p.sku, item_name: p.nombre, item_variant: v.mg, price: v.precio, quantity: 1 }] });
  }
  function agregarPorIndice(sku, i) {
    if (i == null || i < 0) return;
    state.selected[sku] = i;
    agregar(sku);
  }

  /* ---------- Recomendación: agua bacteriostática (reconstitución) ----------
     Se muestra dentro del carrito cuando hay al menos un péptido (algo
     distinto de BAC) y el agua bacteriostática todavía no está en el
     carrito. "Ya tengo agua bacteriostática" la oculta por el resto de la
     sesión (no se vuelve a preguntar hasta recargar la página). */
  function bacEnCarrito() { return state.cart.some(function (x){ return String(x.sku) === "BAC"; }); }
  function mostrarPromptBac() {
    return !state.bacPromptDismissed && !bacEnCarrito() &&
      state.cart.some(function (x){ return String(x.sku) !== "BAC"; });
  }
  function renderBacPrompt() {
    var cont = $("#cart-bac-prompt"); if (!cont) return;
    if (!mostrarPromptBac()) { cont.innerHTML = ""; cont.hidden = true; return; }
    cont.hidden = false;
    cont.innerHTML =
      '<p class="bac-prompt__text">💧 ¿Necesitas agua bacteriostática para la reconstitución?</p>' +
      '<div class="bac-prompt__actions">' +
        '<button type="button" class="btn btn--sm" id="bac-si">Agregar agua bacteriostática</button>' +
        '<button type="button" class="btn btn--sm btn--ghost" id="bac-no">Ya tengo agua bacteriostática</button>' +
      '</div>';
    var si = $("#bac-si"); if (si) si.addEventListener("click", function(){ agregarPorIndice("BAC", 0); });
    var no = $("#bac-no"); if (no) no.addEventListener("click", function(){ state.bacPromptDismissed = true; renderBacPrompt(); });
  }

  function eliminarDelCarrito(key) {
    state.cart = state.cart.filter(function (x){ return x.key!==key; });
    guardarCarrito(); renderCarrito();
  }
  function cambiarQty(key, d) {
    var it = state.cart.filter(function (x){ return x.key===key; })[0]; if (!it) return;
    it.qty += d; if (it.qty<=0) state.cart = state.cart.filter(function (x){ return x.key!==key; });
    guardarCarrito(); renderCarrito();
  }
  // Total SIN aplicar descuento de mayoreo: es lo único que Shopify garantiza
  // cobrar salvo que hayas configurado descuentos automáticos equivalentes.
  function totalCarrito(){ return state.cart.reduce(function(a,x){ return a+x.precio*x.qty; },0); }
  function conteoCarrito(){ return state.cart.reduce(function(a,x){ return a+x.qty; },0); }

  // Promo de bienvenida (ver PROMO en config.js): si el visitante la aceptó,
  // el código se manda dentro de discountCodes al crear el carrito de pago.
  // Shopify es quien de verdad hace cumplir "un uso por cliente" (hay que
  // configurarlo así en el Admin) — este sitio no puede verificarlo por su
  // cuenta al no tener backend propio.
  function promoAplicable() { return !!(PROMO.activa && PROMO.codigo) && state.promo === "aceptado"; }

  function pagar() {
    if (!state.cart.length) return;
    if (state.shopifyStatus === "off") { flash("Configura tu método de pago en js/config.js", true); return; }
    if (state.shopifyStatus === "loading") { flash("Conectando con el método de pago… intenta de nuevo en un momento", true); return; }
    if (state.shopifyStatus === "error") { flash("No se pudo conectar el pago. Intenta de nuevo.", true); return; }
    if (state.cart.some(function(x){ return !x.variantId; })) { flash("Hay productos sin vincular a tu catálogo de pago", true); return; }
    trackEvent("begin_checkout", { currency: CFG.moneda || "MXN", value: totalCarrito(),
      items: state.cart.map(function (x) { return { item_id: x.sku, item_name: x.nombre, item_variant: x.mg, price: x.precio, quantity: x.qty }; }) });
    var b = $("#btn-pagar"); if (b){ b.disabled=true; b.textContent="Redirigiendo…"; }
    var lines = state.cart.map(function(x){ return { merchandiseId:x.variantId, quantity:x.qty }; });
    var conPromo = promoAplicable();
    var query = conPromo
      ? "mutation($lines:[CartLineInput!]!,$codes:[String!]){ cartCreate(input:{lines:$lines, buyerIdentity:{countryCode:MX}, discountCodes:$codes}){ cart{ checkoutUrl } userErrors{ message } } }"
      : "mutation($lines:[CartLineInput!]!){ cartCreate(input:{lines:$lines, buyerIdentity:{countryCode:MX}}){ cart{ checkoutUrl } userErrors{ message } } }";
    var variables = conPromo ? { lines: lines, codes: [PROMO.codigo] } : { lines: lines };
    shopifyGQL(query, variables).then(function (data) {
      var res = data && data.cartCreate;
      if (res && res.userErrors && res.userErrors.length) throw new Error(JSON.stringify(res.userErrors));
      var url = res && res.cart && res.cart.checkoutUrl;
      if (!url) throw new Error("Shopify no devolvió checkoutUrl");
      // Se limpia el carrito local justo al entregar la compra a Shopify (no
      // al volver): así, si el cliente vuelve o cierra la pestaña a medias,
      // no se queda un carrito local desfasado que pueda reenviarse/duplicarse.
      state.cart = []; guardarCarrito(); renderCarrito();
      window.location.href = url;
    }).catch(function (e) { console.error(e); flash("No se pudo iniciar el pago.", true); if(b){ b.disabled=false; b.textContent="Pagar ahora"; } });
  }

  /* ---------- Cuenta de cliente ---------- */
  function iniciarSesion() {
    if (SHOP.dominio) {
      window.open("https://" + SHOP.dominio + "/account/login", "_blank", "noopener,noreferrer");
    } else {
      flash("Conecta tu método de pago en js/config.js para habilitar cuentas", true);
    }
  }

  /* ---------- Promoción de bienvenida (10% en la primera compra) ----------
     Pedido explícito (revertido en esta sesión): burbuja flotante que se
     puede cerrar — ya no es una barra fija sin botón de cerrar. Al cerrarla
     no se vuelve a mostrar (se recuerda en localStorage). Estados:
     "ofrecido" (invita a registrarse), "aceptado" (ya se registró) o
     "descartado" (la cerró). */
  function cargarPromo() {
    var v = null; try { v = localStorage.getItem(STORAGE_PROMO); } catch (e) {}
    state.promo = (v === "aceptado" || v === "descartado") ? v : "ofrecido";
  }
  function guardarPromo() { try { localStorage.setItem(STORAGE_PROMO, state.promo); } catch (e) {} }
  function renderPromoBanner() {
    var cont = $("#promo-banner"); if (!cont) return;
    if (!(PROMO.activa && PROMO.codigo) || state.promo === "descartado") { cont.innerHTML = ""; cont.hidden = true; return; }
    cont.hidden = false;
    if (state.promo === "aceptado") {
      cont.innerHTML =
        '<div class="promo-bubble">' +
          '<button type="button" class="promo-bubble__close" id="promo-cerrar" aria-label="Cerrar aviso de promoción">&times;</button>' +
          '<p class="promo-bubble__text">🎉 <strong>Descuento activo</strong> — código <strong>' + esc(PROMO.codigo) + '</strong> al pagar.</p>' +
        '</div>';
    } else {
      cont.innerHTML =
        '<div class="promo-bubble">' +
          '<button type="button" class="promo-bubble__close" id="promo-cerrar" aria-label="Cerrar aviso de promoción">&times;</button>' +
          '<p class="promo-bubble__text">🎁 <strong>' + esc(PROMO.porcentaje || 10) + '% de descuento</strong> en tu primera compra — código <strong>' + esc(PROMO.codigo) + '</strong> al pagar.</p>' +
          '<button type="button" class="btn btn--sm" id="promo-registrarse">Crear cuenta y aplicar</button>' +
        '</div>';
    }
    var rb = $("#promo-registrarse"); if (rb) rb.addEventListener("click", aceptarPromo);
    var cb = $("#promo-cerrar"); if (cb) cb.addEventListener("click", descartarPromo);
  }
  function aceptarPromo() {
    state.promo = "aceptado"; guardarPromo(); renderPromoBanner(); renderCarrito();
    if (SHOP.dominio) window.open("https://" + SHOP.dominio + "/account/register", "_blank", "noopener,noreferrer");
    flash("Al completar tu registro, el código " + (PROMO.codigo || "") + " se aplica solo al pagar");
  }
  function descartarPromo() { state.promo = "descartado"; guardarPromo(); renderPromoBanner(); }

  /* ---------- Filtros por línea ---------- */
  function lineasPresentes() {
    var s = {}; state.products.forEach(function(p){ if(p.linea) s[p.linea]=true; }); return Object.keys(s);
  }
  function renderFiltros() {
    var cont = $("#filtros"); if (!cont) return;
    var html = ['<button type="button" class="chip'+(state.linea==="todas"?" chip--on":"")+'" aria-pressed="'+(state.linea==="todas"?"true":"false")+'" data-l="todas">Todas</button>'];
    lineasPresentes().forEach(function (k) {
      var li = lineaInfo(k);
      var on = state.linea===k;
      html.push('<button type="button" class="chip'+(on?" chip--on":"")+'" aria-pressed="'+(on?"true":"false")+'" data-l="'+esc(k)+'" style="'+lineaStyle(k, li)+'">'+lineIcon(li)+esc(li.nombre)+'</button>');
    });
    cont.innerHTML = html.join("");
    $all(".chip", cont).forEach(function (b) { b.addEventListener("click", function(){ state.linea=b.getAttribute("data-l"); renderFiltros(); renderProductos(); }); });
  }

  /* ---------- Filtro por objetivo (colapsable) ---------- */
  function objetivosPresentes() {
    var s = {}; state.products.forEach(function(p){ (p.obj||[]).forEach(function(o){ s[o]=true; }); }); return Object.keys(s);
  }
  function chevronSVG() { return '<svg class="objetivos__chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>'; }
  function renderObjetivos() {
    var cont = $("#objetivos"); if (!cont) return;
    var presentes = objetivosPresentes();
    if (!presentes.length) { cont.innerHTML = ""; cont.style.display = "none"; return; }
    cont.style.display = "";
    var abierto = !!state.objetivosAbierto;
    var etiquetaActiva = state.objetivo !== "todos" ? " — " + esc(OBJETIVOS[state.objetivo] || state.objetivo) : "";
    var chips = ['<button type="button" class="chip'+(state.objetivo==="todos"?" chip--on":"")+'" aria-pressed="'+(state.objetivo==="todos"?"true":"false")+'" data-o="todos">Todos</button>'];
    presentes.forEach(function (k) {
      var on = state.objetivo===k;
      chips.push('<button type="button" class="chip'+(on?" chip--on":"")+'" aria-pressed="'+(on?"true":"false")+'" data-o="'+esc(k)+'">'+esc(OBJETIVOS[k]||k)+'</button>');
    });
    cont.innerHTML =
      '<button type="button" class="objetivos__toggle" id="objetivos-toggle" aria-expanded="'+(abierto?"true":"false")+'" aria-controls="objetivos-chips">' +
        '<span class="tools__label">Filtrar por objetivo'+etiquetaActiva+'</span>' + chevronSVG() +
      '</button>' +
      '<div class="filtros objetivos__chips" id="objetivos-chips"'+(abierto?"":" hidden")+'>' + chips.join("") + '</div>';
    var toggle = $("#objetivos-toggle", cont);
    if (toggle) toggle.addEventListener("click", function(){ state.objetivosAbierto = !abierto; renderObjetivos(); });
    $all(".chip", cont).forEach(function (b) { b.addEventListener("click", function(){ state.objetivo=b.getAttribute("data-o"); renderObjetivos(); renderProductos(); }); });
  }

  /* ---------- Grid ---------- */
  // Precio "desde": el más bajo entre sus concentraciones — estable aunque el
  // cliente cambie la concentración seleccionada en la tarjeta.
  function precioDesde(p) {
    var precios = (p.variantes || []).map(function (v) { return v.precio; }).filter(function (n) { return typeof n === "number"; });
    return precios.length ? Math.min.apply(null, precios) : 0;
  }
  function ordenarLista(lista) {
    var copia = lista.slice();
    if (state.orden === "precio-asc") copia.sort(function (a, b) { return precioDesde(a) - precioDesde(b); });
    else if (state.orden === "precio-desc") copia.sort(function (a, b) { return precioDesde(b) - precioDesde(a); });
    else if (state.orden === "alfabetico") copia.sort(function (a, b) { return a.nombre.localeCompare(b.nombre, "es"); });
    return copia;
  }
  function renderProductos() {
    var grid = $("#grid"); if (!grid) return;
    var q = state.busqueda.trim().toLowerCase();
    var lista = state.products.filter(function (p) {
      var okL = state.linea==="todas" || p.linea===state.linea;
      var okQ = !q || (p.nombre+" "+(p.descripcion||"")).toLowerCase().indexOf(q)>=0;
      var okO = state.objetivo==="todos" || (p.obj||[]).indexOf(state.objetivo)>=0;
      var okF = !state.soloFavoritos || esFavorito(p.sku);
      return okL && okQ && okO && okF;
    });
    lista = ordenarLista(lista);
    if (!lista.length) {
      var msgVacio = state.soloFavoritos ? "Todavía no tienes favoritos." : "No hay productos que coincidan con tu búsqueda.";
      grid.innerHTML = '<p class="vacio">'+msgVacio+' <button type="button" class="btn btn--sm btn--ghost" id="limpiar-filtros">Quitar filtros</button></p>';
      var lb=$("#limpiar-filtros"); if(lb) lb.addEventListener("click", function(){ state.linea="todas"; state.objetivo="todos"; state.busqueda=""; state.soloFavoritos=false; var bi=$("#buscar"); if(bi) bi.value=""; var fb=$("#filtro-favoritos"); if(fb) fb.setAttribute("aria-pressed","false"); renderFiltros(); renderObjetivos(); renderProductos(); });
      return;
    }

    grid.innerHTML = lista.map(function (p) {
      var li = lineaInfo(p.linea);
      if (state.selected[p.sku]==null) state.selected[p.sku]=0;
      var vi = state.selected[p.sku];
      var v = p.variantes[vi] || {};
      var conc = p.variantes.length>1
        ? '<div class="conc"><select class="conc__select" data-conc="'+esc(p.sku)+'" aria-label="Elegir concentración de '+esc(p.nombre)+'">' +
            p.variantes.map(function (vv, i) {
              return '<option value="'+i+'"'+(i===vi?' selected':'')+'>'+esc(vv.mg||"—")+'</option>';
            }).join("") +
          '</select></div>'
        : (v.mg ? '<div class="conc"><span class="conc__single">'+esc(v.mg)+'</span></div>' : '');
      var src = imgProductoGenerico(p);
      var coldBadge = p.frio ? '<span class="card__cold">'+coldSVG()+'Cadena de frío</span>' : '';
      var agotado = state.shopifyStatus === "on" && v.disponible === false;
      var href = "producto.html?sku="+encodeURIComponent(p.sku);
      return '' +
      '<article class="card'+(agotado?' card--agotado':'')+'" data-sku="'+esc(p.sku)+'" style="'+lineaStyle(p.linea, li)+'">' +
        '<span class="card__line">'+lineIcon(li)+esc(li.nombre)+'</span>' +
        (agotado ? '<span class="card__soldout">Agotado</span>' : '') +
        '<div class="card__img">' +
          '<button type="button" class="fav-btn card__fav" data-fav="'+esc(p.sku)+'" aria-pressed="'+(esFavorito(p.sku)?"true":"false")+'" aria-label="'+(esFavorito(p.sku)?"Quitar "+esc(p.nombre)+" de favoritos":"Agregar "+esc(p.nombre)+" a favoritos")+'">'+heartSVG(esFavorito(p.sku))+'</button>' +
          '<div class="card__reveal" aria-hidden="true">' +
            '<div class="card__reveal-logo">'+logoMarkHTML()+'</div>' +
            '<div class="card__reveal-info">' +
              '<span class="card__reveal-name">'+esc(p.nombre)+'</span>' +
              '<span class="card__reveal-conc" id="reveal-'+esc(p.sku)+'">'+esc(v.mg||"")+'</span>' +
            '</div>' +
          '</div>' +
          '<img loading="lazy" decoding="async" id="img-'+esc(p.sku)+'" src="'+src+'" alt="'+esc(li.nombre)+' — '+esc(p.nombre)+'">' +
        '</div>' +
        '<div class="card__body">' +
          badgeHTML(p) +
          '<h3 class="card__title"><a class="card__title-link" href="'+href+'">'+esc(p.nombre)+'</a></h3>' +
          coldBadge +
          '<p class="card__desc">'+esc(p.descripcion||"")+'</p>' +
          conc +
          '<label class="compare-check"><input type="checkbox" data-compare="'+esc(p.sku)+'"'+(enComparar(p.sku)?' checked':'')+'> Comparar</label>' +
          '<div class="card__foot">' +
            '<span class="card__price" id="price-'+esc(p.sku)+'">'+money(v.precio)+' <small>MXN</small></span>' +
            '<button type="button" class="btn btn--sm" id="add-'+esc(p.sku)+'" data-add="'+esc(p.sku)+'"'+(agotado?' disabled':'')+'>'+(agotado?'Agotado':'Agregar')+'</button>' +
          '</div>' +
          '<form class="notify" data-notify="'+esc(p.sku)+'"'+(agotado?'':' hidden')+'>' +
            '<input type="text" class="notify__input" placeholder="Tu correo o WhatsApp" aria-label="Tu correo o WhatsApp para avisarte cuando '+esc(p.nombre)+' esté disponible">' +
            '<button type="submit" class="btn btn--sm btn--ghost">Avisarme</button>' +
          '</form>' +
        '</div>' +
      '</article>';
    }).join("");

    $all("[data-add]", grid).forEach(function (b){ b.addEventListener("click", function(){ agregar(b.getAttribute("data-add")); }); });
    $all("[data-conc]", grid).forEach(function (s){ s.addEventListener("change", function(){ elegirConc(s.getAttribute("data-conc"), parseInt(s.value,10)); }); });
    $all("[data-notify]", grid).forEach(function (f){
      f.addEventListener("submit", function (e){
        e.preventDefault();
        var sku = f.getAttribute("data-notify");
        var p = state.products.filter(function (x){ return String(x.sku)===String(sku); })[0]; if (!p) return;
        var v = p.variantes[state.selected[sku]||0] || {};
        var input = $(".notify__input", f);
        if (avisarDisponibilidad(p.nombre, v.mg, input.value)) input.value = "";
      });
    });
    $all("[data-fav]", grid).forEach(function (b){
      b.addEventListener("click", function (){
        var on = toggleFavorito(b.getAttribute("data-fav"));
        b.setAttribute("aria-pressed", on ? "true" : "false");
        b.innerHTML = heartSVG(on);
        if (state.soloFavoritos && !on) renderProductos();
      });
    });
    $all("[data-compare]", grid).forEach(function (c){
      c.addEventListener("change", function (){
        c.checked = toggleComparar(c.getAttribute("data-compare"));
      });
    });
    // La imagen Y el resto de la tarjeta (nombre, descripción, precio) abren
    // la ficha completa del producto — solo el selector de concentración, el
    // botón "Agregar" y el corazón de favoritos quedan fuera, para poder usarlos
    // sin salir de la página principal.
    $all(".card", grid).forEach(function (card){
      card.addEventListener("click", function (e){
        if (e.target.closest("[data-add],.conc__select,.notify,[data-fav],.compare-check")) return;
        var sku = card.getAttribute("data-sku");
        if (sku) window.location.href = "producto.html?sku=" + encodeURIComponent(sku);
      });
    });
  }

  function elegirConc(sku, i) {
    state.selected[sku] = i;
    var p = state.products.filter(function(x){ return String(x.sku)===String(sku); })[0]; if (!p) return;
    var v = p.variantes[i] || {};
    var price = $("#price-"+cssId(sku)); if (price) price.innerHTML = money(v.precio) + ' <small>MXN</small>';
    var rv = $("#reveal-"+cssId(sku)); if (rv) rv.textContent = v.mg || "";
    var sel = $('select[data-conc="'+cssAttr(sku)+'"]'); if (sel) sel.value = String(i);
    var agotado = state.shopifyStatus === "on" && v.disponible === false;
    var addBtn = $("#add-"+cssId(sku));
    if (addBtn) { addBtn.disabled = agotado; addBtn.textContent = agotado ? "Agotado" : "Agregar"; }
    var card = addBtn ? addBtn.closest(".card") : null;
    if (card) {
      card.classList.toggle("card--agotado", agotado);
      var badge = $(".card__soldout", card);
      if (agotado && !badge) { var line = $(".card__line", card); if (line) line.insertAdjacentHTML("afterend", '<span class="card__soldout">Agotado</span>'); }
      else if (!agotado && badge) { badge.remove(); }
      var form = $('[data-notify="'+cssAttr(sku)+'"]', card);
      if (form) form.hidden = !agotado;
    }
  }
  function cssId(s){ return (window.CSS && CSS.escape) ? CSS.escape(s) : String(s).replace(/[^a-zA-Z0-9_-]/g,"\\$&"); }
  function cssAttr(s){ return String(s).replace(/"/g,'\\"'); }

  /* ---------- Carrito UI ---------- */
  // Miniatura del vial (no solo iniciales): busca el producto por SKU para
  // reusar la misma imagen/color de línea que se ve en su tarjeta del
  // catálogo. Si el producto ya no existe en el catálogo (raro: cambiaste
  // catalog.js con un carrito viejo guardado), cae de vuelta al círculo de
  // iniciales de siempre.
  function citemThumbHTML(x) {
    var p = state.products.filter(function (pp){ return String(pp.sku)===String(x.sku); })[0];
    if (!p) return '<div class="citem__dot" style="background:'+esc(x.color||"#00B8C4")+'">'+esc((x.initials||"·"))+'</div>';
    var li = lineaInfo(p.linea);
    return '<div class="citem__thumb" style="'+lineaStyle(p.linea, li)+'"><img loading="lazy" decoding="async" src="'+imgProductoGenerico(p)+'" alt="'+esc(p.nombre)+'"></div>';
  }
  function citemDelIcon() {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/></svg>';
  }
  function renderCarrito() {
    var cont = $("#carrito-items"), badge = $("#cart-count"), tot = $("#carrito-total");
    if (badge){ badge.textContent = conteoCarrito(); badge.style.display = conteoCarrito()?"flex":"none"; }
    if (tot) tot.textContent = money(totalCarrito());
    var promoNote = $("#cart-promo-note");
    if (promoNote) {
      if (promoAplicable()) { promoNote.hidden = false; promoNote.textContent = "Código " + PROMO.codigo + " (" + (PROMO.porcentaje||10) + "% de descuento) se aplicará automáticamente al pagar."; }
      else promoNote.hidden = true;
    }
    renderBacPrompt();
    if (!cont) return;
    if (!state.cart.length) {
      cont.innerHTML = '<p class="vacio">Tu carrito está vacío. <a href="#catalogo" class="btn btn--sm btn--ghost" id="cart-empty-goto">Ver catálogo</a></p>';
      var goto = $("#cart-empty-goto"); if (goto) goto.addEventListener("click", function(){ cerrarCarrito(); });
    }
    else {
      cont.innerHTML = state.cart.map(function (x) {
        return '<div class="citem">' +
            citemThumbHTML(x) +
            '<div class="citem__info"><strong>'+esc(x.nombre)+'</strong>'+(x.mg?'<span>'+esc(x.mg)+(x.frio?' · ❄️ frío':'')+'</span>':'') +
              '<span class="citem__price">'+money(x.precio)+'</span></div>' +
            '<div class="citem__qty"><button type="button" aria-label="Restar" data-dec="'+esc(x.key)+'">−</button><span>'+x.qty+'</span><button type="button" aria-label="Sumar" data-inc="'+esc(x.key)+'">+</button></div>' +
            '<button type="button" class="citem__del" aria-label="Quitar '+esc(x.nombre)+' del carrito" data-del="'+esc(x.key)+'">'+citemDelIcon()+'</button>' +
          '</div>';
      }).join("");
      $all("[data-inc]", cont).forEach(function(b){ b.addEventListener("click", function(){ cambiarQty(b.getAttribute("data-inc"),1); }); });
      $all("[data-dec]", cont).forEach(function(b){ b.addEventListener("click", function(){ cambiarQty(b.getAttribute("data-dec"),-1); }); });
      $all("[data-del]", cont).forEach(function(b){ b.addEventListener("click", function(){ eliminarDelCarrito(b.getAttribute("data-del")); }); });
    }
    var btn = $("#btn-pagar");
    if (btn) {
      btn.classList.remove("btn--muted");
      if (state.shopifyStatus === "off") { btn.textContent="Conecta tu método de pago"; btn.classList.add("btn--muted"); btn.disabled = true; }
      else if (state.shopifyStatus === "loading") { btn.textContent="Cargando…"; btn.classList.add("btn--muted"); btn.disabled = true; }
      else if (state.shopifyStatus === "error") { btn.textContent="Reintentar conexión"; btn.disabled = !state.cart.length; }
      else { btn.textContent="Pagar ahora"; btn.disabled = !state.cart.length; }
    }
  }

  var cartUntrap = null;
  function abrirCarrito(){
    document.body.classList.add("cart-open");
    var host = $(".cart-host"); if (host) host.removeAttribute("inert");
    var closeBtn = $("#cart-close"); if (closeBtn) closeBtn.focus();
    if (host) cartUntrap = trapFocus(host, cerrarCarrito);
  }
  function cerrarCarrito(opts){
    opts = opts || {};
    document.body.classList.remove("cart-open");
    if (cartUntrap) { cartUntrap(); cartUntrap = null; }
    var host = $(".cart-host"); if (host) host.setAttribute("inert","");
    if (opts.returnFocus !== false) { var ab=$("#cart-btn"); if (ab) ab.focus(); }
  }

  /* ---------- Menú móvil ---------- */
  var navUntrap = null;
  function isMobileNav(){ return !!(window.matchMedia && window.matchMedia("(max-width:960px)").matches); }
  function syncNavHost(){
    var host = $(".nav-host"); if (!host) return;
    var open = document.body.classList.contains("nav-open");
    if (isMobileNav() && !open) host.setAttribute("inert",""); else host.removeAttribute("inert");
  }
  function setNav(open, opts){
    opts = opts || {};
    document.body.classList.toggle("nav-open", open);
    document.body.classList.toggle("no-scroll", open);
    syncNavHost();
    if (navUntrap) { navUntrap(); navUntrap = null; }
    var host = $(".nav-host");
    if (isMobileNav() && open) {
      var firstLink = $(".nav a", host); if (firstLink) firstLink.focus();
      if (host) navUntrap = trapFocus(host, function(){ setNav(false); });
    } else if (!open && opts.returnFocus !== false) {
      var mb=$("#menu-btn"); if (mb) mb.focus();
    }
  }

  /* ---------- Accesibilidad: trampa de foco reutilizable (modal/drawers) ---------- */
  function trapFocus(container, onEscape) {
    if (!container) return function(){};
    var sel = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';
    function onKey(e) {
      if (e.key === "Escape") { if (onEscape) onEscape(); return; }
      if (e.key !== "Tab") return;
      var focusables = $all(sel, container).filter(function(el){ return el.offsetParent !== null; });
      if (!focusables.length) return;
      var first = focusables[0], last = focusables[focusables.length-1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
    container.addEventListener("keydown", onKey);
    return function(){ container.removeEventListener("keydown", onKey); };
  }

  /* ---------- Líneas (sección categorías) ---------- */
  function renderLineas() {
    var cont = $("#lineas-grid"); if (!cont) return;
    cont.innerHTML = Object.keys(LINEAS).map(function (k) {
      var li = LINEAS[k];
      var n = (window.CATALOGO||[]).filter(function(p){ return p.linea===k; }).length;
      return '<div class="linea" style="'+lineaStyle(k, li)+'" data-goto="'+esc(k)+'">' +
          '<div class="linea__dot">'+lineIcon(li)+'</div>' +
          '<h3>'+esc(li.nombre)+'</h3><span>'+esc(li.en)+'</span>' +
          '<small>'+(n?n+' productos':'Ver línea')+' →</small>' +
        '</div>';
    }).join("");
    $all("[data-goto]", cont).forEach(function (el) {
      el.addEventListener("click", function () {
        state.linea = el.getAttribute("data-goto"); renderFiltros(); renderProductos();
        var t = $("#catalogo"); if (t) t.scrollIntoView({ behavior:"smooth" });
      });
    });
  }

  /* ---------- Datos estructurados (SEO: schema.org/Product) ---------- */
  function injectStructuredData() {
    if (!state.products.length || !$("#grid")) return;
    var old = document.getElementById("ld-products");
    if (old) old.remove();
    var base = (window.location.href.split("#")[0]).split("?")[0];
    // Base absoluta para imágenes: origen + carpeta (sin el nombre del archivo html),
    // para que "assets/..." siempre resuelva bien sin importar si la URL trae index.html.
    var siteBase = window.location.origin + window.location.pathname.replace(/[^/]*$/, "");
    function absUrl(rel) { return rel ? (/^https?:\/\//i.test(rel) ? rel : siteBase + rel.replace(/^\.?\//, "")) : null; }
    var items = state.products.map(function (p, i) {
      var li = lineaInfo(p.linea);
      var precios = (p.variantes || []).map(function (v) { return v.precio; }).filter(function (n) { return typeof n === "number" && n > 0; });
      var lowPrice = precios.length ? Math.min.apply(null, precios) : 0;
      var highPrice = precios.length ? Math.max.apply(null, precios) : 0;
      var algunoDisponible = (p.variantes || []).some(function (v) { return v.disponible !== false; });
      var availability = (state.shopifyStatus === "on" && !algunoDisponible) ? "https://schema.org/OutOfStock" : "https://schema.org/InStock";
      var imgAbs = absUrl(p.imagen || li.img);
      return {
        "@type": "ListItem",
        "position": i + 1,
        "item": {
          "@type": "Product",
          "name": p.nombre,
          "sku": p.sku,
          "category": li.nombre,
          "description": p.descripcion || (CFG.avisoInvestigacion || ""),
          "image": imgAbs || undefined,
          "brand": { "@type": "Brand", "name": CFG.marca || "BioSíntesis MX" },
          "url": base + "#catalogo",
          "offers": {
            "@type": "AggregateOffer",
            "priceCurrency": CFG.moneda || "MXN",
            "lowPrice": lowPrice,
            "highPrice": highPrice,
            "offerCount": precios.length,
            "availability": availability,
            "url": base + "#catalogo"
          }
        }
      };
    });
    var data = { "@context": "https://schema.org", "@type": "ItemList", "itemListElement": items };
    var script = document.createElement("script");
    script.type = "application/ld+json";
    script.id = "ld-products";
    script.textContent = JSON.stringify(data);
    document.head.appendChild(script);
  }

  // FAQPage (rich snippet en resultados de Google): se arma leyendo el propio
  // HTML de #faq, así nunca queda desincronizado del texto que ve el usuario.
  function injectFAQData() {
    var items = $all("#faq .faq__item");
    if (!items.length || document.getElementById("ld-faq")) return;
    var entries = items.map(function (el) {
      var q = $("summary", el); var a = $("p", el);
      if (!q || !a) return null;
      return { "@type": "Question", "name": q.textContent.trim(),
        "acceptedAnswer": { "@type": "Answer", "text": a.textContent.trim() } };
    }).filter(Boolean);
    if (!entries.length) return;
    var data = { "@context": "https://schema.org", "@type": "FAQPage", "mainEntity": entries };
    var script = document.createElement("script");
    script.type = "application/ld+json";
    script.id = "ld-faq";
    script.textContent = JSON.stringify(data);
    document.head.appendChild(script);
  }

  /* ---------- Gate (mayoría de edad + investigación) ----------
     Pedido explícito (revertido en esta sesión): aparece una vez y, tras
     aceptarlo, ya no se vuelve a mostrar — se recuerda en localStorage. */
  function gate() {
    var ok=false; try{ ok = localStorage.getItem(STORAGE_ACK)==="1"; }catch(e){}
    var m = $("#ack"); if (!m) return;
    if (ok){ m.remove(); return; }
    document.body.classList.add("no-scroll");
    var ageBox = $("#ack-age"), resBox = $("#ack-research"), yesBtn = $("#ack-yes"), noBtn = $("#ack-no");
    function actualizar() {
      if (yesBtn) yesBtn.disabled = !(ageBox && ageBox.checked && resBox && resBox.checked);
    }
    if (ageBox) ageBox.addEventListener("change", actualizar);
    if (resBox) resBox.addEventListener("change", actualizar);
    actualizar();
    function salir(){ window.location.href="https://www.google.com"; }
    var untrap = null;
    if (yesBtn) yesBtn.addEventListener("click", function(){
      if (yesBtn.disabled) return;
      try{ localStorage.setItem(STORAGE_ACK,"1"); }catch(e){}
      document.body.classList.remove("no-scroll"); m.classList.add("hide");
      if (untrap) { untrap(); untrap = null; }
      setTimeout(function(){
        m.remove();
        // Al cerrar el modal, el navegador mueve el foco a donde sea (a veces
        // al primer input de la página). Lo llevamos a un punto predecible.
        // (main tiene tabindex="-1" fijo en el HTML para poder enfocarlo aquí.)
        var main = $("#main"); if (main) main.focus();
      },260);
    });
    if (noBtn) noBtn.addEventListener("click", salir);
    var card = $(".modal__card", m);
    untrap = trapFocus(card, salir);
    if (ageBox) ageBox.focus();
  }
  // Eventos de e-commerce para GA4 (add_to_cart/begin_checkout/view_item). No-op
  // si no hay gtag cargado (ga4MeasurementId vacío en config.js, ver analytics.js).
  function trackEvent(name, params) { if (typeof window.gtag === "function") window.gtag("event", name, params); }
  var toastTimer=null;
  function flash(msg, warn) {
    var t=$("#toast"); if(!t) return;
    t.textContent=msg; t.className="toast show"+(warn?" toast--warn":"");
    t.setAttribute("role","status");
    t.setAttribute("aria-live", warn?"assertive":"polite");
    clearTimeout(toastTimer); toastTimer=setTimeout(function(){ t.className="toast"; },2600);
  }
  // Aviso de disponibilidad: no hay backend propio para guardar la solicitud,
  // así que se envía como mensaje de WhatsApp prellenado al negocio (mismo
  // patrón sin servidor que el resto del sitio: mayoreo, contacto, cross-sell).
  function avisarDisponibilidad(nombre, mg, contacto) {
    contacto = (contacto || "").trim();
    if (!contacto) { flash("Escribe tu correo o WhatsApp para avisarte", true); return false; }
    if (!CFG.whatsapp) { flash("Falta configurar el WhatsApp del negocio en js/config.js", true); return false; }
    var msg = "Hola, quiero que me avisen cuando esté disponible: " + nombre + (mg ? " (" + mg + ")" : "") + ". Mi contacto: " + contacto;
    window.open("https://wa.me/" + CFG.whatsapp + "?text=" + encodeURIComponent(msg), "_blank", "noopener,noreferrer");
    flash("¡Listo! Te escribimos por WhatsApp en cuanto esté disponible.");
    return true;
  }
  function pintarNegocio() {
    $all("[data-marca]").forEach(function(e){ e.textContent=CFG.marca||"BioSíntesis MX"; });
    $all("[data-eslogan]").forEach(function(e){ e.textContent=CFG.eslogan||""; });
    $all("[data-email]").forEach(function(e){ e.textContent=CFG.email||""; if(e.tagName==="A") e.href="mailto:"+(CFG.email||""); });
    $all("[data-ciudad]").forEach(function(e){ e.textContent=CFG.ciudad||""; });
    $all("[data-year]").forEach(function(e){ e.textContent="2026"; });
    $all("[data-aviso]").forEach(function(e){ e.textContent=CFG.avisoInvestigacion||""; });
    // data-wa-text (opcional): agrega un mensaje prellenado al enlace de WhatsApp.
    $all("[data-wa]").forEach(function(e){
      if (CFG.whatsapp) {
        var txt = e.getAttribute("data-wa-text");
        e.href = "https://wa.me/" + CFG.whatsapp + (txt ? "?text=" + encodeURIComponent(txt) : "");
        e.style.display = "";
      } else e.style.display = "none";
    });
  }

  function init() {
    cargarCarrito(); cargarFavoritos(); cargarPromo(); gate(); pintarNegocio(); renderCarrito(); renderPromoBanner(); renderCompareTray();
    var buscar=$("#buscar"); if(buscar) buscar.addEventListener("input", debounce(function(){ state.busqueda=buscar.value; renderProductos(); }, 180));
    var orden=$("#orden"); if(orden) orden.addEventListener("change", function(){ state.orden=orden.value; renderProductos(); });
    var favToggle=$("#filtro-favoritos"); if(favToggle) favToggle.addEventListener("click", function(){
      state.soloFavoritos = !state.soloFavoritos;
      favToggle.classList.toggle("chip--on", state.soloFavoritos);
      favToggle.setAttribute("aria-pressed", state.soloFavoritos ? "true" : "false");
      renderProductos();
    });
    var ab=$("#cart-btn"); if(ab) ab.addEventListener("click", abrirCarrito);
    var cc=$("#cart-close"); if(cc) cc.addEventListener("click", function(){ cerrarCarrito(); });
    var ov=$("#cart-overlay"); if(ov) ov.addEventListener("click", function(){ cerrarCarrito(); });
    var pg=$("#btn-pagar"); if(pg) pg.addEventListener("click", function(){
      if (state.shopifyStatus === "error") { conectarShopify(); return; }
      pagar();
    });
    var mb=$("#menu-btn"); if(mb) mb.addEventListener("click", function(){ setNav(!document.body.classList.contains("nav-open")); });
    var no=$("#nav-overlay"); if(no) no.addEventListener("click", function(){ setNav(false); });
    var lb=$("#login-btn"); if(lb) lb.addEventListener("click", iniciarSesion);
    var nl=$("#nav-login"); if(nl) nl.addEventListener("click", function(e){ e.preventDefault(); setNav(false, {returnFocus:false}); iniciarSesion(); });
    $all(".nav a").forEach(function(a){ a.addEventListener("click", function(){ setNav(false, {returnFocus:false}); }); });
    $all("[data-add-bac]").forEach(function(b){ b.addEventListener("click", function(){ agregarPorIndice("BAC", parseInt(b.getAttribute("data-add-bac"),10)); }); });
    window.addEventListener("resize", syncNavHost);
    syncNavHost();

    // El catálogo se pinta de inmediato desde el CATALOGO local: no espera a
    // Shopify. La conexión con Shopify (variantId + disponibilidad) sucede
    // en segundo plano y solo actualiza el botón de pago y el estado de
    // "Agotado" cuando resuelve.
    state.products = window.CATALOGO || [];
    renderLineas(); renderFiltros(); renderObjetivos(); renderProductos(); renderCarrito();
    injectStructuredData(); injectFAQData();
    document.dispatchEvent(new CustomEvent("pmx:ready"));

    conectarShopify().then(function () {
      injectStructuredData();
      // Segundo evento (tras resolver Shopify): permite a páginas como
      // producto.html refrescar el estado de "Agotado" sin sondear en bucle.
      document.dispatchEvent(new CustomEvent("pmx:shopify-ready"));
    });
  }

  /* ---------- API pública (para coa.js / tracking.js / producto.js) ---------- */
  window.PMX = {
    money: money,
    products: function () { return state.products; },
    lineaInfo: lineaInfo,
    lineaStyle: lineaStyle,
    lineIcon: lineIcon,
    imagenProducto: imgProductoGenerico,
    agregarPorIndice: agregarPorIndice,
    shopifyStatus: function () { return state.shopifyStatus; },
    avisarDisponibilidad: avisarDisponibilidad,
    esFavorito: esFavorito,
    toggleFavorito: toggleFavorito,
    heartSVG: heartSVG,
    badgeHTML: badgeHTML,
    enComparar: enComparar,
    toggleComparar: toggleComparar,
    trackEvent: trackEvent
  };

  if (document.readyState==="loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
