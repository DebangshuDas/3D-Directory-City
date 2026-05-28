import { Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import { World } from './World'

export function GameCanvas() {
  return (
    <Canvas
      shadows
      camera={{ position: [0, 12, 25], fov: 55, near: 0.1, far: 200 }}
      style={{ width: '100%', height: '100%' }}
    >
      <Suspense fallback={null}>
        <World />
      </Suspense>
    </Canvas>
  )
}
