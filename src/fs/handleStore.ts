import { get, set, del } from 'idb-keyval'

const ROOT_KEY = 'directory-city-root-handle'

export async function saveRootHandle(
  handle: FileSystemDirectoryHandle,
): Promise<void> {
  await set(ROOT_KEY, handle)
}

export async function loadRootHandle(): Promise<
  FileSystemDirectoryHandle | undefined
> {
  return get<FileSystemDirectoryHandle>(ROOT_KEY)
}

export async function clearRootHandle(): Promise<void> {
  await del(ROOT_KEY)
}
