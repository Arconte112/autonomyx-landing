import { existsSync } from 'node:fs'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const projectDirectory = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const distDirectory = path.join(projectDirectory, 'dist')
const indexPath = path.join(distDirectory, 'index.html')
const serverEntryPath = path.join(projectDirectory, 'tmp', 'ssr', 'entry-server.js')
const placeholder = '<div id="root"></div>'
const origin = 'https://autonomyxdr.com'

const [{ render, sitePages, AUTOMATA_META, erpSectors, ERP_HEADLINE }, template] = await Promise.all([
  import(pathToFileURL(serverEntryPath).href),
  readFile(indexPath, 'utf8'),
])

if (!template.includes(placeholder)) {
  throw new Error('Unable to find the root placeholder in the production HTML.')
}

const escapeHtml = (value) => value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const ldPattern = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/
const baseGraph = JSON.parse(template.match(ldPattern)[1])['@graph']
const organization = baseGraph.find((node) => node['@id'] === `${origin}/#organization`)
const website = baseGraph.find((node) => node['@id'] === `${origin}/#website`)

const replaceOnce = (html, pattern, value) => {
  if (!pattern.test(html)) throw new Error(`Pattern not found: ${pattern}`)
  return html.replace(pattern, () => value)
}

const pageHtml = (page) => {
  const url = `${origin}${page.path}`
  const crumbs = [
    { name: 'AUTONOMYX', item: `${origin}/` },
    ...page.crumbs.map((crumb) => ({ name: crumb.label, item: crumb.href ? `${origin}${crumb.href}` : url })),
  ]
  const graph = [
    organization,
    website,
    {
      '@type': 'WebPage',
      '@id': `${url}#webpage`,
      url,
      name: page.seoTitle,
      description: page.description,
      inLanguage: 'es-DO',
      ...(page.updated ? { dateModified: page.updated } : {}),
      isPartOf: { '@id': `${origin}/#website` },
      about: { '@id': `${origin}/#organization` },
      primaryImageOfPage: { '@type': 'ImageObject', url: `${origin}${page.heroImage}` },
      breadcrumb: { '@id': `${url}#breadcrumb` },
      mainEntity: { '@id': `${url}#service` },
    },
    {
      '@type': 'Service',
      '@id': `${url}#service`,
      name: page.service.name,
      serviceType: page.service.serviceType,
      description: page.description,
      url,
      image: `${origin}${page.heroImage}`,
      provider: { '@id': `${origin}/#organization` },
      areaServed: [
        { '@type': 'Country', name: 'República Dominicana' },
        { '@type': 'AdministrativeArea', name: 'América Latina' },
      ],
      audience: { '@type': 'BusinessAudience', audienceType: page.service.audience },
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${url}#breadcrumb`,
      itemListElement: crumbs.map((crumb, index) => ({ '@type': 'ListItem', position: index + 1, name: crumb.name, item: crumb.item })),
    },
    {
      '@type': 'FAQPage',
      '@id': `${url}#faq`,
      isPartOf: { '@id': `${url}#webpage` },
      mainEntity: page.faqs.map((faq) => ({ '@type': 'Question', name: faq.question, acceptedAnswer: { '@type': 'Answer', text: faq.answer } })),
    },
  ]

  return withMeta(page, graph)
}

const withMeta = (page, graph) => {
  const url = `${origin}${page.path}`
  let html = template
  html = replaceOnce(html, /<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(page.seoTitle)}</title>`)
  html = replaceOnce(html, /<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${escapeHtml(page.description)}" />`)
  html = replaceOnce(html, /<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${url}" />`)
  html = replaceOnce(html, /<link rel="alternate" hreflang="es-DO" href="[^"]*" \/>/, `<link rel="alternate" hreflang="es-DO" href="${url}" />`)
  html = replaceOnce(html, /<link rel="alternate" hreflang="x-default" href="[^"]*" \/>/, `<link rel="alternate" hreflang="x-default" href="${url}" />`)
  html = replaceOnce(html, /<meta property="og:url" content="[^"]*" \/>/, `<meta property="og:url" content="${url}" />`)
  html = replaceOnce(html, /<meta property="og:title" content="[^"]*" \/>/, `<meta property="og:title" content="${escapeHtml(page.socialTitle)}" />`)
  html = replaceOnce(html, /<meta property="og:description" content="[^"]*" \/>/, `<meta property="og:description" content="${escapeHtml(page.description)}" />`)
  html = replaceOnce(html, /<meta name="twitter:title" content="[^"]*" \/>/, `<meta name="twitter:title" content="${escapeHtml(page.socialTitle)}" />`)
  html = replaceOnce(html, /<meta name="twitter:description" content="[^"]*" \/>/, `<meta name="twitter:description" content="${escapeHtml(page.description)}" />`)
  // Imagen social: la versión JPG 1200x630 de public/og/ (WhatsApp, LinkedIn y correo no leen bien WebP).
  const sourceImage = page.image ?? page.heroImage
  const ogFile = sourceImage ? `/og/${path.basename(sourceImage).replace(/\.webp$/, '.jpg')}` : null
  const socialImage = ogFile && existsSync(path.join(distDirectory, ogFile)) ? ogFile : null
  if (socialImage) {
    html = replaceOnce(html, /<meta property="og:image" content="[^"]*" \/>/, `<meta property="og:image" content="${origin}${socialImage}" />`)
    html = replaceOnce(html, /<meta property="og:image:type" content="[^"]*" \/>\s*<meta property="og:image:width" content="[^"]*" \/>\s*<meta property="og:image:height" content="[^"]*" \/>/, `<meta property="og:image:type" content="image/jpeg" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />`)
    html = replaceOnce(html, /<meta property="og:image:alt" content="[^"]*" \/>/, `<meta property="og:image:alt" content="${escapeHtml(page.socialTitle)}" />`)
    html = replaceOnce(html, /<meta name="twitter:card" content="[^"]*" \/>/, '<meta name="twitter:card" content="summary_large_image" />')
    html = replaceOnce(html, /<meta name="twitter:image" content="[^"]*" \/>/, `<meta name="twitter:image" content="${origin}${socialImage}" />`)
  }
  html = replaceOnce(html, ldPattern, `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }, null, 2)}</script>`)
  return html.replace(placeholder, () => `<div id="root">${render(page.path)}</div>`)
}

