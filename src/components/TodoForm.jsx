import { useEffect, useMemo, useState } from 'react'
import { CATEGORIES } from '../constants'

const initialForm = {
  title: '',
  description: '',
  category: CATEGORIES[0],
  dueDate: ''
}

function validate(formState) {
  const errors = {}
  const title = formState.title.trim()
  if (!title) {
    errors.title = 'Bitte gib einen Titel ein.'
  } else if (title.length > 80) {
    errors.title = 'Maximal 80 Zeichen erlaubt.'
  }

  if (!CATEGORIES.includes(formState.category)) {
    errors.category = 'Kategorie muss aus der Liste gewählt werden.'
  }

  if (formState.dueDate) {
    const due = new Date(formState.dueDate)
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    if (Number.isNaN(due.getTime())) {
      errors.dueDate = 'Ungültiges Datum.'
    } else if (due < today) {
      errors.dueDate = 'Fälligkeitsdatum darf nicht in der Vergangenheit liegen.'
    }
  }

  return errors
}

export default function TodoForm({
  initialValues,
  onSubmit,
  onCancel,
  submitLabel = 'Todo anlegen',
  titleText = 'Neues Todo',
  descriptionText = 'Plane fokussierte Arbeit: Titel wählen, optional beschreiben, Kategorie setzen und mit Datum verankern.'
}) {
  const [formState, setFormState] = useState(initialValues ?? initialForm)

  useEffect(() => {
    setFormState(initialValues ?? initialForm)
  }, [initialValues])

  const errors = useMemo(() => validate(formState), [formState])
  const isValid = Object.keys(errors).length === 0

  const handleChange = (event) => {
    const { name, value } = event.target
    setFormState((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    const currentErrors = validate(formState)
    if (Object.keys(currentErrors).length > 0) {
      return
    }
    onSubmit?.({
      title: formState.title.trim(),
      description: formState.description.trim(),
      category: formState.category,
      dueDate: formState.dueDate || null
    })
    setFormState(initialForm)
  }

  return (
    <form className="space-y-6 rounded-2xl bg-slate-900/60 p-6 shadow-xl shadow-slate-900/40" onSubmit={handleSubmit}>
      <div className="space-y-2">
        <h2 className="text-xl font-semibold text-slate-50">{titleText}</h2>
        <p className="text-sm text-slate-400">{descriptionText}</p>
      </div>
      <div className="grid gap-5 md:grid-cols-2">
        <div className="space-y-2 md:col-span-2">
          <label className="block text-sm font-medium text-slate-200" htmlFor="title">
            Titel <span className="text-indigo-300">*</span>
          </label>
          <input
            id="title"
            name="title"
            type="text"
            value={formState.title}
            onChange={handleChange}
            aria-invalid={errors.title ? 'true' : 'false'}
            aria-describedby={errors.title ? 'title-error' : undefined}
            className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-base text-slate-50 placeholder-slate-500 focus:border-indigo-400"
            placeholder="Z.B. Konzept finalisieren"
          />
          {errors.title && (
            <p id="title-error" className="text-sm text-rose-300">
              {errors.title}
            </p>
          )}
        </div>
        <div className="space-y-2">
          <label className="block text-sm font-medium text-slate-200" htmlFor="category">
            Kategorie
          </label>
          <select
            id="category"
            name="category"
            value={formState.category}
            onChange={handleChange}
            aria-invalid={errors.category ? 'true' : 'false'}
            aria-describedby={errors.category ? 'category-error' : undefined}
            className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-base text-slate-50 focus:border-indigo-400"
          >
            {CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
          {errors.category && (
            <p id="category-error" className="text-sm text-rose-300">
              {errors.category}
            </p>
          )}
        </div>
        <div className="space-y-2">
          <label className="block text-sm font-medium text-slate-200" htmlFor="dueDate">
            Fällig am
          </label>
          <input
            id="dueDate"
            name="dueDate"
            type="date"
            value={formState.dueDate ?? ''}
            onChange={handleChange}
            aria-invalid={errors.dueDate ? 'true' : 'false'}
            aria-describedby={errors.dueDate ? 'dueDate-error' : undefined}
            className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-base text-slate-50 focus:border-indigo-400"
          />
          {errors.dueDate && (
            <p id="dueDate-error" className="text-sm text-rose-300">
              {errors.dueDate}
            </p>
          )}
        </div>
        <div className="space-y-2 md:col-span-2">
          <label className="block text-sm font-medium text-slate-200" htmlFor="description">
            Beschreibung
          </label>
          <textarea
            id="description"
            name="description"
            rows={3}
            value={formState.description}
            onChange={handleChange}
            className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-base text-slate-50 placeholder-slate-500 focus:border-indigo-400"
            placeholder="Was muss getan werden?"
          />
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="submit"
          disabled={!isValid}
          className="inline-flex items-center justify-center rounded-full bg-indigo-500 px-5 py-2 text-sm font-semibold text-white shadow-lg shadow-indigo-500/30 transition disabled:cursor-not-allowed disabled:bg-slate-700 disabled:shadow-none"
        >
          {submitLabel}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-full border border-slate-700 px-5 py-2 text-sm font-semibold text-slate-200 transition hover:border-slate-500 hover:text-white"
          >
            Abbrechen
          </button>
        )}
        <p className="text-xs text-slate-500">Alle Angaben bleiben lokal in deinem Browser gespeichert.</p>
      </div>
    </form>
  )
}
