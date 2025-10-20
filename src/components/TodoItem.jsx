function formatDate(dateString) {
  if (!dateString) return null
  const date = new Date(dateString)
  return new Intl.DateTimeFormat('de-DE', { dateStyle: 'medium' }).format(date)
}

export default function TodoItem({ todo, onToggle, onEdit, onDelete }) {
  const dueLabel = formatDate(todo.dueDate)
  return (
    <article className="group rounded-2xl border border-slate-800 bg-slate-900/40 p-4 transition hover:border-indigo-400">
      <div className="flex items-start gap-4">
        <button
          type="button"
          onClick={onToggle}
          className={`mt-1 h-6 w-6 rounded-full border text-xs font-semibold transition focus-visible:outline-none ${
            todo.completed
              ? 'border-indigo-400 bg-indigo-500 text-white'
              : 'border-slate-600 bg-slate-900 text-slate-200 hover:border-indigo-400'
          }`}
          aria-pressed={todo.completed}
          aria-label={todo.completed ? 'Todo reaktivieren' : 'Todo abhaken'}
        >
          {todo.completed ? '✓' : ''}
        </button>
        <div className="flex-1 space-y-3">
          <div>
            <h3 className={`text-lg font-semibold ${todo.completed ? 'text-slate-400 line-through' : 'text-slate-50'}`}>
              {todo.title}
            </h3>
            {todo.description && <p className="text-sm text-slate-400">{todo.description}</p>}
          </div>
          <dl className="flex flex-wrap gap-3 text-xs text-slate-400">
            <div className="flex items-center gap-2 rounded-full border border-slate-700 bg-slate-900 px-3 py-1">
              <dt className="font-medium text-slate-300">Kategorie</dt>
              <dd>{todo.category}</dd>
            </div>
            {dueLabel && (
              <div className="flex items-center gap-2 rounded-full border border-slate-700 bg-slate-900 px-3 py-1">
                <dt className="font-medium text-slate-300">Fällig</dt>
                <dd>{dueLabel}</dd>
              </div>
            )}
            <div className="flex items-center gap-2 rounded-full border border-slate-800/80 bg-slate-900 px-3 py-1 text-slate-500">
              <dt>Erstellt</dt>
              <dd>{new Intl.DateTimeFormat('de-DE', { dateStyle: 'short' }).format(new Date(todo.createdAt))}</dd>
            </div>
          </dl>
        </div>
        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={onEdit}
            className="rounded-full border border-slate-700 px-3 py-1 text-xs font-semibold text-slate-200 transition hover:border-indigo-400 hover:text-white"
          >
            Bearbeiten
          </button>
          <button
            type="button"
            onClick={onDelete}
            className="rounded-full border border-rose-500 px-3 py-1 text-xs font-semibold text-rose-300 transition hover:bg-rose-500/20"
          >
            Löschen
          </button>
        </div>
      </div>
    </article>
  )
}
