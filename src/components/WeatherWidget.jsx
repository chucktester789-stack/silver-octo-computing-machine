import { useEffect, useMemo, useState } from 'react'

const API_URL =
  'https://api.open-meteo.com/v1/forecast?latitude=47.615&longitude=7.6646&hourly=temperature_2m&timezone=auto'

export default function WeatherWidget() {
  const [weather, setWeather] = useState({
    temperature: null,
    updatedAt: null,
    min: null,
    max: null
  })
  const [status, setStatus] = useState('loading')

  useEffect(() => {
    const controller = new AbortController()

    async function loadWeather() {
      try {
        setStatus('loading')
        const response = await fetch(API_URL, { signal: controller.signal })
        if (!response.ok) {
          throw new Error('Netzwerkfehler')
        }

        const data = await response.json()
        const { hourly, timezone } = data

        if (!hourly?.time?.length || !hourly?.temperature_2m?.length) {
          throw new Error('Unvollständige Daten')
        }

        const now = Date.now()
        let closestIndex = 0
        let smallestDiff = Infinity

        hourly.time.forEach((time, index) => {
          const diff = Math.abs(new Date(time).getTime() - now)
          if (diff < smallestDiff) {
            smallestDiff = diff
            closestIndex = index
          }
        })

        const currentTime = hourly.time[closestIndex]
        const currentTemp = hourly.temperature_2m[closestIndex]
        const currentDate = currentTime.slice(0, 10)

        const tempsToday = hourly.time.reduce((acc, time, index) => {
          if (time.startsWith(currentDate)) {
            acc.push(hourly.temperature_2m[index])
          }
          return acc
        }, [])

        const minTemp = tempsToday.length ? Math.min(...tempsToday) : currentTemp
        const maxTemp = tempsToday.length ? Math.max(...tempsToday) : currentTemp

        const formatter = new Intl.DateTimeFormat('de-DE', {
          hour: '2-digit',
          minute: '2-digit',
          timeZone: timezone
        })

        setWeather({
          temperature: currentTemp,
          updatedAt: formatter.format(new Date(currentTime)),
          min: minTemp,
          max: maxTemp
        })
        setStatus('success')
      } catch (error) {
        if (error.name === 'AbortError') return
        setStatus('error')
      }
    }

    loadWeather()

    return () => controller.abort()
  }, [])

  const content = useMemo(() => {
    if (status === 'loading') {
      return <p className="text-sm text-slate-400">Wetter wird geladen …</p>
    }

    if (status === 'error' || weather.temperature === null) {
      return (
        <p className="text-sm text-red-300">
          Wetterdaten konnten nicht geladen werden. Bitte später erneut versuchen.
        </p>
      )
    }

    return (
      <div className="space-y-3">
        <div>
          <p className="text-4xl font-semibold text-slate-50">
            {Math.round(weather.temperature)}
            <span className="ml-1 text-lg text-slate-300">°C</span>
          </p>
          <p className="text-xs uppercase tracking-[0.3em] text-indigo-300">Lörrach, Deutschland</p>
        </div>
        <dl className="grid grid-cols-2 gap-3 text-xs text-slate-300">
          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3">
            <dt className="text-slate-400">Tiefstwert</dt>
            <dd className="text-base font-medium text-slate-100">{Math.round(weather.min)}°C</dd>
          </div>
          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3">
            <dt className="text-slate-400">Höchstwert</dt>
            <dd className="text-base font-medium text-slate-100">{Math.round(weather.max)}°C</dd>
          </div>
        </dl>
        <p className="text-[11px] uppercase tracking-[0.2em] text-slate-500">
          Aktualisiert: {weather.updatedAt} Uhr · Quelle: Open-Meteo
        </p>
      </div>
    )
  }, [status, weather])

  return (
    <section
      aria-label="Wetter"
      className="rounded-2xl border border-slate-800 bg-slate-900/40 p-4 shadow-inner shadow-slate-900/40"
    >
      <h3 className="mb-3 text-sm font-semibold uppercase tracking-[0.3em] text-indigo-300">Aktuelles Wetter</h3>
      {content}
    </section>
  )
}
