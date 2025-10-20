const BERLIN_TZ = 'Europe/Berlin'

const dateTimeFormatter = new Intl.DateTimeFormat('de-DE', {
  timeZone: BERLIN_TZ,
  weekday: 'short',
  day: '2-digit',
  month: '2-digit',
  hour: '2-digit',
  minute: '2-digit'
})

const dateFormatter = new Intl.DateTimeFormat('de-DE', {
  timeZone: BERLIN_TZ,
  weekday: 'short',
  day: '2-digit',
  month: '2-digit'
})

const longDateFormatter = new Intl.DateTimeFormat('de-DE', {
  timeZone: BERLIN_TZ,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit'
})

const timeFormatter = new Intl.DateTimeFormat('de-DE', {
  timeZone: BERLIN_TZ,
  hour: '2-digit',
  minute: '2-digit'
})

function toNumber(value) {
  return Number.parseInt(value, 10)
}

function getPart(parts, type) {
  return parts.find((part) => part.type === type)?.value
}

function zonedDateToUtc({ year, month, day, hour = 0, minute = 0 }) {
  const baseline = new Date(Date.UTC(year, month - 1, day, hour, minute))
  const comparison = new Date(
    baseline.toLocaleString('en-US', { timeZone: BERLIN_TZ })
  )
  const offset = comparison.getTime() - baseline.getTime()
  return new Date(baseline.getTime() - offset)
}

export function toISO(dateString, timeString) {
  if (!dateString) return undefined
  const [year, month, day] = dateString.split('-').map(toNumber)
  let hour = 0
  let minute = 0
  if (timeString) {
    ;[hour, minute] = timeString.split(':').map(toNumber)
  }
  return zonedDateToUtc({ year, month, day, hour, minute }).toISOString()
}

export function isoToLocalParts(isoString) {
  if (!isoString) return { date: '', time: '' }
  const date = new Date(isoString)
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: BERLIN_TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
  const parts = formatter.formatToParts(date)
  const year = getPart(parts, 'year')
  const month = getPart(parts, 'month')
  const day = getPart(parts, 'day')
  const hour = getPart(parts, 'hour')
  const minute = getPart(parts, 'minute')
  return {
    date: `${year}-${month}-${day}`,
    time: `${hour}:${minute}`
  }
}

export function formatShort(isoString, { includeTime = true } = {}) {
  if (!isoString) return 'Kein Datum'
  const date = new Date(isoString)
  if (includeTime) {
    return dateTimeFormatter.format(date)
  }
  return dateFormatter.format(date)
}

export function formatTime(isoString) {
  if (!isoString) return ''
  return timeFormatter.format(new Date(isoString))
}

export function startOfDayLocal(date = new Date()) {
  const parts = isoToLocalParts(date.toISOString())
  const start = zonedDateToUtc({
    year: toNumber(parts.date.slice(0, 4)),
    month: toNumber(parts.date.slice(5, 7)),
    day: toNumber(parts.date.slice(8, 10))
  })
  return start
}

export function isSameDay(isoString, targetDate) {
  if (!isoString) return false
  const { date: firstDate } = isoToLocalParts(isoString)
  const comparison = targetDate instanceof Date ? targetDate : new Date(targetDate)
  const { date: secondDate } = isoToLocalParts(comparison.toISOString())
  return firstDate === secondDate
}

export function isToday(isoString) {
  return isSameDay(isoString, new Date())
}

export function isWithinWeek(isoString, { includePast = false } = {}) {
  if (!isoString) return false
  const nowStart = startOfDayLocal(new Date())
  const date = new Date(isoString)
  const diff = date.getTime() - nowStart.getTime()
  const dayInMs = 1000 * 60 * 60 * 24
  if (includePast) {
    return diff >= -6 * dayInMs && diff < 7 * dayInMs
  }
  return diff >= 0 && diff < 7 * dayInMs
}

export function isOverdue(isoString) {
  if (!isoString) return false
  return new Date(isoString).getTime() < Date.now()
}

export function toDateInputValue(isoString) {
  return isoToLocalParts(isoString).date
}

export function toTimeInputValue(isoString) {
  return isoToLocalParts(isoString).time
}

export function toLocalDateKey(isoString) {
  return isoToLocalParts(isoString).date
}

export function formatLongDate(isoString) {
  if (!isoString) return ''
  return longDateFormatter.format(new Date(isoString))
}

export function getBerlinTodayISO() {
  const start = startOfDayLocal(new Date())
  return start.toISOString()
}

export { BERLIN_TZ }
