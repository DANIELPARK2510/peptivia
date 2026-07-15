/* ============================================================================
   ANALÍTICA (Google Analytics 4) — carga condicional
   ----------------------------------------------------------------------------
   Si no hay un ID de medición configurado en js/config.js, este archivo no
   hace nada: no se carga ningún script externo ni se coloca ninguna cookie.
   ========================================================================== */
(function () {
  var CFG = window.CONFIG || {};
  var id = CFG.analytics && CFG.analytics.ga4MeasurementId;
  if (!id) return;

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = gtag;
  gtag("js", new Date());
  gtag("config", id);

  var s = document.createElement("script");
  s.async = true;
  s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(id);
  document.head.appendChild(s);
})();
