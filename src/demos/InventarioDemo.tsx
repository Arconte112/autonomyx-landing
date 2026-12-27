import { useState } from 'react'
import { DemoShell, money, Toast, type DemoStep } from './DemoShell'

/* Demo de inventario con código de barras: datos ficticios (Almacenes Cigua, sus productos y su suplidor son inventados). */

const STEPS: DemoStep[] = [
  { title: 'Cuente escaneando', copy: 'En Conteo, escanee las cajas del tramo A-2. Una no es de ahí.' },
  { title: 'Apruebe la diferencia', copy: 'En Diferencias, elija el motivo de lo que falta y apruebe el ajuste.' },
  { title: 'Revise los mínimos', copy: 'En Mínimos, vea qué quedó corto y prepare la compra.' },
  { title: 'Confirme la compra', copy: 'En Compra, ajuste la cantidad y confirme la orden.' },
]

const NAV = ['Conteo', 'Diferencias', 'Mínimos', 'Compra']

type Item = { code: string; name: string; system: number; found: number; min: number }
const ITEMS: Item[] = [
  { code: 'CIG-1042', name: 'Café molido, 1 lb', system: 24, found: 24, min: 20 },
  { code: 'CIG-2210', name: 'Detergente, 2 kg', system: 18, found: 15, min: 16 },
  { code: 'CIG-3307', name: 'Servilletas, paquete', system: 40, found: 40, min: 12 },
]
const STRAY = { code: 'CIG-5120', name: 'Vasos, paquete' }
const SHORT = ITEMS[1]
const MISSING = SHORT.system - SHORT.found
const COST = 210
const REASONS = ['Merma o daño', 'Salida sin registrar', 'Error del conteo anterior']

export function InventarioDemo({ onContact }: { onContact: () => void }) {
  const [run, setRun] = useState(0)
  return <Inner key={run} onContact={onContact} onRestart={() => setRun((r) => r + 1)} />
}

