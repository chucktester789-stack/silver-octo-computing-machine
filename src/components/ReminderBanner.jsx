import { formatMissedReminderList, useTodosStore } from '../state/useTodosStore'

export default function ReminderBanner() {
  const {
    state: { todos, missedReminders },
    actions
  } = useTodosStore()

  if (!missedReminders.length) return null

  const items = formatMissedReminderList(todos, missedReminders)

  return (
    <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-amber-800 shadow-sm" role="status">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-sm font-semibold">{missedReminders.length} Erinnerungen verpasst</h2>
          <ul className="mt-2 list-disc pl-5 text-sm">
            {items.map((text) => (
              <li key={text}>{text}</li>
            ))}
          </ul>
        </div>
        <button
          type="button"
          onClick={actions.acknowledgeMissed}
          className="rounded-lg border border-amber-200 px-3 py-1 text-xs font-medium text-amber-700 hover:bg-amber-100"
        >
          Alles klar
        </button>
      </div>
    </div>
  )
}
