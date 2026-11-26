import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { CaretLeft, CaretRight, X } from '@phosphor-icons/react'
import Reveal from './Reveal'
import { gallery } from '../data'

// "Our moments" — swipeable photo cards with a tap-to-enlarge lightbox.
export default function Gallery() {
  const [open, setOpen] = useState(-1)
  const go = (d) => setOpen((i) => (i + d + gallery.length) % gallery.length)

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
    <section className="gallery">
      <Reveal>
        <p className="script">Our moments</p>
        <h2>Little glimpses of us</h2>
        <p className="section-intro">Swipe through, and tap a photo to see it closer.</p>
      </Reveal>
      <div className="gallery-track" role="list">
        {gallery.map((g, i) => (
          <motion.button
            role="listitem"
            key={g.src}
            className="gallery-card"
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
