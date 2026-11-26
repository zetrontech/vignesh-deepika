import { list, get, del } from '@vercel/blob'
import { timingSafeEqual } from 'node:crypto'

// GET /api/rsvp-list — all responses (admin only, header x-admin-key).
// DELETE /api/rsvp-list?id=rsvp/<id>.json — remove one response.
const ACCESS = process.env.BLOB_ACCESS || 'private'

function authed(req) {
  const want = process.env.ADMIN_PASSCODE || ''
  const got = String(req.headers['x-admin-key'] || '')
  if (!want) return false
  const a = Buffer.from(got)
  const b = Buffer.from(want)
  return a.length === b.length && timingSafeEqual(a, b)
}

async function readEntry(blob) {
  const r = await get(blob.pathname, { access: ACCESS, useCache: false })
  if (!r || r.statusCode !== 200) return null
  const data = JSON.parse(await new Response(r.stream).text())
  return { id: blob.pathname, ...data }
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  if (!authed(req)) {
    await new Promise((r) => setTimeout(r, 600)) // slow down guessing
    return res.status(401).json({ error: 'Wrong passcode.' })
  }
  try {
    if (req.method === 'DELETE') {
      const id = String(req.query.id || '')
      if (!/^rsvp\/[\w-]+\.json$/.test(id)) return res.status(400).json({ error: 'Bad id' })
      await del(id)
      return res.status(200).json({ ok: true })
    }
    if (req.method !== 'GET') {
      res.setHeader('Allow', 'GET, DELETE')
      return res.status(405).json({ error: 'Method not allowed' })
    }
    const blobs = []
    let cursor
    do {
      const page = await list({ prefix: 'rsvp/', cursor, limit: 1000 })
      blobs.push(...page.blobs)
      cursor = page.hasMore ? page.cursor : undefined
    } while (cursor)
    const entries = []
    for (let i = 0; i < blobs.length; i += 25) {
      const chunk = await Promise.all(blobs.slice(i, i + 25).map((b) => readEntry(b).catch(() => null)))
      entries.push(...chunk.filter(Boolean))
    }
    entries.sort((a, b) => (a.at < b.at ? 1 : -1))
    return res.status(200).json({ entries })
  } catch (err) {
    console.error('rsvp list failed', err)
    return res.status(500).json({ error: 'Could not load responses.' })
  }
}
