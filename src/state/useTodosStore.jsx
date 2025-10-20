import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useState
} from 'react'
import {
  DEFAULT_FILTERS,
  exportState,
  importState,
  loadAppState,
  persistFilters,
  persistTodos
} from '../services/storage'
import {
  getMissedReminderIds,
  getPermissionStatus,
  requestPermission,
  rescheduleAll
} from '../services/reminders'
import {
  formatLongDate,
  isOverdue,
  isSameDay,
  isToday,
  isWithinWeek
} from '../services/dates'

const TodosContext = createContext(null)

const priorityWeight = {
  high: 0,
  normal: 1,
  low: 2
}

const initialState = {
  todos: [],
  filters: { ...DEFAULT_FILTERS },
  missedReminders: [],
  hydrated: false
}

function normaliseTags(tags = []) {
  return [...new Set(tags.map((tag) => tag.toLowerCase().trim()).filter(Boolean))]
}

function createId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID()
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`
}

function createTodo(payload) {
  const now = new Date().toISOString()
  return {
    id: createId(),
    title: payload.title.trim(),
    category: payload.category?.trim() ?? '',
    completed: false,
    dueAt: payload.dueAt ?? undefined,
    hasTime: Boolean(payload.hasTime && payload.dueAt),
    priority: payload.priority ?? 'normal',
    tags: normaliseTags(payload.tags),
    remindAt: payload.remindAt ?? undefined,
    createdAt: now,
    updatedAt: now
  }
}

function updateTodo(existing, patch) {
  const updatedAt = new Date().toISOString()
  const next = {
    ...existing,
    ...patch,
    title: (patch.title ?? existing.title).trim(),
    category: (patch.category ?? existing.category)?.trim() ?? '',
    priority: patch.priority ?? existing.priority,
    tags: normaliseTags(patch.tags ?? existing.tags),
    hasTime: Boolean(patch.hasTime ?? existing.hasTime)
  }
  next.updatedAt = updatedAt
  return next
}

function reducer(state, action) {
  switch (action.type) {
    case 'hydrate':
      return {
        ...state,
        todos: action.payload.todos ?? [],
        filters: action.payload.filters ?? { ...DEFAULT_FILTERS },
        hydrated: true
      }
    case 'addTodo':
      return { ...state, todos: [...state.todos, action.todo] }
    case 'updateTodo':
      return {
        ...state,
        todos: state.todos.map((todo) =>
          todo.id === action.id ? updateTodo(todo, action.patch) : todo
        )
      }
    case 'toggleTodo':
      return {
        ...state,
        todos: state.todos.map((todo) =>
          todo.id === action.id
            ? {
                ...todo,
                completed: !todo.completed,
                updatedAt: new Date().toISOString()
              }
            : todo
        )
      }
    case 'deleteTodo':
      return {
        ...state,
        todos: state.todos.filter((todo) => todo.id !== action.id)
      }
    case 'setFilters':
      return {
        ...state,
        filters: { ...state.filters, ...action.filters }
      }
    case 'resetFilters':
      return {
        ...state,
        filters: { ...DEFAULT_FILTERS }
      }
    case 'replaceState':
      return {
        ...state,
        todos: action.payload.todos ?? [],
        filters: action.payload.filters ?? { ...DEFAULT_FILTERS }
      }
    case 'setMissed':
      return {
        ...state,
        missedReminders: action.ids
      }
    case 'ackMissed':
      return {
        ...state,
        missedReminders: []
      }
    default:
      return state
  }
}

function applyFilters(todos, filters) {
  return todos.filter((todo) => {
    if (filters.status === 'active' && todo.completed) return false
    if (filters.status === 'completed' && !todo.completed) return false
    if (filters.priority !== 'all' && todo.priority !== filters.priority)
      return false
    if (filters.tag && !todo.tags.includes(filters.tag)) return false
    if (filters.date && todo.dueAt && !isSameDay(todo.dueAt, filters.date))
      return false
    if (filters.range === 'today' && !isToday(todo.dueAt)) return false
    if (filters.range === 'week' && !isWithinWeek(todo.dueAt)) return false
    if (filters.range === 'overdue') {
      if (!todo.dueAt) return false
      if (todo.completed) return false
      if (!isOverdue(todo.dueAt)) return false
    }
    return true
  })
}

function sortTodos(todos) {
  return [...todos].sort((a, b) => {
    if (a.completed !== b.completed) {
      return a.completed ? 1 : -1
    }
    if (a.dueAt && b.dueAt) {
      if (a.dueAt !== b.dueAt) {
        return new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime()
      }
    } else if (a.dueAt && !b.dueAt) {
      return -1
    } else if (!a.dueAt && b.dueAt) {
      return 1
    }

    const aPriority = priorityWeight[a.priority] ?? 1
    const bPriority = priorityWeight[b.priority] ?? 1
    if (aPriority !== bPriority) {
      return aPriority - bPriority
    }

    return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
  })
}

function getTagList(todos) {
  const tags = new Set()
  todos.forEach((todo) => {
    todo.tags.forEach((tag) => tags.add(tag))
  })
  return Array.from(tags).sort()
}

export function TodosProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState)
  const [notificationStatus, setNotificationStatus] = useState('default')

  useEffect(() => {
    const loaded = loadAppState()
    dispatch({ type: 'hydrate', payload: loaded })
    setNotificationStatus(getPermissionStatus())
  }, [])

  useEffect(() => {
    if (!state.hydrated) return
    persistTodos(state.todos)
  }, [state.todos, state.hydrated])

  useEffect(() => {
    if (!state.hydrated) return
    persistFilters(state.filters)
  }, [state.filters, state.hydrated])

  useEffect(() => {
    if (!state.hydrated) return
    rescheduleAll(state.todos)
    const missed = getMissedReminderIds(state.todos)
    dispatch({ type: 'setMissed', ids: missed })
  }, [state.todos, state.hydrated])

  const addTodo = useCallback((payload) => {
    const todo = createTodo(payload)
    dispatch({ type: 'addTodo', todo })
  }, [])

  const updateTodoEntry = useCallback((id, patch) => {
    dispatch({ type: 'updateTodo', id, patch })
  }, [])

  const toggleTodo = useCallback((id) => {
    dispatch({ type: 'toggleTodo', id })
  }, [])

  const deleteTodo = useCallback((id) => {
    dispatch({ type: 'deleteTodo', id })
  }, [])

  const setFilters = useCallback((filters) => {
    dispatch({ type: 'setFilters', filters })
  }, [])

  const resetFilters = useCallback(() => {
    dispatch({ type: 'resetFilters' })
  }, [])

  const acknowledgeMissed = useCallback(() => {
    dispatch({ type: 'ackMissed' })
  }, [])

  const handleImport = useCallback((json) => {
    const payload = importState(json)
    dispatch({ type: 'replaceState', payload })
  }, [])

  const handleExport = useCallback(() => {
    return exportState(state)
  }, [state])

  const requestNotifications = useCallback(async () => {
    const result = await requestPermission()
    setNotificationStatus(result)
    if (result === 'granted') {
      rescheduleAll(state.todos)
    }
    return result
  }, [state.todos])

  const filteredTodos = useMemo(() => {
    return sortTodos(applyFilters(state.todos, state.filters))
  }, [state.todos, state.filters])

  const allTags = useMemo(() => getTagList(state.todos), [state.todos])

  const statusCounts = useMemo(() => {
    const total = state.todos.length
    const completed = state.todos.filter((todo) => todo.completed).length
    const active = total - completed
    return { total, completed, active }
  }, [state.todos])

  const value = useMemo(
    () => ({
      state: {
        ...state,
        filteredTodos,
        allTags,
        statusCounts,
        notificationStatus
      },
      actions: {
        addTodo,
        updateTodo: updateTodoEntry,
        toggleTodo,
        deleteTodo,
        setFilters,
        resetFilters,
        acknowledgeMissed,
        importFromJson: handleImport,
        exportToJson: handleExport,
        requestNotifications
      }
    }),
    [
      state,
      filteredTodos,
      allTags,
      statusCounts,
      notificationStatus,
      addTodo,
      updateTodoEntry,
      toggleTodo,
      deleteTodo,
      setFilters,
      resetFilters,
      acknowledgeMissed,
      handleImport,
      handleExport,
      requestNotifications
    ]
  )

  return <TodosContext.Provider value={value}>{children}</TodosContext.Provider>
}

export function useTodosStore() {
  const context = useContext(TodosContext)
  if (!context) {
    throw new Error('useTodosStore must be used within TodosProvider')
  }
  return context
}

export function formatMissedReminderList(todos, missedIds) {
  return missedIds
    .map((id) => todos.find((todo) => todo.id === id))
    .filter(Boolean)
    .map((todo) => `${todo.title} – ${formatLongDate(todo.remindAt ?? todo.dueAt)}`)
}
