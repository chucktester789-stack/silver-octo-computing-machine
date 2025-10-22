import { useMemo } from 'react'

const WEEKDAYS = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So']

function buildCalendarMatrix(date) {
  const year = date.getFullYear()
  const month = date.getMonth()
  const firstDay = new Date(year, month, 1)
  const lastDay = new Date(year, month + 1, 0)
  const daysInMonth = lastDay.getDate()

  const startOffset = (firstDay.getDay() + 6) % 7
  const totalCells = Math.ceil((startOffset + daysInMonth) / 7) * 7

  const cells = Array.from({ length: totalCells }, (_, index) => {
    const dayNumber = index - startOffset + 1
    if (dayNumber < 1 || dayNumber > daysInMonth) {
      return null
    }

    const isToday =
      dayNumber === date.getDate() &&
      month === date.getMonth() &&
      year === date.getFullYear()

    return {
      day: dayNumber,
      isToday
    }
  })

  const weeks = []
  for (let i = 0; i < cells.length; i += 7) {
    weeks.push(cells.slice(i, i + 7))
  }

  return weeks
}

export default function CalendarWidget() {
  const today = useMemo(() => new Date(), [])
  const calendar = useMemo(() => buildCalendarMatrix(today), [today])
  const monthLabel = today.toLocaleDateString('de-DE', {
    month: 'long',
    year: 'numeric'
  })

  return (
    <section
      aria-label="Kalender"
      className="rounded-2xl border border-slate-800 bg-slate-900/40 p-4 shadow-inner shadow-slate-900/40"
    >
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-sm font-semibold uppercase tracking-[0.3em] text-indigo-300">{monthLabel}</h3>
        <span className="text-xs text-slate-400">Woche startet Montag</span>
      </div>
      <div className="grid grid-cols-7 gap-2 text-center text-xs font-medium text-slate-400">
        {WEEKDAYS.map((day) => (
          <span key={day}>{day}</span>
        ))}
      </div>
      <div className="mt-3 grid grid-cols-7 gap-2 text-center text-sm">
        {calendar.flat().map((cell, index) => {
          if (!cell) {
            return <span key={`empty-${index}`} className="h-8 rounded-lg bg-transparent" />
          }

          return (
            <span
              key={`day-${index}`}
              className={`flex h-8 items-center justify-center rounded-lg border border-transparent transition ${
                cell.isToday
                  ? 'bg-indigo-500/80 text-white shadow-lg shadow-indigo-500/30'
                  : 'bg-slate-800/50 text-slate-200'
              }`}
            >
              {cell.day}
            </span>
          )
        })}
      </div>
    </section>
  )
}
