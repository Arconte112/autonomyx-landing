export type PageGlyph = 'diagnostic' | 'automation' | 'agents' | 'integration' | 'private'

export type SitePage = {
  path: string
  kind: 'service' | 'industry'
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
    seoTitle: 'Inteligencia artificial para el sector legal en RD | AUTONOMYX',
    description: 'Sistemas de IA para firmas y departamentos legales: investigan leyes, jurisprudencia y documentos del caso, y entregan cada análisis con citas verificables.',
    socialTitle: 'Inteligencia artificial para el sector legal | AUTONOMYX',
    crumbs: [{ label: 'Industrias', href: '/#oportunidades' }, { label: 'Legal' }],
    h1: ['Inteligencia artificial', 'para el sector legal'],
    subtitle: 'Sistemas que investigan leyes, jurisprudencia y los documentos del caso, y entregan cada análisis con la cita que lo sostiene. Para firmas de abogados y departamentos legales en República Dominicana.',
    heroImage: '/media/legal-hero.webp',
    heroAlt: 'Abogados revisando expedientes en una firma con biblioteca jurídica',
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
      { title: 'Confidencialidad', copy: 'Los documentos se procesan en una arquitectura privada o híbrida, con acceso por usuario y por asunto.', glyph: 'private' },
    ],
    control: {
      image: '/media/legal-detail.webp',
      alt: 'Abogado revisando en una tableta un documento con citas enlazadas a sus fuentes, junto a un código legal',
      eyebrow: 'Verificación',
      title: 'Cada cita se puede comprobar.',
      body: 'El abogado conserva el criterio y la firma:',
      bullets: ['Cada afirmación enlaza a su fuente', 'Lo que no tiene fuente se marca como tal', 'Registro de consultas por usuario y por asunto'],
    },
    faqs: [
      { question: '¿La inteligencia artificial sustituye al abogado?', answer: 'No. El sistema investiga, ordena y cita; el abogado valida, decide y firma. Está diseñado para que cada conclusión se pueda verificar antes de usarla.' },
      { question: '¿Qué fuentes consulta?', answer: 'Las que defina la firma o el departamento: legislación y jurisprudencia, normas sectoriales, sus modelos de contratos y los documentos de cada asunto.' },
      { question: '¿Cómo se protege la confidencialidad?', answer: 'Con una arquitectura privada o híbrida, acceso por usuario y por asunto, y proveedores y modelos elegidos según los requisitos de confidencialidad de la firma.' },
      { question: '¿Se conecta con nuestros documentos?', answer: 'Sí. Se conecta con los repositorios de documentos y los sistemas que la firma o el departamento ya utiliza.' },
      { question: '¿Cómo empezamos?', answer: 'Con un diagnóstico operativo de un proceso concreto: investigación, revisión de contratos o vigilancia normativa. De ahí sale el alcance del primer sistema.' },
    ],
    related: [
      { href: '/agentes-de-ia', label: 'Agentes de IA para empresas', copy: 'Agentes que ejecutan procesos completos, conectados a sus sistemas.' },
      { href: '/#oportunidades', label: 'Otras industrias', copy: 'Manufactura, farmacéutica, logística, servicios financieros, energía y más.' },
    ],
    service: { name: 'Inteligencia artificial para el sector legal', serviceType: 'Sistemas de inteligencia artificial para investigación y análisis jurídico', audience: 'Firmas de abogados y departamentos legales' },
  },
]

export const findSitePage = (path: string) => sitePages.find((page) => page.path === path.replace(/\/+$/, ''))
