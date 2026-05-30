import { Layers } from 'lucide-react'
import type { FloorMeta, RoomMeta } from '../fs/types'
import { FloorBlock } from './FloorBlock'

interface FloorStackProps {
  floors: FloorMeta[]
  roomsByFloor: Record<string, RoomMeta[]>
  onUpload: (floor: FloorMeta, files: FileList) => void
  uploading: boolean
  canManage: boolean
}

export function FloorStack({
  floors,
  roomsByFloor,
  onUpload,
  uploading,
  canManage,
}: FloorStackProps) {
  return (
    <div className="flex flex-col items-center gap-0">
      <div className="mb-2 flex items-center gap-2 text-xs text-slate-400">
        <Layers className="h-4 w-4" />
        <span>Floors stack upward</span>
      </div>
      <div className="flex flex-col-reverse items-center gap-1">
        {floors.length === 0 ? (
          <p className="py-4 text-center text-sm text-slate-400">
            No floors yet — use &quot;Add Floor&quot; below.
          </p>
        ) : (
          floors.map((floor, i) => (
            <FloorBlock
              key={floor.id}
              floor={floor}
              rooms={roomsByFloor[floor.id] ?? []}
              index={i}
              onUpload={onUpload}
              uploading={uploading}
              canManage={canManage}
            />
          ))
        )}
      </div>
    </div>
  )
}
