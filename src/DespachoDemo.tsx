import { useCallback, useEffect, useRef, useState } from 'react'

/*
 * Demo interactiva del despacho: la app Despacho real corre en un iframe (public/demo-despacho) contra un
 * servidor simulado en el navegador, con datos ficticios. Esta parte pone el marco del teléfono, la hoja de
 * códigos que hace de lector, el interruptor de señal y los pasos del recorrido.
 */

// Cambie la versión aquí y en public/demo-despacho/index.html al cambiar la demo, para que nadie vea una copia vieja.
const DEMO_SRC = '/demo-despacho/index.html?v=2'
const RUTA = 41

type Linea = { product_id: number; producto: string; pedido: number; escaneado: number; empaque?: { nombre: string; factor: number } }
type Cliente = { picking_id: number; cliente: string; orden: number; prep: string; bultos: number; cargados: number[]; cargado: boolean; productos: number[]; lineas: Linea[] }
type Paquete = { lote: { cerrado: boolean; ruta: string }; clientes: Cliente[] }
type Producto = { id: number; nombre: string; cod: string; emp: string; factor: number; codEmp: string; conLote: boolean }
type Demo = {
  onRender?: (s: AppState) => void
  abrirHoja?: () => void
  escanear?: (codigo: string) => void
  efectivo?: (id: number) => Paquete | null
  pendientes?: () => number
  setOffline?: (off: boolean) => void
  catalogo?: { productos: Producto[]; lotes: { id: number; name: string; pid: number; vence: string }[] }
  otroBulto?: string
  otroCliente?: string
  detergenteDisponible?: number
}
type AppState = { msg: string | null; ok: boolean | null; vista: string; tab: string; activo: number | null; lote: number | null; conn: string; sheet: { faltan?: unknown[] } | null; paquetes: Record<string, unknown>; eventos: { datos: { tipo: string; ok: boolean } }[] }
type DemoWindow = Window & { AXD_DEMO?: Demo; __axd?: AppState }

type Snap = { msg: string | null; ok: boolean; vista: string; tab: string; activo: number | null; enLote: boolean; conn: string; sheet: boolean; faltan: boolean; bajado: boolean; pend: number; paq: Paquete | null }
type Code = { code: string; title: string; detail: string; done?: boolean; reject?: boolean }
type Group = { title: string; codes: Code[]; compact?: boolean }
type Sheet = { hint: string; groups: Group[] }

const STEPS = [
  { title: 'Baje el trabajo de hoy', copy: 'Toque «Bajar el trabajo de hoy». Es lo único que pide señal antes de empezar.' },
  { title: 'Prepare un pedido escaneando', copy: 'Abra la ruta y escanee los productos de un cliente con la hoja de códigos.' },
  { title: 'Escanee algo que no va', copy: 'Pruebe un código de «Para probar un rechazo»: el teléfono lo rechaza y dice por qué.' },
  { title: 'Trabaje sin señal', copy: 'Apague la señal, siga escaneando y vuelva a encenderla: lo guardado sube solo.' },
  { title: 'Cargue el camión', copy: 'En Cargar, escanee los bultos cliente por cliente. Lo último que se entrega sube primero.' },
  { title: 'Cierre con las diferencias', copy: 'En Cierre revise faltantes y rechazos, y cierre el despacho.' },
]

const EMPTY: Snap = { msg: null, ok: true, vista: 'inicio', tab: 'prep', activo: null, enLote: false, conn: 'on', sheet: false, faltan: false, bajado: false, pend: 0, paq: null }

function bars(code: string) {
  let x = 0
  const out: { x: number; w: number }[] = []
  for (let i = 0; i < code.length; i++) {
    const c = code.charCodeAt(i)
    const ws = [1 + (c % 3), 1 + ((c >> 2) % 2), 1 + ((c >> 1) % 3)]
    ws.forEach((w, k) => {
      if (k % 2 === 0) out.push({ x, w })
      x += w + 1
    })
  }
  return { out, width: x }
}

function Barcode({ code }: { code: string }) {
  const { out, width } = bars(code)
  return (
    <svg className="dd-bars" viewBox={`0 0 ${width} 24`} preserveAspectRatio="none" aria-hidden="true">
      {out.map((b, i) => <rect key={i} x={b.x} y={0} width={b.w} height={24} />)}
    </svg>
  )
}

