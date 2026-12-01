// Función serverless de Vercel: GET /api/rawg?path=games&page=1
// La clave se lee de las variables de entorno del servidor (Vercel → Settings → Environment Variables).
import { handleRawgRequest } from '../server/rawgProxy.js'

export default async function handler(req, res) {
  const result = await handleRawgRequest({
    method: req.method,
    query: req.query,
    apiKey: process.env.RAWG_API_KEY,
  })
  for (const [name, value] of Object.entries(result.headers)) {
    res.setHeader(name, value)
  }
  res.status(result.status).json(result.body)
}
