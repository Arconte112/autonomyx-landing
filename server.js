import express from 'express'
import nodemailer from 'nodemailer'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const app = express()
const port = Number(process.env.PORT || 3000)
const smtpUser = process.env.ZOHO_SMTP_USER
const smtpPassword = process.env.ZOHO_SMTP_PASSWORD
const contactRecipient = process.env.CONTACT_TO_EMAIL || 'alejandro@autonomyxdr.com'
const __dirname = path.dirname(fileURLToPath(import.meta.url))
const distDirectory = path.join(__dirname, 'dist')

app.set('trust proxy', 1)
app.disable('x-powered-by')
app.use(express.json({ limit: '32kb' }))

const attempts = new Map()
const RATE_WINDOW_MS = 15 * 60 * 1000
const RATE_LIMIT = 5

function isRateLimited(ip) {
  const now = Date.now()
  const recent = (attempts.get(ip) || []).filter((timestamp) => now - timestamp < RATE_WINDOW_MS)
  recent.push(now)
  attempts.set(ip, recent)
  return recent.length > RATE_LIMIT
}

function clean(value, maxLength) {
  return typeof value === 'string' ? value.trim().slice(0, maxLength) : ''
}

function escapeHtml(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;')
}

function validateContact(body) {
  const contact = {
    name: clean(body.name, 100),
    company: clean(body.company, 120),
    email: clean(body.email, 254).toLowerCase(),
    phone: clean(body.phone, 50),
    message: clean(body.message, 3000),
    website: clean(body.website, 200),
    utmSource: clean(body.utmSource, 120),
    utmMedium: clean(body.utmMedium, 120),
    utmCampaign: clean(body.utmCampaign, 160),
    utmContent: clean(body.utmContent, 160),
    landingPage: clean(body.landingPage, 500),
    referrer: clean(body.referrer, 500),
  }
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

  if (contact.website) return { contact, honeypot: true }
  if (contact.name.length < 2) return { error: 'Escriba su nombre.' }
  if (!emailPattern.test(contact.email)) return { error: 'Escriba un correo válido.' }
  if (contact.message.length < 20) return { error: 'Cuéntenos un poco más sobre lo que necesita.' }

  return { contact }
}

const transporter = smtpUser && smtpPassword
  ? nodemailer.createTransport({
      host: process.env.ZOHO_SMTP_HOST || 'smtp.zoho.com',
      port: Number(process.env.ZOHO_SMTP_PORT || 465),
      secure: String(process.env.ZOHO_SMTP_PORT || 465) === '465',
      auth: { user: smtpUser, pass: smtpPassword },
    })
  : null

