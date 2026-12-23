import { useState } from 'react'
import { DemoShell, money, Toast, type DemoStep } from './DemoShell'

/* Demo de cuentas por cobrar: datos ficticios (Suplidora Barrancolí y sus clientes son inventados).
   Enseña solo lo que Automata hace hoy: antigüedad de saldos, cobro o abono contra una factura,
   recordatorio por correo que confirma una persona y resumen para llamar si el cliente no tiene correo. */

const STEPS: DemoStep[] = [
  { title: 'Vea quién le debe más', copy: 'En Por cobrar, abra el cliente con más dinero vencido.' },
  { title: 'Registre un abono', copy: 'En Cobro, ponga el monto y la forma de pago.' },
  { title: 'Confirme el recordatorio', copy: 'En Recordatorio, lea el correo y envíelo.' },
  { title: 'Prepare la llamada', copy: 'En Llamada, atienda al cliente que no tiene correo.' },
]

const NAV = ['Por cobrar', 'Cobro', 'Recordatorio', 'Llamada']

type Invoice = { no: string; due: string; days: number; balance: number }
type Client = { id: string; name: string; email?: string; invoices: Invoice[] }
const CLIENTS: Client[] = [
  { id: 'hotel', name: 'Hotel Cayo Guama', email: 'pagos@cayoguama.example', invoices: [
    { no: 'F-0118', due: '11/11/2026', days: 42, balance: 48000 },
    { no: 'F-0131', due: '11/12/2026', days: 12, balance: 22000 },
  ] },
  { id: 'cafe', name: 'Cafetería Cundeamor', invoices: [{ no: 'F-0125', due: '27/11/2026', days: 26, balance: 18500 }] },
  { id: 'colmado', name: 'Colmado Jagua', email: 'colmado@jagua.example', invoices: [{ no: 'F-0140', due: '31/12/2026', days: -8, balance: 9800 }] },
]
const HOTEL = CLIENTS[0]
const CAFE = CLIENTS[1]
const METHODS = ['Transferencia', 'Efectivo', 'Cheque', 'Tarjeta']
const rd = (v: number) => money(v, 'RD$')
const sum = (list: Invoice[]) => list.reduce((t, i) => t + i.balance, 0)

export function CobrosDemo({ onContact }: { onContact: () => void }) {
  const [run, setRun] = useState(0)
  return <Inner key={run} onContact={onContact} onRestart={() => setRun((r) => r + 1)} />
}

