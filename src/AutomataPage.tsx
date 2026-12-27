import { useState } from 'react'
import './automata.css'

export const AUTOMATA_PATH = '/automata'

export const AUTOMATA_META = {
  path: AUTOMATA_PATH,
  seoTitle: 'Automata: el sistema operativo de su empresa | AUTONOMYX',
  socialTitle: 'Automata · ERP de AUTONOMYX',
  description: 'Toda la operación en un solo lugar. La inteligencia artificial prepara el trabajo; su gente decide. ERP con facturación electrónica e-CF.',
  image: '/media/automata/d-facturas-asistente.webp',
  plans: [
    { name: 'Pequeña', price: 18500, audience: 'Hasta 50 empleados' },
    { name: 'Mediana', price: 36000, audience: 'De 51 a 150 empleados' },
    { name: 'Grande', price: 62000, audience: 'Más de 150 empleados' },
  ],
}

const media = (name: string) => `/media/automata/${name}.webp`

/*
 * Video del inicio (45 s): 16:9 en escritorio y 9:16 en el teléfono. Sin reproducción
 * automática; preload="none" para que solo se descargue el que la persona reproduce.
 * Con HERO_VIDEO en null, el bloque vuelve a mostrar la pantalla real del sistema.
 */
type HeroVideo = { wide: { src: string; poster: string }; tall: { src: string; poster: string }; label: string }
/* 5/12/2026: apagado. El video muestra el nombre anterior del ERP dentro de la imagen; se vuelve a
 * encender (HERO_VIDEO = VIDEO_45S) cuando exista el render con el nombre «Automata». */
const HERO_VIDEO: HeroVideo | null = null
export const VIDEO_45S: HeroVideo = {
  wide: { src: '/media/automata/automata-45s-16x9.mp4', poster: media('automata-video-16x9') },
  tall: { src: '/media/automata/automata-45s-9x16.mp4', poster: media('automata-video-9x16') },
  label: 'Video de Automata: ventas, compras e inventario, distribución, facturación y el Asistente en empresas de distintos sectores',
}

const QUESTIONS = [
  { k: 'Compras · Acción', q: 'Prepara la orden de compra de lo que está bajo mínimo.', img: 'd-compra', mimg: 'd-compra-m', w: 1600, h: 1049, mw: 1550, mh: 538, cap: 'El Asistente preparó la orden; espera la confirmación de una persona', mods: 'Compras · Inventario' },
  { k: 'Inventario · Consulta', q: '¿Qué productos están por debajo del mínimo?', img: 'd-minimos', w: 1600, h: 812, cap: 'Respuesta del Asistente con las existencias', mods: 'Inventario' },
  { k: 'Ventas · Acción', q: 'Confirma la cotización del hotel.', img: 'd-pedido', w: 1600, h: 878, cap: 'Pedido confirmado por una persona; el almacén ya tiene la salida', mods: 'Ventas · Inventario' },
  { k: 'Cobros · Consulta', q: '¿Quién me debe más?', img: 'd-cobros', w: 1600, h: 1047, cap: 'Cuentas por cobrar por cliente', mods: 'Cobros' },
  { k: 'Facturación · Consulta', q: '¿Qué requiere mi atención hoy?', img: 'd-tablero', w: 1600, h: 1000, cap: 'Tablero con datos de ejemplo, también el estado de la DGII: lo rechazado y lo vencido', mods: 'Facturación' },
] as const

const CONFIRMS = [
  ['Ventas', 'Confirmar o cancelar un pedido de venta'],
  ['Compras', 'Confirmar una orden de compra'],
  ['Inventario', 'Validar una transferencia de almacén'],
  ['Distribución', 'Liberar o rechazar un pedido retenido por crédito'],
  ['Cobros', 'Registrar un cobro o enviar recordatorios de pago'],
  ['Facturación', 'Publicar o anular una factura'],
  ['Clientes', 'Crear un cliente con los datos de la DGII'],
]

const BUILTS = [
  ['Constructora', 'Bitácora de obra', 'Cada supervisor registra el día por frente de obra: avance, fotos, personal y materiales recibidos.'],
  ['Hotel', 'Tablero de habitaciones', 'Cada habitación por piso, en vivo: ocupada, por limpiar, lista o en mantenimiento.'],
  ['Fábrica', 'Trazabilidad por lote', 'De cada caja despachada: su lote, la materia prima que usó y el turno que la produjo.'],
  ['Clínica', 'Agenda de consultorios', 'Qué médico atiende en cada consultorio y quién espera turno, en una sola pantalla.'],
]

