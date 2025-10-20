import { useRef, useState } from 'react'
import { useTodosStore } from '../state/useTodosStore'

export default function ExportImport() {
  const {
    actions: { exportToJson, importFromJson }
  } = useTodosStore()
  const fileInputRef = useRef(null)
  const [feedback, setFeedback] = useState('')

  const handleExport = () => {
    const content = exportToJson()
    const blob = new Blob([content], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `todo-backup-${new Date().toISOString()}.json`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
    setFeedback('Daten exportiert.')
  }

  const handleImportClick = () => {
    fileInputRef.current?.click()
  }

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    try {
      const text = await file.text()
      importFromJson(text)
      setFeedback('Import erfolgreich.')
    } catch (error) {
      console.error(error)
      setFeedback('Import fehlgeschlagen. Bitte Datei prüfen.')
    } finally {
      event.target.value = ''
    }
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-sm font-semibold text-slate-700">Backup</h2>
      <p className="mt-2 text-sm text-slate-600">
        Exportiere deine Aufgaben als JSON-Datei oder spiele ein Backup wieder ein.
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={handleExport}
          className="rounded-lg border border-slate-200 px-4 py-2 text-sm text-slate-600 hover:bg-slate-100"
        >
          Exportieren
        </button>
        <button
          type="button"
          onClick={handleImportClick}
          className="rounded-lg border border-slate-200 px-4 py-2 text-sm text-slate-600 hover:bg-slate-100"
        >
          Importieren
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="application/json"
          onChange={handleFileChange}
          className="hidden"
        />
      </div>
      {feedback && <p className="mt-3 text-xs text-slate-500">{feedback}</p>}
    </section>
  )
}
