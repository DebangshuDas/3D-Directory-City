import { AppProvider, useApp } from './context/AppContext'
import { AuthProvider, useAuth } from './auth/AuthContext'
import { MultiplayerProvider } from './multiplayer/MultiplayerContext'
import { GameCanvas } from './game/GameCanvas'
import { RootPicker, HudBar } from './ui/RootPicker'
import { BuildingModal } from './ui/BuildingModal'
import { BrowserBanner } from './ui/BrowserBanner'
import { LoginScreen } from './ui/LoginScreen'
import { RequestDialog } from './ui/RequestDialog'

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

function GameLayer() {
  const { rootHandle } = useApp()
  const { session, roomCode } = useAuth()

  if (!session || !rootHandle || !roomCode) return null

  return (
    <MultiplayerProvider>
      <GameCanvas />
      <HudBar />
      <BuildingModal />
    </MultiplayerProvider>
  )
}

function AppContent() {
  const { session } = useAuth()

  return (
    <div className="relative h-full w-full">
      <BrowserBanner />
      {!session && <LoginScreen />}
      {session && <RootPicker />}
      {session && session.token ? <RequestDialog token={session.token} session={session} /> : null}
      <GameLayer />
      <ErrorToast />
    </div>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <AppProvider>
        <AppContent />
      </AppProvider>
    </AuthProvider>
  )
}