app.post('/api/contact', async (request, response) => {
  if (isRateLimited(request.ip || 'unknown')) {
    return response.status(429).json({ error: 'Ha enviado varias solicitudes. Inténtelo de nuevo en unos minutos.' })
  }

  const result = validateContact(request.body || {})
  if (result.honeypot) return response.status(200).json({ ok: true })
  if (result.error) return response.status(400).json({ error: result.error })
  if (!transporter) {
    console.error('Contact form SMTP credentials are not configured.')
    return response.status(503).json({ error: 'El formulario no está disponible en este momento.' })
  }

  const { contact } = result
  const companyLine = contact.company || 'No especificada'
  const phoneLine = contact.phone || 'No especificado'
  const attribution = [
    ['Fuente', contact.utmSource],
    ['Medio', contact.utmMedium],
    ['Campaña', contact.utmCampaign],
    ['Contenido', contact.utmContent],
    ['Página de llegada', contact.landingPage],
    ['Referente', contact.referrer],
  ].filter(([, value]) => value)
  const attributionText = attribution.length
    ? ['', 'Atribución:', ...attribution.map(([label, value]) => `${label}: ${value}`)]
    : []
  const attributionHtml = attribution.length
    ? `
      <div style="margin-top:24px;padding-top:20px;border-top:1px solid #ddd">
        <p style="margin:0 0 12px"><strong>Atribución:</strong></p>
        ${attribution.map(([label, value]) => `<p style="margin:6px 0"><strong>${escapeHtml(label)}:</strong> ${escapeHtml(value)}</p>`).join('')}
      </div>
    `
    : ''

  try {
    await transporter.sendMail({
      from: `AUTONOMYX Web <${smtpUser}>`,
      to: contactRecipient,
      replyTo: `${contact.name} <${contact.email}>`,
      subject: `Nueva consulta AUTONOMYX — ${contact.name}`,
      text: [
        'Nueva solicitud desde autonomyxdr.com',
        '',
        `Nombre: ${contact.name}`,
        `Empresa: ${companyLine}`,
        `Correo: ${contact.email}`,
        `Teléfono: ${phoneLine}`,
        ...attributionText,
        '',
        'Necesidad:',
        contact.message,
      ].join('\n'),
      html: `
        <div style="font-family:Arial,sans-serif;max-width:640px;margin:auto;color:#111">
          <div style="background:#080808;color:#fff;padding:24px 28px">
            <strong style="font-size:20px;letter-spacing:.08em">AUTONOMYX</strong>
            <p style="margin:8px 0 0;color:#bbb">Nueva solicitud desde autonomyxdr.com</p>
          </div>
          <div style="border:1px solid #ddd;border-top:0;padding:28px">
            <p><strong>Nombre:</strong> ${escapeHtml(contact.name)}</p>
            <p><strong>Empresa:</strong> ${escapeHtml(companyLine)}</p>
            <p><strong>Correo:</strong> <a href="mailto:${escapeHtml(contact.email)}">${escapeHtml(contact.email)}</a></p>
            <p><strong>Teléfono:</strong> ${escapeHtml(phoneLine)}</p>
            <p style="margin-top:24px"><strong>Necesidad:</strong></p>
            <p style="white-space:pre-wrap;line-height:1.6">${escapeHtml(contact.message)}</p>
            ${attributionHtml}
          </div>
        </div>
      `,
    })

    return response.status(200).json({ ok: true })
  } catch (error) {
    console.error('Unable to send contact email:', error?.message || error)
    return response.status(502).json({ error: 'No pudimos enviar su solicitud. Inténtelo nuevamente.' })
  }
})

app.get('/api/health', (_request, response) => {
  response.json({ ok: true, emailConfigured: Boolean(transporter) })
})

app.get('/index.html', (_request, response) => {
  response.redirect(301, '/')
})

app.get('/privacy.html', (_request, response) => {
  response.redirect(301, '/privacy')
})

app.get('/data-deletion.html', (_request, response) => {
  response.redirect(301, '/data-deletion')
})

app.get('/terms.html', (_request, response) => {
  response.redirect(301, '/terms')
})

// 12/12/2026: botón «Agendar una demostración de 20 minutos» de las /erp/. Cuenta el clic en el log
// (línea JSON con evento cta_calendario y la página) y lleva a la página de citas de Alejandro.
const BOOKING_URL = 'https://calendar.app.google/Lv8zhmf5eG3W6B3PA'
app.get('/ir/demostracion', (request, response) => {
  const page = typeof request.query.p === 'string' && /^[a-z0-9-]{1,40}$/.test(request.query.p) ? request.query.p : 'otra'
  const source = typeof request.query.o === 'string' && /^[a-z0-9_-]{1,30}$/.test(request.query.o) ? request.query.o : 'sin_dato'
  // 21/12/2026: los rastreadores también siguen este enlace. Un clic de persona llega como navegación
  // iniciada por el usuario (Sec-Fetch-User); lo demás se anota aparte. No se guarda la IP.
  const agent = String(request.get('user-agent') || '')
  const isBot = /bot|crawl|spider|slurp|preview|scan|monitor|headless|curl|python|wget|http-client|axios|node/i.test(agent)
  const person = !isBot && request.get('sec-fetch-mode') === 'navigate' && request.get('sec-fetch-user') === '?1'
  console.log(JSON.stringify({ event: 'cta_calendario', page, person, source, ...(person ? {} : { agent: agent.slice(0, 90) }), at: new Date().toISOString() }))
  response.setHeader('X-Robots-Tag', 'noindex, nofollow')
  response.setHeader('Cache-Control', 'no-store')
  response.redirect(302, BOOKING_URL)
})

