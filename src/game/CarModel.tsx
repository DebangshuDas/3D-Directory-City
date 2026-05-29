import { Text } from '@react-three/drei'

interface CarModelProps {
  color: string
  licensePlate: string
}

export function CarModel({ color, licensePlate }: CarModelProps) {
  const darkColor = darkenHex(color, 0.25)

  const wheel = (x: number, z: number, i: number) => (
    <mesh
      key={i}
      position={[x, 0.28, z]}
      rotation={[0, 0, Math.PI / 2]}
      castShadow
    >
      <cylinderGeometry args={[0.32, 0.32, 0.22, 12]} />
      <meshStandardMaterial color="#1e293b" />
    </mesh>
  )

  return (
    <group>
      <mesh castShadow position={[0, 0.35, 0]}>
        <boxGeometry args={[1.6, 0.55, 2.8]} />
        <meshStandardMaterial color={color} metalness={0.3} roughness={0.4} />
      </mesh>
      <mesh castShadow position={[0, 0.72, -0.35]}>
        <boxGeometry args={[1.35, 0.45, 1.4]} />
        <meshStandardMaterial color={darkColor} />
      </mesh>
      <mesh position={[0, 0.35, 1.45]} castShadow>
        <boxGeometry args={[1.4, 0.15, 0.05]} />
        <meshStandardMaterial color="#f8fafc" />
      </mesh>
      <Text
        position={[0, 0.38, 1.48]}
        fontSize={0.18}
        color="#0f172a"
        anchorX="center"
        anchorY="middle"
      >
        {licensePlate}
      </Text>
      {wheel(-0.75, 0.9, 0)}
      {wheel(0.75, 0.9, 1)}
      {wheel(-0.75, -0.9, 2)}
      {wheel(0.75, -0.9, 3)}
    </group>
  )
}

function darkenHex(hex: string, amount: number): string {
  const n = parseInt(hex.slice(1), 16)
  const r = Math.max(0, ((n >> 16) & 0xff) * (1 - amount))
  const g = Math.max(0, ((n >> 8) & 0xff) * (1 - amount))
  const b = Math.max(0, (n & 0xff) * (1 - amount))
  return `#${[r, g, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`
}
