import { useState } from 'react'
import { DemoShell, money, Toast, type DemoStep } from './DemoShell'

/* Demo de constructoras: datos ficticios (Constructora Ceiba, Residencial Vista Ceiba). */

const STEPS: DemoStep[] = [
  { title: 'Reserve una unidad', copy: 'En Unidades, toque el apartamento 5B, que está disponible, elija el corredor y reserve.' },
  { title: 'Cobre la separación', copy: 'En Plan de pagos, registre el pago de la separación. Las cuotas siguientes van atadas a los hitos de la obra.' },
  { title: 'Pague al corredor', copy: 'En Comisiones, vea cuánto se liberó por lo cobrado al cliente y apruebe el pago.' },
  { title: 'Controle el costo de obra', copy: 'En Costo de obra, registre la factura de acero contra su partida y decida qué hacer con la desviación.' },
]

const NAV = ['Unidades', 'Plan de pagos', 'Comisiones', 'Costo de obra']
const FLOORS = [6, 5, 4, 3, 2, 1]
const LETTERS = ['A', 'B', 'C', 'D']
const TARGET = '5B'

type Status = 'disponible' | 'reservada' | 'vendida'
const INITIAL: Record<string, Status> = {
  '6A': 'vendida', '6B': 'reservada', '6C': 'disponible', '6D': 'vendida',
  '5A': 'vendida', '5B': 'disponible', '5C': 'reservada', '5D': 'disponible',
  '4A': 'vendida', '4B': 'vendida', '4C': 'disponible', '4D': 'reservada',
  '3A': 'vendida', '3B': 'reservada', '3C': 'vendida', '3D': 'vendida',
  '2A': 'disponible', '2B': 'vendida', '2C': 'vendida', '2D': 'disponible',
  '1A': 'vendida', '1B': 'vendida', '1C': 'reservada', '1D': 'vendida',
}

const price = (unit: string) => {
  const floor = Number(unit[0])
  const base = unit[1] === 'A' || unit[1] === 'D' ? 185000 : 142000
  return Math.round((base * (1 + 0.015 * (floor - 1))) / 100) * 100
}

const BROKERS = [
  { id: 'norte', name: 'Inmobiliaria Norte', rate: 0.03 },
  { id: 'indep', name: 'Corredora independiente', rate: 0.025 },
  { id: 'directa', name: 'Venta directa', rate: 0 },
]

const MILESTONES = [
  { name: 'Separación', when: 'Al firmar la reserva', share: 0.05, reached: true },
  { name: 'Estructura terminada', when: 'Hito alcanzado · 20 nov 2026', share: 0.1, reached: true },
  { name: 'Cerramiento y techado', when: 'Hito previsto · mar 2027', share: 0.075, reached: false },
  { name: 'Terminaciones', when: 'Hito previsto · ago 2027', share: 0.075, reached: false },
  { name: 'Contra entrega', when: 'Entrega · dic 2027 (financiamiento)', share: 0.7, reached: false },
]

const BUDGET = [
  { name: 'Movimiento de tierra', budget: 420000, spent: 418500 },
  { name: 'Estructura', budget: 1850000, spent: 1804000 },
  { name: 'Albañilería', budget: 960000, spent: 312000 },
  { name: 'Instalaciones eléctricas', budget: 540000, spent: 98000 },
  { name: 'Instalaciones sanitarias', budget: 470000, spent: 86500 },
  { name: 'Terminaciones', budget: 1380000, spent: 0 },
]
const STEEL = { supplier: 'Aceros del Este (ficticio)', detail: 'Varilla de 3/8" y 1/2", entrega del 2 dic', amount: 128600, item: 'Estructura' }

export function ConstructoraDemo({ onContact }: { onContact: () => void }) {
  const [run, setRun] = useState(0)
  return <Inner key={run} onContact={onContact} onRestart={() => setRun((r) => r + 1)} />
}

