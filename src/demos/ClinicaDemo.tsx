import { useState } from 'react'
import { DemoShell, money, Toast, type DemoStep } from './DemoShell'

/* Demo de clínicas: datos ficticios (Clínica Cayena, sus médicos, pacientes y la ARS son inventados). */

const STEPS: DemoStep[] = [
  { title: 'Dé la cita', copy: 'En Agenda, elija un horario libre de la Dra. Rosario para María Peña. Pruebe uno ocupado.' },
  { title: 'Admita con su ARS', copy: 'En Admisión, registre la ARS, el número de afiliado y la autorización de la sonografía.' },
  { title: 'Cobre a la ARS y al paciente', copy: 'En Caja, cobre al paciente su parte y mande la de la ARS a reclamación.' },
  { title: 'Descuente los insumos', copy: 'En Insumos, registre lo que usó la sonografía y pida lo que quedó bajo mínimo.' },
]

const NAV = ['Agenda', 'Admisión', 'Caja', 'Insumos']
const PATIENT = 'María Peña'
const DOCTOR = 'Dra. Rosario · Imágenes'
const ARS = 'ARS Solaz (ficticia)'

const SLOTS: { time: string; taken?: string }[] = [
  { time: '8:00', taken: 'Ocupado' },
  { time: '8:30' },
  { time: '9:00', taken: 'Ocupado' },
  { time: '9:30' },
  { time: '10:00', taken: 'Ocupado' },
  { time: '10:30' },
]

const SERVICES = [
  { name: 'Consulta de imágenes', price: 2500, coverage: 0.8 },
  { name: 'Sonografía abdominal', price: 4800, coverage: 0.7 },
]

type Supply = { name: string; unit: string; used: number; stock: number; min: number }
const SUPPLIES: Supply[] = [
  { name: 'Gel conductor, 250 ml', unit: 'frasco', used: 1, stock: 14, min: 6 },
  { name: 'Guantes de nitrilo, talla M', unit: 'par', used: 2, stock: 21, min: 20 },
  { name: 'Papel para camilla', unit: 'rollo', used: 1, stock: 9, min: 4 },
]

export function ClinicaDemo({ onContact }: { onContact: () => void }) {
  const [run, setRun] = useState(0)
  return <Inner key={run} onContact={onContact} onRestart={() => setRun((r) => r + 1)} />
}

