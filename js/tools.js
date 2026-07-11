/* ============================================================================
   HERRAMIENTAS DE LABORATORIO  ·  BioSíntesis MX
   ----------------------------------------------------------------------------
   Calculadora de RECONSTITUCIÓN (aritmética de laboratorio) + vista animada
   de jeringa U-100. NO es una recomendación de dosis ni una guía de uso en
   humanos: solo calcula concentración, volumen y duración a partir de los
   valores que TÚ ingreses.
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

  /* ---------- Jeringa animada (SVG) ---------- */
  var BARREL_X = 60, BARREL_W = 280, BARREL_Y = 30, BARREL_H = 40;
  var syrCurrent = 0, syrTimer = null;

  function renderSyringeSVG() {
    var ticks = "";
    for (var u = 0; u <= 100; u += 10) {
      var x = BARREL_X + (u / 100) * BARREL_W;
      var major = (u % 50 === 0);
      ticks += '<line x1="' + x + '" y1="' + BARREL_Y + '" x2="' + x + '" y2="' + (BARREL_Y + (major ? 15 : 9)) + '" stroke="#94a3b8" stroke-width="1.3"/>';
      if (u % 20 === 0) ticks += '<text x="' + x + '" y="' + (BARREL_Y + 28) + '" font-size="9.5" text-anchor="middle" fill="#6B7280" font-family="Segoe UI, Arial">' + u + '</text>';
    }
    return '' +
    '<svg viewBox="0 0 400 96" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Jeringa U-100">' +
      '<defs><linearGradient id="syrGlass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#eef2f7"/></linearGradient></defs>' +
      '<line x1="8" y1="' + (BARREL_Y + BARREL_H / 2) + '" x2="' + BARREL_X + '" y2="' + (BARREL_Y + BARREL_H / 2) + '" stroke="#94a3b8" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M' + (BARREL_X - 9) + ' ' + (BARREL_Y + 6) + ' L' + BARREL_X + ' ' + BARREL_Y + ' L' + BARREL_X + ' ' + (BARREL_Y + BARREL_H) + ' L' + (BARREL_X - 9) + ' ' + (BARREL_Y + BARREL_H - 6) + ' Z" fill="#cbd5e1"/>' +
      '<rect x="' + BARREL_X + '" y="' + BARREL_Y + '" width="' + BARREL_W + '" height="' + BARREL_H + '" rx="8" fill="url(#syrGlass)" stroke="#cbd5e1" stroke-width="2"/>' +
      '<rect id="syr-fill" x="' + BARREL_X + '" y="' + (BARREL_Y + 3) + '" width="0" height="' + (BARREL_H - 6) + '" rx="5" fill="#00B8C4" opacity="0.75"/>' +
      ticks +
      '<g id="syr-plunger" transform="translate(' + BARREL_X + ' 0)">' +
        '<rect x="-3" y="' + (BARREL_Y - 2) + '" width="6" height="' + (BARREL_H + 4) + '" fill="#64748B" rx="2"/>' +
        '<rect x="-2" y="' + (BARREL_Y + BARREL_H / 2 - 3) + '" width="58" height="6" fill="#94a3b8" rx="3"/>' +
        '<rect x="50" y="' + (BARREL_Y + 4) + '" width="10" height="' + (BARREL_H - 8) + '" fill="#64748B" rx="3"/>' +
      '</g>' +
    '</svg>';
  }

  function updateSyringe(targetUnits) {
    var fillEl = $("syr-fill"), plungerEl = $("syr-plunger"), label = $("syringe-units");
    if (!fillEl || !plungerEl) return;
    var target = Math.max(0, Math.min(100, targetUnits || 0));
    var start = syrCurrent;
    var duration = 450;
    if (label) label.textContent = nfmt(targetUnits || 0, 1) + " U";
    if (syrTimer) { clearInterval(syrTimer); syrTimer = null; }
    var startTs = Date.now();
    syrTimer = setInterval(function () {
      var p = Math.min(1, (Date.now() - startTs) / duration);
      var eased = 1 - Math.pow(1 - p, 3);
      var val = start + (target - start) * eased;
      var px = (val / 100) * BARREL_W;
      fillEl.setAttribute("width", px.toFixed(1));
      plungerEl.setAttribute("transform", "translate(" + (BARREL_X + px).toFixed(1) + " 0)");
      if (p >= 1) { clearInterval(syrTimer); syrTimer = null; syrCurrent = target; }
    }, 16);
  }

  /* ---------- Cálculo ---------- */
  function calcular() {
    var out = $("calc-out");
    if (!out) return;
    var mg = parseFloat(($("calc-mg") || {}).value);       // mg de péptido en el vial
    var ml = parseFloat(($("calc-ml") || {}).value);       // mL de agua añadida
    var dose = parseFloat(($("calc-dose") || {}).value);   // objetivo en mcg (opcional)
    var freq = parseFloat(($("calc-freq") || {}).value);   // veces por semana (opcional)

    if (!(mg > 0) || !(ml > 0)) {
      out.innerHTML = '<p class="calc__hint">Ingresa la <b>cantidad del vial (mg)</b> y el <b>agua (mL)</b> para calcular la concentración.</p>';
      updateSyringe(0);
      return;
    }
    var mgml = mg / ml;
    var mcgml = mgml * 1000;

    var rows =
      row("Concentración", nfmt(mgml, 3) + " mg/mL") +
      row("Concentración", nfmt(mcgml, 0) + " mcg/mL");

    var units = 0;
    if (dose > 0) {
      var volMl = dose / mcgml;      // mL para la medida objetivo
      units = volMl * 100;           // jeringa de insulina U-100 (1 mL = 100 U)
      var totalDoses = (mg * 1000) / dose;
      rows += '<div class="calc__sep"></div>' +
        row("Volumen por medida", nfmt(volMl, 3) + " mL") +
        row("En jeringa U-100", "≈ " + nfmt(units, 1) + " unidades", true) +
        row("Medidas por vial", nfmt(Math.floor(totalDoses), 0));

      if (units > 100) {
        rows += '<div class="calc__warn">Esta medida excede una jeringa U-100 (100 unidades) — necesitarías dividirla en más de una aplicación.</div>';
      }
      if (freq > 0) {
        var weeks = totalDoses / freq;
        rows += row("Duración estimada del vial", nfmt(weeks, 1) + " semanas (~" + nfmt(weeks * 7, 0) + " días)");
      }
    }
    out.innerHTML = rows;
    updateSyringe(units);
  }

  function init() {
    var s = $("syringe");
    if (s) { s.innerHTML = renderSyringeSVG(); }
    var ids = ["calc-mg", "calc-ml", "calc-dose", "calc-freq"];
    var any = false;
    ids.forEach(function (id) { var el = $(id); if (el) { el.addEventListener("input", calcular); any = true; } });
    if (any) calcular();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
