import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Group, MathUtils } from 'three'
import {
  attachCarKeyboard,
  carInput,
  CAR_ACCEL,
  CAR_FRICTION,
  CAR_MAX_SPEED,
  CAR_TURN_SPEED,
} from './CarController'
import { CarModel } from './CarModel'
import { useApp } from '../context/AppContext'
import { useAuth } from '../auth/AuthContext'

const CAR_SPAWN_POINTS: Array<[number, number, number]> = [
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

function getInitialCarPosition(userId: string): [number, number, number] {
  let hash = 0
  for (const char of userId) {
    hash = (hash * 31 + char.charCodeAt(0)) >>> 0
  }
  return CAR_SPAWN_POINTS[hash % CAR_SPAWN_POINTS.length]
}

export function Car() {
  const groupRef = useRef<Group>(null)
  const speedRef = useRef(0)
  const yawRef = useRef(0)
  const wheelRefs = useRef<Array<import('three').Mesh | null>>([])
  const { carPosition, carYaw, carSpeed } = useApp()
  const { session } = useAuth()

  const color = session?.carColor ?? '#dc2626'
  const plate = session?.userId ?? 'U-LOCAL'
  const role = session?.role ?? 'public'
  const startPosition = useMemo(
    () => getInitialCarPosition(session?.userId ?? 'U-LOCAL'),
    [session?.userId],
  )

  useEffect(() => {
    carPosition.current = startPosition
    carYaw.current = 0
    carSpeed.current = 0
  }, [startPosition, carPosition, carYaw, carSpeed])

  useEffect(() => attachCarKeyboard(), [])

  useFrame((_, delta) => {
    const g = groupRef.current
    if (!g) return

    const dt = Math.min(delta, 0.05)

    if (carInput.left) yawRef.current += CAR_TURN_SPEED * dt
    if (carInput.right) yawRef.current -= CAR_TURN_SPEED * dt

    let accel = 0
    if (carInput.forward) accel += CAR_ACCEL
    if (carInput.backward) accel -= CAR_ACCEL

    speedRef.current += accel * dt
    if (accel === 0) {
      const friction = CAR_FRICTION * dt
      if (Math.abs(speedRef.current) <= friction) {
        speedRef.current = 0
      } else {
        speedRef.current -= Math.sign(speedRef.current) * friction
      }
    }

    speedRef.current = MathUtils.clamp(
      speedRef.current,
      -CAR_MAX_SPEED * 0.5,
      CAR_MAX_SPEED,
    )

    g.rotation.y = yawRef.current
    const forwardX = Math.sin(yawRef.current)
    const forwardZ = Math.cos(yawRef.current)
    g.position.x += forwardX * speedRef.current * dt
    g.position.z += forwardZ * speedRef.current * dt

    carPosition.current = [g.position.x, g.position.y, g.position.z]
    carYaw.current = yawRef.current
    carSpeed.current = speedRef.current

    const wheelSpin = speedRef.current * dt * 2
    for (const wheel of wheelRefs.current) {
      if (wheel) wheel.rotation.x += wheelSpin
    }
  })

  return (
    <group
      ref={groupRef}
      position={[startPosition[0], startPosition[1], startPosition[2]]}
    >
      <CarModel color={color} licensePlate={plate} role={role} />
    </group>
  )
}
