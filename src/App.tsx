import { AppProvider, useApp } from './context/AppContext'
import { GameCanvas } from './game/GameCanvas'
import { RootPicker, HudBar } from './ui/RootPicker'
import { BuildingModal } from './ui/BuildingModal'
import { BrowserBanner } from './ui/BrowserBanner'

function ErrorToast() {
  const { error, setError } = useApp()
  if (!error) return null
  return (
    <div className="absolute bottom-4 left-1/2 z-50 max-w-md -translate-x-1/2 rounded-xl border border-red-500/50 bg-red-950/90 px-4 py-3 text-sm text-red-100 shadow-lg">
      <p>{error}</p>
      <button
        type="button"
        onClick={() => setError(null)}
        className="mt-2 text-xs underline"
      >
        Dismiss
      </button>
    </div>
  )
}

function AppContent() {
  const { rootHandle } = useApp()

  return (
    <div className="relative h-full w-full">
      <BrowserBanner />
      <RootPicker />
      {rootHandle && <GameCanvas />}
      <HudBar />
      <BuildingModal />
      <ErrorToast />
    </div>
  )
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  )
}
