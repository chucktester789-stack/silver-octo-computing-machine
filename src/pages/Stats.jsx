import { useMemo } from 'react'
import { useTodos } from '../state/TodosContext'

const formatter = new Intl.NumberFormat('de-DE')

export default function Stats() {
  const { stats, state } = useTodos()

  const categories = useMemo(() => {
    const counts = new Map()
    for (const todo of state.todos) {
      counts.set(todo.category, (counts.get(todo.category) ?? 0) + 1)
    }
    return Array.from(counts.entries())
  }, [state.todos])

  const cards = [
    { label: 'Todos gesamt', value: stats.total, tone: 'bg-slate-900/60 text-slate-100' },
    { label: 'Aktiv', value: stats.active, tone: 'bg-amber-500/10 text-amber-200' },
    { label: 'Erledigt', value: stats.completed, tone: 'bg-emerald-500/10 text-emerald-200' },
    { label: 'Heute fällig', value: stats.dueToday, tone: 'bg-rose-500/10 text-rose-200' }
  ]

  return (
    <section className="space-y-8">
      <header className="space-y-3">
        <h2 className="text-3xl font-bold text-slate-50">Kennzahlen</h2>
        <p className="text-sm text-slate-400">
          Die Statistiken werden direkt aus dem aktuellen App-State berechnet. Keine externen Abfragen, keine Verzögerung – ideal
          für Live-Demos.
        </p>
      </header>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <article key={card.label} className={`rounded-2xl border border-slate-800 p-5 shadow-lg shadow-slate-950/40 ${card.tone}`}>
            <p className="text-xs uppercase tracking-[0.3em] text-slate-400">{card.label}</p>
            <p className="mt-4 text-4xl font-bold">{formatter.format(card.value)}</p>
          </article>
        ))}
      </div>
      <section className="space-y-4 rounded-3xl border border-slate-800 bg-slate-900/40 p-6">
        <h3 className="text-xl font-semibold text-slate-100">Todos pro Kategorie</h3>
        {categories.length === 0 ? (
          <p className="text-sm text-slate-400">Noch keine Todos angelegt – Kategorien werden hier automatisch gelistet.</p>
        ) : (
          <ul className="space-y-2 text-sm text-slate-200">
            {categories.map(([category, count]) => (
              <li key={category} className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/60 px-4 py-3">
                <span>{category}</span>
                <span className="font-semibold text-indigo-200">{formatter.format(count)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </section>
  )
}
