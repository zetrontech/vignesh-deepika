import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { CaretLeft, CaretRight, X } from '@phosphor-icons/react'
import Reveal from './Reveal'
import { gallery } from '../data'

// "Our moments" — photo cards that advance on their own in a loop, swipeable, with a tap-to-enlarge lightbox.
const AUTO_MS = 3200 // time on each photo
const PAUSE_AFTER_TOUCH_MS = 6000
export default function Gallery() {
  const [open, setOpen] = useState(-1)
  const go = (d) => setOpen((i) => (i + d + gallery.length) % gallery.length)
  const [active, setActive] = useState(0)
  const track = useRef(null)
  const section = useRef(null)
  const pausedUntil = useRef(0)
  const inView = useRef(false)

  const scrollToCard = (i, smooth = true) => {
    const t = track.current
    const card = t?.children[i]
    if (!t || !card || t.scrollWidth <= t.clientWidth + 2) return
    t.scrollTo({ left: card.offsetLeft - (t.clientWidth - card.offsetWidth) / 2, behavior: smooth ? 'smooth' : 'auto' })
  }

  // Keep the dots / highlight in sync when the guest swipes.
  useEffect(() => {
    const t = track.current
    if (!t) return
    let raf = 0
    const onScroll = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(() => {
        if (t.scrollWidth <= t.clientWidth + 2) return
        const mid = t.scrollLeft + t.clientWidth / 2
        let best = 0
        let dist = Infinity
        Array.from(t.children).forEach((c, i) => {
          const d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid)
          if (d < dist) {
            dist = d
            best = i
          }
        })
        setActive(best)
      })
    }
    const pause = () => (pausedUntil.current = Date.now() + PAUSE_AFTER_TOUCH_MS)
    t.addEventListener('scroll', onScroll, { passive: true })
    t.addEventListener('pointerdown', pause, { passive: true })
    t.addEventListener('touchstart', pause, { passive: true })
    t.addEventListener('wheel', pause, { passive: true })
    return () => {
      t.removeEventListener('scroll', onScroll)
      t.removeEventListener('pointerdown', pause)
      t.removeEventListener('touchstart', pause)
      t.removeEventListener('wheel', pause)
    }
  }, [])

  // Only auto-advance while the section is on screen.
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => (inView.current = e.isIntersecting), { threshold: 0.35 })
    if (section.current) io.observe(section.current)
    return () => io.disconnect()
  }, [])

  // Auto-advance in a loop: last photo goes back to the first.
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = setInterval(() => {
      if (open >= 0 || document.hidden || !inView.current || Date.now() < pausedUntil.current) return
      setActive((a) => {
        const next = (a + 1) % gallery.length
        scrollToCard(next)
        return next
      })
    }, AUTO_MS)
    return () => clearInterval(id)
  }, [open])

  useEffect(() => {
    if (open < 0) return
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(-1)
      if (e.key === 'ArrowRight') go(1)
      if (e.key === 'ArrowLeft') go(-1)
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open])

  return (
    <section className="gallery" ref={section}>
      <Reveal>
        <p className="script">Our moments</p>
        <h2>Little glimpses of us</h2>
        <p className="section-intro">Tap a photo to see it closer.</p>
      </Reveal>
      <div className="gallery-track" role="list" ref={track}>
        {gallery.map((g, i) => (
          <motion.button
            role="listitem"
            key={g.src}
            className={'gallery-card ' + (i === active ? 'is-active' : '')}
            style={{ '--tilt': `${i % 2 ? 1.6 : -1.6}deg` }}
            onClick={() => setOpen(i)}
            whileTap={{ scale: 0.98 }}
            aria-label={'Open photo: ' + g.caption}
          >
            <img src={g.src} alt={g.alt} loading="lazy" />
            <span>{g.caption}</span>
          </motion.button>
        ))}
      </div>
      <div className="gallery-dots" aria-hidden="true">
        {gallery.map((g, i) => (
          <button
            key={g.src}
            tabIndex={-1}
            className={i === active ? 'is-on' : ''}
            onClick={() => {
              pausedUntil.current = Date.now() + PAUSE_AFTER_TOUCH_MS
              setActive(i)
              scrollToCard(i)
            }}
          />
        ))}
      </div>

      <AnimatePresence>
        {open >= 0 && (
          <motion.div
            className="lightbox"
            role="dialog"
            aria-modal="true"
            aria-label={gallery[open].caption}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(-1)}
          >
            <motion.div
              className="lb-stage"
              drag="x"
              dragConstraints={{ left: 0, right: 0 }}
              dragElastic={0.4}
              onDragEnd={(_, info) => {
                if (info.offset.x < -60) go(1)
                else if (info.offset.x > 60) go(-1)
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <img key={gallery[open].src} className="lb-img" src={gallery[open].src} alt={gallery[open].alt} draggable="false" />
            </motion.div>
            <p className="lightbox-cap">{gallery[open].caption}</p>
            <button className="lb-btn lb-close" onClick={() => setOpen(-1)} aria-label="Close">
              <X size={20} />
            </button>
            <button
              className="lb-btn lb-prev"
              onClick={(e) => {
                e.stopPropagation()
                go(-1)
              }}
              aria-label="Previous photo"
            >
              <CaretLeft size={20} />
            </button>
            <button
              className="lb-btn lb-next"
              onClick={(e) => {
                e.stopPropagation()
                go(1)
              }}
              aria-label="Next photo"
            >
              <CaretRight size={20} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
