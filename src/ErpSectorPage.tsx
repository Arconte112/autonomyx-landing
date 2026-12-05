import type { ReactNode } from 'react'
import './auto-ops.css'
import './distribuidoras.css'
import './erp-sector.css'
import { DespachoDemo } from './DespachoDemo'
import { ConstructoraDemo } from './demos/ConstructoraDemo'
import { FerreteriaDemo } from './demos/FerreteriaDemo'
import { LaboratorioDemo } from './demos/LaboratorioDemo'

/*
 * Molde de las páginas de campaña por sector (/erp/<sector>).
 * El producto es el ERP de AUTONOMYX; la demo del sector es la prueba.
 * Reglas: «24 horas» = personalizar un flujo (nunca una implantación completa), sin precios,
 * datos de las demos siempre ficticios y rotulados.
 */

export const ERP_HEADLINE = 'Un ERP hecho a como trabaja su empresa, en 24 horas.'
export const ERP_CTA = 'Agendar una demostración de 20 minutos'
export const ERP_CONTACT = {
  kicker: 'Demostración de 20 minutos',
  title: 'Agende su demostración.',
  intro: 'Díganos su empresa y qué flujo quiere ver. Le escribimos para fijar el día y la hora de los 20 minutos.',
  message: '¿Qué flujo de su empresa quiere ver en la demostración? *',
}

type Card = [string, string]

export type ErpSector = {
  path: string
  label: string
  seoTitle: string
  socialTitle: string
  description: string
  updated: string
  image: string
  /** Debajo del titular: «Así quedó el despacho de una distribuidora». */
  proof: string
  lead: string
  demo: { eyebrow: string; title: string; intro: string; note: string; render: (onContact: () => void) => ReactNode }
  checks: { eyebrow: string; title: string; items: Card[] }
  split?: { eyebrow: string; title: string; body: string; rows: Card[] }
  modules: { title: string; intro: string; items: Card[] }
  faqs: { question: string; answer: string }[]
  related: { href: string; label: string; copy: string }[]
}

const FLOW_STEPS: Card[] = [
  ['Nos muestra el flujo', 'En la demostración de 20 minutos nos cuenta cómo lo hace hoy su equipo: quién toma el pedido, quién aprueba, qué se revisa.'],
  ['Lo amoldamos', 'Configuramos ese flujo en el ERP con sus pasos, sus campos, sus permisos y sus reglas, no con las de un sistema genérico.'],
  ['Lo prueba en 24 horas', 'Al día siguiente su equipo prueba el flujo personalizado. Lo que haga falta ajustar se ajusta sobre lo que ya funciona.'],
]

const COMMON_FAQS = [
  { question: '¿Qué se personaliza en 24 horas?', answer: 'Un flujo de trabajo: los pasos de un proceso, sus campos, sus aprobaciones, una pantalla o un reporte. La puesta en marcha completa del ERP, con la migración de sus datos y la capacitación, se planifica con usted según el tamaño de su operación.' },
  { question: '¿Tengo que cambiar mi forma de trabajar?', answer: 'No. El ERP se amolda a cómo trabaja su empresa: sus nombres, sus pasos y sus reglas. Cuando algo no existe, se construye y el sistema lo usa igual que lo demás.' },
  { question: '¿Incluye facturación electrónica?', answer: 'Sí. Las facturas salen con su e-CF desde el mismo sistema donde se vende y se cobra, y se ve el estado de cada comprobante ante la DGII.' },
]