// 5/12/2026: el ERP pasó de llamarse «Auto Ops» a «Automata». Las direcciones viejas redirigen.
app.get(/^\/auto-ops\/?$/, (_request, response) => {
  response.redirect(301, '/automata')
})

app.get(/^\/media\/auto-ops\/([a-z0-9.-]+)$/, (request, response) => {
  response.redirect(301, `/media/automata/${request.params[0].replace(/^auto-ops-/, 'automata-')}`)
})

app.use(express.static(distDirectory, {
  maxAge: '1h',
  index: false,
  redirect: false,
  setHeaders(response, filePath) {
    if (filePath.includes(`${path.sep}demo-despacho${path.sep}`)) {
      response.setHeader('X-Robots-Tag', 'noindex, nofollow')
      response.setHeader('Cache-Control', 'no-cache')
    }
    if (filePath.endsWith('llms.txt')) {
      response.setHeader('Content-Type', 'text/plain; charset=utf-8')
      response.setHeader('X-Robots-Tag', 'index, follow')
    }
  },
}))

app.get('/', (_request, response) => {
  response.setHeader('Content-Language', 'es-DO')
  response.setHeader('X-Robots-Tag', 'index, follow, max-image-preview:large, max-snippet:-1')
  response.sendFile(path.join(distDirectory, 'index.html'))
})

app.get('/privacy', (_request, response) => {
  response.setHeader('Content-Language', 'es-DO')
  response.setHeader('X-Robots-Tag', 'index, follow')
  response.sendFile(path.join(distDirectory, 'privacy.html'))
})

app.get('/data-deletion', (_request, response) => {
  response.setHeader('Content-Language', 'es-DO')
  response.setHeader('X-Robots-Tag', 'index, follow')
  response.sendFile(path.join(distDirectory, 'data-deletion.html'))
})

app.get('/terms', (_request, response) => {
  response.setHeader('Content-Language', 'es-DO')
  response.setHeader('X-Robots-Tag', 'index, follow')
  response.sendFile(path.join(distDirectory, 'terms.html'))
})

const sitePagePattern = /^\/[a-z0-9-]+(?:\/[a-z0-9-]+)?\/?$/

app.get(sitePagePattern, (request, response, next) => {
  const cleanPath = request.path.replace(/\/+$/, '')
  if (cleanPath !== request.path) return response.redirect(301, cleanPath)
  const filePath = path.join(distDirectory, ...cleanPath.split('/').filter(Boolean), 'index.html')
  if (!filePath.startsWith(distDirectory) || !fs.existsSync(filePath)) return next()
  response.setHeader('Content-Language', 'es-DO')
  response.setHeader('X-Robots-Tag', 'index, follow, max-image-preview:large, max-snippet:-1')
  return response.sendFile(filePath)
})

app.use((request, response, next) => {
  if ((request.method === 'GET' || request.method === 'HEAD') && request.accepts('html')) {
    response.setHeader('X-Robots-Tag', 'noindex, nofollow')
    return response.status(404).type('html').send('<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Página no encontrada | AUTONOMYX</title></head><body><main><h1>Página no encontrada</h1><p><a href="/">Volver a AUTONOMYX</a></p></main></body></html>')
  }
  return next()
})

app.listen(port, '0.0.0.0', () => {
  console.log(`AUTONOMYX landing listening on port ${port}`)
})