const CHIPS = ['Campos', 'Reportes', 'Permisos', 'Aprobaciones', 'Pantallas', 'Automatizaciones', 'Un módulo nuevo', 'Migraciones', 'Conexión con su banco', 'Conexión con WhatsApp', 'Conexión con su tienda web']

const ICONS: Record<string, string[]> = {
  invoice: ['M6 2.5h8.5L19 7v14.5H6z', 'M14 2.5V7h5', 'M9 11.5h7M9 15h7M9 18.5h4'],
  clients: ['M12.5 8a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0z', 'M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5', 'M16 4.8a3.3 3.3 0 0 1 0 6.4M18.5 14.8c1.7.7 2.7 2.4 3 5.2'],
  cash: ['M2.5 6.5h19v11h-19z', 'M14.7 12a2.7 2.7 0 1 1-5.4 0 2.7 2.7 0 0 1 5.4 0z', 'M6 9.5v5M18 9.5v5'],
  tag: ['M3.5 3.5h8l9 9-8 8-9-9z', 'M9 7.5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0z'],
  building: ['M4 21V4.5h10V21M14 9h6v12M2.5 21h19', 'M7.5 8h3M7.5 12h3M7.5 16h3'],
  chart: ['M4 20.5V11M10 20.5V4M16 20.5v-6.5M21.5 20.5h-19'],
  cart: ['M2.5 3.5h3l2.2 11.5h11l2-8H6.6', 'M11 19.5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0zM19 19.5a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0z'],
  box: ['M3.5 7.5 12 3.5l8.5 4v9L12 20.5l-8.5-4z', 'M3.5 7.5 12 11.5l8.5-4M12 11.5v9'],
  clipboard: ['M5.5 4.5h13v16h-13z', 'M9 3h6v3H9z', 'M8.5 11h7M8.5 14.5h7M8.5 18h4'],
  route: ['M7 18.5a2 2 0 1 1-4 0 2 2 0 0 1 4 0z', 'M21 5.5a2 2 0 1 1-4 0 2 2 0 0 1 4 0z', 'M7 18.5h5.5a3.5 3.5 0 0 0 0-7h-1a3 3 0 0 1 0-6H17'],
  scan: ['M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4', 'M7.5 12h9'],
  truck: ['M2.5 5.5h11v10h-11zM13.5 9h4l3.5 3.5v3h-7.5', 'M8.5 17.5a2 2 0 1 1-4 0 2 2 0 0 1 4 0zM18.5 17.5a2 2 0 1 1-4 0 2 2 0 0 1 4 0z'],
  plus: ['M12 5v14M5 12h14'],
}

const TILES: { icon: string; note: string; title: string; copy: string; custom?: boolean }[] = [
  { icon: 'invoice', note: '01 · De base', title: 'Facturación electrónica', copy: 'Facturas con e-CF, notas de crédito y débito, y el estado de cada comprobante.' },
  { icon: 'clients', note: '02 · De base', title: 'Clientes', copy: 'Con el padrón de RNC de la DGII dentro del sistema.' },
  { icon: 'cash', note: '03 · De base', title: 'Cobros', copy: 'Pagos, abonos y lo que le deben, por cliente y por vencimiento.' },
  { icon: 'tag', note: '04 · De base', title: 'Productos', copy: 'Catálogo con precios e impuestos.' },
  { icon: 'building', note: '05 · De base', title: 'Facturas de proveedores', copy: 'Registradas para su reporte 606.' },
  { icon: 'chart', note: '06 · De base', title: 'Tablero', copy: 'Lo facturado, lo que le deben y lo que requiere atención hoy.' },
  { icon: 'cart', note: '07 · Según su operación', title: 'Ventas', copy: 'Pedidos, listas de precios y retención por crédito.' },
  { icon: 'box', note: '08 · Según su operación', title: 'Inventario', copy: 'Preparación, verificación y carga; lotes con vencimiento y salida del que vence primero; mínimos.' },
  { icon: 'clipboard', note: '09 · Según su operación', title: 'Compras', copy: 'Órdenes a proveedores y reposición.' },
  { icon: 'route', note: '10 · Según su operación', title: 'Distribución', copy: 'Rutas con zona, vendedor, camión y días de reparto.' },
  { icon: 'scan', note: '11 · Según su operación', title: 'Despacho', copy: 'Preparación y carga escaneando desde el teléfono, con cierre por ruta.' },
  { icon: 'truck', note: '12 · Según su operación', title: 'Flotilla', copy: 'Camiones y choferes asignados a cada ruta.' },
  { icon: 'plus', note: '+ · Para su empresa', title: 'Módulo personalizado', copy: 'Por ejemplo, bitácora de obra para una constructora.', custom: true },
  { icon: 'plus', note: '+ · Para su empresa', title: 'Módulo personalizado', copy: 'Por ejemplo, tablero de habitaciones para un hotel.', custom: true },
  { icon: 'plus', note: '+ · Para su empresa', title: 'Módulo personalizado', copy: 'Por ejemplo, trazabilidad por lote para una fábrica.', custom: true },
  { icon: 'plus', note: '+ · Para su empresa', title: 'Módulo personalizado', copy: 'Lo que su operación necesite y no esté aquí se construye, y el Asistente también lo usa.', custom: true },
]

