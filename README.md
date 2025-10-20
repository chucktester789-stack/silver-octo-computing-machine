# Focus Todos

Focus Todos ist eine Single-Page-Application, die auf fokussiertes Arbeiten ausgelegt ist. Landing Page, Todo-Board und Statistiken teilen sich ein gemeinsames Layout und funktionieren komplett ohne Backend.

## Tech-Stack
- React + Vite
- Tailwind CSS
- Context API mit `useReducer`
- Persistenz via `localStorage`

## Setup
```bash
# Repository klonen
git clone <REPO_URL>
cd focus-todos

# Dependencies installieren
npm install

# Entwicklung starten
npm run dev

# Produktionsbuild erstellen
npm run build
```

## Nutzung
- Todos mit Titel, optionaler Beschreibung, Kategorie und Fälligkeitsdatum anlegen.
- Über die Filterleiste zwischen "Alle", "Aktiv", "Erledigt" und Kategorien wechseln.
- Todos abhaken, reaktivieren, bearbeiten oder löschen – alles ohne Seitenreload.
- Statistiken für Gesamtzahl, aktiv, erledigt und heute fällig in Echtzeit prüfen.

## Tastenkürzel & Hinweise
- `Tab` für Tastaturnavigation, Fokus-Ringe sind sichtbar.
- `Enter` im Formular legt Todos an, sobald die Validierung erfüllt ist.

## Bekannte Limitierungen
- Keine Synchronisation zwischen Geräten – Daten bleiben im aktuellen Browser.
- Kein echtes `react-router-dom`; die App nutzt eine schlanke Router-Implementierung, die dieselbe API nachbildet, um offline lauffähig zu bleiben.

## Code-Walkthrough-Spickzettel
- **Routing & Layout:** `src/App.jsx`, `src/components/Layout.jsx`, `src/lib/router.js`
- **State-Management:** `src/state/TodosContext.jsx` (Reducer + Context)
- **Persistenz:** `src/hooks/useLocalStorage.js`
- **UI-Komponenten:** `src/components/TodoForm.jsx`, `src/components/FilterBar.jsx`, `src/components/TodoList.jsx`
- **Seiten:** `src/pages/Landing.jsx`, `src/pages/Todos.jsx`, `src/pages/Stats.jsx`
