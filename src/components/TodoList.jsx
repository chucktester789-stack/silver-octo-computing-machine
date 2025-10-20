import EmptyState from './EmptyState'
import TodoItem from './TodoItem'
import { useTodos } from '../state/TodosContext'

export default function TodoList({ onEditTodo }) {
  const { filteredTodos, state, toggleTodo, deleteTodo } = useTodos()
  const hasTodos = state.todos.length > 0

  if (filteredTodos.length === 0) {
    return <EmptyState hasTodos={hasTodos} />
  }

  return (
    <div className="space-y-4">
      {filteredTodos.map((todo) => (
        <TodoItem
          key={todo.id}
          todo={todo}
          onToggle={() => toggleTodo(todo.id)}
          onDelete={() => deleteTodo(todo.id)}
          onEdit={() => onEditTodo?.(todo)}
        />
      ))}
    </div>
  )
}
