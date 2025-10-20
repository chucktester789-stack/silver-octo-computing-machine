import { useState } from 'react'
import FilterBar from '../components/FilterBar'
import TodoForm from '../components/TodoForm'
import TodoList from '../components/TodoList'
import { useTodos } from '../state/TodosContext'

function mapToFormValues(todo) {
  return {
    title: todo.title,
    description: todo.description ?? '',
    category: todo.category,
    dueDate: todo.dueDate ?? ''
  }
}

export default function Todos() {
  const { addTodo, updateTodo } = useTodos()
  const [editingTodo, setEditingTodo] = useState(null)

  const handleCreate = (values) => {
    addTodo(values)
  }

  const handleUpdate = (values) => {
    if (!editingTodo) return
    updateTodo(editingTodo.id, values)
    setEditingTodo(null)
  }

  return (
    <div className="space-y-8">
      <TodoForm onSubmit={handleCreate} />
      <FilterBar />
      <TodoList onEditTodo={setEditingTodo} />
      {editingTodo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4" role="dialog" aria-modal="true">
          <div className="w-full max-w-xl space-y-4">
            <div className="flex items-center justify-between text-sm text-slate-400">
              <span>Todo bearbeiten</span>
              <button type="button" onClick={() => setEditingTodo(null)} className="text-indigo-300 hover:text-indigo-200">
                Schließen
              </button>
            </div>
            <TodoForm
              initialValues={mapToFormValues(editingTodo)}
              onSubmit={handleUpdate}
              onCancel={() => setEditingTodo(null)}
              submitLabel="Änderungen speichern"
              titleText="Todo bearbeiten"
              descriptionText="Passe Details an, korrigiere das Datum oder aktualisiere die Kategorie."
            />
          </div>
        </div>
      )}
    </div>
  )
}