function Inner({ onContact, onRestart }: { onContact: () => void; onRestart: () => void }) {
  const [view, setView] = useState('Por cobrar')
  const [open, setOpen] = useState('')
  const [seen, setSeen] = useState(false)
  const [amount, setAmount] = useState(20000)
  const [method, setMethod] = useState('')
  const [paid, setPaid] = useState(0)
  const [sent, setSent] = useState(false)
  const [called, setCalled] = useState(false)
  const [toast, setToast] = useState<{ tone: 'ok' | 'warn' | 'bad'; text: string } | null>(null)

  const nav = (v: string) => { setView(v); setToast(null) }
  const pending = (c: Client) => c.invoices
    .map((i) => (i.no === 'F-0118' ? { ...i, balance: i.balance - paid } : i))
    .filter((i) => i.balance > 0)
  const all = CLIENTS.flatMap(pending)
  const between = (from: number, to: number) => sum(all.filter((i) => i.days >= from && i.days <= to))
  const first = HOTEL.invoices[0]
  const owed = pending(HOTEL)

  const show = (c: Client) => {
    setOpen(open === c.id ? '' : c.id)
    if (c.id === 'hotel') { setSeen(true); setToast({ tone: 'ok', text: 'Es quien más debe vencido. Su factura más vieja lleva 42 días.' }) }
    else setToast({ tone: 'warn', text: c.id === 'cafe' ? 'Está vencido, pero otro cliente debe más.' : 'Está al día: vence en 8 días.' })
  }

  const collect = () => {
    if (amount <= 0) { setToast({ tone: 'bad', text: 'El monto debe ser mayor que cero.' }); return }
    if (amount > first.balance) { setToast({ tone: 'bad', text: `El monto es mayor que el saldo de la factura (${rd(first.balance)}).` }); return }
    if (!method) { setToast({ tone: 'bad', text: 'Elija la forma de pago.' }); return }
    setPaid(amount)
    setToast({ tone: 'ok', text: amount === first.balance ? `${first.no} queda pagada.` : `Abono registrado. A ${first.no} le quedan ${rd(first.balance - amount)}.` })
  }

  return (
    <DemoShell steps={STEPS} done={[seen, paid > 0, sent, called]} company="Suplidora Barrancolí" user="Elisa Mora · cobros" nav={NAV} active={view} onNav={nav} onRestart={onRestart} onContact={onContact}
      doneCopy="El abono bajó el saldo, el recordatorio salió con lo que queda y la llamada quedó preparada.">
      <header className="erpw-head">
        <div><p className="aops-mono">Cobros · al 23/12/2026</p><h3>{view}</h3></div>
      </header>
      {toast && <Toast tone={toast.tone}>{toast.text}</Toast>}

      {view === 'Por cobrar' && (
        <>
          <dl className="cob-ages">
            <div><dt>Al día</dt><dd>{rd(sum(all.filter((i) => i.days <= 0)))}</dd></div>
            <div><dt>1 a 30 días</dt><dd>{rd(between(1, 30))}</dd></div>
            <div><dt>31 a 60 días</dt><dd className="late">{rd(between(31, 60))}</dd></div>
            <div><dt>Más de 60</dt><dd>{rd(between(61, 9999))}</dd></div>
          </dl>
          <ul className="legal-findings">
            {CLIENTS.map((c) => {
              const list = pending(c)
              const late = list.filter((i) => i.days > 0)
              return (
                <li key={c.id} className={open === c.id ? 'open' : ''}>
                  <button className="legal-finding" type="button" aria-expanded={open === c.id} onClick={() => show(c)}>
                    <b>{c.name}</b>
                    <span className={`erpw-tag ${late.length ? 'warn' : 'ok'}`}>{late.length ? `${rd(sum(late))} vencido` : 'Al día'}</span>
                  </button>
                  {open === c.id && (
                    <div className="legal-detail">
                      {list.map((i) => <p key={i.no}><b>{i.no}</b> · {rd(i.balance)} · {i.days > 0 ? `${i.days} días vencida` : `vence el ${i.due}`}</p>)}
                    </div>
                  )}
                </li>
              )
            })}
          </ul>
        </>
      )}

      {view === 'Cobro' && (
        <div className="erpw-card">
          <p className="aops-mono">{first.no} · {HOTEL.name}</p>
          <p className="erpw-big">Saldo: {rd(first.balance - paid)}</p>
          {paid > 0 ? <div><span className="erpw-tag ok">Cobro registrado · {rd(paid)} · {method}</span></div> : (
            <>
              <label className="erpw-field"><span>Monto recibido</span><input className="erpw-input" type="number" min={1} value={amount} onChange={(e) => setAmount(Math.max(0, Number(e.target.value) || 0))} /></label>
              <label className="erpw-field"><span>Forma de pago</span><select value={method} onChange={(e) => setMethod(e.target.value)}><option value="">Elija la forma</option>{METHODS.map((m) => <option key={m}>{m}</option>)}</select></label>
              <button className="erpw-btn" type="button" onClick={collect}>Registrar cobro</button>
            </>
          )}
        </div>
      )}

      {view === 'Recordatorio' && (!paid ? <p className="erpw-soft erpw-lead">Registre primero el abono: así el correo sale con el saldo correcto.</p> : (
        <div className="erpw-card">
          <p className="aops-mono">Para: {HOTEL.email}</p>
          <p>Estimado cliente: le recordamos las facturas pendientes:</p>
          <ul className="cob-mail">
            {owed.map((i) => <li key={i.no}>{i.no} · vence {i.due} · saldo {rd(i.balance)}</li>)}
          </ul>
          {sent ? <div><span className="erpw-tag ok">Recordatorio enviado (simulado)</span></div> : (
            <button className="erpw-btn" type="button" onClick={() => { setSent(true); setToast({ tone: 'ok', text: `Recordatorio por ${rd(sum(owed))}. Es una demo: no salió ningún correo.` }) }}>Enviar recordatorio</button>
          )}
        </div>
      ))}

      {view === 'Llamada' && (
        <div className="erpw-card">
          <p className="aops-mono">{CAFE.name} · sin correo en su ficha</p>
          <p className="erpw-big">Debe {rd(sum(CAFE.invoices))}</p>
          {called ? (
            <ul className="cob-mail">
              <li>Una factura vencida: {CAFE.invoices[0].no}, con {CAFE.invoices[0].days} días de atraso.</li>
              <li>Qué decirle: confirmar que la recibió y acordar la fecha de pago.</li>
              <li>Qué pedirle: un correo para los próximos recordatorios.</li>
            </ul>
          ) : (
            <button className="erpw-btn" type="button" onClick={() => { setCalled(true); setToast({ tone: 'ok', text: 'El Asistente resumió la cuenta. La llamada la hace usted.' }) }}>Preparar la llamada</button>
          )}
        </div>
      )}
    </DemoShell>
  )
}
