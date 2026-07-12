/* ============================================================================
   MOTOR DE LA TIENDA  ·  BioSíntesis MX
   (líneas + concentraciones + objetivo + cadena de frío + mayoreo + tema)
   ========================================================================== */
(function () {
  "use strict";

  var CFG = window.CONFIG || {};
  var SHOP = CFG.shopify || {};
  var LINEAS = window.LINEAS || {};
  var OBJETIVOS = window.OBJETIVOS || {};
  var MAYOREO = window.MAYOREO || [];
  var STORAGE_CART = "pmx_cart_v2";
  var STORAGE_ACK = "pmx_ack_v1";
  var STORAGE_THEME = "pmx_theme";

  var state = {
    products: [],
    cart: [],
    shopifyOn: false,
    linea: "todas",
    objetivo: "todos",
    frioOnly: false,
    busqueda: "",
    selected: {}     // sku -> índice de variante elegida
  };

  function $(s, c) { return (c || document).querySelector(s); }
  function $all(s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); }

  function money(n) {
    try { return new Intl.NumberFormat(CFG.localeMoneda || "es-MX", { style:"currency", currency:CFG.moneda||"MXN", maximumFractionDigits:0 }).format(n); }
    catch (e) { return (CFG.simboloMoneda||"$") + Number(n).toLocaleString("es-MX"); }
  }
  function esc(s) { return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;"); }
  function lineaInfo(k) { return LINEAS[k] || { nombre:"General", en:"", color:"#00B8C4" }; }
  function esDark() { return document.documentElement.getAttribute("data-theme") === "dark"; }
  // Color de acento para bordes/iconos (no para fondos con texto blanco encima):
  // "premium" es casi negro y se pierde en modo oscuro, así que se vuelve blanco.
  function lineaUIColor(key, li) { return (esDark() && key === "premium") ? "#FFFFFF" : li.color; }
  function lineaStyle(key, li) { return "--c:" + li.color + ";--c-ui:" + lineaUIColor(key, li); }
  function lineIcon(li) { return '<svg class="ico" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (li.icon || "") + '</svg>'; }
  function safeUid(s) { return String(s).replace(/[^a-zA-Z0-9]/g, ""); }
  function coldSVG() { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 2v20M4.2 7l15.6 10M19.8 7L4.2 17M2 12h20M6 4.5l3 3M18 4.5l-3 3M6 19.5l3-3M18 19.5l-3-3"/></svg>'; }

  function imgProducto(p, vIndex) {
    if (p.imagen) return esc(p.imagen);
    var li = lineaInfo(p.linea);
    var v = (p.variantes && p.variantes[vIndex]) || {};
    return window.renderVial({
      name: p.nombre, initials: p.initials || (p.nombre||"").slice(0,2).toUpperCase(),
      mg: v.mg || "", vials: v.vials || 1, color: li.color, catName: li.nombre,
      uid: safeUid(p.sku) + vIndex
    });
  }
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

  /* ---------- Mayoreo (precios por cantidad) ---------- */
  function tierOff(qty) {
    var off = 0;
    MAYOREO.forEach(function (t) { if (qty >= t.min && t.off > off) off = t.off; });
    return off;
  }
  function precioEfectivo(base, qty) { return base * (1 - tierOff(qty)); }
  function mayoreoHTML(sku, basePrice) {
    if (!MAYOREO.length) return "";
    var items = MAYOREO.map(function (t) {
      return '<b>' + esc(t.label) + ' <em>' + money(basePrice * (1 - t.off)) + '</em></b>';
    }).join("");
    return '<div class="mayoreo" id="mayoreo-' + esc(sku) + '"><span>Mayoreo</span>' + items + '</div>';
  }

  /* ---------- Shopify (opcional) ----------
     El catálogo mostrado SIEMPRE es window.CATALOGO (el curado, con líneas,
     colores, descripciones y precios en MXN). Shopify solo se usa por detrás
     para: (1) resolver el variantId de cada concentración, vía su SKU
     "<sku>-<MGSLUG>" (ver shopify-import/catalogo-curado.csv), y (2) crear el
     checkout real (API de Cart). Nunca reemplaza el catálogo que se ve en
     pantalla. Se usa fetch() directo a la Storefront API en vez del SDK
     "js-buy-sdk": ese SDK solo sabe hablar la API de Checkout clásica, que
     Shopify ya quitó de las tiendas nuevas (solo queda la API de Cart). */
  function shopifyGQL(query, variables) {
    return fetch("https://" + SHOP.dominio + "/api/2023-10/graphql.json", {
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
    var query = "query($cursor:String){ products(first:50, after:$cursor){ pageInfo{ hasNextPage endCursor } edges{ node{ variants(first:50){ edges{ node{ id sku } } } } } } }";
    var bySku = {};
    function pagina(cursor) {
      return shopifyGQL(query, { cursor: cursor || null }).then(function (data) {
        var d = data && data.products;
        if (!d) return;
        (d.edges || []).forEach(function (pe) {
          (pe.node.variants.edges || []).forEach(function (ve) {
            if (ve.node.sku) bySku[ve.node.sku] = ve.node.id;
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
          v.variantId = bySku[p.sku + "-" + mgSlug(v.mg)] || null;
        });
      });
    });
  }
  function cargarProductos() {
    state.products = window.CATALOGO || [];
    if (!(SHOP.dominio && SHOP.storefrontToken)) { state.shopifyOn = false; return Promise.resolve(); }
    return vincularVariantIds().then(function () { state.shopifyOn = true; })
      .catch(function (e) { console.warn("Shopify off:", e); state.shopifyOn = false; });
  }

  /* ---------- Carrito ---------- */
  function cargarCarrito(){ try{ state.cart = JSON.parse(localStorage.getItem(STORAGE_CART))||[]; }catch(e){ state.cart=[]; } }
  function guardarCarrito(){ try{ localStorage.setItem(STORAGE_CART, JSON.stringify(state.cart)); }catch(e){} }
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
                           precio:v.precio, color:li.color, frio:!!p.frio, variantId:v.variantId||null, qty:1 });
    guardarCarrito(); renderCarrito(); abrirCarrito(); flash(p.nombre + " " + v.mg + " agregado");
  }
  function agregarPorIndice(sku, i) {
    if (i == null || i < 0) return;
    state.selected[sku] = i;
    agregar(sku);
  }
  function cambiarQty(key, d) {
    var it = state.cart.filter(function (x){ return x.key===key; })[0]; if (!it) return;
    it.qty += d; if (it.qty<=0) state.cart = state.cart.filter(function (x){ return x.key!==key; });
    guardarCarrito(); renderCarrito();
  }
  function totalSinDescuento(){ return state.cart.reduce(function(a,x){ return a+x.precio*x.qty; },0); }
  function totalCarrito(){ return state.cart.reduce(function(a,x){ return a+precioEfectivo(x.precio,x.qty)*x.qty; },0); }
  function ahorroCarrito(){ return Math.max(0, totalSinDescuento() - totalCarrito()); }
  function conteoCarrito(){ return state.cart.reduce(function(a,x){ return a+x.qty; },0); }

  function pagar() {
    if (!state.cart.length) return;
    if (!state.shopifyOn) { flash("Configura tu método de pago en js/config.js", true); return; }
    if (state.cart.some(function(x){ return !x.variantId; })) { flash("Hay productos sin vincular a tu catálogo de pago", true); return; }
    var b = $("#btn-pagar"); if (b){ b.disabled=true; b.textContent="Redirigiendo…"; }
    var lines = state.cart.map(function(x){ return { merchandiseId:x.variantId, quantity:x.qty }; });
    var query = "mutation($lines:[CartLineInput!]!){ cartCreate(input:{lines:$lines}){ cart{ checkoutUrl } userErrors{ message } } }";
    shopifyGQL(query, { lines: lines }).then(function (data) {
      var res = data && data.cartCreate;
      if (res && res.userErrors && res.userErrors.length) throw new Error(JSON.stringify(res.userErrors));
      var url = res && res.cart && res.cart.checkoutUrl;
      if (!url) throw new Error("Shopify no devolvió checkoutUrl");
      window.location.href = url;
    }).catch(function (e) { console.error(e); flash("No se pudo iniciar el pago.", true); if(b){ b.disabled=false; b.textContent="Pagar ahora"; } });
  }

  /* ---------- Cuenta de cliente ---------- */
  function iniciarSesion() {
    if (SHOP.dominio) {
      window.open("https://" + SHOP.dominio + "/account/login", "_blank", "noopener");
    } else {
      flash("Conecta tu método de pago en js/config.js para habilitar cuentas", true);
    }
  }

  /* ---------- Filtros por línea ---------- */
  function lineasPresentes() {
    var s = {}; state.products.forEach(function(p){ if(p.linea) s[p.linea]=true; }); return Object.keys(s);
  }
  function renderFiltros() {
    var cont = $("#filtros"); if (!cont) return;
    var html = ['<button class="chip'+(state.linea==="todas"?" chip--on":"")+'" data-l="todas">Todas</button>'];
    lineasPresentes().forEach(function (k) {
      var li = lineaInfo(k);
      html.push('<button class="chip'+(state.linea===k?" chip--on":"")+'" data-l="'+esc(k)+'" style="'+lineaStyle(k, li)+'">'+lineIcon(li)+esc(li.nombre)+'</button>');
    });
    cont.innerHTML = html.join("");
    $all(".chip", cont).forEach(function (b) { b.addEventListener("click", function(){ state.linea=b.getAttribute("data-l"); renderFiltros(); renderProductos(); }); });
  }

  /* ---------- Filtro por objetivo ---------- */
  function objetivosPresentes() {
    var s = {}; state.products.forEach(function(p){ (p.obj||[]).forEach(function(o){ s[o]=true; }); }); return Object.keys(s);
  }
  function renderObjetivos() {
    var cont = $("#objetivos"); if (!cont) return;
    var presentes = objetivosPresentes();
    if (!presentes.length) { cont.innerHTML = ""; cont.style.display = "none"; return; }
    cont.style.display = "";
    var html = ['<span class="tools__label">Objetivo:</span>',
      '<button class="chip'+(state.objetivo==="todos"?" chip--on":"")+'" data-o="todos">Todos</button>'];
    presentes.forEach(function (k) {
      html.push('<button class="chip'+(state.objetivo===k?" chip--on":"")+'" data-o="'+esc(k)+'">'+esc(OBJETIVOS[k]||k)+'</button>');
    });
    cont.innerHTML = html.join("");
    $all(".chip", cont).forEach(function (b) { b.addEventListener("click", function(){ state.objetivo=b.getAttribute("data-o"); renderObjetivos(); renderProductos(); }); });
  }

  /* ---------- Filtro cadena de frío ---------- */
  function toggleFrio() {
    state.frioOnly = !state.frioOnly;
    var b = $("#filtro-frio"); if (b) b.classList.toggle("chip--on", state.frioOnly);
    renderProductos();
  }

  /* ---------- Grid ---------- */
  function renderProductos() {
    var grid = $("#grid"); if (!grid) return;
    var q = state.busqueda.trim().toLowerCase();
    var lista = state.products.filter(function (p) {
      var okL = state.linea==="todas" || p.linea===state.linea;
      var okQ = !q || (p.nombre+" "+(p.descripcion||"")).toLowerCase().indexOf(q)>=0;
      var okO = state.objetivo==="todos" || (p.obj||[]).indexOf(state.objetivo)>=0;
      var okF = !state.frioOnly || !!p.frio;
      return okL && okQ && okO && okF;
    });
    if (!lista.length) { grid.innerHTML = '<p class="vacio">No hay productos que coincidan con tu búsqueda.</p>'; return; }

    grid.innerHTML = lista.map(function (p) {
      var li = lineaInfo(p.linea);
      if (state.selected[p.sku]==null) state.selected[p.sku]=0;
      var vi = state.selected[p.sku];
      var v = p.variantes[vi] || {};
      var conc = p.variantes.length>1
        ? '<div class="conc"><select class="conc__select" data-conc="'+esc(p.sku)+'" aria-label="Elegir concentración">' +
            p.variantes.map(function (vv, i) {
              return '<option value="'+i+'"'+(i===vi?' selected':'')+'>'+esc(vv.mg||"—")+'</option>';
            }).join("") +
          '</select></div>'
        : (v.mg ? '<div class="conc"><span class="conc__single">'+esc(v.mg)+'</span></div>' : '');
      var src = imgProductoGenerico(p);
      var coldBadge = p.frio ? '<span class="card__cold">'+coldSVG()+'Cadena de frío</span>' : '';
      return '' +
      '<article class="card" style="'+lineaStyle(p.linea, li)+'">' +
        '<span class="card__line">'+lineIcon(li)+esc(li.nombre)+'</span>' +
        '<div class="card__img">' +
          '<div class="card__reveal" aria-hidden="true">' +
            '<div class="card__reveal-logo">'+logoMarkHTML()+'</div>' +
            '<div class="card__reveal-info">' +
              '<span class="card__reveal-name">'+esc(p.nombre)+'</span>' +
              '<span class="card__reveal-conc" id="reveal-'+esc(p.sku)+'">'+esc(v.mg||"")+'</span>' +
            '</div>' +
          '</div>' +
          '<img loading="lazy" id="img-'+esc(p.sku)+'" src="'+src+'" alt="'+esc(li.nombre)+' — '+esc(p.nombre)+'">' +
        '</div>' +
        '<div class="card__body">' +
          '<h3 class="card__title">'+esc(p.nombre)+'</h3>' +
          coldBadge +
          '<p class="card__desc">'+esc(p.descripcion||"")+'</p>' +
          conc +
          mayoreoHTML(p.sku, v.precio) +
          '<div class="card__foot">' +
            '<span class="card__price" id="price-'+esc(p.sku)+'">'+money(v.precio)+' <small>MXN</small></span>' +
            '<button class="btn btn--sm" data-add="'+esc(p.sku)+'">Agregar</button>' +
          '</div>' +
        '</div>' +
      '</article>';
    }).join("");

    $all("[data-add]", grid).forEach(function (b){ b.addEventListener("click", function(){ agregar(b.getAttribute("data-add")); }); });
    $all("[data-conc]", grid).forEach(function (s){ s.addEventListener("change", function(){ elegirConc(s.getAttribute("data-conc"), parseInt(s.value,10)); }); });
    // En táctil (sin hover) la tarjeta de color se muestra al tocar la imagen del producto.
    if (window.matchMedia && window.matchMedia("(hover:none)").matches) {
      $all(".card__img", grid).forEach(function (el){
        el.addEventListener("click", function(){
          var card = el.parentElement, on = card.classList.contains("card--peek");
          $all(".card--peek", grid).forEach(function(c){ c.classList.remove("card--peek"); });
          if (!on) card.classList.add("card--peek");
        });
      });
    }
  }

  function elegirConc(sku, i) {
    state.selected[sku] = i;
    var p = state.products.filter(function(x){ return String(x.sku)===String(sku); })[0]; if (!p) return;
    var v = p.variantes[i] || {};
    var price = $("#price-"+cssId(sku)); if (price) price.innerHTML = money(v.precio) + ' <small>MXN</small>';
    var rv = $("#reveal-"+cssId(sku)); if (rv) rv.textContent = v.mg || "";
    var mEl = $("#mayoreo-"+cssId(sku)); if (mEl) mEl.outerHTML = mayoreoHTML(sku, v.precio);
    var sel = $('select[data-conc="'+cssAttr(sku)+'"]'); if (sel) sel.value = String(i);
  }
  function cssId(s){ return (window.CSS && CSS.escape) ? CSS.escape(s) : String(s).replace(/[^a-zA-Z0-9_-]/g,"\\$&"); }
  function cssAttr(s){ return String(s).replace(/"/g,'\\"'); }

  /* ---------- Carrito UI ---------- */
  function renderCarrito() {
    var cont = $("#carrito-items"), badge = $("#cart-count"), tot = $("#carrito-total"), save = $("#carrito-ahorro");
    if (badge){ badge.textContent = conteoCarrito(); badge.style.display = conteoCarrito()?"flex":"none"; }
    if (tot) tot.textContent = money(totalCarrito());
    if (save) {
      var ahorro = ahorroCarrito();
      save.style.display = ahorro > 0 ? "" : "none";
      save.textContent = ahorro > 0 ? ("Ahorras " + money(ahorro) + " por mayoreo") : "";
    }
    if (!cont) return;
    if (!state.cart.length) { cont.innerHTML = '<p class="vacio">Tu carrito está vacío.</p>'; }
    else {
      cont.innerHTML = state.cart.map(function (x) {
        var eff = precioEfectivo(x.precio, x.qty);
        var hasDiscount = eff < x.precio;
        return '<div class="citem">' +
            '<div class="citem__dot" style="background:'+esc(x.color||"#00B8C4")+'">'+esc((x.initials||"·"))+'</div>' +
            '<div class="citem__info"><strong>'+esc(x.nombre)+'</strong>'+(x.mg?'<span>'+esc(x.mg)+(x.frio?' · ❄️ frío':'')+'</span>':'') +
              '<span class="citem__price">'+(hasDiscount?'<span class="citem__was">'+money(x.precio)+'</span>':'')+money(eff)+'</span></div>' +
            '<div class="citem__qty"><button data-dec="'+esc(x.key)+'">−</button><span>'+x.qty+'</span><button data-inc="'+esc(x.key)+'">+</button></div>' +
          '</div>';
      }).join("");
      $all("[data-inc]", cont).forEach(function(b){ b.addEventListener("click", function(){ cambiarQty(b.getAttribute("data-inc"),1); }); });
      $all("[data-dec]", cont).forEach(function(b){ b.addEventListener("click", function(){ cambiarQty(b.getAttribute("data-dec"),-1); }); });
    }
    var btn = $("#btn-pagar");
    if (btn) {
      if (!state.shopifyOn){ btn.textContent="Conecta tu método de pago"; btn.classList.add("btn--muted"); }
      else { btn.textContent="Pagar ahora"; btn.classList.remove("btn--muted"); }
      btn.disabled = !state.cart.length;
    }
  }

  function abrirCarrito(){ document.body.classList.add("cart-open"); }
  function cerrarCarrito(){ document.body.classList.remove("cart-open"); }

  /* ---------- Líneas (sección categorías) ---------- */
  function renderLineas() {
    var cont = $("#lineas-grid"); if (!cont) return;
    cont.innerHTML = Object.keys(LINEAS).map(function (k) {
      var li = LINEAS[k];
      var n = (window.CATALOGO||[]).filter(function(p){ return p.linea===k; }).length;
      return '<div class="linea" style="'+lineaStyle(k, li)+'" data-goto="'+esc(k)+'">' +
          '<div class="linea__bar"></div>' +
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
    var items = state.products.map(function (p, i) {
      var li = lineaInfo(p.linea);
      var precios = (p.variantes || []).map(function (v) { return v.precio; }).filter(function (n) { return typeof n === "number" && n > 0; });
      var lowPrice = precios.length ? Math.min.apply(null, precios) : 0;
      var highPrice = precios.length ? Math.max.apply(null, precios) : 0;
      return {
        "@type": "ListItem",
        "position": i + 1,
        "item": {
          "@type": "Product",
          "name": p.nombre,
          "sku": p.sku,
          "category": li.nombre,
          "description": p.descripcion || (CFG.avisoInvestigacion || ""),
          "brand": { "@type": "Brand", "name": CFG.marca || "BioSíntesis MX" },
          "url": base + "#catalogo",
          "offers": {
            "@type": "AggregateOffer",
            "priceCurrency": CFG.moneda || "MXN",
            "lowPrice": lowPrice,
            "highPrice": highPrice,
            "offerCount": precios.length,
            "availability": "https://schema.org/InStock",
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

  /* ---------- Modo oscuro ---------- */
  function sunIcon() { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/></svg>'; }
  function moonIcon() { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z"/></svg>'; }
  function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    try { localStorage.setItem(STORAGE_THEME, theme); } catch (e) {}
    var btn = $("#theme-btn");
    if (btn) {
      btn.innerHTML = theme === "dark" ? sunIcon() : moonIcon();
      btn.setAttribute("aria-label", theme === "dark" ? "Cambiar a modo claro" : "Cambiar a modo oscuro");
    }
    // El logo claro (texto oscuro) se pierde sobre el encabezado en modo oscuro; se cambia por la versión clara.
    $all(".header .brand img").forEach(function (img) {
      img.src = theme === "dark" ? "assets/logo-dark.svg" : "assets/logo.svg";
    });
  }
  function initTheme() {
    var saved = null; try { saved = localStorage.getItem(STORAGE_THEME); } catch (e) {}
    var theme = saved || ((window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) ? "dark" : "light");
    applyTheme(theme);
  }
  function toggleTheme() {
    var cur = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
    applyTheme(cur === "dark" ? "light" : "dark");
    // Recalcula los colores de línea (p. ej. "premium" cambia de negro a blanco).
    renderLineas(); renderFiltros(); renderProductos();
  }

  /* ---------- Gate (mayoría de edad + investigación) ---------- */
  function gate() {
    var ok=false; try{ ok = localStorage.getItem(STORAGE_ACK)==="1"; }catch(e){}
    var m = $("#ack"); if (!m) return;
    if (ok){ m.remove(); return; }
    document.body.classList.add("no-scroll");
    var ageBox = $("#ack-age"), resBox = $("#ack-research"), yesBtn = $("#ack-yes");
    function actualizar() {
      if (yesBtn) yesBtn.disabled = !(ageBox && ageBox.checked && resBox && resBox.checked);
    }
    if (ageBox) ageBox.addEventListener("change", actualizar);
    if (resBox) resBox.addEventListener("change", actualizar);
    actualizar();
    if (yesBtn) yesBtn.addEventListener("click", function(){
      if (yesBtn.disabled) return;
      try{ localStorage.setItem(STORAGE_ACK,"1"); }catch(e){}
      document.body.classList.remove("no-scroll"); m.classList.add("hide"); setTimeout(function(){ m.remove(); },260);
    });
    $("#ack-no").addEventListener("click", function(){ window.location.href="https://www.google.com"; });
  }
  var toastTimer=null;
  function flash(msg, warn) {
    var t=$("#toast"); if(!t) return; t.textContent=msg; t.className="toast show"+(warn?" toast--warn":"");
    clearTimeout(toastTimer); toastTimer=setTimeout(function(){ t.className="toast"; },2600);
  }
  function pintarNegocio() {
    $all("[data-marca]").forEach(function(e){ e.textContent=CFG.marca||"BioSíntesis MX"; });
    $all("[data-eslogan]").forEach(function(e){ e.textContent=CFG.eslogan||""; });
    $all("[data-email]").forEach(function(e){ e.textContent=CFG.email||""; if(e.tagName==="A") e.href="mailto:"+(CFG.email||""); });
    $all("[data-ciudad]").forEach(function(e){ e.textContent=CFG.ciudad||""; });
    $all("[data-year]").forEach(function(e){ e.textContent="2026"; });
    $all("[data-aviso]").forEach(function(e){ e.textContent=CFG.avisoInvestigacion||""; });
    $all("[data-wa]").forEach(function(e){ if(CFG.whatsapp){ e.href="https://wa.me/"+CFG.whatsapp; e.style.display=""; } else e.style.display="none"; });
  }

  function init() {
    initTheme();
    cargarCarrito(); gate(); pintarNegocio(); renderCarrito();
    var buscar=$("#buscar"); if(buscar) buscar.addEventListener("input", function(){ state.busqueda=buscar.value; renderProductos(); });
    var ab=$("#cart-btn"); if(ab) ab.addEventListener("click", abrirCarrito);
    var cc=$("#cart-close"); if(cc) cc.addEventListener("click", cerrarCarrito);
    var ov=$("#cart-overlay"); if(ov) ov.addEventListener("click", cerrarCarrito);
    var pg=$("#btn-pagar"); if(pg) pg.addEventListener("click", pagar);
    function setNav(open){ document.body.classList.toggle("nav-open", open); document.body.classList.toggle("no-scroll", open); }
    var mb=$("#menu-btn"); if(mb) mb.addEventListener("click", function(){ setNav(!document.body.classList.contains("nav-open")); });
    var no=$("#nav-overlay"); if(no) no.addEventListener("click", function(){ setNav(false); });
    var tb=$("#theme-btn"); if(tb) tb.addEventListener("click", toggleTheme);
    var fb=$("#filtro-frio"); if(fb) fb.addEventListener("click", toggleFrio);
    var lb=$("#login-btn"); if(lb) lb.addEventListener("click", iniciarSesion);
    var nl=$("#nav-login"); if(nl) nl.addEventListener("click", function(e){ e.preventDefault(); setNav(false); iniciarSesion(); });
    $all(".nav a").forEach(function(a){ a.addEventListener("click", function(){ setNav(false); }); });

    var grid=$("#grid"); if(grid) grid.innerHTML='<p class="vacio">Cargando catálogo…</p>';

    cargarProductos().then(function () {
      pintarNegocio(); renderLineas(); renderFiltros(); renderObjetivos(); renderProductos(); renderCarrito();
      injectStructuredData();
      document.dispatchEvent(new CustomEvent("pmx:ready"));
    });
  }

  /* ---------- API pública (para coa.js / tracking.js) ---------- */
  window.PMX = {
    money: money,
    products: function () { return state.products; },
    lineaInfo: lineaInfo,
    agregarPorIndice: agregarPorIndice
  };

  if (document.readyState==="loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
