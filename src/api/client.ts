const API_BASE = import.meta.env.VITE_API_URL ?? ''

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...init?.headers,
    },
  })
  const data = (await res.json()) as T & { error?: string }
  if (!res.ok) {
    throw new Error(data.error ?? `Request failed (${res.status})`)
  }
  return data
}

export interface SessionResponse {
  userId: string
  fullName: string
  token: string
  carColor: string
}

export function createSession(fullName: string): Promise<SessionResponse> {
  return apiFetch('/api/session', {
    method: 'POST',
    body: JSON.stringify({ fullName }),
  })
}

export function createRoom(token: string): Promise<{ roomCode: string }> {
  return apiFetch('/api/rooms', {
    method: 'POST',
    body: JSON.stringify({ token, action: 'create' }),
  })
}

export function joinRoom(
  token: string,
  roomCode: string,
): Promise<{ roomCode: string; playerCount: number }> {
  return apiFetch('/api/rooms/join', {
    method: 'POST',
    body: JSON.stringify({ token, roomCode: roomCode.toUpperCase().trim() }),
  })
}