function Inner({ onContact, onRestart }: { onContact: () => void; onRestart: () => void }) {
  const [view, setView] = useState('Agenda')
  const [slot, setSlot] = useState<string | null>(null)
  const [affiliate, setAffiliate] = useState('01-4487215')
  const [auth, setAuth] = useState('AUT-77310')
  const [admitted, setAdmitted] = useState(false)
  const [paid, setPaid] = useState(false)
  const [claimed, setClaimed] = useState(false)
  const [consumed, setConsumed] = useState(false)
  const [ordered, setOrdered] = useState(false)
  const [toast, setToast] = useState<{ tone: 'ok' | 'warn' | 'bad'; text: string } | null>(null)

  const total = SERVICES.reduce((s, x) => s + x.price, 0)
  const arsPart = SERVICES.reduce((s, x) => s + Math.round(x.price * x.coverage), 0)
  const patientPart = total - arsPart
  const done = [Boolean(slot), admitted, paid && claimed, consumed && ordered]
  const nav = (v: string) => { setView(v); setToast(null) }
  const low = SUPPLIES.filter((s) => s.stock - s.used < s.min)

  const pick = (time: string, taken?: string) => {
    if (slot) return
    if (taken) { setToast({ tone: 'bad', text: `${time} ya está ocupado: la agenda no da dos citas en el mismo horario.` }); return }
    setSlot(time)
    setToast({ tone: 'ok', text: `Cita de ${PATIENT} a las ${time} con la ${DOCTOR}. Le llega el recordatorio el día antes.` })
  }

  const admit = () => {
    if (!slot) { setToast({ tone: 'warn', text: 'Primero dé la cita en Agenda.' }); return }
    if (!affiliate.trim() || !auth.trim()) { setToast({ tone: 'bad', text: 'Falta el número de afiliado o la autorización de la ARS: la sonografía no se factura a la ARS sin ella.' }); return }
    setAdmitted(true)
    setToast({ tone: 'ok', text: `${PATIENT} admitida con ${ARS}, afiliado ${affiliate}, autorización ${auth}.` })
  }

  return (
    <DemoShell custom steps={STEPS} done={done} company="Clínica Cayena" user="Laura Céspedes" nav={NAV} active={view} onNav={nav} onRestart={onRestart} onContact={onContact}
      doneCopy="La cita no chocó con otra, la ARS quedó registrada con su autorización, cada quien pagó su parte y los insumos se descontaron solos.">
      <header className="erpw-head">
        <div><p className="aops-mono">Sede principal · martes 15 dic</p><h3>{view}</h3></div>
      </header>
      {toast && <Toast tone={toast.tone}>{toast.text}</Toast>}

      {view === 'Agenda' && (
        <>
          <p className="erpw-soft erpw-lead">{DOCTOR} · paciente: <b>{PATIENT}</b></p>
          <div className="erpw-slots">
            {SLOTS.map((s) => (
              <button key={s.time} type="button" className={`erpw-slot${s.taken ? ' taken' : ''}${slot === s.time ? ' sel' : ''}`} onClick={() => pick(s.time, s.taken)} aria-label={`${s.time}, ${s.taken ? 'ocupado' : slot === s.time ? 'su cita' : 'libre'}`}>
                <b>{s.time}</b><span>{s.taken ? 'Ocupado' : slot === s.time ? PATIENT : 'Libre'}</span>
              </button>
            ))}
          </div>
          {slot && <p className="erpw-soft">Siga en <button className="erpw-inline" type="button" onClick={() => nav('Admisión')}>Admisión</button> cuando llegue la paciente.</p>}
        </>
      )}

      {view === 'Admisión' && (
        !slot ? <p className="erpw-soft erpw-lead">No hay pacientes por admitir: dé la cita en Agenda.</p> : (
          <div className="erpw-card">
            <p className="aops-mono">{PATIENT} · cita {slot}</p>
            {admitted ? <span className="erpw-tag ok">Admitida · {ARS} · autorización {auth}</span> : (
              <>
                <label className="erpw-field"><span>ARS</span><select defaultValue={ARS}><option>{ARS}</option><option>Sin seguro (pago completo)</option></select></label>
                <label className="erpw-field"><span>Número de afiliado</span><input className="erpw-input" value={affiliate} onChange={(e) => setAffiliate(e.target.value)} /></label>
                <label className="erpw-field"><span>Autorización de la sonografía (la da la ARS)</span><input className="erpw-input" value={auth} onChange={(e) => setAuth(e.target.value)} /></label>
                <button className="erpw-btn" type="button" onClick={admit}>Admitir</button>
              </>
            )}
          </div>
        )
      )}

      {view === 'Caja' && (
        !admitted ? <p className="erpw-soft erpw-lead">La caja abre la factura cuando la paciente está admitida.</p> : (
          <>
            <table className="erpw-table">
              <thead><tr><th>Servicio</th><th className="num">Precio</th><th className="num">ARS</th><th className="num">Paciente</th></tr></thead>
              <tbody>
                {SERVICES.map((s) => (
                  <tr key={s.name}><td>{s.name}</td><td className="num">{money(s.price, 'RD$')}</td><td className="num">{money(Math.round(s.price * s.coverage), 'RD$')}</td><td className="num">{money(s.price - Math.round(s.price * s.coverage), 'RD$')}</td></tr>
                ))}
              </tbody>
            </table>
            <div className="erpw-actions erpw-total">
              <p className="erpw-big">{money(patientPart, 'RD$')} <small className="erpw-soft">paga la paciente</small></p>
              <button className="erpw-btn" type="button" disabled={paid} onClick={() => { setPaid(true); setToast({ tone: 'ok', text: `Cobrados ${money(patientPart, 'RD$')} a ${PATIENT}. Su factura queda lista.` }) }}>{paid ? 'Cobrado' : 'Cobrar a la paciente'}</button>
              <button className="erpw-btn ghost" type="button" disabled={claimed} onClick={() => { setClaimed(true); setToast({ tone: 'ok', text: `${money(arsPart, 'RD$')} van a la reclamación de ${ARS} con la autorización ${auth}. Queda pendiente hasta que la ARS pague.` }) }}>{claimed ? 'En reclamación' : 'Enviar a reclamación'}</button>
            </div>
          </>
        )
      )}

      {view === 'Insumos' && (
        <>
          <p className="erpw-soft erpw-lead">Insumos de la sonografía de {PATIENT}</p>
          <table className="erpw-table">
            <thead><tr><th>Insumo</th><th className="num">Usó</th><th className="num">Queda</th><th className="num">Mínimo</th></tr></thead>
            <tbody>
              {SUPPLIES.map((s) => {
                const left = consumed ? s.stock - s.used : s.stock
                return <tr key={s.name} className={consumed && left < s.min ? 'over' : ''}><td>{s.name}</td><td className="num">{s.used} {s.unit}</td><td className="num">{left}</td><td className="num">{s.min}</td></tr>
              })}
            </tbody>
          </table>
          <div className="erpw-actions">
            <button className="erpw-btn" type="button" disabled={consumed || !paid} onClick={() => { setConsumed(true); setToast({ tone: 'warn', text: `Consumo registrado. ${low.map((s) => s.name).join(', ')} quedó bajo su mínimo.` }) }}>Registrar consumo</button>
            <button className="erpw-btn ghost" type="button" disabled={!consumed || ordered} onClick={() => { setOrdered(true); setToast({ tone: 'ok', text: 'Solicitud de compra creada para reponer los guantes. Compras la aprueba.' }) }}>{ordered ? 'Solicitud creada' : 'Pedir reposición'}</button>
          </div>
          {!paid && <p className="erpw-soft">El consumo se registra después de atender y cobrar: siga los pasos en orden.</p>}
        </>
      )}
    </DemoShell>
  )
}
