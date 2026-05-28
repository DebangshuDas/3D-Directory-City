import { useMemo } from 'react'
import { ROAD_SEGMENTS } from '../data/mapLayout'
import { Vector3, Euler } from 'three'

function RoadPiece({
  from,
  to,
  width,
}: {
  from: [number, number, number]
  to: [number, number, number]
  width: number
}) {
  const mid = useMemo(() => {
    const a = new Vector3(...from)
    const b = new Vector3(...to)
    return a.add(b).multiplyScalar(0.5)
  }, [from, to])

  const length = useMemo(() => {
    const a = new Vector3(...from)
    const b = new Vector3(...to)
    return a.distanceTo(b)
  }, [from, to])

  const rotation = useMemo(() => {
    const dx = to[0] - from[0]
    const dz = to[2] - from[2]
    return new Euler(0, -Math.atan2(dx, dz), 0)
  }, [from, to])

  return (
    <mesh
      position={[mid.x, 0.06, mid.z]}
      rotation={rotation}
      receiveShadow
    >
      <boxGeometry args={[width, 0.12, length]} />
      <meshStandardMaterial color="#475569" roughness={0.9} />
    </mesh>
  )
}

export function RoadNetwork() {
  return (
    <group>
      {ROAD_SEGMENTS.map((seg, i) => (
        <RoadPiece key={i} from={seg.from} to={seg.to} width={seg.width} />
      ))}
      {ROAD_SEGMENTS.map((seg, i) => {
        const a = new Vector3(...seg.from)
        const b = new Vector3(...seg.to)
        const mid = a.clone().add(b).multiplyScalar(0.5)
        const len = a.distanceTo(b)
        const dx = seg.to[0] - seg.from[0]
        const dz = seg.to[2] - seg.from[2]
        const rot = new Euler(0, -Math.atan2(dx, dz), 0)
        return (
          <mesh
            key={`line-${i}`}
            position={[mid.x, 0.13, mid.z]}
            rotation={rot}
          >
            <boxGeometry args={[0.15, 0.02, len * 0.85]} />
            <meshStandardMaterial color="#fbbf24" emissive="#fbbf24" emissiveIntensity={0.2} />
          </mesh>
        )
      })}
    </group>
  )
}
