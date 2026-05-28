export interface BuildingMeta {
  id: string
  name: string
  handle: FileSystemDirectoryHandle
  position: [number, number, number]
}

export interface FloorMeta {
  id: string
  name: string
  handle: FileSystemDirectoryHandle
}

export interface RoomMeta {
  id: string
  name: string
  handle: FileSystemFileHandle
  size?: number
}

export type CatalogListener = () => void