function buildSheet(s: Snap, demo: Demo | undefined): Sheet {
  const groups: Group[] = []
  if (!s.bajado) return { hint: 'Toque «Bajar el trabajo de hoy» en el teléfono.', groups }
  if (s.vista === 'listo') return { hint: 'Toque «Ir al despacho de hoy» en el teléfono.', groups }
  if (!s.enLote || !s.paq) return { hint: 'Abra «Ruta Este · La Romana» en el teléfono.', groups }
  const paq = s.paq
  const catalogo = demo?.catalogo
  const prod = (id: number) => catalogo?.productos.find((p) => p.id === id)
  if (s.sheet) return { hint: s.faltan ? 'Elija el motivo de lo que falta, confirme los bultos y toque «Terminar».' : 'Confirme los bultos que salen y toque «Terminar».', groups }
  if (s.tab === 'prep') {
    const c = paq.clientes.find((x) => x.picking_id === s.activo)
    if (!c) return { hint: 'Elija en el teléfono el cliente que va a preparar.', groups }
    if (c.prep !== 'pendiente') return { hint: `${c.cliente} ya está preparado. Elija el siguiente cliente.`, groups }
    const codes: Code[] = []
    let sinExistencia = false
    for (const l of c.lineas) {
      const p = prod(l.product_id)
      if (!p) continue
      let resta = l.pedido - l.escaneado
      if (p.id === 106 && demo?.detergenteDisponible !== undefined) {
        const queda = demo.detergenteDisponible - l.escaneado
        if (resta > 0 && queda <= 0) { sinExistencia = true; continue }
        resta = Math.min(resta, queda)
      }
      if (resta <= 0) continue
      if (resta >= p.factor) codes.push({ code: p.codEmp, title: p.nombre, detail: `${p.emp} de ${p.factor}` })
      else codes.push({ code: p.cod, title: p.nombre, detail: 'Unidad' })
    }
    if (codes.length) groups.push({ title: `Pedido de ${c.cliente}`, codes })
    const rechazos: Code[] = []
    const otro = paq.clientes.find((o) => o.picking_id !== c.picking_id && o.productos.some((id) => !c.productos.includes(id)))
    const ajeno = otro && otro.productos.find((id) => !c.productos.includes(id))
    const pa = ajeno ? prod(ajeno) : undefined
    if (pa) rechazos.push({ code: pa.codEmp, title: pa.nombre, detail: 'De otro pedido', reject: true })
    if (c.productos.includes(103)) {
      const vencido = catalogo?.lotes.find((l) => l.pid === 103 && new Date(l.vence + 'Z') < new Date())
      if (vencido) rechazos.push({ code: vencido.name, title: 'Leche evaporada 315 g', detail: `Lote ${vencido.name} · vencido`, reject: true })
    }
    if (rechazos.length) groups.push({ title: 'Para probar un rechazo', codes: rechazos })
    const hint = codes.length
      ? 'Toque un código para escanearlo. La caja suma la caja completa.'
      : sinExistencia
        ? 'En el almacén no queda más detergente. Toque «Terminar cliente»: el teléfono le pide el motivo de lo que falta.'
        : 'Pedido completo. Toque «Terminar cliente» en el teléfono.'
    return { hint, groups }
  }
  if (s.tab === 'carga') {
    const lista = paq.clientes.filter((c) => c.prep === 'hecho' && c.bultos).sort((a, b) => b.orden - a.orden)
    for (const c of lista) {
      groups.push({
        title: c.cliente,
        compact: true,
        codes: Array.from({ length: c.bultos }, (_, k) => ({ code: `AXB${c.picking_id}-${k + 1}`, title: `Bulto ${k + 1} de ${c.bultos}`, detail: c.cliente, done: c.cargados.includes(k + 1) })),
      })
    }
    if (demo?.otroBulto) groups.push({ title: 'Para probar un rechazo', codes: [{ code: demo.otroBulto, title: 'Bulto de otra ruta', detail: demo.otroCliente || '', reject: true }] })
    const pendientes = paq.clientes.filter((c) => c.prep === 'pendiente').length
    const hint = !lista.length
      ? 'Todavía no hay clientes preparados.'
      : pendientes
        ? `Escanee las etiquetas en el orden de la lista. Faltan ${pendientes} ${pendientes === 1 ? 'cliente' : 'clientes'} por preparar.`
        : 'Escanee las etiquetas en el orden de la lista: lo último que se entrega sube primero.'
    return { hint, groups }
  }
  return { hint: paq.lote.cerrado ? 'Despacho cerrado: lo cargado queda listo para facturar.' : 'Revise el cierre y toque «Cerrar despacho». Cerrar necesita señal.', groups }
}

