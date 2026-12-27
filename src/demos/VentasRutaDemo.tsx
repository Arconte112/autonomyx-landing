import { useState } from 'react'
import { DemoShell, money, Toast, type DemoStep } from './DemoShell'

/* Demo de ventas en ruta: datos ficticios (Distribuidora Jagua, su vendedor y sus clientes son inventados). */

const STEPS: DemoStep[] = [
  { title: 'Llegue al primer cliente', copy: 'En Ruta, marque la llegada al Colmado Las Palmas. El sistema le avisa lo que debe.' },
  { title: 'Tome el pedido', copy: 'En Pedido, ajuste las cantidades con los precios de ese cliente y envíelo. Pase el límite de crédito.' },
  { title: 'Cobre y libere el pedido', copy: 'En Cobro, cobre la factura vencida. El pedido retenido se libera solo.' },
  { title: 'Cierre la ruta sin señal', copy: 'En Cierre, sincronice lo que hizo sin señal y vea el resumen del día.' },
]

const NAV = ['Ruta', 'Pedido', 'Cobro', 'Cierre']
const CLIENT = 'Colmado Las Palmas'
const LIMIT = 25000
const BALANCE = 19600
const OVERDUE = { invoice: 'Factura 0412', amount: 8400, days: 21 }

const ROUTE = [
  { name: CLIENT, note: `Debe ${money(OVERDUE.amount, 'RD$')} vencido` },
  { name: 'Minimarket Doña Ana', note: 'Al día' },
  { name: 'Colmado El Pino', note: 'Al día' },
  { name: 'Farmacia Brisa', note: 'Al día' },
]

const PRODUCTS = [
  { name: 'Arroz selecto, saco 25 lb', price: 1150, qty: 4 },
  { name: 'Aceite vegetal, galón', price: 890, qty: 3 },
  { name: 'Leche en polvo, 2.2 lb', price: 1060, qty: 2 },
]

export function VentasRutaDemo({ onContact }: { onContact: () => void }) {
  const [run, setRun] = useState(0)
  return <Inner key={run} onContact={onContact} onRestart={() => setRun((r) => r + 1)} />
}

