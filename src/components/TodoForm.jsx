import { useState } from 'react'

function TodoForm({ onAddTodo }) {
  const [text, setText] = useState('')
  const [category, setCategory] = useState('Studium')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (text.trim()) {
      onAddTodo(text, category)
      setText('')
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-lg p-6 mb-6">
      <div className="flex flex-col md:flex-row gap-4">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Neue Aufgabe eingeben..."
          className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="Studium">Studium</option>
          <option value="Privat">Privat</option>
          <option value="Arbeit">Arbeit</option>
        </select>

        <button
          type="submit"
          className="px-6 py-3 bg-blue-500 text-white font-medium rounded-lg hover:bg-blue-600 transition"
        >
          Hinzufügen
        </button>
      </div>
    </form>
  )
}

export default TodoForm