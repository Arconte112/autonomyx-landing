import { useState } from 'react'
import { DemoShell, Toast, type DemoStep } from './DemoShell'

/* Demo de laboratorios y distribución farmacéutica: datos ficticios (Laboratorio Almendro). */

const STEPS: DemoStep[] = [
  { title: 'Reciba con lote y vencimiento', copy: 'En Recepción, registre la compra de amoxicilina con su lote y su vencimiento. Entra en cuarentena.' },
  { title: 'Libere el lote', copy: 'En Calidad, revise el certificado de análisis y el empaque, y libere el lote para la venta.' },
  { title: 'Despache sin errores de lote', copy: 'En Despacho, tome los lotes para el pedido de la farmacia. Pruebe a sacar el vencido.' },
  { title: 'Rastree el lote', copy: 'En Trazabilidad, busque el lote L-24117: de quién llegó, quién lo liberó y a qué farmacia salió.' },
]

const NAV = ['Recepción', 'Calidad', 'Despacho', 'Trazabilidad']
const TODAY = 'lunes 7 dic 2026'
const SUPPLIER = 'Insumos Farmacéuticos del Caribe'
const CLIENT = 'Farmacia Mirador Azul'
const NEW_LOT = 'L-24117'
const ORDER_QTY = 90

type LotState = 'vencido' | 'disponible' | 'cuarentena' | 'pendiente'
type Lot = { id: string; expires: string; qty: number; state: LotState }

const BASE_LOTS: Lot[] = [
  { id: 'L-23088', expires: '30 nov 2026', qty: 25, state: 'vencido' },
  { id: 'L-24052', expires: '15 feb 2027', qty: 40, state: 'disponible' },
  { id: NEW_LOT, expires: 'mar 2028', qty: 120, state: 'pendiente' },
]

const EXPIRY_OPTIONS = ['mar 2028', 'sep 2027', 'ene 2027']

export function LaboratorioDemo({ onContact }: { onContact: () => void }) {
  const [run, setRun] = useState(0)
  return <Inner key={run} onContact={onContact} onRestart={() => setRun((r) => r + 1)} />
}

