export type PageGlyph = 'diagnostic' | 'automation' | 'agents' | 'integration' | 'private'

export type SitePage = {
  path: string
  kind: 'service' | 'industry' | 'product'
  seoTitle: string
  description: string
  socialTitle: string
  crumbs: { label: string; href?: string }[]
  h1: [string, string]
  subtitle: string
  heroImage: string
  heroAlt: string
  manifesto: { before: string; strong: string; middle: string; strong2: string; after: string }
  listTitle: string
  items: { title: string; copy: string; glyph: PageGlyph }[]
  control: { image: string; alt: string; eyebrow: string; title: string; body: string; bullets: string[] }
  faqs: { question: string; answer: string }[]
  related: { href: string; label: string; copy: string }[]
  service: { name: string; serviceType: string; audience: string }
  /** Texto de los botones de contacto; por defecto, el del inicio. */
  cta?: string
  /** Fecha de la última revisión del contenido (AAAA-MM-DD), para el sitemap y el schema. */
  updated?: string
  /** Datos vigentes con sus fuentes (normas, plazos). */
  facts?: { eyebrow: string; title: string; intro: string; rows: { label: string; value: string }[]; note?: string; sources: { label: string; href: string }[] }
  /** Pantallas reales del producto. */
  screens?: { eyebrow: string; title: string; note: string; items: { image: string; alt: string; caption: string; width: number; height: number }[] }
  /** Caso o recorrido concreto, rotulado según su origen. */
  example?: { eyebrow: string; title: string; intro: string; steps: { title: string; copy: string }[]; note?: string }
  /** La imagen de control es una pantalla (se muestra entera, sin recorte). */
  controlIsScreen?: boolean
  /**
   * Formato corto (regla del 5/12): titular, una pantalla real, 3–4 hechos de una línea, una línea de
   * contexto con su fuente, el botón y máximo 3 preguntas plegadas. Si existe, la página se pinta así
   * y no se muestran manifesto, items, control ni related.
   */
  compact?: {
    lead: string
    /** Pantalla real del producto, o la demo del sector en su lugar. */
    screen?: { image: string; alt: string; width: number; height: number; note: string }
    demo?: 'legal'
    facts: string[]
    context: string
    source?: { label: string; href: string }
    /** El botón abre la página de citas (/ir/demostracion) en vez del formulario. */
    booking?: boolean
  }
}

