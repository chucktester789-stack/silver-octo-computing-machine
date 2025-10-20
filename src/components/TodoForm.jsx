import { useCallback, useEffect, useMemo, useState } from 'react'
import { useTodosStore } from '../state/useTodosStore'
import { isoToLocalParts, toISO } from '../services/dates'
import { parseTitleInput } from '../services/parser'

const priorityOptions = [
  { value: 'high', label: 'Hoch', className: 'bg-red-100 text-red-700 border border-red-200' },
  { value: 'normal', label: 'Normal', className: 'bg-slate-100 text-slate-700 border border-slate-200' },
  { value: 'low', label: 'Niedrig', className: 'bg-emerald-100 text-emerald-700 border border-emerald-200' }
]

const reminderOptions = [
  { value: 'none', label: 'Keine Erinnerung' },
  { value: 'atTime', label: 'Zum Fälligkeitszeitpunkt' },
  { value: '30m', label: '30 Minuten vorher' },
  { value: '1h', label: '1 Stunde vorher' },
  { value: 'custom', label: 'Benutzerdefiniert' }
]

function dedupeTags(tags) {
  return [...new Set(tags.map((tag) => tag.toLowerCase().trim()).filter(Boolean))]
}

function deriveReminder(todo) {
  if (!todo?.remindAt) {
    return { option: 'none', date: '', time: '' }
  }
  if (todo.dueAt) {
    const due = new Date(todo.dueAt).getTime()
    const remind = new Date(todo.remindAt).getTime()
    const diff = due - remind
    if (diff === 0) return { option: 'atTime', date: '', time: '' }
    if (diff === 30 * 60 * 1000) return { option: '30m', date: '', time: '' }
    if (diff === 60 * 60 * 1000) return { option: '1h', date: '', time: '' }
  }
  const { date, time } = isoToLocalParts(todo.remindAt)
  return { option: 'custom', date, time }
}

function buildPayload({
  title,
  category,
  dueDate,
  dueTime,
  priority,
  tags,
  reminderOption,
  reminderDate,
  reminderTime,
  enableReminder
}) {
  const trimmedTitle = title.trim()
  const dueAt = dueDate ? toISO(dueDate, dueTime || undefined) : undefined
  const hasTime = Boolean(dueTime)
  let remindAt
  if (enableReminder) {
    if (reminderOption === 'atTime') {
      remindAt = dueAt
    } else if (reminderOption === '30m' && dueAt) {
      remindAt = new Date(new Date(dueAt).getTime() - 30 * 60 * 1000).toISOString()
    } else if (reminderOption === '1h' && dueAt) {
      remindAt = new Date(new Date(dueAt).getTime() - 60 * 60 * 1000).toISOString()
    } else if (reminderOption === 'custom') {
      remindAt = reminderDate ? toISO(reminderDate, reminderTime || undefined) : undefined
    }
  }
  if (dueAt && remindAt && new Date(remindAt).getTime() > new Date(dueAt).getTime()) {
    remindAt = dueAt
  }
  return {
    title: trimmedTitle,
    category,
    dueAt,
    hasTime,
    priority,
    tags,
    remindAt
  }
}

