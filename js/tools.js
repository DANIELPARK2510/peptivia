/* ============================================================================
   HERRAMIENTAS DE LABORATORIO  ·  BioSíntesis MX
   ----------------------------------------------------------------------------
   Calculadora de RECONSTITUCIÓN: solo aritmética de concentración (mg/mL,
   mcg/mL) a partir de los mg del vial y el agua añadida. NO calcula dosis,
   unidades de jeringa ni frecuencia de aplicación — no es una recomendación
   de uso en humanos ni animales.
   ========================================================================== */
(function () {
  "use strict";
  function $(id) { return document.getElementById(id); }

  function nfmt(n, d) {
    if (!isFinite(n)) return "—";
    return new Intl.NumberFormat("es-MX", { maximumFractionDigits: d }).format(n);
  }
  function row(k, v, hi) {
    return '<div class="calc__row"><span>' + k + '</span><strong' + (hi ? ' class="hi"' : '') + '>' + v + '</strong></div>';
  }

  function calcular() {
    var out = $("calc-out");
    if (!out) return;
    var mg = parseFloat(($("calc-mg") || {}).value);   // mg de péptido en el vial
    var ml = parseFloat(($("calc-ml") || {}).value);   // mL de agua añadida

    if (!(mg > 0) || !(ml > 0)) {
      out.innerHTML = '<p class="calc__hint">Ingresa la <b>cantidad del vial (mg)</b> y el <b>agua (mL)</b> para calcular la concentración.</p>';
      return;
    }
    var mgml = mg / ml;
    var mcgml = mgml * 1000;

    out.innerHTML =
      row("Concentración", nfmt(mgml, 3) + " mg/mL", true) +
      row("Concentración", nfmt(mcgml, 0) + " mcg/mL");
  }

  function init() {
    var ids = ["calc-mg", "calc-ml"];
    var any = false;
    ids.forEach(function (id) { var el = $(id); if (el) { el.addEventListener("input", calcular); any = true; } });
    if (any) calcular();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
