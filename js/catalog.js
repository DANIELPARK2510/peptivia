/* ============================================================================
   SISTEMA DE CATÁLOGO POR LÍNEAS  ·  BioSíntesis MX
   ----------------------------------------------------------------------------
   Productos cargados desde tu "Product Catalog" (solo péptidos liofilizados).
   Formato del proveedor: "Xmg * 10 vials"  →  mg = dosis por vial, vials = 10.

   ⚠️ PRECIOS: los valores MXN vienen del catálogo mayorista (costo). Ajusta tu
      margen de venta editando "precio" en cada variante.
   ⚠️ Uso EXCLUSIVO para investigación. Ver aviso legal.

   "cientifico": ficha de investigación mostrada en producto.html (área,
   mecanismo, especificaciones técnicas, sinergias). Redactada en lenguaje de
   investigación/in vitro ("se ha reportado", "en modelos in vitro") — nunca
   como recomendación clínica ni de dosificación. Los productos cuyo nombre
   coincide con un fármaco de prescripción (Semaglutide, Tirzepatide,
   Retatrutide, Cagrilintide, Mazdutide, Survodutide, Tesamorelin,
   Bremelanotida/PT-141) aclaran explícitamente que el producto es un
   material de referencia de laboratorio, distinto del medicamento aprobado.
   Las especificaciones NUNCA afirman un porcentaje de pureza certificado por
   lote (eso es publicidad engañosa, igual que los COA falsos que se
   eliminaron antes — ver HANDOFF.md §4): el certificado real se gestiona por
   separado, bajo solicitud, en el Centro de COA del sitio.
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
    cientifico:{
      area:"Señalización dual de receptores de incretinas GIP y GLP-1 in vitro.",
      mecanismo:"En la literatura científica esta clase de péptidos se describe como agonista dual de los receptores de GIP y GLP-1 (ambos acoplados a proteína Gs), lo que en modelos in vitro se ha asociado con activación de la vía adenilato ciclasa/AMPc/PKA y con estimulación de la secreción de insulina dependiente de glucosa en líneas celulares pancreáticas. Estudios preclínicos han explorado también su efecto sobre circuitos de señalización de saciedad en modelos animales. Este producto corresponde a un material de referencia de laboratorio, distinto del medicamento de prescripción aprobado que comparte el mismo nombre de clase.",
      especificaciones:[
        "Presentación liofilizada para reconstitución en laboratorio.",
        "Grado de pureza analítico habitual para reactivos de investigación de este tipo; el certificado de análisis del lote se gestiona por separado, bajo solicitud.",
        "Soluble en agua bacteriostática u otros diluyentes acuosos estándar de laboratorio.",
        "Conservar refrigerado (2-8 °C) o congelado, protegido de la luz, previo a su reconstitución.",
        "Reactivo de uso exclusivo en investigación in vitro, no apto para consumo humano ni animal."
      ],
      sinergias:[
        "Se estudia frecuentemente junto con Semaglutide en ensayos comparativos de agonismo simple vs. dual sobre el receptor de GLP-1.",
        "También se combina en protocolos de investigación con Retatrutide para comparar el efecto de sumar un tercer componente de agonismo sobre el receptor de glucagón.",
        "En estudios de señalización combinada de saciedad se ha relacionado con Cagrilintide para explorar la interacción entre las vías de amilina e incretinas."
      ]
    },
    variantes:[ {mg:"5 mg",vials:10,precio:982},{mg:"10 mg",vials:10,precio:1472},{mg:"15 mg",vials:10,precio:1928},{mg:"20 mg",vials:10,precio:2208},{mg:"30 mg",vials:10,precio:2734},{mg:"40 mg",vials:10,precio:3714},{mg:"50 mg",vials:10,precio:4134},{mg:"60 mg",vials:10,precio:4976},{mg:"100 mg",vials:10,precio:7078} ] },
  { sku:"RT", nombre:"Retatrutide", initials:"RT", linea:"metabolicos", frio:true,
    obj:["perdida-peso"],
    descripcion:"Agonista triple (GIP/GLP-1/GCG). Reactivo de investigación in vitro.",
    cientifico:{
      area:"Agonismo triple de receptores GIP, GLP-1 y glucagón (GCGR) in vitro.",
      mecanismo:"Se ha reportado en la literatura que esta clase de péptidos actúa como agonista sobre los tres receptores (GIP, GLP-1 y glucagón), cada uno acoplado a proteína Gs, lo que en modelos celulares se traduce en activación conjunta de la vía AMPc/PKA. En estudios preclínicos se ha explorado cómo la adición del componente de receptor de glucagón modifica el perfil de señalización respecto a agonistas duales o simples de incretinas. Este producto corresponde a un material de referencia de laboratorio, distinto del medicamento de prescripción en desarrollo que comparte el mismo nombre de clase.",
      especificaciones:[
        "Formato liofilizado destinado a reconstitución en entorno de laboratorio.",
        "Grado de pureza analítico habitual para reactivos de investigación de este tipo; el certificado de análisis del lote se gestiona por separado, bajo solicitud.",
        "Solubilidad compatible con agua bacteriostática y diluyentes acuosos convencionales.",
        "Almacenamiento recomendado en refrigeración o congelación, protegido de luz y humedad.",
        "Material de referencia analítica, restringido a investigación in vitro/preclínica."
      ],
      sinergias:[
        "Se utiliza en estudios comparativos junto con Tirzepatide para evaluar el aporte del tercer receptor (glucagón) sobre el perfil de señalización dual GIP/GLP-1.",
        "También se compara con Semaglutide como modelo de agonismo simple de GLP-1 frente al agonismo triple.",
        "En investigación sobre vías de glucagón se relaciona con Mazdutide y Survodutide, ambos agonistas duales GLP-1/GCG, para mapear similitudes y diferencias mecanísticas."
      ]
    },
    variantes:[ {mg:"5 mg",vials:10,precio:1332},{mg:"10 mg",vials:10,precio:1962},{mg:"15 mg",vials:10,precio:3118},{mg:"20 mg",vials:10,precio:3468},{mg:"30 mg",vials:10,precio:4730},{mg:"40 mg",vials:10,precio:5816},{mg:"50 mg",vials:10,precio:6938},{mg:"60 mg",vials:10,precio:7464},{mg:"100 mg",vials:10,precio:9180} ] },
  { sku:"SM", nombre:"Semaglutide", initials:"SE", linea:"metabolicos", frio:true,
    obj:["perdida-peso"],
    descripcion:"Análogo peptídico de GLP-1. Material de referencia analítica para estudios in vitro.",
    cientifico:{
      area:"Agonismo del receptor de GLP-1 in vitro.",
      mecanismo:"Este tipo de análogo peptídico se describe en la literatura científica como agonista selectivo del receptor de GLP-1 (acoplado a proteína Gs), lo que en modelos in vitro se asocia con incremento de AMPc intracelular y activación de PKA en líneas celulares que expresan dicho receptor. Se ha estudiado también su papel en la modulación de la secreción de insulina dependiente de glucosa en ensayos con islotes pancreáticos aislados. Este producto corresponde a un material de referencia de laboratorio, distinto del medicamento de prescripción aprobado que comparte el mismo nombre de clase.",
      especificaciones:[
        "Presentación liofilizada para uso exclusivo de laboratorio.",
        "Grado de pureza analítico habitual para reactivos de investigación de este tipo; el certificado de análisis del lote se gestiona por separado, bajo solicitud.",
        "Reconstitución compatible con agua bacteriostática u otros diluyentes acuosos estándar.",
        "Conservación en refrigeración o congelación, protegida de luz, hasta su uso experimental.",
        "Material de referencia analítica, no destinado a uso clínico ni de consumo."
      ],
      sinergias:[
        "Se combina frecuentemente en diseños experimentales con Cagrilintide, y el catálogo ofrece un Blend Cagrilintide + Semaglutide (CAGSEM) que integra ambos mecanismos en un solo producto para estudios conjuntos.",
        "También se compara con Tirzepatide en ensayos de agonismo simple vs. dual sobre el receptor de GLP-1.",
        "En estudios de perfil metabólico ampliado se contrasta con Retatrutide para analizar el efecto de sumar receptores adicionales."
      ]
    },
    variantes:[ {mg:"20 mg",vials:10,precio:2768} ] },
  { sku:"CGL", nombre:"Cagrilintide", initials:"CG", linea:"metabolicos", frio:true,
    obj:["perdida-peso"],
    descripcion:"Análogo de amilina para investigación metabólica in vitro.",
    cientifico:{
      area:"Señalización del receptor de amilina in vitro.",
      mecanismo:"Este tipo de análogo de amilina de acción prolongada se ha descrito en la literatura como agonista del complejo receptor de amilina (receptor de calcitonina asociado a proteínas RAMP), lo que en modelos celulares se relaciona con activación de vías de AMPc y con modulación de circuitos de saciedad en estudios preclínicos. Se ha investigado su combinación con vías de incretinas para explorar efectos aditivos sobre el control de la ingesta en modelos animales. Este producto corresponde a un material de referencia de laboratorio, distinto del medicamento de prescripción en desarrollo que comparte el mismo nombre de clase.",
      especificaciones:[
        "Formato liofilizado para reconstitución en laboratorio.",
        "Grado de pureza analítico habitual para reactivos de investigación de este tipo; el certificado de análisis del lote se gestiona por separado, bajo solicitud.",
        "Soluble en agua bacteriostática y diluyentes acuosos de uso común en investigación.",
        "Almacenar en refrigeración o congelación, protegido de la luz.",
        "Reactivo de investigación in vitro/preclínica, no apto para consumo."
      ],
      sinergias:[
        "Se estudia en combinación con Semaglutide, y de hecho el catálogo incluye un Blend Cagrilintide + Semaglutide (CAGSEM) que reúne ambos péptidos para investigar la interacción amilina/GLP-1.",
        "También se compara con Tirzepatide en protocolos que evalúan la adición de la vía de amilina a agonistas de incretinas.",
        "En estudios de saciedad se relaciona con Retatrutide como referencia de agonismo múltiple de incretinas."
      ]
    },
    variantes:[ {mg:"5 mg",vials:10,precio:2664},{mg:"10 mg",vials:10,precio:4730} ] },
  { sku:"MDT", nombre:"Mazdutide", initials:"MZ", linea:"metabolicos", frio:true,
    obj:["perdida-peso"],
    descripcion:"Agonista dual GLP-1/GCG de investigación in vitro. Estándar de laboratorio.",
    cientifico:{
      area:"Agonismo dual de los receptores GLP-1 y glucagón (GCGR) in vitro.",
      mecanismo:"Se ha reportado en la literatura que esta clase de péptidos, de estructura relacionada con la oxintomodulina, actúa como agonista dual sobre los receptores de GLP-1 y de glucagón, ambos acoplados a proteína Gs, generando en modelos celulares activación combinada de la vía AMPc/PKA. En estudios preclínicos se ha explorado cómo el componente glucagonérgico modula el gasto energético en modelos experimentales. Este producto corresponde a un material de referencia de laboratorio, distinto del medicamento de prescripción en desarrollo que comparte el mismo nombre de clase.",
      especificaciones:[
        "Presentación liofilizada para reconstitución en entorno de laboratorio.",
        "Grado de pureza analítico habitual para reactivos de investigación de este tipo; el certificado de análisis del lote se gestiona por separado, bajo solicitud.",
        "Compatible con reconstitución en agua bacteriostática u otros diluyentes acuosos estándar.",
        "Conservar en refrigeración o congelación, protegido de luz.",
        "Estándar de laboratorio restringido a investigación in vitro."
      ],
      sinergias:[
        "Se compara en estudios de investigación con Survodutide, otro agonista dual GLP-1/glucagón, para contrastar perfiles de activación de receptor.",
        "También se relaciona con Tirzepatide como referencia de agonismo dual con distinto par de receptores (GIP/GLP-1 vs. GLP-1/glucagón).",
        "En diseños experimentales de agonismo múltiple se contrasta con Retatrutide."
      ]
    },
    variantes:[ {mg:"10 mg",vials:10,precio:4836} ] },
  { sku:"SUR", nombre:"Survodutide", initials:"SU", linea:"metabolicos", frio:true,
    obj:["perdida-peso"],
    descripcion:"Agonista dual GLP-1/GCG de investigación in vitro. Material de referencia.",
    cientifico:{
      area:"Agonismo dual de los receptores GLP-1 y glucagón (GCGR) in vitro.",
      mecanismo:"Esta clase de péptidos se describe en la literatura científica como agonista dual del receptor de GLP-1 y del receptor de glucagón, lo que en modelos in vitro se ha vinculado con activación conjunta de la vía AMPc/PKA en líneas celulares que expresan ambos receptores. Estudios preclínicos han explorado el papel del componente glucagonérgico en el metabolismo lipídico hepático en modelos animales. Este producto corresponde a un material de referencia de laboratorio, distinto del medicamento de prescripción en desarrollo que comparte el mismo nombre de clase.",
      especificaciones:[
        "Formato liofilizado para uso exclusivo de laboratorio.",
        "Grado de pureza analítico habitual para reactivos de investigación de este tipo; el certificado de análisis del lote se gestiona por separado, bajo solicitud.",
        "Reconstitución compatible con agua bacteriostática y diluyentes acuosos convencionales.",
        "Almacenamiento en refrigeración o congelación, protegido de la luz y la humedad.",
        "Material de referencia, restringido a investigación in vitro/preclínica."
      ],
      sinergias:[
        "Se compara habitualmente con Mazdutide por compartir el mismo par de receptores diana (GLP-1/glucagón).",
        "También se relaciona con Tirzepatide y Retatrutide en estudios que buscan diferenciar el aporte de cada receptor adicional sobre el perfil metabólico observado en modelos celulares.",
        "En protocolos de investigación sobre metabolismo energético se contrasta con AICAR, activador de AMPK, para explorar vías complementarias."
      ]
    },
    variantes:[ {mg:"10 mg",vials:10,precio:6588} ] },
  { sku:"AOD", nombre:"AOD-9604", initials:"AO", linea:"metabolicos", frio:true,
    obj:["perdida-peso"],
    descripcion:"Fragmento peptídico de investigación metabólica in vitro. Reactivo de laboratorio.",
    cientifico:{
      area:"Fragmento peptídico derivado de hGH para investigación del metabolismo lipídico in vitro.",
      mecanismo:"Este fragmento correspondiente a la región C-terminal de la hormona de crecimiento humana se ha estudiado en la literatura por su capacidad reportada de modular vías de lipólisis en adipocitos sin activar de forma relevante el receptor completo de GH, evitando así los efectos sobre el eje IGF-1 asociados a la hormona completa. En modelos in vitro se ha investigado su efecto sobre la movilización de lípidos en cultivos de tejido adiposo.",
      especificaciones:[
        "Presentación liofilizada para reconstitución en laboratorio.",
        "Grado de pureza analítico habitual para este tipo de fragmento peptídico; el certificado de análisis del lote se gestiona por separado, bajo solicitud.",
        "Soluble en agua bacteriostática u otros diluyentes acuosos estándar de investigación.",
        "Conservar refrigerado o congelado, protegido de la luz.",
        "Reactivo de laboratorio, uso exclusivo en investigación in vitro."
      ],
      sinergias:[
        "Se estudia junto con AICAR en modelos que exploran vías metabólicas y de oxidación lipídica complementarias.",
        "También se relaciona con 5-Amino-1MQ en investigación sobre metabolismo de adipocitos.",
        "En estudios de tejido adiposo se compara con Adipotide como aproximación distinta (lipólisis vs. focalización vascular del tejido adiposo)."
      ]
    },
    variantes:[ {mg:"5 mg",vials:10,precio:2628},{mg:"10 mg",vials:10,precio:4660} ] },
  { sku:"AICAR", nombre:"AICAR", initials:"AI", linea:"metabolicos", frio:true,
    obj:["energia","rendimiento"],
    descripcion:"Activador de AMPK para investigación metabólica in vitro. Reactivo de laboratorio.",
    cientifico:{
      area:"Activación de AMPK para investigación del metabolismo energético celular in vitro.",
      mecanismo:"AICAR es un análogo de AMP ampliamente descrito en la literatura como activador alostérico de la proteína cinasa activada por AMP (AMPK), mimetizando el efecto del incremento de la relación AMP/ATP intracelular. En modelos in vitro se ha reportado que su uso se asocia con estimulación de vías de captación de glucosa y de biogénesis mitocondrial en cultivos celulares musculares.",
      especificaciones:[
        "Presentación liofilizada o en polvo para uso de laboratorio.",
        "Grado de pureza analítico habitual para este tipo de reactivo; el certificado de análisis del lote se gestiona por separado, bajo solicitud.",
        "Soluble en agua o en agua bacteriostática, según el protocolo experimental.",
        "Almacenar en refrigeración o congelación, protegido de la luz y la humedad.",
        "Reactivo de investigación in vitro, no destinado a consumo."
      ],
      sinergias:[
        "Se combina en estudios de investigación con MOTS-c, otro modulador reportado de la vía de AMPK, para explorar efectos convergentes sobre el metabolismo energético.",
        "También se relaciona con 5-Amino-1MQ en protocolos sobre metabolismo del NAD+/SAM en modelos celulares.",
        "En estudios sobre metabolismo lipídico se contrasta con AOD-9604 para comparar vías de acción distintas sobre la energía celular."
      ]
    },
    variantes:[ {mg:"50 mg",vials:10,precio:982} ] },
  { sku:"ADP", nombre:"Adipotide", initials:"AP", linea:"metabolicos", frio:true,
    obj:["perdida-peso"],
    descripcion:"Péptido de investigación (FTPP) para estudios in vitro. Uso de laboratorio.",
    cientifico:{
      area:"Investigación preclínica sobre focalización vascular del tejido adiposo (FTPP) in vitro.",
      mecanismo:"Adipotide es un péptido de fusión (FTPP) descrito en la literatura científica por su capacidad reportada de dirigirse a la proteína prohibitina expresada en la vasculatura del tejido adiposo, lo que en modelos preclínicos se ha asociado con inducción de apoptosis selectiva en dichas células endoteliales y reducción del aporte sanguíneo al tejido adiposo blanco. Su mecanismo se ha estudiado principalmente en modelos animales y cultivos celulares, no como fármaco de uso clínico.",
      especificaciones:[
        "Formato liofilizado para reconstitución en laboratorio.",
        "Grado de pureza analítico habitual para este tipo de reactivo; el certificado de análisis del lote se gestiona por separado, bajo solicitud.",
        "Compatible con reconstitución en agua bacteriostática u otros diluyentes acuosos.",
        "Conservar en refrigeración o congelación, protegido de la luz.",
        "Péptido de investigación, uso exclusivo en estudios in vitro/preclínicos."
      ],
      sinergias:[
        "Se estudia junto con AOD-9604 en investigación sobre tejido adiposo, aunque con mecanismos distintos (focalización vascular vs. lipólisis).",
        "También se relaciona con AICAR en protocolos que exploran el metabolismo energético del tejido adiposo desde ángulos complementarios.",
        "En diseños experimentales sobre composición corporal se contrasta con 5-Amino-1MQ."
      ]
    },
    variantes:[ {mg:"5 mg",vials:10,precio:4486} ] },
  { sku:"5AM", nombre:"5-Amino-1MQ", initials:"5A", linea:"metabolicos", frio:true,
    obj:["perdida-peso","energia"],
    descripcion:"Inhibidor de NNMT de investigación metabólica in vitro. Reactivo de laboratorio.",
    cientifico:{
      area:"Inhibición de NNMT para investigación del metabolismo celular in vitro.",
      mecanismo:"Este compuesto se describe en la literatura como inhibidor selectivo de la enzima nicotinamida N-metiltransferasa (NNMT), lo que en modelos in vitro se ha asociado con incremento de los niveles intracelulares de SAM (S-adenosilmetionina) y de NAD+, modulando así vías de metabolismo energético en adipocitos y otras líneas celulares. Se ha investigado su efecto sobre la actividad de AMPK y sobre el metabolismo de metilación celular.",
      especificaciones:[
        "Presentación liofilizada o en polvo para uso de laboratorio.",
        "Grado de pureza analítico habitual para este tipo de reactivo; el certificado de análisis del lote se gestiona por separado, bajo solicitud.",
        "Soluble en agua bacteriostática o diluyentes acuosos estándar, según protocolo.",
        "Conservar en refrigeración o congelación, protegido de la luz y la humedad.",
        "Reactivo de investigación in vitro, no apto para consumo."
      ],
      sinergias:[
        "Se relaciona frecuentemente con AICAR en estudios sobre vías de AMPK y metabolismo energético celular.",
        "También se combina en protocolos de investigación con MOTS-c por su convergencia en rutas metabólicas mitocondriales.",
        "En estudios de composición de tejido adiposo se compara con Adipotide y AOD-9604."
      ]
    },
    variantes:[ {mg:"5 mg",vials:10,precio:2382},{mg:"10 mg",vials:10,precio:3084} ] },
  { sku:"MOTS", nombre:"MOTS-c", initials:"MO", linea:"metabolicos", frio:true,
    obj:["energia","rendimiento"],
    descripcion:"Péptido mitocondrial de investigación metabólica. Estándar analítico in vitro.",
    cientifico:{
      area:"Péptido mitocondrial derivado de ADNmt para investigación metabólica in vitro.",
      mecanismo:"MOTS-c es un péptido codificado en la región 12S del ADN mitocondrial, descrito en la literatura como regulador de la homeostasis metabólica que, en modelos in vitro, se ha reportado que activa AMPK y modula la vía de biosíntesis de purinas/folato en respuesta a estrés metabólico celular. Se ha estudiado también su translocación al núcleo bajo ciertas condiciones de estrés, donde participaría en la regulación de la expresión génica relacionada con el metabolismo.",
      especificaciones:[
        "Presentación liofilizada para reconstitución en laboratorio.",
        "Grado de pureza analítico habitual para este tipo de reactivo; el certificado de análisis del lote se gestiona por separado, bajo solicitud.",
        "Soluble en agua bacteriostática u otros diluyentes acuosos estándar de investigación.",
        "Conservar en refrigeración o congelación, protegido de la luz.",
        "Estándar analítico de investigación in vitro, no destinado a consumo."
      ],
      sinergias:[
        "Se estudia junto con AICAR por la convergencia de ambos en la activación de vías de AMPK.",
        "También se relaciona con NAD+ en protocolos de investigación sobre función mitocondrial y metabolismo energético.",
        "En estudios sobre metabolismo celular se compara con 5-Amino-1MQ para explorar rutas relacionadas con NAD+ y SAM."
      ]
    },
    variantes:[ {mg:"10 mg",vials:10,precio:3084},{mg:"20 mg",vials:10,precio:4344},{mg:"40 mg",vials:10,precio:6622} ] },

  /* ===================== RECUPERACIÓN ===================== */
  { sku:"BPC", nombre:"BPC-157", initials:"BP", linea:"recuperacion", frio:true,
    obj:["recuperacion"],
    descripcion:"Pentadecapéptido estable. Referencia para estudios in vitro de migración celular.",
    cientifico:{
      area:"Investigación in vitro de reparación tisular, angiogénesis y migración celular",
      mecanismo:"En estudios preclínicos con este pentadecapéptido estable se ha reportado que modula vías asociadas a la angiogénesis (incluyendo señalización relacionada con el receptor VEGFR2) y a la producción de óxido nítrico, favoreciendo la migración y proliferación de fibroblastos y células endoteliales en ensayos celulares. También se ha descrito su interacción con el eje del receptor de la hormona del crecimiento en modelos experimentales in vitro.",
      especificaciones:[
        "Presentación liofilizada en vial sellado, como reactivo de investigación en polvo.",
        "Grado de pureza analítico habitual para este tipo de péptido de referencia; el certificado de análisis del lote se gestiona por separado, bajo solicitud.",
        "Soluble en agua bacteriostática o agua estéril de grado laboratorio para su reconstitución previa a ensayos in vitro.",
        "Conservar liofilizado en congelación (aprox. -20 °C) protegido de la luz; una vez reconstituido, mantener en refrigeración durante el periodo experimental.",
        "Uso exclusivo como material de referencia analítica en entornos de laboratorio."
      ],
      sinergias:[
        "Se estudia con frecuencia junto con TB-500 en protocolos de investigación sobre reparación tisular; esta combinación corresponde al Blend BPC-157 + TB-500 disponible en el catálogo.",
        "En el contexto de matriz extracelular suele analizarse junto con GHK-Cu, ambos incluidos en el Glow Blend (BPC + GHK-Cu + TB).",
        "También se investiga junto con KPV en el ámbito de la modulación inflamatoria, combinación presente en el Blend KLW (GHK + TB + BPC + KPV)."
      ]
    },
    variantes:[ {mg:"2 mg",vials:10,precio:982},{mg:"5 mg",vials:10,precio:1262},{mg:"10 mg",vials:10,precio:1822} ] },
  { sku:"TB500", nombre:"TB-500 (Timosina β4 acetato)", initials:"TB", linea:"recuperacion", frio:true,
    obj:["recuperacion"],
    descripcion:"Fragmento de timosina beta-4. Estándar para investigación de motilidad celular in vitro.",
    cientifico:{
      area:"Investigación in vitro de motilidad celular, citoesqueleto de actina y angiogénesis",
      mecanismo:"TB-500 es un péptido sintético relacionado con la timosina beta-4 (Tβ4), proteína reguladora del citoesqueleto de actina; en modelos in vitro se ha reportado que esta familia de péptidos favorece la migración de fibroblastos y células endoteliales, así como procesos de angiogénesis, en ensayos celulares de reparación de tejido.",
      especificaciones:[
        "Presentación liofilizada en vial sellado, como reactivo de investigación en polvo.",
        "Grado de pureza analítico habitual para este tipo de péptido de referencia relacionado con timosina beta-4; el certificado de análisis del lote se gestiona por separado, bajo solicitud.",
        "Soluble en agua bacteriostática o agua estéril de grado laboratorio para su reconstitución previa a ensayos in vitro.",
        "Conservar liofilizado en congelación (aprox. -20 °C) protegido de la luz; una vez reconstituido, mantener en refrigeración durante el periodo experimental.",
        "Uso exclusivo como material de referencia analítica en entornos de laboratorio."
      ],
      sinergias:[
        "Se combina habitualmente con BPC-157 en estudios de migración y reparación celular, correspondiente al Blend BPC-157 + TB-500 del catálogo.",
        "Junto con GHK-Cu se emplea en ensayos de remodelación de matriz extracelular, combinación presente en el Glow Blend (BPC + GHK-Cu + TB).",
        "También aparece junto con BPC-157, GHK-Cu y KPV en el Blend KLW (GHK + TB + BPC + KPV), usado en investigación multiparamétrica de reparación tisular."
      ]
    },
    variantes:[ {mg:"5 mg",vials:10,precio:4064},{mg:"10 mg",vials:10,precio:8130} ] },
  { sku:"KPV", nombre:"KPV", initials:"KV", linea:"recuperacion", frio:true,
    obj:["recuperacion","inmunidad"],
    descripcion:"Tripéptido de investigación in vitro. Reactivo de laboratorio.",
    cientifico:{
      area:"Investigación in vitro de modulación de vías inflamatorias celulares",
      mecanismo:"KPV corresponde al fragmento carboxilo-terminal de la hormona alfa-MSH; en modelos celulares se ha reportado que atenúa la activación de la vía NF-κB y la liberación de citocinas proinflamatorias, sin conservar las propiedades melanogénicas asociadas a la molécula completa.",
      especificaciones:[
        "Presentación liofilizada en vial sellado, como reactivo de investigación en polvo.",
        "Grado de pureza analítico habitual para este tipo de tripéptido de referencia; el certificado de análisis del lote se gestiona por separado, bajo solicitud.",
        "Soluble en agua bacteriostática o agua estéril de grado laboratorio para su reconstitución previa a ensayos in vitro.",
        "Conservar liofilizado en congelación (aprox. -20 °C) protegido de la luz; una vez reconstituido, mantener en refrigeración durante el periodo experimental.",
        "Uso exclusivo como material de referencia analítica en entornos de laboratorio."
      ],
      sinergias:[
        "Se estudia junto con BPC-157 en modelos in vitro que combinan modulación inflamatoria y reparación tisular.",
        "También se investiga junto con GHK-Cu en ensayos de biología celular de la piel y matriz extracelular.",
        "Forma parte, junto con GHK-Cu, TB-500 y BPC-157, del Blend KLW (GHK + TB + BPC + KPV) de este catálogo."
      ]
    },
    variantes:[ {mg:"10 mg",vials:10,precio:1682} ] },
  { sku:"ARA", nombre:"ARA-290 (Cibinetida)", initials:"AR", linea:"recuperacion", frio:true,
    obj:["recuperacion"],
    descripcion:"Péptido de investigación in vitro. Material de referencia analítica.",
    cientifico:{
      area:"Investigación in vitro del receptor de reparación tisular derivado de la vía de eritropoyetina",
      mecanismo:"ARA-290 es un péptido relacionado estructuralmente con la eritropoyetina (EPO), diseñado para interactuar de forma preferente con el receptor heterodimérico de reparación innata (complejo receptor de EPO/CD131), sin activar de forma relevante la vía hematopoyética clásica. En estudios preclínicos e in vitro se ha reportado que este receptor participa en respuestas citoprotectoras y de modulación de la inflamación a nivel celular.",
      especificaciones:[
        "Presentación liofilizada en vial sellado, como reactivo de investigación en polvo.",
        "Grado de pureza analítico habitual para este tipo de péptido de referencia; el certificado de análisis del lote se gestiona por separado, bajo solicitud.",
        "Soluble en agua bacteriostática o agua estéril de grado laboratorio para su reconstitución previa a ensayos in vitro.",
        "Conservar liofilizado en congelación (aprox. -20 °C) protegido de la luz; una vez reconstituido, mantener en refrigeración durante el periodo experimental.",
        "Uso exclusivo como material de referencia analítica en entornos de laboratorio."
      ],
      sinergias:[
        "Se investiga con frecuencia junto con BPC-157 en modelos celulares orientados a procesos citoprotectores y de reparación tisular.",
        "También se estudia en combinación con TB-500 en ensayos in vitro relacionados con la respuesta celular a estrés e inflamación.",
        "Se emplea junto con GHK-Cu en algunos protocolos de investigación sobre remodelación tisular a nivel celular."
      ]
    },
    variantes:[ {mg:"10 mg",vials:10,precio:3434} ] },
  { sku:"GHKCU", nombre:"GHK-Cu", initials:"GH", linea:"recuperacion", frio:true,
    obj:["recuperacion","piel"],
    descripcion:"Tripéptido-cobre. Reactivo para estudios de matriz extracelular in vitro.",
    cientifico:{
      area:"Investigación in vitro de remodelación de matriz extracelular y biología del cobre",
      mecanismo:"GHK-Cu es un complejo tripéptido-cobre identificado en tejido humano; en modelos in vitro se ha reportado que estimula la síntesis de colágeno y glicosaminoglicanos por fibroblastos, además de modular la expresión de metaloproteinasas de matriz (MMPs) implicadas en el remodelado del tejido conectivo.",
      especificaciones:[
        "Presentación liofilizada en vial sellado, como reactivo de investigación en polvo.",
        "Grado de pureza analítico habitual para este tipo de complejo tripéptido-cobre; el certificado de análisis del lote se gestiona por separado, bajo solicitud.",
        "Soluble en agua bacteriostática o agua estéril de grado laboratorio para su reconstitución previa a ensayos in vitro.",
        "Conservar liofilizado en congelación y protegido de la luz para minimizar la oxidación del complejo de cobre; una vez reconstituido, mantener en refrigeración durante el periodo experimental.",
        "Uso exclusivo como material de referencia analítica en entornos de laboratorio."
      ],
      sinergias:[
        "Se combina frecuentemente con TB-500 y BPC-157 en el Glow Blend (BPC + GHK-Cu + TB) de este catálogo, orientado a estudios de matriz extracelular.",
        "Forma parte también del Blend KLW (GHK + TB + BPC + KPV), usado en investigación conjunta de remodelación tisular y modulación inflamatoria.",
        "Se estudia de forma comparativa con AHK-Cu, otro complejo tripéptido-cobre de este catálogo, en ensayos de biología dérmica in vitro."
      ]
    },
    variantes:[ {mg:"50 mg",vials:10,precio:876},{mg:"100 mg",vials:10,precio:1262} ] },
  { sku:"AHKCU", nombre:"AHK-Cu", initials:"AH", linea:"recuperacion", frio:true,
    obj:["recuperacion","piel"],
    descripcion:"Tripéptido-cobre de investigación in vitro. Reactivo de laboratorio.",
    cientifico:{
      area:"Investigación in vitro de estrés oxidativo y matriz dérmica",
      mecanismo:"AHK-Cu es un complejo tripéptido-cobre estructuralmente relacionado con GHK-Cu; en estudios in vitro con fibroblastos dérmicos se ha reportado actividad antioxidante y estimulación de componentes de matriz extracelular, si bien cuenta con un cuerpo de literatura publicada menor que el de GHK-Cu.",
      especificaciones:[
        "Presentación liofilizada en vial sellado, como reactivo de investigación en polvo.",
        "Grado de pureza analítico habitual para este tipo de complejo tripéptido-cobre; el certificado de análisis del lote se gestiona por separado, bajo solicitud.",
        "Soluble en agua bacteriostática o agua estéril de grado laboratorio para su reconstitución previa a ensayos in vitro.",
        "Conservar liofilizado en congelación y protegido de la luz para minimizar la oxidación del complejo de cobre; una vez reconstituido, mantener en refrigeración durante el periodo experimental.",
        "Uso exclusivo como material de referencia analítica en entornos de laboratorio."
      ],
      sinergias:[
        "Se estudia de forma comparativa y combinada con GHK-Cu en ensayos in vitro sobre matriz extracelular y estrés oxidativo dérmico.",
        "También se investiga junto con BPC-157 en modelos celulares de reparación tisular.",
        "Se combina en algunos protocolos con TB-500 para estudiar procesos conjuntos de migración celular y remodelación de matriz."
      ]
    },
    variantes:[ {mg:"20 mg",vials:10,precio:1332},{mg:"50 mg",vials:10,precio:1928} ] },

  /* ===================== LONGEVIDAD ===================== */
  { sku:"EPI", nombre:"Epitalon", initials:"EP", linea:"longevidad", frio:true,
    obj:["antienvejecimiento","sueno"],
    descripcion:"Tetrapéptido para estudios in vitro de senescencia celular y telómeros.",
    cientifico:{
      area:"Investigación in vitro sobre senescencia celular, longitud telomérica y regulación de la actividad de telomerasa.",
      mecanismo:"Epitalon es un tetrapéptido sintético (secuencia Ala-Glu-Asp-Gly, de dominio público en la literatura) estudiado como posible regulador de la expresión génica en cultivos celulares, con reportes que lo asocian a la modulación de la actividad de telomerasa y a cambios en el estado de la cromatina en líneas celulares somáticas. En modelos in vitro también se ha explorado su relación con la función pineal y la síntesis de melatonina como eje de investigación en biogerontología.",
      especificaciones:[
        "Presentación liofilizada en vial sellado, de uso exclusivo para laboratorio.",
        "Pureza de referencia típica para este grado de reactivo, verificable por HPLC.",
        "Soluble en agua bacteriostática para su reconstitución previa a ensayos in vitro.",
        "Conservar el vial liofilizado en congelación (-20 °C), protegido de la luz; una vez reconstituido, mantener refrigerado y usar en un periodo corto."
      ],
      sinergias:[
        "En el contexto de investigación sobre longevidad celular, Epitalon se combina frecuentemente con NAD+ para estudiar el eje regulación génica-metabolismo redox.",
        "También se explora junto con SS-31 (Elamipretida) en modelos que buscan relacionar función mitocondrial y senescencia.",
        "Algunos protocolos de investigación lo incorporan junto con Timosina alfa-1 al abordar el envejecimiento del sistema inmune en conjunto con la señalización celular."
      ]
    },
    variantes:[ {mg:"10 mg",vials:10,precio:1858},{mg:"50 mg",vials:10,precio:3714} ] },
  { sku:"NAD", nombre:"NAD+", initials:"NA", linea:"longevidad", frio:true,
    obj:["antienvejecimiento","energia"],
    descripcion:"Dinucleótido de referencia para investigación de metabolismo celular in vitro.",
    cientifico:{
      area:"Investigación in vitro de metabolismo energético celular, reacciones redox y vías de señalización dependientes de sirtuinas.",
      mecanismo:"El NAD+ es un dinucleótido que funge como cofactor esencial en reacciones de oxidorreducción y como sustrato consumido por enzimas como las sirtuinas (SIRT1-SIRT7), las poli-ADP-ribosa polimerasas (PARPs) y la CD38, todas ellas vinculadas en la literatura a la regulación del metabolismo mitocondrial y a estudios sobre senescencia celular. En modelos in vitro se ha reportado que la disponibilidad de NAD+ modula la actividad de estas vías enzimáticas y el estado redox de la célula.",
      especificaciones:[
        "Presentación liofilizada en vial sellado, material de referencia para investigación bioquímica.",
        "Pureza típica de este grado de reactivo, con verificación analítica por HPLC.",
        "Soluble en agua bacteriostática o agua estéril para su reconstitución en ensayos de laboratorio.",
        "Sensible a luz y temperatura: almacenar liofilizado en congelación (-20 °C); en solución mantener refrigerado y proteger de la luz."
      ],
      sinergias:[
        "NAD+ se utiliza frecuentemente junto con MOTS-c y AICAR en estudios in vitro sobre metabolismo energético y activación de AMPK.",
        "También se combina con SS-31 (Elamipretida) al investigar la función mitocondrial y el estrés oxidativo.",
        "En diseños de investigación sobre longevidad celular se explora junto con Epitalon para abordar la relación entre regulación génica y disponibilidad de cofactores redox."
      ]
    },
    variantes:[ {mg:"100 mg",vials:10,precio:1332},{mg:"500 mg",vials:10,precio:1716},{mg:"1000 mg",vials:10,precio:3468} ] },
  { sku:"SS31", nombre:"SS-31 (Elamipretida)", initials:"SS", linea:"longevidad", frio:true,
    obj:["antienvejecimiento","energia"],
    descripcion:"Péptido dirigido a mitocondria para investigación in vitro. Material de referencia.",
    cientifico:{
      area:"Investigación in vitro sobre bioenergética mitocondrial, cardiolipina y estrés oxidativo.",
      mecanismo:"SS-31 es un péptido de bajo peso molecular diseñado para concentrarse en la membrana mitocondrial interna, donde se ha reportado que se une selectivamente a la cardiolipina, un fosfolípido estructural de las crestas mitocondriales. En modelos in vitro esta interacción se ha asociado con la estabilización de la arquitectura de las crestas, una mejor eficiencia de la cadena de transporte de electrones y la reducción de la producción de especies reactivas de oxígeno (ROS).",
      especificaciones:[
        "Presentación liofilizada en vial sellado, material de referencia para investigación bioquímica.",
        "Pureza típica para este grado de reactivo, con verificación por HPLC.",
        "Soluble en agua bacteriostática para su reconstitución previa a ensayos in vitro.",
        "Almacenar liofilizado en congelación (-20 °C) protegido de luz; en solución conservar refrigerado y usar en ventana corta."
      ],
      sinergias:[
        "En estudios de bioenergética celular, SS-31 se combina frecuentemente con NAD+ para abordar de forma conjunta el metabolismo redox mitocondrial.",
        "También se investiga junto con MOTS-c, péptido derivado del ADN mitocondrial, en modelos centrados en señalización mitocondria-núcleo.",
        "Algunos diseños experimentales lo incluyen junto con Epitalon al explorar la intersección entre función mitocondrial y senescencia celular."
      ]
    },
    variantes:[ {mg:"10 mg",vials:10,precio:2664},{mg:"50 mg",vials:10,precio:8970} ] },
  { sku:"THY", nombre:"Thymalin", initials:"TY", linea:"longevidad", frio:true,
    obj:["antienvejecimiento","inmunidad"],
    descripcion:"Péptido tímico de investigación in vitro. Reactivo de laboratorio.",
    cientifico:{
      area:"Investigación in vitro sobre inmunomodulación y función del eje tímico.",
      mecanismo:"Thymalin corresponde a un complejo polipeptídico de origen tímico estudiado como regulador de la maduración y diferenciación de linfocitos T en modelos in vitro. La literatura sobre esta clase de extractos tímicos describe su capacidad para modular marcadores de superficie de células inmunes y modular la proporción entre subpoblaciones linfocitarias observada en cultivos celulares.",
      especificaciones:[
        "Presentación liofilizada en vial sellado, de uso exclusivo para laboratorio.",
        "Pureza de referencia típica para este grado de reactivo, con control analítico por HPLC.",
        "Soluble en agua bacteriostática para su reconstitución previa a ensayos in vitro.",
        "Conservar liofilizado en congelación (-20 °C) protegido de luz; una vez reconstituido, refrigerar y usar en periodo corto."
      ],
      sinergias:[
        "Thymalin se estudia frecuentemente junto con Timosina alfa-1 en modelos de investigación inmunológica que abordan distintas etapas de la maduración de linfocitos T.",
        "También se combina con Epitalon en líneas de investigación sobre el envejecimiento del eje neuroendócrino-inmune.",
        "Algunos protocolos lo incorporan junto con VIP al explorar la regulación neuroinmune en cultivos celulares."
      ]
    },
    variantes:[ {mg:"10 mg",vials:10,precio:2102} ] },
  { sku:"TA1", nombre:"Timosina alfa-1", initials:"TA", linea:"longevidad", frio:true,
    obj:["inmunidad","antienvejecimiento"],
    descripcion:"Péptido tímico de investigación inmunológica in vitro. Material de referencia.",
    cientifico:{
      area:"Investigación in vitro sobre inmunomodulación, maduración de linfocitos T y respuesta inmune innata/adaptativa.",
      mecanismo:"La timosina alfa-1 es un péptido de 28 residuos derivado de la protimosina alfa, estudiado por su interacción reportada con receptores tipo Toll (TLR2 y TLR9) en células dendríticas y su papel en la maduración de linfocitos T en modelos in vitro. La literatura científica describe su participación en la modulación de la respuesta inmune innata y adaptativa, incluyendo estudios sobre producción de citocinas en cultivos celulares.",
      especificaciones:[
        "Presentación liofilizada en vial sellado, material de referencia para investigación inmunológica.",
        "Pureza típica para este grado de reactivo, con verificación por HPLC.",
        "Soluble en agua bacteriostática para su reconstitución previa a ensayos in vitro.",
        "Almacenar liofilizado en congelación (-20 °C) protegido de luz; en solución conservar refrigerado y usar en ventana corta."
      ],
      sinergias:[
        "Timosina alfa-1 se combina frecuentemente con Thymalin en modelos de investigación sobre inmunomodulación tímica.",
        "También se explora junto con NAD+ al abordar la relación entre metabolismo celular y función inmune en cultivos.",
        "En diseños experimentales sobre longevidad se investiga junto con Epitalon para relacionar senescencia celular con capacidad inmunológica."
      ]
    },
    variantes:[ {mg:"5 mg",vials:10,precio:3084},{mg:"10 mg",vials:10,precio:4274} ] },

  /* ===================== HORMONALES ===================== */
  { sku:"CJC", nombre:"CJC-1295 sin DAC", initials:"CJ", linea:"hormonal", frio:true,
    obj:["hormonal","rendimiento"],
    descripcion:"Análogo de GHRH para investigación endocrina in vitro. Material de referencia.",
    cientifico:{
      area:"Eje somatotrópico GHRH/GH-IGF-1 - señalización del receptor de GHRH in vitro",
      mecanismo:"En la literatura se describe como un análogo modificado del fragmento GHRH(1-29) que actúa como agonista del receptor de GHRH (GHRH-R) en modelos de cultivo de células somatotropas hipofisarias, activando la vía Gs/adenilato ciclasa/AMPc asociada a la liberación pulsátil de hormona de crecimiento. Al no incorporar el complejo de afinidad a albúmina (DAC), los estudios in vitro reportan una cinética de señalización más corta que la de su análogo con DAC.",
      especificaciones:[
        "Presentación liofilizada en vial sellado para reconstitución en laboratorio.",
        "Grado de pureza analítico habitual para reactivos de investigación de este tipo; el certificado de análisis del lote se gestiona por separado, bajo solicitud.",
        "Soluble en agua bacteriostática o agua estéril grado reactivo para uso en ensayos in vitro.",
        "Conservar liofilizado a -20 °C protegido de luz y humedad; una vez reconstituido, mantener refrigerado y usar dentro del marco del protocolo experimental.",
        "Reactivo de uso exclusivo en investigación de laboratorio; no apto para consumo humano ni animal."
      ],
      sinergias:[
        "Se compara frecuentemente con CJC-1295 con DAC en estudios de cinética de liberación de GH, al compartir el mismo mecanismo agonista sobre el receptor de GHRH.",
        "En protocolos de investigación combinada se emplea junto con Ipamorelin para evaluar el efecto conjunto de un agonista de GHRH-R y un agonista de GHS-R1a sobre la secreción de GH in vitro, combinación reproducida en el Blend CJC-1295 + Ipamorelin del catálogo.",
        "Se utiliza junto con IGF-1 LR3 en modelos que estudian el eje GH-IGF-1 de forma completa.",
        "También se compara con Sermorelin como fragmento de GHRH de referencia y vida media corta."
      ]
    },
    variantes:[ {mg:"5 mg",vials:10,precio:2382},{mg:"10 mg",vials:10,precio:3434} ] },
  { sku:"CJCD", nombre:"CJC-1295 con DAC", initials:"CD", linea:"hormonal", frio:true,
    obj:["hormonal","rendimiento"],
    descripcion:"Análogo de GHRH (con DAC) para investigación endocrina in vitro.",
    cientifico:{
      area:"Eje somatotrópico GHRH/GH-IGF-1 - señalización prolongada del receptor de GHRH in vitro",
      mecanismo:"Comparte el mecanismo agonista sobre el receptor de GHRH (GHRH-R) descrito para esta clase de análogos, activando la vía Gs/AMPc/PKA en células pituitarias en cultivo. La incorporación del complejo de afinidad a albúmina (DAC) permite, según la literatura, una conjugación no covalente con albúmina sérica que prolonga la exposición del receptor a la señal agonista en modelos in vitro.",
      especificaciones:[
        "Presentación liofilizada en vial sellado.",
        "Grado de pureza analítico habitual para reactivos de investigación de este tipo; el certificado de análisis del lote se gestiona por separado, bajo solicitud.",
        "Soluble en agua bacteriostática para reconstitución en el laboratorio.",
        "Conservar liofilizado a -20 °C protegido de luz; tras reconstituir, refrigerar y usar dentro del marco del ensayo experimental.",
        "Reactivo de uso exclusivo en investigación in vitro; no apto para consumo humano ni animal."
      ],
      sinergias:[
        "Se compara habitualmente con CJC-1295 sin DAC en estudios de cinética de exposición prolongada frente a liberación corta.",
        "Se combina en protocolos de investigación con Ipamorelin, GHRP-2 acetato o GHRP-6 acetato para evaluar la sinergia entre un agonista de GHRH-R de acción prolongada y agonistas de GHS-R1a.",
        "Se utiliza junto con IGF-1 LR3 para estudiar la respuesta corriente abajo del eje GH-IGF-1 en cultivos celulares."
      ]
    },
    variantes:[ {mg:"5 mg",vials:10,precio:2382} ] },
  { sku:"IPA", nombre:"Ipamorelin", initials:"IP", linea:"hormonal", frio:true,
    obj:["hormonal","sueno"],
    descripcion:"Pentapéptido selectivo, secretagogo en modelos de investigación in vitro.",
    cientifico:{
      area:"Investigación de secretagogos de GH - agonismo del receptor de grelina (GHS-R1a) in vitro",
      mecanismo:"Pentapéptido sintético estudiado como agonista selectivo del receptor de grelina GHS-R1a, activando la vía de fosfolipasa C/IP3/Ca2+ en células somatotropas de modelos en cultivo para inducir liberación de GH. La literatura comparativa señala una activación cruzada mínima sobre receptores relacionados con ACTH/cortisol o prolactina frente a otros secretagogos peptídicos de esta clase.",
      especificaciones:[
        "Presentación liofilizada en vial sellado.",
        "Grado de pureza analítico habitual para reactivos de investigación de este tipo; el certificado de análisis del lote se gestiona por separado, bajo solicitud.",
        "Soluble en agua bacteriostática o agua estéril grado reactivo.",
        "Conservar liofilizado a -20 °C protegido de luz; una vez reconstituido, refrigerar y usar dentro del protocolo experimental.",
        "Reactivo de uso exclusivo en investigación de laboratorio; no apto para consumo humano ni animal."
      ],
      sinergias:[
        "Se combina frecuentemente con CJC-1295 (con o sin DAC) para estudiar el efecto conjunto de un agonista de GHRH-R y un agonista de GHS-R1a sobre la secreción de GH, combinación reproducida en el Blend CJC-1295 + Ipamorelin del catálogo.",
        "Se compara con GHRP-2 acetato y GHRP-6 acetato en estudios de selectividad de receptor, ya que comparten GHS-R1a pero muestran distinto perfil de activación hormonal cruzada.",
        "Se utiliza junto con Sermorelin en protocolos de investigación del eje GHRH/GHS-R1a combinado.",
        "Se estudia junto con IGF-1 LR3 como marcador corriente abajo del eje GH-IGF-1."
      ]
    },
    variantes:[ {mg:"5 mg",vials:10,precio:1366},{mg:"10 mg",vials:10,precio:2068} ] },
  { sku:"GHRP2", nombre:"GHRP-2 acetato", initials:"G2", linea:"hormonal", frio:true,
    obj:["hormonal","rendimiento"],
    descripcion:"Secretagogo peptídico de investigación in vitro. Material de referencia.",
    cientifico:{
      area:"Secretagogos peptídicos de GH - agonismo del receptor GHS-R1a in vitro",
      mecanismo:"Hexapéptido descrito en la literatura como agonista del receptor de grelina/secretagogos GHS-R1a, capaz de inducir liberación de GH en modelos de cultivo de células pituitarias. Los estudios comparativos reportan también cierta activación del eje hipotálamo-hipófisis-adrenal (ACTH/cortisol) en modelos preclínicos.",
      especificaciones:[
        "Presentación liofilizada en vial sellado, provisto como sal de acetato para mejorar la estabilidad del péptido.",
        "Grado de pureza analítico habitual para reactivos de investigación de este tipo; el certificado de análisis del lote se gestiona por separado, bajo solicitud.",
        "Soluble en agua bacteriostática para reconstitución en el laboratorio.",
        "Conservar liofilizado a -20 °C protegido de luz; una vez reconstituido, refrigerar y usar dentro del protocolo experimental.",
        "Reactivo de uso exclusivo en investigación de laboratorio; no apto para consumo humano ni animal."
      ],
      sinergias:[
        "Se compara frecuentemente con GHRP-6 acetato e Ipamorelin en estudios de selectividad sobre el receptor GHS-R1a.",
        "Se combina en protocolos de investigación con CJC-1295 (con o sin DAC) para evaluar la sinergia GHRH/GHS-R1a sobre la liberación de GH.",
        "Se utiliza junto con Sermorelin como referencia de agonista de GHRH-R de vida media corta.",
        "Se estudia junto con IGF-1 LR3 en modelos del eje GH-IGF-1."
      ]
    },
    variantes:[ {mg:"5 mg",vials:10,precio:2382},{mg:"10 mg",vials:10,precio:3820} ] },
  { sku:"GHRP6", nombre:"GHRP-6 acetato", initials:"G6", linea:"hormonal", frio:true,
    obj:["hormonal","rendimiento"],
    descripcion:"Secretagogo peptídico de investigación in vitro. Material de referencia.",
    cientifico:{
      area:"Secretagogos peptídicos de GH - agonismo del receptor GHS-R1a y vías orexigénicas in vitro",
      mecanismo:"Hexapéptido considerado mimético de grelina en la literatura, descrito como agonista del receptor GHS-R1a que induce liberación de GH en modelos de cultivo celular y activa vías orexigénicas asociadas al núcleo arcuato en modelos preclínicos. Los estudios comparativos reportan una mayor liberación concomitante de cortisol y prolactina frente a Ipamorelin.",
      especificaciones:[
        "Presentación liofilizada en vial sellado, provisto como sal de acetato para mejorar la estabilidad del péptido.",
        "Grado de pureza analítico habitual para reactivos de investigación de este tipo; el certificado de análisis del lote se gestiona por separado, bajo solicitud.",
        "Soluble en agua bacteriostática para reconstitución en el laboratorio.",
        "Conservar liofilizado a -20 °C protegido de luz; una vez reconstituido, refrigerar y usar dentro del protocolo experimental.",
        "Reactivo de uso exclusivo en investigación de laboratorio; no apto para consumo humano ni animal."
      ],
      sinergias:[
        "Se compara con Ipamorelin y GHRP-2 acetato en estudios de selectividad y perfil hormonal cruzado sobre el receptor GHS-R1a.",
        "Se combina con CJC-1295 (con o sin DAC) en protocolos de investigación de sinergia GHRH/GHS-R1a.",
        "Se utiliza junto con Sermorelin como referencia de agonista de GHRH-R.",
        "Se estudia junto con IGF-1 LR3 en el contexto del eje GH-IGF-1."
      ]
    },
    variantes:[ {mg:"5 mg",vials:10,precio:1226},{mg:"10 mg",vials:10,precio:2698} ] },
  { sku:"SMO", nombre:"Sermorelin", initials:"SR", linea:"hormonal", frio:true,
    obj:["hormonal","sueno"],
    descripcion:"Fragmento GRF (1-29). Estándar para ensayos del eje somatotrópico in vitro.",
    cientifico:{
      area:"Fragmento GRF(1-29) - agonismo del receptor de GHRH in vitro, estándar de referencia del eje somatotrópico",
      mecanismo:"Corresponde al fragmento natural de GHRH (aminoácidos 1-29), utilizado como estándar de referencia; actúa como agonista del receptor GHRH-R en modelos in vitro de células pituitarias, activando la vía Gs/AMPc para estimular la liberación de GH. La literatura describe una vida media corta debido a la rápida degradación enzimática de este fragmento.",
      especificaciones:[
        "Presentación liofilizada en vial sellado.",
        "Grado de pureza analítico habitual para reactivos de investigación de este tipo; el certificado de análisis del lote se gestiona por separado, bajo solicitud.",
        "Soluble en agua bacteriostática o agua estéril grado reactivo.",
        "Conservar liofilizado a -20 °C protegido de luz; una vez reconstituido, refrigerar y usar dentro del protocolo experimental.",
        "Reactivo de uso exclusivo en investigación de laboratorio; no apto para consumo humano ni animal."
      ],
      sinergias:[
        "Se utiliza como referencia comparativa frente a CJC-1295 (con y sin DAC), análogos de GHRH de mayor estabilidad.",
        "Se combina en protocolos de investigación con Ipamorelin, GHRP-2 acetato o GHRP-6 acetato para estudiar la sinergia GHRH/GHS-R1a.",
        "Se estudia junto con IGF-1 LR3 en modelos del eje GH-IGF-1 completo."
      ]
    },
    variantes:[ {mg:"5 mg",vials:10,precio:2734},{mg:"10 mg",vials:10,precio:3924} ] },
  { sku:"TSM", nombre:"Tesamorelin", initials:"TE", linea:"hormonal", frio:true,
    obj:["hormonal","perdida-peso"],
    descripcion:"Análogo de GHRH de investigación in vitro. Reactivo de laboratorio.",
    cientifico:{
      area:"Análogo estabilizado de GHRH - eje somatotrópico y metabolismo del tejido adiposo visceral in vitro",
      mecanismo:"Análogo sintético de GHRH con una modificación que le confiere mayor resistencia a la degradación enzimática por DPP-4, descrito en la literatura como agonista del receptor GHRH-R que activa la vía AMPc/PKA en modelos in vitro de secreción de GH. Estudios preclínicos han vinculado la activación de este eje con procesos de lipólisis en el tejido adiposo visceral. Este producto es un material de referencia de laboratorio, distinto del medicamento de prescripción aprobado que comparte el mismo nombre de clase.",
      especificaciones:[
        "Presentación liofilizada en vial sellado.",
        "Grado de pureza analítico habitual para reactivos de investigación de este tipo; el certificado de análisis del lote se gestiona por separado, bajo solicitud.",
        "Soluble en agua bacteriostática para reconstitución en el laboratorio.",
        "Conservar liofilizado a -20 °C protegido de luz; una vez reconstituido, refrigerar y usar dentro del protocolo experimental.",
        "Reactivo de laboratorio de uso exclusivo en investigación in vitro; no equivale al medicamento aprobado y no es apto para consumo humano ni animal."
      ],
      sinergias:[
        "Se compara con CJC-1295 sin DAC como análogos de GHRH con distinta estabilidad frente a proteasas.",
        "Se utiliza junto con IGF-1 LR3 para estudiar la respuesta corriente abajo del eje GH-IGF-1.",
        "En estudios metabólicos de investigación se combina con AOD-9604 para explorar vías relacionadas con la lipólisis del tejido adiposo."
      ]
    },
    variantes:[ {mg:"5 mg",vials:10,precio:2734},{mg:"10 mg",vials:10,precio:4626} ] },
  { sku:"IGF", nombre:"IGF-1 LR3", initials:"IG", linea:"hormonal", frio:true,
    obj:["rendimiento","recuperacion"],
    descripcion:"Factor de investigación in vitro. Material de referencia analítica.",
    cientifico:{
      area:"Señalización del receptor IGF-1R - proliferación y síntesis proteica celular in vitro",
      mecanismo:"Variante de investigación del IGF-1 humano, con una sustitución en la posición 3 (Arg3) y una extensión N-terminal que reduce su afinidad por las proteínas transportadoras (IGFBPs), prolongando su bioactividad en ensayos de cultivo celular. Actúa como agonista del receptor tirosina-cinasa IGF-1R, activando las vías PI3K/Akt y Ras/MAPK asociadas a proliferación y síntesis proteica en modelos in vitro.",
      especificaciones:[
        "Presentación liofilizada en vial sellado; cadena polipeptídica de mayor tamaño que los péptidos cortos de esta línea.",
        "Grado de pureza analítico habitual para reactivos de investigación de este tipo; el certificado de análisis del lote se gestiona por separado, bajo solicitud.",
        "Soluble en agua bacteriostática o agua estéril grado reactivo; requiere manejo cuidadoso durante la reconstitución para preservar su plegamiento.",
        "Conservar liofilizado a -20 °C protegido de luz; una vez reconstituido, refrigerar y usar dentro del protocolo experimental.",
        "Material de referencia analítica de uso exclusivo en investigación; no apto para consumo humano ni animal."
      ],
      sinergias:[
        "Se estudia como marcador corriente abajo del eje activado por los secretagogos de GH de esta línea, como CJC-1295, Ipamorelin y Sermorelin.",
        "Se combina en modelos de investigación con GHRP-2 acetato y GHRP-6 acetato para el estudio integral del eje GH-IGF-1.",
        "Se compara con Tesamorelin en modelos que estudian el eje GH-IGF-1 de forma completa."
      ]
    },
    variantes:[ {mg:"0.1 mg",vials:10,precio:1332},{mg:"1 mg",vials:10,precio:5816} ] },
  { sku:"KISS", nombre:"Kisspeptin-10", initials:"KS", linea:"hormonal", frio:true,
    obj:["hormonal"],
    descripcion:"Péptido de investigación del eje reproductivo in vitro. Reactivo de laboratorio.",
    cientifico:{
      area:"Eje reproductivo hipotálamo-hipófisis-gónadas (HPG) - señalización KISS1R/GPR54 in vitro",
      mecanismo:"Fragmento decapeptídico bioactivo de la kisspeptina, descrito en la literatura como agonista del receptor KISS1R (GPR54) expresado en neuronas productoras de GnRH, activando la vía Gq/fosfolipasa C/IP3 para inducir la liberación pulsátil de GnRH en modelos de investigación del eje reproductivo.",
      especificaciones:[
        "Presentación liofilizada en vial sellado.",
        "Grado de pureza analítico habitual para reactivos de investigación de este tipo; el certificado de análisis del lote se gestiona por separado, bajo solicitud.",
        "Soluble en agua bacteriostática o agua estéril grado reactivo.",
        "Conservar liofilizado a -20 °C protegido de luz; una vez reconstituido, refrigerar y usar dentro del protocolo experimental.",
        "Reactivo de laboratorio de uso exclusivo en investigación in vitro; no apto para consumo humano ni animal."
      ],
      sinergias:[
        "Se estudia junto con PT-141 (Bremelanotida) en paneles de investigación de neuroendocrinología reproductiva, dado que ambos actúan sobre circuitos centrales relacionados con la función sexual/reproductiva.",
        "Se combina en protocolos de investigación neuroendocrina con Selank y Semax, péptidos de la línea de investigación usados como referencia en estudios de modulación del sistema nervioso central."
      ]
    },
    variantes:[ {mg:"5 mg",vials:10,precio:1682},{mg:"10 mg",vials:10,precio:3118} ] },
  { sku:"PT141", nombre:"PT-141 (Bremelanotida)", initials:"PT", linea:"hormonal", frio:true,
    obj:["hormonal"],
    descripcion:"Análogo de melanocortina para investigación de receptores in vitro.",
    cientifico:{
      area:"Señalización de receptores de melanocortina (MC3R/MC4R) - investigación de circuitos centrales in vitro",
      mecanismo:"Análogo sintético de la hormona alfa-estimulante de melanocitos (alfa-MSH), descrito en la literatura científica pública como agonista no selectivo de los receptores de melanocortina MC3R y MC4R, activando la vía Gs/adenilato ciclasa/AMPc en modelos de investigación de circuitos neuronales asociados a la conducta sexual. Se trata de un reactivo de laboratorio de investigación, distinto del medicamento aprobado para uso clínico.",
      especificaciones:[
        "Presentación liofilizada en vial sellado.",
        "Grado de pureza analítico habitual para reactivos de investigación de este tipo; el certificado de análisis del lote se gestiona por separado, bajo solicitud.",
        "Soluble en agua bacteriostática para reconstitución en el laboratorio.",
        "Conservar liofilizado a -20 °C protegido de luz; una vez reconstituido, refrigerar y usar dentro del protocolo experimental.",
        "Reactivo de uso exclusivo en investigación de laboratorio; no apto para consumo humano ni animal."
      ],
      sinergias:[
        "Se compara con Melanotan I y Melanotan II en estudios de selectividad de receptores de melanocortina (MC1R frente a MC3R/MC4R).",
        "Se estudia junto con Kisspeptin-10 en el contexto de investigación neuroendocrina reproductiva."
      ]
    },
    variantes:[ {mg:"10 mg",vials:10,precio:2138} ] },
  { sku:"MT1", nombre:"Melanotan I", initials:"M1", linea:"hormonal", frio:true,
    obj:["piel","hormonal"],
    descripcion:"Análogo de melanocortina para investigación de pigmentación in vitro.",
    cientifico:{
      area:"Señalización del receptor MC1R - investigación de melanogénesis in vitro",
      mecanismo:"Análogo lineal de la alfa-MSH con mayor estabilidad frente a la degradación enzimática, descrito en la literatura como agonista selectivo del receptor de melanocortina MC1R en melanocitos, activando la vía Gs/AMPc/PKA que en modelos de cultivo celular se asocia a la inducción de tirosinasa y síntesis de eumelanina.",
      especificaciones:[
        "Presentación liofilizada en vial sellado.",
        "Grado de pureza analítico habitual para reactivos de investigación de este tipo; el certificado de análisis del lote se gestiona por separado, bajo solicitud.",
        "Soluble en agua bacteriostática para reconstitución en el laboratorio.",
        "Conservar liofilizado a -20 °C protegido de luz; una vez reconstituido, refrigerar y usar dentro del protocolo experimental.",
        "Reactivo de uso exclusivo en investigación de laboratorio; no apto para consumo humano ni animal."
      ],
      sinergias:[
        "Se compara con Melanotan II en estudios de selectividad de receptor, dado que este último activa además MC3R y MC4R.",
        "Se estudia junto con PT-141 (Bremelanotida) como referencia de agonistas de melanocortina con distinto perfil de receptor.",
        "En investigación sobre vías de pigmentación se combina con Glutatión para estudiar el balance oxidativo asociado a la melanogénesis en modelos celulares."
      ]
    },
    variantes:[ {mg:"10 mg",vials:10,precio:1928} ] },
  { sku:"MT2", nombre:"Melanotan II", initials:"M2", linea:"hormonal", frio:true,
    obj:["piel","hormonal"],
    descripcion:"Análogo de melanocortina para investigación de pigmentación in vitro.",
    cientifico:{
      area:"Señalización de receptores de melanocortina (MC1R/MC3R/MC4R) - pigmentación y circuitos centrales in vitro",
      mecanismo:"Análogo cíclico de la alfa-MSH descrito en la literatura como agonista no selectivo de múltiples receptores de melanocortina (MC1R, MC3R y MC4R), activando la vía Gs/AMPc tanto en melanocitos (vía asociada a pigmentación) como en circuitos hipotalámicos estudiados en modelos preclínicos.",
      especificaciones:[
        "Presentación liofilizada en vial sellado.",
        "Grado de pureza analítico habitual para reactivos de investigación de este tipo; el certificado de análisis del lote se gestiona por separado, bajo solicitud.",
        "Soluble en agua bacteriostática para reconstitución en el laboratorio.",
        "Conservar liofilizado a -20 °C protegido de luz; una vez reconstituido, refrigerar y usar dentro del protocolo experimental.",
        "Reactivo de uso exclusivo en investigación de laboratorio; no apto para consumo humano ni animal."
      ],
      sinergias:[
        "Se compara con Melanotan I en estudios de selectividad de receptor (MC1R frente a la activación combinada de MC1R/MC3R/MC4R).",
        "Se estudia junto con PT-141 (Bremelanotida) como análogos estructuralmente relacionados de melanocortina con foco en MC4R.",
        "En investigación de vías de pigmentación se combina con Glutatión para el estudio del balance oxidativo celular."
      ]
    },
    variantes:[ {mg:"10 mg",vials:10,precio:1928} ] },

  /* ===================== VITAMINAS ===================== */
  { sku:"GLUT", nombre:"Glutatión", initials:"GT", linea:"vitaminas", frio:true,
    obj:["piel","antienvejecimiento"],
    descripcion:"Tripéptido antioxidante de referencia para investigación in vitro.",
    cientifico:{
      area:"Homeostasis redox celular y estrés oxidativo in vitro",
      mecanismo:"El glutatión (GSH) es un tripéptido endógeno (glutamato-cisteína-glicina) que en modelos in vitro se ha estudiado como el principal sistema tiol-redox intracelular, actuando como cofactor de enzimas como la glutatión peroxidasa y la glutatión-S-transferasa implicadas en la neutralización de especies reactivas de oxígeno y en vías de destoxificación de fase II. La literatura de investigación preclínica ha reportado su participación en la modulación de marcadores de estrés oxidativo y en el mantenimiento del balance redox de la célula.",
      especificaciones:[
        "Presentación liofilizada en vial sellado, de uso exclusivo para reconstitución en entorno de laboratorio",
        "Grado reactivo típico para uso en investigación de laboratorio (grado analítico estándar de reactivo); el certificado de análisis se gestiona por separado, bajo solicitud",
        "Soluble en agua bacteriostática para preparación de soluciones de trabajo in vitro",
        "Conservar el liofilizado en refrigeración (2-8 °C); para almacenamiento prolongado se recomienda congelación",
        "Una vez reconstituido, mantener refrigerado, proteger de la luz y utilizar exclusivamente en investigación de laboratorio"
      ],
      sinergias:[
        "En diseños experimentales de estrés oxidativo y función mitocondrial se combina frecuentemente con NAD+, dado el papel de ambas moléculas en cofactores redox celulares.",
        "Se ha estudiado junto con SS-31 (Elamipretida) en modelos in vitro orientados a la protección mitocondrial frente al daño oxidativo.",
        "También se emplea junto con GHK-Cu en protocolos de investigación sobre modulación del microambiente redox y remodelación tisular in vitro.",
        "En líneas de investigación sobre inmunosenescencia se ha combinado con Timosina alfa-1 para explorar la interacción entre balance redox y respuesta inmune in vitro."
      ]
    },
    variantes:[ {mg:"600 mg",vials:10,precio:982},{mg:"1500 mg",vials:10,precio:1928} ] },

  /* ===================== INVESTIGACIÓN (neuro) ===================== */
  { sku:"SEL", nombre:"Selank", initials:"SK", linea:"investigacion", frio:true,
    obj:["sueno","cognicion"],
    descripcion:"Péptido de investigación de neuromoduladores in vitro. Uso de laboratorio.",
    cientifico:{
      area:"Modulación neuropeptídica de ansiedad y neuroplasticidad in vitro",
      mecanismo:"Selank es un análogo sintético heptapeptídico de la tuftsina, estudiado en modelos in vitro y preclínicos por su interacción con sistemas GABAérgicos y serotoninérgicos, así como por su capacidad reportada de inhibir la enzima enkefalinasa, prolongando la actividad de encefalinas endógenas. En la literatura científica se ha investigado su influencia sobre la expresión de BDNF en cultivos celulares y modelos animales.",
      especificaciones:[
        "Presentación liofilizada en vial sellado para reconstitución en laboratorio.",
        "Grado de pureza analítico habitual para reactivos de investigación de este tipo; el certificado de análisis del lote se gestiona por separado, bajo solicitud.",
        "Soluble en agua bacteriostática o agua estéril de uso exclusivo en investigación.",
        "Almacenamiento del liofilizado en refrigeración (2-8 °C); una vez reconstituido, mantener refrigerado dentro del protocolo experimental.",
        "Reactivo de laboratorio in vitro, no apto para consumo humano ni animal."
      ],
      sinergias:[
        "En diseños experimentales de neurociencia conductual, Selank se combina con frecuencia con Semax, ya que ambos derivan de líneas de investigación sobre neuropéptidos con efectos reportados sobre cognición y respuesta al estrés.",
        "Algunos protocolos in vitro exploran Selank junto con DSIP para estudiar de forma comparativa ejes relacionados con estrés, ansiedad y regulación del sueño.",
        "También se ha investigado en combinación con Epitalon dentro de líneas de estudio sobre neuromodulación y regulación de ejes neuroendocrinos en modelos preclínicos."
      ]
    },
    variantes:[ {mg:"5 mg",vials:10,precio:1332},{mg:"10 mg",vials:10,precio:2172} ] },
  { sku:"SEMAX", nombre:"Semax", initials:"SX", linea:"investigacion", frio:true,
    obj:["cognicion"],
    descripcion:"Heptapéptido de investigación in vitro. Sin indicaciones de uso humano.",
    cientifico:{
      area:"Investigación de neuropéptidos derivados de ACTH(4-10) y factores neurotróficos in vitro",
      mecanismo:"Semax es un heptapéptido sintético derivado del fragmento ACTH(4-10), estudiado en modelos in vitro y preclínicos por su capacidad reportada de modular la expresión de factores neurotróficos como BDNF y NGF, y su interacción con vías de señalización relacionadas con plasticidad neuronal. La literatura científica describe también efectos investigados sobre marcadores de neuroprotección en cultivos celulares.",
      especificaciones:[
        "Liofilizado estable envasado en vial de un solo uso para investigación.",
        "Grado de pureza analítico habitual para reactivos de investigación de este tipo; el certificado de análisis del lote se gestiona por separado, bajo solicitud.",
        "Reconstitución recomendada con agua bacteriostática para protocolos de laboratorio.",
        "Conservar el vial liofilizado en refrigeración o congelación según ficha técnica; una vez reconstituido, mantener refrigerado y protegido de la luz.",
        "Material de referencia in vitro, sin indicaciones de uso en humanos o animales."
      ],
      sinergias:[
        "Semax se investiga habitualmente junto con Selank en modelos comparativos de neuropéptidos con efecto reportado sobre cognición y respuesta adaptativa al estrés.",
        "En estudios sobre ejes neuroendocrinos y longevidad celular, se ha combinado en diseños experimentales con Epitalon y Thymalin.",
        "También se explora junto con DSIP en líneas de investigación sobre neuromodulación y ciclos de actividad y reposo en modelos preclínicos."
      ]
    },
    variantes:[ {mg:"5 mg",vials:10,precio:982},{mg:"10 mg",vials:10,precio:1472} ] },
  { sku:"DSIP", nombre:"DSIP", initials:"DS", linea:"investigacion", frio:true,
    obj:["sueno"],
    descripcion:"Péptido delta de investigación in vitro. Material de referencia.",
    cientifico:{
      area:"Investigación de péptidos moduladores del ciclo sueño-vigilia y del eje neuroendocrino in vitro",
      mecanismo:"DSIP (péptido inductor del sueño delta) es un nonapéptido endógeno cuyo mecanismo se ha estudiado en relación con la modulación de receptores GABAérgicos y con la regulación del eje hipotálamo-hipófisis-adrenal en modelos animales. Se ha reportado en literatura su influencia sobre patrones de ondas delta en registros electroencefalográficos experimentales y sobre la liberación de hormonas relacionadas con el estrés en estudios preclínicos.",
      especificaciones:[
        "Presentación liofilizada en vial sellado, de uso exclusivo en laboratorio.",
        "Grado de pureza analítico habitual para reactivos de investigación de este tipo; el certificado de análisis del lote se gestiona por separado, bajo solicitud.",
        "Soluble en agua bacteriostática para reconstitución en protocolos experimentales.",
        "Conservación del liofilizado en refrigeración (2-8 °C) o congelación para periodos prolongados, protegido de la luz.",
        "Material de referencia in vitro, no destinado a consumo humano ni animal."
      ],
      sinergias:[
        "DSIP se estudia con frecuencia junto con Selank en diseños experimentales sobre regulación del estrés y comportamiento de tipo ansiolítico.",
        "En líneas de investigación sobre cronobiología y ejes neuroendocrinos, se ha combinado con Epitalon, dado el papel reportado de este último en la modulación de la glándula pineal.",
        "También aparece en protocolos comparativos junto con Semax para el estudio de neuromodulación y ciclos de actividad cerebral."
      ]
    },
    variantes:[ {mg:"5 mg",vials:10,precio:1682},{mg:"10 mg",vials:10,precio:2664} ] },
  { sku:"SNAP8", nombre:"Snap-8", initials:"N8", linea:"investigacion", frio:false,
    obj:["piel"],
    descripcion:"Octapéptido de investigación cosmética in vitro. Reactivo de laboratorio.",
    cientifico:{
      area:"Investigación cosmética in vitro sobre inhibición de liberación de neurotransmisores en la unión neuromuscular",
      mecanismo:"Snap-8 (acetil octapéptido-3) es un octapéptido sintético diseñado como análogo extendido del extremo N-terminal de SNAP-25, proteína del complejo SNARE implicado en la fusión de vesículas sinápticas. En modelos in vitro se ha estudiado su capacidad de interferir con el ensamblaje de dicho complejo, reduciendo la liberación de neurotransmisores en la placa neuromuscular, mecanismo de interés para la investigación cosmética sobre la formación de líneas de expresión.",
      especificaciones:[
        "Presentación liofilizada en polvo, envasada para uso exclusivo en formulación y ensayo de laboratorio.",
        "Grado de pureza analítico habitual para este tipo de reactivo; el certificado de análisis del lote se gestiona por separado, bajo solicitud.",
        "Soluble en agua desionizada, agua bacteriostática o vehículos acuosos según el protocolo experimental.",
        "Almacenamiento en refrigeración (2-8 °C), protegido de humedad y luz directa.",
        "Reactivo de investigación cosmética in vitro, no apto para consumo humano ni animal."
      ],
      sinergias:[
        "En formulaciones experimentales de investigación cosmética, Snap-8 se combina con frecuencia con GHK-Cu, péptido de cobre estudiado por su papel en la remodelación de matriz extracelular.",
        "También se investiga junto con AHK-Cu en ensayos in vitro orientados al estudio de firmeza y densidad cutánea.",
        "Se ha explorado en combinación con Glutatión dentro de líneas de estudio sobre estrés oxidativo cutáneo y envejecimiento celular in vitro."
      ]
    },
    variantes:[ {mg:"10 mg",vials:10,precio:1122} ] },
  { sku:"VIP", nombre:"VIP", initials:"VP", linea:"investigacion", frio:true,
    obj:["inmunidad","cognicion"],
    descripcion:"Péptido intestinal vasoactivo de investigación in vitro. Material de referencia.",
    cientifico:{
      area:"Investigación de señalización mediada por receptores VPAC1/VPAC2 y modulación inmune in vitro",
      mecanismo:"El péptido intestinal vasoactivo (VIP) es un neuropéptido endógeno de 28 aminoácidos que actúa como agonista de los receptores VPAC1 y VPAC2, acoplados a proteína G, activando la vía del AMPc/PKA. En modelos in vitro y preclínicos se ha estudiado su papel en la modulación de la respuesta inmune, la relajación de músculo liso vascular e intestinal, y la comunicación en el eje neuroinmune-intestinal.",
      especificaciones:[
        "Presentación liofilizada en vial sellado para uso exclusivo en investigación.",
        "Grado de pureza analítico habitual para reactivos de investigación de este tipo; el certificado de análisis del lote se gestiona por separado, bajo solicitud.",
        "Reconstitución con agua bacteriostática recomendada para protocolos de laboratorio.",
        "Conservación en congelación o refrigeración estricta (2-8 °C) dada su sensibilidad como péptido de cadena larga; evitar ciclos repetidos de congelación-descongelación.",
        "Material de referencia in vitro, sin indicaciones de uso en humanos o animales."
      ],
      sinergias:[
        "Por su papel en el eje neuroinmune-intestinal, VIP se investiga con frecuencia junto con BPC-157, péptido ampliamente estudiado en modelos de integridad gastrointestinal.",
        "También se combina en diseños experimentales con KPV, tripéptido estudiado por sus propiedades antiinflamatorias, para explorar vías de modulación inmune de forma conjunta.",
        "En líneas de investigación sobre citoprotección y respuesta inflamatoria, se ha estudiado en combinación con ARA-290 (Cibinetida)."
      ]
    },
    variantes:[ {mg:"5 mg",vials:10,precio:1682},{mg:"10 mg",vials:10,precio:2382} ] },

  /* ===================== PREMIUM (mezclas / blends) ===================== */
  { sku:"BBTB", nombre:"Blend BPC-157 + TB-500", initials:"BT", linea:"premium", frio:true,
    obj:["recuperacion"],
    descripcion:"Mezcla de investigación (BPC-157 + TB-500). Reactivo de laboratorio, no terapéutico.",
    cientifico:{
      area:"Investigación in vitro de reparación tisular, angiogénesis y migración celular.",
      mecanismo:"Mezcla de dos péptidos de investigación estudiados en modelos preclínicos de reparación tisular. BPC-157 es un pentadecapéptido sintético derivado de una secuencia parcial de una proteína gástrica; en la literatura se ha reportado su interacción con vías relacionadas a angiogénesis (incluyendo señalización asociada a VEGFR2) y óxido nítrico, así como efectos sobre la migración de fibroblastos en ensayos de cultivo celular. TB-500 es un péptido sintético relacionado con la Timosina Beta-4 que, en modelos in vitro, se ha descrito como secuestrador de actina G, favoreciendo procesos de migración y diferenciación celular estudiados en laboratorio.",
      especificaciones:[
        "Presentación liofilizada en vial sellado, de uso exclusivo para investigación de laboratorio.",
        "Grado de pureza analítico habitual para reactivos de investigación de este tipo; el certificado de análisis del lote se gestiona por separado, bajo solicitud.",
        "Soluble en agua bacteriostática de grado laboratorio para su reconstitución.",
        "Conservar liofilizado en congelación; una vez reconstituido, mantener refrigerado (2-8 °C) y protegido de la luz.",
        "Reactivo destinado únicamente a estudios in vitro, no apto para consumo humano ni animal."
      ],
      sinergias:[
        "Este producto es en sí mismo una mezcla de investigación de BPC-157 y TB-500, combinando en un solo vial los mecanismos de reparación tisular y angiogénesis reportados para ambos péptidos por separado.",
        "En diseños experimentales de laboratorio suele combinarse con GHK-Cu, dado el interés conjunto en modelos de remodelación de matriz extracelular y señalización de cobre.",
        "También se ha documentado su uso junto con KPV en protocolos de investigación sobre modulación de la respuesta inflamatoria in vitro.",
        "El Agua bacteriostática es el insumo típico empleado para la reconstitución de ambos componentes de esta mezcla."
      ]
    },
    variantes:[ {mg:"10 mg (5+5)",vials:10,precio:2558},{mg:"20 mg (10+10)",vials:10,precio:4766} ] },
  { sku:"GLOW", nombre:"Glow Blend (BPC + GHK-Cu + TB)", initials:"GW", linea:"premium", frio:true,
    obj:["recuperacion","piel"],
    descripcion:"Mezcla de investigación (TB-500 10 mg + BPC-157 10 mg + GHK-Cu 50 mg). Uso de laboratorio.",
    cientifico:{
      area:"Investigación in vitro de remodelación de matriz extracelular y reparación cutánea/tisular.",
      mecanismo:"Mezcla de tres péptidos de investigación. GHK-Cu es un tripéptido complejado con cobre; la literatura describe su asociación con la activación de metaloproteinasas de matriz (MMPs) y con la estimulación de la síntesis de colágeno y remodelación de matriz extracelular en modelos de fibroblastos en cultivo. Se combina con BPC-157, péptido sintético estudiado en modelos preclínicos por su relación con vías de angiogénesis y migración de fibroblastos, y con TB-500, péptido relacionado con la Timosina Beta-4 descrito en ensayos in vitro como secuestrador de actina que favorece la motilidad celular.",
      especificaciones:[
        "Presentación liofilizada en vial sellado, de uso exclusivo para investigación de laboratorio.",
        "Grado de pureza analítico habitual para reactivos de investigación de este tipo; el certificado de análisis del lote se gestiona por separado, bajo solicitud.",
        "Reconstitución recomendada con agua bacteriostática de grado laboratorio.",
        "Conservación liofilizada en congelación; tras reconstituir, mantener en refrigeración (2-8 °C) y proteger de la luz.",
        "Material de referencia para estudios in vitro, no destinado a uso en humanos o animales."
      ],
      sinergias:[
        "Este blend combina en un solo vial tres péptidos del catálogo: TB-500, BPC-157 y GHK-Cu, integrando sus mecanismos reportados de reparación tisular, angiogénesis y remodelación de matriz extracelular.",
        "Se estudia frecuentemente junto con KPV en modelos in vitro orientados a la modulación de procesos inflamatorios asociados a la remodelación tisular.",
        "Algunos protocolos de laboratorio lo comparan o combinan con el Blend BPC-157 + TB-500, al compartir dos de sus tres componentes.",
        "El Agua bacteriostática se utiliza como solvente estándar para reconstituir esta mezcla de tres péptidos."
      ]
    },
    variantes:[ {mg:"70 mg",vials:10,precio:5080} ] },
  { sku:"KLW", nombre:"Blend KLW (GHK + TB + BPC + KPV)", initials:"KW", linea:"premium", frio:true,
    obj:["recuperacion"],
    descripcion:"Mezcla de investigación (GHK-Cu 50 + TB 10 + BPC 10 + KPV 10). Uso de laboratorio.",
    cientifico:{
      area:"Investigación in vitro de reparación tisular, remodelación de matriz extracelular y modulación de la respuesta inflamatoria.",
      mecanismo:"Mezcla de cuatro péptidos de investigación. GHK-Cu (tripéptido-cobre) se ha estudiado por su relación con la activación de metaloproteinasas de matriz y la síntesis de colágeno en modelos de fibroblastos; TB-500, péptido análogo a Timosina Beta-4, se describe como secuestrador de actina G en ensayos de migración celular; BPC-157 se ha reportado en modelos preclínicos en relación con vías de angiogénesis y reparación de tejido; KPV, tripéptido derivado de la región C-terminal de la alfa-MSH, se ha estudiado in vitro por su capacidad de modular vías de señalización inflamatoria como NF-κB en modelos celulares.",
      especificaciones:[
        "Presentación liofilizada en vial sellado, de uso exclusivo para investigación de laboratorio.",
        "Grado de pureza analítico habitual para reactivos de investigación de este tipo; el certificado de análisis del lote se gestiona por separado, bajo solicitud.",
        "Soluble en agua bacteriostática de grado laboratorio para su reconstitución.",
        "Almacenar liofilizado en congelación; una vez reconstituido, conservar refrigerado (2-8 °C) y protegido de la luz.",
        "Uso exclusivo como reactivo de laboratorio en modelos in vitro."
      ],
      sinergias:[
        "Esta mezcla combina cuatro péptidos del catálogo: GHK-Cu, TB-500, BPC-157 y KPV, integrando en un solo producto sus mecanismos reportados de reparación tisular, remodelación de matriz y modulación inflamatoria.",
        "Comparte tres de sus componentes con el Glow Blend (BPC + GHK-Cu + TB), por lo que ambos se emplean en líneas de investigación afines sobre reparación tisular.",
        "También se relaciona con el Blend BPC-157 + TB-500, del cual retoma dos de los cuatro péptidos incluidos.",
        "El Agua bacteriostática es el solvente de referencia utilizado para reconstituir los cuatro componentes de esta mezcla."
      ]
    },
    variantes:[ {mg:"80 mg",vials:10,precio:7078} ] },
  { sku:"CJCIPA", nombre:"Blend CJC-1295 + Ipamorelin", initials:"CP", linea:"premium", frio:true,
    obj:["hormonal","sueno"],
    descripcion:"Mezcla de investigación (CJC-1295 sin DAC 5 mg + Ipamorelin 5 mg). Material de referencia.",
    cientifico:{
      area:"Investigación in vitro del eje somatotrópico (GHRH / receptor de secretagogos de GH) y liberación de hormona de crecimiento.",
      mecanismo:"Mezcla de dos péptidos de investigación relacionados con el eje de secreción de hormona de crecimiento. CJC-1295 (sin DAC) es un análogo sintético de la hormona liberadora de GH (GHRH); la literatura describe su unión al receptor de GHRH en somatotropos hipofisarios y la activación de la vía cAMP/PKA en modelos de laboratorio. Ipamorelin es un péptido estudiado como agonista selectivo del receptor de secretagogos de GH (GHS-R1a, receptor de grelina), reportado en estudios preclínicos por estimular la liberación de GH con baja activación de otras vías hormonales asociadas (como cortisol o prolactina) en modelos experimentales.",
      especificaciones:[
        "Presentación liofilizada en vial sellado, de uso exclusivo para investigación de laboratorio.",
        "Grado de pureza analítico habitual para reactivos de investigación de este tipo; el certificado de análisis del lote se gestiona por separado, bajo solicitud.",
        "Reconstitución recomendada con agua bacteriostática de grado laboratorio.",
        "Conservar liofilizado en congelación; tras la reconstitución, mantener refrigerado (2-8 °C) y protegido de la luz.",
        "Material de referencia para ensayos in vitro, no apto para uso en humanos o animales."
      ],
      sinergias:[
        "Esta mezcla combina dos péptidos del catálogo, CJC-1295 sin DAC e Ipamorelin, integrando en un solo vial los mecanismos de liberación de GH descritos para un análogo de GHRH y un agonista de GHS-R1a.",
        "En modelos de investigación sobre el eje somatotrópico suele compararse con Tesamorelin, otro análogo de GHRH estudiado en el ámbito preclínico.",
        "También se relaciona en el catálogo con Sermorelin, péptido de la misma vía de señalización de GHRH utilizado como referencia comparativa en estudios de secreción de GH.",
        "El Agua bacteriostática es el insumo estándar empleado para la reconstitución de ambos componentes de esta mezcla."
      ]
    },
    variantes:[ {mg:"10 mg (5+5)",vials:10,precio:2734} ] },
  { sku:"CAGSEM", nombre:"Blend Cagrilintide + Semaglutide", initials:"CS", linea:"premium", frio:true,
    obj:["perdida-peso"],
    descripcion:"Mezcla de investigación (Cagrilintide 5 mg + Semaglutide 5 mg). Material de referencia.",
    cientifico:{
      area:"Investigación in vitro de señalización metabólica combinada de las vías de amilina y GLP-1.",
      mecanismo:"Mezcla de dos péptidos de investigación cuyo nombre coincide con clases farmacológicas ampliamente descritas en la literatura científica; este producto corresponde a un material de referencia de laboratorio y no al medicamento de prescripción aprobado. La clase de Semaglutide se estudia como agonista del receptor de GLP-1 (GLP-1R), un receptor acoplado a proteína Gs, cuya activación en modelos in vitro se asocia con incremento de AMPc y modulación de vías relacionadas con la secreción de insulina en líneas celulares pancreáticas. La clase de Cagrilintide se ha estudiado como agonista de larga duración del receptor de amilina (complejo receptor de calcitonina/RAMP), reportándose en investigación preclínica su interacción con vías de señalización relacionadas con la saciedad en modelos experimentales.",
      especificaciones:[
        "Presentación liofilizada en vial sellado, de uso exclusivo para investigación de laboratorio.",
        "Grado de pureza analítico habitual para reactivos de investigación de este tipo; el certificado de análisis del lote se gestiona por separado, bajo solicitud.",
        "Reconstitución recomendada con agua bacteriostática de grado laboratorio.",
        "Conservación liofilizada en congelación; una vez reconstituido, mantener refrigerado (2-8 °C) y protegido de la luz.",
        "Material de referencia destinado exclusivamente a estudios in vitro/preclínicos, no apto para uso clínico ni consumo humano o animal."
      ],
      sinergias:[
        "Esta mezcla combina dos péptidos del catálogo, Cagrilintide y Semaglutide, reunidos en un solo vial para estudios comparativos sobre señalización combinada amilina/GLP-1.",
        "En líneas de investigación metabólica se compara frecuentemente con Tirzepatide, péptido estudiado por su actividad dual sobre receptores de GIP y GLP-1.",
        "También se relaciona con Retatrutide, agonista de investigación de múltiples receptores metabólicos utilizado como referencia comparativa en ensayos in vitro.",
        "El Agua bacteriostática es el solvente estándar empleado para reconstituir ambos componentes de esta mezcla."
      ]
    },
    variantes:[ {mg:"10 mg (5+5)",vials:10,precio:3540} ] },

  /* ===================== LABORATORIO (insumos) ===================== */
  { sku:"BAC", nombre:"Agua bacteriostática", initials:"BW", linea:"laboratorio", frio:false,
    obj:[],
    descripcion:"Solvente estéril para reconstitución en laboratorio. Insumo de investigación.",
    cientifico:{
      area:"Insumo de laboratorio para la reconstitución de péptidos liofilizados en contextos de investigación in vitro/preclínica.",
      mecanismo:"No se trata de un principio activo ni posee actividad farmacológica o biológica propia: es un diluyente estéril cuya función es solubilizar péptidos liofilizados para su manejo en el laboratorio. El agente conservador antimicrobiano que contiene inhibe el crecimiento bacteriano dentro del vial durante extracciones múltiples en el entorno de investigación, sin interactuar con las vías de señalización de los péptidos que se reconstituyen con él.",
      especificaciones:[
        "Composición típica de este grado de agua bacteriostática: agua estéril grado reactivo con aproximadamente 0.9% de alcohol bencílico como conservador antimicrobiano (formulación de referencia estándar para este tipo de diluyente).",
        "Presentación en vial estéril multi-extracción, de uso exclusivo en laboratorio.",
        "Elaborada conforme a las especificaciones habituales de este grado de reactivo (filtración estéril, bajo contenido de pirógenos); esto describe una característica típica del grado de reactivo y no constituye una certificación de lote — el certificado de análisis se gestiona por separado, bajo solicitud.",
        "Conservar en refrigeración (2-8 °C), protegido de la luz, una vez iniciado el vial.",
        "Insumo previsto únicamente para la reconstitución de péptidos liofilizados con fines de investigación in vitro/preclínica; no destinado a uso humano o animal."
      ],
      sinergias:[
        "Se emplea de forma rutinaria en el laboratorio para reconstituir péptidos liofilizados como Tirzepatide, Retatrutide o BPC-157 antes de su manejo experimental.",
        "Es el solvente habitual para preparar blends del catálogo, como el Blend CJC-1295 + Ipamorelin o el Blend BPC-157 + TB-500, previo a los ensayos.",
        "Su uso es transversal a prácticamente todos los péptidos liofilizados de la tienda, incluyendo referencias de investigación como Epitalon o Selank.",
        "También se utiliza para reconstituir compuestos de la línea hormonal en investigación, como Ipamorelin o Sermorelin, antes de su empleo en protocolos de laboratorio."
      ]
    },
    variantes:[ {mg:"3 ml",vials:10,precio:350},{mg:"10 ml",vials:10,precio:526} ] }
];
