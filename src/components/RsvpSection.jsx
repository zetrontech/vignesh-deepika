import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, FlowerLotus, CheckCircle } from '@phosphor-icons/react'
import Reveal from './Reveal'
import { couple, rsvpWhatsApp } from '../data'

const DONE_KEY = 'vd-rsvp-done'

// "Guest Wishes and Message" — RSVP form that opens WhatsApp to the couple with the answer prefilled.
export default function RsvpSection() {
  const [name, setName] = useState('')
  const [attending, setAttending] = useState('')
  const [message, setMessage] = useState('')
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

  // WhatsApp formatting: *bold*, _italic_. Plain text only (no emojis or special symbols).
  const whatsAppLink = (n, a, m) => {
    const name = n.trim()
    const wish = m.trim()
    const head = [`*RSVP - ${couple.groom} & ${couple.bride}'s Wedding*`, ``, `Hello ${couple.groom} & ${couple.bride},`, ``]
    const yes = [
      `This is *${name}*, and I'm so happy to say:`,
      `*Yes, I'll be there to celebrate with you!*`,
      ``,
      `*Reception:* Wednesday, 27 January 2027, 6:30 PM`,
      `*Wedding:* Thursday, 28 January 2027, 7:30 AM - 9:00 AM`,
      `*Venue:* Sri Lakshmi Govindaraj Mahal, Kanchipuram`,
    ]
    const no = [
      `This is *${name}*.`,
      `*I'm so sorry, I won't be able to attend*, but my heart will be with you both on your special day.`,
    ]
    const wishes = wish ? [``, `*My wishes for you:*`, `_${wish.replace(/\n+/g, ' ')}_`] : []
    const close =
      a === 'yes'
        ? [``, `Can't wait to see you two begin this beautiful journey together!`, ``, `With love and blessings,`, name]
        : [``, `Wishing you a lifetime of love, laughter and happiness together.`, ``, `With love and blessings,`, name]
    const text = [...head, ...(a === 'yes' ? yes : no), ...wishes, ...close].join('\n')
    // Not wa.me: its redirect breaks special characters. api.whatsapp.com keeps the text as sent.
    return `https://api.whatsapp.com/send?phone=${rsvpWhatsApp}&text=${encodeURIComponent(text)}`
  }
  const [waLink, setWaLink] = useState('')

  const submit = (e) => {
    e.preventDefault()
    setError('')
    if (name.trim().length < 2) return setError('Please enter your name.')
    if (!attending) return setError('Please let us know if you will be attending.')
    const link = whatsAppLink(name, attending, message)
    try {
      localStorage.setItem(DONE_KEY, attending)
    } catch {}
    setSentAnswer(attending)
    setWaLink(link)
    setStatus('done')
    window.location.href = link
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
              {waLink && (
                <a className="rsvp-wa-again" href={waLink} target="_blank" rel="noreferrer">
                  WhatsApp didn&rsquo;t open? Tap here
                </a>
              )}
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
                <span>Send RSVP on WhatsApp</span>
                <i className="rsvp-spark" aria-hidden="true">✿</i>
                <ArrowUpRight size={16} />
              </button>

              <p className="rsvp-private">
                <FlowerLotus size={15} />
                Your response opens in WhatsApp, ready to send to the couple. Just tap send.
              </p>
            </motion.form>
          )}
        </AnimatePresence>
      </Reveal>

    </section>
  )
}