const PLANS = [
  { name: 'Pequeña', price: 'RD$18,500', staff: 'Hasta 50 empleados', builds: '1 mejora a la vez' },
  { name: 'Mediana', price: 'RD$36,000', staff: 'De 51 a 150 empleados', builds: '1 mejora a la vez' },
  { name: 'Grande', price: 'RD$62,000', staff: 'Más de 150 empleados', builds: '2 mejoras a la vez' },
]

const INCLUDED = ['Todos los módulos de Automata', 'Usuarios ilimitados', 'Facturación electrónica (e-CF)', 'Asistente en cada módulo', 'Copias cifradas cada noche', 'Soporte de 8:00 a 5:00']

function Icon({ name }: { name: string }) {
  return (
    <svg className="aops-ic" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {ICONS[name].map((d) => <path key={d} d={d} />)}
    </svg>
  )
}

function Arrow({ diagonal = false }: { diagonal?: boolean }) {
  return <span className="arrow" aria-hidden="true">{diagonal ? '↗' : '→'}</span>
}

export function AutomataPage({ onContact, whatsappHref }: { onContact: () => void; whatsappHref: string }) {
  const [active, setActive] = useState(0)
  const current = QUESTIONS[active]

  return (
    <div className="aops">
      <section className="aops-stage" id="inicio">
        <div className="aops-w aops-hero">
          <p className="aops-eb aops-brand-eb"><img src="/brand/automata/automata-logo-white.svg" alt="Automata" width={163} height={34} /><span>ERP de AUTONOMYX</span></p>
          <h1 className="aops-h-hero">El sistema operativo de su empresa.</h1>
          <p className="aops-lead">Toda la operación en un solo lugar. La inteligencia artificial prepara el trabajo; su gente decide.</p>
        </div>
        <div className="aops-w aops-hero-media">
          {HERO_VIDEO ? (
            <>
              <video className="aops-hero-frame aops-video aops-video-wide" src={HERO_VIDEO.wide.src} poster={HERO_VIDEO.wide.poster} width={1920} height={1080} controls playsInline preload="none" aria-label={HERO_VIDEO.label} />
              <video className="aops-hero-frame aops-video aops-video-tall" src={HERO_VIDEO.tall.src} poster={HERO_VIDEO.tall.poster} width={720} height={1280} controls playsInline preload="none" aria-label={HERO_VIDEO.label} />
            </>
          ) : (
            <figure className="aops-hero-figure">
              <img className="aops-hero-frame" src={media('d-facturas-asistente')} width={1600} height={1000} alt="Pantalla real de Automata: facturación con el Asistente abierto al lado" fetchPriority="high" />
              <figcaption className="aops-note">Pantallas reales · datos de ejemplo</figcaption>
            </figure>
          )}
        </div>
      </section>

      <section id="preguntas" className="aops-sec">
        <div className="aops-w">
          <p className="aops-eb">Ver y actuar</p>
          <h2 className="aops-h-sec" style={{ maxWidth: 1050 }}>Pregunte o pida. Responde con sus datos y deja la acción lista para confirmar.</h2>
          <p className="aops-lead aops-mt28">El Asistente no se queda en la respuesta: prepara una cotización, una orden de compra para lo que está bajo mínimo, una factura o nota de crédito, un cobro, un cliente nuevo con los datos de la DGII. Una persona revisa la tarjeta y confirma.</p>
        </div>
        <div id="producto" className="aops-w aops-below aops-ask">
          <div className="aops-qs" role="tablist" aria-label="Preguntas">
            {QUESTIONS.map((x, i) => (
              <button key={x.q} id={`aops-q-${i}`} className={i === active ? 'aops-q on' : 'aops-q'} role="tab" type="button" aria-selected={i === active} aria-controls="aops-answer" onClick={() => setActive(i)}>
                <span className="aops-mono">{String(i + 1).padStart(2, '0')}</span>
                <span><span className="aops-k aops-mono">{x.k}</span>{x.q}</span>
              </button>
            ))}
            <p className="aops-note" style={{ marginTop: 18 }}>Pantallas reales · datos de ejemplo</p>
          </div>
          <div className="aops-ans" id="aops-answer" role="tabpanel" aria-labelledby={`aops-q-${active}`}>
            <div className="aops-ans-top"><span className="aops-mono">{current.cap}</span><span className="aops-note">{current.mods}</span></div>
            {'mimg' in current ? (
              <picture>
                <source media="(max-width: 760px)" srcSet={media(current.mimg)} width={current.mw} height={current.mh} />
                <img className="aops-shot" src={media(current.img)} width={current.w} height={current.h} alt={`Pantalla real de Automata: ${current.cap}`} />
              </picture>
            ) : (
              <img className="aops-shot" src={media(current.img)} width={current.w} height={current.h} alt={`Pantalla real de Automata: ${current.cap}`} />
            )}
          </div>
        </div>
      </section>

      <section className="aops-stage aops-sec">
        <div className="aops-w aops-split aops-top">
          <div>
            <p className="aops-eb">Decidir</p>
            <h2 className="aops-h-block">La inteligencia artificial prepara el trabajo. Su gente decide.</h2>
            <p className="aops-lead" style={{ marginTop: 26 }}>En cualquier módulo, también en los que se construyen para su empresa, el Asistente deja la acción preparada con lo que va a pasar. Se ejecuta con el botón de un usuario, con sus permisos, y queda en el historial.</p>
          </div>
          <div>
            <p className="aops-mono aops-conf-title">Ejemplos · siempre lo confirma una persona</p>
            <ul className="aops-conf">
              {CONFIRMS.map(([mod, text]) => (
                <li key={text}><span className="aops-lock" aria-hidden="true" /><span className="aops-conf-mod aops-mono">{mod}</span><span>{text}</span></li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="aops-sec">
        <div className="aops-w">
          <p className="aops-eb">Mejoras</p>
          <h2 className="aops-h-block" style={{ maxWidth: 1050 }}>Construido sobre cómo ya trabaja su empresa.</h2>
          <p className="aops-lead aops-mt28">Cada empresa trabaja a su manera. Lo que la suya necesita y no está en el sistema se construye como una mejora, dentro de Automata. Ejemplos de módulos que podemos construir para empresas de rubros distintos.</p>
        </div>
        <div className="aops-w aops-below">
          <div className="aops-builts">
            {BUILTS.map(([sector, title, rule]) => (
              <div className="aops-built" key={sector}>
                <p className="aops-mono aops-soft" style={{ margin: '0 0 18px' }}>{sector}</p>
                <p className="aops-h-row aops-built-q">{title}</p>
                <p className="aops-mono" style={{ margin: '22px 0 10px' }}>Se construye en su sistema</p>
                <p className="aops-soft" style={{ margin: 0 }}>{rule}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="aops-w aops-below aops-split aops-top">
          <p className="aops-h-card aops-unlimited">Las mejoras son ilimitadas y se hacen una detrás de otra, dentro de su plan.</p>
          <div>
            <div className="aops-chips">{CHIPS.map((chip) => <span className="aops-chip" key={chip}>{chip}</span>)}</div>
            <p className="aops-note" style={{ marginTop: 22 }}>Lo que se usa fuera del sistema, como una app propia o un portal para sus clientes, es un proyecto aparte con precio cerrado.</p>
          </div>
        </div>
      </section>

      <section id="modulos" className="aops-sec aops-panel">
        <div className="aops-w">
          <p className="aops-eb">Lo que el Asistente puede usar</p>
          <h2 className="aops-h-sec" style={{ maxWidth: 900 }}>Cualquier módulo, una sola conversación.</h2>
        </div>
        <div className="aops-w aops-below">
          <div className="aops-tiles">
            {TILES.map((tile, i) => (
              <div className={tile.custom ? 'aops-tile custom' : 'aops-tile'} key={i}>
                <div className="aops-tile-ic"><Icon name={tile.icon} /></div>
                <p className="aops-note" style={{ margin: '0 0 18px' }}>{tile.note}</p>
                <h3 className="aops-h-card" style={{ marginBottom: 10 }}>{tile.title}</h3>
                <p className="aops-soft" style={{ margin: 0, fontSize: 15 }}>{tile.copy}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="planes" className="aops-sec">
        <div className="aops-w">
          <p className="aops-eb">Planes</p>
          <h2 className="aops-h-sec" style={{ maxWidth: 980 }}>Todo incluido. El plan depende del tamaño de su empresa.</h2>
          <div className="aops-table aops-below aops-hide-m" role="table" aria-label="Planes de Automata">
            <div className="aops-tr aops-th" role="row">
              <span role="columnheader" />
              {PLANS.map((plan) => (
                <span role="columnheader" key={plan.name}><span className="aops-mono">{plan.name}</span><span className="aops-price aops-price-th">{plan.price}</span><span className="aops-note">al mes · sin ITBIS</span></span>
              ))}
            </div>
            <div className="aops-tr" role="row"><span className="aops-soft" role="rowheader">Empleados</span>{PLANS.map((plan) => <span role="cell" key={plan.name}>{plan.staff}</span>)}</div>
            <div className="aops-tr" role="row"><span className="aops-soft" role="rowheader">Mejoras ilimitadas</span>{PLANS.map((plan) => <span role="cell" key={plan.name}>{plan.builds}</span>)}</div>
            {INCLUDED.map((item) => (
              <div className="aops-tr" role="row" key={item}><span className="aops-soft" role="rowheader">{item}</span>{PLANS.map((plan) => <span role="cell" key={plan.name}>Incluido</span>)}</div>
            ))}
          </div>
          <div className="aops-plans aops-below aops-show-m">
            {PLANS.map((plan) => (
              <article className="aops-plan" key={plan.name}>
                <p className="aops-mono" style={{ margin: 0 }}>{plan.name}</p>
                <p className="aops-soft" style={{ margin: 0 }}>{plan.staff}</p>
                <p style={{ margin: '18px 0 0' }}><span className="aops-price">{plan.price}</span></p>
                <p className="aops-note" style={{ margin: 0 }}>al mes · sin ITBIS</p>
                <p style={{ margin: '10px 0 0' }}><b style={{ fontWeight: 600 }}>Mejoras ilimitadas,</b> {plan.builds}</p>
              </article>
            ))}
          </div>
          <div className="aops-grid2 aops-below">
            <div>
              <h3 className="aops-h-card" style={{ marginBottom: 16 }}>Arranque de 90 días, sin permanencia</h3>
              <p className="aops-soft" style={{ margin: 0 }}>Los primeros 90 días son un arranque en un área de su empresa, al precio del plan y sin permanencia, con la configuración y la migración incluidas. Si sigue, el contrato es de 12 meses contados desde el primer día. Si no, se lleva sus datos.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="aops-stage aops-sec">
        <div className="aops-w aops-grid3">
          <div><p className="aops-mono" style={{ margin: '0 0 14px' }}>Instancia propia</p><p className="aops-h-card">Una instancia aislada por empresa. Su base de datos no se comparte con nadie.</p></div>
          <div><p className="aops-mono" style={{ margin: '0 0 14px' }}>Copias</p><p className="aops-h-card">Copias cifradas cada noche, guardadas fuera del servidor.</p></div>
          <div><p className="aops-mono" style={{ margin: '0 0 14px' }}>Sus datos</p><p className="aops-h-card">Son suyos. Si se va, se los lleva.</p></div>
        </div>
      </section>

      <section id="contacto" className="aops-sec">
        <div className="aops-w">
          <p className="aops-eb">AUTONOMYX · Transformamos industrias</p>
          <h2 className="aops-h-sec" style={{ maxWidth: 900 }}>Empiece por un área de su empresa.</h2>
          <p className="aops-lead aops-mt28">La revisamos con usted y le mostramos Automata funcionando con un flujo suyo.</p>
        </div>
        <div className="aops-w aops-below"><div className="dual-cta" aria-label="Próximos pasos">
          <a className="cta-panel cta-light" href="/ir/demostracion?p=automata" target="_blank" rel="nofollow noopener"><span>Agendar una demostración de 20 minutos</span><Arrow diagonal/></a>
          <a className="cta-panel cta-dark" href={whatsappHref} target="_blank" rel="noopener noreferrer"><span>Escribir a AUTONOMYX</span><Arrow diagonal/></a>
        </div>
        <p className="aops-alt-cta"><button className="dd-link" type="button" onClick={onContact}>¿Prefiere que le escribamos? Déjenos sus datos</button></p></div>
      </section>
    </div>
  )
}
