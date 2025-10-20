import { useEffect, useState } from 'react'
import Header from './components/Header'
import Footer from './components/Footer'
import TodoForm from './components/TodoForm'
import TodoList from './components/TodoList'
import Filters from './components/Filters'
import MiniCalendar from './components/MiniCalendar'
import ReminderBanner from './components/ReminderBanner'
import NotificationStatus from './components/NotificationStatus'
import ExportImport from './components/ExportImport'
import { TodosProvider, useTodosStore } from './state/useTodosStore'

function AppShell() {
  const {
    state: { todos }
  } = useTodosStore()
  const [editingId, setEditingId] = useState(null)
  const editingTodo = todos.find((todo) => todo.id === editingId) ?? null

  useEffect(() => {
    if (editingId && !editingTodo) {
      setEditingId(null)
    }
  }, [editingId, editingTodo])

  return (
    <div className="min-h-screen bg-slate-100">
      <Header />
      <main className="container mx-auto max-w-6xl px-4 py-8 lg:grid lg:grid-cols-[2fr_1fr] lg:gap-8">
        <section className="space-y-6">
          <ReminderBanner />
          <TodoForm mode="create" />
          <Filters />
          <TodoList onEdit={(todo) => setEditingId(todo.id)} />
        </section>
        <aside className="mt-8 space-y-6 lg:mt-0">
          <MiniCalendar />
          <NotificationStatus />
          <ExportImport />
        </aside>
      </main>
      <Footer />
      {editingTodo && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/40 p-4" role="dialog" aria-modal="true">
          <div className="w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-xl">
            <TodoForm mode="edit" todo={editingTodo} onClose={() => setEditingId(null)} />
          </div>
        </div>
      )}
    </div>
  )
}

export default function App() {
  return (
    <TodosProvider>
      <AppShell />
    </TodosProvider>
  )
}
