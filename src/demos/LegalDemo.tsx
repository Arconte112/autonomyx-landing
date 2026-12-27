import { useRef, useState } from 'react'
import { DemoShell, Toast, type DemoStep } from './DemoShell'

/*
 * Demo del sector legal: bufete, partes, contrato y criterios inventados.
 * Los hallazgos citan solo el contrato de ejemplo y los criterios del bufete ficticio; no se citan leyes.
 * La demo no recibe archivos: «Subir» carga el contrato de ejemplo.
 */

const STEPS: DemoStep[] = [
  { title: 'Suba el contrato', copy: 'En Revisión, suba el contrato de ejemplo.' },
  { title: 'Compruebe una cita', copy: 'Abra un hallazgo y vea la cláusula marcada en el contrato.' },
  { title: 'Acepte o descarte', copy: 'Decida los cuatro hallazgos. Uno no tiene fuente y se marca como tal.' },
  { title: 'Valide el análisis', copy: 'En Análisis, revise lo que aceptó y valídelo.' },
]

const NAV = ['Revisión', 'Análisis', 'Registro']
const USER = 'Lic. Elena Marte'

const CLAUSES = [
  { id: 'Primera', title: 'Objeto', text: 'LA PROVEEDORA dará mantenimiento a los equipos de refrigeración de LA CLIENTE en sus tres locales.' },
  { id: 'Segunda', title: 'Duración', text: 'Este contrato dura doce (12) meses y se renueva por períodos iguales, salvo aviso escrito con noventa (90) días de antelación.' },
  { id: 'Tercera', title: 'Precio', text: 'El precio es de RD$ 85,000 mensuales. LA PROVEEDORA podrá ajustarlo en cualquier momento mediante simple notificación.' },
  { id: 'Cuarta', title: 'Responsabilidad', text: 'LA PROVEEDORA no responderá por daños de ningún tipo, aun cuando los causen sus propios técnicos.' },
  { id: 'Quinta', title: 'Confidencialidad', text: 'Las partes mantendrán en reserva la información que reciban por este contrato.' },
]

type Finding = { title: string; risk: 'Alto' | 'Medio' | 'Sin fuente'; clause: string; why: string; quote?: string; rule?: string }
const FINDINGS: Finding[] = [
  { title: 'El precio cambia sin acuerdo', risk: 'Alto', clause: 'Tercera', why: 'La proveedora puede subir el precio cuando quiera, sin aprobación de la clienta.', quote: 'podrá ajustarlo en cualquier momento mediante simple notificación', rule: 'Criterio 3.2: «Todo ajuste de precio requiere acuerdo escrito».' },
  { title: 'La proveedora no responde por daños', risk: 'Alto', clause: 'Cuarta', why: 'Excluye toda responsabilidad, incluso por lo que hagan sus técnicos.', quote: 'no responderá por daños de ningún tipo', rule: 'Criterio 4.1: «No aceptar exclusión total de responsabilidad».' },
  { title: 'Aviso largo para no renovar', risk: 'Medio', clause: 'Segunda', why: 'Si la clienta no avisa tres meses antes, queda atada otro año.', quote: 'salvo aviso escrito con noventa (90) días de antelación', rule: 'Criterio 2.1: «Aviso de no renovación de 30 días como máximo».' },
  { title: 'El precio podría estar alto', risk: 'Sin fuente', clause: 'Tercera', why: 'Ni el contrato ni los criterios del bufete traen un precio de referencia. Verifíquelo antes de usarlo.' },
]

type Decision = 'aceptado' | 'descartado'
const tone = (risk: Finding['risk']) => (risk === 'Alto' ? 'bad' : risk === 'Medio' ? 'warn' : '')

export function LegalDemo({ onContact }: { onContact: () => void }) {
  const [run, setRun] = useState(0)
  return <Inner key={run} onContact={onContact} onRestart={() => setRun((r) => r + 1)} />
}

