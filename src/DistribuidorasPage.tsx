import './auto-ops.css'
import './distribuidoras.css'
import { DespachoDemo } from './DespachoDemo'

export const DISTRIBUIDORAS_PATH = '/distribuidoras'

export const DISTRIBUIDORAS_META = {
  path: DISTRIBUIDORAS_PATH,
  seoTitle: 'Despacho con código de barras para distribuidoras | Auto Ops · AUTONOMYX',
  socialTitle: 'Que el camión salga con lo que se facturó · AUTONOMYX',
  description: 'Preparación y carga escaneando con el teléfono: lo que no va en el pedido se rechaza en el momento y el despacho sigue aunque el almacén no tenga señal. Pruebe la demo.',
  robots: 'noindex, nofollow',
}

const CHECKS = [
  ['Producto que no va', 'Si el producto no está en el pedido de ese cliente, se rechaza y el teléfono dice en qué pedido va.'],
  ['Lote vencido', 'Saca el lote que vence primero y no deja salir uno vencido.'],
  ['Cantidad de más', 'No acepta más de lo pedido. La caja suma la caja completa; la unidad suma uno.'],
  ['Bulto de otro camión', 'Al cargar, avisa si el bulto va en otra ruta o si todavía no le toca subir.'],
]

const OFFLINE = [
  ['Bajar el trabajo del día', 'Con señal'],
  ['Preparar, rechazar y cargar', 'Sin señal'],
  ['Cerrar el despacho', 'Con señal: el sistema debe tenerlo todo'],
]

const CLOSE = [
  ['Faltantes con su motivo', 'Lo que no salió, de qué cliente y por qué: no había existencia, estaba dañado, el cliente lo quitó.'],
  ['Rechazos y responsables', 'Cada escaneo rechazado con su hora, y quién preparó y quién cargó cada cliente.'],
  ['Factura con lo cargado', 'La factura espera al cierre del despacho y sale con lo que subió al camión.'],
]

function Arrow({ diagonal = false }: { diagonal?: boolean }) {
  return <span className="arrow" aria-hidden="true">{diagonal ? '↗' : '→'}</span>
}

export function DistribuidorasPage({ onContact, whatsappHref }: { onContact: () => void; whatsappHref: string }) {
  return (
    <div className="aops dd">
      <section className="aops-stage" id="inicio">
        <div className="aops-w aops-hero dd-hero">
          <p className="aops-eb">Auto Ops · Distribuidoras</p>
          <h1 className="aops-h-hero">Que el camión salga con lo que se facturó.</h1>
          <p className="aops-lead">Su almacén prepara y carga cada pedido escaneando con el teléfono. Lo que no va en el pedido se rechaza en el momento, y el despacho sigue aunque el almacén no tenga señal.</p>
          <div className="dd-hero-actions">
            <a className="dd-btn dd-btn-light" href="#demo">Probar el despacho <span aria-hidden="true">↓</span></a>
            <button className="dd-btn dd-btn-ghost" type="button" onClick={onContact}>Evaluar una operación <span aria-hidden="true">→</span></button>
          </div>
        </div>
      </section>

      <section id="demo" className="aops-sec aops-panel dd-demo-sec">
        <div className="aops-w">
          <p className="aops-eb">Pruébelo aquí · sin registrarse</p>
          <h2 className="aops-h-block" style={{ maxWidth: 980 }}>Prepare y cargue una ruta como lo haría su almacén.</h2>
          <p className="aops-lead aops-mt28">Es la app real del despacho, con una distribuidora, clientes y productos ficticios. La hoja de códigos hace de lector: toque un código para escanearlo.</p>
        </div>
        <div className="aops-w dd-demo-wrap">
          <DespachoDemo onContact={onContact} />
          <p className="aops-note dd-demo-note">Distribuidora Ámbar, sus clientes y sus productos son ficticios. Lo que haga aquí no sale de su navegador.</p>
        </div>
      </section>

      <section className="aops-sec">
        <div className="aops-w">
          <p className="aops-eb">Qué controla el teléfono</p>
          <h2 className="aops-h-block" style={{ maxWidth: 980 }}>Cada escaneo se valida contra el pedido.</h2>
        </div>
        <div className="aops-w aops-below">
          <div className="dd-checks">
            {CHECKS.map(([title, copy], i) => (
              <div className="dd-check" key={title}>
                <p className="aops-mono aops-soft">{String(i + 1).padStart(2, '0')}</p>
                <h3 className="aops-h-card">{title}</h3>
                <p className="aops-soft">{copy}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="aops-stage aops-sec">
        <div className="aops-w aops-split aops-top">
          <div>
            <p className="aops-eb">Sin señal</p>
            <h2 className="aops-h-block">El despacho sigue aunque el almacén no tenga señal.</h2>
            <p className="aops-lead" style={{ marginTop: 26 }}>Por la mañana, con Wi-Fi, el teléfono baja el trabajo del día: pedidos, códigos, lotes y bultos. Después prepara, rechaza y carga sin conexión. Lo escaneado queda guardado en el teléfono y sube solo cuando vuelve la señal, con la hora en que se hizo.</p>
          </div>
          <ul className="dd-rows">
            {OFFLINE.map(([what, when]) => (
              <li key={what}><span>{what}</span><span className="aops-mono">{when}</span></li>
            ))}
          </ul>
        </div>
      </section>

      <section className="aops-sec">
        <div className="aops-w">
          <p className="aops-eb">Cierre</p>
          <h2 className="aops-h-block" style={{ maxWidth: 980 }}>Al cerrar la ruta, las diferencias quedan a la vista.</h2>
          <p className="aops-lead aops-mt28">El despacho es parte de Auto Ops: los pedidos aprobados se agrupan por ruta y camión, y funciona con lectores de código Android o con la cámara del teléfono.</p>
        </div>
        <div className="aops-w aops-below aops-grid3">
          {CLOSE.map(([title, copy]) => (
            <div className="dd-close" key={title}>
              <h3 className="aops-h-card">{title}</h3>
              <p className="aops-soft">{copy}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="contacto" className="aops-sec aops-panel">
        <div className="aops-w">
          <p className="aops-eb">AUTONOMYX · Transformamos industrias</p>
          <h2 className="aops-h-sec" style={{ maxWidth: 900 }}>Empiece por una ruta.</h2>
          <p className="aops-lead aops-mt28">La revisamos con usted y le mostramos el despacho funcionando con un flujo suyo.</p>
        </div>
        <div className="aops-w aops-below"><div className="dual-cta" aria-label="Próximos pasos">
          <button className="cta-panel cta-light" type="button" onClick={onContact}><span>Evaluar una operación</span><Arrow /></button>
          <a className="cta-panel cta-dark" href={whatsappHref} target="_blank" rel="noopener noreferrer"><span>Escribir a AUTONOMYX</span><Arrow diagonal /></a>
        </div></div>
      </section>
    </div>
  )
}
