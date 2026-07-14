/* ============================================================================
   GENERADORES DE IMAGEN (SVG paramétrico)  ·  BioSíntesis MX
   ----------------------------------------------------------------------------
   Sistema visual consistente: cambia nombre, iniciales, concentración y color
   de categoría; el diseño se mantiene. Estilo farmacéutico premium.
     window.renderVial(o)         -> vial de vidrio con etiqueta
     window.renderBox(o)          -> caja de empaque
     window.renderLabelAnatomy()  -> infografía de la etiqueta
   o = { name, initials, mg, vials, color, catName, uid }
   ========================================================================== */
(function () {
  "use strict";

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function shade(hex, p) { // p<0 oscurece, p>0 aclara
    var h = String(hex || "#00B8C4").replace("#", "");
    if (h.length === 3) h = h[0]+h[0]+h[1]+h[1]+h[2]+h[2];
    var r = parseInt(h.slice(0,2),16), g = parseInt(h.slice(2,4),16), b = parseInt(h.slice(4,6),16);
    function c(x){ return Math.max(0, Math.min(255, Math.round(x + 255*p))); }
    return "rgb(" + c(r) + "," + c(g) + "," + c(b) + ")";
  }

  /* --------- VIAL premium (diseño elegido por el panel de diseño) --------- */
  window.renderVial = function (o) {
    o = o || {};
    var uid = esc(o.uid == null ? "v" + Math.floor((o.mg||"").length*7 + (o.name||"").length*13 + 1) : o.uid);
    var craw = String(o.color == null ? "" : o.color).trim();
    var color;
    if (/^#[0-9a-fA-F]{3,8}$/.test(craw)) color = craw;
    else if (/^[a-zA-Z]{3,20}$/.test(craw)) color = craw;
    else color = "#2F80ED";
    color = esc(color);

    var initials = esc(String(o.initials || "").toUpperCase().slice(0, 4));
    var nameRaw = String(o.name || "");
    var name = esc(nameRaw);
    var nameFs = nameRaw.length > 24 ? 11 : (nameRaw.length > 18 ? 13 : (nameRaw.length > 12 ? 15.5 : 19));
    var doseRaw = String(o.mg == null ? "" : o.mg).trim();
    if (/^[\d.]+$/.test(doseRaw)) doseRaw += " mg";   // solo números puros -> agrega mg
    var doseFs = doseRaw.length > 10 ? 15 : (doseRaw.length > 6 ? 19 : 24);
    var dose = esc(doseRaw);
    var vials = esc(o.vials == null ? "" : o.vials);
    var catName = esc(String(o.catName || "").toUpperCase());
    var NAVY = "#143D73", TXT = "#1F2937", SUB = "#6B7280";
    var vialWord = (String(o.vials) === "1") ? " Sterile Lyophilized Vial" : " Sterile Lyophilized Vials";

    return '' +
    '<svg viewBox="0 0 420 520" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + name + ' ' + dose + '" font-family="Segoe UI, Arial, sans-serif">' +
      '<defs>' +
        '<radialGradient id="studio-'+uid+'" cx="50%" cy="40%" r="78%"><stop offset="0" stop-color="#FFFFFF"/><stop offset="0.7" stop-color="#F6F8FC"/><stop offset="1" stop-color="#EBEFF5"/></radialGradient>' +
        '<linearGradient id="glass-'+uid+'" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#D6DEE9"/><stop offset="0.12" stop-color="#FBFDFF"/><stop offset="0.32" stop-color="#E9F0F8"/><stop offset="0.5" stop-color="#FFFFFF"/><stop offset="0.68" stop-color="#E6EDF6"/><stop offset="0.88" stop-color="#F6F9FC"/><stop offset="1" stop-color="#D2DBE7"/></linearGradient>' +
        '<linearGradient id="liquid-'+uid+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F0FBFC" stop-opacity="0.55"/><stop offset="1" stop-color="#D2ECEF" stop-opacity="0.8"/></linearGradient>' +
        '<linearGradient id="metal-'+uid+'" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#B4B9C2"/><stop offset="0.1" stop-color="#EDEFF3"/><stop offset="0.24" stop-color="#C2C7D0"/><stop offset="0.42" stop-color="#F7F9FB"/><stop offset="0.56" stop-color="#ABB1BB"/><stop offset="0.74" stop-color="#E6E9EE"/><stop offset="0.9" stop-color="#BEC3CC"/><stop offset="1" stop-color="#969CA6"/></linearGradient>' +
        '<linearGradient id="label-'+uid+'" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#E7EBF1"/><stop offset="0.08" stop-color="#FFFFFF"/><stop offset="0.92" stop-color="#FFFFFF"/><stop offset="1" stop-color="#E2E7EE"/></linearGradient>' +
        '<linearGradient id="capgloss-'+uid+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF" stop-opacity="0.5"/><stop offset="0.5" stop-color="#FFFFFF" stop-opacity="0"/><stop offset="1" stop-color="#000000" stop-opacity="0.18"/></linearGradient>' +
        '<radialGradient id="sh-'+uid+'" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#25324A" stop-opacity="0.30"/><stop offset="0.55" stop-color="#25324A" stop-opacity="0.16"/><stop offset="1" stop-color="#25324A" stop-opacity="0"/></radialGradient>' +
        '<clipPath id="body-'+uid+'"><path d="M176 122 L176 140 C176 168 128 170 123 184 L123 438 Q123 452 137 452 L283 452 Q297 452 297 438 L297 184 C292 170 244 168 244 140 L244 122 Z"/></clipPath>' +
        '<clipPath id="lbl-'+uid+'"><rect x="126" y="198" width="168" height="216" rx="7"/></clipPath>' +
      '</defs>' +

      '<rect x="0" y="0" width="420" height="520" fill="url(#studio-'+uid+')"/>' +
      '<ellipse cx="211" cy="472" rx="120" ry="22" fill="url(#sh-'+uid+')"/>' +

      '<path d="M176 122 L176 140 C176 168 128 170 123 184 L123 438 Q123 452 137 452 L283 452 Q297 452 297 438 L297 184 C292 170 244 168 244 140 L244 122 Z" fill="url(#glass-'+uid+')"/>' +

      '<g clip-path="url(#body-'+uid+')">' +
        '<rect x="118" y="196" width="184" height="262" fill="url(#liquid-'+uid+')"/>' +
        '<ellipse cx="210" cy="196" rx="90" ry="7" fill="#FFFFFF" opacity="0.5"/>' +
        '<rect x="124" y="150" width="5" height="300" fill="#FFFFFF" opacity="0.55"/>' +
        '<rect x="132" y="150" width="10" height="300" rx="5" fill="#FFFFFF" opacity="0.3"/>' +
        '<ellipse cx="172" cy="166" rx="19" ry="8" fill="#FFFFFF" opacity="0.5"/>' +
        '<rect x="290" y="150" width="6" height="300" fill="#143D73" opacity="0.06"/>' +
      '</g>' +

      '<path d="M176 122 L176 140 C176 168 128 170 123 184 L123 438 Q123 452 137 452 L283 452 Q297 452 297 438 L297 184 C292 170 244 168 244 140 L244 122 Z" fill="none" stroke="#143D73" stroke-opacity="0.16" stroke-width="1"/>' +

      '<g>' +
        '<rect x="167" y="103" width="86" height="34" rx="3" fill="url(#metal-'+uid+')"/>' +
        '<rect x="167" y="109" width="86" height="1.4" fill="#FFFFFF" opacity="0.55"/>' +
        '<rect x="167" y="118" width="86" height="1.4" fill="#5B6270" opacity="0.35"/>' +
        '<rect x="167" y="127" width="86" height="1.4" fill="#5B6270" opacity="0.35"/>' +
        '<rect x="165" y="99" width="90" height="7" rx="3" fill="url(#metal-'+uid+')"/>' +
        '<rect x="165" y="99" width="90" height="2" rx="1" fill="#FFFFFF" opacity="0.5"/>' +
      '</g>' +

      '<g>' +
        '<path d="M178 105 L178 80 C178 63 242 63 242 80 L242 105 Z" fill="'+color+'"/>' +
        '<path d="M178 105 L178 80 C178 63 242 63 242 80 L242 105 Z" fill="url(#capgloss-'+uid+')"/>' +
        '<ellipse cx="210" cy="80" rx="32" ry="10" fill="'+color+'"/>' +
        '<ellipse cx="210" cy="80" rx="32" ry="10" fill="#FFFFFF" opacity="0.14"/>' +
        '<ellipse cx="210" cy="79" rx="15" ry="5" fill="#000000" opacity="0.12"/>' +
        '<ellipse cx="199" cy="76" rx="12" ry="4" fill="#FFFFFF" opacity="0.4"/>' +
      '</g>' +

      '<g clip-path="url(#lbl-'+uid+')">' +
        '<rect x="126" y="198" width="168" height="216" fill="url(#label-'+uid+')"/>' +
        '<line x1="149" y1="226" x2="271" y2="226" stroke="#E4E7EC" stroke-width="1"/>' +
        '<text x="210" y="266" text-anchor="middle" font-size="38" font-weight="700" letter-spacing="1.5" fill="'+NAVY+'">'+initials+'</text>' +
        '<text x="210" y="294" text-anchor="middle" font-size="'+nameFs+'" font-weight="600" fill="'+TXT+'">'+name+'</text>' +
        '<text x="210" y="324" text-anchor="middle" font-size="'+doseFs+'" font-weight="700" fill="'+NAVY+'">'+dose+'</text>' +
        '<text x="210" y="349" text-anchor="middle" font-size="11" fill="'+SUB+'">'+vials+vialWord+'</text>' +
        '<text x="210" y="366" text-anchor="middle" font-size="9.5" letter-spacing="0.5" fill="'+SUB+'">Premium Peptide</text>' +
        '<line x1="149" y1="378" x2="271" y2="378" stroke="#E4E7EC" stroke-width="1"/>' +
        '<rect x="126" y="386" width="168" height="28" fill="'+color+'"/>' +
        '<rect x="126" y="386" width="168" height="1.5" fill="#FFFFFF" opacity="0.25"/>' +
        (catName ? '<text x="210" y="404" text-anchor="middle" font-size="9" font-weight="600" letter-spacing="1.5" fill="#FFFFFF" opacity="0.92">'+catName+'</text>' : '') +
      '</g>' +
    '</svg>';
  };

  /* --------- VIAL GENÉRICO por categoría (previsualización) ---------
     Frasco de vidrio con tapa plateada y banda de color de la línea + logo.
     No lleva el nombre/dosis del producto: eso se revela en la tarjeta que
     aparece detrás al pasar el cursor (ver .card__reveal en styles.css).
     o = { color, catName, en, uid } */
  window.renderVialGenerico = function (o) {
    o = o || {};
    var uid = esc(o.uid == null ? "g" : ("g" + o.uid));
    var craw = String(o.color == null ? "" : o.color).trim();
    var color;
    if (/^#[0-9a-fA-F]{3,8}$/.test(craw)) color = craw;
    else if (/^[a-zA-Z]{3,20}$/.test(craw)) color = craw;
    else color = "#2F80ED";
    color = esc(color);
    var catRaw = String(o.catName || "");
    var cat = esc(catRaw.toUpperCase());
    var catFs = catRaw.length > 12 ? 15 : (catRaw.length > 9 ? 18 : 21);
    var en = esc(String(o.en || "").toUpperCase());
    var pillW = en ? Math.min(150, en.length * 7 + 24) : 0;
    var pillX = 210 - pillW / 2;
    var NAVY = "#143D73", SUB = "#6B7280";
    var BODY = "M176 122 L176 140 C176 168 128 170 123 184 L123 438 Q123 452 137 452 L283 452 Q297 452 297 438 L297 184 C292 170 244 168 244 140 L244 122 Z";

    return '' +
    '<svg viewBox="0 0 420 520" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + cat + '" font-family="Segoe UI, Arial, sans-serif">' +
      '<defs>' +
        '<radialGradient id="studio-'+uid+'" cx="50%" cy="40%" r="78%"><stop offset="0" stop-color="#FFFFFF"/><stop offset="0.7" stop-color="#F6F8FC"/><stop offset="1" stop-color="#EBEFF5"/></radialGradient>' +
        '<linearGradient id="glass-'+uid+'" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#D6DEE9"/><stop offset="0.12" stop-color="#FBFDFF"/><stop offset="0.32" stop-color="#E9F0F8"/><stop offset="0.5" stop-color="#FFFFFF"/><stop offset="0.68" stop-color="#E6EDF6"/><stop offset="0.88" stop-color="#F6F9FC"/><stop offset="1" stop-color="#D2DBE7"/></linearGradient>' +
        '<linearGradient id="liquid-'+uid+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F0FBFC" stop-opacity="0.5"/><stop offset="1" stop-color="#DCE7F0" stop-opacity="0.65"/></linearGradient>' +
        '<linearGradient id="metal-'+uid+'" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#B4B9C2"/><stop offset="0.1" stop-color="#EDEFF3"/><stop offset="0.24" stop-color="#C2C7D0"/><stop offset="0.42" stop-color="#F7F9FB"/><stop offset="0.56" stop-color="#ABB1BB"/><stop offset="0.74" stop-color="#E6E9EE"/><stop offset="0.9" stop-color="#BEC3CC"/><stop offset="1" stop-color="#969CA6"/></linearGradient>' +
        '<linearGradient id="label-'+uid+'" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#E7EBF1"/><stop offset="0.08" stop-color="#FFFFFF"/><stop offset="0.92" stop-color="#FFFFFF"/><stop offset="1" stop-color="#E2E7EE"/></linearGradient>' +
        '<linearGradient id="capgloss-'+uid+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF" stop-opacity="0.6"/><stop offset="0.5" stop-color="#FFFFFF" stop-opacity="0"/><stop offset="1" stop-color="#000000" stop-opacity="0.14"/></linearGradient>' +
        '<radialGradient id="sh-'+uid+'" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#25324A" stop-opacity="0.30"/><stop offset="0.55" stop-color="#25324A" stop-opacity="0.16"/><stop offset="1" stop-color="#25324A" stop-opacity="0"/></radialGradient>' +
        '<clipPath id="body-'+uid+'"><path d="'+BODY+'"/></clipPath>' +
        '<clipPath id="lbl-'+uid+'"><rect x="126" y="198" width="168" height="216" rx="7"/></clipPath>' +
      '</defs>' +

      /* fondo transparente (para que la tarjeta de color se vea detrás al hover) */
      '<ellipse cx="211" cy="472" rx="120" ry="22" fill="url(#sh-'+uid+')"/>' +

      '<path d="'+BODY+'" fill="url(#glass-'+uid+')"/>' +
      '<g clip-path="url(#body-'+uid+')">' +
        '<rect x="118" y="196" width="184" height="262" fill="url(#liquid-'+uid+')"/>' +
        '<ellipse cx="210" cy="196" rx="90" ry="7" fill="#FFFFFF" opacity="0.5"/>' +
        '<rect x="124" y="150" width="5" height="300" fill="#FFFFFF" opacity="0.55"/>' +
        '<rect x="132" y="150" width="10" height="300" rx="5" fill="#FFFFFF" opacity="0.3"/>' +
        '<ellipse cx="172" cy="166" rx="19" ry="8" fill="#FFFFFF" opacity="0.5"/>' +
        '<rect x="290" y="150" width="6" height="300" fill="#143D73" opacity="0.06"/>' +
      '</g>' +
      '<path d="'+BODY+'" fill="none" stroke="#143D73" stroke-opacity="0.16" stroke-width="1"/>' +

      /* tapa plateada (crimp + domo) */
      '<g>' +
        '<rect x="167" y="103" width="86" height="34" rx="3" fill="url(#metal-'+uid+')"/>' +
        '<rect x="167" y="109" width="86" height="1.4" fill="#FFFFFF" opacity="0.55"/>' +
        '<rect x="167" y="118" width="86" height="1.4" fill="#5B6270" opacity="0.35"/>' +
        '<rect x="167" y="127" width="86" height="1.4" fill="#5B6270" opacity="0.35"/>' +
        '<rect x="165" y="99" width="90" height="7" rx="3" fill="url(#metal-'+uid+')"/>' +
        '<rect x="165" y="99" width="90" height="2" rx="1" fill="#FFFFFF" opacity="0.5"/>' +
      '</g>' +
      '<g>' +
        '<path d="M178 105 L178 80 C178 63 242 63 242 80 L242 105 Z" fill="url(#metal-'+uid+')"/>' +
        '<path d="M178 105 L178 80 C178 63 242 63 242 80 L242 105 Z" fill="url(#capgloss-'+uid+')"/>' +
        '<ellipse cx="210" cy="80" rx="32" ry="10" fill="#D9DEE6"/>' +
        '<ellipse cx="210" cy="79" rx="15" ry="5" fill="#000000" opacity="0.10"/>' +
        '<ellipse cx="199" cy="76" rx="12" ry="4" fill="#FFFFFF" opacity="0.55"/>' +
      '</g>' +

      /* etiqueta: banda de color + logo, categoría, pureza, RUO */
      '<g clip-path="url(#lbl-'+uid+')">' +
        '<rect x="126" y="198" width="168" height="216" fill="url(#label-'+uid+')"/>' +
        '<rect x="126" y="198" width="168" height="54" fill="'+color+'"/>' +
        '<rect x="126" y="198" width="168" height="1.5" fill="#FFFFFF" opacity="0.22"/>' +
        '<g transform="translate(159 215)">' +
          '<g fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round">' +
            '<path d="M0 14 C5 4 9 4 14 14"/><path d="M0 4 C5 14 9 14 14 4"/>' +
            '<line x1="2.5" y1="7" x2="11.5" y2="7"/><line x1="1.5" y1="9.5" x2="12.5" y2="9.5"/><line x1="3.5" y1="12" x2="10.5" y2="12"/>' +
          '</g>' +
          '<text x="22" y="13" fill="#FFFFFF" font-size="10.5" font-weight="700" letter-spacing="0.2">BioSíntesis MX</text>' +
        '</g>' +
        '<text x="210" y="291" text-anchor="middle" font-size="'+catFs+'" font-weight="800" fill="'+NAVY+'">'+cat+'</text>' +
        (en ? '<rect x="'+pillX+'" y="303" width="'+pillW+'" height="22" rx="11" fill="none" stroke="#D4DAE3" stroke-width="1.4"/>' +
              '<text x="210" y="318" text-anchor="middle" font-size="10" font-weight="700" letter-spacing="1" fill="'+SUB+'">'+en+'</text>' : '') +
        '<line x1="150" y1="344" x2="270" y2="344" stroke="#E4E7EC" stroke-width="1"/>' +
        '<text x="210" y="364" text-anchor="middle" font-size="11" font-weight="600" fill="'+SUB+'">PUREZA ≥ 99% · HPLC</text>' +
        '<text x="210" y="384" text-anchor="middle" font-size="10" letter-spacing="0.5" fill="'+SUB+'">RUO · Solo investigación</text>' +
      '</g>' +
    '</svg>';
  };

  /* --------- caja de empaque --------- */
  window.renderBox = function (o) {
    o = o || {};
    var u = o.uid || "b";
    var color = o.color || "#00B8C4";
    var name = esc(o.name || "");
    var initials = esc((o.initials || "").toUpperCase());
    var mg = esc(o.mg || "");
    var cat = esc(o.catName || "");
    var qr = "";
    for (var i = 0; i < 6; i++) for (var j = 0; j < 6; j++) {
      if (((i * 7 + j * 3 + 5) % 3) !== 0) qr += '<rect x="'+(300 + j*12)+'" y="'+(360 + i*12)+'" width="11" height="11" fill="#1F2937"/>';
    }
    return '' +
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 420 520" role="img" aria-label="Empaque '+name+'">' +
      '<defs>' +
        '<radialGradient id="bxbg-'+u+'" cx="50%" cy="40%" r="75%"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#eef2f7"/></radialGradient>' +
        '<linearGradient id="bxf-'+u+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#f2f5f9"/></linearGradient>' +
        '<linearGradient id="bxs-'+u+'" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e7ecf2"/><stop offset="1" stop-color="#d7dee7"/></linearGradient>' +
      '</defs>' +
      '<rect width="420" height="520" fill="url(#bxbg-'+u+')"/>' +
      '<ellipse cx="222" cy="470" rx="150" ry="20" fill="#8595a8" opacity="0.20"/>' +
      '<path d="M96 118 L120 96 L120 452 L96 470 Z" fill="url(#bxs-'+u+')"/>' +
      '<rect x="96" y="118" width="18" height="352" fill="'+color+'" opacity="0.9"/>' +
      '<rect x="120" y="96" width="228" height="360" rx="6" fill="url(#bxf-'+u+')" stroke="#e2e7ee" stroke-width="1.4"/>' +
      '<rect x="120" y="96" width="14" height="360" fill="'+color+'"/>' +
      '<g transform="translate(150 128)"><g fill="none" stroke="'+color+'" stroke-width="2.4" stroke-linecap="round">' +
        '<path d="M0 22 C7 4 12 4 19 22"/><path d="M0 4 C7 22 12 22 19 4"/></g>' +
        '<text x="30" y="12" font-family="Segoe UI, Arial" font-size="12" font-weight="700" fill="#143D73">BioSíntesis MX</text>' +
        '<text x="30" y="25" font-family="Segoe UI, Arial" font-size="7.5" fill="#6B7280" letter-spacing="2">'+cat.toUpperCase()+'</text>' +
      '</g>' +
      '<text x="150" y="228" font-family="Segoe UI, Arial" font-size="54" font-weight="800" fill="#1F2937" letter-spacing="1">'+initials+'</text>' +
      '<text x="150" y="262" font-family="Segoe UI, Arial" font-size="20" font-weight="700" fill="#143D73">'+name+'</text>' +
      '<text x="150" y="288" font-family="Segoe UI, Arial" font-size="16" font-weight="800" fill="'+color+'">'+mg+'</text>' +
      '<g font-family="Segoe UI, Arial" font-size="8.5" fill="#6B7280">' +
        '<rect x="150" y="304" width="120" height="1" fill="#e6ebf1"/>' +
        '<text x="150" y="322">Lyophilized powder · For research use only</text>' +
        '<text x="150" y="338">Store at -20°C · Purity ≥ 98% (HPLC)</text>' +
        '<text x="150" y="354">Lote / Lot: XXXXXX · Exp: XX/XXXX</text>' +
      '</g>' +
      '<rect x="292" y="352" width="86" height="86" rx="6" fill="#ffffff" stroke="#e2e7ee"/>' + qr +
      '<text x="335" y="430" text-anchor="middle" font-family="Segoe UI, Arial" font-size="7" fill="#6B7280">Escanea para COA</text>' +
    '</svg>';
  };

  /* --------- infografía de anatomía de etiqueta --------- */
  window.renderLabelAnatomy = function () {
    function fila(y, label) {
      return '<line x1="250" y1="'+y+'" x2="430" y2="'+y+'" stroke="#cbd5e1" stroke-width="1"/>' +
             '<circle cx="250" cy="'+y+'" r="3" fill="#2F80ED"/>' +
             '<text x="440" y="'+(y+4)+'" font-family="Segoe UI, Arial" font-size="14" font-weight="600" fill="#1F2937">'+label+'</text>';
    }
    return '' +
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 700 460" role="img" aria-label="Anatomía de la etiqueta">' +
      '<rect width="700" height="460" fill="#F5F7FA"/>' +
      '<rect x="70" y="70" width="150" height="290" rx="14" fill="#ffffff" stroke="#e6ebf1" stroke-width="1.5"/>' +
      '<line x1="90" y1="96" x2="200" y2="96" stroke="#e6ebf1"/>' +
      '<text x="145" y="140" text-anchor="middle" font-family="Segoe UI, Arial" font-size="34" font-weight="800" fill="#1F2937">TR</text>' +
      '<text x="145" y="172" text-anchor="middle" font-family="Segoe UI, Arial" font-size="18" font-weight="700" fill="#143D73">Tirzepatide</text>' +
      '<text x="145" y="204" text-anchor="middle" font-family="Segoe UI, Arial" font-size="20" font-weight="800" fill="#00B8C4">10 mg</text>' +
      '<text x="145" y="232" text-anchor="middle" font-family="Segoe UI, Arial" font-size="10" fill="#6B7280">10 Sterile Lyophilized Vials</text>' +
      '<text x="145" y="252" text-anchor="middle" font-family="Segoe UI, Arial" font-size="9" fill="#6B7280" letter-spacing="2.5">PREMIUM PEPTIDE</text>' +
      '<line x1="90" y1="270" x2="200" y2="270" stroke="#eef1f5"/>' +
      '<rect x="70" y="332" width="150" height="28" fill="#00B8C4"/>' +
      fila(132, "Iniciales") +
      fila(166, "Nombre del producto") +
      fila(198, "Concentración") +
      fila(228, "Presentación") +
      fila(250, "Sello premium") +
      fila(346, "Color de categoría") +
    '</svg>';
  };
})();