export default function TodoForm({ mode = 'create', todo = null, onClose }) {
  const { state, actions } = useTodosStore()
  const isEdit = mode === 'edit'

  const categories = useMemo(() => {
    const set = new Set()
    state.todos.forEach((item) => {
      if (item.category) set.add(item.category)
    })
    if (todo?.category) set.add(todo.category)
    return Array.from(set).sort()
  }, [state.todos, todo])

  const initialTitle = todo?.title ?? ''
  const initialCategory = todo?.category ?? ''
  const initialPriority = todo?.priority ?? 'normal'
  const initialTags = todo?.tags ?? []
  const initialDue = todo?.dueAt ? isoToLocalParts(todo.dueAt) : { date: '', time: '' }
  const initialReminder = deriveReminder(todo)
  const [titleInput, setTitleInput] = useState(initialTitle)
  const [category, setCategory] = useState(initialCategory)
  const [priority, setPriority] = useState(initialPriority)
  const [tags, setTags] = useState(initialTags)
  const [dueDate, setDueDate] = useState(initialDue.date)
  const [dueTime, setDueTime] = useState(todo?.hasTime ? initialDue.time : '')
  const [enableReminder, setEnableReminder] = useState(initialReminder.option !== 'none')
  const [reminderOption, setReminderOption] = useState(initialReminder.option)
  const [reminderDate, setReminderDate] = useState(initialReminder.date)
  const [reminderTime, setReminderTime] = useState(initialReminder.time)
  const [newTag, setNewTag] = useState('')
  const [error, setError] = useState('')
  const [priorityTouched, setPriorityTouched] = useState(isEdit)
  const [timeTouched, setTimeTouched] = useState(Boolean(todo?.hasTime))

  useEffect(() => {
    if (isEdit && todo) {
      setTitleInput(todo.title)
      setCategory(todo.category ?? '')
      setPriority(todo.priority ?? 'normal')
      setTags(todo.tags ?? [])
      const due = todo.dueAt ? isoToLocalParts(todo.dueAt) : { date: '', time: '' }
      setDueDate(due.date)
      setDueTime(todo.hasTime ? due.time : '')
      const reminder = deriveReminder(todo)
      setEnableReminder(reminder.option !== 'none')
      setReminderOption(reminder.option)
      setReminderDate(reminder.date)
      setReminderTime(reminder.time)
    }
  }, [isEdit, todo])

  const addTag = useCallback((tag) => {
    const clean = tag.toLowerCase().trim()
    if (!clean) return
    setTags((prev) => dedupeTags([...prev, clean]))
  }, [])

  const removeTag = (tag) => {
    setTags((prev) => prev.filter((item) => item !== tag))
  }

  const handleTagKeyDown = (event) => {
    if (event.key === 'Enter' || event.key === ',' || event.key === ' ') {
      event.preventDefault()
      if (newTag.trim()) {
        addTag(newTag)
        setNewTag('')
      }
    }
  }

  const handleTitleBlur = () => {
    const parsed = parseTitleInput(titleInput)
    setTitleInput(parsed.title || titleInput.trim())
    if (parsed.tags.length) {
      setTags((prev) => dedupeTags([...prev, ...parsed.tags]))
    }
    if (parsed.priority && !priorityTouched) {
      setPriority(parsed.priority)
    }
    if (parsed.time && !timeTouched) {
      setDueTime(parsed.time)
      setTimeTouched(true)
    }
  }

  const handleReminderToggle = async () => {
    setError('')
    if (!enableReminder) {
      const permission = await actions.requestNotifications()
      if (permission !== 'granted') {
        setError('Benachrichtigungen sind blockiert oder nicht verfügbar.')
        return
      }
      if (!dueDate && reminderOption !== 'custom') {
        setReminderOption('custom')
      }
      setEnableReminder(true)
    } else {
      setEnableReminder(false)
      setReminderOption('none')
    }
  }

  const resetForm = () => {
    setTitleInput('')
    setCategory(categories[0] ?? '')
    setPriority('normal')
    setTags([])
    setDueDate('')
    setDueTime('')
    setEnableReminder(false)
    setReminderOption('none')
    setReminderDate('')
    setReminderTime('')
    setNewTag('')
    setError('')
    setPriorityTouched(false)
    setTimeTouched(false)
  }

  const onSubmit = async (event) => {
    event.preventDefault()
    setError('')
    const parsed = parseTitleInput(titleInput)
    const finalTitle = (parsed.title || titleInput).trim()
    if (!finalTitle) {
      setError('Bitte gib einen Titel ein.')
      return
    }
    const combinedTags = dedupeTags([...tags, ...parsed.tags])
    const nextPriority = priorityTouched
      ? priority
      : parsed.priority ?? priority
    let nextDueTime = dueTime
    if (!timeTouched && parsed.time) {
      nextDueTime = parsed.time
    }
    const payload = buildPayload({
      title: finalTitle,
      category,
      dueDate,
      dueTime: nextDueTime,
      priority: nextPriority,
      tags: combinedTags,
      reminderOption,
      reminderDate,
      reminderTime,
      enableReminder
    })
    if (enableReminder && !payload.remindAt) {
      setError('Bitte wähle einen gültigen Erinnerungstermin.')
      return
    }
    if (!enableReminder) {
      payload.remindAt = undefined
    }
    payload.hasTime = Boolean(nextDueTime)

    if (isEdit && todo) {
      actions.updateTodo(todo.id, payload)
      onClose?.()
    } else {
      actions.addTodo(payload)
      resetForm()
    }
  }

  const onKeyDown = (event) => {
    if (event.key === 'Escape') {
      event.stopPropagation()
      onClose?.()
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      onKeyDown={onKeyDown}
      className="bg-white rounded-xl shadow-sm border border-slate-200 p-6"
      aria-label={isEdit ? 'Aufgabe bearbeiten' : 'Neue Aufgabe hinzufügen'}
    >
      {isEdit && (
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-slate-800">Aufgabe bearbeiten</h2>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-500 hover:text-slate-700"
          >
            ×
          </button>
        </div>
      )}
      <div className="grid gap-4 md:grid-cols-2">
        <label className="md:col-span-2">
          <span className="block text-sm font-medium text-slate-600 mb-1">
            Titel
          </span>
          <input
            type="text"
            required
            value={titleInput}
            onChange={(event) => setTitleInput(event.target.value)}
            onBlur={handleTitleBlur}
            placeholder="Bericht schreiben #uni !high @18:30"
            className="w-full rounded-lg border border-slate-300 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            aria-required="true"
          />
        </label>
        <label>
          <span className="block text-sm font-medium text-slate-600 mb-1">
            Kategorie
          </span>
          <input
            list="category-options"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            placeholder="Kategorie wählen"
            className="w-full rounded-lg border border-slate-300 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <datalist id="category-options">
            {categories.map((item) => (
              <option key={item} value={item} />
            ))}
          </datalist>
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label>
            <span className="block text-sm font-medium text-slate-600 mb-1">
              Fällig am
            </span>
            <input
              type="date"
              value={dueDate}
              onChange={(event) => {
                setDueDate(event.target.value)
                if (!event.target.value) {
                  setDueTime('')
                  setTimeTouched(false)
                }
              }}
              className="w-full rounded-lg border border-slate-300 px-3 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </label>
          <label>
            <span className="block text-sm font-medium text-slate-600 mb-1">
              Uhrzeit (optional)
            </span>
            <input
              type="time"
              value={dueTime}
              onChange={(event) => {
                setDueTime(event.target.value)
                setTimeTouched(Boolean(event.target.value))
              }}
              disabled={!dueDate}
              className="w-full rounded-lg border border-slate-300 px-3 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-slate-100 disabled:text-slate-400"
            />
          </label>
        </div>
        <div className="md:col-span-2">
          <span className="block text-sm font-medium text-slate-600 mb-2">
            Dringlichkeit
          </span>
          <div className="flex gap-3" role="radiogroup" aria-label="Dringlichkeit wählen">
            {priorityOptions.map((option) => (
              <button
                type="button"
                key={option.value}
                onClick={() => {
                  setPriority(option.value)
                  setPriorityTouched(true)
                }}
                className={`px-3 py-2 rounded-full text-sm font-medium transition focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                  priority === option.value
                    ? option.className
                    : 'bg-white border border-slate-200 text-slate-600'
                }`}
                role="radio"
                aria-checked={priority === option.value}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
        <div className="md:col-span-2">
          <span className="block text-sm font-medium text-slate-600 mb-2">
            Tags
          </span>
          <div className="flex flex-wrap gap-2 mb-2">
            {tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 rounded-full bg-indigo-100 text-indigo-700 px-3 py-1 text-xs"
              >
                #{tag}
                <button
                  type="button"
                  className="text-indigo-500 hover:text-indigo-700"
                  onClick={() => removeTag(tag)}
                  aria-label={`Tag ${tag} entfernen`}
                >
                  ×
                </button>
              </span>
            ))}
          </div>
          <input
            type="text"
            value={newTag}
            onChange={(event) => setNewTag(event.target.value.toLowerCase())}
            onKeyDown={handleTagKeyDown}
            placeholder="Tag hinzufügen und Enter drücken"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <div className="md:col-span-2 border-t border-slate-200 pt-4">
          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={enableReminder}
                onChange={handleReminderToggle}
                className="w-4 h-4 text-indigo-600"
              />
              <span className="text-sm font-medium text-slate-700">
                Benachrichtigen
              </span>
            </label>
            {state.notificationStatus !== 'granted' && (
              <span className="text-xs text-slate-500">
                Status: {state.notificationStatus}
              </span>
            )}
          </div>
          {enableReminder && (
            <div className="mt-4 space-y-3">
              <label className="block">
                <span className="block text-sm font-medium text-slate-600 mb-1">
                  Erinnerung
                </span>
                <select
                  value={reminderOption}
                  onChange={(event) => setReminderOption(event.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  {reminderOptions.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>
              {reminderOption === 'custom' && (
                <div className="grid grid-cols-2 gap-3">
                  <label>
                    <span className="block text-sm font-medium text-slate-600 mb-1">
                      Datum
                    </span>
                    <input
                      type="date"
                      value={reminderDate}
                      onChange={(event) => setReminderDate(event.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </label>
                  <label>
                    <span className="block text-sm font-medium text-slate-600 mb-1">
                      Uhrzeit
                    </span>
                    <input
                      type="time"
                      value={reminderTime}
                      onChange={(event) => setReminderTime(event.target.value)}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </label>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      {error && <p className="text-sm text-red-600 mt-4">{error}</p>}
      <div className="mt-6 flex justify-end gap-3">
        {isEdit && (
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-slate-300 text-slate-600 hover:bg-slate-100"
          >
            Abbrechen
          </button>
        )}
        <button
          type="submit"
          className="px-5 py-2 rounded-lg bg-indigo-600 text-white font-semibold hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          {isEdit ? 'Speichern' : 'Aufgabe anlegen'}
        </button>
      </div>
    </form>
  )
}