function Inner({ onContact, onRestart }: { onContact: () => void; onRestart: () => void }) {
  const [view, setView] = useState('Revisión')
  const [uploaded, setUploaded] = useState(false)
  const [open, setOpen] = useState<number | null>(null)
  const [checked, setChecked] = useState(false)
  const [decisions, setDecisions] = useState<(Decision | null)[]>(FINDINGS.map(() => null))
  const [validated, setValidated] = useState(false)
  const [log, setLog] = useState<string[]>([])
  const [toast, setToast] = useState<{ tone: 'ok' | 'warn' | 'bad'; text: string } | null>(null)
  const paper = useRef<HTMLDivElement>(null)

  const decided = decisions.every(Boolean)
  const accepted = FINDINGS.filter((_, i) => decisions[i] === 'aceptado')
  const done = [uploaded, checked, decided, validated]
  const nav = (v: string) => { setView(v); setToast(null) }
  const note = (text: string) => setLog((l) => [...l, text])
  const current = open === null ? null : FINDINGS[open]

  const upload = () => {
    setUploaded(true)
    note('Subió «Contrato de mantenimiento.pdf»')
    setToast({ tone: 'ok', text: 'Contrato leído: 5 cláusulas y 4 hallazgos. Uno no tiene fuente.' })
  }

  const show = (i: number) => {
    if (open === i) { setOpen(null); return }
    setOpen(i)
    setToast(null)
    if (FINDINGS[i].quote) setChecked(true)
    // Mueve solo el papel del contrato, nunca la página.
    const box = paper.current
    const clause = box?.querySelector<HTMLElement>(`[data-clause="${FINDINGS[i].clause}"]`)
    if (box && clause) box.scrollTop = clause.offsetTop - box.offsetTop - 12
  }

  const decide = (i: number, d: Decision) => {
    const next = decisions.map((v, j) => (j === i ? d : v))
    setDecisions(next)
    note(`${d === 'aceptado' ? 'Aceptó' : 'Descartó'} «${FINDINGS[i].title}»`)
    setOpen(null)
    if (next.every(Boolean)) setToast({ tone: 'ok', text: 'Los cuatro hallazgos tienen su decisión. Siga en Análisis.' })
    else if (d === 'aceptado' && !FINDINGS[i].quote) setToast({ tone: 'warn', text: 'Aceptado. En el análisis sale marcado «Sin fuente».' })
    else setToast(null)
  }

  const undo = (i: number) => {
    setDecisions((all) => all.map((v, j) => (j === i ? null : v)))
    note(`Reabrió «${FINDINGS[i].title}»`)
    setToast(null)
  }

  return (
    <DemoShell custom steps={STEPS} done={done} company="Bufete Flamboyán (ficticio)" user={USER} nav={NAV} active={view} onNav={nav} onRestart={onRestart} onContact={onContact}
      brand="Asistente jurídico" label="Demo del asistente jurídico"
      doneCopy="Cada hallazgo llevó su cita, lo que no tenía fuente quedó marcado y la decisión fue del abogado.">
      <header className="erpw-head">
        <div><p className="aops-mono">Asunto 118 · Comercial Almácigo, la clienta (ficticia)</p><h3>{view}</h3></div>
      </header>
      {toast && <Toast tone={toast.tone}>{toast.text}</Toast>}

      {view === 'Revisión' && (!uploaded ? (
        <div className="legal-drop">
          <b>Contrato de mantenimiento.pdf</b>
          <span className="erpw-soft">Contrato de ejemplo. Esta demo no recibe archivos suyos.</span>
          <button className="erpw-btn" type="button" onClick={upload}>Subir contrato</button>
        </div>
      ) : (
        <div className="legal-split">
          <ul className="legal-findings" aria-label="Hallazgos">
            {FINDINGS.map((f, i) => (
              <li key={f.title} className={open === i ? 'open' : ''}>
                <button className="legal-finding" type="button" aria-expanded={open === i} onClick={() => show(i)}>
                  <span><b>{f.title}</b><small className="erpw-sub">Cláusula {f.clause}</small></span>
                  {decisions[i]
                    ? <span className={`erpw-tag ${decisions[i] === 'aceptado' ? 'ok' : ''}`}>{decisions[i] === 'aceptado' ? 'Aceptado' : 'Descartado'}</span>
                    : <span className={`erpw-tag ${tone(f.risk)}`}>{f.risk}</span>}
                </button>
                {open === i && (
                  <div className="legal-detail">
                    <p>{f.why}</p>
                    {f.quote ? (
                      <ul className="legal-sources" aria-label="Fuentes">
                        <li><b>Contrato, cláusula {f.clause}</b>«{f.quote}»</li>
                        <li><b>Criterios del bufete</b>{f.rule}</li>
                      </ul>
                    ) : <p className="legal-nosource">Sin fuente que lo sostenga</p>}
                    <div className="erpw-actions">
                      {decisions[i] ? (!validated && <button className="erpw-btn ghost sm" type="button" onClick={() => undo(i)}>Cambiar decisión</button>) : <>
                        <button className="erpw-btn sm" type="button" onClick={() => decide(i, 'aceptado')}>Aceptar</button>
                        <button className="erpw-btn ghost sm" type="button" onClick={() => decide(i, 'descartado')}>Descartar</button>
                      </>}
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
          <div className="legal-paper" ref={paper} tabIndex={0} role="region" aria-label="Contrato de ejemplo">
            <p className="legal-paper-title">Contrato de mantenimiento</p>
            {CLAUSES.map((c) => {
              const on = current?.clause === c.id
              const at = on && current?.quote ? c.text.indexOf(current.quote) : -1
              const q = current?.quote ?? ''
              return (
                <p key={c.id} data-clause={c.id} className={on ? 'on' : ''}>
                  <b>{c.id}. {c.title}.</b> {at >= 0 ? <>{c.text.slice(0, at)}<mark>{q}</mark>{c.text.slice(at + q.length)}</> : c.text}
                </p>
              )
            })}
          </div>
        </div>
      ))}

      {view === 'Análisis' && (!decided ? (
        <p className="erpw-soft erpw-lead">El análisis se arma cuando cada hallazgo tiene su decisión: {decisions.filter(Boolean).length} de {FINDINGS.length}.</p>
      ) : (
        <>
          {accepted.length === 0 ? <p className="erpw-soft erpw-lead">Descartó todos los hallazgos: el análisis sale sin observaciones.</p> : (
            <ul className="legal-report">
              {accepted.map((f) => (
                <li key={f.title}>
                  <b>{f.title}</b>
                  <span>{f.why}</span>
                  {f.quote ? <small>Contrato, cláusula {f.clause} · {f.rule}</small> : <small><span className="erpw-tag warn">Sin fuente</span></small>}
                </li>
              ))}
            </ul>
          )}
          <p className="erpw-soft">Descartados: {FINDINGS.length - accepted.length}. Quedan en el registro.</p>
          <div className="erpw-actions">
            {validated ? <span className="erpw-tag ok">Validado por {USER}</span> : (
              <button className="erpw-btn" type="button" onClick={() => { setValidated(true); note('Validó el análisis'); setToast({ tone: 'ok', text: `Análisis validado por ${USER}. El criterio y la firma son del abogado.` }) }}>Validar análisis</button>
            )}
          </div>
        </>
      ))}

      {view === 'Registro' && (log.length === 0 ? <p className="erpw-soft erpw-lead">En este ejemplo, aquí queda lo que hace cada usuario en el asunto. El registro se define con cada firma.</p> : (
        <ul className="erpw-trace">
          {log.map((entry, i) => <li key={`${i}-${entry}`} className="ok"><b>{entry}</b><span>{USER} · Asunto 118</span></li>)}
        </ul>
      ))}
    </DemoShell>
  )
}
