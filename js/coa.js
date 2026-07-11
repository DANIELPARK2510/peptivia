/* ============================================================================
   CENTRO DE CERTIFICADOS (COA)  ·  BioSíntesis MX
   ----------------------------------------------------------------------------
   Genera un certificado de análisis DE EJEMPLO por producto/concentración,
   de forma determinista (mismo producto = mismo folio siempre).
   ⚠️ Son certificados ILUSTRATIVOS para maquetar el sitio. Sustitúyelos por
      tus COA reales (PDF/imagen por lote) antes de operar.
   ========================================================================== */
(function () {
  "use strict";
  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function hash(str) {
    var h = 0;
    for (var i = 0; i < str.length; i++) { h = (h * 31 + str.charCodeAt(i)) >>> 0; }
    return h;
  }
  function pad(n) { return n < 10 ? "0" + n : "" + n; }
  var MESES = ["ene","feb","mar","abr","may","jun","jul","ago","sep","oct","nov","dic"];
  function fmtDate(d) { return pad(d.getDate()) + " " + MESES[d.getMonth()] + " " + d.getFullYear(); }

  function coaFor(sku, mg) {
    var seed = hash(sku + "|" + mg);
    var pureza = (98 + (seed % 190) / 100).toFixed(2);
    var lote = "PMX-" + sku + "-" + (1000 + (seed % 8999));
    var base = new Date(2026, 0, 1);
    base.setDate(base.getDate() + (seed % 200));
    var venc = new Date(base.getTime());
    venc.setMonth(venc.getMonth() + 24);
    return {
      lote: lote,
      pureza: pureza,
      metodo: (seed % 2 === 0) ? "HPLC-UV" : "HPLC-MS",
      fabricacion: fmtDate(base),
      vencimiento: fmtDate(venc),
      aspecto: "Polvo liofilizado blanco",
      endotoxinas: "< 0.5 EU/mg",
      solubilidad: "Soluble en agua bacteriostática"
    };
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

  function renderResult(p, v) {
    var out = $("coa-result"); if (!out) return;
    var c = coaFor(p.sku, v.mg);
    var li = (window.PMX && window.PMX.lineaInfo(p.linea)) || { nombre: "General", color: "#00B8C4" };
    out.innerHTML =
      '<div class="coa-card coa-print-area">' +
        '<div class="coa-card__head">' +
          '<div class="coa-card__brand"><img src="assets/logo.svg" alt=""><div><h3>' + esc(p.nombre) + '</h3><div class="coa-card__sub">' + esc(v.mg) + ' · ' + esc(li.nombre) + '</div></div></div>' +
          '<span class="coa-card__status">Vigente</span>' +
        '</div>' +
        '<div class="coa-grid">' +
          '<div><span>Lote</span><strong>' + esc(c.lote) + '</strong></div>' +
          '<div><span>Pureza (' + esc(c.metodo) + ')</span><strong>' + esc(c.pureza) + '%</strong></div>' +
          '<div><span>Fecha de fabricación</span><strong>' + esc(c.fabricacion) + '</strong></div>' +
          '<div><span>Fecha de vencimiento</span><strong>' + esc(c.vencimiento) + '</strong></div>' +
          '<div><span>Aspecto</span><strong>' + esc(c.aspecto) + '</strong></div>' +
          '<div><span>Endotoxinas</span><strong>' + esc(c.endotoxinas) + '</strong></div>' +
        '</div>' +
        '<p class="coa-card__note">Certificado de ejemplo generado para fines de maquetación del sitio. Uso exclusivo para investigación de laboratorio — no constituye garantía de calidad farmacéutica ni es apto para uso humano.</p>' +
        '<div class="coa-card__actions">' +
          '<button class="btn btn--sm" id="coa-print">Imprimir / Guardar PDF</button>' +
          '<button class="btn btn--sm btn--ghost" id="coa-add">Agregar al carrito</button>' +
        '</div>' +
      '</div>';
    var pb = $("coa-print"); if (pb) pb.addEventListener("click", function () {
      document.body.classList.add("printing-coa");
      window.print();
      setTimeout(function () { document.body.classList.remove("printing-coa"); }, 300);
    });
    var ab = $("coa-add"); if (ab) ab.addEventListener("click", function () {
      if (window.PMX && window.PMX.agregarPorIndice) window.PMX.agregarPorIndice(p.sku, indexOfVariant(p, v));
    });
  }

  function buscarPorSelect() {
    var sel = $("coa-select"); if (!sel || !sel.value) return;
    var parts = sel.value.split("|");
    var sku = parts[0], i = parseInt(parts[1], 10);
    var p = productos().filter(function (x) { return String(x.sku) === sku; })[0];
    if (!p) return;
    var v = p.variantes[i]; if (!v) return;
    renderResult(p, v);
    var lote = $("coa-lote"); if (lote) lote.value = "";
  }

  function buscarPorLote() {
    var inp = $("coa-lote"); if (!inp || !inp.value.trim()) return;
    var q = inp.value.trim().toUpperCase();
    var lista = productos();
    for (var pi = 0; pi < lista.length; pi++) {
      var p = lista[pi];
      for (var vi = 0; vi < (p.variantes || []).length; vi++) {
        var v = p.variantes[vi];
        var c = coaFor(p.sku, v.mg);
        if (c.lote.toUpperCase() === q) {
          renderResult(p, v);
          var sel = $("coa-select"); if (sel) sel.value = p.sku + "|" + vi;
          return;
        }
      }
    }
    var out = $("coa-result");
    if (out) out.innerHTML = '<p class="coa-hint">No encontramos ese número de lote. Verifica que esté escrito tal como aparece en la etiqueta del vial (ej. PMX-TR-1234).</p>';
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
