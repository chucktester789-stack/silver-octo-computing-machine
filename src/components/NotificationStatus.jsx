import { useTodosStore } from '../state/useTodosStore'

const statusMessages = {
  granted: 'Benachrichtigungen sind aktiviert.',
  denied: 'Benachrichtigungen wurden blockiert. Bitte erlaube sie in den Browser-Einstellungen.',
  default: 'Benachrichtigungen sind noch nicht freigegeben.',
  unsupported: 'Benachrichtigungen werden von diesem Browser nicht unterstützt.'
}

export default function NotificationStatus() {
  const {
    state: { notificationStatus },
    actions
  } = useTodosStore()

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm" aria-live="polite">
      <h2 className="text-sm font-semibold text-slate-700">Benachrichtigungen</h2>
      <p className="mt-2 text-sm text-slate-600">{statusMessages[notificationStatus] ?? statusMessages.default}</p>
      <p className="mt-1 text-xs text-slate-400">
        Hinweis: Erinnerungen erscheinen nur, wenn die App geöffnet ist.
      </p>
      <div className="mt-4 flex gap-2">
        <button
          type="button"
          onClick={actions.requestNotifications}
          className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-600 hover:bg-slate-100"
        >
          Berechtigung anfragen
        </button>
      </div>
    </section>
  )
}
