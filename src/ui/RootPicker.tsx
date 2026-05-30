import { useEffect, useState } from 'react'
import { Copy, FolderOpen, LogOut, RefreshCw, Plus, Users } from 'lucide-react'
import { useApp } from '../context/AppContext'
import { useAuth } from '../auth/AuthContext'
import { createRoom, joinRoom as joinRoomApi } from '../api/client'
import {
  pickRootDirectory,
  createBuilding,
  isFileSystemAccessSupported,
} from '../fs/FileSystemService'
import { useMultiplayer } from '../multiplayer/MultiplayerContext'

type Mode = 'create' | 'join'

export function RootPicker() {
  const { rootHandle, setRoot, setError, loading } = useApp()
  const { session, setRoomCode, roomCode } = useAuth()
  const [busy, setBusy] = useState(false)
  const [mode, setMode] = useState<Mode>(() =>
    session?.role === 'superadmin' ? 'create' : 'join',
  )
  const [joinCode, setJoinCode] = useState('')
  const [pendingRoomCode, setPendingRoomCode] = useState<string | null>(null)
  const isSuperadmin = session?.role === 'superadmin'

  useEffect(() => {
    if (!isSuperadmin) {
      setMode('join')
    }
  }, [isSuperadmin])

  if (!session || (roomCode && (rootHandle || session?.role !== 'superadmin'))) return null

  const pickAndCreate = async () => {
    if (!session) return
    setBusy(true)
    setError(null)
    try {
      const handle = await pickRootDirectory()
      const { roomCode: code } = await createRoom(session.token)
      setRoomCode(code)
      setPendingRoomCode(code)
      await setRoot(handle)
    } catch (e) {
      if ((e as Error).name !== 'AbortError') {
        setError((e as Error).message)
      }
    } finally {
      setBusy(false)
    }
  }

  const joinAndPick = async () => {
    if (!session || !joinCode.trim()) return
    setBusy(true)
    setError(null)
    try {
      const result = await joinRoomApi(session.token, joinCode.trim())
      setRoomCode(result.roomCode)
      setPendingRoomCode(result.roomCode)
      const handle = await pickRootDirectory()
      await setRoot(handle)
    } catch (e) {
      if ((e as Error).name !== 'AbortError') {
        setError((e as Error).message)
      }
    } finally {
      setBusy(false)
    }
  }

  const joinDirect = async () => {
    if (!session || !joinCode.trim()) return
    setBusy(true)
    setError(null)
    try {
      const result = await joinRoomApi(session.token, joinCode.trim())
      setRoomCode(result.roomCode)
      setPendingRoomCode(result.roomCode)
    } catch (e) {
      if ((e as Error).name !== 'AbortError') {
        setError((e as Error).message)
      }
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-slate-900/85 backdrop-blur-sm">
      <div className="modal-enter max-w-md rounded-2xl border border-slate-600 bg-slate-800 p-8 shadow-2xl">
        <p className="mb-1 text-center text-xs text-slate-500">
          Signed in as {session.fullName} ({session.userId})
        </p>
        <h1 className="mb-4 text-center text-2xl font-bold text-white">
          Choose your city
        </h1>

        <div className="mb-6 flex rounded-xl bg-slate-900 p-1">
          {isSuperadmin ? (
            <>
              <button
                type="button"
                onClick={() => setMode('create')}
                className={`flex-1 rounded-lg py-2 text-sm font-medium transition ${
                  mode === 'create'
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Create city
              </button>
              <button
                type="button"
                onClick={() => setMode('join')}
                className={`flex-1 rounded-lg py-2 text-sm font-medium transition ${
                  mode === 'join'
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Join city
              </button>
            </>
          ) : (
            <div className="flex-1 rounded-lg bg-blue-600 py-2 text-center text-sm font-medium text-white">
              Join city
            </div>
          )}
        </div>

        {mode === 'create' ? (
          <>
            <p className="mb-6 text-center text-sm text-slate-300">
              Pick a folder on your computer, then receive a room code to share
              with friends.
            </p>
            {!isFileSystemAccessSupported() && (
              <p className="mb-4 rounded-lg bg-amber-500/20 px-3 py-2 text-sm text-amber-200">
                Use Chrome or Edge on desktop for full functionality.
              </p>
            )}
            <button
              type="button"
              disabled={busy || loading || !isFileSystemAccessSupported()}
              onClick={() => void pickAndCreate()}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
            >
              <FolderOpen className="h-5 w-5" />
              {busy || loading ? 'Loading…' : 'Pick folder & create room'}
            </button>
          </>
        ) : (
          <>
            <p className="mb-4 text-center text-sm text-slate-300">
              {isSuperadmin
                ? 'Enter the room code from a friend and pick the shared folder to join.'
                : 'Enter the room code to join the shared city.'}
            </p>
            <input
              type="text"
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
              placeholder="Room code (e.g. H7Q2NP)"
              maxLength={6}
              className="mb-4 w-full rounded-xl border border-slate-600 bg-slate-900 px-4 py-3 text-center font-mono text-lg tracking-widest text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
            />
            <button
              type="button"
              disabled={
                busy ||
                loading ||
                joinCode.trim().length < 6 ||
                (isSuperadmin && !isFileSystemAccessSupported())
              }
              onClick={() => void (isSuperadmin ? joinAndPick() : joinDirect())}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 font-semibold text-white hover:bg-emerald-500 disabled:opacity-50"
            >
              <Users className="h-5 w-5" />
              {busy ? 'Joining…' : isSuperadmin ? 'Join room & pick folder' : 'Join room'}
            </button>
          </>
        )}

        {pendingRoomCode && (
          <p className="mt-4 text-center text-xs text-emerald-400">
            Room {pendingRoomCode} ready
          </p>
        )}
      </div>
    </div>
  )
}

export function HudBar() {
  const { rootHandle, refreshBuildings, clearRoot, setError, buildings } =
    useApp()
  const { session, roomCode, logout } = useAuth()
  const { connected, remotePlayers } = useMultiplayer()
  const [busy, setBusy] = useState(false)
  const [copied, setCopied] = useState(false)

  if (!session) return null

  const addBuilding = async () => {
    if (session?.role !== 'superadmin' || !rootHandle) return
    const name = window.prompt('New building (folder) name:')
    if (!name) return
    setBusy(true)
    try {
      await createBuilding(rootHandle, name)
      await refreshBuildings()
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  const copyRoomCode = async () => {
    if (!roomCode) return
    await navigator.clipboard.writeText(roomCode)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleLogout = async () => {
    await clearRoot()
    logout()
  }

  return (
    <div className="absolute left-4 top-4 z-30 flex flex-col gap-2">
      <div className="rounded-xl border border-slate-600/80 bg-slate-900/80 px-4 py-3 text-sm text-slate-200 backdrop-blur">
        <p className="font-semibold text-white">{session.fullName}</p>
        <p className="text-xs text-slate-400">{session.userId}</p>
        {roomCode && (
          <div className="mt-2 flex items-center gap-2">
            <span className="text-xs text-slate-500">Room:</span>
            <span className="font-mono font-bold text-amber-400">{roomCode}</span>
            <button
              type="button"
              onClick={() => void copyRoomCode()}
              className="rounded p-1 text-slate-400 hover:bg-slate-700 hover:text-white"
              title="Copy room code"
            >
              <Copy className="h-3.5 w-3.5" />
            </button>
            {copied && <span className="text-xs text-emerald-400">Copied!</span>}
          </div>
        )}
        <p className="mt-1 text-xs text-slate-500">
          {connected ? `${remotePlayers.length} other driver(s) nearby` : 'Connecting…'}
        </p>
        <p className="mt-1 text-xs text-slate-500">
          {rootHandle?.name ?? 'Shared room'} · {buildings.length} building(s)
        </p>
        <p className="mt-1 text-xs text-slate-500">
          Arrow keys — drive · Stop near cars/buildings for names
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={busy}
          onClick={() => void refreshBuildings()}
          className="flex items-center gap-1 rounded-lg bg-slate-700 px-3 py-2 text-xs text-white hover:bg-slate-600"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh
        </button>
        {session?.role === 'superadmin' ? (
          <button
            type="button"
            disabled={busy || !rootHandle}
            onClick={() => void addBuilding()}
            className="flex items-center gap-1 rounded-lg bg-emerald-700 px-3 py-2 text-xs text-white hover:bg-emerald-600 disabled:opacity-50"
          >
            <Plus className="h-3.5 w-3.5" />
            Add building
          </button>
        ) : null}
        <button
          type="button"
          onClick={() => void clearRoot()}
          className="rounded-lg bg-slate-700 px-3 py-2 text-xs text-slate-300 hover:bg-slate-600"
        >
          Change folder
        </button>
        <button
          type="button"
          onClick={() => void handleLogout()}
          className="flex items-center gap-1 rounded-lg bg-red-900/80 px-3 py-2 text-xs text-red-200 hover:bg-red-800"
        >
          <LogOut className="h-3.5 w-3.5" />
          Sign out
        </button>
      </div>
    </div>
  )
}
