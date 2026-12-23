import type { ReactNode } from 'react'
import './automata.css'
import './distribuidoras.css'
import './erp-sector.css'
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
 * Regla de lectura (Alejandro, 5/12): titular + demo arriba, 3–4 hechos de una línea, la línea de las
 * 24 horas, el botón y máximo 3 preguntas plegadas. Unas 200–250 palabras visibles sin contar la demo.
 */

export const ERP_HEADLINE = 'Un ERP hecho a como trabaja su empresa, en 24 horas.'
export const ERP_CTA = 'Agendar una demostración de 20 minutos'
export const ERP_CONTACT = {
  kicker: 'Demostración de 20 minutos',
  title: 'Agende su demostración.',
  intro: 'Díganos su empresa y qué flujo quiere ver. Le escribimos para fijar el día y la hora de los 20 minutos.',
  message: '¿Qué flujo de su empresa quiere ver en la demostración? *',
}
/** Página de citas de Alejandro (12/12). El botón pasa por /ir/demostracion, que cuenta el clic y redirige. */
export const BOOKING_URL = 'https://calendar.app.google/Lv8zhmf5eG3W6B3PA'
export const bookingHref = (path: string) => `/ir/demostracion?p=${path.split('/').pop()}`
const FLOW_LINE = 'En 24 horas se personaliza un flujo de su empresa. La puesta en marcha completa se planifica con usted.'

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
  /** Debajo del titular: «Así quedó el despacho de una distribuidora». */
  proof: string
  demo: (onContact: () => void) => ReactNode
  /** 3–4 hechos de una línea: qué resuelve en el sector. */
  facts: string[]
  /** Máximo 3, de una o dos líneas. */
  faqs: { question: string; answer: string }[]
}

const FAQ_24H = { question: '¿Qué se hace en 24 horas?', answer: 'Se personaliza un flujo: sus pasos, campos y aprobaciones. La puesta en marcha completa se planifica con usted.' }

