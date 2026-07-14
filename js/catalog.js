/* ============================================================================
   SISTEMA DE CATÁLOGO POR LÍNEAS  ·  BioSíntesis MX
   ----------------------------------------------------------------------------
   Productos cargados desde tu "Product Catalog" (solo péptidos liofilizados).
   Formato del proveedor: "Xmg * 10 vials"  →  mg = dosis por vial, vials = 10.

   ⚠️ PRECIOS: los valores MXN vienen del catálogo mayorista (costo). Ajusta tu
      margen de venta editando "precio" en cada variante.
   ⚠️ Uso EXCLUSIVO para investigación. Ver aviso legal.
   ========================================================================== */

/* --- LÍNEAS (categorías): color + icono (trazo, hereda el color) --- */
/* img = imagen genérica del frasco por línea (fondo transparente). Si una
   línea no tiene img, se usa el frasco SVG generado (window.renderVialGenerico).
   fill = variante oscurecida de "color" para fondos sólidos con TEXTO BLANCO
   encima (chips activos, botón Agregar, insignias): el color de marca de
   metabólicos/vitaminas/investigación/hormonales no llega a 4.5:1 de
   contraste con blanco; su "fill" sí (≥4.5:1). Las líneas que ya cumplen
   (recuperación, longevidad, premium, suministro) no necesitan "fill". */
window.LINEAS = {
  metabolicos:  { nombre:"Metabólicos",   en:"Metabolic Signaling", color:"#00C389", fill:"#047857", img:"assets/lineas/metabolicos.webp",
    icon:'<circle cx="32" cy="22" r="10"/><path d="M22 48c0-6 4-10 10-10s10 4 10 10"/><path d="M26 22h12"/><path d="M32 16v12"/>' },
  recuperacion: { nombre:"Recuperación",  en:"Tissue Repair",    color:"#2563EB", img:"assets/lineas/recuperacion.webp",
    icon:'<path d="M18 40c8-16 20-20 28-20"/><path d="M18 40c6 8 18 10 28 2"/><circle cx="18" cy="40" r="2"/><circle cx="46" cy="20" r="2"/>' },
  longevidad:   { nombre:"Longevidad",    en:"Cellular Senescence",   color:"#7C3AED", img:"assets/lineas/longevidad.webp",
    icon:'<circle cx="32" cy="32" r="16"/><path d="M32 20v12"/><path d="M32 32l8 6"/>' },
  hormonal:     { nombre:"Hormonales",    en:"Endocrine Axis",    color:"#EC4899", fill:"#BE185D", img:"assets/lineas/hormonal.webp",
    icon:'<path d="M23 19h18l9 13-9 13H23l-9-13z"/><circle cx="32" cy="32" r="4.5"/><path d="M32 14v3M32 47v3M14 32h3M47 32h3"/>' },
  vitaminas:    { nombre:"Vitaminas",     en:"Antioxidants",    color:"#F59E0B", fill:"#B45309", img:"assets/lineas/vitaminas.webp",
    icon:'<rect x="22" y="18" width="20" height="28" rx="6"/><path d="M22 30h20"/><path d="M32 18v28"/>' },
  investigacion:{ nombre:"Investigación", en:"Neuromodulation",    color:"#14B8A6", fill:"#0F766E", img:"assets/lineas/investigacion.webp",
    icon:'<circle cx="28" cy="28" r="13"/><path d="M38 38l10 10"/><circle cx="24" cy="26" r="1.6"/><circle cx="31" cy="31" r="1.6"/><path d="M24 26l7 5"/>' },
  premium:      { nombre:"Premium",       en:"Blends",      color:"#111827", img:"assets/lineas/premium.webp",
    icon:'<path d="M14 46l6-24 12 10 12-10 6 24H14z"/><path d="M20 22l12-10 12 10"/>' },
  laboratorio:  { nombre:"Suministro",    en:"Supplies",    color:"#64748B", img:"assets/lineas/laboratorio.webp",
    icon:'<path d="M26 12v14l-8 16a8 8 0 008 10h12a8 8 0 008-10l-8-16V12"/><path d="M24 34h16"/><circle cx="30" cy="38" r="1"/><circle cx="36" cy="42" r="1"/>' }
};

