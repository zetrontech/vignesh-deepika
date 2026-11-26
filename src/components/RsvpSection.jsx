import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, FlowerLotus, CheckCircle } from '@phosphor-icons/react'
import Reveal from './Reveal'
import { couple } from '../data'

const DONE_KEY = 'vd-rsvp-done'

// "Guest Wishes and Message" — RSVP form; responses are private to the couple (see /admin).
export default function RsvpSection() {
  const [name, setName] = useState('')
  const [attending, setAttending] = useState('')
  const [message, setMessage] = useState('')
  const [website, setWebsite] = useState('') // honeypot
  const [status, setStatus] = useState(() => {
    try {
      return localStorage.getItem(DONE_KEY) ? 'done' : 'idle'
    } catch {
      return 'idle'
    }
  })
  const [error, setError] = useState('')
  const [sentAnswer, setSentAnswer] = useState(() => {
    try {
      return localStorage.getItem(DONE_KEY) || ''
    } catch {
      return ''
    }
  })

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    if (name.trim().length < 2) return setError('Please enter your name.')
    if (!attending) return setError('Please let us know if you will be attending.')
    setStatus('sending')
    try {
      const r = await fetch('/api/rsvp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, attending, message, website }),
      })
      const data = await r.json().catch(() => ({}))
      if (!r.ok) throw new Error(data.error || 'Something went wrong. Please try again.')
      try {
        localStorage.setItem(DONE_KEY, attending)
      } catch {}
      setSentAnswer(attending)
      setStatus('done')
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.')
      setStatus('idle')
    }
  }

  const again = () => {
    try {
      localStorage.removeItem(DONE_KEY)
    } catch {}
    setName('')
    setAttending('')
    setMessage('')
    setStatus('idle')
  }

  return (
    <section className="rsvp" id="rsvp">
      <Reveal className="rsvp-head">
        <p className="rsvp-kicker">
          <i>✦</i> Your presence is a blessing <i>✦</i>
        </p>
        <h2>Guest Wishes and Message</h2>
        <p className="rsvp-intro">Please let us know if you&rsquo;ll be joining us, and leave a wish if you cannot attend.</p>
      </Reveal>

      <Reveal className="rsvp-card">
        <AnimatePresence mode="wait" initial={false}>
          {status === 'done' ? (
            <motion.div
              key="thanks"
              className="rsvp-thanks"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
            >
              <CheckCircle size={44} weight="thin" />
              <h3>Thank you{sentAnswer === 'yes' ? ', see you there!' : ' for your wishes'}</h3>
              <p>
                {sentAnswer === 'yes'
                  ? `${couple.groom} & ${couple.bride} can't wait to celebrate with you.`
                  : `Your blessings mean the world to ${couple.groom} & ${couple.bride}.`}
              </p>
              <button type="button" className="rsvp-again" onClick={again}>
                Send another response
              </button>
            </motion.div>
          ) : (
            <motion.form
              key="form"
              onSubmit={submit}
              noValidate
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
            >
              <label className="rsvp-label" htmlFor="rsvp-name">
                Name of the person <em>*</em>
              </label>
              <input
                id="rsvp-name"
                className="rsvp-input"
                type="text"
                autoComplete="name"
                placeholder="Enter your name"
                maxLength={80}
                value={name}
                onChange={(e) => {
                  setName(e.target.value)
                  setError('')
                }}
              />

              <div className="rsvp-hp" aria-hidden="true">
                <label>
                  Website
                  <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
                </label>
              </div>

              <fieldset className="rsvp-choice">
                <legend className="rsvp-label">
                  Will you be attending? <em>*</em>
                </legend>
                {[
                  ['yes', "Yes, I'll attend"],
                  ['no', "No, I can't attend"],
                ].map(([v, label]) => (
                  <label key={v} className={'rsvp-option ' + (attending === v ? 'is-on' : '')}>
                    <input type="radio" name="attending" value={v} checked={attending === v} onChange={() => {
                        setAttending(v)
                        setError('')
                      }} />
                    <span className="dot" aria-hidden="true" />
                    {label}
                  </label>
                ))}
              </fieldset>

              <AnimatePresence initial={false}>
                {attending && (
                  <motion.div
                    key="msg"
                    className="rsvp-msg"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                  >
                    <label className="rsvp-label" htmlFor="rsvp-message">
                      {attending === 'no' ? 'Leave a wish for the couple' : 'Your wishes for the couple'} <small>(optional)</small>
                    </label>
                    <textarea
                      id="rsvp-message"
                      className="rsvp-input"
                      rows={3}
                      maxLength={600}
                      placeholder="Write your blessings…"
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                    />
                  </motion.div>
                )}
              </AnimatePresence>

              {error && (
                <p className="rsvp-error" role="alert">
                  {error}
                </p>
              )}

              <button type="submit" className="rsvp-submit" disabled={status === 'sending'}>
                <span>{status === 'sending' ? 'Sending…' : 'Submit RSVP'}</span>
                <i className="rsvp-spark" aria-hidden="true">✿</i>
                <ArrowUpRight size={16} />
              </button>

              <p className="rsvp-private">
                <FlowerLotus size={15} />
                Your response and message are private and will only be visible to the couple.
              </p>
            </motion.form>
          )}
        </AnimatePresence>
      </Reveal>

      <a className="rsvp-admin-link" href="/admin">
        Family access · Admin
      </a>
    </section>
  )
}
