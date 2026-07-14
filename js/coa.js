/* ============================================================================
   CENTRO DE CERTIFICADOS (COA)  ·  BioSíntesis MX
   ----------------------------------------------------------------------------
   NO genera ni muestra datos de pureza/lote/fechas inventados. Solo arma una
   solicitud (correo/WhatsApp) con el producto y, si lo indica el cliente, el
   número de lote — el COA real se envía por esos canales.
   ========================================================================== */
(function () {
  "use strict";
  var CFG = window.CONFIG || {};
  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function productos() { return (window.PMX && window.PMX.products()) || window.CATALOGO || []; }

  function opciones() {
    var sel = $("coa-select"); if (!sel) return;
    var actual = sel.value;
    var html = ['<option value="">Selecciona un producto…</option>'];
    productos().forEach(function (p) {
      (p.variantes || []).forEach(function (v, i) {
        html.push('<option value="' + esc(p.sku) + '|' + i + '">' + esc(p.nombre) + " — " + esc(v.mg) + '</option>');
      });
    });
    sel.innerHTML = html.join("");
    if (actual) sel.value = actual;
  }

  function indexOfVariant(p, v) {
    var idx = -1;
    (p.variantes || []).forEach(function (vv, i) { if (vv === v) idx = i; });
    return idx;
  }

  function renderResult(p, v, loteManual) {
    var out = $("coa-result"); if (!out) return;
    var li = p ? ((window.PMX && window.PMX.lineaInfo(p.linea)) || { nombre: "General" }) : null;
    var desc = p ? (esc(p.nombre) + (v && v.mg ? " " + esc(v.mg) : "")) : "";
    var loteTxt = loteManual ? esc(loteManual.trim()) : "";
    var subject = "Solicitud de COA" + (desc ? " — " + desc : "");
    var bodyLines = ["Hola, quisiera solicitar el certificado de análisis (COA):"];
    if (desc) bodyLines.push("Producto: " + desc);
    if (loteTxt) bodyLines.push("Número de lote: " + loteTxt);
    var bodyTxt = bodyLines.join("\n");
    var mailHref = CFG.email ? "mailto:" + CFG.email + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(bodyTxt) : "";
    var waText = "Solicito COA" + (desc ? " de " + desc : "") + (loteTxt ? " (lote " + loteTxt + ")" : "");
    var waHref = CFG.whatsapp ? "https://wa.me/" + CFG.whatsapp + "?text=" + encodeURIComponent(waText) : "";

    out.innerHTML =
      '<div class="coa-card">' +
        '<div class="coa-card__head">' +
          '<div class="coa-card__brand"><img src="assets/logo.svg" alt="">' +
            '<div><h3>' + (desc || "Solicitud de certificado") + '</h3>' +
            (li ? '<div class="coa-card__sub">' + esc(li.nombre) + '</div>' : '') +
            '</div>' +
          '</div>' +
        '</div>' +
        '<p class="coa-card__note">Cada lote cuenta con su certificado de análisis (pureza por HPLC, aspecto y fechas de fabricación/vencimiento). ' +
          (loteTxt
            ? 'Indicaste el lote <strong>' + loteTxt + '</strong> — te lo enviamos por correo o WhatsApp.'
            : 'Solicítalo por correo o WhatsApp; si ya tienes el número de lote de tu vial, inclúyelo para agilizar la respuesta.') +
        '</p>' +
        '<div class="coa-card__actions">' +
          (mailHref ? '<a class="btn btn--sm" href="' + mailHref + '">Solicitar por correo</a>' : '') +
          (waHref ? '<a class="btn btn--sm btn--ghost" href="' + waHref + '" target="_blank" rel="noopener noreferrer">Solicitar por WhatsApp</a>' : '') +
          (p ? '<button class="btn btn--sm btn--ghost" id="coa-add">Agregar al carrito</button>' : '') +
        '</div>' +
      '</div>';
    var ab = $("coa-add"); if (ab && p) ab.addEventListener("click", function () {
      if (window.PMX && window.PMX.agregarPorIndice) window.PMX.agregarPorIndice(p.sku, indexOfVariant(p, v));
    });
  }

  function seleccionActual() {
    var sel = $("coa-select"); if (!sel || !sel.value) return null;
    var parts = sel.value.split("|");
    var sku = parts[0], i = parseInt(parts[1], 10);
    var p = productos().filter(function (x) { return String(x.sku) === sku; })[0];
    if (!p) return null;
    var v = p.variantes[i]; if (!v) return null;
    return { p: p, v: v };
  }

  function buscarPorSelect() {
    var sel = seleccionActual(); if (!sel) return;
    renderResult(sel.p, sel.v, ($("coa-lote") || {}).value);
  }

  function buscarPorLote() {
    var inp = $("coa-lote");
    var lote = inp ? inp.value.trim() : "";
    var sel = seleccionActual();
    if (!sel && !lote) return;
    if (sel) { renderResult(sel.p, sel.v, lote); return; }
    renderResult(null, null, lote);
  }

  function init() {
    if (!$("coas")) return;
    opciones();
    document.addEventListener("pmx:ready", opciones);
    var sel = $("coa-select"); if (sel) sel.addEventListener("change", buscarPorSelect);
    var btn = $("coa-buscar-lote"); if (btn) btn.addEventListener("click", buscarPorLote);
    var inp = $("coa-lote"); if (inp) inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); buscarPorLote(); } });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
