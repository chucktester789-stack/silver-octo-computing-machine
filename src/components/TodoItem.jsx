import { formatShort, formatTime, isOverdue, isToday } from '../services/dates'
import { useTodosStore } from '../state/useTodosStore'

const priorityStyles = {
  high: 'bg-red-100 text-red-700 border border-red-200',
  normal: 'bg-slate-100 text-slate-700 border border-slate-200',
  low: 'bg-emerald-100 text-emerald-700 border border-emerald-200'
}

export default function TodoItem({ todo, onEdit }) {
  const { actions } = useTodosStore()
  const dueLabel = todo.dueAt
    ? formatShort(todo.dueAt, { includeTime: todo.hasTime })
    : 'Kein Datum'
  const overdue = todo.dueAt ? isOverdue(todo.dueAt) && !todo.completed : false

  return (
    <article
      className={`flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:shadow-md ${
        todo.completed ? 'opacity-80' : ''
      }`}
    >
      <div className="flex items-start gap-3">
        <input
          type="checkbox"
          checked={todo.completed}
          onChange={() => actions.toggleTodo(todo.id)}
          className="mt-1 h-5 w-5 rounded border-slate-300 text-indigo-600 focus:ring-2 focus:ring-indigo-500"
          aria-label={`Aufgabe ${todo.title} abhaken`}
        />
        <div className="flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3
              className={`text-lg font-semibold text-slate-800 ${
                todo.completed ? 'line-through text-slate-400' : ''
              }`}
            >
              {todo.title}
            </h3>
            {todo.category && (
              <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-600">
                {todo.category}
              </span>
            )}
            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                priorityStyles[todo.priority] ?? priorityStyles.normal
              }`}
            >
              {todo.priority === 'high'
                ? 'Hoch'
                : todo.priority === 'low'
                ? 'Niedrig'
                : 'Normal'}
            </span>
            {overdue && (
              <span className="rounded-full bg-red-500 px-2 py-0.5 text-xs font-medium text-white">
                Überfällig
              </span>
            )}
            {todo.remindAt && !todo.completed && (
              <span className="flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-700">
                🔔 {isToday(todo.remindAt) ? 'Heute' : formatTime(todo.remindAt)}
              </span>
            )}
          </div>
          <p className="mt-1 text-sm text-slate-500">
            Fällig: {dueLabel}
          </p>
          {todo.tags.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-2">
              {todo.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>
        <div className="flex flex-col items-end gap-2">
          <button
            type="button"
            onClick={() => onEdit?.(todo)}
            className="rounded-lg border border-slate-200 px-3 py-1 text-sm text-slate-600 hover:bg-slate-100"
          >
            Bearbeiten
          </button>
          <button
            type="button"
            onClick={() => actions.deleteTodo(todo.id)}
            className="rounded-lg border border-red-200 px-3 py-1 text-sm text-red-600 hover:bg-red-50"
          >
            Löschen
          </button>
        </div>
      </div>
    </article>
  )
}
