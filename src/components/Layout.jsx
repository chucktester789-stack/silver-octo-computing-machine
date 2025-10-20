import { NavLink } from 'react-router-dom'

const navItems = [
  { to: '/', label: 'Start' },
  { to: '/todos', label: 'Todos' },
  { to: '/stats', label: 'Statistiken' }
]

export default function Layout({ children }) {
  return (
    <div className="flex min-h-screen flex-col bg-slate-950">
      <header className="border-b border-slate-800 bg-slate-900/60 backdrop-blur">
        <div className="mx-auto flex max-w-5xl flex-col gap-4 px-4 py-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium uppercase tracking-[0.3em] text-indigo-400">Focus Todos</p>
            <h1 className="text-2xl font-semibold text-slate-50 sm:text-3xl">Bleibe konzentriert, erledige was zählt.</h1>
          </div>
          <nav aria-label="Hauptnavigation">
            <ul className="flex items-center gap-2 rounded-full bg-slate-800/60 p-1 text-sm">
              {navItems.map((item) => (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    activeClassName="bg-indigo-500 text-white"
                    className={({ isActive }) =>
                      `block rounded-full px-4 py-2 font-medium transition ${
                        isActive ? 'text-white' : 'text-slate-200 hover:text-white'
                      }`
                    }
                  >
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10">{children}</main>
      <footer className="border-t border-slate-800 bg-slate-900/60">
        <div className="mx-auto flex max-w-5xl flex-col gap-1 px-4 py-6 text-sm text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; {new Date().getFullYear()} Focus Todos.</p>
          <p>
            Speichert lokal im Browser – kein Backend, kein Tracking.
          </p>
        </div>
      </footer>
    </div>
  )
}
