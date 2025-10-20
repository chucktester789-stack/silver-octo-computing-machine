import TodoItem from './TodoItem'
import { useTodosStore } from '../state/useTodosStore'

export default function TodoList({ onEdit }) {
  const {
    state: { filteredTodos }
  } = useTodosStore()

  if (filteredTodos.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-500">
        Keine passenden Aufgaben gefunden. Passe die Filter an oder leg eine neue Aufgabe an.
      </div>
    )
  }

  return (
    <div className="space-y-4" role="list">
      {filteredTodos.map((todo) => (
        <TodoItem key={todo.id} todo={todo} onEdit={onEdit} />
      ))}
    </div>
  )
}
