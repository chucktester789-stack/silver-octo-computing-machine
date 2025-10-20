import { useState } from 'react'
import Header from './components/Header'
import TodoForm from './components/TodoForm'
import TodoList from './components/TodoList'
import Footer from './components/Footer'

function App() {
  const [todos, setTodos] = useState([
    { id: 1, text: 'React lernen', completed: false, category: 'Studium' },
    { id: 2, text: 'Portfolio-Projekt starten', completed: false, category: 'Studium' },
    { id: 3, text: 'Einkaufen gehen', completed: true, category: 'Privat' }
  ])
  const [filter, setFilter] = useState('all') // 'all', 'active', 'completed'

  // Todo hinzufügen
  const addTodo = (text, category) => {
    const newTodo = {
      id: Date.now(),
      text: text,
      completed: false,
      category: category
    }
    setTodos([...todos, newTodo])
  }

  // Todo als erledigt markieren
  const toggleTodo = (id) => {
    setTodos(todos.map(todo => 
      todo.id === id ? { ...todo, completed: !todo.completed } : todo
    ))
  }

  // Todo löschen
  const deleteTodo = (id) => {
    setTodos(todos.filter(todo => todo.id !== id))
  }

  // Gefilterte Todos
  const filteredTodos = todos.filter(todo => {
    if (filter === 'active') return !todo.completed
    if (filter === 'completed') return todo.completed
    return true // 'all'
  })

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <Header />
      
      <main className="container mx-auto px-4 py-8 max-w-3xl">
        {/* Landing Section */}
        <div className="bg-white rounded-lg shadow-lg p-8 mb-8">
          <h2 className="text-3xl font-bold text-gray-800 mb-4">
            Willkommen zur Todo-App! 📝
          </h2>
          <p className="text-gray-600 mb-4">
            Diese App hilft dir, deine Aufgaben zu organisieren. Du kannst Todos hinzufügen, 
            als erledigt markieren und nach Status filtern.
          </p>
          <div className="flex gap-4 text-sm">
            <div className="bg-blue-100 px-4 py-2 rounded">
              ✅ Aufgaben erstellen
            </div>
            <div className="bg-green-100 px-4 py-2 rounded">
              🎯 Kategorien nutzen
            </div>
            <div className="bg-purple-100 px-4 py-2 rounded">
              🔍 Filtern & Sortieren
            </div>
          </div>
        </div>

        {/* Todo Form */}
        <TodoForm onAddTodo={addTodo} />

        {/* Filter Buttons */}
        <div className="flex gap-2 mb-6 justify-center">
          <button
            onClick={() => setFilter('all')}
            className={`px-4 py-2 rounded-lg font-medium transition ${
              filter === 'all' 
                ? 'bg-blue-500 text-white' 
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            Alle ({todos.length})
          </button>
          <button
            onClick={() => setFilter('active')}
            className={`px-4 py-2 rounded-lg font-medium transition ${
              filter === 'active' 
                ? 'bg-blue-500 text-white' 
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            Aktiv ({todos.filter(t => !t.completed).length})
          </button>
          <button
            onClick={() => setFilter('completed')}
            className={`px-4 py-2 rounded-lg font-medium transition ${
              filter === 'completed' 
                ? 'bg-blue-500 text-white' 
                : 'bg-white text-gray-700 hover:bg-gray-100'
            }`}
          >
            Erledigt ({todos.filter(t => t.completed).length})
          </button>
        </div>

        {/* Todo List */}
        <TodoList 
          todos={filteredTodos} 
          onToggleTodo={toggleTodo}
          onDeleteTodo={deleteTodo}
        />
      </main>

      <Footer />
    </div>
  )
}

export default App