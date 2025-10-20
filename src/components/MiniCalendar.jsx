import { useMemo, useState } from 'react'
import { useTodosStore } from '../state/useTodosStore'
import { toISO, toLocalDateKey } from '../services/dates'

const weekdayLabels = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So']
const monthFormatter = new Intl.DateTimeFormat('de-DE', {
  timeZone: 'Europe/Berlin',
  month: 'long',
  year: 'numeric'
})
const screenReaderFormatter = new Intl.DateTimeFormat('de-DE', {
  timeZone: 'Europe/Berlin',
  weekday: 'long',
  day: '2-digit',
  month: 'long'
})

function buildMonth(date) {
  const year = date.getFullYear()
  const month = date.getMonth()
  const firstDay = new Date(year, month, 1)
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const startOffset = (firstDay.getDay() + 6) % 7
  const cells = []
  for (let i = 0; i < startOffset; i += 1) {
    cells.push(null)
  }
  for (let day = 1; day <= daysInMonth; day += 1) {
    const key = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
    cells.push({
      key,
      iso: toISO(key, '00:00'),
      label: day
    })
  }
  return cells
}

export default function MiniCalendar() {
  const {
    state: { todos, filters },
    actions
  } = useTodosStore()
  const [offset, setOffset] = useState(0)

  const selectedKey = filters.date ? toLocalDateKey(filters.date) : null

  const dueMap = useMemo(() => {
    const map = new Map()
    todos.forEach((todo) => {
      if (!todo.dueAt) return
      const key = toLocalDateKey(todo.dueAt)
      map.set(key, (map.get(key) ?? 0) + 1)
    })
    return map
  }, [todos])

  const months = useMemo(() => {
    const base = new Date()
    base.setDate(1)
    base.setHours(0, 0, 0, 0)
    const first = new Date(base)
    first.setMonth(first.getMonth() + offset)
    const second = new Date(first)
    second.setMonth(second.getMonth() + 1)
    return [first, second]
  }, [offset])

  const handleSelect = (day) => {
    if (!day) return
    const isSelected = selectedKey && selectedKey === day.key
    if (isSelected) {
      actions.setFilters({ date: null })
    } else {
      actions.setFilters({ date: day.iso, range: 'all' })
    }
  }

  const focusDay = (iso) => {
    if (typeof window === 'undefined') return
    window.requestAnimationFrame(() => {
      const element = document.querySelector(`[data-iso="${iso}"]`)
      if (element) {
        element.focus()
      }
    })
  }

  const handleKeyDown = (event, day) => {
    if (!day) return
    const offsets = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -7,
      ArrowDown: 7
    }
    const offsetDays = offsets[event.key]
    if (offsetDays) {
      event.preventDefault()
      const nextDate = new Date(day.iso)
      nextDate.setUTCDate(nextDate.getUTCDate() + offsetDays)
      const nextIso = nextDate.toISOString()
      actions.setFilters({ date: nextIso, range: 'all' })
      focusDay(nextIso)
    }
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      handleSelect(day)
    }
  }

  const renderMonth = (date) => {
    const cells = buildMonth(date)
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-slate-700 capitalize">
            {monthFormatter.format(date)}
          </h3>
        </div>
        <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-slate-500">
          {weekdayLabels.map((label) => (
            <span key={label}>{label}</span>
          ))}
        </div>
        <div className="mt-2 grid grid-cols-7 gap-1" role="grid">
          {cells.map((day, index) => {
            if (!day) {
              return <span key={`empty-${index}`} />
            }
            const count = dueMap.get(day.key) ?? 0
            const isSelected = selectedKey === day.key
            const label = screenReaderFormatter.format(new Date(day.iso))
            return (
              <button
                type="button"
                key={day.iso}
                data-iso={day.iso}
                onClick={() => handleSelect(day)}
                onKeyDown={(event) => handleKeyDown(event, day)}
                className={`relative flex h-10 flex-col items-center justify-center rounded-lg border text-sm transition focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                  isSelected
                    ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                    : 'border-transparent text-slate-700 hover:bg-slate-100'
                }`}
                aria-pressed={isSelected}
                aria-label={`${label}${count ? `: ${count} Aufgaben fällig` : ''}`}
              >
                {day.label}
                {count > 0 && (
                  <span className="absolute bottom-1 h-1.5 w-1.5 rounded-full bg-indigo-500" />
                )}
              </button>
            )
          })}
        </div>
      </div>
    )
  }

  return (
    <section aria-label="Kalender" className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
          Kalender
        </h2>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setOffset((prev) => prev - 1)}
            className="rounded-full border border-slate-200 px-2 py-1 text-xs text-slate-600 hover:bg-slate-100"
            aria-label="Vorheriger Monat"
          >
            ←
          </button>
          <button
            type="button"
            onClick={() => setOffset((prev) => prev + 1)}
            className="rounded-full border border-slate-200 px-2 py-1 text-xs text-slate-600 hover:bg-slate-100"
            aria-label="Nächster Monat"
          >
            →
          </button>
        </div>
      </div>
      <div className="space-y-4">
        {months.map((month) => (
          <div key={`${month.getFullYear()}-${month.getMonth()}`}>
            {renderMonth(month)}
          </div>
        ))}
      </div>
    </section>
  )
}
