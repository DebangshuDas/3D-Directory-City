import { useRef } from 'react'
import { Upload } from 'lucide-react'
import type { FloorMeta } from '../fs/types'
import { RoomList } from './RoomList'
import type { RoomMeta } from '../fs/types'

interface FloorBlockProps {
  floor: FloorMeta
  rooms: RoomMeta[]
  index: number
  onUpload: (floor: FloorMeta, files: FileList) => void
  uploading: boolean
  canManage: boolean
}

const FLOOR_COLORS = [
  'from-blue-600 to-blue-800',
  'from-violet-600 to-violet-800',
  'from-cyan-600 to-cyan-800',
  'from-amber-600 to-amber-800',
  'from-emerald-600 to-emerald-800',
]

export function FloorBlock({
  floor,
  rooms,
  index,
  onUpload,
  uploading,
  canManage,
}: FloorBlockProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const color = FLOOR_COLORS[index % FLOOR_COLORS.length]

  return (
    <div
      className={`relative w-full max-w-sm rounded-lg bg-gradient-to-br ${color} p-4 shadow-lg transition-transform hover:scale-[1.01]`}
      style={{ zIndex: index + 1 }}
    >
      <div className="mb-2 flex items-center justify-between gap-2">
        <h3 className="truncate text-sm font-bold text-white">{floor.name}</h3>
        {canManage ? (
          <button
            type="button"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            className="flex shrink-0 items-center gap-1 rounded-md bg-white/20 px-2 py-1 text-xs text-white hover:bg-white/30 disabled:opacity-50"
          >
            <Upload className="h-3.5 w-3.5" />
            Upload
          </button>
        ) : (
          <span className="rounded-md bg-white/10 px-2 py-1 text-xs text-white/70">
            View only
          </span>
        )}
        <input
          ref={inputRef}
          type="file"
          multiple
          className="hidden"
          onChange={(e) => {
            if (e.target.files?.length) {
              onUpload(floor, e.target.files)
              e.target.value = ''
            }
          }}
        />
      </div>
      <p className="mb-1 text-[10px] uppercase tracking-wide text-white/70">
        Rooms (files)
      </p>
      <RoomList rooms={rooms} />
    </div>
  )
}
