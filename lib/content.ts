// Banco de microcápsulas de AgroAprende.
// Cada cápsula refuerza una competencia del instrumento de evaluación, pero con
// escenarios y preguntas DISTINTAS a las del examen para evitar la memorización.

export type Question = {
  id: string;
  q: string;
  options: string[];
  answer: number; // índice de la opción correcta
  why: string; // retroalimentación
};

export type Capsule = {
  id: string;
  moduleId: ModuleId;
  title: string;
  minutes: number;
  intro: string;
  points: string[];
  keyFact: string;
  commonError: string;
  questions: Question[];
};

export type ModuleId = "empaque" | "frio" | "seguridad";

export type Module = {
  id: ModuleId;
  title: string;
  short: string;
  icon: string;
  color: string;
  description: string;
};

export const MODULES: Module[] = [
  {
    id: "empaque",
    title: "Empaque e industrialización",
    short: "Empaque",
    icon: "📦",
    color: "#2f9e44",
    description:
      "Llenado en caliente, cierres, envases flexibles, doble cierre, formulación de geles y envases PET.",
  },
  {
    id: "frio",
    title: "Gestión térmica y cadena de frío",
    short: "Cadena de frío",
    icon: "❄️",
    color: "#1c7ed6",
    description:
      "Autoclave, choque térmico, congelación, enfriamiento post-proceso, almacenamiento y punto de rocío.",
  },
  {
    id: "seguridad",
    title: "Higiene y seguridad en planta",
    short: "Higiene y seguridad",
    icon: "🦺",
    color: "#e8590c",
    description:
      "Riesgo botulínico, equipos a presión y LOTO, limpieza CIP, política de vidrio, químicos y cloración.",
  },
];

export const PASS_PCT = 70; // por debajo: requiere refuerzo con IA
export const MASTERY_PCT = 80; // desde aquí: dominado
export const DAILY_GOAL_MIN = 15; // meta diaria de uso
export const MIN_DAILY_MIN = 10; // mínimo diario para contar racha

