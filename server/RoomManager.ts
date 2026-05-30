import { generateRoomCode, validateRoomCode } from './session.js'
import type { CarState, Player, PublicPlayer, Room, UserRole } from './types.js'

const SPAWN_POINTS: Array<[number, number, number]> = [
  [0, 0.35, 15],
  [4, 0.35, 15],
  [-4, 0.35, 15],
  [0, 0.35, 11],
  [4, 0.35, 11],
  [-4, 0.35, 11],
  [0, 0.35, 19],
  [4, 0.35, 19],
  [-4, 0.35, 19],
]

function getInitialCarState(userId: string): CarState {
  let hash = 0
  for (const char of userId) {
    hash = (hash * 31 + char.charCodeAt(0)) >>> 0
  }
  const [x, y, z] = SPAWN_POINTS[hash % SPAWN_POINTS.length]
  return { x, y, z, yaw: 0, speed: 0 }
}

export class RoomManager {
  private rooms = new Map<string, Room>()
  private tokenToPlayer = new Map<string, Player>()

  createRoom(token: string, userId: string, fullName: string, carColor: string, role: UserRole): string {
    const existing = this.tokenToPlayer.get(token)
    if (existing?.roomCode) {
      return existing.roomCode
    }

    let code = generateRoomCode()
    while (this.rooms.has(code)) {
      code = generateRoomCode()
    }

    const room: Room = { code, players: new Map() }
    const player = this.makePlayer(token, userId, fullName, carColor, role, code)
    room.players.set(userId, player)
    this.rooms.set(code, room)
    this.tokenToPlayer.set(token, player)
    return code
  }

  joinRoom(
    token: string,
    userId: string,
    fullName: string,
    carColor: string,
    role: UserRole,
    roomCode: string,
  ): { roomCode: string; playerCount: number } {
    const normalized = roomCode.toUpperCase().trim()
    if (!validateRoomCode(normalized)) {
      throw new Error('Invalid room code format.')
    }
    const room = this.rooms.get(normalized)
    if (!room) {
      throw new Error('Room not found. Check the code and try again.')
    }

    const existing = this.tokenToPlayer.get(token)
    if (existing?.roomCode && existing.roomCode !== normalized) {
      this.leaveRoom(token)
    }

    let player = room.players.get(userId)
    if (!player) {
      player = this.makePlayer(token, userId, fullName, carColor, role, normalized)
      room.players.set(userId, player)
      this.tokenToPlayer.set(token, player)
    } else {
      player.token = token
      player.fullName = fullName
      player.carColor = carColor
      player.role = role
      player.roomCode = normalized
      this.tokenToPlayer.set(token, player)
    }

    return { roomCode: normalized, playerCount: room.players.size }
  }

  attachSocket(token: string, socketId: string): Player | null {
    const player = this.tokenToPlayer.get(token)
    if (!player) return null
    player.socketId = socketId
    return player
  }

  getPlayerByToken(token: string): Player | undefined {
    return this.tokenToPlayer.get(token)
  }

  getPlayerBySocket(socketId: string): Player | undefined {
    for (const player of this.tokenToPlayer.values()) {
      if (player.socketId === socketId) return player
    }
    return undefined
  }

  getRoomPlayers(roomCode: string): PublicPlayer[] {
    const room = this.rooms.get(roomCode)
    if (!room) return []
    return Array.from(room.players.values()).map(toPublicPlayer)
  }

  getOtherPlayers(roomCode: string, userId: string): PublicPlayer[] {
    return this.getRoomPlayers(roomCode).filter((p) => p.userId !== userId)
  }

  updateCar(token: string, car: CarState): PublicPlayer | null {
    const player = this.tokenToPlayer.get(token)
    if (!player || !player.roomCode) return null
    player.car = { ...car }
    return toPublicPlayer(player)
  }

  leaveBySocket(socketId: string): { roomCode: string; userId: string } | null {
    const player = this.getPlayerBySocket(socketId)
    if (!player) return null
    const roomCode = player.roomCode
    const userId = player.userId
    if (roomCode) {
      const room = this.rooms.get(roomCode)
      room?.players.delete(userId)
      if (room && room.players.size === 0) {
        this.rooms.delete(roomCode)
      }
    }
    player.socketId = null
    player.roomCode = null
    this.tokenToPlayer.delete(player.token)
    return roomCode ? { roomCode, userId } : null
  }

  leaveRoom(token: string): void {
    const player = this.tokenToPlayer.get(token)
    if (!player) return
    if (player.roomCode) {
      const room = this.rooms.get(player.roomCode)
      room?.players.delete(player.userId)
      if (room && room.players.size === 0) {
        this.rooms.delete(player.roomCode)
      }
    }
    this.tokenToPlayer.delete(token)
  }

  private makePlayer(
    token: string,
    userId: string,
    fullName: string,
    carColor: string,
    role: UserRole,
    roomCode: string,
  ): Player {
    return {
      userId,
      fullName,
      carColor,
      token,
      socketId: null,
      car: getInitialCarState(userId),
      roomCode,
      role,
    }
  }
}

function toPublicPlayer(player: Player): PublicPlayer {
  return {
    userId: player.userId,
    fullName: player.fullName,
    carColor: player.carColor,
    car: { ...player.car },
    role: player.role,
  }
}

export const roomManager = new RoomManager()