function Inner({ onContact, onRestart }: { onContact: () => void; onRestart: () => void }) {
  const [view, setView] = useState('Recepción')
  const [lotInput, setLotInput] = useState(NEW_LOT)
  const [expiry, setExpiry] = useState(EXPIRY_OPTIONS[0])
  const [lots, setLots] = useState<Lot[]>(BASE_LOTS)
  const [checks, setChecks] = useState({ coa: false, pack: false })
  const [picks, setPicks] = useState<{ id: string; qty: number }[]>([])
  const [shipped, setShipped] = useState(false)
  const [traced, setTraced] = useState(false)
  const [recall, setRecall] = useState(false)
  const [traceQuery, setTraceQuery] = useState(NEW_LOT)
  const [toast, setToast] = useState<{ tone: 'ok' | 'warn' | 'bad'; text: string } | null>(null)

  const lot = (id: string) => lots.find((l) => l.id === id)!
  const newLot = lot(NEW_LOT)
  const received = newLot.state !== 'pendiente'
  const released = received && newLot.state === 'disponible'
  const picked = picks.reduce((sum, p) => sum + p.qty, 0)
  const left = (id: string) => lot(id).qty - (picks.find((p) => p.id === id)?.qty ?? 0)
  const done = [received, released, shipped, traced]
  const nav = (v: string) => { setView(v); setToast(null) }

  const receive = () => {
    if (lotInput.trim().toUpperCase() !== NEW_LOT) {
      setToast({ tone: 'bad', text: `El lote no coincide con el del empaque y el certificado del proveedor (${NEW_LOT}). Corríjalo antes de recibir.` })
      return
    }
    if (expiry === 'ene 2027') {
      setToast({ tone: 'warn', text: 'Vencimiento en menos de 12 meses: la política de compras no lo recibe sin aprobación. Para la demo, use el vencimiento del empaque: mar 2028.' })
      return
    }
    setLots((ls) => ls.map((l) => (l.id === NEW_LOT ? { ...l, expires: expiry, state: 'cuarentena' } : l)))
    setToast({ tone: 'ok', text: `Lote ${NEW_LOT} recibido: 120 cajas en cuarentena. No se puede vender hasta que Calidad lo libere.` })
  }

  const release = () => {
    setLots((ls) => ls.map((l) => (l.id === NEW_LOT ? { ...l, state: 'disponible' } : l)))
    setToast({ tone: 'ok', text: `Lote ${NEW_LOT} liberado por Carmen Lora (Calidad) el ${TODAY}. Ya está disponible para despachar.` })
  }

  const pick = (id: string) => {
    const l = lot(id)
    if (picked >= ORDER_QTY) return
    if (l.state === 'vencido') { setToast({ tone: 'bad', text: `Lote ${id} vencido el ${l.expires}: está bloqueado y no puede salir. Va a destrucción con su acta.` }); return }
    if (l.state === 'pendiente' || l.state === 'cuarentena') { setToast({ tone: 'bad', text: `Lote ${id} sin liberar por Calidad: no puede salir.` }); return }
    const earlier = lots.find((o) => o.state === 'disponible' && o.id !== id && left(o.id) > 0 && o.id < id)
    if (earlier) { setToast({ tone: 'warn', text: `Primero sale el lote que vence antes: ${earlier.id} (vence ${earlier.expires}).` }); return }
    const qty = Math.min(left(id), ORDER_QTY - picked)
    if (qty <= 0) return
    setPicks((ps) => (ps.some((p) => p.id === id) ? ps.map((p) => (p.id === id ? { ...p, qty: p.qty + qty } : p)) : [...ps, { id, qty }]))
    setToast({ tone: 'ok', text: `${qty} cajas del lote ${id} al pedido.` })
  }

  const ship = () => {
    setShipped(true)
    setToast({ tone: 'ok', text: `Pedido despachado a ${CLIENT}. La factura y el conduce salen con el lote y el vencimiento de cada caja.` })
  }

  const trace = () => {
    if (traceQuery.trim().toUpperCase() !== NEW_LOT) { setToast({ tone: 'warn', text: `En esta demo, rastree el lote ${NEW_LOT}.` }); return }
    setTraced(true)
    setToast(null)
  }

  return (
    <DemoShell custom steps={STEPS} done={done} company="Laboratorio Almendro" user="Carmen Lora" nav={NAV} active={view} onNav={nav} onRestart={onRestart} onContact={onContact}
      doneCopy="Cada caja quedó con su lote y su vencimiento, nada salió sin liberar ni vencido, y un retiro se resuelve sabiendo a quién llegó cada lote.">
      <header className="erpw-head">
        <div><p className="aops-mono">Almacén central · {TODAY}</p><h3>{view}</h3></div>
      </header>
      {toast && <Toast tone={toast.tone}>{toast.text}</Toast>}

      {view === 'Recepción' && (
        <>
          <p className="erpw-soft erpw-lead">Orden de compra OC-1187 · {SUPPLIER}</p>
          <table className="erpw-table">
            <thead><tr><th>Producto</th><th className="num">Cantidad</th><th>Estado</th></tr></thead>
            <tbody>
              <tr className={received ? '' : 'hl'}><td>Amoxicilina 500 mg, caja x 100 cápsulas</td><td className="num">120 cajas</td><td>{received ? <span className="erpw-tag warn">Recibido · en cuarentena</span> : 'Por recibir'}</td></tr>
            </tbody>
          </table>
          {received ? (
            <p className="erpw-soft">Siga en <button className="erpw-inline" type="button" onClick={() => nav('Calidad')}>Calidad</button>: el lote espera su liberación.</p>
          ) : (
            <div className="erpw-card">
              <label className="erpw-field"><span>Lote (como viene en el empaque)</span>
                <input className="erpw-input" value={lotInput} onChange={(e) => setLotInput(e.target.value)} />
              </label>
              <label className="erpw-field"><span>Vencimiento</span>
                <select value={expiry} onChange={(e) => setExpiry(e.target.value)}>
                  {EXPIRY_OPTIONS.map((o) => <option key={o}>{o}</option>)}
                </select>
              </label>
              <button className="erpw-btn" type="button" onClick={receive}>Recibir en cuarentena</button>
            </div>
          )}
        </>
      )}

      {view === 'Calidad' && (
        !received ? <p className="erpw-soft erpw-lead">No hay lotes en cuarentena: reciba la compra en Recepción.</p> : (
          <div className="erpw-card">
            <p className="aops-mono">Lote {NEW_LOT} · Amoxicilina 500 mg · vence {newLot.expires}</p>
            {released ? <span className="erpw-tag ok">Liberado · disponible para la venta</span> : (
              <>
                <label className="erpw-check"><input type="checkbox" checked={checks.coa} onChange={(e) => setChecks((c) => ({ ...c, coa: e.target.checked }))} /> Certificado de análisis del fabricante revisado</label>
                <label className="erpw-check"><input type="checkbox" checked={checks.pack} onChange={(e) => setChecks((c) => ({ ...c, pack: e.target.checked }))} /> Empaque, etiqueta y lote conformes</label>
                <div className="erpw-actions">
                  <button className="erpw-btn" type="button" disabled={!checks.coa || !checks.pack} onClick={release}>Liberar lote</button>
                </div>
              </>
            )}
          </div>
        )
      )}

      {view === 'Despacho' && (
        <>
          <p className="erpw-soft erpw-lead">Pedido PF-3305 · {CLIENT} · Amoxicilina 500 mg: <b>{picked} de {ORDER_QTY} cajas</b></p>
          <table className="erpw-table">
            <thead><tr><th>Lote · vence</th><th className="num">Cajas</th><th>Estado</th><th></th></tr></thead>
            <tbody>
              {lots.map((l) => (
                <tr key={l.id} className={l.state === 'vencido' ? 'over' : ''}>
                  <td><span className="aops-mono">{l.id}</span><small className="erpw-sub">vence {l.expires}</small></td><td className="num">{l.state === 'pendiente' ? '—' : left(l.id)}</td>
                  <td>
                    {l.state === 'vencido' && <span className="erpw-tag bad">Vencido</span>}
                    {l.state === 'disponible' && (left(l.id) > 0 ? <span className="erpw-tag ok">Disponible</span> : <span className="erpw-tag">Tomado</span>)}
                    {l.state === 'cuarentena' && <span className="erpw-tag warn">Cuarentena</span>}
                    {l.state === 'pendiente' && <span className="erpw-tag">Por recibir</span>}
                  </td>
                  <td><button className="erpw-btn sm" type="button" disabled={shipped || l.state === 'pendiente' || (l.state === 'disponible' && left(l.id) === 0)} onClick={() => pick(l.id)} aria-label={`Tomar del lote ${l.id}`}>Tomar</button></td>
                </tr>
              ))}
            </tbody>
          </table>
          {shipped ? <span className="erpw-tag ok">Despachado · factura FV-8842 con lotes {picks.map((p) => p.id).join(' y ')}</span> : (
            <div className="erpw-actions">
              <button className="erpw-btn" type="button" disabled={picked < ORDER_QTY} onClick={ship}>Confirmar despacho</button>
            </div>
          )}
          {!released && !shipped && <p className="erpw-soft">Con la existencia liberada no alcanza para el pedido: el lote nuevo tiene que pasar por Recepción y Calidad.</p>}
        </>
      )}

      {view === 'Trazabilidad' && (
        <>
          <label className="erpw-field"><span>Buscar lote</span>
            <input className="erpw-input" type="search" value={traceQuery} onChange={(e) => setTraceQuery(e.target.value)} />
          </label>
          <div className="erpw-actions"><button className="erpw-btn" type="button" onClick={trace}>Rastrear</button></div>
          {traced && (
            <ol className="erpw-trace">
              <li className={received ? 'ok' : ''}><b>Recibido</b><span>{received ? `${TODAY} · OC-1187 · ${SUPPLIER} · 120 cajas · vence ${newLot.expires}` : 'Todavía no se ha recibido.'}</span></li>
              <li className={released ? 'ok' : ''}><b>Liberado por Calidad</b><span>{released ? `${TODAY} · Carmen Lora · certificado de análisis y empaque revisados` : 'Sin liberar.'}</span></li>
              <li className={shipped ? 'ok' : ''}><b>Despachado</b><span>{shipped ? `${TODAY} · ${CLIENT} · ${picks.find((p) => p.id === NEW_LOT)?.qty ?? 0} cajas · factura FV-8842` : 'Todavía no ha salido a ningún cliente.'}</span></li>
              <li><b>En almacén</b><span>{left(NEW_LOT)} cajas · Almacén central</span></li>
            </ol>
          )}
          {traced && shipped && (
            recall ? <Toast tone="warn">Lote {NEW_LOT} bloqueado en el almacén. Se preparó el aviso de retiro para {CLIENT} con la factura FV-8842 y las cajas que recibió.</Toast> : (
              <div className="erpw-actions"><button className="erpw-btn ghost" type="button" onClick={() => setRecall(true)}>Simular un retiro de este lote</button></div>
            )
          )}
        </>
      )}
    </DemoShell>
  )
}
