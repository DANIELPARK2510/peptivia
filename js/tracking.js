/* ============================================================================
   RASTREO DE PEDIDO  ·  BioSíntesis MX
   ----------------------------------------------------------------------------
   Este sitio no tiene backend propio: el rastreo real llega por correo desde
   Shopify en cuanto se genera la guía. Esta herramienta solo abre la página
   de la paquetería con tu número (cuando el patrón de URL es estable) o te
   lleva a la página de la paquetería con el número copiado al portapapeles.
   ========================================================================== */
(function () {
  "use strict";
  function $(id) { return document.getElementById(id); }
  var CFG = window.CONFIG || {};

  var CARRIERS = {
    dhl:      { label: "DHL",   url: function (n) { return "https://www.dhl.com/mx-es/home/tracking.html?tracking-id=" + encodeURIComponent(n); } },
    fedex:    { label: "FedEx", url: function (n) { return "https://www.fedex.com/fedextrack/?trknbr=" + encodeURIComponent(n); } },
    ups:      { label: "UPS",   url: function (n) { return "https://www.ups.com/track?loc=es_MX&tracknum=" + encodeURIComponent(n); } },
    estafeta: { label: "Estafeta",          url: null },
    correos:  { label: "Correos de México", url: null },
    redpack:  { label: "Redpack",           url: null },
    paquetexpress: { label: "Paquetexpress", url: null }
  };
  var HOMEPAGE = {
    estafeta: "https://www.estafeta.com/Rastreo",
    correos: "https://www.correosdemexico.gob.mx/SSLServicios/ConsultaEnvios/Consulta.aspx",
    redpack: "https://www.redpack.com.mx/rastreo/",
    paquetexpress: "https://rastreo.paquetexpress.com.mx/"
  };

  function copiar(texto) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(texto).catch(function () {});
    }
  }

  function rastrear() {
    var sel = $("track-carrier"); var inp = $("track-num"); var out = $("track-result");
    if (!sel || !inp) return;
    var num = inp.value.trim();
    if (!num) { if (out) out.textContent = "Escribe tu número de guía."; return; }
    var carrier = CARRIERS[sel.value]; if (!carrier) return;
    if (carrier.url) {
      window.open(carrier.url(num), "_blank", "noopener,noreferrer");
      if (out) out.textContent = "Abriendo el rastreo de " + carrier.label + " en una nueva pestaña…";
    } else {
      copiar(num);
      window.open(HOMEPAGE[sel.value], "_blank", "noopener,noreferrer");
      if (out) out.textContent = "Copiamos tu número de guía (" + num + "). Pégalo en la página de " + carrier.label + " que se abrió en una nueva pestaña.";
    }
  }

  function verPedidos() {
    var SHOP = CFG.shopify || {};
    var out = $("track-result");
    if (SHOP.dominio) {
      window.open("https://" + SHOP.dominio + "/account", "_blank", "noopener,noreferrer");
    } else if (out) {
      out.textContent = "Aún no hay un método de pago conectado. Revisa el correo de confirmación de tu pedido para ver el enlace de rastreo.";
    }
  }

  function init() {
    if (!$("rastreo")) return;
    var btn = $("track-btn"); if (btn) btn.addEventListener("click", rastrear);
    var inp = $("track-num"); if (inp) inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); rastrear(); } });
    var acc = $("track-account"); if (acc) acc.addEventListener("click", verPedidos);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
