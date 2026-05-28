import { File, FileImage, FileText, FileCode } from 'lucide-react'
import type { RoomMeta } from '../fs/types'
import { formatFileSize } from '../fs/FileSystemService'

function roomIcon(name: string) {
  const ext = name.split('.').pop()?.toLowerCase() ?? ''
  if (['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg'].includes(ext)) {
    return FileImage
  }
  if (['txt', 'md', 'pdf', 'doc', 'docx'].includes(ext)) {
    return FileText
  }
  if (['js', 'ts', 'tsx', 'jsx', 'py', 'html', 'css', 'json'].includes(ext)) {
    return FileCode
  }
  return File
}

interface RoomListProps {
  rooms: RoomMeta[]
  emptyLabel?: string
}

export function RoomList({ rooms, emptyLabel = 'No files yet' }: RoomListProps) {
  if (rooms.length === 0) {
    return (
      <p className="text-xs italic text-slate-500">{emptyLabel}</p>
    )
  }

  return (
    <ul className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
      {rooms.map((room) => {
        const Icon = roomIcon(room.name)
        return (
          <li
            key={room.id}
            className="flex items-center gap-2 rounded-lg border border-slate-600/60 bg-slate-900/50 px-2 py-2"
            title={room.name}
          >
            <Icon className="h-4 w-4 shrink-0 text-blue-400" />
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium text-slate-200">
                {room.name}
              </p>
              {room.size !== undefined && (
                <p className="text-[10px] text-slate-500">
                  {formatFileSize(room.size)}
                </p>
              )}
            </div>
          </li>
        )
      })}
    </ul>
  )
}
