import { useCallback, useEffect, useState } from 'react'
import { X, Plus } from 'lucide-react'
import { useApp, useActiveBuilding } from '../context/AppContext'
import {
  listFloors,
  listRooms,
  createFloor,
  uploadFiles,
  subscribeCatalog,
} from '../fs/FileSystemService'
import type { FloorMeta, RoomMeta } from '../fs/types'
import { FloorStack } from './FloorStack'

export function BuildingModal() {
  const { modalOpen, closeModal, setError } = useApp()
  const building = useActiveBuilding()
  const [floors, setFloors] = useState<FloorMeta[]>([])
  const [roomsByFloor, setRoomsByFloor] = useState<Record<string, RoomMeta[]>>({})
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)

  const loadData = useCallback(async () => {
    if (!building) return
    setLoading(true)
    try {
      const floorList = await listFloors(building.handle)
      setFloors(floorList)
      const rooms: Record<string, RoomMeta[]> = {}
      await Promise.all(
        floorList.map(async (f) => {
          rooms[f.id] = await listRooms(f.handle)
        }),
      )
      setRoomsByFloor(rooms)
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setLoading(false)
    }
  }, [building, setError])

  useEffect(() => {
    if (modalOpen && building) {
      void loadData()
    }
  }, [modalOpen, building, loadData])

  useEffect(() => {
    if (!modalOpen) return
    return subscribeCatalog(() => {
      void loadData()
    })
  }, [modalOpen, loadData])

  const handleAddFloor = async () => {
    if (!building) return
    const name = window.prompt('New floor (subfolder) name:')
    if (!name) return
    try {
      await createFloor(building.handle, name)
      await loadData()
    } catch (e) {
      setError((e as Error).message)
    }
  }

  const handleUpload = async (floor: FloorMeta, fileList: FileList) => {
    setUploading(true)
    try {
      await uploadFiles(floor.handle, Array.from(fileList))
      const rooms = await listRooms(floor.handle)
      setRoomsByFloor((prev) => ({ ...prev, [floor.id]: rooms }))
    } catch (e) {
      setError((e as Error).message)
    } finally {
      setUploading(false)
    }
  }

  if (!modalOpen || !building) return null

  return (
    <div
      className="absolute inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
      onClick={closeModal}
      role="presentation"
    >
      <div
        className="modal-enter flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-slate-600 bg-slate-800 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="building-title"
      >
        <header className="flex items-center justify-between border-b border-slate-700 px-5 py-4">
          <div>
            <h2 id="building-title" className="text-lg font-bold text-white">
              {building.name}
            </h2>
            <p className="text-xs text-slate-400">Building directory</p>
          </div>
          <button
            type="button"
            onClick={closeModal}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-700 hover:text-white"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {/* Basement */}
          <div className="mb-6 rounded-xl border-2 border-dashed border-slate-600 bg-slate-900/60 p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Basement
            </p>
            <p className="mt-1 text-sm text-slate-300">
              {floors.length === 0
                ? 'Empty — no floors yet. Add a floor to create subfolders.'
                : `${floors.length} floor(s) above the basement.`}
            </p>
          </div>

          {loading ? (
            <p className="text-center text-slate-400">Loading floors…</p>
          ) : (
            <FloorStack
              floors={floors}
              roomsByFloor={roomsByFloor}
              onUpload={(f, files) => void handleUpload(f, files)}
              uploading={uploading}
            />
          )}
        </div>

        <footer className="border-t border-slate-700 px-5 py-4">
          <button
            type="button"
            onClick={() => void handleAddFloor()}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 font-semibold text-white hover:bg-emerald-500"
          >
            <Plus className="h-5 w-5" />
            Add Floor
          </button>
        </footer>
      </div>
    </div>
  )
}
