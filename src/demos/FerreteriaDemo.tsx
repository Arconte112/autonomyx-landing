import { useMemo, useState } from 'react'
import { DemoShell, money, Toast, type DemoStep } from './DemoShell'

/* Demo de ferreterías: datos ficticios (Ferretería Caoba, tres sucursales). */

const STEPS: DemoStep[] = [
  { title: 'Cotice entre miles de artículos', copy: 'En Cotización, busque «cemento» y «varilla» y añada los dos a la cotización de Remodelaciones Brito.' },
  { title: 'Resuelva la existencia', copy: 'A la varilla no le alcanza la existencia de la sucursal Centro: tómela de otra sucursal.' },
  { title: 'Pase la cotización a pedido', copy: 'Convierta la cotización en pedido. El cliente pasa de su límite de crédito: decida si se libera.' },
  { title: 'Programe la entrega', copy: 'En Entregas, asigne el camión y la fecha. Cada sucursal sabe qué despacha.' },
]

const NAV = ['Cotización', 'Existencias', 'Pedidos', 'Entregas']
const BRANCHES = ['Centro', 'Norte', 'Este'] as const
type Branch = (typeof BRANCHES)[number]

type Item = { sku: string; name: string; unit: string; price: number; stock: Record<Branch, number>; qty: number }
const CATALOG: Item[] = [
  { sku: 'CEM-42', name: 'Cemento gris tipo I, 42.5 kg', unit: 'funda', price: 520, stock: { Centro: 640, Norte: 310, Este: 180 }, qty: 60 },
  { sku: 'CEM-BL', name: 'Cemento blanco, 40 kg', unit: 'funda', price: 1150, stock: { Centro: 42, Norte: 18, Este: 9 }, qty: 5 },
  { sku: 'VAR-38', name: 'Varilla corrugada 3/8" x 20 pies', unit: 'unidad', price: 285, stock: { Centro: 90, Norte: 420, Este: 160 }, qty: 120 },
  { sku: 'VAR-12', name: 'Varilla corrugada 1/2" x 20 pies', unit: 'unidad', price: 495, stock: { Centro: 210, Norte: 180, Este: 75 }, qty: 40 },
  { sku: 'VAR-AL', name: 'Alambre dulce calibre 18', unit: 'rollo', price: 1890, stock: { Centro: 35, Norte: 22, Este: 14 }, qty: 4 },
  { sku: 'BLK-6', name: 'Block de 6 pulgadas', unit: 'unidad', price: 38, stock: { Centro: 5200, Norte: 3100, Este: 2400 }, qty: 800 },
  { sku: 'ARE-LV', name: 'Arena lavada', unit: 'metro', price: 1750, stock: { Centro: 60, Norte: 45, Este: 30 }, qty: 6 },
  { sku: 'GRA-34', name: 'Grava 3/4"', unit: 'metro', price: 1980, stock: { Centro: 40, Norte: 38, Este: 25 }, qty: 6 },
  { sku: 'TUB-PVC4', name: 'Tubo PVC sanitario 4" x 19 pies', unit: 'unidad', price: 960, stock: { Centro: 85, Norte: 60, Este: 40 }, qty: 10 },
  { sku: 'TUB-PVC1', name: 'Tubo PVC presión 1/2" x 19 pies', unit: 'unidad', price: 215, stock: { Centro: 300, Norte: 260, Este: 190 }, qty: 20 },
  { sku: 'PIN-AC5', name: 'Pintura acrílica blanca, cubeta 5 gal', unit: 'cubeta', price: 6450, stock: { Centro: 26, Norte: 31, Este: 12 }, qty: 3 },
  { sku: 'CAB-12', name: 'Cable THHN #12, rollo 100 m', unit: 'rollo', price: 4380, stock: { Centro: 48, Norte: 20, Este: 16 }, qty: 4 },
  { sku: 'ZIN-12', name: 'Plancha de zinc calibre 26, 12 pies', unit: 'unidad', price: 1290, stock: { Centro: 140, Norte: 95, Este: 60 }, qty: 30 },
  { sku: 'CLV-3', name: 'Clavo corriente 3"', unit: 'libra', price: 75, stock: { Centro: 900, Norte: 650, Este: 400 }, qty: 50 },
]
const TOTAL_SKUS = 4812
const CREDIT = { limit: 250000, balance: 212400 }

export function FerreteriaDemo({ onContact }: { onContact: () => void }) {
  const [run, setRun] = useState(0)
  return <Inner key={run} onContact={onContact} onRestart={() => setRun((r) => r + 1)} />
}