export const sitePages: SitePage[] = [
  {
    path: '/agentes-de-ia',
    kind: 'service',
    seoTitle: 'Agentes de IA para empresas en República Dominicana | AUTONOMYX',
    description: 'Agentes de inteligencia artificial que ejecutan procesos completos de su operación, conectados a sus sistemas y con sus reglas. AUTONOMYX, República Dominicana.',
    socialTitle: 'Agentes de IA para empresas | AUTONOMYX',
    crumbs: [{ label: 'Capacidades', href: '/#capacidades' }, { label: 'Agentes de IA' }],
    h1: ['Agentes de IA para empresas', 'en República Dominicana'],
    subtitle: 'Construimos agentes que ejecutan procesos completos de su operación: leen la situación, consultan sus sistemas, actúan con sus reglas y dejan cada paso registrado.',
    heroImage: '/media/page-agents-hero.webp',
    heroAlt: 'Centro de operaciones con un muro de pantallas que muestra el flujo de procesos de una empresa',
    manifesto: {
      before: 'Un ',
      strong: 'agente de IA',
      middle: ' recibe un objetivo, consulta los sistemas de la empresa y ',
      strong2: 'ejecuta el proceso completo',
      after: ', con los permisos y límites que usted define.',
    },
    listTitle: 'Qué ejecuta un agente.',
    items: [
      { title: 'Excepciones de la operación', copy: 'Detecta el pedido retrasado, el lote fuera de especificación o el equipo con señales de falla, reúne el contexto y activa la respuesta prevista.', glyph: 'diagnostic' },
      { title: 'Coordinación entre áreas', copy: 'Lleva un proceso de operaciones a compras, calidad o finanzas y le da seguimiento hasta cerrarlo.', glyph: 'agents' },
      { title: 'Análisis de documentos', copy: 'Lee contratos, normas, manuales y expedientes, y entrega cada conclusión con la fuente que la sostiene.', glyph: 'automation' },
      { title: 'Acción en sus sistemas', copy: 'Consulta, registra y actualiza en su ERP, sus bases de datos y sus aplicaciones, con permisos por agente y por acción.', glyph: 'integration' },
      { title: 'Supervisión humana', copy: 'Usted define qué resuelve el agente y qué pasa por una persona. Cada paso queda registrado y se puede auditar.', glyph: 'private' },
    ],
    control: {
      image: '/media/page-agents-control.webp',
      alt: 'Supervisor revisando en una tableta el flujo de un agente frente a la operación de un puerto de contenedores',
      eyebrow: 'Control',
      title: 'Su equipo decide dónde interviene.',
      body: 'Cada agente trabaja dentro de un perímetro definido:',
      bullets: ['Permisos por sistema y por tipo de acción', 'Aprobación de una persona en los pasos que usted marque', 'Registro de lo que el agente consultó, propuso e hizo'],
    },
    faqs: [
      { question: '¿Qué diferencia hay entre un agente de IA y un chatbot?', answer: 'Un chatbot conversa. Un agente ejecuta: recibe un objetivo, consulta sus sistemas, realiza los pasos del proceso y deja registro de cada uno. AUTONOMYX construye agentes para procesos de operación.' },
      { question: '¿Qué procesos conviene delegar primero?', answer: 'Los que hoy dependen de varias personas y sistemas, siguen reglas conocidas y cuestan cuando se retrasan: excepciones de la operación, calidad, planificación y seguimiento entre áreas. El diagnóstico operativo identifica cuál produce más valor primero.' },
      { question: '¿Los agentes se conectan con nuestro ERP?', answer: 'Sí. Se conectan con el ERP, las bases de datos, los documentos y las aplicaciones que la empresa ya utiliza, por sus APIs o integraciones disponibles, con permisos propios para cada agente.' },
      { question: '¿Dónde quedan nuestros datos?', answer: 'Diseñamos la arquitectura según sus requisitos: en la nube, híbrida o privada, con modelos locales cuando la información lo exige.' },
      { question: '¿Trabajan con empresas fuera de Santo Domingo?', answer: 'Sí. AUTONOMYX trabaja con empresas de toda la República Dominicana y de América Latina.' },
    ],
    related: [
      { href: '/industrias/legal', label: 'Inteligencia artificial para el sector legal', copy: 'Investigación y análisis jurídico con citas verificables.' },
      { href: '/#capacidades', label: 'Todas las capacidades', copy: 'Diagnóstico operativo, automatización inteligente, integración empresarial e IA privada.' },
    ],
    service: { name: 'Agentes de IA para empresas', serviceType: 'Desarrollo e implementación de agentes de inteligencia artificial', audience: 'Empresas y organizaciones' },
  },
  {
    path: '/industrias/legal',
    kind: 'industry',
    updated: '2026-12-27',
    seoTitle: 'Inteligencia artificial para el sector legal en RD | AUTONOMYX',
    description: 'Sistemas de IA para firmas y departamentos legales: investigan leyes, jurisprudencia y documentos del caso, y entregan cada análisis con citas verificables.',
    socialTitle: 'Inteligencia artificial para el sector legal | AUTONOMYX',
    crumbs: [{ label: 'Industrias', href: '/#oportunidades' }, { label: 'Legal' }],
    h1: ['Inteligencia artificial', 'para el sector legal'],
    subtitle: 'Sistemas que investigan leyes, jurisprudencia y los documentos del caso, y entregan cada análisis con la cita que lo sostiene. Para firmas de abogados y departamentos legales en República Dominicana.',
    heroImage: '/media/legal-hero.webp',
    heroAlt: 'Abogados revisando expedientes en una firma con biblioteca jurídica',
    compact: {
      lead: 'Un ejemplo de cómo se vería la revisión de un contrato: cada hallazgo con su cita.',
      demo: 'legal',
      facts: [
        'Cada respuesta lleva la cita de su fuente.',
        'Lo que no tiene fuente se marca como tal.',
        'Podemos construirle la comparación de contratos con los criterios de su firma.',
        'El acceso se define por usuario y por asunto con cada firma.',
      ],
      context: 'Podemos construirle un asistente que lea sus documentos y cite la fuente de cada respuesta.',
      booking: true,
    },
    manifesto: {
      before: 'AUTONOMYX ya tiene en producción un ',
      strong: 'asistente jurídico',
      middle: ' que responde con ',
      strong2: 'citas verificables',
      after: ': cada afirmación lleva la fuente que su equipo puede comprobar.',
    },
    listTitle: 'Qué ejecuta el sistema.',
    items: [
      { title: 'Investigación jurídica', copy: 'Busca en leyes, códigos, reglamentos y jurisprudencia, y entrega la respuesta con la cita de cada fuente.', glyph: 'diagnostic' },
      { title: 'Análisis del expediente', copy: 'Lee los documentos del caso, ordena los hechos y señala lo relevante para la estrategia, con referencia al documento de origen.', glyph: 'integration' },
      { title: 'Revisión de contratos', copy: 'Compara cláusulas con sus criterios y modelos, señala riesgos y obligaciones, y deja el razonamiento a la vista.', glyph: 'automation' },
      { title: 'Vigilancia normativa', copy: 'Sigue los cambios en leyes y regulación que afectan a la empresa e indica qué contratos y procesos tocan.', glyph: 'agents' },
      { title: 'Confidencialidad', copy: 'Se define con cada firma: arquitectura privada o híbrida, y acceso por usuario y por asunto.', glyph: 'private' },
    ],
    control: {
      image: '/media/legal-detail.webp',
      alt: 'Abogado revisando en una tableta un documento con citas enlazadas a sus fuentes, junto a un código legal',
      eyebrow: 'Verificación',
      title: 'Cada cita se puede comprobar.',
      body: 'El abogado conserva el criterio y la firma:',
      bullets: ['Cada afirmación enlaza a su fuente', 'Lo que no tiene fuente se marca como tal', 'Registro de consultas, definido con cada firma'],
    },
    faqs: [
      { question: '¿La inteligencia artificial sustituye al abogado?', answer: 'No. El sistema investiga, ordena y cita; el abogado valida, decide y firma.' },
      { question: '¿Qué fuentes consulta?', answer: 'Las que defina la firma o el departamento: legislación y jurisprudencia, normas sectoriales, sus modelos de contratos y los documentos de cada asunto.' },
      { question: '¿Cómo se protege la confidencialidad?', answer: 'Se define con cada firma: arquitectura privada o híbrida, acceso por usuario y por asunto, y proveedores y modelos según sus requisitos de confidencialidad.' },
    ],
    related: [
      { href: '/agentes-de-ia', label: 'Agentes de IA para empresas', copy: 'Agentes que ejecutan procesos completos, conectados a sus sistemas.' },
      { href: '/industrias/construccion', label: 'Inteligencia artificial para la construcción', copy: 'Avance de obra, cronograma, desviaciones y recomendaciones semanales.' },
    ],
    service: { name: 'Inteligencia artificial para el sector legal', serviceType: 'Sistemas de inteligencia artificial para investigación y análisis jurídico', audience: 'Firmas de abogados y departamentos legales' },
  },
  {
    path: '/industrias/construccion',
    kind: 'industry',
    seoTitle: 'Inteligencia artificial para la construcción en RD | AUTONOMYX',
    description: 'Sistemas para supervisar obras: avance desde el iPad, cronograma de Project, desviaciones y alertas, reportes con fotos y recomendaciones semanales con IA.',
    socialTitle: 'Inteligencia artificial para la construcción | AUTONOMYX',
    crumbs: [{ label: 'Industrias', href: '/#oportunidades' }, { label: 'Construcción' }],
    h1: ['Inteligencia artificial', 'para la construcción'],
    subtitle: 'Sistemas que conectan el avance de campo con el cronograma: cada reporte con sus fotos, cada desviación a tiempo y cada semana con lo que hay que atender. Para constructoras y equipos de supervisión de obras en República Dominicana.',
    heroImage: '/media/construccion-hero.webp',
    heroAlt: 'Supervisor revisando en un iPad el avance de un edificio en construcción en Santo Domingo',
    manifesto: {
      before: 'AUTONOMYX ya tiene en producción una ',
      strong: 'bitácora de obra',
      middle: ' que conecta el avance de campo con el ',
      strong2: 'cronograma del proyecto',
      after: ': el supervisor reporta desde el iPad y la dirección ve la desviación de cada actividad.',
    },
    listTitle: 'Qué ejecuta el sistema.',
    items: [
      { title: 'Avance desde la obra', copy: 'El supervisor reporta el avance de cada actividad con fotos y observaciones desde el iPad, también sin señal; el reporte se envía solo al volver la conexión.', glyph: 'integration' },
      { title: 'Cronograma conectado', copy: 'Importa el cronograma de Microsoft Project o Excel y lo actualiza cada semana, con vista previa de lo que cambia y sin tocar el avance reportado.', glyph: 'automation' },
      { title: 'Desviaciones y alertas', copy: 'Calcula el atraso de cada actividad frente a lo planificado, señala las tareas críticas y avisa antes de que venza un plazo.', glyph: 'diagnostic' },
      { title: 'Recomendaciones de la semana', copy: 'La IA prioriza lo que hay que atender (atrasos, actividades sin reporte, sucesoras afectadas, hitos próximos) y cada recomendación cita el dato que la sostiene.', glyph: 'agents' },
      { title: 'Reportes para la dirección', copy: 'Genera reportes diarios, semanales y ejecutivos en PDF con el avance y las fotos de cada obra.', glyph: 'private' },
    ],
    control: {
      image: '/media/construccion-control.webp',
      alt: 'Supervisor revisando en un iPad el cronograma de la obra con actividades atrasadas resaltadas y fotos de campo',
      eyebrow: 'Trazabilidad',
      title: 'Cada cifra sale de la obra.',
      body: 'La dirección decide con datos de campo:',
      bullets: ['Cada recomendación cita los datos en que se basa', 'Histórico de cada actualización del cronograma', 'Permisos por rol: administración, planificación y supervisión'],
    },
    faqs: [
      { question: '¿Funciona sin conexión en la obra?', answer: 'Sí. Los reportes y las fotos se guardan en el iPad y se envían solos, con su hora original, cuando vuelve la señal.' },
      { question: '¿Se conecta con Microsoft Project?', answer: 'Sí. Lee el cronograma exportado de Project en XML o Excel y lo actualiza cada semana con una vista previa de los cambios antes de aplicarlos.' },
      { question: '¿Qué hace la inteligencia artificial?', answer: 'El sistema calcula con los datos de la obra qué hay que atender y la IA lo redacta en recomendaciones claras. Una recomendación que no se apoya en un dato calculado se descarta.' },
      { question: '¿Quién ve qué?', answer: 'Cada rol ve lo suyo: administración ve todas las obras, planificación carga y actualiza el cronograma de sus obras, y supervisión reporta el avance de las suyas.' },
      { question: '¿Cómo empezamos?', answer: 'Con un diagnóstico operativo de cómo se supervisan hoy sus obras: reportes, cronograma y decisiones. De ahí sale el alcance del primer sistema.' },
    ],
    related: [
      { href: '/automata', label: 'Automata: el sistema operativo de su empresa', copy: 'Ventas, inventario, despacho, cobros y facturación electrónica, con el Asistente en cada módulo.' },
      { href: '/erp/constructoras', label: 'ERP para constructoras', copy: 'Compras, inventario, facturación y cobros, con sus flujos de venta y obra construidos a su medida.' },
      { href: '/industrias/legal', label: 'Inteligencia artificial para el sector legal', copy: 'Investigación y análisis jurídico con citas verificables.' },
    ],
    service: { name: 'Inteligencia artificial para la construcción', serviceType: 'Sistemas de supervisión de obras con inteligencia artificial', audience: 'Constructoras y equipos de supervisión de obras' },
  },
  {
    path: '/industrias/medios-digitales',
    kind: 'industry',
    seoTitle: 'Inteligencia artificial para medios digitales en RD | AUTONOMYX',
    description: 'Sistemas editoriales con IA para medios digitales: detectan temas, investigan, redactan con la voz del medio y publican en web y redes; el editor aprueba.',
    socialTitle: 'Inteligencia artificial para medios digitales | AUTONOMYX',
    crumbs: [{ label: 'Industrias', href: '/#oportunidades' }, { label: 'Medios digitales' }],
    h1: ['Inteligencia artificial', 'para medios digitales'],
    subtitle: 'Sistemas editoriales que detectan temas, investigan las fuentes, redactan con la voz del medio y publican en la web y en redes, con la aprobación del editor. Para periódicos digitales, portales y medios especializados.',
    heroImage: '/media/medios-hero.webp',
    heroAlt: 'Redacción de un medio digital en Santo Domingo con editores trabajando frente a sus pantallas',
    manifesto: {
      before: 'AUTONOMYX ya tiene en producción una ',
      strong: 'plataforma de automatización editorial',
      middle: ' para medios digitales: del tema a la publicación, con ',
      strong2: 'el editor al mando',
      after: '.',
    },
    listTitle: 'Qué ejecuta el sistema.',
    items: [
      { title: 'Detección de temas', copy: 'Sigue las fuentes y los temas que define el medio, descarta lo repetido y propone lo que merece cobertura.', glyph: 'diagnostic' },
      { title: 'Investigación de fuentes', copy: 'Busca noticias recientes, lee los artículos completos y reúne los datos que sostienen cada pieza.', glyph: 'integration' },
      { title: 'Redacción con la voz del medio', copy: 'Redacta notas originales con el estilo, el tono y las reglas editoriales de cada medio.', glyph: 'automation' },
      { title: 'Aprobación editorial', copy: 'El editor revisa, corrige y aprueba desde el panel o desde Telegram. El medio decide qué se publica solo y qué pasa por una persona.', glyph: 'private' },
      { title: 'Publicación en web y redes', copy: 'Programa y publica en Instagram, Facebook y X, y por RSS hacia su sitio, con imagen y formato para cada canal.', glyph: 'agents' },
    ],
    control: {
      image: '/media/medios-control.webp',
      alt: 'Editor revisando en su pantalla el borrador de una nota con sus fuentes antes de aprobarla',
      eyebrow: 'Control editorial',
      title: 'El editor decide qué sale.',
      body: 'Cada pieza conserva su recorrido:',
      bullets: ['Cada nota parte de fuentes que el sistema leyó', 'Publicación automática o aprobación del editor, a elección del medio', 'Estado de cada pieza: borrador, lista, programada o publicada'],
    },
    faqs: [
      { question: '¿La IA reemplaza a la redacción?', answer: 'No. Hace el trabajo repetitivo de rastrear, investigar y preparar borradores; la redacción decide la agenda, corrige y aprueba.' },
      { question: '¿Cómo evita publicar lo mismo dos veces?', answer: 'Compara cada tema con lo ya cubierto y descarta los duplicados antes de redactar.' },
      { question: '¿En qué canales publica?', answer: 'En Instagram, Facebook y X, y por RSS hacia el sitio del medio.' },
      { question: '¿Escribe con nuestro estilo?', answer: 'Sí. Cada medio define su voz, su tono y sus reglas editoriales, y el sistema redacta con ellas.' },
      { question: '¿Cómo empezamos?', answer: 'Con un diagnóstico operativo de una sección o un flujo editorial concreto. De ahí sale el alcance del primer sistema.' },
    ],
    related: [
      { href: '/industrias/agencias-de-medios', label: 'Inteligencia artificial para agencias de medios', copy: 'Producción de piezas y video, aprobación y publicación en redes.' },
      { href: '/agentes-de-ia', label: 'Agentes de IA para empresas', copy: 'Agentes que ejecutan procesos completos, conectados a sus sistemas.' },
    ],
    service: { name: 'Inteligencia artificial para medios digitales', serviceType: 'Sistemas de automatización editorial con inteligencia artificial', audience: 'Periódicos digitales, portales y medios especializados' },
  },
  {
    path: '/industrias/agencias-de-medios',
    kind: 'industry',
    seoTitle: 'Inteligencia artificial para agencias de medios en RD | AUTONOMYX',
    description: 'Sistemas de IA para agencias: producción de piezas y video, cada formato por canal, aprobación antes de publicar y publicación programada en redes.',
    socialTitle: 'Inteligencia artificial para agencias de medios | AUTONOMYX',
    crumbs: [{ label: 'Industrias', href: '/#oportunidades' }, { label: 'Agencias de medios' }],
    h1: ['Inteligencia artificial', 'para agencias de medios'],
    subtitle: 'Sistemas que producen piezas y video con IA, preparan cada formato, recogen la aprobación y programan la publicación en redes. Para agencias de medios, publicidad y contenidos en República Dominicana.',
    heroImage: '/media/agencias-hero.webp',
    heroAlt: 'Equipo de una agencia de medios revisando la edición de un video en una pantalla grande',
    manifesto: {
      before: 'AUTONOMYX produce con inteligencia artificial ',
      strong: 'anuncios en video',
      middle: ' en vertical y horizontal, y opera la ',
      strong2: 'publicación en redes',
      after: ' con aprobación antes de cada envío.',
    },
    listTitle: 'Qué ejecuta el sistema.',
    items: [
      { title: 'Producción de video', copy: 'Anuncios y piezas animadas con IA a partir del brief, con guion y escenas aprobados antes de producir.', glyph: 'automation' },
      { title: 'Formatos por canal', copy: 'Cada pieza sale en vertical y en horizontal, y en las medidas que pide cada red.', glyph: 'integration' },
      { title: 'Piezas y carruseles', copy: 'Imágenes y carruseles propios, con el estilo y la paleta de cada marca.', glyph: 'diagnostic' },
      { title: 'Aprobación antes de publicar', copy: 'Cada pieza pasa por el visto bueno de la agencia o del cliente antes de salir.', glyph: 'private' },
      { title: 'Publicación programada', copy: 'Programa y publica en Instagram, Facebook, LinkedIn, X, TikTok y otras redes, y consulta el estado de cada envío.', glyph: 'agents' },
    ],
    control: {
      image: '/media/agencias-control.webp',
      alt: 'Profesional revisando en un monitor las variantes de una pieza para redes en formato vertical y horizontal',
      eyebrow: 'Proceso',
      title: 'Nada sale sin aprobación.',
      body: 'Cada pieza sigue el mismo camino:',
      bullets: ['Brief cerrado antes de producir', 'Guion y escenas aprobados antes de animar', 'Revisión de calidad antes de entregar o publicar'],
    },
    faqs: [
      { question: '¿Qué piezas produce?', answer: 'Anuncios en video de 15, 30 y 60 segundos, animación de textos y gráficos, imágenes y carruseles para redes.' },
      { question: '¿Sustituye al equipo creativo?', answer: 'No. El equipo define la idea y el estilo, y aprueba cada pieza; el sistema produce las variantes y se ocupa de formatos y publicación.' },
      { question: '¿Funciona con las cuentas de nuestros clientes?', answer: 'Sí. Cada marca se conecta a su propio perfil y cada publicación indica a qué red y a qué cuenta va antes de enviarse.' },
      { question: '¿Cómo empezamos?', answer: 'Con un diagnóstico operativo de cómo produce y publica hoy la agencia: brief, producción, aprobación y calendario. De ahí sale el alcance del primer sistema.' },
    ],
    related: [
      { href: '/industrias/medios-digitales', label: 'Inteligencia artificial para medios digitales', copy: 'Del tema a la publicación, con el editor al mando.' },
      { href: '/agentes-de-ia', label: 'Agentes de IA para empresas', copy: 'Agentes que ejecutan procesos completos, conectados a sus sistemas.' },
    ],
    service: { name: 'Inteligencia artificial para agencias de medios', serviceType: 'Producción de contenido y video con inteligencia artificial y publicación en redes', audience: 'Agencias de medios, publicidad y contenidos' },
  },
  {
    path: '/automatizacion-con-ia',
    kind: 'service',
    seoTitle: 'Automatización de procesos con IA para empresas en RD | AUTONOMYX',
    description: 'Automatizamos procesos completos de su operación con inteligencia artificial, conectados a su ERP y sus sistemas, con las reglas que su equipo define.',
    socialTitle: 'Automatización de procesos con IA | AUTONOMYX',
    crumbs: [{ label: 'Capacidades', href: '/#capacidades' }, { label: 'Automatización con IA' }],
    h1: ['Automatización de procesos', 'con inteligencia artificial'],
    subtitle: 'Conectamos reglas, datos e inteligencia artificial para ejecutar procesos completos de su operación, desde la información que entra hasta la acción en sus sistemas.',
    heroImage: '/media/automatizacion-hero.webp',
    heroAlt: 'Piso de operaciones de una empresa en Santo Domingo con un diagrama de procesos en una pantalla grande',
    manifesto: {
      before: 'Una automatización con ',
      strong: 'inteligencia artificial',
      middle: ' lee la información como llega, la interpreta con sus reglas y ',
      strong2: 'ejecuta el proceso',
      after: ' en sus sistemas, con registro de cada paso.',
    },
    listTitle: 'Qué se automatiza.',
    items: [
      { title: 'Entrada de información', copy: 'Lee órdenes, solicitudes, documentos técnicos y correos como llegan, extrae los datos y los registra en el sistema que corresponde.', glyph: 'automation' },
      { title: 'Flujos entre áreas', copy: 'Lleva cada caso entre operaciones, compras, calidad y finanzas, y le da seguimiento hasta cerrarlo.', glyph: 'agents' },
      { title: 'Validación entre sistemas', copy: 'Cruza datos de inventario, producción, ventas y finanzas, detecta diferencias y lleva cada caso a quien debe resolverlo.', glyph: 'integration' },
      { title: 'Alertas con contexto', copy: 'Vigila los indicadores de la operación y, cuando algo sale del rango, avisa con los datos que explican el caso.', glyph: 'diagnostic' },
      { title: 'Aprobaciones donde importan', copy: 'Usted marca qué pasos requieren a una persona; el resto avanza solo y queda registrado.', glyph: 'private' },
    ],
    control: {
      image: '/media/automatizacion-control.webp',
      alt: 'Gerente revisando en un monitor un flujo automatizado con un paso a la espera de aprobación',
      eyebrow: 'Control',
      title: 'Usted define las reglas.',
      body: 'Cada automatización trabaja con límites claros:',
      bullets: ['Reglas y umbrales que su equipo define', 'Aprobación de una persona en los pasos que usted marque', 'Registro de cada caso, de la entrada a la acción'],
    },
    faqs: [
      { question: '¿En qué se diferencia de la automatización tradicional?', answer: 'La automatización tradicional sigue pasos fijos. Con inteligencia artificial, el proceso entiende documentos, textos y casos que no llegan siempre igual, y aplica sus reglas para decidir el siguiente paso.' },
      { question: '¿Qué procesos conviene automatizar primero?', answer: 'Los que se repiten, dependen de varias personas o sistemas y cuestan cuando se retrasan. El diagnóstico operativo identifica cuál produce más valor primero.' },
      { question: '¿Hay que cambiar nuestros sistemas?', answer: 'No. La automatización se conecta con el ERP, las bases de datos y las aplicaciones que la empresa ya utiliza.' },
      { question: '¿Qué pasa con un caso que no encaja en las reglas?', answer: 'Pasa a una persona con el contexto reunido, y su decisión queda registrada.' },
      { question: '¿Cómo empezamos?', answer: 'Con un diagnóstico operativo de un área concreta. De ahí sale el proceso que conviene automatizar primero y el alcance del primer sistema.' },
    ],
    related: [
      { href: '/automata', label: 'Automata: el sistema operativo de su empresa', copy: 'Ventas, inventario, despacho, cobros y facturación electrónica, con el Asistente en cada módulo.' },
      { href: '/agentes-de-ia', label: 'Agentes de IA para empresas', copy: 'Agentes que ejecutan procesos completos, conectados a sus sistemas.' },
      { href: '/integracion-de-sistemas', label: 'Integración de la IA con sus sistemas', copy: 'ERP, CRM, bases de datos y documentos, con permisos por sistema.' },
    ],
    service: { name: 'Automatización de procesos con inteligencia artificial', serviceType: 'Automatización de procesos empresariales con inteligencia artificial', audience: 'Empresas y organizaciones' },
  },
  {
    path: '/integracion-de-sistemas',
    kind: 'service',
    seoTitle: 'Integración de IA con su ERP y sus sistemas en RD | AUTONOMYX',
    description: 'Conectamos la inteligencia artificial con su ERP, CRM, bases de datos y documentos, con permisos por sistema y por acción. AUTONOMYX, República Dominicana.',
    socialTitle: 'Integración de la IA con sus sistemas | AUTONOMYX',
    crumbs: [{ label: 'Capacidades', href: '/#capacidades' }, { label: 'Integración de sistemas' }],
    h1: ['Integración de la IA', 'con sus sistemas'],
    subtitle: 'Llevamos la inteligencia artificial a las aplicaciones, documentos, APIs y bases de datos que la empresa ya utiliza, con permisos por sistema y registro de cada acción.',
    heroImage: '/media/integracion-hero.webp',
    heroAlt: 'Profesionales de tecnología junto a servidores revisando un diagrama de sistemas conectados',
    manifesto: {
      before: 'AUTONOMYX ha trabajado sobre ',
      strong: 'sistemas ERP',
      middle: ' y ',
      strong2: 'CRM como HubSpot',
      after: ': la inteligencia artificial se integra con los sistemas que su empresa ya tiene.',
    },
    listTitle: 'Con qué se conecta.',
    items: [
      { title: 'ERP', copy: 'Consulta y registra inventario, órdenes, compras y producción en el ERP, con permisos propios para cada proceso.', glyph: 'integration' },
      { title: 'CRM', copy: 'Lee y actualiza contactos, oportunidades y actividades en el CRM que usa su equipo comercial.', glyph: 'agents' },
      { title: 'Bases de datos', copy: 'Consulta sus bases de datos con acceso de solo lectura o de escritura, según lo que usted defina.', glyph: 'diagnostic' },
      { title: 'Documentos', copy: 'Trabaja con los repositorios de documentos, manuales, normas y contratos de la empresa.', glyph: 'automation' },
      { title: 'Arquitectura a su medida', copy: 'Diseñamos dónde corre cada parte, en la nube, híbrida o en sus servidores, según sus requisitos de privacidad, rendimiento y costo.', glyph: 'private' },
    ],
    control: {
      image: '/media/integracion-control.webp',
      alt: 'Responsable de tecnología revisando un diagrama de integración y un registro de accesos en dos monitores',
      eyebrow: 'Seguridad',
      title: 'Cada acceso tiene dueño.',
      body: 'La integración se diseña con su equipo de tecnología:',
      bullets: ['Permisos por sistema y por tipo de acción', 'Credenciales guardadas fuera del código', 'Registro de cada consulta y cada cambio'],
    },
    faqs: [
      { question: '¿Con qué sistemas se conecta?', answer: 'Con ERP, CRM, bases de datos, repositorios de documentos y aplicaciones que tengan API o integración disponible.' },
      { question: '¿Y si nuestro sistema no tiene API?', answer: 'Evaluamos otras vías, como la base de datos, exportaciones programadas o integraciones del proveedor. El diagnóstico define la más segura.' },
      { question: '¿Hay que reemplazar algún sistema?', answer: 'No. La integración convive con los sistemas y procesos que ya sostienen la operación.' },
      { question: '¿Dónde quedan nuestros datos?', answer: 'Diseñamos la arquitectura según sus requisitos: en la nube, híbrida o privada, con modelos locales cuando la información lo exige.' },
      { question: '¿Cómo empezamos?', answer: 'Con un diagnóstico operativo que revisa sus sistemas, sus accesos y el proceso que conviene conectar primero.' },
    ],
    related: [
      { href: '/automata', label: 'Automata: el sistema operativo de su empresa', copy: 'Ventas, inventario, despacho, cobros y facturación electrónica, con el Asistente en cada módulo.' },
      { href: '/automatizacion-con-ia', label: 'Automatización de procesos con IA', copy: 'Procesos completos, de la información que entra a la acción en sus sistemas.' },
      { href: '/agentes-de-ia', label: 'Agentes de IA para empresas', copy: 'Agentes que ejecutan procesos completos, conectados a sus sistemas.' },
    ],
    service: { name: 'Integración de inteligencia artificial con sistemas empresariales', serviceType: 'Integración de inteligencia artificial con ERP, CRM y bases de datos', audience: 'Empresas y organizaciones' },
  },
  {
    path: '/facturacion-electronica',
    kind: 'product',
    updated: '2026-12-23',
    seoTitle: 'Facturación electrónica e-CF para empresas en RD | AUTONOMYX',
    description: 'Facturación electrónica e-CF en el mismo sistema donde vende, despacha y cobra. Estado de cada comprobante, notas de crédito y compras para el 606.',
    socialTitle: 'Facturación electrónica e-CF para empresas | AUTONOMYX',
    crumbs: [{ label: 'Automata', href: '/automata' }, { label: 'Facturación electrónica' }],
    h1: ['Facturación electrónica e-CF', 'para empresas en República Dominicana'],
    subtitle: 'La factura sale del pedido, sin volver a digitarla.',
    heroImage: '/media/industry-financial-services.webp',
    heroAlt: 'Equipo de finanzas revisando la facturación de la empresa en una oficina',
    cta: 'Agendar una demostración',
    compact: {
      lead: 'La factura sale del pedido, sin volver a digitarla.',
      screen: { image: '/media/automata/d-facturas-asistente.webp', alt: 'Lista de facturas con su e-NCF tipo E31 y E32, junto al Asistente', width: 1600, height: 1000, note: 'Pantalla real en una instancia de demostración. Empresas, montos y estados de la DGII son ejemplos.' },
      facts: [
        'Cada factura lleva su e-NCF (E31 o E32).',
        'Cada comprobante lleva su estado: aceptado o rechazado.',
        'Lo rechazado se corrige en el mismo sistema.',
        'Notas de crédito y compras para el 606, en el mismo sistema.',
      ],
      context: 'Lo vigente: grandes y medianos emiten solo e-CF desde el 1/11/2026; para los demás, la DGII anunciará plazos en el primer trimestre de 2027.',
      source: { label: 'Fuente: DGII', href: 'https://dgii.gov.do/noticias/Paginas/DGII-mantendra-acompa%C3%B1amiento-Facturacion-Electronica-sin-aplicar-multas-bloqueos.aspx' },
    },
    manifesto: { before: '', strong: '', middle: '', strong2: '', after: '' },
    listTitle: '',
    items: [],
    control: { image: '', alt: '', eyebrow: '', title: '', body: '', bullets: [] },
    faqs: [
      { question: '¿Mi empresa ya está obligada?', answer: 'Grandes y medianos, desde el 1/11/2026. Para pequeños y micro, la DGII anunciará plazos en 2027 y pide incorporarse ya.' },
      { question: '¿Necesito un certificado digital?', answer: 'Sí, el de la empresa. En la demostración vemos qué tiene y qué falta.' },
      { question: '¿Y si no me incorporé a tiempo?', answer: 'La DGII informó el 16/11/2026 que por ahora no aplica multas ni bloqueos.' },
    ],
    related: [],
    service: { name: 'Facturación electrónica e-CF', serviceType: 'Sistema de facturación electrónica (e-CF)', audience: 'Empresas en República Dominicana' },
  },
]

export const findSitePage = (path: string) => sitePages.find((page) => page.path === path.replace(/\/+$/, ''))
