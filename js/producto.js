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
  // Productos relacionados: mismos línea, sin contar el producto actual, máx. 4.
  function relacionadosHTML(p) {
    var relacionados = (window.CATALOGO || [])
      .filter(function (x) { return x.linea === p.linea && String(x.sku) !== String(p.sku); })
      .slice(0, 4);
    if (!relacionados.length) return "";
    var money = (window.PMX && window.PMX.money) ? window.PMX.money : function (n) { return "$" + n; };
    var tarjetas = relacionados.map(function (rp) {
      var li = (window.PMX && window.PMX.lineaInfo(rp.linea)) || { nombre: "General" };
      var img = (window.PMX && window.PMX.imagenProducto) ? window.PMX.imagenProducto(rp) : (rp.imagen || li.img || "");
      var lineaStyle = (window.PMX && window.PMX.lineaStyle) ? window.PMX.lineaStyle(rp.linea, li) : "";
      var precio = (rp.variantes && rp.variantes[0]) ? rp.variantes[0].precio : 0;
      return '<a class="rel-card" style="' + lineaStyle + '" href="producto.html?sku=' + encodeURIComponent(rp.sku) + '">' +
          '<div class="rel-card__img"><img loading="lazy" decoding="async" src="' + img + '" alt="' + esc(li.nombre) + ' — ' + esc(rp.nombre) + '"></div>' +
          '<div class="rel-card__body">' +
            '<h3>' + esc(rp.nombre) + '</h3>' +
            '<span class="rel-card__price">' + money(precio) + ' <small>MXN</small></span>' +
          '</div>' +
        '</a>';
    }).join("");
    return '<section class="relacionados" aria-labelledby="relacionados-h">' +
        '<h2 id="relacionados-h">Productos relacionados</h2>' +
        '<div class="relacionados__grid">' + tarjetas + '</div>' +
      '</section>';
  }

  var producto = null;
  var variantIndex = 0;

  function agotado(v) {
    return window.PMX && window.PMX.shopifyStatus && window.PMX.shopifyStatus() === "on" && v && v.disponible === false;
  }

  function pintarSEO(p) {
    var marca = CFG.marca || "BioSíntesis MX";
    // "México" en el título/descripción: son las dos búsquedas de intención local
    // más comunes para este catálogo (ej. "tirzepatide mexico", "semaglutida mexico").
    var titulo = p.nombre + " México · " + marca;
    document.title = titulo;
    var descMeta = $('meta[name="description"]');
    if (descMeta) descMeta.setAttribute("content", p.nombre + " en México — " + (p.descripcion || "") + " Envíos a todo México.");
    var canon = $('link[rel="canonical"]');
    if (canon) canon.setAttribute("href", canon.href.split("?")[0] + "?sku=" + encodeURIComponent(p.sku));
    var ogTitle = $('meta[property="og:title"]'); if (ogTitle) ogTitle.setAttribute("content", titulo);
    var ogDesc = $('meta[property="og:description"]'); if (ogDesc) ogDesc.setAttribute("content", p.nombre + " en México — " + (p.descripcion || ""));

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
    var estaAgotado = agotado(v);
    var esFav = window.PMX && window.PMX.esFavorito && window.PMX.esFavorito(p.sku);
    var heartHTML = (window.PMX && window.PMX.heartSVG) ? window.PMX.heartSVG(esFav) : "";
    // Se arma el enlace de WhatsApp directamente aquí (no con data-wa): este
    // bloque se inyecta después de que store.js ya corrió pintarNegocio(), así
    // que un data-wa nuevo no se conectaría solo (mismo patrón que coa.js).
    var waHref = CFG.whatsapp ? "https://wa.me/" + CFG.whatsapp + "?text=" + encodeURIComponent("Hola, quisiera información sobre precios de mayoreo.") : "#";
    var mayoreoNote = '<p class="mayoreo-note">¿Necesitas precios de mayoreo? <a href="' + esc(waHref) + '" target="_blank" rel="noopener noreferrer nofollow">Contáctanos por WhatsApp</a>.</p>';

    var conc = p.variantes.length > 1
      ? '<div class="conc"><select class="conc__select" id="producto-conc" aria-label="Elegir concentración de ' + esc(p.nombre) + '">' +
          p.variantes.map(function (vv, i) { return '<option value="' + i + '"' + (i === variantIndex ? " selected" : "") + '>' + esc(vv.mg || "—") + "</option>"; }).join("") +
        "</select></div>"
      : (v.mg ? '<div class="conc"><span class="conc__single">' + esc(v.mg) + "</span></div>" : "");

    var c = p.cientifico || {};

    app.innerHTML =
      '<nav class="producto__crumb" aria-label="Migas de pan"><a href="index.html">Inicio</a> › <a href="index.html#catalogo">Catálogo</a> › ' + esc(p.nombre) + '</nav>' +
      '<div class="producto__hero">' +
        '<div class="producto__media' + (estaAgotado ? ' producto__media--agotado' : '') + '" style="' + lineaStyle + '">' +
          '<span class="card__line">' + lineIcon + esc(li.nombre) + '</span>' +
          (estaAgotado ? '<span class="card__soldout">Agotado</span>' : '') +
          '<button type="button" class="fav-btn card__fav" id="producto-fav" aria-pressed="' + (esFav ? "true" : "false") + '" aria-label="' + (esFav ? "Quitar " + esc(p.nombre) + " de favoritos" : "Agregar " + esc(p.nombre) + " a favoritos") + '">' + heartHTML + '</button>' +
          '<img id="producto-img" src="' + img + '" alt="' + esc(li.nombre) + ' — ' + esc(p.nombre) + '">' +
        '</div>' +
        '<div class="producto__info">' +
          '<p class="eyebrow">' + esc(li.nombre) + '</p>' +
          ((window.PMX && window.PMX.badgeHTML) ? window.PMX.badgeHTML(p) : '') +
          '<h1>' + esc(p.nombre) + '</h1>' +
          (p.frio ? '<span class="card__cold">' + coldSVG() + 'Cadena de frío</span>' : '') +
          '<p class="producto__desc">' + esc(p.descripcion || '') + '</p>' +
          conc +
          mayoreoNote +
          '<label class="compare-check"><input type="checkbox" id="producto-compare"' + ((window.PMX && window.PMX.enComparar && window.PMX.enComparar(p.sku)) ? " checked" : "") + '> Comparar con otros productos</label>' +
          '<div class="producto__price-row">' +
            '<span class="producto__price" id="producto-price">' + money(v.precio) + ' <small>MXN</small></span>' +
            '<button type="button" class="btn" id="producto-add"' + (estaAgotado ? " disabled" : "") + '>' + (estaAgotado ? "Agotado" : "Agregar al carrito") + '</button>' +
          '</div>' +
          '<form class="notify" id="producto-notify"' + (estaAgotado ? "" : " hidden") + '>' +
            '<input type="text" class="notify__input" id="producto-notify-input" placeholder="Tu correo o WhatsApp" aria-label="Tu correo o WhatsApp para avisarte cuando ' + esc(p.nombre) + ' esté disponible">' +
            '<button type="submit" class="btn btn--sm btn--ghost">Avisarme</button>' +
          '</form>' +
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
      '</section>' +
      relacionadosHTML(p);

    var sel = $("#producto-conc"); if (sel) sel.addEventListener("change", function () { variantIndex = parseInt(sel.value, 10) || 0; render(); });
    var addBtn = $("#producto-add"); if (addBtn) addBtn.addEventListener("click", function () {
      if (window.PMX && window.PMX.agregarPorIndice) window.PMX.agregarPorIndice(p.sku, variantIndex);
    });
    var notifyForm = $("#producto-notify"); if (notifyForm) notifyForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var input = $("#producto-notify-input");
      if (window.PMX && window.PMX.avisarDisponibilidad && window.PMX.avisarDisponibilidad(p.nombre, v.mg, input.value)) input.value = "";
    });
    var favBtn = $("#producto-fav"); if (favBtn) favBtn.addEventListener("click", function () {
      if (!(window.PMX && window.PMX.toggleFavorito)) return;
      var on = window.PMX.toggleFavorito(p.sku);
      favBtn.setAttribute("aria-pressed", on ? "true" : "false");
      favBtn.innerHTML = window.PMX.heartSVG(on);
    });
    var compareChk = $("#producto-compare"); if (compareChk) compareChk.addEventListener("change", function () {
      if (!(window.PMX && window.PMX.toggleComparar)) return;
      compareChk.checked = window.PMX.toggleComparar(p.sku);
    });
  }

  function init() {
    var sku = skuDeURL();
    producto = sku ? buscarProducto(sku) : null;
    render();
    if (producto) {
      pintarSEO(producto);
      if (window.PMX && window.PMX.trackEvent) {
        var v0 = producto.variantes[0] || {};
        window.PMX.trackEvent("view_item", { currency: CFG.moneda || "MXN", value: v0.precio,
          items: [{ item_id: producto.sku, item_name: producto.nombre, item_variant: v0.mg, price: v0.precio, quantity: 1 }] });
      }
    }
    // Cuando Shopify resuelve disponibilidad (evento disparado por store.js),
    // se repinta para reflejar "Agotado" si corresponde.
    document.addEventListener("pmx:shopify-ready", render);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
