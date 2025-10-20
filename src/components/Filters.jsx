import { useTodosStore } from '../state/useTodosStore'

const priorityLabels = {
  all: 'Alle',
  high: 'Hoch',
  normal: 'Normal',
  low: 'Niedrig'
}

const rangeLabels = {
  all: 'Alle',
  today: 'Heute',
  week: 'Diese Woche',
  overdue: 'Überfällig'
}

export default function Filters() {
  const {
    state: { filters, allTags, statusCounts },
    actions
  } = useTodosStore()

  const setStatus = (value) => {
    actions.setFilters({ status: value })
  }

  const setPriority = (value) => {
    actions.setFilters({ priority: value })
  }

  const setRange = (value) => {
    actions.setFilters({ range: value })
  }

  const handleTagChange = (event) => {
    const value = event.target.value
    actions.setFilters({ tag: value || null })
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm" aria-label="Filter">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <nav className="flex flex-wrap gap-2" aria-label="Status filtern">
          <button
            type="button"
            onClick={() => setStatus('all')}
            className={`rounded-full px-4 py-2 text-sm font-medium transition focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
              filters.status === 'all'
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-100 text-slate-600'
            }`}
          >
            Alle ({statusCounts.total})
          </button>
          <button
            type="button"
            onClick={() => setStatus('active')}
            className={`rounded-full px-4 py-2 text-sm font-medium transition focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
              filters.status === 'active'
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-100 text-slate-600'
            }`}
          >
            Aktiv ({statusCounts.active})
          </button>
          <button
            type="button"
            onClick={() => setStatus('completed')}
            className={`rounded-full px-4 py-2 text-sm font-medium transition focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
              filters.status === 'completed'
                ? 'bg-indigo-600 text-white'
                : 'bg-slate-100 text-slate-600'
            }`}
          >
            Erledigt ({statusCounts.completed})
          </button>
        </nav>
        <button
          type="button"
          onClick={actions.resetFilters}
          className="rounded-full border border-slate-200 px-4 py-2 text-sm text-slate-600 hover:bg-slate-100"
        >
          Filter löschen
        </button>
      </div>
      <div className="mt-5 grid gap-4 md:grid-cols-3">
        <label className="flex flex-col gap-2 text-sm text-slate-600">
          Tags
          <select
            value={filters.tag ?? ''}
            onChange={handleTagChange}
            className="rounded-lg border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="">Alle Tags</option>
            {allTags.map((tag) => (
              <option key={tag} value={tag}>
                #{tag}
              </option>
            ))}
          </select>
        </label>
        <div className="flex flex-col gap-2 text-sm text-slate-600">
          Dringlichkeit
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Dringlichkeit filtern">
            {['all', 'high', 'normal', 'low'].map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setPriority(value)}
                className={`rounded-full px-3 py-2 text-xs font-medium transition focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                  filters.priority === value
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 text-slate-600'
                }`}
                role="radio"
                aria-checked={filters.priority === value}
              >
                {priorityLabels[value]}
              </button>
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-2 text-sm text-slate-600">
          Zeitraum
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Zeitraum filtern">
            {['all', 'today', 'week', 'overdue'].map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setRange(value)}
                className={`rounded-full px-3 py-2 text-xs font-medium transition focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                  filters.range === value
                    ? 'bg-indigo-600 text-white'
                    : 'bg-slate-100 text-slate-600'
                }`}
                role="radio"
                aria-checked={filters.range === value}
              >
                {rangeLabels[value]}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
