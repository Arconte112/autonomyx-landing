import { renderToString } from 'react-dom/server'
import App from './App'
import './styles.css'

export { sitePages } from './sitePages'
export { AUTOMATA_META } from './AutomataPage'
export { erpSectors, ERP_HEADLINE } from './ErpSectorPage'

export function render(path = '/') {
  return renderToString(<App path={path} />)
}
