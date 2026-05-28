import { useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Vector3 } from 'three'
import { useApp } from '../context/AppContext'

const _target = new Vector3()
const _desired = new Vector3()

export function FollowCamera() {
  const { camera } = useThree()
  const { carPosition, carYaw } = useApp()
  const smoothYaw = useRef(0)

  useFrame((_, delta) => {
    const [cx, cy, cz] = carPosition.current
    _target.set(cx, cy + 1.2, cz)

    const dt = Math.min(delta, 0.05)
    smoothYaw.current += (carYaw.current - smoothYaw.current) * (1 - Math.exp(-6 * dt))

    const dist = 14
    const height = 9
    const yaw = smoothYaw.current
    _desired.set(
      cx - Math.sin(yaw) * dist,
      cy + height,
      cz - Math.cos(yaw) * dist,
    )

    camera.position.lerp(_desired, 1 - Math.exp(-4 * dt))
    camera.lookAt(_target)
  })

  return null
}
