import { useState } from 'react'
import { FolderOpen, RefreshCw, Plus } from 'lucide-react'
import { useApp } from '../context/AppContext'
import {
  pickRootDirectory,
  createBuilding,
  isFileSystemAccessSupported,
} from '../fs/FileSystemService'

export function RootPicker() {
  const { rootHandle, setRoot, setError, loading } = useApp()
  const [busy, setBusy] = useState(false)

  const pickRoot = async () => {
    setBusy(true)
    setError(null)
    try {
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

  if (rootHandle) return null

  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-slate-900/85 backdrop-blur-sm">
      <div className="modal-enter max-w-md rounded-2xl border border-slate-600 bg-slate-800 p-8 text-center shadow-2xl">
        <h1 className="mb-2 text-2xl font-bold text-white">3D Directory City</h1>
        <p className="mb-6 text-slate-300">
          Choose a folder on your computer. Each subfolder becomes a building on
          the map. Drive with arrow keys and stop near a building to open it.
        </p>
        {!isFileSystemAccessSupported() && (
          <p className="mb-4 rounded-lg bg-amber-500/20 px-3 py-2 text-sm text-amber-200">
            Use Chrome or Edge on desktop for full functionality.
          </p>
        )}
        <button
          type="button"
          disabled={busy || loading || !isFileSystemAccessSupported()}
          onClick={() => void pickRoot()}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-500 disabled:opacity-50"
        >
          <FolderOpen className="h-5 w-5" />
          {busy || loading ? 'Loading…' : 'Choose city folder'}
        </button>
      </div>
    </div>
  )
}

export function HudBar() {
  const { rootHandle, refreshBuildings, clearRoot, setError, buildings } =
    useApp()
  const [busy, setBusy] = useState(false)

  if (!rootHandle) return null

  const addBuilding = async () => {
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

  return (
    <div className="absolute left-4 top-4 z-30 flex flex-col gap-2">
      <div className="rounded-xl border border-slate-600/80 bg-slate-900/80 px-4 py-3 text-sm text-slate-200 backdrop-blur">
        <p className="font-semibold text-white">{rootHandle.name}</p>
        <p className="text-slate-400">{buildings.length} building(s)</p>
        <p className="mt-1 text-xs text-slate-500">
          Arrow keys — drive · Click building — open
        </p>
      </div>
      <div className="flex gap-2">
        <button
          type="button"
          disabled={busy}
          onClick={() => void refreshBuildings()}
          className="flex items-center gap-1 rounded-lg bg-slate-700 px-3 py-2 text-xs text-white hover:bg-slate-600"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => void addBuilding()}
          className="flex items-center gap-1 rounded-lg bg-emerald-700 px-3 py-2 text-xs text-white hover:bg-emerald-600"
        >
          <Plus className="h-3.5 w-3.5" />
          Add building
        </button>
        <button
          type="button"
          onClick={() => void clearRoot()}
          className="rounded-lg bg-slate-700 px-3 py-2 text-xs text-slate-300 hover:bg-slate-600"
        >
          Change folder
        </button>
      </div>
    </div>
  )
}
