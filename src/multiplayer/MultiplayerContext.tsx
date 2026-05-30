import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { io, type Socket } from 'socket.io-client'
import { useAuth } from '../auth/AuthContext'
import type { CarState, RemotePlayer } from '../auth/types'
import { useApp } from '../context/AppContext'

const WS_URL = import.meta.env.VITE_WS_URL ?? undefined
const UPDATE_INTERVAL_MS = 66

interface MultiplayerContextValue {
  remotePlayers: RemotePlayer[]
  connected: boolean
}

const MultiplayerContext = createContext<MultiplayerContextValue | null>(null)

function toRemotePlayer(p: {
  userId: string
  fullName: string
  carColor: string
  car: CarState
  role: UserRole
}): RemotePlayer {
  return {
    userId: p.userId,
    fullName: p.fullName,
    carColor: p.carColor,
    car: { ...p.car },
    targetCar: { ...p.car },
    role: p.role,
  }
}

export function MultiplayerProvider({ children }: { children: ReactNode }) {
  const { session, roomCode } = useAuth()
  const { rootHandle, carPosition, carYaw, carSpeed } = useApp()
  const [remotePlayers, setRemotePlayers] = useState<RemotePlayer[]>([])
  const [connected, setConnected] = useState(false)
  const socketRef = useRef<Socket | null>(null)

  useEffect(() => {
    if (!session || !roomCode || !rootHandle) {
      setRemotePlayers([])
      setConnected(false)
      return
    }

    const socket = io(WS_URL ?? '/', {
      auth: { token: session.token },
      transports: ['websocket', 'polling'],
    })
    socketRef.current = socket

    socket.on('connect', () => {
      setConnected(true)
      socket.emit('joinRoom', { roomCode })
    })

    socket.on('disconnect', () => {
      setConnected(false)
    })

    socket.on('roomState', ({ players }: { players: Array<Omit<RemotePlayer, 'targetCar'>> }) => {
      setRemotePlayers(
        players
          .filter((p) => p.userId !== session.userId)
          .map((p) => toRemotePlayer(p)),
      )
    })

    socket.on('playerJoined', ({ player }: { player: Omit<RemotePlayer, 'targetCar'> }) => {
      if (player.userId === session.userId) return
      setRemotePlayers((prev) => {
        if (prev.some((p) => p.userId === player.userId)) return prev
        return [...prev, toRemotePlayer(player)]
      })
    })

    socket.on('playerLeft', ({ userId }: { userId: string }) => {
      setRemotePlayers((prev) => prev.filter((p) => p.userId !== userId))
    })

    socket.on(
      'carUpdate',
      (data: CarState & { userId: string }) => {
        if (data.userId === session.userId) return
        setRemotePlayers((prev) =>
          prev.map((p) =>
            p.userId === data.userId
              ? {
                  ...p,
                  targetCar: {
                    x: data.x,
                    y: data.y,
                    z: data.z,
                    yaw: data.yaw,
                    speed: data.speed,
                  },
                }
              : p,
          ),
        )
      },
    )

    return () => {
      socket.disconnect()
      socketRef.current = null
      setRemotePlayers([])
      setConnected(false)
    }
  }, [session, roomCode, rootHandle])

  useEffect(() => {
    if (!session || !roomCode || !rootHandle) return

    const interval = setInterval(() => {
      const socket = socketRef.current
      if (!socket?.connected) return
      const [x, y, z] = carPosition.current
      socket.emit('carUpdate', {
        x,
        y,
        z,
        yaw: carYaw.current,
        speed: carSpeed.current,
      })
    }, UPDATE_INTERVAL_MS)

    return () => clearInterval(interval)
  }, [session, roomCode, rootHandle, carPosition, carYaw, carSpeed])

  return (
    <MultiplayerContext.Provider value={{ remotePlayers, connected }}>
      {children}
    </MultiplayerContext.Provider>
  )
}

export function useMultiplayer() {
  const ctx = useContext(MultiplayerContext)
  if (!ctx) throw new Error('useMultiplayer must be used within MultiplayerProvider')
  return ctx
}
