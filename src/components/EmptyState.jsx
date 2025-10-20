export default function EmptyState({ hasTodos }) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-900/30 p-10 text-center">
      <h3 className="text-lg font-semibold text-slate-100">{hasTodos ? 'Keine Todos für diese Filter' : 'Noch keine Todos'}</h3>
      <p className="mt-2 text-sm text-slate-400">
        Starte mit einem klaren Fokus: Lege dein erstes Todo an oder passe deine Filter an.
      </p>
    </div>
  )
}
