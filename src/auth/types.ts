export interface UserSession {
  userId: string
  fullName: string
  token: string
  carColor: string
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
}
