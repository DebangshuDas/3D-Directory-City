import { AlertTriangle } from 'lucide-react'
import { isFileSystemAccessSupported } from '../fs/FileSystemService'

export function BrowserBanner() {
  if (isFileSystemAccessSupported()) return null

  return (
    <div className="absolute top-0 left-0 right-0 z-50 flex items-center gap-2 bg-amber-500 px-4 py-2 text-sm font-medium text-amber-950 shadow">
      <AlertTriangle className="h-4 w-4 shrink-0" />
      <span>
        File System Access API requires Chromium-based browsers (Chrome or Edge)
        on desktop. Folder linking and uploads will not work here.
      </span>
    </div>
  )
}
