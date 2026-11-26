import { useEffect, useRef, useState } from 'react'
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ArrowDown, CalendarBlank, FlowerLotus, MapPin, Sparkle, SpeakerHigh, SpeakerSlash } from '@phosphor-icons/react'
import { atmosphereLanterns, couple, events, families, media, venue } from './data'
import { downloadWeddingIcs } from './calendar'
import Reveal from './components/Reveal'
import Countdown from './components/Countdown'
import WelcomeCard from './components/WelcomeCard'
import ScratchSection from './components/ScratchSection'
import Credit from './components/Credit'
import Gallery from './components/Gallery'
import RsvpSection from './components/RsvpSection'
import AdminPage from './components/AdminPage'

gsap.registerPlugin(ScrollTrigger)

const isAdmin = typeof location !== 'undefined' && /^\/admin\/?$/.test(location.pathname)

export default function App() {
  return isAdmin ? <AdminPage /> : <Invitation />
}

function Invitation() {
  const [introDone, setIntroDone] = useState(false)
  const [musicOn, setMusicOn] = useState(false)
  const [musicStarted, setMusicStarted] = useState(false)
  const audio = useRef(null)
  const userPaused = useRef(false)
  const [playing, setPlaying] = useState(false)
  const video = useRef(null)
  const root = useRef(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll()
  const leafY = useTransform(scrollYProgress, [0, 1], [0, 180])
  const heroY = useTransform(scrollYProgress, [0, 1], [0, 95])

  // Scroll-driven GSAP choreography (starts once the intro is finished).
  useEffect(() => {
    if (reduce || !introDone || !root.current) return
    const ctx = gsap.context(() => {
      gsap.fromTo('.hero-copy>*', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 1, stagger: 0.12, ease: 'power3.out' })
      gsap.to('.hero-art', {
        scale: 1.09,
        yPercent: 7,
        ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 1 },
      })
      gsap.utils.toArray('.event').forEach((el, i) =>
        gsap.fromTo(
          el,
          { opacity: 0, x: i % 2 ? -42 : 42, rotate: 0.5 },
          {
            opacity: 1,
            x: 0,
            rotate: 0,
            ease: 'power3.out',
            scrollTrigger: { trigger: el, start: 'top 86%', end: 'top 58%', scrub: 0.8 },
          },
        ),
      )
      gsap.fromTo(
        '.ceremony-image img',
        { scale: 1.18, yPercent: -5 },
        {
          scale: 1,
          yPercent: 5,
          ease: 'none',
          scrollTrigger: { trigger: '.ceremony-image', start: 'top bottom', end: 'bottom top', scrub: 1 },
        },
      )
      gsap.fromTo(
        '.story-inner',
        { clipPath: 'inset(0 50% 0 50%)', opacity: 0.4 },
        {
          clipPath: 'inset(0 0% 0 0%)',
          opacity: 1,
          ease: 'power2.out',
          scrollTrigger: { trigger: '.story', start: 'top 80%', end: 'center 55%', scrub: 1 },
        },
      )
      gsap.utils.toArray('.atmos-lantern').forEach((el, i) => {
        const depth = Number(el.dataset.depth || 0.4)
        gsap.to(el, {
          yPercent: -90 * depth,
          x: Math.sin(i) * 18 * depth,
          rotation: i % 2 ? 4 : -4,
          ease: 'none',
          scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom bottom', scrub: 1.2 + depth },
        })
        gsap.to(el.querySelector('.lantern-flame'), {
          scaleY: 1.18,
          opacity: 0.72,
          repeat: -1,
          yoyo: true,
          duration: 0.7 + i * 0.08,
          ease: 'sine.inOut',
        })
      })
    }, root)
    return () => ctx.revert()
  }, [introDone, reduce])

  // Client's song: starts on the "Open our invitation" tap (a user gesture, so phones allow it).
  const startMusic = () => {
    const a = audio.current
    if (!a) return
    a.volume = 0
    a.play()
      .then(() => {
        setMusicOn(true)
        setMusicStarted(true)
        const t0 = performance.now()
        const fade = (t) => {
          const k = Math.min(1, (t - t0) / 1500)
          a.volume = 0.8 * k
          if (k < 1) requestAnimationFrame(fade)
        }
        requestAnimationFrame(fade)
      })
      .catch(() => setMusicStarted(true))
  }

  const toggleMusic = () => {
    const a = audio.current
    if (!a) return
    if (a.paused) {
      userPaused.current = false
      a.volume = 0.8
      a.play().then(() => setMusicOn(true)).catch(() => {})
    } else {
      userPaused.current = true
      a.pause()
      setMusicOn(false)
    }
  }

  // Pause when the tab is hidden; resume on return unless the guest muted it.
  useEffect(() => {
    const onVis = () => {
      const a = audio.current
      if (!a || !musicStarted) return
      if (document.hidden) a.pause()
      else if (!userPaused.current) a.play().then(() => setMusicOn(true)).catch(() => setMusicOn(false))
    }
    document.addEventListener('visibilitychange', onVis)
    return () => document.removeEventListener('visibilitychange', onVis)
  }, [musicStarted])

  const startIntro = () => {
    startMusic()
    const v = video.current
    if (v) {
      v.currentTime = 0
      setPlaying(true)
      v.play().catch(() => setPlaying(false))
    }
  }

  return (
    <main ref={root}>
      <motion.div className="scroll-progress" style={{ scaleX: scrollYProgress }} />
      <audio ref={audio} src={media.song} loop preload="auto" />
      {musicStarted && (
        <button
          className={'music-toggle ' + (musicOn ? 'is-on' : '')}
          onClick={toggleMusic}
          aria-label={musicOn ? 'Mute music' : 'Play music'}
          aria-pressed={musicOn}
        >
          {musicOn ? <SpeakerHigh size={19} weight="fill" /> : <SpeakerSlash size={19} />}
          <span className="eq" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
        </button>
      )}

      <div className="lantern-atmosphere" aria-hidden="true">
        {atmosphereLanterns.map((l, i) => (
          <span
            key={i}
            className="atmos-lantern"
            data-depth={l.d}
            style={{ left: `${l.x}%`, top: `${l.y}%`, '--scale': l.s, '--blur': `${l.b}px`, '--delay': `${-i * 0.6}s` }}
          >
            <i className="lantern-chain" />
            <i className="lantern-cap" />
            <i className="lantern-body">
              <b className="lantern-flame" />
            </i>
            <i className="lantern-tail" />
          </span>
        ))}
      </div>

      {!introDone && (
        <div className={'welcome ' + (playing ? 'intro-playing' : '')}>
          <video
            ref={video}
            className="welcome-video"
            muted
            playsInline
            preload="auto"
            poster={media.openingPoster}
            onEnded={() => setIntroDone(true)}
            aria-label={`${couple.groom} and ${couple.bride}'s illustrated wedding invitation opening`}
          >
            <source src={media.openingVideo} type="video/mp4" />
          </video>
          <div className="welcome-shade" />
          <div className="garland-edge" />
          {!playing && <WelcomeCard onDone={startIntro} />}
          {playing && (
            <button className="skip-intro" onClick={() => setIntroDone(true)}>
              Skip intro
            </button>
          )}
        </div>
      )}

      <section className="hero">
        <motion.img
          className="hero-art"
          src={media.hero}
          alt={`${couple.groom} and ${couple.bride} illustrated before a South Indian temple gopuram, framed by jasmine and lotus flowers`}
          style={{ y: reduce ? 0 : heroY }}
        />
        <div className="hero-scrim" />
        <motion.div
          className="hero-copy"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: +!!introDone, y: introDone ? 0 : 24 }}
          transition={{ delay: 0.15, duration: 1 }}
        >
          <p className="blessing">With the blessings of our families</p>
          <h1>
            {couple.groom} <span>&amp;</span> {couple.bride}
          </h1>
          <div className="date-rule">
            <i />
            28 · 01 · 2027
            <i />
          </div>
          <p>Kanchipuram, Tamil Nadu</p>
        </motion.div>
        <motion.div className="leaf-float left" style={{ y: reduce ? 0 : leafY }} />
        <motion.div className="leaf-float right" style={{ y: reduce ? 0 : leafY }} />
        <div className="scroll-cue">
          <ArrowDown size={20} />
          <span>Our celebration</span>
        </div>
      </section>

      <section className="count-section">
        <Reveal>
          <p className="kicker">Until we say “I do”</p>
          <h2>Counting every heartbeat</h2>
          <Countdown />
        </Reveal>
      </section>

      <ScratchSection />

      <section className="story ornamental">
        <Reveal className="story-inner">
          <FlowerLotus size={34} weight="thin" />
          <p className="script">A celebration of love</p>
          <h2>Two paths, one forever</h2>
          <p>
            From chance hellos to a thousand shared dreams, we found home in each other. With joyful hearts, we invite you to witness the beginning of our forever.
          </p>
          <div className="families">
            {families.map((f) => (
              <div className="family" key={f.person}>
                <b>{f.person}</b>
                <small>{f.role}</small>
                <span>{f.parents}</span>
              </div>
            ))}
          </div>
          <div className="signature">
            {couple.groom} <i>&amp;</i> {couple.bride}
          </div>
        </Reveal>
      </section>

      <section className="ceremony-moment">
        <div className="floating-glass lotus-one">✿</div>
        <div className="floating-glass lotus-two">❀</div>
        <div className="floating-diya">◒</div>
        <div className="ceremony-image">
          <img src={media.ceremony} loading="lazy" alt={`Pencil sketch portrait of ${couple.groom} and ${couple.bride}`} />
        </div>
        <Reveal className="ceremony-caption">
          <p className="script">Sketched in love</p>
          <h2>Before forever begins</h2>
          <p>Two hearts, two families, and a lifetime of little moments still waiting to be written.</p>
          <span>Swipe through our moments below</span>
        </Reveal>
      </section>

      <Gallery />

      <section className="events">
        <Reveal>
          <h2>Wedding festivities</h2>
          <p className="section-intro">Two beautiful moments. One unforgettable celebration.</p>
        </Reveal>
        <div className="event-list">
          {events.map((e, i) => (
            <Reveal key={e.name} className={'event ' + (e.name === 'Wedding' ? 'featured' : '')}>
              <div className="event-number">0{i + 1}</div>
              <div>
                <span className="event-icon">{e.icon}</span>
                <h3>{e.name}</h3>
                <p>{e.note}</p>
                <dl>
                  <div><dt>Date</dt><dd>{e.day}, {e.date}</dd></div>
                  <div><dt>Time</dt><dd>{e.time}</dd></div>
                  <div><dt>Venue</dt><dd>{e.venue}</dd></div>
                </dl>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="venue ornamental">
        <Reveal>
          <MapPin size={38} weight="thin" />
          <p className="script">Meet us in {venue.city}</p>
          <h2>{venue.name}</h2>
          <p>{venue.address}</p>
          <div className="map google-map">
            <iframe
              title={`Google Map of ${venue.name}`}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              src={`https://www.google.com/maps?q=${encodeURIComponent(venue.embedQuery)}&z=16&output=embed`}
            />
            <div className="map-overlay">
              <span>
                <MapPin size={19} weight="fill" />
                Wedding venue
              </span>
              <b>{venue.name}</b>
              <small>Pinch or drag to explore</small>
            </div>
          </div>
          <div className="actions">
            <a className="button primary" href={venue.mapsLink} target="_blank" rel="noreferrer">
              <MapPin size={19} />
              Open in Google Maps
            </a>
            <button className="button secondary" onClick={downloadWeddingIcs}>
              <CalendarBlank size={19} />
              Add to Calendar
            </button>
          </div>
        </Reveal>
      </section>

      <RsvpSection />

      <footer>
        <img src={media.footer} loading="lazy" alt="Illustrated couple before a temple gopuram, framed by lotus flowers" />
        <div className="footer-overlay" />
        <Reveal className="footer-copy">
          <Sparkle size={27} weight="thin" />
          <p>We cannot wait to celebrate with you</p>
          <h2>
            {couple.groom} <i>&amp;</i> {couple.bride}
          </h2>
          <span>28 January 2027 · Kanchipuram</span>
        </Reveal>
        <Credit />
      </footer>
    </main>
  )
}
