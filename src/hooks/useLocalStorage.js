import { useCallback, useEffect, useRef, useState } from 'react'

const STORAGE_VERSION = 'v1'

function safeParse(value, fallback) {
  try {
    const parsed = JSON.parse(value)
    if (parsed?.version !== STORAGE_VERSION) {
      return fallback
    }
    return parsed?.data ?? fallback
  } catch (error) {
    console.warn('[useLocalStorage] Failed to parse value, returning fallback.', error)
    return fallback
  }
}

export function useLocalStorage(key, initialValue) {
  const storageKey = `${key}:${STORAGE_VERSION}`
  const [storedValue, setStoredValue] = useState(() => {
    if (typeof window === 'undefined') return initialValue
    const item = window.localStorage.getItem(storageKey)
    return item == null ? initialValue : safeParse(item, initialValue)
  })

  const latestValue = useRef(storedValue)
  latestValue.current = storedValue

  useEffect(() => {
    if (typeof window === 'undefined') return undefined
    const handleStorage = (event) => {
      if (event.key === storageKey && event.newValue) {
        setStoredValue(safeParse(event.newValue, initialValue))
      }
    }
    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [initialValue, storageKey])

  const setValue = useCallback(
    (value) => {
      if (typeof window === 'undefined') return
      const nextValue = value instanceof Function ? value(latestValue.current) : value
      setStoredValue(nextValue)
      try {
        window.localStorage.setItem(storageKey, JSON.stringify({ version: STORAGE_VERSION, data: nextValue }))
      } catch (error) {
        console.warn('[useLocalStorage] Failed to persist value.', error)
      }
    },
    [storageKey]
  )

  return [storedValue, setValue]
}
