// All invitation copy and media paths live here.
export const WEDDING_DATE = new Date('2027-01-28T07:30:00+05:30')

export const couple = {
  groom: 'Vignesh',
  bride: 'Deepika',
  groomFull: 'Vignesh Jayaraman',
  brideFull: 'R. Deepika',
}

export const families = [
  { role: 'Son of', person: 'Vignesh Jayaraman', parents: 'D. Jayaraman & J. Thanagam' },
  { role: 'Daughter of', person: 'R. Deepika', parents: 'N.S. Raja & R. Kala' },
]

// RSVPs open WhatsApp to this number (country code + number, digits only).
export const rsvpWhatsApp = '919677076811'

export const venue = {
  name: 'Sri Lakshmi Govindaraj Mahal',
  city: 'Kanchipuram',
  address: 'No S-5, TNHB, opp. Collector Bungalow, Pallavan Nagar, Gem Nagar, Kanchipuram, Tamil Nadu 631501',
  mapsLink: 'https://maps.app.goo.gl/3PSet8GyH4QaUioH9',
  embedQuery: 'Sri Lakshmi Govindaraj Mahal, Pallavan Nagar, Kanchipuram, Tamil Nadu 631501',
}

export const media = {
  openingVideo: '/media/vignesh-deepika-opening.mp4',
  openingPoster: '/images/entrance-first-frame.jpg',
  song: '/media/vignesh-deepika-song.mp3',
  hero: '/images/hero-temple.jpg',
  ceremony: '/images/couple-sketch.jpg',
  footer: '/images/footer-art.jpg',
}

export const gallery = [
  { src: '/images/couple-portrait.jpg', alt: 'Vignesh and Deepika in traditional attire', caption: 'Hand in hand' },
  { src: '/images/selfie-celebration.jpg', alt: 'Deepika and Vignesh smiling together in festive clothes', caption: 'Our celebration' },
  { src: '/images/selfie-cafe.jpg', alt: 'Vignesh and Deepika in a cozy selfie', caption: 'Little moments' },
  { src: '/images/selfie-mono.jpg', alt: 'Black and white selfie of Vignesh and Deepika', caption: 'Always us' },
]

export const events = [
  { name: 'Reception', day: 'Wednesday', date: '27 January 2027', time: '6:30 PM onwards', venue: 'Sri Lakshmi Govindaraj Mahal, Kanchipuram', note: 'An evening of music, dinner and blessings with the people we love.', icon: '✧' },
  { name: 'Wedding', day: 'Thursday', date: '28 January 2027', time: '7:30 AM – 9:00 AM', venue: 'Sri Lakshmi Govindaraj Mahal, Kanchipuram', note: 'The auspicious muhurtham, when two families become one.', icon: '❧' },
]

// Floating lantern atmosphere: position (%), parallax depth, scale, blur (px).
export const atmosphereLanterns = [
  { x: 6, y: 12, d: 0.22, s: 0.62, b: 2.2 },
  { x: 89, y: 20, d: 0.35, s: 0.78, b: 1.4 },
  { x: 12, y: 42, d: 0.7, s: 1.05, b: 0.4 },
  { x: 93, y: 55, d: 0.28, s: 0.58, b: 2.6 },
  { x: 4, y: 72, d: 1, s: 1.35, b: 0.2 },
  { x: 87, y: 84, d: 0.62, s: 0.92, b: 0.8 },
  { x: 48, y: 64, d: 0.18, s: 0.42, b: 3.2 },
]