/* --- OBJETIVOS: ejes de investigación (para el filtro "buscar por objetivo") ---
   Las claves NO cambian (catalog.js las referencia en cada producto); solo se
   renombraron las etiquetas visibles de beneficio corporal a ejes de estudio
   in vitro, para no contradecir el uso exclusivo de investigación. */
window.OBJETIVOS = {
  "perdida-peso": "Señalización GLP-1",
  "recuperacion": "Reparación tisular in vitro",
  "antienvejecimiento": "Senescencia celular",
  "sueno": "Neuromodulación",
  "piel": "Matriz extracelular",
  "rendimiento": "Eje somatotrópico",
  "cognicion": "Cognición (modelos in vitro)",
  "hormonal": "Señalización endocrina",
  "energia": "Metabolismo mitocondrial",
  "inmunidad": "Inmunología"
};

/* --- MAYOREO: niveles de descuento por cantidad (misma concentración) --- */
window.MAYOREO = [
  { min:3,  off:0.05, label:"3+"  },
  { min:5,  off:0.10, label:"5+"  },
  { min:10, off:0.15, label:"10+" }
];

/* --- Productos (variantes = concentraciones; vials = piezas por paquete) ---
   obj  = objetivos (para el filtro "buscar por objetivo")
   frio = requiere cadena de frío en el envío                                */
