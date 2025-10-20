const STORAGE_VERSION_KEY = 'appSchemaVersion'
const TODO_STORAGE_KEY = 'app.v2.todos'
const PREF_STORAGE_KEY = 'app.v2.pref'
const CURRENT_VERSION = 2

export const DEFAULT_FILTERS = {
  status: 'all',
  priority: 'all',
  tag: null,
  range: 'all',
  date: null
}

function safeParse(json, fallback) {
  try {
    return json ? JSON.parse(json) : fallback
  } catch (error) {
    console.warn('Storage parse failed', error)
    return fallback
  }
}

function createId(fallback) {
  if (fallback) return `${fallback}`
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID()
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`
}

function normaliseTodo(todo) {
  const now = new Date().toISOString()
  const id = createId(todo.id)
  return {
    id,
    title: todo.title ?? todo.text ?? '',
    category: todo.category ?? '',
    completed: Boolean(todo.completed),
    dueAt: todo.dueAt ?? undefined,
    hasTime: Boolean(todo.hasTime),
    priority: todo.priority ?? 'normal',
    tags: Array.isArray(todo.tags)
      ? [...new Set(todo.tags.map((tag) => tag.toLowerCase().trim()).filter(Boolean))]
      : [],
    remindAt: todo.remindAt ?? undefined,
    createdAt: todo.createdAt ?? now,
    updatedAt: todo.updatedAt ?? now
  }
}

function migrateLegacyTodos(raw) {
  if (!Array.isArray(raw)) return []
  const now = new Date().toISOString()
  return raw.map((legacy, index) => ({
    id: `${legacy.id ?? Date.now() + index}`,
    title: legacy.title ?? legacy.text ?? 'Unbenannte Aufgabe',
    category: legacy.category ?? '',
    completed: Boolean(legacy.completed),
    priority: 'normal',
    tags: [],
    hasTime: false,
    dueAt: undefined,
    remindAt: undefined,
    createdAt: legacy.createdAt ?? now,
    updatedAt: legacy.updatedAt ?? now
  }))
}

function writeInitialState(todos, filters) {
  try {
    localStorage.setItem(STORAGE_VERSION_KEY, String(CURRENT_VERSION))
    localStorage.setItem(TODO_STORAGE_KEY, JSON.stringify(todos))
    localStorage.setItem(PREF_STORAGE_KEY, JSON.stringify(filters))
  } catch (error) {
    console.warn('Failed to persist initial state', error)
  }
}

export function loadAppState() {
  if (typeof window === 'undefined') {
    return { todos: [], filters: { ...DEFAULT_FILTERS }, version: CURRENT_VERSION }
  }

  const storedVersion = Number.parseInt(
    window.localStorage.getItem(STORAGE_VERSION_KEY) ?? '0',
    10
  )

  if (storedVersion === CURRENT_VERSION) {
    const todos = safeParse(
      window.localStorage.getItem(TODO_STORAGE_KEY),
      []
    ).map(normaliseTodo)
    const filters = {
      ...DEFAULT_FILTERS,
      ...safeParse(window.localStorage.getItem(PREF_STORAGE_KEY), {})
    }
    return { todos, filters, version: CURRENT_VERSION }
  }

  const legacy = safeParse(window.localStorage.getItem('todos'), [])
  const migratedTodos = migrateLegacyTodos(legacy).map(normaliseTodo)
  const filters = { ...DEFAULT_FILTERS }
  writeInitialState(migratedTodos, filters)
  return { todos: migratedTodos, filters, version: CURRENT_VERSION, migrated: true }
}

export function persistTodos(todos) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(STORAGE_VERSION_KEY, String(CURRENT_VERSION))
    window.localStorage.setItem(TODO_STORAGE_KEY, JSON.stringify(todos))
  } catch (error) {
    console.warn('Failed to store todos', error)
  }
}

export function persistFilters(filters) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(PREF_STORAGE_KEY, JSON.stringify(filters))
  } catch (error) {
    console.warn('Failed to store filters', error)
  }
}

export function exportState(state) {
  const payload = {
    version: CURRENT_VERSION,
    exportedAt: new Date().toISOString(),
    todos: state.todos,
    filters: state.filters
  }
  return JSON.stringify(payload, null, 2)
}

export function importState(json) {
  const payload = JSON.parse(json)
  if (!payload || payload.version !== CURRENT_VERSION) {
    throw new Error('Ungültige oder inkompatible Datei')
  }
  const todos = Array.isArray(payload.todos)
    ? payload.todos.map(normaliseTodo)
    : []
  const filters = { ...DEFAULT_FILTERS, ...(payload.filters ?? {}) }
  return { todos, filters }
}

export function clearStorage() {
  if (typeof window === 'undefined') return
  window.localStorage.removeItem(TODO_STORAGE_KEY)
  window.localStorage.removeItem(PREF_STORAGE_KEY)
  window.localStorage.removeItem(STORAGE_VERSION_KEY)
}
