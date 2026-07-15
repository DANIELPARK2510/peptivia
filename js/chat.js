/* ============================================================================
   CHAT EN VIVO — carga condicional
   ----------------------------------------------------------------------------
   Si no hay un scriptSrc configurado en js/config.js, este archivo no hace
   nada. Recuerda: además de pegar la URL en config.js, hay que agregar el
   dominio del proveedor a la Content-Security-Policy de cada página (ver
   el comentario grande en config.js → chatWidget).
   ========================================================================== */
(function () {
  var CFG = window.CONFIG || {};
  var src = CFG.chatWidget && CFG.chatWidget.scriptSrc;
  if (!src) return;

  var s = document.createElement("script");
  s.async = true;
  s.src = src;
  document.head.appendChild(s);
})();
