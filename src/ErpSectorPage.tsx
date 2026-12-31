import type { ReactNode } from 'react'
import './automata.css'
import './distribuidoras.css'
import './erp-sector.css'
import { clickSource } from './clickSource'
import { DespachoDemo } from './DespachoDemo'
import { ConstructoraDemo } from './demos/ConstructoraDemo'
import { FerreteriaDemo } from './demos/FerreteriaDemo'
import { LaboratorioDemo } from './demos/LaboratorioDemo'
import { ClinicaDemo } from './demos/ClinicaDemo'
import { VentasRutaDemo } from './demos/VentasRutaDemo'
import { InventarioDemo } from './demos/InventarioDemo'
import { CobrosDemo } from './demos/CobrosDemo'

/*
 * Molde de las páginas de campaña por sector (/erp/<sector>).
 * El producto es el ERP de AUTONOMYX; la demo del sector es la prueba.
 * Reglas: «24 horas» = personalizar un flujo (nunca una implantación completa), sin precios,
 * datos de las demos siempre ficticios y rotulados.
 * Veracidad (27/12): en presente solo lo comprobado en el ERP; lo demás es «Podemos construirle…». Referencia: funciones-automata.md.
 * Regla de lectura (Alejandro, 5/12): titular + demo arriba, 3–4 hechos de una línea, la línea de las
 * 24 horas, el botón y máximo 3 preguntas plegadas. Unas 200–250 palabras visibles sin contar la demo.
 */

export const ERP_HEADLINE = 'Un ERP hecho a como trabaja su empresa, en 24 horas.'
export const ERP_CTA = 'Agendar una demostración de 20 minutos'
export const ERP_CONTACT = {
  kicker: 'Demostración de 20 minutos',
  title: 'Agende su demostración.',
  intro: 'Díganos su empresa y qué área quiere revisar. Le escribimos para fijar el día y la hora de los 20 minutos.',
  message: '¿Qué área de su empresa quiere revisar en la demostración? *',
}
/** Página de citas de Alejandro (12/12). El botón pasa por /ir/demostracion, que cuenta el clic y redirige. */
export const BOOKING_URL = 'https://calendar.app.google/Lv8zhmf5eG3W6B3PA'
export const bookingHref = (path: string) => `/ir/demostracion?p=${path.split('/').pop()}`
const FLOW_LINE = 'En 24 horas se personaliza un flujo de lo que ya existe. Lo que se construye desde cero y la puesta en marcha completa se planifican con usted.'

export type ErpSector = {
  path: string
  label: string
  /** Titular propio cuando la página responde a otra búsqueda (p. ej. «sistema de ventas en ruta»). */
  headline?: string
  seoTitle: string
  socialTitle: string
  description: string
  updated: string
  image: string
  /** Debajo del titular: «Un ejemplo de cómo se vería…». Nunca como si fuera un cliente real. */
  proof: string
  /** Qué partes de la demo no existen en el producto: se rotulan como ejemplo de flujo a medida. */
  demoNote?: string
  demo: (onContact: () => void) => ReactNode
  /** 3–4 hechos de una línea: qué resuelve en el sector. */
  facts: string[]
  /** Máximo 3, de una o dos líneas. */
  faqs: { question: string; answer: string }[]
}

const FAQ_24H = { question: '¿Qué se hace en 24 horas?', answer: 'Se personaliza un flujo que ya existe: sus pasos, campos y aprobaciones. Lo que se construye desde cero se planifica aparte.' }

