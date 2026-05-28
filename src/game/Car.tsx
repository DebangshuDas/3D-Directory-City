import { useEffect, useRef } from 'react'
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
import { useApp } from '../context/AppContext'

export function Car() {
  const groupRef = useRef<Group>(null)
  const speedRef = useRef(0)
  const yawRef = useRef(0)
  const wheelRefs = useRef<Array<import('three').Mesh | null>>([])
  const { carPosition, carYaw, carSpeed } = useApp()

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

  const wheel = (x: number, z: number, i: number) => (
    <mesh
      key={i}
      ref={(el) => {
        wheelRefs.current[i] = el
      }}
      position={[x, 0.28, z]}
      rotation={[0, 0, Math.PI / 2]}
      castShadow
    >
      <cylinderGeometry args={[0.32, 0.32, 0.22, 12]} />
      <meshStandardMaterial color="#1e293b" />
    </mesh>
  )

  return (
    <group ref={groupRef} position={[0, 0.35, 15]}>
      <mesh castShadow position={[0, 0.35, 0]}>
        <boxGeometry args={[1.6, 0.55, 2.8]} />
        <meshStandardMaterial color="#dc2626" metalness={0.3} roughness={0.4} />
      </mesh>
      <mesh castShadow position={[0, 0.72, -0.35]}>
        <boxGeometry args={[1.35, 0.45, 1.4]} />
        <meshStandardMaterial color="#991b1b" />
      </mesh>
      {wheel(-0.75, 0.9, 0)}
      {wheel(0.75, 0.9, 1)}
      {wheel(-0.75, -0.9, 2)}
      {wheel(0.75, -0.9, 3)}
    </group>
  )
}
