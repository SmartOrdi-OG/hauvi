/** Minimaler iCalendar-Eintrag (RFC 5545) für „In den Kalender“. Dauer: 1 Stunde. */
const pad = (n: number) => String(n).padStart(2, '0')
const stamp = (d: Date) =>
  `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}Z`
const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n')

export function buildIcs(o: { uid: string; title: string; description: string; start: Date; location?: string }, now = new Date()): string {
  const end = new Date(o.start.getTime() + 60 * 60 * 1000)
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//SmartOrdi OG//HAUVI//DE', 'BEGIN:VEVENT',
    `UID:${o.uid}@hauvi`, `DTSTAMP:${stamp(now)}`, `DTSTART:${stamp(o.start)}`, `DTEND:${stamp(end)}`,
    `SUMMARY:${esc(o.title)}`, `DESCRIPTION:${esc(o.description)}`,
    ...(o.location ? [`LOCATION:${esc(o.location)}`] : []),
    'END:VEVENT', 'END:VCALENDAR', '',
  ].join('\r\n')
}

export function downloadIcs(filename: string, ics: string) {
  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url; a.download = filename; a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
