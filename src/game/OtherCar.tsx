import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Group, MathUtils } from 'three'
import { CarModel } from './CarModel'
import type { RemotePlayer } from '../auth/types'

interface OtherCarProps {
  player: RemotePlayer
}

export function OtherCar({ player }: OtherCarProps) {
  const groupRef = useRef<Group>(null)

  useFrame((_, delta) => {
    const g = groupRef.current
    if (!g) return
    const dt = Math.min(delta, 0.05)
    const t = 1 - Math.exp(-12 * dt)
    const { car, targetCar } = player

    g.position.x = MathUtils.lerp(g.position.x, targetCar.x, t)
    g.position.y = MathUtils.lerp(g.position.y, targetCar.y, t)
    g.position.z = MathUtils.lerp(g.position.z, targetCar.z, t)

    let yawDiff = targetCar.yaw - g.rotation.y
    while (yawDiff > Math.PI) yawDiff -= Math.PI * 2
    while (yawDiff < -Math.PI) yawDiff += Math.PI * 2
    g.rotation.y += yawDiff * t

    car.x = g.position.x
    car.y = g.position.y
    car.z = g.position.z
    car.yaw = g.rotation.y
  })

  return (
    <group ref={groupRef} position={[player.car.x, player.car.y, player.car.z]}>
      <CarModel
        color={player.carColor}
        licensePlate={player.userId}
        role={player.role}
      />
    </group>
  )
}
