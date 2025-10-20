import { formatTime, isToday } from './dates'

const scheduledReminders = new Map()

function canNotify() {
  return typeof window !== 'undefined' && 'Notification' in window
}

export function getPermissionStatus() {
  if (!canNotify()) return 'unsupported'
  return window.Notification.permission
}

export async function requestPermission() {
  if (!canNotify()) return 'unsupported'
  try {
    const result = await window.Notification.requestPermission()
    return result
  } catch (error) {
    console.warn('Permission request failed', error)
    return getPermissionStatus()
  }
}

function buildNotification(todo) {
  const title = `🔔 ${todo.title}`
  const bodyTime = todo.dueAt
    ? formatTime(todo.dueAt)
    : isToday(todo.remindAt)
    ? 'Fällig heute'
    : ''
  return {
    title,
    options: {
      body: bodyTime ? `Fällig um ${bodyTime}` : 'Aufgabe erinnern',
      tag: todo.id
    }
  }
}

function showNotification(todo) {
  if (getPermissionStatus() !== 'granted') return
  const { title, options } = buildNotification(todo)
  try {
    const notification = new window.Notification(title, options)
    notification.onclick = () => {
      window.focus()
    }
  } catch (error) {
    console.warn('Notification failed', error)
  }
}

export function clearReminder(todoId) {
  const timeout = scheduledReminders.get(todoId)
  if (timeout) {
    clearTimeout(timeout)
    scheduledReminders.delete(todoId)
  }
}

export function scheduleReminder(todo, { onTrigger } = {}) {
  clearReminder(todo.id)
  if (!canNotify()) return
  if (!todo.remindAt || todo.completed) return
  if (getPermissionStatus() !== 'granted') return
  const delay = new Date(todo.remindAt).getTime() - Date.now()
  if (delay <= 0) return
  const timeout = window.setTimeout(() => {
    showNotification(todo)
    scheduledReminders.delete(todo.id)
    if (typeof onTrigger === 'function') {
      onTrigger(todo)
    }
  }, delay)
  scheduledReminders.set(todo.id, timeout)
}

export function rescheduleAll(todos, options) {
  scheduledReminders.forEach((timeout) => clearTimeout(timeout))
  scheduledReminders.clear()
  todos.forEach((todo) => scheduleReminder(todo, options))
}

export function getMissedReminderIds(todos) {
  const now = Date.now()
  return todos
    .filter((todo) => todo.remindAt && !todo.completed)
    .filter((todo) => new Date(todo.remindAt).getTime() < now)
    .map((todo) => todo.id)
}
