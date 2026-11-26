import { useCallback, useEffect, useMemo, useState } from 'react'
import { DownloadSimple, FlowerLotus, LockKey, SignOut, Trash, ArrowsClockwise } from '@phosphor-icons/react'
import { couple } from '../data'

const KEY = 'vd-admin-key'

// /admin — passcode-protected list of RSVP responses for the couple and family.
export default function AdminPage() {
  const [pass, setPass] = useState(() => sessionStorage.getItem(KEY) || '')
  const [input, setInput] = useState('')
  const [entries, setEntries] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [filter, setFilter] = useState('all')

  const load = useCallback(async (key) => {
    setLoading(true)
    setError('')
    try {
      const r = await fetch('/api/rsvp-list', { headers: { 'x-admin-key': key } })
      const data = await r.json().catch(() => ({}))
      if (r.status === 401) {
        sessionStorage.removeItem(KEY)
        setPass('')
        throw new Error('That passcode is not right.')
      }
      if (!r.ok) throw new Error(data.error || 'Could not load responses.')
      sessionStorage.setItem(KEY, key)
      setPass(key)
      setEntries(data.entries || [])
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    document.title = `RSVP responses · ${couple.groom} & ${couple.bride}`
    if (pass) load(pass)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const remove = async (id) => {
    if (!window.confirm('Delete this response?')) return
    const r = await fetch('/api/rsvp-list?id=' + encodeURIComponent(id), { method: 'DELETE', headers: { 'x-admin-key': pass } })
    if (r.ok) setEntries((list) => list.filter((e) => e.id !== id))
  }

  const stats = useMemo(() => {
    const list = entries || []
    return { all: list.length, yes: list.filter((e) => e.attending === 'yes').length, no: list.filter((e) => e.attending === 'no').length }
  }, [entries])

  const shown = (entries || []).filter((e) => filter === 'all' || e.attending === filter)

  const csv = () => {
    const q = (s) => '"' + String(s ?? '').replace(/"/g, '""') + '"'
    const rows = [['Name', 'Attending', 'Message', 'Submitted (IST)']].concat(
      (entries || []).map((e) => [e.name, e.attending === 'yes' ? 'Yes' : 'No', e.message, fmt(e.at)]),
    )
    const blob = new Blob(['﻿' + rows.map((r) => r.map(q).join(',')).join('\r\n')], { type: 'text/csv' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'vignesh-deepika-rsvp.csv'
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
  }

  if (!pass || entries === null) {
    return (
      <main className="admin admin-login">
        <form
          className="admin-card"
          onSubmit={(e) => {
            e.preventDefault()
            if (input.trim()) load(input.trim())
          }}
        >
          <LockKey size={36} weight="thin" />
          <p className="script">Family access</p>
          <h1>
            {couple.groom} <i>&amp;</i> {couple.bride}
          </h1>
          <p className="admin-sub">Enter the passcode to see guest responses and wishes.</p>
          <input
            className="rsvp-input"
            type="password"
            autoComplete="current-password"
            placeholder="Passcode"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            autoFocus
          />
          {error && <p className="rsvp-error">{error}</p>}
          <button className="rsvp-submit" disabled={loading}>
            <span>{loading ? 'Checking…' : 'Open responses'}</span>
          </button>
          <a className="rsvp-admin-link" href="/">
            ← Back to the invitation
          </a>
        </form>
      </main>
    )
  }

  return (
    <main className="admin">
      <header className="admin-top">
        <div>
          <p className="script">Guest wishes</p>
          <h1>
            {couple.groom} <i>&amp;</i> {couple.bride}
          </h1>
        </div>
        <div className="admin-actions">
          <button onClick={() => load(pass)} title="Refresh">
            <ArrowsClockwise size={18} /> <span>Refresh</span>
          </button>
          <button onClick={csv} title="Download CSV">
            <DownloadSimple size={18} /> <span>CSV</span>
          </button>
          <button
            onClick={() => {
              sessionStorage.removeItem(KEY)
              setPass('')
              setEntries(null)
            }}
            title="Lock"
          >
            <SignOut size={18} /> <span>Lock</span>
          </button>
        </div>
      </header>

      <div className="admin-stats">
        {[
          ['all', 'Responses', stats.all],
          ['yes', 'Attending', stats.yes],
          ['no', 'Not attending', stats.no],
        ].map(([k, label, n]) => (
          <button key={k} className={'admin-stat ' + (filter === k ? 'is-on' : '')} onClick={() => setFilter(k)}>
            <b>{n}</b>
            <span>{label}</span>
          </button>
        ))}
      </div>

      {error && <p className="rsvp-error">{error}</p>}
      {shown.length === 0 ? (
        <p className="admin-empty">
          <FlowerLotus size={28} weight="thin" />
          No responses yet.
        </p>
      ) : (
        <ul className="admin-list">
          {shown.map((e) => (
            <li key={e.id} className="admin-item">
              <div className="admin-item-top">
                <b>{e.name}</b>
                <span className={'pill ' + e.attending}>{e.attending === 'yes' ? 'Attending' : 'Not attending'}</span>
              </div>
              {e.message && <p className="admin-msg">{e.message}</p>}
              <div className="admin-item-foot">
                <time>{fmt(e.at)}</time>
                <button onClick={() => remove(e.id)} aria-label={'Delete response from ' + e.name}>
                  <Trash size={15} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}

function fmt(iso) {
  try {
    return new Date(iso).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' })
  } catch {
    return iso
  }
}
