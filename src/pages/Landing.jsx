import { Link } from 'react-router-dom'
import CalendarWidget from '../components/CalendarWidget'
import WeatherWidget from '../components/WeatherWidget'

export default function Landing() {
  return (
    <section className="mx-auto flex w-full max-w-5xl flex-col gap-10 lg:grid lg:grid-cols-[minmax(0,1fr)_260px] lg:items-start">
      <div className="space-y-10">
        <div className="space-y-6 text-center lg:text-left">
          <p className="text-sm font-medium uppercase tracking-[0.4em] text-indigo-400">Single-Task Fokus</p>
          <h2 className="text-4xl font-bold text-slate-50 sm:text-5xl">Organisiere deine Arbeit, bleib im Flow.</h2>
          <p className="text-lg text-slate-300">
            Focus Todos hilft dir, deine wichtigsten Aufgaben zu strukturieren und im Alltag Prioritäten zu setzen – komplett lokal
            im Browser, ohne Ablenkung und ohne Backend.
          </p>
          <div className="flex flex-col items-center gap-4 lg:flex-row lg:items-center lg:justify-start">
            <Link
              to="/todos"
              className="inline-flex items-center justify-center rounded-full bg-indigo-500 px-8 py-3 text-base font-semibold text-white shadow-lg shadow-indigo-500/40 transition hover:bg-indigo-400"
            >
              Zu den Todos
            </Link>
            <p className="text-sm text-slate-400">Starte mit einem klaren Ziel und erledige Aufgaben Schritt für Schritt.</p>
          </div>
        </div>
        <div className="grid gap-6 rounded-3xl border border-slate-800 bg-slate-900/40 p-8 md:grid-cols-2">
          <article className="space-y-3">
            <h3 className="text-xl font-semibold text-slate-100">So funktioniert&apos;s</h3>
            <ul className="space-y-2 text-sm text-slate-300">
              <li className="flex items-start gap-2">
                <span className="mt-1 inline-flex h-6 w-6 items-center justify-center rounded-full bg-indigo-500/40 text-xs font-semibold text-indigo-200">1</span>
                <p>Todo mit Titel, optionaler Beschreibung, Kategorie und Fälligkeitsdatum anlegen.</p>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1 inline-flex h-6 w-6 items-center justify-center rounded-full bg-indigo-500/40 text-xs font-semibold text-indigo-200">2</span>
                <p>Filtere nach Status oder Kategorie, um den Fokus zu halten.</p>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1 inline-flex h-6 w-6 items-center justify-center rounded-full bg-indigo-500/40 text-xs font-semibold text-indigo-200">3</span>
                <p>Markiere Aufgaben als erledigt oder reaktiviere sie bei Bedarf.</p>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1 inline-flex h-6 w-6 items-center justify-center rounded-full bg-indigo-500/40 text-xs font-semibold text-indigo-200">4</span>
                <p>Alle Daten bleiben in deinem Browser gespeichert – ideal für Präsentationen und Offline-Demos.</p>
              </li>
            </ul>
          </article>
          <article className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/30 p-6">
            <h3 className="text-xl font-semibold text-slate-100">Warum Focus Todos?</h3>
            <p className="text-sm text-slate-300">
              Du benötigst eine minimalistische Oberfläche für deine nächste Prüfung oder Demo. Focus Todos liefert ein wartbares React
              Setup mit Tailwind, Context + Reducer State Management und persistente Daten im localStorage.
            </p>
            <p className="text-sm text-slate-400">
              Navigiere durch die App ohne Reload, zeige Statistiken in Echtzeit und erkläre den Code anhand des beiliegenden Readme.
            </p>
          </article>
        </div>
      </div>
      <aside className="flex flex-col gap-6 lg:sticky lg:top-24">
        <CalendarWidget />
        <WeatherWidget />
      </aside>
    </section>
  )
}