export const erpSectors: ErpSector[] = [
  {
    path: '/erp/distribuidoras',
    label: 'Distribuidoras',
    seoTitle: 'Sistema ERP para distribuidoras en RD: despacho y cobros | AUTONOMYX',
    socialTitle: 'Un ejemplo de cómo se vería el despacho de una distribuidora · ERP de AUTONOMYX',
    description: 'ERP para distribuidores y mayoristas que se amolda a cómo trabaja su empresa: despacho con código de barras, pedidos por ruta, crédito, cobros, lotes y facturación. Pruebe la demo.',
    updated: '2026-12-28',
    image: '/media/industry-logistics.webp',
    proof: 'Un ejemplo de cómo se vería el despacho de una distribuidora.',
    demoNote: 'Bajar el trabajo y seguir sin señal es un ejemplo de flujo a medida, no una pantalla del producto.',
    demo: (onContact) => <DespachoDemo onContact={onContact} />,
    facts: [
      'Cada producto se escanea: lo que no va en el pedido se rechaza.',
      'Se propone el lote que vence antes; el vencido no sale.',
      'La mercancía de otra ruta no sube al camión equivocado.',
      'La factura sale de lo que se cargó, sin volver a digitarla.',
    ],
    faqs: [
      FAQ_24H,
      { question: '¿Funciona sin señal en el almacén?', answer: 'No viene de base. Podemos construirle que se prepare y se cargue sin conexión.' },
      { question: '¿Usa lectores de código de barras?', answer: 'Sí: un lector USB o Bluetooth, o la cámara del teléfono.' },
    ],
  },
  {
    path: '/erp/constructoras',
    label: 'Constructoras',
    seoTitle: 'Sistema ERP para constructoras e inmobiliarias en RD | AUTONOMYX',
    socialTitle: 'Un ejemplo de cómo se verían las ventas y el costo de obra de una constructora · ERP de AUTONOMYX',
    description: 'ERP para constructoras: compras, inventario, facturación y cobros, con reservas de unidades, pagos por hito y costo por partida construidos a su medida. Pruebe el ejemplo.',
    updated: '2026-12-27',
    image: '/media/construccion-hero.webp',
    proof: 'Un ejemplo de cómo se verían las ventas y el costo de obra de una constructora.',
    demoNote: 'Todo el recorrido es un ejemplo de flujo a medida, no una pantalla del producto.',
    demo: (onContact) => <ConstructoraDemo onContact={onContact} />,
    facts: [
      'De base: compras, inventario, facturación y cobros en un solo sistema.',
      'Podemos construirle que una unidad reservada no se vuelva a vender.',
      'Podemos construirle cuotas por hito de obra y comisiones según lo cobrado.',
      'Podemos construirle que la factura que pasa el presupuesto de su partida espere aprobación.',
    ],
    faqs: [
      FAQ_24H,
      { question: '¿Se ata el plan de pagos a la obra?', answer: 'No viene de base. Se construye con usted: qué hito libera cada cuota y quién lo confirma.' },
      { question: '¿Y las comisiones de los corredores?', answer: 'También se construyen, con la regla de su empresa.' },
    ],
  },
  {
    path: '/erp/ferreterias',
    label: 'Ferreterías',
    seoTitle: 'Sistema ERP para ferreterías en RD: inventario y crédito | AUTONOMYX',
    socialTitle: 'Un ejemplo de cómo se vería la venta de una ferretería con tres sucursales · ERP de AUTONOMYX',
    description: 'ERP para ferreterías: miles de artículos, cotización que pasa a pedido, crédito por cliente, entregas y existencias por sucursal. Pruebe la demo.',
    updated: '2026-12-27',
    image: '/media/ferreterias-demo.webp',
    proof: 'Un ejemplo de cómo se vería la venta de una ferretería con tres sucursales.',
    demoNote: 'El abono que libera el pedido y la entrega con camión y fecha son ejemplos de flujo a medida, no pantallas del producto.',
    demo: (onContact) => <FerreteriaDemo onContact={onContact} />,
    facts: [
      'Busca entre miles de artículos por nombre o código.',
      'La cotización avisa si a la sucursal no le alcanza la existencia.',
      'El pedido que pasa el crédito del cliente espera autorización.',
      'Cada ruta de reparto lleva su camión, su chofer y sus días.',
    ],
    faqs: [
      FAQ_24H,
      { question: '¿Ve la existencia de todas las sucursales?', answer: 'Sí. El pedido puede salir de otra sucursal; el traslado entre sucursales lo registra una persona.' },
      { question: '¿Controla el crédito por cliente?', answer: 'Sí. El pedido que pasa el límite queda retenido hasta que alguien lo libere.' },
    ],
  },
  {
    path: '/erp/laboratorios',
    label: 'Laboratorios',
    seoTitle: 'Sistema ERP para laboratorios en RD: lotes y vencimientos | AUTONOMYX',
    socialTitle: 'Un ejemplo de cómo se vería el control de lotes de un laboratorio que distribuye a farmacias · ERP de AUTONOMYX',
    description: 'ERP para laboratorios y distribución farmacéutica: lotes, vencimientos y rechazo del lote vencido, con cuarentena y liberación construidas a su medida. Pruebe el ejemplo.',
    updated: '2026-12-27',
    image: '/media/laboratorios-demo.webp',
    proof: 'Un ejemplo de cómo se vería el control de lotes de un laboratorio que distribuye a farmacias.',
    demoNote: 'La cuarentena, la liberación por Calidad y el retiro del lote son ejemplos de flujo a medida, no pantallas del producto.',
    demo: (onContact) => <LaboratorioDemo onContact={onContact} />,
    facts: [
      'Cada producto entra con su lote y su vencimiento.',
      'Se ve lo que está por vencer, y el despacho rechaza el lote vencido.',
      'De cada lote se ve en qué pedidos salió.',
      'Podemos construirle que nada se venda hasta que Calidad libere el lote.',
    ],
    faqs: [
      FAQ_24H,
      { question: '¿Sirve para un retiro de mercado?', answer: 'De cada lote se ve en qué pedidos salió. Podemos construirle el bloqueo y la lista de clientes con sus facturas.' },
      { question: '¿La factura lleva el lote?', answer: 'Se configura para que muestre el lote de cada producto.' },
    ],
  },
  {
    path: '/erp/clinicas',
    label: 'Clínicas',
    seoTitle: 'Sistema ERP para clínicas en RD, hecho a su medida | AUTONOMYX',
    socialTitle: 'Un ejemplo de cómo se vería la atención de una clínica · ERP de AUTONOMYX',
    description: 'ERP para clínicas y centros médicos: facturación, cobros, compras e inventario, con la agenda y la admisión con ARS construidas a su medida. Pruebe el ejemplo.',
    updated: '2026-12-27',
    image: '/media/clinicas-demo.webp',
    proof: 'Un ejemplo de cómo se vería la atención de una clínica: de la cita a los insumos.',
    demoNote: 'Todo el recorrido es un ejemplo de flujo a medida, no una pantalla del producto.',
    demo: (onContact) => <ClinicaDemo onContact={onContact} />,
    facts: [
      'De base: facturación, cobros, compras e inventario de insumos.',
      'Podemos construirle una agenda que no dé dos citas en el mismo horario.',
      'Podemos construirle la admisión con ARS y la factura dividida.',
      'Podemos construirle que cada procedimiento descuente sus insumos.',
    ],
    faqs: [
      FAQ_24H,
      { question: '¿Lleva las reclamaciones a las ARS?', answer: 'No viene de base. Se construye con usted, según las ARS con las que trabaja.' },
      { question: '¿Qué funciona desde el principio?', answer: 'Facturación, cobros, compras e inventario. La agenda y la admisión se construyen con su clínica.' },
    ],
  },
  {
    path: '/ventas-en-ruta',
    label: 'Ventas en ruta',
    headline: 'Un sistema de ventas en ruta hecho a como vende su empresa, en 24 horas.',
    seoTitle: 'Sistema de ventas en ruta en RD: pedidos, crédito y cobros | AUTONOMYX',
    socialTitle: 'Un ejemplo de cómo se vería la ruta de un vendedor de una distribuidora · ERP de AUTONOMYX',
    description: 'Sistema de ventas en ruta para distribuidoras: rutas por zona y vendedor, pedidos con los precios de cada cliente, límite de crédito y cobros. Pruebe el ejemplo.',
    updated: '2026-12-27',
    image: '/media/ventas-en-ruta-demo.webp',
    proof: 'Un ejemplo de cómo se vería la ruta de un vendedor de una distribuidora.',
    demoNote: 'Marcar la visita, cobrar en la calle, liberar el pedido al cobrar y trabajar sin señal son ejemplos de flujo a medida, no pantallas del producto.',
    demo: (onContact) => <VentasRutaDemo onContact={onContact} />,
    facts: [
      'Cada ruta lleva su zona, sus días, su vendedor y su camión.',
      'El pedido sale con los precios de ese cliente.',
      'El pedido que pasa el crédito espera una autorización.',
      'Podemos construirle la visita y el cobro en la calle, también sin señal.',
    ],
    faqs: [
      FAQ_24H,
      { question: '¿Sirve para preventa y autoventa?', answer: 'La preventa, sí: el pedido se toma y se despacha después. La venta desde el camión se construye con usted.' },
      { question: '¿Hay que volver a digitar la factura?', answer: 'No. Sale del pedido confirmado.' },
    ],
  },
  {
    path: '/sistema-de-inventario',
    label: 'Inventario',
    headline: 'Un sistema de inventario hecho a como trabaja su almacén, en 24 horas.',
    seoTitle: 'Sistema de inventario con código de barras en RD | AUTONOMYX',
    socialTitle: 'Un ejemplo de cómo se vería el conteo de un almacén · ERP de AUTONOMYX',
    description: 'Sistema de inventario: existencias, reservas, mínimos, lotes con vencimiento y orden de compra, con despacho por código de barras. Pruebe el ejemplo.',
    updated: '2026-12-27',
    image: '/media/inventario-demo.webp',
    proof: 'Un ejemplo de cómo se vería el conteo de un almacén: del código a la orden de compra.',
    demoNote: 'El conteo escaneando, con motivo y aprobación, es un ejemplo de flujo a medida, no una pantalla del producto.',
    demo: (onContact) => <InventarioDemo onContact={onContact} />,
    facts: [
      'Existencias, reservas y mínimos de cada producto.',
      'Lo que baja del mínimo se ve en una lista.',
      'La orden de compra se prepara; una persona la confirma.',
      'Podemos construirle el conteo escaneando, con motivo y aprobación por diferencia.',
    ],
    faqs: [
      FAQ_24H,
      { question: '¿Trabaja con código de barras?', answer: 'En el despacho, sí: con un lector o la cámara del teléfono. El conteo escaneando se construye con su empresa.' },
      { question: '¿Maneja lotes y vencimientos?', answer: 'Sí. Cada lote lleva su vencimiento y se ve lo que está por vencer.' },
    ],
  },
  {
    path: '/cuentas-por-cobrar',
    label: 'Cuentas por cobrar',
    headline: 'Un sistema de cuentas por cobrar hecho a como cobra su empresa, en 24 horas.',
    seoTitle: 'Sistema de cobros y cuentas por cobrar en RD | AUTONOMYX',
    socialTitle: 'Un ejemplo de cómo se vería la cartera de una suplidora · ERP de AUTONOMYX',
    description: 'Sistema de cobros y cuentas por cobrar: saldos por cliente y días vencidos, cobros y abonos por factura y recordatorios de pago por correo. Pruebe la demo.',
    updated: '2026-12-28',
    image: '/media/cobros-demo.webp',
    proof: 'Un ejemplo de cómo se vería la cartera de una suplidora: del saldo vencido al recordatorio.',
    demo: (onContact) => <CobrosDemo onContact={onContact} />,
    facts: [
      'Lo que le deben, por cliente y por días de atraso.',
      'Cada cobro o abono baja el saldo de su factura.',
      'El recordatorio se redacta solo; una persona lo envía.',
      'Si el cliente no tiene correo, le prepara la llamada.',
    ],
    faqs: [
      FAQ_24H,
      { question: '¿Los recordatorios salen solos?', answer: 'No. Quedan listos y una persona autorizada confirma cada envío por correo.' },
      { question: '¿Puedo registrar pagos parciales?', answer: 'Sí. El abono se aplica a la factura y queda el saldo pendiente.' },
    ],
  },
]

