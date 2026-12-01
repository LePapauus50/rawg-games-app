// Plugin de Vite: atiende /api/rawg en desarrollo (npm run dev) y en npm run preview.
// Lee .env en el proceso de Node (servidor). Esas variables NO llegan al navegador,
// porque Vite solo expone al cliente las que empiezan por VITE_ y la clave no lo hace.
import { loadEnv } from 'vite'
import { handleRawgRequest } from './rawgProxy.js'

function queryFromUrl(rawUrl) {
  const url = new URL(rawUrl, 'http://localhost')
  const query = {}
  for (const name of new Set(url.searchParams.keys())) {
    const all = url.searchParams.getAll(name)
    query[name] = all.length === 1 ? all[0] : all
  }
  return query
}

export function rawgDevProxy() {
  let apiKey = ''

  const middleware = async (req, res) => {
    const result = await handleRawgRequest({
      method: req.method,
      query: queryFromUrl(req.url),
      apiKey,
    })
    res.statusCode = result.status
    res.setHeader('Content-Type', 'application/json; charset=utf-8')
    for (const [name, value] of Object.entries(result.headers)) res.setHeader(name, value)
    res.end(JSON.stringify(result.body))
  }

  return {
    name: 'rawg-dev-proxy',
    configResolved(config) {
      apiKey = loadEnv(config.mode, config.root, '').RAWG_API_KEY ?? ''
    },
    configureServer(server) {
      server.middlewares.use('/api/rawg', middleware)
    },
    configurePreviewServer(server) {
      server.middlewares.use('/api/rawg', middleware)
    },
  }
}