function Inner({ onContact, onRestart }: { onContact: () => void; onRestart: () => void }) {
  const [view, setView] = useState('Ruta')
  const [arrived, setArrived] = useState(false)
  const [qty, setQty] = useState(PRODUCTS.map((p) => p.qty))
  const [order, setOrder] = useState<'borrador' | 'retenido' | 'aprobado'>('borrador')
  const [paid, setPaid] = useState(false)
  const [synced, setSynced] = useState(false)
  const [toast, setToast] = useState<{ tone: 'ok' | 'warn' | 'bad'; text: string } | null>(null)

  const total = PRODUCTS.reduce((s, p, i) => s + p.price * (qty[i] || 0), 0)
  const balance = paid ? BALANCE - OVERDUE.amount : BALANCE
  const done = [arrived, order !== 'borrador', paid && order === 'aprobado', synced]
  const nav = (v: string) => { setView(v); setToast(null) }

  const arrive = () => {
    setArrived(true)
    setToast({ tone: 'warn', text: `Llegada a ${CLIENT} a las 8:12, con su ubicación. Ojo: tiene la ${OVERDUE.invoice} vencida hace ${OVERDUE.days} días por ${money(OVERDUE.amount, 'RD$')}.` })
  }

  const send = () => {
    if (!arrived) { setToast({ tone: 'warn', text: 'Primero marque la llegada al cliente en Ruta.' }); return }
    if (total <= 0) { setToast({ tone: 'bad', text: 'El pedido está vacío.' }); return }
    if (balance + total > LIMIT) {
      setOrder('retenido')
      setToast({ tone: 'bad', text: `Pedido retenido: con ${money(total, 'RD$')} el cliente queda en ${money(balance + total, 'RD$')} y su límite es ${money(LIMIT, 'RD$')}. Cobre la vencida o pida autorización.` })
      return
    }
    setOrder('aprobado')
    setToast({ tone: 'ok', text: `Pedido de ${money(total, 'RD$')} aprobado. Pasa a despacho para cargarlo mañana.` })
  }

  const collect = () => {
    setPaid(true)
    const after = BALANCE - OVERDUE.amount
    if (order === 'retenido' && after + total <= LIMIT) {
      setOrder('aprobado')
      setToast({ tone: 'ok', text: `Cobrados ${money(OVERDUE.amount, 'RD$')} con su recibo. El crédito se liberó y el pedido de ${money(total, 'RD$')} pasó a despacho.` })
    } else {
      setToast({ tone: 'ok', text: `Cobrados ${money(OVERDUE.amount, 'RD$')} con su recibo. Saldo del cliente: ${money(after, 'RD$')}.` })
    }
  }

  return (
    <DemoShell custom steps={STEPS} done={done} company="Distribuidora Jagua" user="Rafael Mena · vendedor" nav={NAV} active={view} onNav={nav} onRestart={onRestart} onContact={onContact}
      doneCopy="La visita quedó marcada, el pedido respetó el crédito del cliente, el cobro liberó el pedido y todo subió al volver la señal.">
      <header className="erpw-head">
        <div><p className="aops-mono">Ruta 3 · lunes 14 dic · {synced ? 'sincronizado' : 'sin señal, se guarda en el teléfono'}</p><h3>{view}</h3></div>
      </header>
      {toast && <Toast tone={toast.tone}>{toast.text}</Toast>}

      {view === 'Ruta' && (
        <>
          <table className="erpw-table">
            <thead><tr><th>#</th><th>Cliente</th><th>Estado</th><th></th></tr></thead>
            <tbody>
              {ROUTE.map((c, i) => (
                <tr key={c.name}>
                  <td className="aops-mono">{i + 1}</td>
                  <td>{c.name}<small className="erpw-sub">{c.note}</small></td>
                  <td>{i === 0 && arrived ? <span className="erpw-tag ok">Visitando</span> : <span className="erpw-tag">Pendiente</span>}</td>
                  <td>{i === 0 && !arrived && <button className="erpw-btn" type="button" onClick={arrive}>Llegué</button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {arrived && <p className="erpw-soft">Siga en <button className="erpw-inline" type="button" onClick={() => nav('Pedido')}>Pedido</button>.</p>}
        </>
      )}

      {view === 'Pedido' && (
        !arrived ? <p className="erpw-soft erpw-lead">Marque la llegada al cliente en Ruta para tomar el pedido.</p> : (
          <>
            <p className="erpw-soft erpw-lead">{CLIENT} · lista de precios «Colmados» · crédito {money(balance, 'RD$')} de {money(LIMIT, 'RD$')}</p>
            <table className="erpw-table">
              <thead><tr><th>Producto</th><th className="num">Precio</th><th className="num">Cant.</th></tr></thead>
              <tbody>
                {PRODUCTS.map((p, i) => (
                  <tr key={p.name}>
                    <td>{p.name}<small className="erpw-sub">{money(p.price * (qty[i] || 0), 'RD$')}</small></td><td className="num">{money(p.price, 'RD$')}</td>
                    <td className="num"><input className="erpw-input" style={{ width: 56, textAlign: 'right' }} type="number" min={0} aria-label={`Cantidad de ${p.name}`} disabled={order !== 'borrador'} value={qty[i]} onChange={(e) => setQty((q) => q.map((v, j) => (j === i ? Math.max(0, Number(e.target.value) || 0) : v)))} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="erpw-actions erpw-total">
              <p className="erpw-big">{money(total, 'RD$')}</p>
              {order === 'borrador' ? <button className="erpw-btn" type="button" onClick={send}>Enviar pedido</button>
                : order === 'retenido' ? <span className="erpw-tag bad">Retenido por crédito</span>
                : <span className="erpw-tag ok">Aprobado · a despacho</span>}
            </div>
            {order === 'retenido' && <p className="erpw-soft">Cobre la vencida en <button className="erpw-inline" type="button" onClick={() => nav('Cobro')}>Cobro</button> y el pedido se libera.</p>}
          </>
        )
      )}

      {view === 'Cobro' && (
        !arrived ? <p className="erpw-soft erpw-lead">Marque la llegada al cliente en Ruta para cobrarle.</p> : (
          <div className="erpw-card">
            <p className="aops-mono">{CLIENT} · {OVERDUE.invoice} · vencida hace {OVERDUE.days} días</p>
            <p className="erpw-big">{money(OVERDUE.amount, 'RD$')}</p>
            {paid ? <span className="erpw-tag ok">Cobrada · recibo R-1187</span> : (
              <>
                <label className="erpw-field"><span>Forma de pago</span><select defaultValue="Efectivo"><option>Efectivo</option><option>Transferencia</option><option>Cheque</option></select></label>
                <button className="erpw-btn" type="button" onClick={collect}>Cobrar y dar recibo</button>
              </>
            )}
          </div>
        )
      )}

      {view === 'Cierre' && (
        <>
          <table className="erpw-table">
            <tbody>
              <tr><td>Visitas</td><td className="num">{arrived ? 1 : 0} de {ROUTE.length}</td></tr>
              <tr><td>Pedidos aprobados</td><td className="num">{order === 'aprobado' ? money(total, 'RD$') : money(0, 'RD$')}</td></tr>
              <tr><td>Cobrado en efectivo</td><td className="num">{paid ? money(OVERDUE.amount, 'RD$') : money(0, 'RD$')}</td></tr>
              <tr><td>Movimientos guardados sin señal</td><td className="num">{synced ? 0 : [arrived, order !== 'borrador', paid].filter(Boolean).length}</td></tr>
            </tbody>
          </table>
          <div className="erpw-actions">
            <button className="erpw-btn" type="button" disabled={synced || !paid || order !== 'aprobado'} onClick={() => { setSynced(true); setToast({ tone: 'ok', text: `Volvió la señal: todo subió. Despacho tiene el pedido, Cobros tiene el recibo y caja espera ${money(OVERDUE.amount, 'RD$')} en efectivo de Rafael.` }) }}>{synced ? 'Sincronizado' : 'Sincronizar'}</button>
          </div>
          {(!paid || order !== 'aprobado') && <p className="erpw-soft">Antes de cerrar, tome el pedido y cobre la vencida: siga los pasos en orden.</p>}
        </>
      )}
    </DemoShell>
  )
}
