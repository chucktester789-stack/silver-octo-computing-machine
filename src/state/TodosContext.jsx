/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useMemo, useReducer } from 'react'
import { CATEGORIES } from '../constants'
import { useLocalStorage } from '../hooks/useLocalStorage'

const TodosContext = createContext(null)

const initialState = {
  todos: [],
  filters: {
    status: 'all',
    category: 'all'
  }
}

function createTodo(payload) {
  const now = new Date().toISOString()
  return {
    id: crypto.randomUUID(),
    title: payload.title.trim(),
    description: payload.description?.trim() ?? '',
    category: payload.category,
    dueDate: payload.dueDate ?? null,
    completed: false,
    createdAt: now,
    updatedAt: now
  }
}

function updateTodo(existing, updates) {
  return {
    ...existing,
    ...updates,
    title: (updates.title ?? existing.title).trim(),
    description: updates.description?.trim() ?? existing.description,
    category: updates.category ?? existing.category,
    dueDate: updates.dueDate ?? existing.dueDate,
    updatedAt: new Date().toISOString()
  }
}

function reducer(state, action) {
  switch (action.type) {
    case 'ADD_TODO': {
      return { ...state, todos: [...state.todos, createTodo(action.payload)] }
    }
    case 'TOGGLE_TODO': {
      return {
        ...state,
        todos: state.todos.map((todo) =>
          todo.id === action.payload
            ? { ...todo, completed: !todo.completed, updatedAt: new Date().toISOString() }
            : todo
        )
      }
    }
    case 'DELETE_TODO': {
      return { ...state, todos: state.todos.filter((todo) => todo.id !== action.payload) }
    }
    case 'UPDATE_TODO': {
      return {
        ...state,
        todos: state.todos.map((todo) => (todo.id === action.payload.id ? updateTodo(todo, action.payload.updates) : todo))
      }
    }
    case 'SET_FILTERS': {
      return { ...state, filters: { ...state.filters, ...action.payload } }
    }
    default:
      return state
  }
}

function hydrateState(saved) {
  if (!saved) return initialState
  return {
    todos: Array.isArray(saved.todos) ? saved.todos : [],
    filters: {
      status: saved.filters?.status ?? 'all',
      category: saved.filters?.category ?? 'all'
    }
  }
}

function isValidCategory(category) {
  return category === 'all' || CATEGORIES.includes(category)
}

function isDueToday(todo) {
  if (!todo.dueDate) return false
  const today = new Date()
  const due = new Date(todo.dueDate)
  return (
    due.getFullYear() === today.getFullYear() &&
    due.getMonth() === today.getMonth() &&
    due.getDate() === today.getDate()
  )
}

export function TodosProvider({ children }) {
  const [persistedState, setPersistedState] = useLocalStorage('focus-todos-state', initialState)
  const [state, dispatch] = useReducer(reducer, persistedState, hydrateState)

  useEffect(() => {
    setPersistedState(state)
  }, [setPersistedState, state])

  const actions = useMemo(
    () => ({
      addTodo: (payload) => dispatch({ type: 'ADD_TODO', payload }),
      toggleTodo: (id) => dispatch({ type: 'TOGGLE_TODO', payload: id }),
      deleteTodo: (id) => dispatch({ type: 'DELETE_TODO', payload: id }),
      updateTodo: (id, updates) => dispatch({ type: 'UPDATE_TODO', payload: { id, updates } }),
      setFilters: (filters) => {
        const nextFilters = { ...filters }
        if (nextFilters.category && !isValidCategory(nextFilters.category)) {
          nextFilters.category = 'all'
        }
        dispatch({ type: 'SET_FILTERS', payload: nextFilters })
      }
    }),
    [dispatch]
  )

  const filteredTodos = useMemo(() => {
    return state.todos.filter((todo) => {
      if (state.filters.status === 'active' && todo.completed) return false
      if (state.filters.status === 'completed' && !todo.completed) return false
      if (state.filters.category !== 'all' && todo.category !== state.filters.category) return false
      return true
    })
  }, [state.filters.category, state.filters.status, state.todos])

  const stats = useMemo(() => {
    const total = state.todos.length
    const completed = state.todos.filter((todo) => todo.completed).length
    const active = total - completed
    const dueToday = state.todos.filter(isDueToday).length
    return { total, completed, active, dueToday }
  }, [state.todos])

  const value = useMemo(
    () => ({
      state,
      filteredTodos,
      stats,
      ...actions
    }),
    [actions, filteredTodos, state, stats]
  )

  return <TodosContext.Provider value={value}>{children}</TodosContext.Provider>
}

export function useTodos() {
  const context = useContext(TodosContext)
  if (!context) {
    throw new Error('useTodos must be used within TodosProvider')
  }
  return context
}
