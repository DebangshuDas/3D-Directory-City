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
  username: string
  fullName: string
  token: string
  carColor: string
  role: 'superadmin' | 'admin' | 'public'
  assignedBuildingId: string | null
}

export function login(
  username: string,
  password: string,
): Promise<SessionResponse> {
  return apiFetch('/api/session', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  })
}

export function register(
  username: string,
  password: string,
  fullName: string,
): Promise<SessionResponse> {
  return apiFetch('/api/register', {
    method: 'POST',
    body: JSON.stringify({ username, password, fullName }),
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

export function fetchMe(token: string): Promise<SessionResponse> {
  return apiFetch('/api/me', {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
}

export function fetchBuildings(token: string): Promise<any[]> {
  return apiFetch('/api/buildings', {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
}

export function createAdminRequest(
  token: string,
  payload: {
    type: 'request_assignment' | 'request_new_building' | 'request_add_floor' | 'request_delete_floor'
    buildingId?: string
    floorId?: string
    details?: unknown
  },
): Promise<any> {
  return apiFetch('/api/admin-requests', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  })
}

export function fetchAdminRequests(token: string): Promise<any[]> {
  return apiFetch('/api/admin-requests', {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  })
}

export function resolveAdminRequest(
  token: string,
  requestId: string,
  status: 'approved' | 'rejected',
  responseMessage: string,
): Promise<any> {
  return apiFetch(`/api/admin-requests/${requestId}`, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ status, responseMessage }),
  })
}