window.CATALOGO = [
  /* ===================== METABÓLICOS ===================== */
  { sku:"TR", nombre:"Tirzepatide", initials:"TR", linea:"metabolicos", frio:true,
    obj:["perdida-peso","energia"],
    descripcion:"Péptido dual GIP/GLP-1. Material de referencia para investigación metabólica in vitro.",
    variantes:[ {mg:"5 mg",vials:10,precio:982},{mg:"10 mg",vials:10,precio:1472},{mg:"15 mg",vials:10,precio:1928},{mg:"20 mg",vials:10,precio:2208},{mg:"30 mg",vials:10,precio:2734},{mg:"40 mg",vials:10,precio:3714},{mg:"50 mg",vials:10,precio:4134},{mg:"60 mg",vials:10,precio:4976},{mg:"100 mg",vials:10,precio:7078} ] },
  { sku:"RT", nombre:"Retatrutide", initials:"RT", linea:"metabolicos", frio:true,
    obj:["perdida-peso"],
    descripcion:"Agonista triple (GIP/GLP-1/GCG). Reactivo de investigación in vitro.",
    variantes:[ {mg:"5 mg",vials:10,precio:1332},{mg:"10 mg",vials:10,precio:1962},{mg:"15 mg",vials:10,precio:3118},{mg:"20 mg",vials:10,precio:3468},{mg:"30 mg",vials:10,precio:4730},{mg:"40 mg",vials:10,precio:5816},{mg:"50 mg",vials:10,precio:6938},{mg:"60 mg",vials:10,precio:7464},{mg:"100 mg",vials:10,precio:9180} ] },
  { sku:"SM", nombre:"Semaglutide", initials:"SE", linea:"metabolicos", frio:true,
    obj:["perdida-peso"],
    descripcion:"Análogo peptídico de GLP-1. Material de referencia analítica para estudios in vitro.",
    variantes:[ {mg:"20 mg",vials:10,precio:2768} ] },
  { sku:"CGL", nombre:"Cagrilintide", initials:"CG", linea:"metabolicos", frio:true,
    obj:["perdida-peso"],
    descripcion:"Análogo de amilina para investigación metabólica in vitro.",
    variantes:[ {mg:"5 mg",vials:10,precio:2664},{mg:"10 mg",vials:10,precio:4730} ] },
  { sku:"MDT", nombre:"Mazdutide", initials:"MZ", linea:"metabolicos", frio:true,
    obj:["perdida-peso"],
    descripcion:"Agonista dual GLP-1/GCG de investigación in vitro. Estándar de laboratorio.",
    variantes:[ {mg:"10 mg",vials:10,precio:4836} ] },
  { sku:"SUR", nombre:"Survodutide", initials:"SU", linea:"metabolicos", frio:true,
    obj:["perdida-peso"],
    descripcion:"Agonista dual GLP-1/GCG de investigación in vitro. Material de referencia.",
    variantes:[ {mg:"10 mg",vials:10,precio:6588} ] },
  { sku:"AOD", nombre:"AOD-9604", initials:"AO", linea:"metabolicos", frio:true,
    obj:["perdida-peso"],
    descripcion:"Fragmento peptídico de investigación metabólica in vitro. Reactivo de laboratorio.",
    variantes:[ {mg:"5 mg",vials:10,precio:2628},{mg:"10 mg",vials:10,precio:4660} ] },
  { sku:"AICAR", nombre:"AICAR", initials:"AI", linea:"metabolicos", frio:true,
    obj:["energia","rendimiento"],
    descripcion:"Activador de AMPK para investigación metabólica in vitro. Reactivo de laboratorio.",
    variantes:[ {mg:"50 mg",vials:10,precio:982} ] },
  { sku:"ADP", nombre:"Adipotide", initials:"AP", linea:"metabolicos", frio:true,
    obj:["perdida-peso"],
    descripcion:"Péptido de investigación (FTPP) para estudios in vitro. Uso de laboratorio.",
    variantes:[ {mg:"5 mg",vials:10,precio:4486} ] },
  { sku:"5AM", nombre:"5-Amino-1MQ", initials:"5A", linea:"metabolicos", frio:true,
    obj:["perdida-peso","energia"],
    descripcion:"Inhibidor de NNMT de investigación metabólica in vitro. Reactivo de laboratorio.",
    variantes:[ {mg:"5 mg",vials:10,precio:2382},{mg:"10 mg",vials:10,precio:3084} ] },
  { sku:"MOTS", nombre:"MOTS-c", initials:"MO", linea:"metabolicos", frio:true,
    obj:["energia","rendimiento"],
    descripcion:"Péptido mitocondrial de investigación metabólica. Estándar analítico in vitro.",
    variantes:[ {mg:"10 mg",vials:10,precio:3084},{mg:"20 mg",vials:10,precio:4344},{mg:"40 mg",vials:10,precio:6622} ] },

  /* ===================== RECUPERACIÓN ===================== */
  { sku:"BPC", nombre:"BPC-157", initials:"BP", linea:"recuperacion", frio:true,
    obj:["recuperacion"],
    descripcion:"Pentadecapéptido estable. Referencia para estudios in vitro de migración celular.",
    variantes:[ {mg:"2 mg",vials:10,precio:982},{mg:"5 mg",vials:10,precio:1262},{mg:"10 mg",vials:10,precio:1822} ] },
  { sku:"TB500", nombre:"TB-500 (Timosina β4 acetato)", initials:"TB", linea:"recuperacion", frio:true,
    obj:["recuperacion"],
    descripcion:"Fragmento de timosina beta-4. Estándar para investigación de motilidad celular in vitro.",
    variantes:[ {mg:"5 mg",vials:10,precio:4064},{mg:"10 mg",vials:10,precio:8130} ] },
  { sku:"KPV", nombre:"KPV", initials:"KV", linea:"recuperacion", frio:true,
    obj:["recuperacion","inmunidad"],
    descripcion:"Tripéptido de investigación in vitro. Reactivo de laboratorio.",
    variantes:[ {mg:"10 mg",vials:10,precio:1682} ] },
  { sku:"ARA", nombre:"ARA-290 (Cibinetida)", initials:"AR", linea:"recuperacion", frio:true,
    obj:["recuperacion"],
    descripcion:"Péptido de investigación in vitro. Material de referencia analítica.",
    variantes:[ {mg:"10 mg",vials:10,precio:3434} ] },
  { sku:"GHKCU", nombre:"GHK-Cu", initials:"GH", linea:"recuperacion", frio:true,
    obj:["recuperacion","piel"],
    descripcion:"Tripéptido-cobre. Reactivo para estudios de matriz extracelular in vitro.",
    variantes:[ {mg:"50 mg",vials:10,precio:876},{mg:"100 mg",vials:10,precio:1262} ] },
  { sku:"AHKCU", nombre:"AHK-Cu", initials:"AH", linea:"recuperacion", frio:true,
    obj:["recuperacion","piel"],
    descripcion:"Tripéptido-cobre de investigación in vitro. Reactivo de laboratorio.",
    variantes:[ {mg:"20 mg",vials:10,precio:1332},{mg:"50 mg",vials:10,precio:1928} ] },

  /* ===================== LONGEVIDAD ===================== */
  { sku:"EPI", nombre:"Epitalon", initials:"EP", linea:"longevidad", frio:true,
    obj:["antienvejecimiento","sueno"],
    descripcion:"Tetrapéptido para estudios in vitro de senescencia celular y telómeros.",
    variantes:[ {mg:"10 mg",vials:10,precio:1858},{mg:"50 mg",vials:10,precio:3714} ] },
  { sku:"NAD", nombre:"NAD+", initials:"NA", linea:"longevidad", frio:true,
    obj:["antienvejecimiento","energia"],
    descripcion:"Dinucleótido de referencia para investigación de metabolismo celular in vitro.",
    variantes:[ {mg:"100 mg",vials:10,precio:1332},{mg:"500 mg",vials:10,precio:1716},{mg:"1000 mg",vials:10,precio:3468} ] },
  { sku:"SS31", nombre:"SS-31 (Elamipretida)", initials:"SS", linea:"longevidad", frio:true,
    obj:["antienvejecimiento","energia"],
    descripcion:"Péptido dirigido a mitocondria para investigación in vitro. Material de referencia.",
    variantes:[ {mg:"10 mg",vials:10,precio:2664},{mg:"50 mg",vials:10,precio:8970} ] },
  { sku:"THY", nombre:"Thymalin", initials:"TY", linea:"longevidad", frio:true,
    obj:["antienvejecimiento","inmunidad"],
    descripcion:"Péptido tímico de investigación in vitro. Reactivo de laboratorio.",
    variantes:[ {mg:"10 mg",vials:10,precio:2102} ] },
  { sku:"TA1", nombre:"Timosina alfa-1", initials:"TA", linea:"longevidad", frio:true,
    obj:["inmunidad","antienvejecimiento"],
    descripcion:"Péptido tímico de investigación inmunológica in vitro. Material de referencia.",
    variantes:[ {mg:"5 mg",vials:10,precio:3084},{mg:"10 mg",vials:10,precio:4274} ] },

  /* ===================== HORMONALES ===================== */
  { sku:"CJC", nombre:"CJC-1295 sin DAC", initials:"CJ", linea:"hormonal", frio:true,
    obj:["hormonal","rendimiento"],
    descripcion:"Análogo de GHRH para investigación endocrina in vitro. Material de referencia.",
    variantes:[ {mg:"5 mg",vials:10,precio:2382},{mg:"10 mg",vials:10,precio:3434} ] },
  { sku:"CJCD", nombre:"CJC-1295 con DAC", initials:"CD", linea:"hormonal", frio:true,
    obj:["hormonal","rendimiento"],
    descripcion:"Análogo de GHRH (con DAC) para investigación endocrina in vitro.",
    variantes:[ {mg:"5 mg",vials:10,precio:2382} ] },
  { sku:"IPA", nombre:"Ipamorelin", initials:"IP", linea:"hormonal", frio:true,
    obj:["hormonal","sueno"],
    descripcion:"Pentapéptido selectivo, secretagogo en modelos de investigación in vitro.",
    variantes:[ {mg:"5 mg",vials:10,precio:1366},{mg:"10 mg",vials:10,precio:2068} ] },
  { sku:"GHRP2", nombre:"GHRP-2 acetato", initials:"G2", linea:"hormonal", frio:true,
    obj:["hormonal","rendimiento"],
    descripcion:"Secretagogo peptídico de investigación in vitro. Material de referencia.",
    variantes:[ {mg:"5 mg",vials:10,precio:2382},{mg:"10 mg",vials:10,precio:3820} ] },
  { sku:"GHRP6", nombre:"GHRP-6 acetato", initials:"G6", linea:"hormonal", frio:true,
    obj:["hormonal","rendimiento"],
    descripcion:"Secretagogo peptídico de investigación in vitro. Material de referencia.",
    variantes:[ {mg:"5 mg",vials:10,precio:1226},{mg:"10 mg",vials:10,precio:2698} ] },
  { sku:"SMO", nombre:"Sermorelin", initials:"SR", linea:"hormonal", frio:true,
    obj:["hormonal","sueno"],
    descripcion:"Fragmento GRF (1-29). Estándar para ensayos del eje somatotrópico in vitro.",
    variantes:[ {mg:"5 mg",vials:10,precio:2734},{mg:"10 mg",vials:10,precio:3924} ] },
  { sku:"TSM", nombre:"Tesamorelin", initials:"TE", linea:"hormonal", frio:true,
    obj:["hormonal","perdida-peso"],
    descripcion:"Análogo de GHRH de investigación in vitro. Reactivo de laboratorio.",
    variantes:[ {mg:"5 mg",vials:10,precio:2734},{mg:"10 mg",vials:10,precio:4626} ] },
  { sku:"IGF", nombre:"IGF-1 LR3", initials:"IG", linea:"hormonal", frio:true,
    obj:["rendimiento","recuperacion"],
    descripcion:"Factor de investigación in vitro. Material de referencia analítica.",
    variantes:[ {mg:"0.1 mg",vials:10,precio:1332},{mg:"1 mg",vials:10,precio:5816} ] },
  { sku:"KISS", nombre:"Kisspeptin-10", initials:"KS", linea:"hormonal", frio:true,
    obj:["hormonal"],
    descripcion:"Péptido de investigación del eje reproductivo in vitro. Reactivo de laboratorio.",
    variantes:[ {mg:"5 mg",vials:10,precio:1682},{mg:"10 mg",vials:10,precio:3118} ] },
  { sku:"PT141", nombre:"PT-141 (Bremelanotida)", initials:"PT", linea:"hormonal", frio:true,
    obj:["hormonal"],
    descripcion:"Análogo de melanocortina para investigación de receptores in vitro.",
    variantes:[ {mg:"10 mg",vials:10,precio:2138} ] },
  { sku:"MT1", nombre:"Melanotan I", initials:"M1", linea:"hormonal", frio:true,
    obj:["piel","hormonal"],
    descripcion:"Análogo de melanocortina para investigación de pigmentación in vitro.",
    variantes:[ {mg:"10 mg",vials:10,precio:1928} ] },
  { sku:"MT2", nombre:"Melanotan II", initials:"M2", linea:"hormonal", frio:true,
    obj:["piel","hormonal"],
    descripcion:"Análogo de melanocortina para investigación de pigmentación in vitro.",
    variantes:[ {mg:"10 mg",vials:10,precio:1928} ] },

  /* ===================== VITAMINAS ===================== */
  { sku:"GLUT", nombre:"Glutatión", initials:"GT", linea:"vitaminas", frio:true,
    obj:["piel","antienvejecimiento"],
    descripcion:"Tripéptido antioxidante de referencia para investigación in vitro.",
    variantes:[ {mg:"600 mg",vials:10,precio:982},{mg:"1500 mg",vials:10,precio:1928} ] },

  /* ===================== INVESTIGACIÓN (neuro) ===================== */
  { sku:"SEL", nombre:"Selank", initials:"SK", linea:"investigacion", frio:true,
    obj:["sueno","cognicion"],
    descripcion:"Péptido de investigación de neuromoduladores in vitro. Uso de laboratorio.",
    variantes:[ {mg:"5 mg",vials:10,precio:1332},{mg:"10 mg",vials:10,precio:2172} ] },
  { sku:"SEMAX", nombre:"Semax", initials:"SX", linea:"investigacion", frio:true,
    obj:["cognicion"],
    descripcion:"Heptapéptido de investigación in vitro. Sin indicaciones de uso humano.",
    variantes:[ {mg:"5 mg",vials:10,precio:982},{mg:"10 mg",vials:10,precio:1472} ] },
  { sku:"DSIP", nombre:"DSIP", initials:"DS", linea:"investigacion", frio:true,
    obj:["sueno"],
    descripcion:"Péptido delta de investigación in vitro. Material de referencia.",
    variantes:[ {mg:"5 mg",vials:10,precio:1682},{mg:"10 mg",vials:10,precio:2664} ] },
  { sku:"SNAP8", nombre:"Snap-8", initials:"N8", linea:"investigacion", frio:false,
    obj:["piel"],
    descripcion:"Octapéptido de investigación cosmética in vitro. Reactivo de laboratorio.",
    variantes:[ {mg:"10 mg",vials:10,precio:1122} ] },
  { sku:"VIP", nombre:"VIP", initials:"VP", linea:"investigacion", frio:true,
    obj:["inmunidad","cognicion"],
    descripcion:"Péptido intestinal vasoactivo de investigación in vitro. Material de referencia.",
    variantes:[ {mg:"5 mg",vials:10,precio:1682},{mg:"10 mg",vials:10,precio:2382} ] },

  /* ===================== PREMIUM (mezclas / blends) ===================== */
  { sku:"BBTB", nombre:"Blend BPC-157 + TB-500", initials:"BT", linea:"premium", frio:true,
    obj:["recuperacion"],
    descripcion:"Mezcla de investigación (BPC-157 + TB-500). Reactivo de laboratorio, no terapéutico.",
    variantes:[ {mg:"10 mg (5+5)",vials:10,precio:2558},{mg:"20 mg (10+10)",vials:10,precio:4766} ] },
  { sku:"GLOW", nombre:"Glow Blend (BPC + GHK-Cu + TB)", initials:"GW", linea:"premium", frio:true,
    obj:["recuperacion","piel"],
    descripcion:"Mezcla de investigación (TB-500 10 mg + BPC-157 10 mg + GHK-Cu 50 mg). Uso de laboratorio.",
    variantes:[ {mg:"70 mg",vials:10,precio:5080} ] },
  { sku:"KLW", nombre:"Blend KLW (GHK + TB + BPC + KPV)", initials:"KW", linea:"premium", frio:true,
    obj:["recuperacion"],
    descripcion:"Mezcla de investigación (GHK-Cu 50 + TB 10 + BPC 10 + KPV 10). Uso de laboratorio.",
    variantes:[ {mg:"80 mg",vials:10,precio:7078} ] },
  { sku:"CJCIPA", nombre:"Blend CJC-1295 + Ipamorelin", initials:"CP", linea:"premium", frio:true,
    obj:["hormonal","sueno"],
    descripcion:"Mezcla de investigación (CJC-1295 sin DAC 5 mg + Ipamorelin 5 mg). Material de referencia.",
    variantes:[ {mg:"10 mg (5+5)",vials:10,precio:2734} ] },
  { sku:"CAGSEM", nombre:"Blend Cagrilintide + Semaglutide", initials:"CS", linea:"premium", frio:true,
    obj:["perdida-peso"],
    descripcion:"Mezcla de investigación (Cagrilintide 5 mg + Semaglutide 5 mg). Material de referencia.",
    variantes:[ {mg:"10 mg (5+5)",vials:10,precio:3540} ] },

  /* ===================== LABORATORIO (insumos) ===================== */
  { sku:"BAC", nombre:"Agua bacteriostática", initials:"BW", linea:"laboratorio", frio:false,
    obj:[],
    descripcion:"Solvente estéril para reconstitución en laboratorio. Insumo de investigación.",
    variantes:[ {mg:"3 ml",vials:10,precio:350},{mg:"10 ml",vials:10,precio:526} ] }
];
