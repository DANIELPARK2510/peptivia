/* ============================================================================
   PÁGINA DE PRODUCTO  ·  BioSíntesis MX
   ----------------------------------------------------------------------------
   Plantilla única (producto.html?sku=XX) que lee window.CATALOGO (catalog.js)
   y pinta la ficha de un producto: imagen, selector de concentración, botón
   Agregar al carrito (vía window.PMX.agregarPorIndice, definido en store.js)
   y la sección "Información científica y técnica" (campo "cientifico" de
   cada producto en catalog.js).
   ========================================================================== */
(function () {
  "use strict";
  var CFG = window.CONFIG || {};

  function $(s, c) { return (c || document).querySelector(s); }
  function esc(s) { return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;"); }
  function skuDeURL() {
    var m = /[?&]sku=([^&]+)/.exec(window.location.search);
    return m ? decodeURIComponent(m[1]) : "";
  }
  function buscarProducto(sku) {
    var lista = (window.CATALOGO || []);
    return lista.filter(function (p) { return String(p.sku) === String(sku); })[0] || null;
  }
  function listaHTML(items) {
    return "<ul>" + (items || []).map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul>";
  }

  var producto = null;
  var variantIndex = 0;

  function agotado(v) {
    return window.PMX && window.PMX.shopifyStatus && window.PMX.shopifyStatus() === "on" && v && v.disponible === false;
  }

  function pintarSEO(p) {
    var marca = CFG.marca || "BioSíntesis MX";
    var titulo = p.nombre + " · " + marca;
    document.title = titulo;
    var descMeta = $('meta[name="description"]');
    if (descMeta) descMeta.setAttribute("content", (p.descripcion || "") + " " + (CFG.avisoInvestigacion || "").slice(0, 120));
    var canon = $('link[rel="canonical"]');
    if (canon) canon.setAttribute("href", canon.href.split("?")[0] + "?sku=" + encodeURIComponent(p.sku));
    var ogTitle = $('meta[property="og:title"]'); if (ogTitle) ogTitle.setAttribute("content", titulo);
    var ogDesc = $('meta[property="og:description"]'); if (ogDesc) ogDesc.setAttribute("content", p.descripcion || "");

    var old = document.getElementById("ld-producto");
    if (old) old.remove();
    var li = (window.PMX && window.PMX.lineaInfo(p.linea)) || { nombre: "General" };
    var precios = (p.variantes || []).map(function (v) { return v.precio; }).filter(function (n) { return typeof n === "number" && n > 0; });
    var data = {
      "@context": "https://schema.org",
      "@type": "Product",
      "name": p.nombre,
      "sku": p.sku,
      "category": li.nombre,
      "description": p.descripcion || (CFG.avisoInvestigacion || ""),
      "brand": { "@type": "Brand", "name": marca },
      "offers": {
        "@type": "AggregateOffer",
        "priceCurrency": CFG.moneda || "MXN",
        "lowPrice": precios.length ? Math.min.apply(null, precios) : 0,
        "highPrice": precios.length ? Math.max.apply(null, precios) : 0,
        "offerCount": precios.length
      }
    };
    var script = document.createElement("script");
    script.type = "application/ld+json";
    script.id = "ld-producto";
    script.textContent = JSON.stringify(data);
    document.head.appendChild(script);
  }

  function coldSVG() { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 2v20M4.2 7l15.6 10M19.8 7L4.2 17M2 12h20M6 4.5l3 3M18 4.5l-3 3M6 19.5l3-3M18 19.5l-3-3"/></svg>'; }

  function render() {
    var app = $("#producto-app"); if (!app) return;
    if (!producto) {
      app.innerHTML =
        '<div class="producto__notfound">' +
          '<h1>Producto no encontrado</h1>' +
          '<p>El producto que buscas ya no está disponible o el enlace es incorrecto.</p>' +
          '<a class="btn" href="index.html#catalogo">Ver catálogo completo</a>' +
        '</div>';
      return;
    }
    var p = producto;
    var li = (window.PMX && window.PMX.lineaInfo(p.linea)) || { nombre: "General", color: "#00B8C4" };
    var v = p.variantes[variantIndex] || p.variantes[0] || {};
    var img = (window.PMX && window.PMX.imagenProducto) ? window.PMX.imagenProducto(p) : (p.imagen || li.img || "");
    var lineaStyle = (window.PMX && window.PMX.lineaStyle) ? window.PMX.lineaStyle(p.linea, li) : "";
    var lineIcon = (window.PMX && window.PMX.lineIcon) ? window.PMX.lineIcon(li) : "";
    var money = (window.PMX && window.PMX.money) ? window.PMX.money : function (n) { return "$" + n; };
    var mayoreoHTML = (window.PMX && window.PMX.mayoreoHTML) ? window.PMX.mayoreoHTML(p.sku, v.precio) : "";
    var estaAgotado = agotado(v);

    var conc = p.variantes.length > 1
      ? '<div class="conc"><select class="conc__select" id="producto-conc" aria-label="Elegir concentración de ' + esc(p.nombre) + '">' +
          p.variantes.map(function (vv, i) { return '<option value="' + i + '"' + (i === variantIndex ? " selected" : "") + '>' + esc(vv.mg || "—") + "</option>"; }).join("") +
        "</select></div>"
      : (v.mg ? '<div class="conc"><span class="conc__single">' + esc(v.mg) + "</span></div>" : "");

    var c = p.cientifico || {};

    app.innerHTML =
      '<nav class="producto__crumb" aria-label="Migas de pan"><a href="index.html">Inicio</a> › <a href="index.html#catalogo">Catálogo</a> › ' + esc(p.nombre) + '</nav>' +
      '<div class="producto__hero">' +
        '<div class="producto__media" style="' + lineaStyle + '">' +
          '<span class="card__line">' + lineIcon + esc(li.nombre) + '</span>' +
          (estaAgotado ? '<span class="card__soldout">Agotado</span>' : '') +
          '<img id="producto-img" src="' + img + '" alt="' + esc(li.nombre) + ' — ' + esc(p.nombre) + '">' +
        '</div>' +
        '<div class="producto__info">' +
          '<p class="eyebrow">' + esc(li.nombre) + '</p>' +
          '<h1>' + esc(p.nombre) + '</h1>' +
          (p.frio ? '<span class="card__cold">' + coldSVG() + 'Cadena de frío</span>' : '') +
          '<p class="producto__desc">' + esc(p.descripcion || '') + '</p>' +
          conc +
          '<div id="producto-mayoreo">' + mayoreoHTML + '</div>' +
          '<div class="producto__price-row">' +
            '<span class="producto__price" id="producto-price">' + money(v.precio) + ' <small>MXN</small></span>' +
            '<button type="button" class="btn" id="producto-add"' + (estaAgotado ? " disabled" : "") + '>' + (estaAgotado ? "Agotado" : "Agregar al carrito") + '</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
      '<section class="cientifico" aria-labelledby="cientifico-h">' +
        '<h2 id="cientifico-h">Información científica y técnica</h2>' +
        '<div class="cientifico-grid">' +
          '<div class="cientifico-block"><h3>Descripción</h3><p>' + esc(p.descripcion || '') + '</p></div>' +
          '<div class="cientifico-block"><h3>Área de investigación</h3><p>' + esc(c.area || '') + '</p></div>' +
          '<div class="cientifico-block cientifico-block--wide"><h3>Mecanismo de acción</h3><p>' + esc(c.mecanismo || '') + '</p></div>' +
          '<div class="cientifico-block"><h3>Especificaciones técnicas</h3>' + listaHTML(c.especificaciones) + '</div>' +
          '<div class="cientifico-block"><h3>Sinergias</h3>' + listaHTML(c.sinergias) + '</div>' +
        '</div>' +
        '<p class="cientifico__legal">' + esc(CFG.avisoInvestigacion || '') + '</p>' +
      '</section>';

    var sel = $("#producto-conc"); if (sel) sel.addEventListener("change", function () { variantIndex = parseInt(sel.value, 10) || 0; render(); });
    var addBtn = $("#producto-add"); if (addBtn) addBtn.addEventListener("click", function () {
      if (window.PMX && window.PMX.agregarPorIndice) window.PMX.agregarPorIndice(p.sku, variantIndex);
    });
  }

  function init() {
    var sku = skuDeURL();
    producto = sku ? buscarProducto(sku) : null;
    render();
    if (producto) pintarSEO(producto);
    // Cuando Shopify resuelve disponibilidad (evento disparado por store.js),
    // se repinta para reflejar "Agotado" si corresponde.
    document.addEventListener("pmx:shopify-ready", render);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