export const erpSectors: ErpSector[] = [
  {
    path: '/erp/distribuidoras',
    label: 'Distribuidoras',
    seoTitle: 'ERP para distribuidoras en RD: despacho, rutas y cobros | AUTONOMYX',
    socialTitle: 'Así quedó el despacho de una distribuidora · ERP de AUTONOMYX',
    description: 'ERP para distribuidoras que se amolda a cómo trabaja su empresa: despacho con código de barras, pedidos por ruta, crédito, cobros, lotes y e-CF. Pruebe la demo.',
    updated: '2026-12-05',
    image: '/media/industry-logistics.webp',
    proof: 'Así quedó el despacho de una distribuidora.',
    lead: 'El ERP de AUTONOMYX se amolda a cómo trabaja cada empresa y personaliza cualquier flujo en 24 horas. Esta es la prueba: el almacén prepara y carga cada pedido escaneando con el teléfono, y lo que no va en el pedido se rechaza en el momento.',
    demo: {
      eyebrow: 'Pruébelo aquí · sin registrarse',
      title: 'Prepare y cargue una ruta como lo haría su almacén.',
      intro: 'Es la app real del despacho, con una distribuidora, clientes y productos ficticios. La hoja de códigos hace de lector: toque un código para escanearlo.',
      note: 'Demostración: Distribuidora Ámbar, sus clientes y sus productos son ficticios. Lo que haga aquí no sale de su navegador.',
      render: (onContact) => <DespachoDemo onContact={onContact} />,
    },
    checks: {
      eyebrow: 'Qué controla el teléfono',
      title: 'Cada escaneo se valida contra el pedido.',
      items: [
        ['Producto que no va', 'Si el producto no está en el pedido de ese cliente, se rechaza y el teléfono dice en qué pedido va.'],
        ['Lote vencido', 'Saca el lote que vence primero y no deja salir uno vencido.'],
        ['Cantidad de más', 'No acepta más de lo pedido. La caja suma la caja completa; la unidad suma uno.'],
        ['Bulto de otro camión', 'Al cargar, avisa si el bulto va en otra ruta o si todavía no le toca subir.'],
      ],
    },
    split: {
      eyebrow: 'Sin señal',
      title: 'El despacho sigue aunque el almacén no tenga señal.',
      body: 'Por la mañana, con Wi-Fi, el teléfono baja el trabajo del día: pedidos, códigos, lotes y bultos. Después prepara, rechaza y carga sin conexión. Lo escaneado queda guardado en el teléfono y sube solo cuando vuelve la señal, con la hora en que se hizo.',
      rows: [
        ['Bajar el trabajo del día', 'Con señal'],
        ['Preparar, rechazar y cargar', 'Sin señal'],
        ['Cerrar el despacho', 'Con señal'],
      ],
    },
    modules: {
      title: 'El despacho es una parte. El ERP es toda la distribuidora.',
      intro: 'Los pedidos aprobados se agrupan por ruta y camión, la factura sale con lo que subió al camión y los cobros quedan por cliente. Cada módulo se amolda a cómo trabaja su empresa.',
      items: [
        ['Pedidos por ruta', 'Rutas con zona, vendedor, camión y días de reparto, y listas de precios por cliente.'],
        ['Crédito', 'El pedido de un cliente con el crédito agotado o facturas vencidas queda retenido hasta que alguien lo libere.'],
        ['Inventario y lotes', 'Lotes con vencimiento, salida del que vence primero, mínimos y reposición a proveedores.'],
        ['Cierre de ruta', 'Faltantes con su motivo, rechazos con su hora y quién preparó y quién cargó cada cliente.'],
        ['Facturación e-CF', 'La factura espera al cierre del despacho y sale con su e-CF con lo que se cargó.'],
        ['Cobros', 'Pagos, abonos y lo vencido, por cliente y por vencimiento.'],
      ],
    },
    faqs: [
      COMMON_FAQS[0],
      { question: '¿Funciona con lectores de código de barras?', answer: 'Sí. El despacho funciona con lectores de código Android o con la cámara del teléfono.' },
      { question: '¿Qué pasa si el almacén no tiene señal?', answer: 'El teléfono baja el trabajo del día con señal y después prepara, rechaza y carga sin conexión. Lo escaneado sube solo cuando vuelve la señal. Para cerrar el despacho sí hace falta señal.' },
      { question: '¿Cómo evita que salga un lote vencido?', answer: 'Al preparar, el sistema propone el lote que vence primero y rechaza el escaneo de un lote vencido.' },
      COMMON_FAQS[1],
      COMMON_FAQS[2],
    ],
    related: [
      { href: '/facturacion-electronica', label: 'Facturación electrónica e-CF', copy: 'La factura nace del pedido y el estado de cada comprobante ante la DGII queda a la vista.' },
      { href: '/erp/constructoras', label: 'ERP para constructoras', copy: 'Reservas de unidades, planes de pago por hitos, comisiones y costo de obra.' },
      { href: '/erp/laboratorios', label: 'ERP para laboratorios', copy: 'Lotes, vencimientos, liberación por Calidad y trazabilidad hasta la farmacia.' },
    ],
  },
  {
    path: '/erp/constructoras',
    label: 'Constructoras',
    seoTitle: 'ERP para constructoras e inmobiliarias en RD | AUTONOMYX',
    socialTitle: 'Así quedaron las ventas y la obra de una constructora · ERP de AUTONOMYX',
    description: 'ERP para constructoras: reservas de unidades, planes de pago por hitos de obra, comisiones de corredores y costo por partida contra presupuesto. Pruebe la demo.',
    updated: '2026-12-05',
    image: '/media/construccion-hero.webp',
    proof: 'Así quedaron las ventas y el costo de obra de una constructora.',
    lead: 'El ERP de AUTONOMYX se amolda a cómo trabaja cada empresa y personaliza cualquier flujo en 24 horas. Esta es la prueba: cada unidad se reserva con su plan de pagos atado a los hitos de la obra, el corredor cobra según lo que paga el cliente y cada factura se mide contra su partida.',
    demo: {
      eyebrow: 'Pruébelo aquí · sin registrarse',
      title: 'Reserve, cobre y controle la obra como lo haría su equipo.',
      intro: 'Es el ERP con una constructora, un proyecto, clientes y corredores ficticios. Siga los pasos del recorrido.',
      note: 'Demostración: Constructora Ceiba, Residencial Vista Ceiba, sus clientes, corredores y proveedores son ficticios. Lo que haga aquí no sale de su navegador.',
      render: (onContact) => <ConstructoraDemo onContact={onContact} />,
    },
    checks: {
      eyebrow: 'Qué controla el ERP',
      title: 'Cada venta y cada gasto, con su regla.',
      items: [
        ['Una unidad, un cliente', 'Una unidad reservada no se puede volver a reservar ni vender hasta que alguien libere la reserva.'],
        ['Cuotas atadas al hito', 'Cada cuota del plan de pagos se cobra cuando la obra alcanza su hito, no antes.'],
        ['Comisión según lo cobrado', 'La comisión de cada corredor se libera en proporción a lo que el cliente ya pagó.'],
        ['Gasto contra partida', 'La factura que pasa del presupuesto de su partida se detiene hasta que la dirección la apruebe o la devuelva.'],
      ],
    },
    split: {
      eyebrow: 'Del hito al cobro',
      title: 'Cuando la obra alcanza un hito, cobranza lo sabe.',
      body: 'La dirección de obra marca el hito alcanzado y las cuotas de ese hito pasan a cobro para cada cliente del proyecto. Contabilidad ve lo cobrado, lo pendiente y la comisión que se libera, sin hojas de cálculo aparte.',
      rows: [
        ['Hito alcanzado', 'Dirección de obra'],
        ['Cuotas en cobro', 'Cobranza'],
        ['Comisión liberada', 'Contabilidad'],
      ],
    },
    modules: {
      title: 'Las ventas y la obra son una parte. El ERP es toda la constructora.',
      intro: 'Cada proyecto con sus unidades, sus clientes, sus cobros y su presupuesto en el mismo sistema. Cada módulo se amolda a cómo trabaja su empresa.',
      items: [
        ['Inventario de unidades', 'Torres, pisos y unidades con su tipo, su precio y su estado: disponible, reservada o vendida.'],
        ['Planes de pago', 'Separación, cuotas por hito de obra y saldo contra entrega, con lo cobrado y lo vencido por cliente.'],
        ['Corredores y comisiones', 'Porcentaje por corredor o inmobiliaria y pagos aprobados según lo cobrado.'],
        ['Presupuesto y costo', 'Presupuesto por partida contra lo comprometido y lo ejecutado, con alertas de desviación.'],
        ['Bitácora de obra', 'Avance, fotos y observaciones de cada frente reportados desde el iPad, contra el cronograma.'],
        ['Facturación e-CF', 'Recibos y facturas con su e-CF desde el mismo sistema donde se cobra.'],
      ],
    },
    faqs: [
      COMMON_FAQS[0],
      { question: '¿Se puede atar el plan de pagos a los hitos de la obra?', answer: 'Sí. Cada cuota se define por hito (estructura, cerramiento, terminaciones, entrega o los que use su empresa) y pasa a cobro cuando la obra alcanza ese hito.' },
      { question: '¿Cómo se calcula la comisión del corredor?', answer: 'Con el porcentaje de cada corredor o inmobiliaria. En la demo se libera en proporción a lo cobrado al cliente; si su empresa paga con otra regla, se amolda a esa.' },
      { question: '¿Controla el costo de obra por partida?', answer: 'Sí. Cada factura de proveedor se registra contra su partida y el sistema compara lo ejecutado con el presupuesto. Lo que se pasa queda detenido hasta que alguien lo apruebe.' },
      COMMON_FAQS[1],
      COMMON_FAQS[2],
    ],
    related: [
      { href: '/industrias/construccion', label: 'Inteligencia artificial para la construcción', copy: 'Bitácora de obra: avance desde el iPad, cronograma, desviaciones y recomendaciones semanales.' },
      { href: '/erp/distribuidoras', label: 'ERP para distribuidoras', copy: 'Así quedó el despacho de una distribuidora: escaneo, rutas, crédito y cobros.' },
      { href: '/facturacion-electronica', label: 'Facturación electrónica e-CF', copy: 'La factura nace del pedido y el estado de cada comprobante ante la DGII queda a la vista.' },
    ],
  },
  {
    path: '/erp/ferreterias',
    label: 'Ferreterías',
    seoTitle: 'ERP para ferreterías en RD: inventario, cotizaciones y crédito | AUTONOMYX',
    socialTitle: 'Así quedó la venta de una ferretería · ERP de AUTONOMYX',
    description: 'ERP para ferreterías: miles de artículos, cotización que pasa a pedido, crédito por cliente, entregas y existencias por sucursal. Pruebe la demo.',
    updated: '2026-12-05',
    image: '/media/ferreterias-demo.webp',
    proof: 'Así quedó la venta de una ferretería con tres sucursales.',
    lead: 'El ERP de AUTONOMYX se amolda a cómo trabaja cada empresa y personaliza cualquier flujo en 24 horas. Esta es la prueba: el vendedor cotiza entre miles de artículos, ve la existencia de cada sucursal, pasa la cotización a pedido con el crédito controlado y deja la entrega programada.',
    demo: {
      eyebrow: 'Pruébelo aquí · sin registrarse',
      title: 'Cotice, venda a crédito y entregue como lo haría su mostrador.',
      intro: 'Es el ERP con una ferretería, sus sucursales, sus artículos y sus clientes ficticios. Siga los pasos del recorrido.',
      note: 'Demostración: Ferretería Caoba, sus sucursales, artículos, precios y clientes son ficticios. Lo que haga aquí no sale de su navegador.',
      render: (onContact) => <FerreteriaDemo onContact={onContact} />,
    },
    checks: {
      eyebrow: 'Qué controla el ERP',
      title: 'Cada venta, con la existencia y el crédito a la vista.',
      items: [
        ['Artículo exacto', 'Búsqueda por nombre o código entre miles de artículos, con su unidad de venta y su precio.'],
        ['Existencia real', 'Lo que no alcanza en una sucursal se ve antes de vender y se toma de otra con su transferencia.'],
        ['Crédito por cliente', 'El pedido que pasa del límite del cliente queda retenido hasta que alguien lo libere o se registre un abono.'],
        ['Entrega con dueño', 'Cada entrega sale con su camión, su fecha y la sucursal que despacha cada artículo.'],
      ],
    },
    split: {
      eyebrow: 'De la cotización a la entrega',
      title: 'La cotización no se vuelve a escribir.',
      body: 'La misma cotización pasa a pedido, a factura con su e-CF y a entrega. El mostrador, el almacén de cada sucursal y cobros trabajan sobre el mismo documento.',
      rows: [
        ['Cotización', 'Mostrador'],
        ['Pedido y crédito', 'Gerencia'],
        ['Entrega', 'Almacén de la sucursal'],
      ],
    },
    modules: {
      title: 'La venta es una parte. El ERP es toda la ferretería.',
      intro: 'Artículos, sucursales, clientes, compras y cobros en el mismo sistema. Cada módulo se amolda a cómo trabaja su empresa.',
      items: [
        ['Catálogo grande', 'Miles de artículos con códigos, unidades de venta, listas de precios y artículos equivalentes.'],
        ['Existencias por sucursal', 'Lo que hay en cada sucursal, transferencias entre ellas y mínimos para reponer.'],
        ['Cotizaciones y pedidos', 'La cotización pasa a pedido sin volver a escribirla y queda el historial por cliente.'],
        ['Crédito y cobros', 'Límite por cliente, retención del pedido, abonos y lo vencido por cliente.'],
        ['Compras', 'Órdenes a proveedores desde lo que está bajo mínimo en cada sucursal.'],
        ['Facturación e-CF', 'La factura sale con su e-CF desde el pedido y se ve su estado ante la DGII.'],
      ],
    },
    faqs: [
      COMMON_FAQS[0],
      { question: '¿Aguanta miles de artículos?', answer: 'Sí. La búsqueda trabaja por nombre o por código, con la unidad de venta, el precio y la existencia de cada sucursal en el mismo resultado.' },
      { question: '¿Ve la existencia de todas las sucursales?', answer: 'Sí. Al cotizar se ve lo que hay en cada sucursal y lo que falta en una se puede tomar de otra con su transferencia.' },
      { question: '¿Controla el crédito de cada cliente?', answer: 'Sí. Cada cliente tiene su límite y el pedido que lo pasa queda retenido hasta que alguien con permiso lo libere o se registre un abono.' },
      COMMON_FAQS[1],
      COMMON_FAQS[2],
    ],
    related: [
      { href: '/erp/distribuidoras', label: 'ERP para distribuidoras', copy: 'Así quedó el despacho de una distribuidora: escaneo, rutas, crédito y cobros.' },
      { href: '/erp/constructoras', label: 'ERP para constructoras', copy: 'Reservas de unidades, planes de pago por hitos, comisiones y costo de obra.' },
      { href: '/facturacion-electronica', label: 'Facturación electrónica e-CF', copy: 'La factura nace del pedido y el estado de cada comprobante ante la DGII queda a la vista.' },
    ],
  },
  {
    path: '/erp/laboratorios',
    label: 'Laboratorios',
    seoTitle: 'ERP para laboratorios farmacéuticos en RD: lotes y vencimientos | AUTONOMYX',
    socialTitle: 'Así quedó el control de lotes de un laboratorio · ERP de AUTONOMYX',
    description: 'ERP para laboratorios y distribución farmacéutica: lotes, vencimientos, cuarentena y liberación, bloqueo del lote vencido y trazabilidad. Pruebe la demo.',
    updated: '2026-12-05',
    image: '/media/laboratorios-demo.webp',
    proof: 'Así quedó el control de lotes de un laboratorio que distribuye a farmacias.',
    lead: 'El ERP de AUTONOMYX se amolda a cómo trabaja cada empresa y personaliza cualquier flujo en 24 horas. Esta es la prueba: cada caja entra con su lote y su vencimiento, no se vende hasta que Calidad la libera, el lote vencido no puede salir y se sabe a qué farmacia llegó cada lote.',
    demo: {
      eyebrow: 'Pruébelo aquí · sin registrarse',
      title: 'Reciba, libere, despache y rastree un lote como lo haría su almacén.',
      intro: 'Es el ERP con un laboratorio, sus productos, sus lotes y sus clientes ficticios. Siga los pasos del recorrido.',
      note: 'Demostración: Laboratorio Almendro, sus productos, lotes, proveedores y clientes son ficticios. Lo que haga aquí no sale de su navegador.',
      render: (onContact) => <LaboratorioDemo onContact={onContact} />,
    },
    checks: {
      eyebrow: 'Qué controla el ERP',
      title: 'Ninguna caja sale sin su lote, ni vencida, ni sin liberar.',
      items: [
        ['Lote y vencimiento', 'Cada recepción registra el lote y el vencimiento del empaque, y la política de vencimiento mínimo de compras.'],
        ['Cuarentena y liberación', 'Lo recibido no se vende hasta que Calidad revisa el certificado de análisis y libera el lote.'],
        ['Vence primero, sale primero', 'El despacho propone el lote que vence antes y bloquea el vencido, aunque esté en el estante.'],
        ['Trazabilidad', 'De cada lote se sabe de quién llegó, quién lo liberó, a qué cliente salió y cuánto queda.'],
      ],
    },
    split: {
      eyebrow: 'De la compra a la farmacia',
      title: 'El lote viaja con el documento.',
      body: 'La recepción, la liberación, el pedido, la factura con su e-CF y el conduce llevan el lote y el vencimiento de cada caja. Si hay que retirar un lote, la lista de clientes ya está hecha.',
      rows: [
        ['Recepción', 'Almacén'],
        ['Liberación', 'Calidad'],
        ['Despacho y factura', 'Ventas y almacén'],
      ],
    },
    modules: {
      title: 'El lote es una parte. El ERP es todo el laboratorio.',
      intro: 'Compras, almacén, calidad, ventas y cobros en el mismo sistema. Cada módulo se amolda a cómo trabaja su empresa.',
      items: [
        ['Inventario por lote', 'Existencia por producto, lote, vencimiento y almacén, con alertas de lo que vence pronto.'],
        ['Calidad', 'Cuarentena, revisión del certificado de análisis, liberación o rechazo con quién y cuándo.'],
        ['Despacho', 'Pedidos a farmacias y clínicas con el lote propuesto por vencimiento y el bloqueo del vencido.'],
        ['Retiros de lote', 'Bloqueo del lote en el almacén y lista de clientes con sus facturas y cantidades.'],
        ['Compras', 'Órdenes a proveedores con el vencimiento mínimo aceptado y la recepción contra la orden.'],
        ['Facturación e-CF', 'La factura sale con su e-CF desde el pedido, con el lote de cada producto.'],
      ],
    },
    faqs: [
      COMMON_FAQS[0],
      { question: '¿Controla lotes y vencimientos?', answer: 'Sí. Cada recepción registra el lote y el vencimiento, la existencia se ve por lote y el despacho propone primero el que vence antes.' },
      { question: '¿Qué pasa con un lote vencido?', answer: 'Queda bloqueado: no se puede tomar para un pedido aunque haya existencia, y se separa para su destrucción con su registro.' },
      { question: '¿Sirve para un retiro de mercado?', answer: 'Sí. Al buscar un lote se ve de quién llegó, quién lo liberó y a qué clientes salió, con sus facturas y cantidades, y se puede bloquear lo que queda en el almacén.' },
      COMMON_FAQS[1],
      COMMON_FAQS[2],
    ],
    related: [
      { href: '/erp/distribuidoras', label: 'ERP para distribuidoras', copy: 'Así quedó el despacho de una distribuidora: escaneo, rutas, crédito y cobros.' },
      { href: '/erp/ferreterias', label: 'ERP para ferreterías', copy: 'Miles de artículos, existencias por sucursal, crédito por cliente y entregas.' },
      { href: '/facturacion-electronica', label: 'Facturación electrónica e-CF', copy: 'La factura nace del pedido y el estado de cada comprobante ante la DGII queda a la vista.' },
    ],
  },
]