function Inner({ onContact, onRestart }: { onContact: () => void; onRestart: () => void }) {
  const [view, setView] = useState('Unidades')
  const [units, setUnits] = useState(INITIAL)
  const [selected, setSelected] = useState<string | null>(null)
  const [broker, setBroker] = useState('norte')
  const [reservation, setReservation] = useState<{ unit: string; broker: string } | null>(null)
  const [paid, setPaid] = useState<string[]>([])
  const [commissionPaid, setCommissionPaid] = useState(false)
  const [invoice, setInvoice] = useState<'pendiente' | 'registrada' | 'aprobada' | 'devuelta'>('pendiente')
  const [toast, setToast] = useState<{ tone: 'ok' | 'warn' | 'bad'; text: string } | null>(null)

  const done = [Boolean(reservation), paid.includes('Separación'), commissionPaid, invoice === 'aprobada' || invoice === 'devuelta']
  const nav = (item: string) => { setView(item); setToast(null) }

  const reserve = () => {
    if (!selected) return
    setUnits((u) => ({ ...u, [selected]: 'reservada' }))
    setReservation({ unit: selected, broker })
    setToast({ tone: 'ok', text: `Apartamento ${selected} reservado a Laura Méndez. El plan de pagos quedó creado con los hitos de la obra.` })
    setSelected(null)
  }

  const unitPrice = reservation ? price(reservation.unit) : 0
  const brk = BROKERS.find((b) => b.id === (reservation?.broker ?? broker))!
  const collected = MILESTONES.filter((m) => paid.includes(m.name)).reduce((sum, m) => sum + m.share * unitPrice, 0)
  const commission = unitPrice * brk.rate
  const released = unitPrice ? commission * (collected / unitPrice) : 0

  return (
    <DemoShell custom steps={STEPS} done={done} company="Constructora Ceiba" user="Ana Belén Ruiz" nav={NAV} active={view} onNav={nav} onRestart={onRestart} onContact={onContact}
      doneCopy="La unidad quedó reservada con su plan de pagos, el corredor cobra en proporción a lo que paga el cliente y la obra se mide contra su presupuesto.">
      <header className="erpw-head">
        <div><p className="aops-mono">Residencial Vista Ceiba · Torre A</p><h3>{view}</h3></div>
      </header>
      {toast && <Toast tone={toast.tone}>{toast.text}</Toast>}

      {view === 'Unidades' && (
        <div className="erpw-split">
          <div>
            <div className="erpw-legend"><span className="disponible">Disponible</span><span className="reservada">Reservada</span><span className="vendida">Vendida</span></div>
            <div className="erpw-tower" role="grid" aria-label="Unidades por piso">
              {FLOORS.map((floor) => (
                <div className="erpw-floor" role="row" key={floor}>
                  <span className="aops-mono">P{floor}</span>
                  {LETTERS.map((letter) => {
                    const unit = `${floor}${letter}`
                    const status = units[unit]
                    return (
                      <button key={unit} role="gridcell" type="button" className={`erpw-unit ${status}${selected === unit ? ' sel' : ''}${unit === TARGET && !reservation ? ' hint' : ''}`}
                        disabled={status !== 'disponible' || Boolean(reservation)} onClick={() => { setSelected(unit); setToast(null) }} aria-label={`Apartamento ${unit}, ${status}`}>
                        {unit}
                      </button>
                    )
                  })}
                </div>
              ))}
            </div>
          </div>
          <div className="erpw-card">
            {selected ? (
              <>
                <p className="aops-mono">Apartamento {selected} · {selected[1] === 'A' || selected[1] === 'D' ? '3 habitaciones' : '2 habitaciones'}</p>
                <p className="erpw-big">{money(price(selected))}</p>
                <dl className="erpw-dl">
                  <div><dt>Cliente</dt><dd>Laura Méndez</dd></div>
                  <div><dt>Plan</dt><dd>5 % separación · 25 % en hitos de obra · 70 % contra entrega</dd></div>
                </dl>
                <label className="erpw-field"><span>Corredor</span>
                  <select value={broker} onChange={(e) => setBroker(e.target.value)}>
                    {BROKERS.map((b) => <option key={b.id} value={b.id}>{b.name}{b.rate ? ` · ${(b.rate * 100).toLocaleString('en-US')} %` : ' · sin comisión'}</option>)}
                  </select>
                </label>
                <button className="erpw-btn" type="button" onClick={reserve}>Reservar {selected}</button>
              </>
            ) : reservation ? (
              <>
                <p className="aops-mono">Reserva</p>
                <p className="erpw-big">{reservation.unit} · Laura Méndez</p>
                <p className="erpw-soft">Corredor: {brk.name}. Siga en Plan de pagos.</p>
                <button className="erpw-btn ghost" type="button" onClick={() => nav('Plan de pagos')}>Ir al plan de pagos →</button>
              </>
            ) : (
              <p className="erpw-soft">Toque una unidad disponible para ver su precio y reservarla.</p>
            )}
          </div>
        </div>
      )}

      {view === 'Plan de pagos' && (
        reservation ? (
          <>
            <p className="erpw-soft erpw-lead">Apartamento {reservation.unit} · Laura Méndez · {money(unitPrice)}. Cada cuota se cobra cuando la obra alcanza su hito.</p>
            <table className="erpw-table">
              <thead><tr><th>Concepto</th><th>Cuándo</th><th className="num">Monto</th><th>Estado</th></tr></thead>
              <tbody>
                {MILESTONES.map((m) => {
                  const isPaid = paid.includes(m.name)
                  return (
                    <tr key={m.name}>
                      <td>{m.name}</td><td>{m.when}</td><td className="num">{money(m.share * unitPrice)}</td>
                      <td>{isPaid ? <span className="erpw-tag ok">Pagado</span>
                        : m.reached ? <button className="erpw-btn sm" type="button" onClick={() => { setPaid((p) => [...p, m.name]); setToast({ tone: 'ok', text: `${m.name}: pago de ${money(m.share * unitPrice)} registrado. La comisión del corredor se liberó en la misma proporción.` }) }}>Registrar pago</button>
                        : <span className="erpw-tag">Espera el hito</span>}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
            <p className="erpw-soft">Cobrado: {money(collected)} de {money(unitPrice)}</p>
          </>
        ) : <p className="erpw-soft erpw-lead">Primero reserve una unidad en Unidades.</p>
      )}

      {view === 'Comisiones' && (
        <>
          <p className="erpw-soft erpw-lead">La comisión se libera en proporción a lo que el cliente ya pagó.</p>
          <table className="erpw-table">
            <thead><tr><th>Unidad</th><th>Corredor</th><th className="num">Comisión</th><th className="num">Liberado</th><th>Pago</th></tr></thead>
            <tbody>
              {reservation && (
                <tr className="hl">
                  <td>{reservation.unit}</td><td>{brk.name} · {(brk.rate * 100).toLocaleString('en-US')} %</td><td className="num">{money(commission)}</td><td className="num">{money(released)}</td>
                  <td>{brk.rate === 0 ? <button className="erpw-btn sm ghost" type="button" onClick={() => { setCommissionPaid(true); setToast({ tone: 'ok', text: 'Venta directa: no hay comisión que pagar.' }) }}>Confirmar sin comisión</button>
                    : commissionPaid ? <span className="erpw-tag ok">Aprobado</span>
                    : released > 0 ? <button className="erpw-btn sm" type="button" onClick={() => { setCommissionPaid(true); setToast({ tone: 'ok', text: `Pago de ${money(released)} a ${brk.name} aprobado. El resto se libera con los próximos cobros.` }) }}>Aprobar {money(released)}</button>
                    : <span className="erpw-tag">Nada liberado aún</span>}</td>
                </tr>
              )}
              <tr><td>6B</td><td>Corredora independiente · 2.5 %</td><td className="num">{money(price('6B') * 0.025)}</td><td className="num">{money(price('6B') * 0.025 * 0.15)}</td><td><span className="erpw-tag ok">Pagado</span></td></tr>
              <tr><td>4D</td><td>Inmobiliaria Norte · 3 %</td><td className="num">{money(price('4D') * 0.03)}</td><td className="num">{money(price('4D') * 0.03 * 0.15)}</td><td><span className="erpw-tag ok">Pagado</span></td></tr>
            </tbody>
          </table>
          {!reservation && <p className="erpw-soft">Reserve una unidad para ver su comisión.</p>}
        </>
      )}

      {view === 'Costo de obra' && (
        <>
          {invoice === 'pendiente' && (
            <div className="erpw-card erpw-inbox">
              <p className="aops-mono">Factura de proveedor por registrar</p>
              <p><b>{STEEL.supplier}</b> · {STEEL.detail}</p>
              <p className="erpw-big">{money(STEEL.amount)}</p>
              <button className="erpw-btn" type="button" onClick={() => { setInvoice('registrada'); setToast({ tone: 'warn', text: 'La partida Estructura supera su presupuesto. Necesita una aprobación antes de pagar la factura.' }) }}>Registrar en la partida «{STEEL.item}»</button>
            </div>
          )}
          <table className="erpw-table">
            <thead><tr><th>Partida</th><th className="num">Presupuesto</th><th className="num">Ejecutado</th><th className="num">Desviación</th></tr></thead>
            <tbody>
              {BUDGET.map((row) => {
                const spent = row.spent + (row.name === STEEL.item && invoice !== 'pendiente' && invoice !== 'devuelta' ? STEEL.amount : 0)
                const dev = (spent / row.budget - 1) * 100
                return (
                  <tr key={row.name} className={dev > 0 ? 'over' : ''}>
                    <td>{row.name}</td><td className="num">{money(row.budget)}</td><td className="num">{money(spent)}</td>
                    <td className="num">{dev > 0 ? `+${dev.toFixed(1)} %` : `${Math.round((spent / row.budget) * 100)} % usado`}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          {invoice === 'registrada' && (
            <div className="erpw-actions">
              <button className="erpw-btn" type="button" onClick={() => { setInvoice('aprobada'); setToast({ tone: 'ok', text: 'Sobrecosto aprobado por la dirección, con su comentario. La factura pasa a pago.' }) }}>Aprobar el sobrecosto</button>
              <button className="erpw-btn ghost" type="button" onClick={() => { setInvoice('devuelta'); setToast({ tone: 'bad', text: 'Factura devuelta al proveedor. La partida vuelve a su ejecutado anterior.' }) }}>Devolver la factura</button>
            </div>
          )}
        </>
      )}
    </DemoShell>
  )
}
