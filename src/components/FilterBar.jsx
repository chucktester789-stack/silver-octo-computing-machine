import { CATEGORIES, STATUS_FILTERS } from '../constants'
import { useTodos } from '../state/TodosContext'

export default function FilterBar() {
  const {
    state: { filters },
    setFilters
  } = useTodos()

  return (
    <section className="rounded-2xl border border-slate-800 bg-slate-900/40 p-4 shadow-lg shadow-slate-950/40">
      <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <fieldset className="flex flex-wrap gap-2" aria-label="Status filtern">
          {STATUS_FILTERS.map((filter) => {
            const isActive = filters.status === filter.value
            return (
              <button
                key={filter.value}
                type="button"
                onClick={() => setFilters({ status: filter.value })}
                className={`rounded-full px-4 py-2 text-sm font-medium transition focus-visible:outline-none ${
                  isActive ? 'bg-indigo-500 text-white' : 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                }`}
                aria-pressed={isActive}
              >
                {filter.label}
              </button>
            )
          })}
        </fieldset>
        <label className="flex items-center gap-3 text-sm text-slate-300">
          <span>Kategorie:</span>
          <select
            value={filters.category}
            onChange={(event) => setFilters({ category: event.target.value })}
            className="rounded-full border border-slate-700 bg-slate-900 px-3 py-1.5 text-sm text-slate-100 focus:border-indigo-400"
          >
            <option value="all">Alle Kategorien</option>
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </label>
      </div>
    </section>
  )
}
