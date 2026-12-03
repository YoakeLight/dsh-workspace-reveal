import { spawn } from 'node:child_process'
import { statSync } from 'node:fs'
import { isAbsolute } from 'node:path'

export const inject = ['webServer', 'connection']

const ROUTE = '/dsh-workspace-reveal/reveal'

const send = (res, status, body) => res.writeHead(status, {
  'content-type': 'application/json; charset=utf-8',
}).end(JSON.stringify(body))

async function handle(ctx, req, res) {
  const rejection = Reflect.get(ctx, 'connection').requestRejection(req)
  if (rejection !== undefined) {
    res.writeHead(rejection)
    res.end()
    return
  }
  if (req.method !== 'POST' || req.headers['x-dsh-workspace-reveal'] !== '1') return send(res, 400, { error: 'bad-request' })
  let text = ''
  try {
    for await (const chunk of req) {
      text += chunk
      if (text.length > 4096) return send(res, 400, { error: 'bad-request' })
    }
  } catch { return send(res, 400, { error: 'bad-request' }) }
  let body
  try { body = JSON.parse(text) } catch { return send(res, 400, { error: 'bad-request' }) }
  const path = body && body.path
  let stat
  try { stat = typeof path === 'string' && isAbsolute(path) ? statSync(path) : undefined } catch { stat = undefined }
  if (stat === undefined || !stat.isDirectory()) return send(res, 400, { error: 'bad-path' })
  try {
    const child = spawn('explorer.exe', [path], { detached: true, stdio: 'ignore' })
    const failure = await new Promise((resolve) => {
      child.once('error', resolve)
      child.once('spawn', () => resolve(undefined))
    })
    if (failure !== undefined) return send(res, 500, { error: 'spawn-failed', detail: failure.message })
    child.unref()
  } catch (error) {
    return send(res, 500, { error: 'spawn-failed', detail: error.message })
  }
  send(res, 200, { ok: true })
}

export function apply(ctx) {
  ctx.effect(() => ctx.webServer.register({ kind: 'exact', path: ROUTE, handler: (req, res) => handle(ctx, req, res) }), 'workspace-reveal: route')
}