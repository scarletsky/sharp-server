import { serve } from '@hono/node-server'
import app from './index'

const port = process.env.PORT || 3000

console.log(`🚀 Sharp Server running on http://localhost:${port}`)

serve({
  fetch: app.fetch,
  port: Number(port),
})