function Inner({ onContact, onRestart }: { onContact: () => void; onRestart: () => void }) {
  const [view, setView] = useState('Conteo')
  const [counted, setCounted] = useState<string[]>([])
  const [reason, setReason] = useState('')
  const [adjusted, setAdjusted] = useState(false)
  const [prepared, setPrepared] = useState(false)
  const [qty, setQty] = useState(24)
  const [ordered, setOrdered] = useState(false)
  const [toast, setToast] = useState<{ tone: 'ok' | 'warn' | 'bad'; text: string } | null>(null)

  const complete = counted.length === ITEMS.length
  const done = [complete, adjusted, prepared, ordered]
  const nav = (v: string) => { setView(v); setToast(null) }

  const scan = (item: Item) => {
    if (counted.includes(item.code)) { setToast({ tone: 'warn', text: `${item.name} ya está contado: no se suma dos veces.` }); return }
    setCounted((c) => [...c, item.code])
    setToast(item.found === item.system
      ? { tone: 'ok', text: `${item.name}: ${item.found} contados, cuadra con el sistema.` }
      : { tone: 'warn', text: `${item.name}: ${item.found} contados y el sistema dice ${item.system}. Pasa a Diferencias.` })
  }

  const approve = () => {
    if (!reason) { setToast({ tone: 'bad', text: 'Elija el motivo: ningún ajuste entra sin él.' }); return }
    setAdjusted(true)
    setToast({ tone: 'ok', text: `Ajuste aprobado: ${SHORT.name} queda en ${SHORT.found}. Motivo: ${reason.toLowerCase()}.` })
  }

  const order = () => {
    if (qty <= 0) { setToast({ tone: 'bad', text: 'Ponga una cantidad mayor que cero.' }); return }
    setOrdered(true)
    setToast({ tone: 'ok', text: `Orden de compra confirmada: ${qty} de ${SHORT.name} por ${money(qty * COST, 'RD$')}.` })
  }

  return (
    <DemoShell custom steps={STEPS} done={done} company="Almacenes Cigua" user="Marcos Lora · almacén" nav={NAV} active={view} onNav={nav} onRestart={onRestart} onContact={onContact}
      doneCopy="El conteo encontró la diferencia, el ajuste llevó su motivo y la compra salió de la existencia real.">
      <header className="erpw-head">
        <div><p className="aops-mono">Almacén central · tramo A-2</p><h3>{view}</h3></div>
      </header>
      {toast && <Toast tone={toast.tone}>{toast.text}</Toast>}

      {view === 'Conteo' && (
        <>
          <p className="erpw-soft erpw-lead">Toque una caja para escanear su código. Contados: {counted.length} de {ITEMS.length}.</p>
          <div className="inv-boxes">
            {[ITEMS[0], ITEMS[1]].map((it) => <Box key={it.code} item={it} count={counted.includes(it.code) ? it.found : null} onScan={() => scan(it)} />)}
            <Box item={STRAY} count={null} onScan={() => setToast({ tone: 'bad', text: `${STRAY.name} es del tramo C-1: no entra en este conteo.` })} />
            <Box item={ITEMS[2]} count={counted.includes(ITEMS[2].code) ? ITEMS[2].found : null} onScan={() => scan(ITEMS[2])} />
          </div>
          {complete && <p className="erpw-soft">Tramo contado. Siga en <button className="erpw-inline" type="button" onClick={() => nav('Diferencias')}>Diferencias</button>.</p>}
        </>
      )}

      {view === 'Diferencias' && (!complete ? <p className="erpw-soft erpw-lead">Termine el conteo del tramo para ver las diferencias.</p> : (
        <div className="erpw-card">
          <p className="aops-mono">{SHORT.code} · tramo A-2</p>
          <p className="erpw-big">{SHORT.name}</p>
          <p className="erpw-soft">Sistema: {SHORT.system} · Contado: {SHORT.found} · <b className="erpw-red">Faltan {MISSING}</b></p>
          {adjusted ? <div><span className="erpw-tag ok">Ajuste aprobado</span></div> : (
            <>
              <label className="erpw-field"><span>Motivo</span><select value={reason} onChange={(e) => setReason(e.target.value)}><option value="">Elija el motivo</option>{REASONS.map((r) => <option key={r}>{r}</option>)}</select></label>
              <button className="erpw-btn" type="button" onClick={approve}>Aprobar ajuste</button>
            </>
          )}
        </div>
      ))}

      {view === 'Mínimos' && (
        <>
          <table className="erpw-table">
            <thead><tr><th>Producto</th><th className="num">Hay</th><th className="num">Mínimo</th></tr></thead>
            <tbody>
              {ITEMS.map((it) => {
                const stock = it === SHORT && adjusted ? it.found : it.system
                return <tr key={it.code} className={stock < it.min ? 'over' : ''}><td>{it.name}{stock < it.min && <small className="erpw-sub">Bajo mínimo</small>}</td><td className="num">{stock}</td><td className="num">{it.min}</td></tr>
              })}
            </tbody>
          </table>
          {adjusted ? (
            <div className="erpw-actions"><button className="erpw-btn" type="button" disabled={prepared} onClick={() => { setPrepared(true); setToast({ tone: 'ok', text: 'Compra preparada. Espera la confirmación de una persona.' }) }}>{prepared ? 'Compra preparada' : 'Preparar compra'}</button></div>
          ) : <p className="erpw-soft">Con la existencia sin ajustar, nada parece faltar. Apruebe primero la diferencia.</p>}
        </>
      )}

      {view === 'Compra' && (!prepared ? <p className="erpw-soft erpw-lead">No hay compras por confirmar: prepárela desde Mínimos.</p> : (
        <div className="erpw-card">
          <p className="aops-mono">Orden de compra · Suplidora Guajaca (ficticia)</p>
          <p className="erpw-big">{SHORT.name}</p>
          {ordered ? <div><span className="erpw-tag ok">Confirmada · {qty} unidades · {money(qty * COST, 'RD$')}</span></div> : (
            <>
              <label className="erpw-field"><span>Cantidad, a {money(COST, 'RD$')} cada uno</span><input className="erpw-input" type="number" min={1} value={qty} onChange={(e) => setQty(Math.max(0, Math.floor(Number(e.target.value) || 0)))} /></label>
              <p className="erpw-soft">Total: <b>{money(qty * COST, 'RD$')}</b></p>
              <button className="erpw-btn" type="button" onClick={order}>Confirmar orden</button>
            </>
          )}
        </div>
      ))}
    </DemoShell>
  )
}

function Box({ item, count, onScan }: { item: { code: string; name: string }; count: number | null; onScan: () => void }) {
  return (
    <button className={`inv-box${count !== null ? ' done' : ''}`} type="button" aria-label={`Escanear ${item.name}`} onClick={onScan}>
      <span className="inv-bars" aria-hidden="true" />
      <span className="aops-mono">{item.code}</span>
      <b>{item.name}</b>
      <span>{count !== null ? `${count} contados` : 'Escanear'}</span>
    </button>
  )
}