function Inner({ onContact, onRestart }: { onContact: () => void; onRestart: () => void }) {
  const [view, setView] = useState('Cotización')
  const [query, setQuery] = useState('')
  const [lines, setLines] = useState<{ sku: string; qty: number; from: Branch }[]>([])
  const [order, setOrder] = useState<'none' | 'retenido' | 'aprobado'>('none')
  const [delivery, setDelivery] = useState<{ truck: string; date: string } | null>(null)
  const [truck, setTruck] = useState('Camión 3 · Ruta Santo Domingo Este')
  const [date, setDate] = useState('Martes 8 dic, mañana')
  const [toast, setToast] = useState<{ tone: 'ok' | 'warn' | 'bad'; text: string } | null>(null)

  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    return q.length < 2 ? [] : CATALOG.filter((i) => i.name.toLowerCase().includes(q) || i.sku.toLowerCase().includes(q)).slice(0, 6)
  }, [query])
  const item = (sku: string) => CATALOG.find((i) => i.sku === sku)!
  const total = lines.reduce((sum, l) => sum + item(l.sku).price * l.qty, 0)
  const short = lines.filter((l) => item(l.sku).stock[l.from] < l.qty)
  const hasCement = lines.some((l) => l.sku.startsWith('CEM'))
  const hasRebar = lines.some((l) => l.sku.startsWith('VAR-38') || l.sku.startsWith('VAR-12'))
  const done = [hasCement && hasRebar, hasCement && hasRebar && short.length === 0, order === 'aprobado', Boolean(delivery)]
  const nav = (v: string) => { setView(v); setToast(null) }

  const add = (i: Item) => {
    if (lines.some((l) => l.sku === i.sku)) return
    setLines((ls) => [...ls, { sku: i.sku, qty: i.qty, from: 'Centro' }])
    setQuery('')
    const shortHere = i.stock.Centro < i.qty
    setToast(shortHere ? { tone: 'warn', text: `${i.name}: la sucursal Centro tiene ${i.stock.Centro} y la cotización pide ${i.qty}. Véalo en Existencias.` } : { tone: 'ok', text: `${i.name} añadido: ${i.qty} ${i.unit}.` })
  }

  const toOrder = () => {
    if (CREDIT.balance + total > CREDIT.limit) {
      setOrder('retenido')
      setToast({ tone: 'warn', text: `Pedido retenido por crédito: el cliente debe ${money(CREDIT.balance, 'RD$')} y con este pedido pasaría su límite de ${money(CREDIT.limit, 'RD$')}.` })
    } else {
      setOrder('aprobado')
    }
    setView('Pedidos')
  }

  return (
    <DemoShell custom steps={STEPS} done={done} company="Ferretería Caoba" user="Ramón Peña" nav={NAV} active={view} onNav={nav} onRestart={onRestart} onContact={onContact}
      doneCopy="La cotización pasó a pedido con la existencia de la sucursal correcta, el crédito lo decidió una persona y la entrega quedó en la ruta del camión.">
      <header className="erpw-head">
        <div><p className="aops-mono">Sucursal Centro · {TOTAL_SKUS.toLocaleString('en-US')} artículos activos</p><h3>{view}</h3></div>
      </header>
      {toast && <Toast tone={toast.tone}>{toast.text}</Toast>}

      {view === 'Cotización' && (
        <>
          <p className="erpw-soft erpw-lead">Cliente: <b>Remodelaciones Brito</b> · crédito a 30 días</p>
          <label className="erpw-field"><span>Buscar artículo por nombre o código</span>
            <input className="erpw-input" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Por ejemplo: cemento, varilla, PVC" disabled={order !== 'none'} />
          </label>
          {results.length > 0 && (
            <ul className="erpw-results">
              {results.map((i) => (
                <li key={i.sku}>
                  <button type="button" onClick={() => add(i)} disabled={lines.some((l) => l.sku === i.sku)}>
                    <span><b>{i.name}</b><small className="aops-mono">{i.sku} · Centro {i.stock.Centro} · Norte {i.stock.Norte} · Este {i.stock.Este}</small></span>
                    <span className="num">{money(i.price, 'RD$')}</span>
                  </button>
                </li>
              ))}
            </ul>
          )}
          <table className="erpw-table">
            <thead><tr><th>Artículo</th><th className="num">Cantidad</th><th>Sale de</th><th className="num">Importe</th></tr></thead>
            <tbody>
              {lines.length === 0 && <tr><td colSpan={4} className="erpw-empty">La cotización está vacía.</td></tr>}
              {lines.map((l) => {
                const i = item(l.sku)
                const lacking = i.stock[l.from] < l.qty
                return (
                  <tr key={l.sku} className={lacking ? 'over' : ''}>
                    <td>{i.name}</td><td className="num">{l.qty} {i.unit}</td><td>{l.from}{lacking ? ' · no alcanza' : ''}</td><td className="num">{money(i.price * l.qty, 'RD$')}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          <div className="erpw-actions erpw-total">
            <p className="erpw-big">{money(total, 'RD$')}</p>
            <button className="erpw-btn" type="button" disabled={!done[1] || order !== 'none'} onClick={toOrder}>Pasar a pedido</button>
          </div>
          {lines.length > 0 && short.length > 0 && <p className="erpw-soft">Antes de pasar a pedido, resuelva la existencia en <button className="erpw-inline" type="button" onClick={() => nav('Existencias')}>Existencias</button>.</p>}
        </>
      )}

      {view === 'Existencias' && (
        <>
          <p className="erpw-soft erpw-lead">Existencias de los artículos de la cotización en cada sucursal.</p>
          <table className="erpw-table">
            <thead><tr><th>Artículo</th><th className="num">Pide</th>{BRANCHES.map((b) => <th key={b} className="num">{b}</th>)}<th>Sale de</th></tr></thead>
            <tbody>
              {lines.length === 0 && <tr><td colSpan={6} className="erpw-empty">Añada artículos a la cotización.</td></tr>}
              {lines.map((l) => {
                const i = item(l.sku)
                return (
                  <tr key={l.sku}>
                    <td>{i.name}</td><td className="num">{l.qty}</td>
                    {BRANCHES.map((b) => <td key={b} className={`num${i.stock[b] < l.qty ? ' erpw-low' : ''}`}>{i.stock[b]}</td>)}
                    <td>
                      <select className="erpw-select" value={l.from} aria-label={`Sucursal de la que sale ${i.name}`} disabled={order !== 'none'}
                        onChange={(e) => {
                          const from = e.target.value as Branch
                          setLines((ls) => ls.map((x) => (x.sku === l.sku ? { ...x, from } : x)))
                          setToast(i.stock[from] >= l.qty ? { tone: 'ok', text: `${i.name} sale de la sucursal ${from}. El traslado a Centro lo registra una persona.` } : { tone: 'bad', text: `La sucursal ${from} tampoco tiene ${l.qty}.` })
                        }}>
                        {BRANCHES.map((b) => <option key={b} value={b}>{b}</option>)}
                      </select>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </>
      )}

      {view === 'Pedidos' && (
        order === 'none' ? <p className="erpw-soft erpw-lead">Todavía no hay pedido: páselo desde Cotización.</p> : (
          <div className="erpw-card">
            <p className="aops-mono">Pedido PV-2291 · Remodelaciones Brito</p>
            <p className="erpw-big">{money(total, 'RD$')}</p>
            <dl className="erpw-dl wide">
              <div><dt>Debe hoy</dt><dd>{money(CREDIT.balance, 'RD$')}</dd></div>
              <div><dt>Límite</dt><dd>{money(CREDIT.limit, 'RD$')}</dd></div>
              <div><dt>Con este pedido</dt><dd className={CREDIT.balance + total > CREDIT.limit ? 'erpw-red' : ''}>{money(CREDIT.balance + total, 'RD$')}</dd></div>
            </dl>
            {order === 'retenido' ? (
              <div className="erpw-actions">
                <button className="erpw-btn" type="button" onClick={() => { setOrder('aprobado'); setToast({ tone: 'ok', text: 'Crédito liberado por la gerencia, con su comentario. El pedido pasa a entregas.' }) }}>Liberar con autorización de gerencia</button>
                <button className="erpw-btn ghost" type="button" onClick={() => { setOrder('aprobado'); setToast({ tone: 'ok', text: 'Se registró un abono de RD$ 40,000. El cliente queda dentro de su límite y el pedido pasa a entregas.' }) }}>Registrar un abono</button>
              </div>
            ) : <span className="erpw-tag ok">Aprobado · listo para entregar</span>}
          </div>
        )
      )}

      {view === 'Entregas' && (
        order !== 'aprobado' ? <p className="erpw-soft erpw-lead">Las entregas se programan cuando el pedido está aprobado.</p> : (
          <>
            <table className="erpw-table">
              <thead><tr><th>Artículo</th><th className="num">Cantidad</th><th>Despacha</th></tr></thead>
              <tbody>{lines.map((l) => <tr key={l.sku}><td>{item(l.sku).name}</td><td className="num">{l.qty} {item(l.sku).unit}</td><td>Sucursal {l.from}{l.from !== 'Centro' ? ' → Centro' : ''}</td></tr>)}</tbody>
            </table>
            {delivery ? <Toast tone="ok">Entrega programada: {delivery.truck}, {delivery.date}. El chofer la ve en su ruta.</Toast> : (
              <div className="erpw-card">
                <label className="erpw-field"><span>Camión</span>
                  <select value={truck} onChange={(e) => setTruck(e.target.value)}>
                    <option>Camión 3 · Ruta Santo Domingo Este</option><option>Camión 5 · Ruta Norte</option><option>Recoge el cliente en Centro</option>
                  </select>
                </label>
                <label className="erpw-field"><span>Fecha</span>
                  <select value={date} onChange={(e) => setDate(e.target.value)}>
                    <option>Martes 8 dic, mañana</option><option>Martes 8 dic, tarde</option><option>Miércoles 9 dic, mañana</option>
                  </select>
                </label>
                <button className="erpw-btn" type="button" onClick={() => setDelivery({ truck, date })}>Programar la entrega</button>
              </div>
            )}
          </>
        )
      )}
    </DemoShell>
  )
}
