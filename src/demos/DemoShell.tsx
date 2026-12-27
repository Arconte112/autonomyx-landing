import type { ReactNode } from 'react'

/*
 * Marco común de las demos de escritorio del ERP (constructoras, ferreterías, laboratorios):
 * a la izquierda los pasos del recorrido (como la demo del despacho), a la derecha una ventana
 * del ERP con su menú. Todo corre en el navegador con datos ficticios.
 */

export type DemoStep = { title: string; copy: string }

export const money = (value: number, currency = 'US$') =>
  `${currency} ${value.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`

export function DemoShell({ steps, done, company, user, nav, active, onNav, onRestart, onContact, doneCopy, brand, custom = false, label = custom ? 'Ejemplo de flujo a medida' : 'Demo del ERP', children }: {
  steps: DemoStep[]
  done: boolean[]
  company: string
  user: string
  nav: string[]
  active: string
  onNav: (item: string) => void
  onRestart: () => void
  onContact: () => void
  doneCopy: string
  /** Nombre del producto cuando la demo no es del ERP; sin él va el logotipo de Automata. */
  brand?: string
  label?: string
  /** La demo enseña pasos que no existen en el producto: se rotula como ejemplo de flujo a medida. */
  custom?: boolean
  children: ReactNode
}) {
  const current = done.findIndex((d) => !d)
  const allDone = current === -1
  return (
    <div className="dd-demo erpw-demo">
      <ol className="dd-steps" aria-label="Recorrido">
        {steps.map((step, i) => (
          <li key={step.title} className={done[i] ? 'done' : i === current ? 'now' : ''}>
            <span className="dd-step-n aops-mono">{done[i] ? '✓' : String(i + 1).padStart(2, '0')}</span>
            <span><b>{step.title}</b><span className="dd-step-copy">{step.copy}</span></span>
          </li>
        ))}
        {allDone && (
          <li className="dd-steps-done">
            <b>Recorrido completo.</b>
            <span className="dd-step-copy">{doneCopy}</span>
            <button className="dd-btn dd-btn-dark" type="button" onClick={onContact}>Agendar una demostración de 20 minutos <span aria-hidden="true">→</span></button>
          </li>
        )}
        <li className="dd-steps-foot">
          <button className="dd-link" type="button" onClick={onRestart}>Empezar de nuevo</button>
        </li>
      </ol>

      <div className="erpw" role="region" aria-label={`${label} · ${company} (datos ficticios)`}>
        <aside className="erpw-side">
          <p className="erpw-brand">{brand ? <span className="erpw-brand-text">{brand}</span> : <img src="/brand/automata/automata-logo-white.svg" alt="Automata" width={96} height={20} />}</p>
          <nav className="erpw-nav" aria-label="Módulos">
            {nav.map((item) => (
              <button key={item} type="button" className={item === active ? 'on' : ''} aria-current={item === active ? 'page' : undefined} onClick={() => onNav(item)}>{item}</button>
            ))}
          </nav>
          <p className="erpw-user"><b>{user}</b><span>{company}</span></p>
        </aside>
        <div className="erpw-main">
          {children}
          <p className="erpw-foot aops-mono">{custom ? 'Ejemplo de flujo a medida' : 'Ejemplo interactivo'} · datos ficticios</p>
        </div>
      </div>
    </div>
  )
}

export function Toast({ tone, children }: { tone: 'ok' | 'warn' | 'bad'; children: ReactNode }) {
  return <p className={`erpw-toast ${tone}`} role="status">{children}</p>
}
