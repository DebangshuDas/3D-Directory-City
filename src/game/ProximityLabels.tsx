import { Html } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useRef, useState } from 'react'
import { PROXIMITY_RADIUS } from '../data/mapLayout'
import { useAuth } from '../auth/AuthContext'
import { useApp } from '../context/AppContext'
import { useMultiplayer } from '../multiplayer/MultiplayerContext'

interface LabelState {
  userId: string
  fullName: string
  x: number
  y: number
  z: number
  isSelf: boolean
}

export function ProximityLabels() {
  const { session } = useAuth()
  const { carPosition } = useApp()
  const { remotePlayers } = useMultiplayer()
  const [labels, setLabels] = useState<LabelState[]>([])
  const lastUpdate = useRef(0)

  useFrame((state) => {
    if (state.clock.elapsedTime - lastUpdate.current < 0.15) return
    lastUpdate.current = state.clock.elapsedTime

    const [lx, , lz] = carPosition.current
    const next: LabelState[] = []

    for (const p of remotePlayers) {
      const dx = lx - p.targetCar.x
      const dz = lz - p.targetCar.z
      const dist = Math.sqrt(dx * dx + dz * dz)
      if (dist < PROXIMITY_RADIUS) {
        next.push({
          userId: p.userId,
          fullName: p.fullName,
          x: p.targetCar.x,
          y: p.targetCar.y + 2.2,
          z: p.targetCar.z,
          isSelf: false,
        })
      }
    }

    const nearRemote = next.length > 0
    if (nearRemote && session) {
      next.push({
        userId: session.userId,
        fullName: session.fullName,
        x: lx,
        y: carPosition.current[1] + 2.2,
        z: lz,
        isSelf: true,
      })
    }

    setLabels(next)
  })

  return (
    <>
      {labels.map((label) => (
        <Html
          key={label.userId}
          position={[label.x, label.y, label.z]}
          center
          distanceFactor={12}
          style={{ pointerEvents: 'none' }}
        >
          <div
            className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-semibold shadow-lg ${
              label.isSelf
                ? 'border border-blue-400/50 bg-blue-900/90 text-blue-100'
                : 'border border-slate-500/50 bg-slate-900/90 text-white'
            }`}
          >
            {label.fullName}
            <span className="ml-2 text-xs font-normal opacity-70">
              {label.userId}
            </span>
          </div>
        </Html>
      ))}
    </>
  )
}