export const CAPSULES: Capsule[] = [
  // ───────────────────────── EMPAQUE ─────────────────────────
  {
    id: "e1",
    moduleId: "empaque",
    title: "Llenado en caliente y formación de vacío",
    minutes: 4,
    intro:
      "En el llenado en caliente (hot-fill) el vacío no lo crea una máquina: lo crea la física del enfriamiento. Si fallan la temperatura o el espacio de cabeza, falla el vacío.",
    points: [
      "El vacío se forma cuando el vapor y el producto caliente del espacio de cabeza se condensan y contraen al enfriarse.",
      "En productos ácidos (pH < 4.6) se trabaja típicamente con temperatura de llenado ≥ 85 °C; cada minuto de espera antes del tapado le resta temperatura.",
      "Espacio de cabeza demasiado grande = más aire atrapado = menos vacío. Demasiado pequeño = riesgo de contacto con la tapa y fallas de cierre.",
      "Invertir o inclinar el envase unos minutos (según procedimiento) permite que el producto caliente pasteurice la tapa y el cuello.",
      "Verificación en línea: botón de seguridad hundido, vacuómetro por muestreo y sonido seco al golpear la tapa.",
    ],
    keyFact:
      "Temperatura de llenado + espacio de cabeza correcto + tapado inmediato = vacío confiable.",
    commonError:
      "Culpar a la formulación (pectina, Brix) cuando la causa real es que el producto se enfrió antes de tapar.",
    questions: [
      {
        id: "e1q1",
        q: "Un supervisor quiere un registro de control en la llenadora en caliente que permita anticipar problemas de vacío. ¿Qué dato conviene registrar periódicamente?",
        options: [
          "La temperatura del producto en el momento del tapado.",
          "El color de las tapas.",
          "La humedad relativa de la sala de envasado.",
          "El número de operarios en la línea.",
        ],
        answer: 0,
        why: "La temperatura al tapar es la variable que más influye en el vacío final; registrarla permite corregir antes de que haya lotes defectuosos.",
      },
      {
        id: "e1q2",
        q: "¿Por qué un espacio de cabeza demasiado PEQUEÑO también es un problema en el llenado en caliente?",
        options: [
          "Porque aumenta la acidez del producto.",
          "Porque el producto puede tocar el compuesto de la tapa y ensuciar la zona de cierre, y queda poco volumen para formar vacío.",
          "Porque hace que el botón de seguridad quede siempre hundido.",
          "No es un problema: mientras menos espacio, mejor.",
        ],
        answer: 1,
        why: "El espacio de cabeza debe estar en rango: ni tan grande que atrape aire, ni tan pequeño que el producto interfiera con el sellado.",
      },
      {
        id: "e1q3",
        q: "En un néctar envasado en caliente en vidrio, el vacío medido al día siguiente es mayor que el medido 5 minutos después del tapado. ¿Por qué?",
        options: [
          "Porque el vidrio absorbe aire durante la noche.",
          "Porque la tapa se sigue ajustando sola.",
          "Porque el vacío termina de formarse cuando el producto se enfría por completo y el vapor condensa.",
          "Porque el producto fermenta y consume gases.",
        ],
        answer: 2,
        why: "El vacío depende de la contracción y condensación al enfriar; por eso la medición final se hace con el envase frío.",
      },
      {
        id: "e1q4",
        q: "En hot-fill de productos ácidos, una práctica habitual para asegurar la higiene de la tapa es:",
        options: [
          "Enfriar en agua helada inmediatamente después del tapado.",
          "Invertir o inclinar el envase un tiempo corto para que el producto caliente contacte la tapa.",
          "Lavar las tapas con agua a temperatura ambiente.",
          "Usar tapas de mayor diámetro.",
        ],
        answer: 1,
        why: "El contacto del producto caliente con la cara interna de la tapa y el cuello los pasteuriza.",
      },
    ],
  },
  {
    id: "e2",
    moduleId: "empaque",
    title: "Cierres twist-off y vapor en el espacio de cabeza",
    minutes: 4,
    intro:
      "En las cerradoras automáticas, el vacío depende de desplazar el aire del espacio de cabeza justo antes de que la tapa selle.",
    points: [
      "En las cerradoras steam-flow, un chorro de vapor barre el aire del cuello del envase en el instante del cierre; cuando ese vapor condensa, aparece el vacío.",
      "Falso vacío: la tapa 'hace clic' o suena al presionarla. Revisar flujo, presión y posición de la boquilla de vapor.",
      "Otras variables: temperatura del producto, espacio de cabeza, ablandamiento del compuesto sellante (plastisol) y alineación tapa–frasco.",
      "Una tapa montada (colocada inclinada) produce sello incompleto aunque el vapor sea correcto.",
      "Controles: vacuómetro y torque de remoción por muestreo periódico, con registro.",
    ],
    keyFact: "Sin vapor en el espacio de cabeza al momento del cierre, el aire se queda adentro.",
    commonError:
      "Ajustar velocidad de bandas o lavado de frascos cuando el problema está en la inyección de vapor.",
    questions: [
      {
        id: "e2q1",
        q: "Tras subir la velocidad de la cerradora de 120 a 180 frascos/min, los vacíos bajan aunque la temperatura del producto no cambió. ¿Qué explicación es más coherente?",
        options: [
          "La faja transportadora enfría el producto.",
          "Cada frasco pasa menos tiempo bajo el barrido de vapor y queda más aire en el espacio de cabeza.",
          "El vidrio se dilata con la velocidad.",
          "La etiqueta absorbe el calor del frasco.",
        ],
        answer: 1,
        why: "Al aumentar la velocidad hay que revalidar el barrido de vapor: menos tiempo de exposición significa menos aire desplazado.",
      },
      {
        id: "e2q2",
        q: "¿Qué medición objetiva, por muestreo, confirma el nivel de vacío de los frascos con tapa twist-off?",
        options: [
          "Vacuómetro de punzón.",
          "Refractómetro.",
          "pH-metro.",
          "Balanza de peso neto.",
        ],
        answer: 0,
        why: "El vacuómetro de punzón da un valor numérico de vacío que se compara con la especificación y se registra.",
      },
      {
        id: "e2q3",
        q: "¿Por qué la inyección de vapor genera vacío al enfriarse el frasco?",
        options: [
          "El vapor reacciona con el producto y lo hace más denso.",
          "El vapor endurece la tapa.",
          "El vapor desplaza el aire y, al condensarse, reduce drásticamente su volumen.",
          "El vapor elimina el compuesto sellante.",
        ],
        answer: 2,
        why: "El vapor ocupa el espacio de cabeza en lugar del aire; al condensar se vuelve agua líquida de volumen mínimo y deja presión reducida.",
      },
      {
        id: "e2q4",
        q: "Una tapa montada (colocada inclinada) en cierre twist-off provoca principalmente:",
        options: [
          "Mejor vacío.",
          "Oxidación del vidrio.",
          "Nada, si se aplica más vapor.",
          "Sello incompleto y pérdida de hermeticidad.",
        ],
        answer: 3,
        why: "Si las uñas (lugs) no asientan bien, el compuesto no sella en todo el perímetro.",
      },
    ],
  },
  {
    id: "e3",
    moduleId: "empaque",
    title: "Envases flexibles (retort pouch) y sello térmico",
    minutes: 4,
    intro:
      "El retort pouch es un laminado multicapa. Su punto débil es el sello: si la zona de sellado se contamina, la fusión no es hermética.",
    points: [
      "Laminado típico: PET / aluminio / polipropileno. La capa interna de PP es la que se funde para sellar.",
      "La calidad del sello depende de tres variables: temperatura de mordazas, presión y tiempo de permanencia.",
      "Producto, grasa, partículas o humedad en la zona de sello impiden la fusión: canales, sellos débiles y roturas.",
      "Prevención: boquillas con corte anti-goteo o succión inversa, protectores de la zona de sello y llenado sin salpicaduras.",
      "Controles: resistencia del sello por tracción (ASTM F88), prueba de estallido e inspección de arrugas y canales.",
      "El aire residual en la bolsa se expande en el autoclave y tensiona los sellos: se controla con contrapresión.",
    ],
    keyFact: "Zona de sello limpia + temperatura, presión y tiempo correctos = sello hermético.",
    commonError: "Subir la temperatura de mordazas para 'compensar' un sello contaminado.",
    questions: [
      {
        id: "e3q1",
        q: "En una selladora de bolsas de mermelada aparecen sellos débiles. El operario sube la temperatura de mordazas, los defectos siguen y ahora el laminado se arruga. ¿Qué debió revisar primero?",
        options: [
          "La marca del cartón de embalaje.",
          "Que la zona de sello estuviera limpia y que las mordazas estuvieran alineadas y paralelas.",
          "La humedad del almacén de producto terminado.",
          "El pH de la mermelada.",
        ],
        answer: 1,
        why: "Subir la temperatura no corrige un sello contaminado o mordazas desalineadas; solo daña el laminado.",
      },
      {
        id: "e3q2",
        q: "Las tres variables que gobiernan la calidad de un sello térmico son:",
        options: [
          "Temperatura, presión y tiempo de permanencia de las mordazas.",
          "Color, peso y tamaño de la bolsa.",
          "pH, Brix y viscosidad.",
          "Humedad ambiental, ruido e iluminación.",
        ],
        answer: 0,
        why: "Son los parámetros de la selladora que definen la fusión de la capa sellante.",
      },
      {
        id: "e3q3",
        q: "¿Qué prueba mide la fuerza necesaria para separar las caras de un sello de envase flexible?",
        options: [
          "Medición de grados Brix.",
          "Corte destructivo de doble cierre.",
          "Resistencia del sello por tracción (ASTM F88).",
          "Vacuometría.",
        ],
        answer: 2,
        why: "ASTM F88 es el método estándar de resistencia de sellos en materiales flexibles.",
      },
      {
        id: "e3q4",
        q: "En el autoclave, una bolsa con exceso de aire residual tiende a:",
        options: [
          "Esterilizarse mejor.",
          "Encogerse sin consecuencias.",
          "Mejorar la transferencia de calor.",
          "Expandirse y forzar los sellos; por eso se usa contrapresión.",
        ],
        answer: 3,
        why: "El aire se expande con el calor, tensiona el sello y además dificulta la transferencia de calor.",
      },
    ],
  },
  {
    id: "e4",
    moduleId: "empaque",
    title: "Doble cierre en envases de hojalata",
    minutes: 5,
    intro:
      "El doble cierre es el corazón de la hermeticidad de una lata. Se forma en dos operaciones y se verifica con evaluación destructiva.",
    points: [
      "Rulina de 1.ª operación: enrolla el borde de la tapa con la pestaña del cuerpo y forma los ganchos.",
      "Rulina de 2.ª operación: aplana y comprime los ganchos para lograr la hermeticidad.",
      "Medidas críticas: gancho de cuerpo, gancho de tapa, traslape, espesor, altura y profundidad de avellanado.",
      "Traslape insuficiente o ganchos cortos se corrigen ajustando perfil y presión de las rulinas.",
      "Evaluación visual frecuente (≈ cada 30 min) y destructiva periódica (≈ cada 4 h), además de tras arranques, atascos o ajustes.",
    ],
    keyFact: "1.ª operación forma, 2.ª operación sella. Ambas se calibran con datos de evaluación destructiva.",
    commonError: "Intentar compensar un mal cierre con más vacío o más líquido de gobierno.",
    questions: [
      {
        id: "e4q1",
        q: "¿Qué función cumple la rulina de segunda operación?",
        options: [
          "Formar inicialmente los ganchos.",
          "Aplanar y comprimir los ganchos para lograr hermeticidad.",
          "Dosificar el compuesto sellante.",
          "Centrar la lata en la banda.",
        ],
        answer: 1,
        why: "La 2.ª operación aprieta el cierre ya formado; la 1.ª lo forma.",
      },
      {
        id: "e4q2",
        q: "Tras un atasco en la cerradora de latas de espárragos, ¿qué corresponde antes de liberar la producción?",
        options: [
          "Evaluación destructiva del doble cierre de latas de cada cabezal.",
          "Solo inspeccionar visualmente una lata.",
          "Continuar y revisar al final del turno.",
          "Aumentar la velocidad para recuperar producción.",
        ],
        answer: 0,
        why: "Un atasco puede desajustar rulinas o mandriles; se verifica cada cabezal antes de continuar.",
      },
      {
        id: "e4q3",
        q: "En producción continua de conservas en lata, ¿con qué frecuencia típica se realiza la evaluación destructiva del doble cierre?",
        options: [
          "Una vez al mes.",
          "Solo cuando un cliente reclama.",
          "Aproximadamente cada 4 horas y además tras arranques, atascos o ajustes.",
          "Una vez por año, en la auditoría.",
        ],
        answer: 2,
        why: "La práctica de referencia (p. ej. FDA 21 CFR 113) combina inspección visual frecuente con evaluación destructiva periódica.",
      },
      {
        id: "e4q4",
        q: "Si la rulina de segunda operación queda demasiado apretada, ¿qué riesgo aparece?",
        options: [
          "Ganchos cortos por falta de enrollado.",
          "Fractura o corte del metal en el cierre y daño del compuesto sellante.",
          "Mayor vacío dentro de la lata.",
          "Ninguno: mientras más apretado, más hermético.",
        ],
        answer: 1,
        why: "Tanto un cierre flojo como uno excesivamente apretado comprometen la hermeticidad.",
      },
    ],
  },
  {
    id: "e5",
    moduleId: "empaque",
    title: "Formulación de geles: pH, Brix y pectina",
    minutes: 4,
    intro:
      "Un gel de pectina estable es un equilibrio de tres factores. Si uno se desbalancea aparecen sinéresis, gel débil o gel quebradizo.",
    points: [
      "Pectina de alto metoxilo (HM): necesita ~60–65 °Brix y pH ~2.8–3.4 (óptimo ~3.0–3.2) al mismo tiempo.",
      "pH muy bajo: gel duro que suelta líquido (sinéresis). pH alto: gel débil. Poco azúcar: gel blando.",
      "Pectina de bajo metoxilo (LM): gelifica con calcio y permite productos bajos en azúcar.",
      "El ácido se añade al final de la cocción para no degradar la pectina por calor prolongado en medio ácido.",
      "Controles: refractómetro (°Brix), pH-metro calibrado y prueba de plato frío.",
    ],
    keyFact: "Brix, pH y pectina se calibran juntos; no se corrige uno sin mirar los otros dos.",
    commonError: "Prolongar la cocción o la pasteurización para 'arreglar' un gel mal formulado.",
    questions: [
      {
        id: "e5q1",
        q: "Una jalea de maracuyá 'light' de 45 °Brix no gelifica usando pectina HM. ¿Qué cambio es técnicamente adecuado?",
        options: [
          "Usar pectina de bajo metoxilo con una fuente de calcio.",
          "Cocinar el doble de tiempo.",
          "Duplicar la pectina HM sin cambiar nada más.",
          "Enfriar más rápido los frascos.",
        ],
        answer: 0,
        why: "La pectina HM necesita alto contenido de azúcar; para productos bajos en azúcar se usa LM + calcio.",
      },
      {
        id: "e5q2",
        q: "¿Por qué se recomienda añadir el ácido al final de la cocción de una mermelada?",
        options: [
          "Para que el producto tenga más color.",
          "Para evitar la degradación de la pectina por calor prolongado en medio ácido.",
          "Para aumentar los grados Brix.",
          "Porque el ácido evapora el agua más rápido.",
        ],
        answer: 1,
        why: "La pectina se hidroliza con calor + acidez; añadir el ácido al final protege su capacidad gelificante.",
      },
      {
        id: "e5q3",
        q: "Al cambiar de proveedor de pulpa de fresa, la mermelada sale más blanda aunque se respetó la receta. Antes de añadir más pectina, ¿qué conviene medir?",
        options: [
          "El color de la pulpa.",
          "El pH y los °Brix de la nueva pulpa para reajustar la formulación.",
          "La temperatura del almacén.",
          "El peso de los frascos vacíos.",
        ],
        answer: 1,
        why: "Pulpas distintas traen acidez y sólidos distintos; el gel depende del equilibrio pH–Brix–pectina, no solo de la pectina.",
      },
      {
        id: "e5q4",
        q: "¿Qué instrumento se usa para controlar los grados Brix durante la cocción?",
        options: ["Manómetro.", "Termopar.", "Vacuómetro.", "Refractómetro."],
        answer: 3,
        why: "El refractómetro mide sólidos solubles (°Brix).",
      },
    ],
  },
  {
    id: "e6",
    moduleId: "empaque",
    title: "Envases PET para llenado en caliente",
    minutes: 4,
    intro:
      "El PET estándar no fue diseñado para el calor. En llenado en caliente se necesita un envase termoestabilizado que controle la contracción por vacío.",
    points: [
      "El PET estándar (amorfo) se ablanda alrededor de 60–75 °C. El llenado en caliente (85–92 °C) requiere PET termoestabilizado (heat-set).",
      "Al enfriar, el producto se contrae y genera vacío. Sin compensación, la botella se deforma hacia adentro (paneling) u ovaliza.",
      "Las botellas hot-fill tienen paneles de vacío que se flexionan de forma controlada.",
      "Se debe respetar la temperatura máxima de llenado especificada por el fabricante del envase.",
      "Controles: temperatura de llenado, tiempo de inversión, perfil de enfriamiento e inspección de deformaciones.",
    ],
    keyFact: "Hot-fill en PET = envase heat-set + paneles de vacío + temperatura dentro de especificación.",
    commonError: "Pensar que la deformación se debe al torque de la tapa o a la acidez del producto.",
    questions: [
      {
        id: "e6q1",
        q: "Antes de llenar en caliente un nuevo modelo de botella PET, ¿qué dato debes pedir al proveedor del envase?",
        options: [
          "El precio por millar.",
          "La temperatura máxima de llenado que soporta el envase (ficha técnica).",
          "El color disponible de las tapas.",
          "El peso de la caja de embalaje.",
        ],
        answer: 1,
        why: "Cada envase PET tiene un límite de temperatura de llenado; superarlo provoca deformaciones.",
      },
      {
        id: "e6q2",
        q: "En el llenado en frío de agua en botellas PET livianas, ¿para qué se dosifica una gota de nitrógeno líquido antes del tapado?",
        options: [
          "Para enfriar el agua.",
          "Para presurizar ligeramente la botella y darle rigidez.",
          "Para esterilizar la botella.",
          "Para mejorar el sabor del agua.",
        ],
        answer: 1,
        why: "Al evaporarse, el nitrógeno genera una leve presión interna que evita que la botella liviana se aplaste.",
      },
      {
        id: "e6q3",
        q: "¿En qué rango de temperatura el PET estándar empieza a ablandarse y deformarse?",
        options: ["20–30 °C.", "Solo por encima de 150 °C.", "Aproximadamente 60–75 °C.", "No se deforma con calor."],
        answer: 2,
        why: "Es la zona de transición vítrea del PET amorfo.",
      },
      {
        id: "e6q4",
        q: "Botellas heat-set salen ovaladas tras el túnel de enfriamiento. ¿Qué verificar primero?",
        options: [
          "El color de la tapa.",
          "La etiqueta.",
          "La humedad del almacén de etiquetas.",
          "Que la temperatura de llenado no supere el límite del envase y el perfil de enfriamiento.",
        ],
        answer: 3,
        why: "Incluso el PET heat-set tiene un límite; sobrepasarlo o enfriar mal provoca deformaciones.",
      },
    ],
  },

  // ───────────────────────── CADENA DE FRÍO ─────────────────────────
  {
    id: "f1",
    moduleId: "frio",
    title: "Autoclave: venteo y distribución de calor",
    minutes: 5,
    intro:
      "En un autoclave de vapor el enemigo es el aire. Una mezcla aire–vapor está más fría que el vapor puro a la misma presión.",
    points: [
      "El aire actúa como aislante y crea zonas frías: el producto no recibe el tratamiento térmico programado.",
      "El venteo (purga de aire) debe cumplir simultáneamente el tiempo y la temperatura mínimos validados.",
      "Si la presión corresponde a una temperatura de vapor saturado mayor que la del termómetro, hay aire en la cámara.",
      "El termómetro de referencia es el instrumento oficial; el registrador debe coincidir con él.",
      "Estudios de validación: distribución de calor (el equipo) y penetración de calor (el producto y su punto frío).",
    ],
    keyFact: "Presión y temperatura del vapor saturado deben 'cuadrar'. Si no cuadran, hay aire.",
    commonError: "Confiar solo en el manómetro o en el registrador sin compararlos con el termómetro de referencia.",
    questions: [
      {
        id: "f1q1",
        q: "Durante el venteo de un autoclave, el operario cierra la purga apenas el termómetro llega a 105 °C, aunque el procedimiento indica 7 min y 110 °C. ¿Qué consecuencia es probable?",
        options: [
          "Ninguna, porque el vapor terminará de expulsar el aire durante el proceso.",
          "Quedará aire residual en la cámara con zonas frías, y el producto puede quedar subprocesado.",
          "El producto se sobrecocinará.",
          "Se ahorrará vapor sin afectar la seguridad.",
        ],
        answer: 1,
        why: "Un venteo incompleto deja aire, que aísla el calor. El tiempo y la temperatura de venteo validados deben cumplirse.",
      },
      {
        id: "f1q2",
        q: "El venteo de un autoclave se considera completo cuando:",
        options: [
          "Se cumplen a la vez el tiempo y la temperatura mínimos validados.",
          "Solo ha transcurrido el tiempo programado.",
          "Sale el primer chorro de vapor por la purga.",
          "Se alcanza la presión máxima del equipo.",
        ],
        answer: 0,
        why: "Ambos criterios provienen del estudio de distribución de calor y deben cumplirse juntos.",
      },
      {
        id: "f1q3",
        q: "El 'punto frío' de un envase es:",
        options: [
          "La tapa del envase.",
          "El lugar más frío del almacén.",
          "La zona del producto que se calienta más lentamente, donde se mide la penetración de calor.",
          "La zona de la etiqueta.",
        ],
        answer: 2,
        why: "El proceso se diseña para que incluso el punto de calentamiento más lento alcance la letalidad requerida.",
      },
      {
        id: "f1q4",
        q: "¿Qué estudio valida que todas las zonas del autoclave alcanzan la temperatura de proceso?",
        options: [
          "Penetración de calor en el producto.",
          "Prueba de Brix.",
          "Prueba de torque.",
          "Distribución de calor (temperature distribution).",
        ],
        answer: 3,
        why: "La distribución de calor caracteriza el equipo; la penetración caracteriza el producto.",
      },
    ],
  },
  {
    id: "f2",
    moduleId: "frio",
    title: "Choque térmico en vidrio y enfriamiento escalonado",
    minutes: 4,
    intro:
      "El vidrio tolera mal los cambios bruscos de temperatura. Por eso el enfriamiento se hace por zonas y los frascos se precalientan antes de llenar.",
    points: [
      "Regla práctica de planta: no exponer el vidrio a diferencias bruscas mayores de ~40 °C.",
      "El enfriamiento brusco genera tensiones de tracción en la superficie externa, donde el vidrio es más débil.",
      "Túnel de enfriamiento escalonado, por ejemplo: 90 → 70 → 50 → 35 °C.",
      "Frascos fríos llenados con producto muy caliente también se rompen: precalentar los envases.",
      "Defectos del vidrio (burbujas, piedras, rayas) reducen su resistencia; revisar lotes de proveedor.",
    ],
    keyFact: "Paso a paso, nunca de golpe: ΔT controlado en cada zona.",
    commonError: "Pensar que la rotura se debe a la presión de las boquillas o a la velocidad de la faja.",
    questions: [
      {
        id: "f2q1",
        q: "Frascos almacenados a 25 °C se llenan con salsa a 92 °C y varios se rompen en la llenadora. ¿Qué medida preventiva corresponde?",
        options: [
          "Bajar la velocidad de la faja.",
          "Precalentar los frascos antes del llenado.",
          "Llenar con más presión.",
          "Usar tapas de otro color.",
        ],
        answer: 1,
        why: "La diferencia de 67 °C supera la tolerancia del vidrio. Precalentar reduce el ΔT.",
      },
      {
        id: "f2q2",
        q: "Frascos salen del pasteurizador a 85 °C. Si la diferencia brusca no debe superar unos 40 °C, ¿cuál es la temperatura mínima segura para el agua de la primera ducha?",
        options: [
          "Alrededor de 45 °C.",
          "15 °C.",
          "25 °C.",
          "5 °C.",
        ],
        answer: 0,
        why: "85 − 40 = 45 °C. Las zonas siguientes pueden ir bajando de forma escalonada.",
      },
      {
        id: "f2q3",
        q: "¿Por qué el vidrio es más vulnerable al enfriamiento brusco que al calentamiento?",
        options: [
          "Porque el agua fría corroe el vidrio.",
          "Porque el vidrio se vuelve más blando al enfriarse.",
          "Porque el enfriamiento genera tensiones de tracción en la superficie externa, donde el vidrio es más débil.",
          "No hay diferencia.",
        ],
        answer: 2,
        why: "El vidrio resiste bien la compresión, pero mal la tracción superficial.",
      },
      {
        id: "f2q4",
        q: "Tras un mantenimiento, aumentan las roturas en el túnel de enfriamiento. ¿Qué revisar primero?",
        options: [
          "El proveedor de etiquetas.",
          "La fórmula del producto.",
          "El torque de las tapas.",
          "La temperatura real del agua en la primera zona (válvulas y mezcladoras).",
        ],
        answer: 3,
        why: "Un cambio de temperatura en la primera zona puede crear un ΔT excesivo.",
      },
    ],
  },
  {
    id: "f3",
    moduleId: "frio",
    title: "Congelación rápida y descongelación controlada",
    minutes: 4,
    intro:
      "La calidad de una pulpa congelada se decide en dos momentos: qué tan rápido se congela y cómo se descongela.",
    points: [
      "Congelación lenta: cristales grandes que rompen las paredes celulares → exudado, pérdida de textura y color.",
      "Congelación rápida (túnel de aire forzado, placas, IQF): cruza rápido la zona de máxima cristalización (−1 a −5 °C) y forma microcristales.",
      "Almacenar a −18 °C o menos y estable; las fluctuaciones causan recristalización (los cristales crecen).",
      "Descongelar de forma planificada en refrigeración (2–4 °C) o directamente en proceso; nunca a temperatura ambiente.",
      "El escaldado y/o antioxidantes (ácido ascórbico) previenen el pardeamiento enzimático.",
    ],
    keyFact: "Rápido al congelar, lento y frío al descongelar.",
    commonError: "Descongelar bloques a temperatura ambiente 'para ganar tiempo'.",
    questions: [
      {
        id: "f3q1",
        q: "¿Qué rango térmico debe atravesarse lo más rápido posible para lograr microcristales?",
        options: ["De −1 a −5 °C.", "De 10 a 4 °C.", "De −18 a −25 °C.", "De −40 a −60 °C."],
        answer: 0,
        why: "En la zona de máxima cristalización se forma la mayor parte del hielo; cruzarla rápido da cristales pequeños.",
      },
      {
        id: "f3q2",
        q: "Una cámara de pulpa congelada oscila entre −18 y −10 °C por aperturas frecuentes. ¿Qué daño progresivo ocurre?",
        options: [
          "Ninguno, mientras siga congelada.",
          "Recristalización: los cristales crecen y aumenta el exudado al descongelar.",
          "Esterilización del producto.",
          "Aumento de los grados Brix.",
        ],
        answer: 1,
        why: "Cada fluctuación funde cristales pequeños y hace crecer los grandes.",
      },
      {
        id: "f3q3",
        q: "Se compara pulpa congelada en túnel de aire forzado (2 h) con pulpa congelada en cámara de almacenamiento (24 h). Al descongelar, ¿cuál mostrará más exudado y por qué?",
        options: [
          "La del túnel, porque el aire forzado la deshidrata.",
          "La de la cámara, porque la congelación lenta formó cristales grandes que rompieron más células.",
          "Ambas igual, porque terminaron a la misma temperatura.",
          "Ninguna presenta exudado.",
        ],
        answer: 1,
        why: "La velocidad de congelación define el tamaño de los cristales; la temperatura final no lo compensa.",
      },
      {
        id: "f3q4",
        q: "El pardeamiento en pulpa de manzana congelada se previene principalmente con:",
        options: [
          "Congelar más lento.",
          "Almacenar a −5 °C.",
          "Agregar más azúcar al descongelar.",
          "Escaldado y/o antioxidante (ácido ascórbico) antes de congelar.",
        ],
        answer: 3,
        why: "Se inactiva o inhibe la polifenoloxidasa responsable del pardeamiento enzimático.",
      },
    ],
  },
  {
    id: "f4",
    moduleId: "frio",
    title: "Fin del enfriamiento post-esterilización",
    minutes: 3,
    intro:
      "Después del autoclave hay que enfriar, pero no demasiado. El calor residual cumple una función.",
    points: [
      "Se recomienda enfriar hasta ~38–40 °C en el centro del producto.",
      "El calor residual evapora la película de agua de tapas y cuerpos (autosecado) y evita corrosión.",
      "Quedarse muy caliente (> 45–50 °C) favorece termófilos esporulados (flat sour) y sobrecocción.",
      "Enfriar en exceso deja los envases húmedos: óxido en tapas y desarrollo microbiano superficial.",
      "Complemento: sopladores de aire antes de etiquetar y encajar.",
    ],
    keyFact: "Ni frío ni caliente: ~40 °C para que el envase se seque solo.",
    commonError: "Creer que 'mientras más frío, mejor'.",
    questions: [
      {
        id: "f4q1",
        q: "¿Dónde se debe medir la temperatura para decidir el fin del enfriamiento de las conservas?",
        options: [
          "En la superficie de la tapa.",
          "En el agua del tanque.",
          "En el centro térmico del producto, en envases de muestra.",
          "En el aire del ambiente.",
        ],
        answer: 2,
        why: "El criterio de fin de enfriamiento se refiere al centro del producto, que es lo último en enfriarse.",
      },
      {
        id: "f4q2",
        q: "El agua del enfriador subió de 25 a 35 °C por una falla del intercambiador. Si no se ajusta nada, ¿qué ocurrirá con las latas?",
        options: [
          "Saldrán más calientes de lo especificado; hay que prolongar el tiempo de enfriamiento o corregir la temperatura del agua.",
          "Saldrán más frías.",
          "No cambia nada.",
          "Se esterilizarán mejor.",
        ],
        answer: 0,
        why: "Con agua más caliente, el mismo tiempo retira menos calor; el proceso de enfriamiento debe controlarse con datos.",
      },
      {
        id: "f4q3",
        q: "Si el enfriamiento se detiene con el producto a 55 °C, ¿qué riesgo aumenta?",
        options: [
          "Congelación del producto.",
          "Desarrollo de termófilos esporulados (flat sour) y sobrecocción.",
          "Rotura del vidrio por frío.",
          "Ninguno.",
        ],
        answer: 1,
        why: "Las temperaturas de 45–60 °C son ideales para termófilos y degradan la calidad.",
      },
      {
        id: "f4q4",
        q: "Si por un problema de línea las tapas quedan húmedas, ¿qué complemento ayuda a evitar corrosión?",
        options: [
          "Encajar de inmediato.",
          "Rociar más agua clorada.",
          "Cubrir con film plástico.",
          "Secado con sopladores de aire antes de encajar.",
        ],
        answer: 3,
        why: "Retirar la humedad evita la oxidación de las tapas metálicas.",
      },
    ],
  },
  {
    id: "f5",
    moduleId: "frio",
    title: "Almacenamiento: paletizado y calor retenido",
    minutes: 3,
    intro:
      "Un pallet de conservas calientes es un horno lento: el centro puede tardar días en enfriarse.",
    points: [
      "Los envases y cartones se aíslan entre sí; casi no hay circulación de aire en el centro del pallet.",
      "Consecuencias: stack burn (oscurecimiento, sabor a cocido, ablandamiento), pérdida de vitaminas y termófilos.",
      "El oscurecimiento se debe a pardeamiento no enzimático (Maillard, caramelización), acelerado por calor.",
      "Prevención: verificar ~40 °C en el centro antes de encajar, dejar espacios de ventilación y no apilar en caliente.",
      "Rotación de inventario FEFO (primero en vencer, primero en salir).",
    ],
    keyFact: "Encajar caliente = cocinar el producto durante días en el almacén.",
    commonError: "Paletizar apenas sale de la etiquetadora para ganar espacio.",
    questions: [
      {
        id: "f5q1",
        q: "¿Por qué el centro de un pallet de conservas calientes tarda tanto en enfriarse?",
        options: [
          "Porque los envases y cartones se aíslan entre sí y casi no circula aire.",
          "Porque el vidrio genera calor.",
          "Porque el producto sigue fermentando.",
          "Porque el almacén es oscuro.",
        ],
        answer: 0,
        why: "La masa compacta y el cartón actúan como aislante térmico.",
      },
      {
        id: "f5q2",
        q: "Por error se armó un pallet con conservas aún calientes. ¿Qué medida reduce el daño?",
        options: [
          "Envolverlo con film para conservar la temperatura.",
          "Desarmar o separar los niveles para ventilar y controlar la temperatura de centro hasta que baje.",
          "Moverlo junto al caldero.",
          "Dejarlo así: se enfriará solo en unas horas.",
        ],
        answer: 1,
        why: "Separar los envases permite disipar el calor retenido antes de que degrade el producto.",
      },
      {
        id: "f5q3",
        q: "¿Qué reacción, acelerada por el calor, oscurece las conservas azucaradas almacenadas calientes?",
        options: [
          "Fermentación láctica.",
          "Oxidación del vidrio.",
          "Pardeamiento no enzimático (Maillard / caramelización).",
          "Gelificación.",
        ],
        answer: 2,
        why: "Azúcares y aminoácidos reaccionan con el calor produciendo compuestos oscuros.",
      },
      {
        id: "f5q4",
        q: "¿Qué sistema de rotación de inventario se recomienda para productos con fecha de vencimiento?",
        options: ["LIFO.", "Aleatorio.", "Por color de etiqueta.", "FEFO."],
        answer: 3,
        why: "FEFO despacha primero lo que vence primero.",
      },
    ],
  },
  {
    id: "f6",
    moduleId: "frio",
    title: "Cadena de frío y punto de rocío",
    minutes: 4,
    intro:
      "El producto frío que sale a un ambiente cálido y húmedo 'suda'. Esa condensación arruina cartones y etiquetas.",
    points: [
      "Punto de rocío: temperatura a la que el vapor de agua del aire se condensa. Aire a 28 °C y 85 % HR tiene un punto de rocío cercano a 25 °C.",
      "Cualquier superficie más fría que el punto de rocío se moja: el cartón pierde gran parte de su resistencia y las etiquetas se despegan.",
      "Prevención: andenes o antecámaras refrigeradas, abrigos de puerta y carga directa al contenedor.",
      "Pre-enfriar el contenedor reefer: está diseñado para mantener temperatura, no para enfriar producto caliente.",
      "Monitoreo con registradores de datos (data loggers) y temperatura de pulpa en cada transferencia.",
    ],
    keyFact: "Superficie más fría que el punto de rocío = condensación segura.",
    commonError: "Dejar los pallets en el patio 'para que se acostumbren' al ambiente.",
    questions: [
      {
        id: "f6q1",
        q: "¿Qué es el punto de rocío?",
        options: [
          "La temperatura de congelación del agua.",
          "La temperatura a la que el vapor de agua del aire se condensa sobre una superficie.",
          "La humedad máxima de un cartón.",
          "La temperatura ideal de una cámara.",
        ],
        answer: 1,
        why: "Por debajo de esa temperatura el aire no puede contener más vapor y este se condensa.",
      },
      {
        id: "f6q2",
        q: "El aire del andén está a 30 °C con un punto de rocío de 24 °C. ¿Cuál de estos productos NO formará condensación al salir de la cámara?",
        options: [
          "Producto a 4 °C.",
          "Producto a 12 °C.",
          "Producto a 20 °C.",
          "Producto atemperado a 26 °C.",
        ],
        answer: 3,
        why: "Solo una superficie por encima del punto de rocío (24 °C) evita la condensación.",
      },
      {
        id: "f6q3",
        q: "¿Por qué no se debe usar el contenedor reefer para bajar la temperatura de un producto cargado caliente?",
        options: [
          "Porque consume menos energía.",
          "Porque congela el producto.",
          "Porque está diseñado para mantener temperatura, no para pre-enfriar.",
          "Porque daña las etiquetas.",
        ],
        answer: 2,
        why: "Su capacidad frigorífica no basta para retirar el calor de campo o de proceso.",
      },
      {
        id: "f6q4",
        q: "¿Qué dispositivo permite demostrar que no hubo quiebre de cadena de frío en un despacho?",
        options: ["Un refractómetro.", "Un manómetro.", "Un pH-metro.", "Un registrador de datos (data logger)."],
        answer: 3,
        why: "Registra la temperatura de forma continua durante todo el trayecto.",
      },
    ],
  },

  // ───────────────────────── HIGIENE Y SEGURIDAD ─────────────────────────
  {
    id: "h1",
    moduleId: "seguridad",
    title: "Clostridium botulinum y alimentos de baja acidez",
    minutes: 5,
    intro:
      "Es el peligro más grave en conservas. No se ve, no siempre huele, y su toxina es letal.",
    points: [
      "C. botulinum es anaerobio y esporulado. Crece en alimentos de baja acidez (pH > 4.6) con aw > 0.85 dentro de envases herméticos.",
      "Control 1: proceso térmico validado con F0 suficiente (cocimiento botulínico 12D ≈ F0 3 min como mínimo).",
      "Control 2: hermeticidad total del cierre (sin microfugas) y agua de enfriamiento clorada.",
      "Alternativa: acidificar a pH ≤ 4.6 (alimentos acidificados) con proceso validado.",
      "Envase abombado o con fuga: segregar, no abrir, no probar y reportar a calidad.",
    ],
    keyFact: "pH > 4.6 → F0 validado + hermeticidad. Sin excepciones.",
    commonError: "Confiar en conservantes o en la refrigeración para controlar el riesgo botulínico.",
    questions: [
      {
        id: "h1q1",
        q: "¿Qué valor de pH separa los alimentos de baja acidez de los ácidos para efectos de riesgo botulínico?",
        options: ["3.0", "4.6", "6.0", "7.0"],
        answer: 1,
        why: "Por encima de 4.6 las esporas pueden germinar y producir toxina.",
      },
      {
        id: "h1q2",
        q: "El 'cocimiento botulínico' (reducción 12D) equivale a un F0 mínimo aproximado de:",
        options: ["3 minutos.", "0.1 minutos.", "30 segundos.", "60 minutos."],
        answer: 0,
        why: "Con D121 ≈ 0.21–0.25 min, 12 reducciones decimales dan ≈ 2.5–3 min.",
      },
      {
        id: "h1q3",
        q: "Un fabricante de alcachofas en conserva (pH 5.8) quiere un tratamiento térmico más suave. ¿Qué alternativa es válida?",
        options: [
          "Reducir el tiempo de autoclave sin otros cambios.",
          "Agregar más sal.",
          "Acidificar a pH ≤ 4.6 y validar el proceso como alimento acidificado.",
          "Refrigerar después del cierre.",
        ],
        answer: 2,
        why: "Al bajar el pH por debajo de 4.6, el riesgo botulínico se controla con un proceso más suave.",
      },
      {
        id: "h1q4",
        q: "Una lata abombada aparece en el almacén. ¿Qué se debe hacer?",
        options: [
          "Abrirla para ver si huele mal.",
          "Venderla con descuento.",
          "Devolverla a la línea.",
          "Segregarla, no abrirla ni probarla, y reportarla a calidad.",
        ],
        answer: 3,
        why: "Puede contener toxina botulínica; se maneja como peligro.",
      },
    ],
  },
  {
    id: "h2",
    moduleId: "seguridad",
    title: "Equipos a presión y bloqueo/etiquetado (LOTO)",
    minutes: 4,
    intro:
      "Autoclaves, calderos y marmitas encamisadas almacenan energía. Abrirlos con presión residual puede ser mortal.",
    points: [
      "Antes de abrir: manómetro en cero y purgas abiertas. La temperatura por debajo de 100 °C NO garantiza ausencia de presión.",
      "LOTO: aislar todas las energías (vapor, eléctrica, neumática), colocar candado y etiqueta personal, y verificar energía cero.",
      "Solo quien colocó un candado personal debe retirarlo (o mediante procedimiento formal autorizado).",
      "Válvulas de seguridad calibradas e inspección periódica de recipientes a presión.",
      "Marco legal en Perú: Ley 29783 y DS 005-2012-TR. EPP: guantes térmicos, careta, manga larga.",
    ],
    keyFact: "La lectura que manda es la del manómetro, no la del termómetro ni la del tacto.",
    commonError: "Abrir porque 'ya se ve frío' o porque 'siempre se hace así'.",
    questions: [
      {
        id: "h2q1",
        q: "¿Qué paso del procedimiento LOTO confirma que el equipo realmente quedó sin energía?",
        options: [
          "Colocar la etiqueta.",
          "Avisar al supervisor.",
          "Verificar energía cero (intentar arrancar o medir) tras el bloqueo.",
          "Limpiar el equipo.",
        ],
        answer: 2,
        why: "Bloquear no basta; hay que comprobar que no queda energía almacenada o residual.",
      },
      {
        id: "h2q2",
        q: "Durante el mantenimiento de una bomba de la línea CIP, ¿qué energías deben aislarse además de la eléctrica?",
        options: [
          "Ninguna: basta con apagar el tablero.",
          "Las de fluidos a presión o a alta temperatura (vapor, soluciones químicas, aire comprimido).",
          "Solo la iluminación de la sala.",
          "La red de internet de la planta.",
        ],
        answer: 1,
        why: "El LOTO aísla todas las fuentes de energía peligrosa, incluidas las hidráulicas, neumáticas, térmicas y químicas.",
      },
      {
        id: "h2q3",
        q: "¿Quién debe retirar un candado de bloqueo personal?",
        options: [
          "Cualquier operario del turno.",
          "Solo la persona que lo colocó, o mediante procedimiento formal autorizado.",
          "El personal de limpieza.",
          "El primero que necesite el equipo.",
        ],
        answer: 1,
        why: "El candado protege la vida de quien lo colocó.",
      },
      {
        id: "h2q4",
        q: "¿Qué dispositivo protege a un autoclave contra sobrepresión?",
        options: ["El termómetro.", "La purga de condensado.", "El registrador.", "La válvula de seguridad calibrada."],
        answer: 3,
        why: "Libera presión automáticamente si se supera el valor de ajuste.",
      },
    ],
  },
  {
    id: "h3",
    moduleId: "seguridad",
    title: "Limpieza CIP: el químico correcto para cada suciedad",
    minutes: 4,
    intro:
      "No toda suciedad se limpia igual. Elegir mal el detergente desperdicia tiempo y deja residuos.",
    points: [
      "Residuos orgánicos (proteínas, grasas, gomas y carbohidratos) se disuelven mejor en medio básico y con calor; los tensoactivos ayudan a desprenderlos.",
      "Suciedad inorgánica (sarro, carbonatos, incrustaciones minerales): detergente ácido (nítrico o fosfórico).",
      "Secuencia típica: preenjuague → alcalino → enjuague → ácido (si aplica) → enjuague → desinfección.",
      "Círculo de Sinner: tiempo, acción mecánica (≈ 1.5 m/s en tuberías), concentración y temperatura.",
      "Verificación: conductividad, titulación, ATP bioluminiscencia e inspección visual; registrar en los POES.",
    ],
    keyFact: "Orgánico → alcalino caliente. Mineral → ácido.",
    commonError: "Usar solo agua a presión o solo ácido para retirar azúcares caramelizados.",
    questions: [
      {
        id: "h3q1",
        q: "Un intercambiador de calor de néctar presenta incrustación blanquecina mineral después de la limpieza alcalina. ¿Qué paso complementario corresponde?",
        options: [
          "Repetir la etapa alcalina con agua fría.",
          "Etapa ácida (nítrico o fosfórico) seguida de enjuague.",
          "Secar con aire comprimido.",
          "Aplicar alcohol al 70 %.",
        ],
        answer: 1,
        why: "Las incrustaciones minerales se disuelven con ácidos, no con álcalis.",
      },
      {
        id: "h3q2",
        q: "Los cuatro factores del círculo de Sinner son:",
        options: [
          "Tiempo, acción mecánica, concentración y temperatura.",
          "pH, color, olor y sabor.",
          "Agua, jabón, esponja y secado.",
          "Presión, volumen, densidad y masa.",
        ],
        answer: 0,
        why: "Si se reduce uno, hay que compensar con los otros.",
      },
      {
        id: "h3q3",
        q: "¿Qué prueba rápida verifica la limpieza de superficies detectando residuos orgánicos?",
        options: ["Refractometría.", "Prueba de torque.", "ATP bioluminiscencia.", "Vacuometría."],
        answer: 2,
        why: "Detecta ATP de residuos orgánicos y microorganismos en segundos.",
      },
      {
        id: "h3q4",
        q: "¿Qué velocidad mínima de flujo se recomienda en tuberías durante el CIP para lograr flujo turbulento?",
        options: ["0.1 m/s.", "10 cm/min.", "La velocidad no importa.", "Aproximadamente 1.5 m/s."],
        answer: 3,
        why: "El flujo turbulento aporta la acción mecánica del círculo de Sinner.",
      },
    ],
  },
  {
    id: "h4",
    moduleId: "seguridad",
    title: "Peligros físicos: política de vidrio",
    minutes: 3,
    intro:
      "En una planta que envasa en vidrio, una rotura es un evento de inocuidad, no solo de limpieza.",
    points: [
      "El vidrio es un peligro físico. La política de vidrio incluye inventario de elementos de vidrio, luminarias protegidas e inspecciones.",
      "Una rotura se trata como incidente de inocuidad: se para el equipo, se delimita la zona afectada y todo producto que pudo recibir fragmentos se considera contaminado.",
      "Limpiar con utensilios dedicados; nunca con aire comprimido (dispersa esquirlas).",
      "Registrar el evento; calidad inspecciona y autoriza reanudar.",
      "Tecnologías de detección de vidrio en vidrio: inspección por rayos X o visión artificial.",
    ],
    keyFact: "Ante vidrio roto, la producción no continúa hasta que calidad verifica y documenta que la zona quedó segura.",
    commonError: "Barrer rápido y seguir produciendo para no perder tiempo.",
    questions: [
      {
        id: "h4q1",
        q: "¿Qué se debe hacer con la escoba y el recogedor usados para limpiar una rotura de vidrio?",
        options: [
          "Guardarlos con los demás utensilios de limpieza.",
          "Usar utensilios dedicados e identificados, e inspeccionarlos y limpiarlos para no trasladar esquirlas.",
          "Botarlos siempre después de cada uso.",
          "Lavarlos en el lavadero de manos.",
        ],
        answer: 1,
        why: "Los utensilios pueden arrastrar fragmentos a otras zonas; por eso son exclusivos y se inspeccionan.",
      },
      {
        id: "h4q2",
        q: "¿Qué registro forma parte de una política de vidrio eficaz?",
        options: [
          "La lista de proveedores de cartón.",
          "Un inventario de elementos de vidrio y plástico duro con inspecciones periódicas de su estado.",
          "El horario de refrigerios.",
          "El registro de temperaturas de la cámara.",
        ],
        answer: 1,
        why: "Saber dónde hay vidrio y verificar su integridad permite detectar roturas a tiempo.",
      },
      {
        id: "h4q3",
        q: "Una luminaria sin protector sobre la línea de envasado es:",
        options: [
          "Aceptable si es de bajo consumo.",
          "Responsabilidad solo de mantenimiento, no de inocuidad.",
          "Una no conformidad de la política de vidrio que debe corregirse.",
          "Un riesgo solo de noche.",
        ],
        answer: 2,
        why: "Si se rompe, los fragmentos caen sobre producto expuesto.",
      },
      {
        id: "h4q4",
        q: "¿Qué tecnología puede detectar fragmentos de vidrio dentro de frascos llenos?",
        options: [
          "Detector de metales convencional.",
          "Refractómetro.",
          "Termómetro infrarrojo.",
          "Inspección por rayos X.",
        ],
        answer: 3,
        why: "Los rayos X detectan materiales densos como vidrio, piedra o hueso.",
      },
    ],
  },
  {
    id: "h5",
    moduleId: "seguridad",
    title: "Manejo seguro de químicos de limpieza",
    minutes: 4,
    intro: "Soda cáustica, ácidos e hipoclorito son aliados de la limpieza, pero mal manejados causan accidentes graves.",
    points: [
      "La disolución de soda cáustica (NaOH) es fuertemente exotérmica: agregar la soda poco a poco SOBRE agua fría, agitando.",
      "Con ácidos concentrados aplica la misma regla: el ácido se añade al agua, nunca al revés.",
      "Nunca mezclar hipoclorito con ácidos (libera cloro gaseoso) ni con amoníaco (cloraminas).",
      "EPP: lentes o careta, guantes de nitrilo o neopreno, mandil. Lavaojos y ducha de emergencia cerca.",
      "Consultar la Ficha de Datos de Seguridad (FDS), rotular recipientes y almacenar por compatibilidad.",
    ],
    keyFact: "El químico va al agua. Nunca el agua al químico.",
    commonError: "Mezclar productos 'para que limpien más fuerte'.",
    questions: [
      {
        id: "h5q1",
        q: "Un operario propone mezclar hipoclorito de sodio con un detergente ácido 'para potenciarlo'. ¿Qué riesgo existe?",
        options: [
          "Ninguno; mejora la desinfección.",
          "Solo se pierde el olor.",
          "Liberación de cloro gaseoso tóxico.",
          "Se forma espuma inofensiva.",
        ],
        answer: 2,
        why: "El ácido desplaza el equilibrio del hipoclorito y libera Cl₂, gas muy tóxico.",
      },
      {
        id: "h5q2",
        q: "Hay que preparar 100 L de solución de soda cáustica al 2 % (p/v). ¿Qué cantidad de NaOH se necesita aproximadamente?",
        options: [
          "200 g.",
          "2 kg.",
          "20 kg.",
          "50 kg.",
        ],
        answer: 1,
        why: "2 % p/v = 2 g por cada 100 mL = 20 g/L → 20 g × 100 L = 2 kg.",
      },
      {
        id: "h5q3",
        q: "Si cae solución de soda cáustica en los ojos, la primera acción es:",
        options: [
          "Neutralizar con vinagre.",
          "Lavar con abundante agua en el lavaojos al menos 15 minutos y buscar atención médica.",
          "Frotar con un paño seco.",
          "Esperar a que pase el ardor.",
        ],
        answer: 1,
        why: "El lavado prolongado con agua es el primer auxilio; neutralizar en el ojo agrava la lesión.",
      },
      {
        id: "h5q4",
        q: "¿Qué documento informa los peligros, el EPP y los primeros auxilios de un químico?",
        options: ["La factura.", "La guía de remisión.", "El kárdex.", "La Ficha de Datos de Seguridad (FDS)."],
        answer: 3,
        why: "La FDS es obligatoria y debe estar disponible en el punto de uso.",
      },
    ],
  },
  {
    id: "h6",
    moduleId: "seguridad",
    title: "Agua de enfriamiento y cloro residual",
    minutes: 4,
    intro:
      "El enfriamiento post-proceso es un punto crítico de recontaminación: el envase puede 'tragar' agua por una microfuga.",
    points: [
      "Mientras el envase se enfría, la diferencia de presión puede arrastrar hacia adentro gotas del medio que lo rodea si existe un defecto mínimo de cierre.",
      "Por eso el agua de enfriamiento debe ser potable y clorada, con cloro libre residual medible (p. ej. 0.5–2 ppm según procedimiento).",
      "Medir con kit colorimétrico DPD o medidor, a frecuencia definida, y registrar.",
      "El cloro es más eficaz a pH 6.5–7.5. Un exceso de cloro favorece la corrosión de envases metálicos.",
      "No manipular a mano las latas mojadas recién enfriadas: los cierres húmedos aún pueden contaminarse.",
    ],
    keyFact: "Agua de enfriamiento = ingrediente invisible. Debe estar desinfectada.",
    commonError: "Pensar que el cloro del agua sirve solo para limpiar fajas o dar brillo.",
    questions: [
      {
        id: "h6q1",
        q: "¿Con qué método se mide en planta el cloro libre residual del agua de enfriamiento?",
        options: [
          "Con refractómetro.",
          "Con kit colorimétrico DPD o medidor de cloro.",
          "Por el olor.",
          "Con termómetro.",
        ],
        answer: 1,
        why: "El método DPD es rápido y específico para cloro libre.",
      },
      {
        id: "h6q2",
        q: "¿En qué rango de pH el cloro (ácido hipocloroso) es más eficaz como desinfectante?",
        options: ["6.5–7.5.", "10–12.", "1–2.", "El pH no influye."],
        answer: 0,
        why: "A pH alto predomina el ion hipoclorito, mucho menos eficaz.",
      },
      {
        id: "h6q3",
        q: "La medición de cloro libre del agua de enfriamiento da 0.1 ppm. ¿Qué acción corresponde?",
        options: [
          "Ninguna, sigue siendo agua potable.",
          "Ajustar la dosificación hasta el rango del procedimiento, registrar la desviación y evaluar el producto enfriado en ese periodo.",
          "Duplicar la temperatura del agua.",
          "Esperar a la medición del día siguiente.",
        ],
        answer: 1,
        why: "Una desviación en un punto crítico exige corregir, registrar y evaluar el producto afectado.",
      },
      {
        id: "h6q4",
        q: "Un exceso de cloro en el agua de enfriamiento (por ejemplo, > 10 ppm) puede:",
        options: [
          "Mejorar el sabor del producto.",
          "Eliminar la necesidad de control.",
          "Aumentar el vacío.",
          "Favorecer la corrosión de tapas y envases metálicos.",
        ],
        answer: 3,
        why: "El cloro es oxidante; en exceso ataca el metal.",
      },
    ],
  },
];

export function getModule(id: string) {
  return MODULES.find((m) => m.id === id);
}

export function getCapsule(id: string) {
  return CAPSULES.find((c) => c.id === id);
}

export function capsulesOf(moduleId: string) {
  return CAPSULES.filter((c) => c.moduleId === moduleId);
}
