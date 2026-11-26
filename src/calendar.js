import { venue } from './data'

// .ics with both celebrations (times in UTC; IST = UTC+5:30).
export function downloadWeddingIcs() {
  const loc = `${venue.name}, ${venue.address}`.replace(/,/g, '\\,')
  const ev = (uid, start, end, summary, desc) => [
    'BEGIN:VEVENT',
    `UID:${uid}@vignesh-deepika.wedding.zetron.in`,
    'DTSTAMP:20261127T000000Z',
    `DTSTART:${start}`,
    `DTEND:${end}`,
    `SUMMARY:${summary}`,
    `LOCATION:${loc}`,
    `DESCRIPTION:${desc}`,
    'END:VEVENT',
  ]
  const body = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Vignesh & Deepika//Wedding//EN',
    'CALSCALE:GREGORIAN',
    ...ev('reception', '20270127T130000Z', '20270127T163000Z', 'Vignesh & Deepika — Reception', 'Reception of Vignesh and Deepika.'),
    ...ev('wedding', '20270128T020000Z', '20270128T033000Z', 'Vignesh & Deepika — Wedding', 'Wedding (muhurtham) of Vignesh and Deepika\\, 7:30 – 9:00 AM.'),
    'END:VCALENDAR',
  ].join('\r\n')
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([body], { type: 'text/calendar' }))
  a.download = 'vignesh-deepika-wedding.ics'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}
