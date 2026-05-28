import type { BuildingMeta, FloorMeta, RoomMeta, CatalogListener } from './types'
import { assignBuildingPositions } from '../data/mapLayout'

const INVALID_NAME = /[\\/:*?"<>|]/

const listeners = new Set<CatalogListener>()

export function subscribeCatalog(listener: CatalogListener): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function notifyCatalog(): void {
  listeners.forEach((l) => l())
}

export function isFileSystemAccessSupported(): boolean {
  return typeof window !== 'undefined' && 'showDirectoryPicker' in window
}

export async function pickRootDirectory(): Promise<FileSystemDirectoryHandle> {
  if (!isFileSystemAccessSupported()) {
    throw new Error('File System Access API is not supported in this browser.')
  }
  const handle = await window.showDirectoryPicker({ mode: 'readwrite' })
  notifyCatalog()
  return handle
}

export async function verifyPermission(
  handle: FileSystemHandle,
  readwrite = true,
): Promise<boolean> {
  const mode = readwrite ? 'readwrite' : 'read'
  if ((await handle.queryPermission({ mode })) === 'granted') {
    return true
  }
  if ((await handle.requestPermission({ mode })) === 'granted') {
    return true
  }
  return false
}

export function sanitizeFolderName(name: string): string {
  const trimmed = name.trim()
  if (!trimmed) {
    throw new Error('Name cannot be empty.')
  }
  if (INVALID_NAME.test(trimmed)) {
    throw new Error('Name contains invalid characters.')
  }
  return trimmed
}

export async function listBuildings(
  root: FileSystemDirectoryHandle,
): Promise<BuildingMeta[]> {
  const entries: Omit<BuildingMeta, 'position'>[] = []

  for await (const [name, handle] of root.entries()) {
    if (handle.kind === 'directory' && !name.startsWith('.')) {
      entries.push({
        id: name,
        name,
        handle: handle as FileSystemDirectoryHandle,
      })
    }
  }

  entries.sort((a, b) => a.name.localeCompare(b.name))
  const positions = assignBuildingPositions(entries.length)

  return entries.map((entry, i) => ({
    ...entry,
    position: positions[i] ?? [0, 0, 0],
  }))
}

export async function listFloors(
  building: FileSystemDirectoryHandle,
): Promise<FloorMeta[]> {
  const floors: FloorMeta[] = []

  for await (const [name, handle] of building.entries()) {
    if (handle.kind === 'directory' && !name.startsWith('.')) {
      floors.push({
        id: name,
        name,
        handle: handle as FileSystemDirectoryHandle,
      })
    }
  }

  return floors.sort((a, b) => a.name.localeCompare(b.name))
}

export async function listRooms(
  floor: FileSystemDirectoryHandle,
  limit = 50,
): Promise<RoomMeta[]> {
  const rooms: RoomMeta[] = []

  for await (const [name, handle] of floor.entries()) {
    if (handle.kind === 'file' && !name.startsWith('.')) {
      const fileHandle = handle as FileSystemFileHandle
      let size: number | undefined
      try {
        const file = await fileHandle.getFile()
        size = file.size
      } catch {
        size = undefined
      }
      rooms.push({ id: name, name, handle: fileHandle, size })
      if (rooms.length >= limit) break
    }
  }

  return rooms.sort((a, b) => a.name.localeCompare(b.name))
}

export async function createFloor(
  building: FileSystemDirectoryHandle,
  rawName: string,
): Promise<FileSystemDirectoryHandle> {
  const name = sanitizeFolderName(rawName)
  const ok = await verifyPermission(building, true)
  if (!ok) throw new Error('Write permission denied.')
  const handle = await building.getDirectoryHandle(name, { create: true })
  notifyCatalog()
  return handle
}

export async function createBuilding(
  root: FileSystemDirectoryHandle,
  rawName: string,
): Promise<FileSystemDirectoryHandle> {
  const name = sanitizeFolderName(rawName)
  const ok = await verifyPermission(root, true)
  if (!ok) throw new Error('Write permission denied.')
  const handle = await root.getDirectoryHandle(name, { create: true })
  notifyCatalog()
  return handle
}

export async function uploadFiles(
  floor: FileSystemDirectoryHandle,
  files: File[],
): Promise<void> {
  const ok = await verifyPermission(floor, true)
  if (!ok) throw new Error('Write permission denied.')

  for (const file of files) {
    const handle = await floor.getFileHandle(file.name, { create: true })
    const writable = await handle.createWritable()
    await writable.write(file)
    await writable.close()
  }
  notifyCatalog()
}

export function formatFileSize(bytes?: number): string {
  if (bytes === undefined) return ''
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}
