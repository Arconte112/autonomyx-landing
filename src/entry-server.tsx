import { renderToString } from 'react-dom/server'
import App from './App'
import './styles.css'

export { sitePages } from './sitePages'

export function render(path = '/') {
  return renderToString(<App path={path} />)
}
