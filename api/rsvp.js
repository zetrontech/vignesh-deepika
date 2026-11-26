import { put } from '@vercel/blob'
import { randomUUID } from 'node:crypto'

// POST /api/rsvp — stores one guest response as a private JSON blob.
const ACCESS = process.env.BLOB_ACCESS || 'private'
const oneLine = (v, n) => String(v ?? '').replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n)
const multiLine = (v, n) => String(v ?? '').replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000b-\u001f\u007f]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim().slice(0, n)

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ error: 'Method not allowed' })
  }
  let body = req.body
  if (typeof body === 'string') {
    try { body = JSON.parse(body) } catch { body = {} }
  }
  body = body || {}
  if (body.website) return res.status(200).json({ ok: true }) // honeypot: bots fill hidden fields

  const name = oneLine(body.name, 80)
  const attending = body.attending === 'yes' || body.attending === 'no' ? body.attending : ''
  const message = multiLine(body.message, 600)
  if (name.length < 2) return res.status(400).json({ error: 'Please enter your name.' })
  if (!attending) return res.status(400).json({ error: 'Please choose whether you will attend.' })

  const entry = { name, attending, message, at: new Date().toISOString() }
  const id = `${Date.now()}-${randomUUID().slice(0, 8)}`
  try {
    await put(`rsvp/${id}.json`, JSON.stringify(entry), {
      access: ACCESS,
      contentType: 'application/json',
      addRandomSuffix: false,
    })
  } catch (err) {
    console.error('rsvp save failed', err)
    return res.status(500).json({ error: 'Could not save right now. Please try again.' })
  }
  return res.status(200).json({ ok: true })
}
