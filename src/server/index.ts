import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { RPCHandler } from '@orpc/server/fetch'
import { router } from './router'
import path from 'path'

const isProduction = process.env.NODE_ENV === 'production'
const port = 5034

const app = new Hono()

// CORS for development
app.use('/api/*', cors())

// oRPC handler
const handler = new RPCHandler(router)

app.all('/api/rpc/*', async (c) => {
  const result = await handler.handle(c.req.raw, {
    prefix: '/api/rpc',
  })

  if (result.matched) {
    return result.response
  }

  return c.json({ error: 'Not found' }, 404)
})

async function startServer() {
  if (isProduction) {
    // Production: serve static files with Bun
    const clientPath = path.resolve(process.cwd(), 'dist/client')

    app.get('/*', async (c) => {
      const filePath = path.join(clientPath, c.req.path)
      const file = Bun.file(filePath)

      if (await file.exists()) {
        return new Response(file)
      }

      // SPA fallback
      const indexFile = Bun.file(path.join(clientPath, 'index.html'))
      return new Response(indexFile, {
        headers: { 'Content-Type': 'text/html' },
      })
    })

    console.log(`🚀 Production server running at http://localhost:${port}`)

    Bun.serve({
      fetch: app.fetch,
      port,
    })
  } else {
    // Development: integrate Vite dev server
    const { createServer: createViteServer } = await import('vite')

    const vite = await createViteServer({
      configFile: path.resolve(process.cwd(), 'vite.config.ts'),
      server: { middlewareMode: true },
      appType: 'spa',
    })

    Bun.serve({
      port,
      async fetch(req: Request) {
        const url = new URL(req.url)

        // API routes go directly to Hono - native Fetch, no conversion!
        if (url.pathname.startsWith('/api')) {
          return app.fetch(req)
        }

        // For Vite middleware, we need to bridge to Node's callback style
        return new Promise<Response>((resolve) => {
          const { IncomingMessage, ServerResponse } = require('http')
          const { Socket } = require('net')

          // Create a mock socket
          const socket = new Socket()

          // Create Node-style request from Fetch Request
          const nodeReq = new IncomingMessage(socket)
          nodeReq.method = req.method
          nodeReq.url = url.pathname + url.search
          nodeReq.headers = Object.fromEntries(req.headers.entries())

          // Push body if present
          if (req.body) {
            req.arrayBuffer().then((buffer: ArrayBuffer) => {
              nodeReq.push(Buffer.from(buffer))
              nodeReq.push(null)
            })
          } else {
            nodeReq.push(null)
          }

          // Create Node-style response that captures output
          const nodeRes = new ServerResponse(nodeReq)
          const chunks: Buffer[] = []

          nodeRes.write = (chunk: Buffer | string) => {
            chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk))
            return true
          }

          nodeRes.end = (chunk?: Buffer | string) => {
            if (chunk) {
              chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk))
            }

            const headers = new Headers()
            const rawHeaders = nodeRes.getHeaders()
            for (const [key, value] of Object.entries(rawHeaders)) {
              if (value) {
                headers.set(key, Array.isArray(value) ? value.join(', ') : String(value))
              }
            }

            resolve(
              new Response(Buffer.concat(chunks), {
                status: nodeRes.statusCode,
                headers,
              })
            )
          }

          vite.middlewares(nodeReq, nodeRes)
        })
      },
    })

    console.log(`🚀 Dev server running at http://localhost:${port}`)
  }
}

startServer()