await writeFile(indexPath, template.replace(placeholder, () => `<div id="root">${render('/')}</div>`))

for (const page of sitePages) {
  const directory = path.join(distDirectory, ...page.path.split('/').filter(Boolean))
  await mkdir(directory, { recursive: true })
  await writeFile(path.join(directory, 'index.html'), pageHtml(page))
}

const automataHtml = () => {
  const page = AUTOMATA_META
  const url = `${origin}${page.path}`
  const graph = [
    organization,
    website,
    {
      '@type': 'WebPage',
      '@id': `${url}#webpage`,
      url,
      name: page.seoTitle,
      description: page.description,
      inLanguage: 'es-DO',
      isPartOf: { '@id': `${origin}/#website` },
      about: { '@id': `${url}#software` },
      primaryImageOfPage: { '@type': 'ImageObject', url: `${origin}${page.image}` },
      breadcrumb: { '@id': `${url}#breadcrumb` },
      mainEntity: { '@id': `${url}#software` },
    },
    {
      '@type': 'SoftwareApplication',
      '@id': `${url}#software`,
      name: 'Automata',
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Web',
      description: page.description,
      url,
      image: `${origin}${page.image}`,
      publisher: { '@id': `${origin}/#organization` },
      offers: page.plans.map((plan) => ({
        '@type': 'Offer',
        name: plan.name,
        description: plan.audience,
        price: plan.price,
        priceCurrency: 'DOP',
        priceSpecification: { '@type': 'UnitPriceSpecification', price: plan.price, priceCurrency: 'DOP', unitText: 'MONTH', valueAddedTaxIncluded: false },
      })),
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${url}#breadcrumb`,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'AUTONOMYX', item: `${origin}/` },
        { '@type': 'ListItem', position: 2, name: 'Automata', item: url },
      ],
    },
  ]
  return withMeta(page, graph)
}

{
  const directory = path.join(distDirectory, ...AUTOMATA_META.path.split('/').filter(Boolean))
  await mkdir(directory, { recursive: true })
  await writeFile(path.join(directory, 'index.html'), automataHtml())
}

// Páginas de campaña por sector: el ERP de AUTONOMYX con la demo del sector.
for (const sector of erpSectors) {
  const url = `${origin}${sector.path}`
  const graph = [
    organization,
    website,
    {
      '@type': 'WebPage',
      '@id': `${url}#webpage`,
      url,
      name: sector.seoTitle,
      description: sector.description,
      inLanguage: 'es-DO',
      dateModified: sector.updated,
      isPartOf: { '@id': `${origin}/#website` },
      about: { '@id': `${url}#software` },
      primaryImageOfPage: { '@type': 'ImageObject', url: `${origin}${sector.image}` },
      breadcrumb: { '@id': `${url}#breadcrumb` },
      mainEntity: { '@id': `${url}#software` },
    },
    {
      '@type': 'SoftwareApplication',
      '@id': `${url}#software`,
      name: `ERP de AUTONOMYX para ${sector.label.toLowerCase()}`,
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Web, Android',
      description: `${sector.headline ?? ERP_HEADLINE} ${sector.description}`,
      url,
      image: `${origin}${sector.image}`,
      publisher: { '@id': `${origin}/#organization` },
      audience: { '@type': 'BusinessAudience', audienceType: sector.label },
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${url}#breadcrumb`,
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'AUTONOMYX', item: `${origin}/` },
        { '@type': 'ListItem', position: 2, name: `ERP para ${sector.label.toLowerCase()}`, item: url },
      ],
    },
    {
      '@type': 'FAQPage',
      '@id': `${url}#faq`,
      isPartOf: { '@id': `${url}#webpage` },
      mainEntity: sector.faqs.map((faq) => ({ '@type': 'Question', name: faq.question, acceptedAnswer: { '@type': 'Answer', text: faq.answer } })),
    },
  ]
  const directory = path.join(distDirectory, ...sector.path.split('/').filter(Boolean))
  await mkdir(directory, { recursive: true })
  await writeFile(path.join(directory, 'index.html'), withMeta(sector, graph))
}

console.log(`Prerendered the AUTONOMYX landing, ${sitePages.length} pages, Automata and ${erpSectors.length} ERP sector pages into dist/.`)