export function DespachoDemo({ onContact }: { onContact: () => void }) {
  const frame = useRef<HTMLIFrameElement>(null)
  const [snap, setSnap] = useState<Snap>(EMPTY)
  const [offline, setOffline] = useState(false)
  const [done, setDone] = useState<boolean[]>(() => STEPS.map(() => false))
  const [sheetOpen, setSheetOpen] = useState(false)
  const [open, setOpen] = useState(false)
  const [run, setRun] = useState(0)
  const offlineWork = useRef(false)
  const pending = useRef(0)

  const demo = () => (frame.current?.contentWindow as DemoWindow | null)?.AXD_DEMO

  const read = useCallback((s: AppState) => {
    const d = demo()
    if (!d || !s) return
    const bajado = Boolean(s.paquetes && s.paquetes[RUTA])
    const paq = bajado && d.efectivo ? d.efectivo(RUTA) : null
    const pend = d.pendientes ? d.pendientes() : 0
    const next: Snap = { msg: s.msg, ok: Boolean(s.ok), vista: s.vista, tab: s.tab, activo: s.activo, enLote: s.vista === 'lote' && s.lote === RUTA, conn: s.conn, sheet: Boolean(s.sheet), faltan: Boolean(s.sheet && s.sheet.faltan && s.sheet.faltan.length), bajado, pend, paq }
    if (s.conn === 'off' && pend > 0) offlineWork.current = true
    pending.current = pend
    setSnap(next)
    setDone((prev) => {
      const now = [
        bajado,
        Boolean(paq && paq.clientes.some((c) => c.picking_id !== 504 && c.prep !== 'pendiente')),
        (s.eventos || []).some((e) => e.datos.tipo === 'escaneo' && !e.datos.ok),
        offlineWork.current && pend === 0 && s.conn !== 'off',
        Boolean(paq && !paq.clientes.some((c) => c.prep === 'pendiente') && paq.clientes.filter((c) => c.prep === 'hecho' && c.bultos).every((c) => c.cargado)),
        Boolean(paq && paq.lote.cerrado),
      ]
      const merged = prev.map((v, i) => v || now[i])
      return merged.some((v, i) => v !== prev[i]) ? merged : prev
    })
  }, [])

  const attach = useCallback(() => {
    const w = frame.current?.contentWindow as DemoWindow | null
    if (!w || !w.AXD_DEMO) return
    w.AXD_DEMO.onRender = (s) => read(s)
    w.AXD_DEMO.abrirHoja = () => setSheetOpen(true)
    if (w.__axd) read(w.__axd)
  }, [read])

  useEffect(() => {
    // Si el iframe cargó antes de que React hidratara la página.
    const w = frame.current?.contentWindow as DemoWindow | null
    if (w?.document.readyState === 'complete') attach()
  }, [attach, run])

  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    window.addEventListener('keydown', onKey)
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', onKey) }
  }, [open])

  const toggleSignal = () => {
    const off = !offline
    setOffline(off)
    demo()?.setOffline?.(off)
  }
  const scan = (code: string) => demo()?.escanear?.(code)
  const restart = () => {
    offlineWork.current = false
    setOffline(false)
    setDone(STEPS.map(() => false))
    setSnap(EMPTY)
    setSheetOpen(false)
    setRun((n) => n + 1)
  }

  const sheet = buildSheet(snap, demo())
  // En el teléfono, la hoja se aparta sola cuando ya no queda nada que escanear, para tocar «Terminar» o «Cerrar».
  const nothingToScan = !sheet.groups.some((g) => g.codes.some((c) => !c.reject && !c.done))
  useEffect(() => {
    if (nothingToScan) setSheetOpen(false)
  }, [nothingToScan])
  const current = done.findIndex((v) => !v)
  const allDone = current === -1

  const signal = (
    <button className={offline ? 'dd-signal off' : 'dd-signal'} type="button" role="switch" aria-checked={!offline} onClick={toggleSignal}>
      <span className="dd-switch" aria-hidden="true"><i /></span>
      <span className="dd-signal-text"><span className="aops-mono">Señal del almacén</span><b>{offline ? 'Sin señal' : 'Con señal'}</b></span>
    </button>
  )

  const codes = (
    <div className="dd-codes-body">
      {snap.msg && <p className={snap.ok ? 'dd-last ok' : 'dd-last bad'} role="status">{snap.msg}</p>}
      <p className="dd-hint">{sheet.hint}</p>
      {sheet.groups.map((g) => (
        <div className="dd-group" key={g.title}>
          <p className="aops-mono dd-group-title">{g.title}</p>
          <div className={g.compact ? 'dd-grid compact' : 'dd-grid'}>
            {g.codes.map((c) => (
              <button key={c.code} type="button" className={`dd-code${c.reject ? ' reject' : ''}${c.done ? ' done' : ''}`} onClick={() => scan(c.code)} disabled={c.done} aria-label={`Escanear ${c.title}, ${c.detail}, código ${c.code}`}>
                <Barcode code={c.code} />
                <span className="dd-code-num">{c.code}</span>
                {g.compact ? <span className="dd-code-detail">{c.done ? 'Cargado' : c.title}</span> : <>
                  <span className="dd-code-title">{c.title}</span>
                  <span className="dd-code-detail">{c.done ? 'Cargado' : c.detail}</span>
                </>}
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  )

  return (
    <div className="dd-demo">
      <div className="dd-launch">
        <button className="dd-btn dd-btn-dark" type="button" onClick={() => setOpen(true)}>Abrir la demo <span aria-hidden="true">→</span></button>
        <p className="aops-note">Pantalla completa · toque los códigos para escanear</p>
      </div>

      <ol className="dd-steps" aria-label="Recorrido">
        {STEPS.map((step, i) => (
          <li key={step.title} className={done[i] ? 'done' : i === current ? 'now' : ''}>
            <span className="dd-step-n aops-mono">{done[i] ? '✓' : String(i + 1).padStart(2, '0')}</span>
            <span><b>{step.title}</b><span className="dd-step-copy">{step.copy}</span></span>
          </li>
        ))}
        {allDone && (
          <li className="dd-steps-done">
            <b>Recorrido completo.</b>
            <span className="dd-step-copy">El camión salió con lo que se cargó, y la oficina sabe qué faltó y por qué.</span>
            <button className="dd-btn dd-btn-dark" type="button" onClick={onContact}>Agendar una demostración de 20 minutos <span aria-hidden="true">→</span></button>
          </li>
        )}
        <li className="dd-steps-foot">
          {signal}
          <button className="dd-link" type="button" onClick={restart}>Empezar de nuevo</button>
        </li>
      </ol>

      <div className={open ? 'dd-stage open' : 'dd-stage'} role={open ? 'dialog' : undefined} aria-modal={open ? true : undefined} aria-label="Demo del despacho">
        <div className="dd-mbar">
          <span className="aops-mono">Demo · datos ficticios</span>
          {signal}
          <button className="dd-x" type="button" onClick={() => setOpen(false)} aria-label="Cerrar la demo">×</button>
        </div>
        <div className="dd-phone">
          <iframe key={run} ref={frame} src={DEMO_SRC} title="App Despacho con datos ficticios" onLoad={attach} />
          <img className="dd-phone-brand" src="/brand/automata/automata-logo-white.svg" alt="Automata" width={77} height={16} />
        </div>
        <div className="dd-mfoot">
          <button className="dd-btn dd-btn-light" type="button" onClick={() => setSheetOpen((v) => !v)} aria-expanded={sheetOpen}>{sheetOpen ? 'Ocultar códigos' : 'Hoja de códigos'}</button>
          {allDone
            ? <button className="dd-btn dd-btn-ghost dd-mcta" type="button" onClick={() => { setOpen(false); onContact() }}>Agendar una demostración de 20 minutos <span aria-hidden="true">→</span></button>
            : <span className="dd-mstep">{`Paso ${current + 1} de ${STEPS.length} · ${STEPS[current].title}`}</span>}
        </div>
        <aside className={sheetOpen ? 'dd-codes open' : 'dd-codes'} aria-label="Hoja de códigos">
          <div className="dd-codes-head">
            <div>
              <p className="aops-mono">Hoja de códigos</p>
              <p className="dd-codes-sub">Hace de lector: en el almacén se escanea con el lector o la cámara.</p>
            </div>
            <button className="dd-x dd-codes-x" type="button" onClick={() => setSheetOpen(false)} aria-label="Ocultar la hoja de códigos">×</button>
          </div>
          {codes}
        </aside>
      </div>
    </div>
  )
}
