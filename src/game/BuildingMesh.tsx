import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Mesh, Color, MeshStandardMaterial } from 'three'
import type { BuildingMeta } from '../fs/types'
import { useApp } from '../context/AppContext'

const COLORS = ['#3b82f6', '#8b5cf6', '#06b6d4', '#f59e0b', '#10b981', '#ec4899']

interface BuildingMeshProps {
  building: BuildingMeta
  colorIndex: number
}

export function BuildingMesh({ building, colorIndex }: BuildingMeshProps) {
  const meshRef = useRef<Mesh>(null)
  const bodyRef = useRef<Mesh>(null)
  const { activeBuildingId, openBuilding } = useApp()
  const isActive = activeBuildingId === building.id
  const baseColor = new Color(COLORS[colorIndex % COLORS.length])

  useFrame((state) => {
    if (!bodyRef.current) return
    const mat = bodyRef.current.material as MeshStandardMaterial
    if (!mat || Array.isArray(mat)) return
    const pulse = 0.15 + Math.sin(state.clock.elapsedTime * 2 + colorIndex) * 0.08
    const target = isActive ? 0.55 : pulse
    mat.emissiveIntensity += (target - mat.emissiveIntensity) * 0.08
  })

  const [x, , z] = building.position
  const floors = 1

  return (
    <group
      position={[x, 0, z]}
      onPointerDown={(e) => {
        e.stopPropagation()
        openBuilding(building.id)
      }}
    >
      <mesh
        ref={meshRef}
        position={[0, 0.08, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
      >
        <planeGeometry args={[7, 7]} />
        <meshStandardMaterial color="#334155" />
      </mesh>

      <mesh ref={bodyRef} position={[0, 2.2, 0]} castShadow receiveShadow>
        <boxGeometry args={[4.5, 4.4, 4.5]} />
        <meshStandardMaterial
          color={baseColor}
          emissive={baseColor}
          emissiveIntensity={isActive ? 0.5 : 0.12}
          metalness={0.2}
          roughness={0.65}
        />
      </mesh>

      <mesh position={[0, 4.6, 0]} castShadow>
        <coneGeometry args={[3.2, 1.8, 4]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>

      {Array.from({ length: Math.min(floors, 3) }).map((_, i) => (
        <mesh key={i} position={[2.6, 1.2 + i * 0.9, 0]}>
          <boxGeometry args={[0.35, 0.5, 0.35]} />
          <meshStandardMaterial
            color="#fbbf24"
            emissive="#fbbf24"
            emissiveIntensity={0.4}
          />
        </mesh>
      ))}

      {/* Label pole */}
      <mesh position={[0, 5.8, 0]}>
        <boxGeometry args={[0.1, 1.2, 0.1]} />
        <meshStandardMaterial color="#64748b" />
      </mesh>
    </group>
  )
}
