import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import type { BuildingMeta } from '../fs/types'
import {
  listBuildings,
  subscribeCatalog,
  verifyPermission,
} from '../fs/FileSystemService'
import { loadRootHandle, saveRootHandle, clearRootHandle } from '../fs/handleStore'
import { loadSession } from '../auth/sessionStore'
import {
  findNearestBuilding,
  PROXIMITY_SPEED_EPS,
} from '../game/useProximityBuilding'

interface AppContextValue {
  rootHandle: FileSystemDirectoryHandle | null
  buildings: BuildingMeta[]
  activeBuildingId: string | null
  modalOpen: boolean
  loading: boolean
  error: string | null
  carPosition: React.MutableRefObject<[number, number, number]>
  carYaw: React.MutableRefObject<number>
  carSpeed: React.MutableRefObject<number>
  setActiveBuilding: (id: string | null) => void
  openBuilding: (id: string) => void
  closeModal: () => void
  setRoot: (handle: FileSystemDirectoryHandle) => Promise<void>
  clearRoot: () => Promise<void>
  refreshBuildings: () => Promise<void>
  setError: (msg: string | null) => void
}

const AppContext = createContext<AppContextValue | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [rootHandle, setRootHandle] = useState<FileSystemDirectoryHandle | null>(
    null,
  )
  const [buildings, setBuildings] = useState<BuildingMeta[]>([])
  const [activeBuildingId, setActiveBuildingId] = useState<string | null>(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const carPosition = useRef<[number, number, number]>([0, 0, 15])
  const carYaw = useRef(0)
  const carSpeed = useRef(0)
  const proximityCooldown = useRef(0)

  const refreshBuildings = useCallback(async () => {
    if (!rootHandle) {
      setBuildings([])
      return
    }
    const ok = await verifyPermission(rootHandle, true)
    if (!ok) {
      setError('Permission to access the city folder was denied.')
      return
    }
    const list = await listBuildings(rootHandle)
    setBuildings(list)
  }, [rootHandle])

  const setRoot = useCallback(
    async (handle: FileSystemDirectoryHandle) => {
      setLoading(true)
      setError(null)
      await saveRootHandle(handle)
      setRootHandle(handle)
      const ok = await verifyPermission(handle, true)
      if (!ok) {
        setError('Could not get write permission for the selected folder.')
        setLoading(false)
        return
      }
      const list = await listBuildings(handle)
      setBuildings(list)
      setLoading(false)
    },
    [],
  )

  const clearRoot = useCallback(async () => {
    await clearRootHandle()
    setRootHandle(null)
    setBuildings([])
    setActiveBuildingId(null)
    setModalOpen(false)
  }, [])

  const openBuilding = useCallback((id: string) => {
    setActiveBuildingId(id)
    setModalOpen(true)
  }, [])

  const closeModal = useCallback(() => {
    setModalOpen(false)
    proximityCooldown.current = Date.now() + 2000
  }, [])

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        if (!loadSession()) {
          if (!cancelled) setLoading(false)
          return
        }
        const stored = await loadRootHandle()
        if (cancelled) return
        if (stored) {
          await setRoot(stored)
        }
      } catch {
        setError('Could not restore the previous city folder.')
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [setRoot])

  useEffect(() => {
    return subscribeCatalog(() => {
      void refreshBuildings()
    })
  }, [refreshBuildings])

  useEffect(() => {
    if (!rootHandle || buildings.length === 0) return

    const interval = setInterval(() => {
      if (modalOpen) return
      if (Date.now() < proximityCooldown.current) return
      if (Math.abs(carSpeed.current) > PROXIMITY_SPEED_EPS) return

      const [cx, , cz] = carPosition.current
      const nearest = findNearestBuilding(buildings, cx, cz)

      if (nearest && nearest.id !== activeBuildingId) {
        openBuilding(nearest.id)
      }
    }, 400)

    return () => clearInterval(interval)
  }, [rootHandle, buildings, modalOpen, activeBuildingId, openBuilding])

  const value: AppContextValue = {
    rootHandle,
    buildings,
    activeBuildingId,
    modalOpen,
    loading,
    error,
    carPosition,
    carYaw,
    carSpeed,
    setActiveBuilding: setActiveBuildingId,
    openBuilding,
    closeModal,
    setRoot,
    clearRoot,
    refreshBuildings,
    setError,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}

export function useActiveBuilding(): BuildingMeta | null {
  const { buildings, activeBuildingId } = useApp()
  return buildings.find((b) => b.id === activeBuildingId) ?? null
}
