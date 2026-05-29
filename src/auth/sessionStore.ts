import type { UserSession } from './types'

const SESSION_KEY = 'directory-city-session'

export function saveSession(session: UserSession): void {
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(session))
}

export function loadSession(): UserSession | null {
  const raw = sessionStorage.getItem(SESSION_KEY)
  if (!raw) return null
  try {
    return JSON.parse(raw) as UserSession
  } catch {
    return null
  }
}

export function clearSession(): void {
  sessionStorage.removeItem(SESSION_KEY)
}

const ROOM_KEY = 'directory-city-room'

export function saveRoomCode(code: string): void {
  sessionStorage.setItem(ROOM_KEY, code)
}

export function loadRoomCode(): string | null {
  return sessionStorage.getItem(ROOM_KEY)
}

export function clearRoomCode(): void {
  sessionStorage.removeItem(ROOM_KEY)
}