export const findErpSector = (path: string) => erpSectors.find((sector) => sector.path === path.replace(/\/+$/, ''))

function Arrow({ diagonal = false }: { diagonal?: boolean }) {
  return <span className="arrow" aria-hidden="true">{diagonal ? '↗' : '→'}</span>
}

export function ErpSectorPage({ sector, onContact, whatsappHref }: { sector: ErpSector; onContact: () => void; whatsappHref: string }) {
  return (
    <div className="aops dd erp">
      <section className="aops-stage" id="inicio">
        <div className="aops-w aops-hero dd-hero">
          <nav className="erp-crumbs aops-mono" aria-label="Ruta">
            <a href="/">AUTONOMYX</a><i aria-hidden="true">/</i><span>ERP</span><i aria-hidden="true">/</i><b aria-current="page">{sector.label}</b>
          </nav>
          <h1 className="aops-h-hero">{ERP_HEADLINE}</h1>
          <p className="erp-proof">{sector.proof}</p>
          <p className="aops-lead">{sector.lead}</p>
          <div className="dd-hero-actions">
            <a className="dd-btn dd-btn-light" href="#demo">Ver la demo <span aria-hidden="true">↓</span></a>
            <button className="dd-btn dd-btn-ghost" type="button" onClick={onContact}>{ERP_CTA} <span aria-hidden="true">→</span></button>
          </div>
        </div>
      </section>

      <section id="demo" className="aops-sec aops-panel dd-demo-sec">
        <div className="aops-w">
          <p className="aops-eb">{sector.demo.eyebrow}</p>
          <h2 className="aops-h-block" style={{ maxWidth: 980 }}>{sector.demo.title}</h2>
          <p className="aops-lead aops-mt28">{sector.demo.intro}</p>
        </div>
        <div className="aops-w dd-demo-wrap">
          {sector.demo.render(onContact)}
          <p className="aops-note dd-demo-note">{sector.demo.note}</p>
        </div>
      </section>

      <section className="aops-sec">
        <div className="aops-w">
          <p className="aops-eb">{sector.checks.eyebrow}</p>
          <h2 className="aops-h-block" style={{ maxWidth: 980 }}>{sector.checks.title}</h2>
        </div>
        <div className="aops-w aops-below">
          <div className="dd-checks">
            {sector.checks.items.map(([title, copy], i) => (
              <div className="dd-check" key={title}>
                <p className="aops-mono aops-soft">{String(i + 1).padStart(2, '0')}</p>
                <h3 className="aops-h-card">{title}</h3>
                <p className="aops-soft">{copy}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {sector.split && (
        <section className="aops-stage aops-sec">
          <div className="aops-w aops-split aops-top">
            <div>
              <p className="aops-eb">{sector.split.eyebrow}</p>
              <h2 className="aops-h-block">{sector.split.title}</h2>
              <p className="aops-lead" style={{ marginTop: 26 }}>{sector.split.body}</p>
            </div>
            <ul className="dd-rows">
              {sector.split.rows.map(([what, when]) => (
                <li key={what}><span>{what}</span><span className="aops-mono">{when}</span></li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section className="aops-sec">
        <div className="aops-w">
          <p className="aops-eb">El ERP de AUTONOMYX</p>
          <h2 className="aops-h-block" style={{ maxWidth: 980 }}>{sector.modules.title}</h2>
          <p className="aops-lead aops-mt28">{sector.modules.intro}</p>
        </div>
        <div className="aops-w aops-below aops-grid3">
          {sector.modules.items.map(([title, copy]) => (
            <div className="dd-close" key={title}>
              <h3 className="aops-h-card">{title}</h3>
              <p className="aops-soft">{copy}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="aops-sec aops-panel">
        <div className="aops-w">
          <p className="aops-eb">En 24 horas</p>
          <h2 className="aops-h-block" style={{ maxWidth: 980 }}>Cualquier flujo, amoldado a su empresa en 24 horas.</h2>
        </div>
        <div className="aops-w aops-below aops-grid3">
          {FLOW_STEPS.map(([title, copy], i) => (
            <div className="dd-close" key={title}>
              <p className="aops-mono aops-soft">{String(i + 1).padStart(2, '0')}</p>
              <h3 className="aops-h-card">{title}</h3>
              <p className="aops-soft">{copy}</p>
            </div>
          ))}
        </div>
        <div className="aops-w"><p className="aops-note erp-fine">Las 24 horas corresponden a personalizar un flujo. La puesta en marcha completa del ERP se planifica con usted.</p></div>
      </section>

      <section className="aops-sec erp-faq" aria-labelledby="erp-faq-title">
        <div className="aops-w faq">
          <div className="faq-heading">
            <p className="eyebrow">Preguntas frecuentes</p>
            <h2 id="erp-faq-title">Lo que necesita saber.</h2>
          </div>
          <div className="faq-list">
            {sector.faqs.map((faq) => (
              <details key={faq.question}>
                <summary>{faq.question}<span>+</span></summary>
                <p>{faq.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="aops-sec erp-related" aria-labelledby="erp-related-title">
        <div className="aops-w related">
          <p className="eyebrow" id="erp-related-title">Siga explorando</p>
          <div className="related-list">
            {sector.related.map((link) => (
              <a href={link.href} key={link.href}>
                <span><b>{link.label}</b><small>{link.copy}</small></span>
                <Arrow />
              </a>
            ))}
          </div>
        </div>
      </section>

      <section id="contacto" className="aops-sec aops-panel">
        <div className="aops-w">
          <p className="aops-eb">AUTONOMYX · Transformamos industrias</p>
          <h2 className="aops-h-sec" style={{ maxWidth: 900 }}>Véalo con un flujo suyo.</h2>
          <p className="aops-lead aops-mt28">En 20 minutos le mostramos el ERP funcionando y vemos qué flujo de su empresa amoldamos primero.</p>
        </div>
        <div className="aops-w aops-below"><div className="dual-cta" aria-label="Próximos pasos">
          <button className="cta-panel cta-light" type="button" onClick={onContact}><span>{ERP_CTA}</span><Arrow /></button>
          <a className="cta-panel cta-dark" href={whatsappHref} target="_blank" rel="noopener noreferrer"><span>Escribir a AUTONOMYX</span><Arrow diagonal /></a>
        </div></div>
      </section>
    </div>
  )
}