export const erpSectors: ErpSector[] = [
  {
    path: '/erp/distribuidoras',
    label: 'Distribuidoras',
    seoTitle: 'Sistema ERP para distribuidoras en RD: despacho y cobros | AUTONOMYX',
    socialTitle: 'Así quedó el despacho de una distribuidora · ERP de AUTONOMYX',
    description: 'ERP para distribuidoras que se amolda a cómo trabaja su empresa: despacho con código de barras, pedidos por ruta, crédito, cobros, lotes y facturación. Pruebe la demo.',
    updated: '2026-12-23',
    image: '/media/industry-logistics.webp',
    proof: 'Así quedó el despacho de una distribuidora.',
    demo: (onContact) => <DespachoDemo onContact={onContact} />,
    facts: [
      'Cada caja se escanea: lo que no va en el pedido se rechaza.',
      'Sale primero el lote que vence antes; el vencido no sale.',
      'El bulto de otra ruta no sube al camión equivocado.',
      'La factura sale de lo que se cargó, sin volver a digitarla.',
    ],
    faqs: [
      FAQ_24H,
      { question: '¿Funciona sin señal en el almacén?', answer: 'Sí. Se prepara y se carga sin conexión; lo escaneado sube cuando vuelve la señal.' },
      { question: '¿Usa lectores de código de barras?', answer: 'Sí, lectores Android o la cámara del teléfono.' },
    ],
  },
  {
    path: '/erp/constructoras',
    label: 'Constructoras',
    seoTitle: 'Sistema ERP para constructoras e inmobiliarias en RD | AUTONOMYX',
    socialTitle: 'Así quedaron las ventas y la obra de una constructora · ERP de AUTONOMYX',
    description: 'ERP para constructoras: reservas de unidades, planes de pago por hitos de obra, comisiones de corredores y costo por partida contra presupuesto. Pruebe la demo.',
    updated: '2026-12-21',
    image: '/media/construccion-hero.webp',
    proof: 'Así quedaron las ventas y el costo de obra de una constructora.',
    demo: (onContact) => <ConstructoraDemo onContact={onContact} />,
    facts: [
      'Una unidad reservada no se vuelve a vender.',
      'Cada cuota se cobra cuando la obra llega a su hito.',
      'La comisión del corredor se libera según lo cobrado.',
      'La factura que pasa el presupuesto de su partida espera aprobación.',
    ],
    faqs: [
      FAQ_24H,
      { question: '¿Se ata el plan de pagos a la obra?', answer: 'Sí. Cada cuota se define por hito y pasa a cobro cuando la obra lo alcanza.' },
      { question: '¿Y si pagamos comisiones con otra regla?', answer: 'Se amolda a la regla de su empresa.' },
    ],
  },
  {
    path: '/erp/ferreterias',
    label: 'Ferreterías',
    seoTitle: 'Sistema ERP para ferreterías en RD: inventario y crédito | AUTONOMYX',
    socialTitle: 'Así quedó la venta de una ferretería · ERP de AUTONOMYX',
    description: 'ERP para ferreterías: miles de artículos, cotización que pasa a pedido, crédito por cliente, entregas y existencias por sucursal. Pruebe la demo.',
    updated: '2026-12-21',
    image: '/media/ferreterias-demo.webp',
    proof: 'Así quedó la venta de una ferretería con tres sucursales.',
    demo: (onContact) => <FerreteriaDemo onContact={onContact} />,
    facts: [
      'Busca entre miles de artículos por nombre o código.',
      'Lo que falta en una sucursal sale de otra.',
      'El pedido que pasa el crédito del cliente espera autorización.',
      'Cada entrega sale con su camión y su fecha.',
    ],
    faqs: [
      FAQ_24H,
      { question: '¿Ve la existencia de todas las sucursales?', answer: 'Sí, al cotizar, y lo que falta se transfiere de otra.' },
      { question: '¿Controla el crédito por cliente?', answer: 'Sí. El pedido que pasa el límite queda retenido hasta que alguien lo libere.' },
    ],
  },
  {
    path: '/erp/laboratorios',
    label: 'Laboratorios',
    seoTitle: 'Sistema ERP para laboratorios en RD: lotes y vencimientos | AUTONOMYX',
    socialTitle: 'Así quedó el control de lotes de un laboratorio · ERP de AUTONOMYX',
    description: 'ERP para laboratorios y distribución farmacéutica: lotes, vencimientos, cuarentena y liberación, bloqueo del lote vencido y trazabilidad. Pruebe la demo.',
    updated: '2026-12-23',
    image: '/media/laboratorios-demo.webp',
    proof: 'Así quedó el control de lotes de un laboratorio que distribuye a farmacias.',
    demo: (onContact) => <LaboratorioDemo onContact={onContact} />,
    facts: [
      'Cada caja entra con su lote y su vencimiento.',
      'Nada se vende hasta que Calidad libera el lote.',
      'El lote vencido no sale; sale primero el que vence antes.',
      'De cada lote se sabe a qué farmacia llegó.',
    ],
    faqs: [
      FAQ_24H,
      { question: '¿Sirve para un retiro de mercado?', answer: 'Sí. Se bloquea el lote y sale la lista de clientes con sus facturas.' },
      { question: '¿La factura lleva el lote?', answer: 'Sí. Sale del pedido, con el lote de cada producto.' },
    ],
  },
  {
    path: '/erp/clinicas',
    label: 'Clínicas',
    seoTitle: 'Sistema ERP para clínicas en RD: citas, ARS y facturación | AUTONOMYX',
    socialTitle: 'Así quedó la atención de una clínica · ERP de AUTONOMYX',
    description: 'ERP para clínicas y centros médicos: agenda sin choques, admisión con ARS y autorización, cobro dividido entre ARS y paciente, e insumos. Pruebe la demo.',
    updated: '2026-12-23',
    image: '/media/clinicas-demo.webp',
    proof: 'Así quedó la atención de una clínica: de la cita a los insumos.',
    demo: (onContact) => <ClinicaDemo onContact={onContact} />,
    facts: [
      'La agenda no da dos citas en el mismo horario.',
      'La admisión registra la ARS y su autorización.',
      'Cada factura separa lo que paga la ARS y lo que paga el paciente.',
      'Cada procedimiento descuenta sus insumos del inventario.',
    ],
    faqs: [
      FAQ_24H,
      { question: '¿Lleva las reclamaciones a las ARS?', answer: 'Sí. Lo que cubre la ARS queda en reclamación con su autorización hasta que se cobra.' },
      { question: '¿Hay que volver a digitar la factura?', answer: 'No. La del paciente y la de la ARS salen de la misma admisión.' },
    ],
  },
  {
    path: '/ventas-en-ruta',
    label: 'Ventas en ruta',
    headline: 'Un sistema de ventas en ruta hecho a como vende su empresa, en 24 horas.',
    seoTitle: 'Sistema de ventas en ruta en RD: pedidos, crédito y cobros | AUTONOMYX',
    socialTitle: 'Así quedó la ruta de un vendedor · ERP de AUTONOMYX',
    description: 'Sistema de ventas en ruta para distribuidoras: ruta del día, pedidos con los precios de cada cliente, límite de crédito, cobros con recibo y trabajo sin señal. Pruebe la demo.',
    updated: '2026-12-23',
    image: '/media/ventas-en-ruta-demo.webp',
    proof: 'Así quedó la ruta de un vendedor de una distribuidora.',
    demo: (onContact) => <VentasRutaDemo onContact={onContact} />,
    facts: [
      'El vendedor ve su ruta del día y marca cada visita.',
      'Toma el pedido con los precios de ese cliente.',
      'El pedido que pasa el crédito espera un cobro o una autorización.',
      'Sin señal también vende y cobra; todo sube al volver.',
    ],
    faqs: [
      FAQ_24H,
      { question: '¿Sirve para preventa y autoventa?', answer: 'Se amolda a cómo vende su empresa: pedido para despachar después o venta desde el camión.' },
      { question: '¿Hay que volver a digitar la factura?', answer: 'No. Sale del pedido aprobado.' },
    ],
  },
  {
    path: '/sistema-de-inventario',
    label: 'Inventario',
    headline: 'Un sistema de inventario hecho a como trabaja su almacén, en 24 horas.',
    seoTitle: 'Sistema de inventario con código de barras en RD | AUTONOMYX',
    socialTitle: 'Así quedó el conteo de un almacén · ERP de AUTONOMYX',
    description: 'Sistema de inventario con código de barras: conteo escaneando, diferencias con su motivo, existencias bajo mínimo y orden de compra. Pruebe la demo.',
    updated: '2026-12-21',
    image: '/media/inventario-demo.webp',
    proof: 'Así quedó el conteo de un almacén: del código a la orden de compra.',
    demo: (onContact) => <InventarioDemo onContact={onContact} />,
    facts: [
      'Se cuenta escaneando; la caja de otro tramo no entra.',
      'Cada diferencia lleva su motivo y su aprobación.',
      'Lo que baja del mínimo se ve al momento.',
      'La orden de compra se prepara sola; una persona la confirma.',
    ],
    faqs: [
      FAQ_24H,
      { question: '¿Qué lector necesito?', answer: 'Un lector Android o la cámara del teléfono.' },
      { question: '¿Maneja lotes y vencimientos?', answer: 'Sí. Cada lote lleva su vencimiento y sale primero el que vence antes.' },
    ],
  },
  {
    path: '/cuentas-por-cobrar',
    label: 'Cuentas por cobrar',
    headline: 'Un sistema de cuentas por cobrar hecho a como cobra su empresa, en 24 horas.',
    seoTitle: 'Sistema de cuentas por cobrar y control de cobros en RD | AUTONOMYX',
    socialTitle: 'Así quedó la cartera de una suplidora · ERP de AUTONOMYX',
    description: 'Sistema de cuentas por cobrar: saldos por cliente y días vencidos, cobros y abonos por factura y recordatorios de pago por correo. Pruebe la demo.',
    updated: '2026-12-23',
    image: '/media/cobros-demo.webp',
    proof: 'Así quedó la cartera de una suplidora: del saldo vencido al recordatorio.',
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
  const book = () => { window.open(bookingHref(sector.path), '_blank', 'noopener') }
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
