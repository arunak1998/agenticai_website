import { renderToString } from 'react-dom/server'
import App from './App.jsx'

export { PAGE_PATHS, pageMeta } from './routes.js'

export const render = (path) => renderToString(<App path={path} />)
