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

export interface RemotePlayer {
  userId: string
  fullName: string
  carColor: string
  car: CarState
  targetCar: CarState
  role: UserRole
}
