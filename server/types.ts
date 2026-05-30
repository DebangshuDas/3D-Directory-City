export type UserRole = 'superadmin' | 'admin' | 'public'

export interface UserSession {
  userId: string
  username: string
  fullName: string
  token: string
  carColor: string
  role: UserRole
  assignedBuildingId: string | null
}

export interface CarState {
  x: number
  y: number
  z: number
  yaw: number
  speed: number
}

export interface Player {
  userId: string
  fullName: string
  carColor: string
  token: string
  socketId: string | null
  car: CarState
  roomCode: string | null
  role: UserRole
}

export interface Room {
  code: string
  players: Map<string, Player>
}

export interface PublicPlayer {
  userId: string
  fullName: string
  carColor: string
  car: CarState
  role: UserRole
}