export const findErpSector = (path: string) => erpSectors.find((sector) => sector.path === path.replace(/\/+$/, ''))

const OTHER_LINKS = [
  ...erpSectors.map((s) => ({ href: s.path, label: s.label })),
  { href: '/facturacion-electronica', label: 'Facturación e-CF' },
]

export function ErpSectorPage({ sector, whatsappHref }: { sector: ErpSector; onContact?: () => void; whatsappHref: string }) {
  const book = () => { window.open(`${bookingHref(sector.path)}&o=${clickSource()}`, '_blank', 'noopener') }
  return (
    <div className="aops dd erp">
      <section className="aops-stage erp-top" id="inicio">
        <div className="aops-w">
          <nav className="erp-crumbs aops-mono" aria-label="Ruta">
            <a href="/">AUTONOMYX</a><i aria-hidden="true">/</i><span>ERP</span><i aria-hidden="true">/</i><b aria-current="page">{sector.label}</b>
          </nav>
          <h1 className="erp-h1">{sector.headline ?? ERP_HEADLINE}</h1>
          <p className="erp-proof">{sector.proof}</p>
        </div>
      </section>

      <section id="demo" className="aops-panel erp-demo-sec" aria-label="Demo">
        <div className="aops-w dd-demo-wrap">
          {sector.demoNote && <p className="erp-demo-label">{sector.demoNote}</p>}
          {sector.demo(book)}
          <p className="aops-note dd-demo-note">Demostración con datos ficticios. Lo que haga aquí no sale de su navegador.</p>
        </div>
      </section>

      <section className="erp-facts-sec">
        <div className="aops-w">
          <ul className="erp-facts">
            {sector.facts.map((fact) => <li key={fact}>{fact}</li>)}
          </ul>
          <p className="erp-24">{FLOW_LINE}</p>
          <div className="erp-cta">
            <a className="dd-btn dd-btn-dark" href={bookingHref(sector.path)} target="_blank" rel="nofollow noopener">{ERP_CTA} <span aria-hidden="true">→</span></a>
            <a className="dd-link" href={whatsappHref} target="_blank" rel="noopener noreferrer">o escríbanos por WhatsApp</a>
          </div>
        </div>
      </section>

      <section className="erp-faq-sec" aria-labelledby="erp-faq-title">
        <div className="aops-w">
          <h2 id="erp-faq-title" className="erp-h2">Preguntas frecuentes</h2>
          <div className="faq-list">
            {sector.faqs.slice(0, 3).map((faq) => (
              <details key={faq.question}>
                <summary>{faq.question}<span>+</span></summary>
                <p>{faq.answer}</p>
              </details>
            ))}
          </div>
          <nav className="erp-others aops-mono" aria-label="Otros sectores">
            {OTHER_LINKS.filter((l) => l.href !== sector.path).map((l) => <a key={l.href} href={l.href}>{l.label}</a>)}
          </nav>
        </div>
      </section>
    </div>
  )
}
