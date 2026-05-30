import { Text } from '@react-three/drei'
import type { UserRole } from '../auth/types'

interface CarModelProps {
  color: string
  licensePlate: string
  role: UserRole
}

export function CarModel({ color, licensePlate, role }: CarModelProps) {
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

  if (role === 'superadmin') {
    return (
      <group>
        {/* Main Chassis */}
        <mesh castShadow position={[0, 0.45, 0]}>
          <boxGeometry args={[2.2, 0.5, 4]} />
          <meshStandardMaterial color="#f4c430" />
        </mesh>

        {/* Engine Hood */}
        <mesh castShadow position={[0, 0.9, 1.0]}>
          <boxGeometry args={[1.5, 0.7, 1.6]} />
          <meshStandardMaterial color="#f4c430" />
        </mesh>

        {/* Sloped Hood Top */}
        <mesh castShadow position={[0, 1.15, 1.15]} rotation={[-0.25, 0, 0]}>
          <boxGeometry args={[1.4, 0.25, 1.3]} />
          <meshStandardMaterial color="#f4c430" />
        </mesh>

        {/* Driver Cabin */}
        <mesh castShadow position={[0, 1.5, -0.2]}>
          <boxGeometry args={[1.6, 1.8, 1.6]} />
          <meshStandardMaterial color="#87ceeb" transparent opacity={0.45} />
        </mesh>

        {/* Cabin Roof */}
        <mesh castShadow position={[0, 2.45, -0.2]}>
          <boxGeometry args={[1.8, 0.18, 1.8]} />
          <meshStandardMaterial color="#f4c430" />
        </mesh>

        {/* Front Loader Arms */}
        <mesh castShadow position={[0.7, 0.9, 2.1]} rotation={[0.5, 0, -0.3]}>
          <boxGeometry args={[0.15, 0.15, 2]} />
          <meshStandardMaterial color="#d97706" />
        </mesh>

        <mesh castShadow position={[-0.7, 0.9, 2.1]} rotation={[0.5, 0, 0.3]}>
          <boxGeometry args={[0.15, 0.15, 2]} />
          <meshStandardMaterial color="#d97706" />
        </mesh>

        {/* Hydraulic Pistons */}
        <mesh castShadow position={[0.55, 1.0, 1.8]} rotation={[0.5, 0, -0.3]}>
          <cylinderGeometry args={[0.05, 0.05, 1.6, 10]} />
          <meshStandardMaterial color="#d1d5db" />
        </mesh>

        <mesh castShadow position={[-0.55, 1.0, 1.8]} rotation={[0.5, 0, 0.3]}>
          <cylinderGeometry args={[0.05, 0.05, 1.6, 10]} />
          <meshStandardMaterial color="#d1d5db" />
        </mesh>

        {/* Front Bucket */}
        <mesh castShadow position={[0, 0.4, 3.1]} rotation={[0.15, 0, 0]}>
          <boxGeometry args={[2.6, 0.8, 1]} />
          <meshStandardMaterial color="#1f2937" />
        </mesh>

        {/* Rear Boom Base */}
        <mesh castShadow position={[0, 1.4, -1.9]} rotation={[-0.9, 0, 0]}>
          <boxGeometry args={[0.4, 0.4, 2.2]} />
          <meshStandardMaterial color="#f4c430" />
        </mesh>

        {/* Rear Excavator Arm */}
        <mesh castShadow position={[0, 2.2, -2.8]} rotation={[-1.2, 0, 0]}>
          <boxGeometry args={[0.3, 0.3, 1.8]} />
          <meshStandardMaterial color="#f4c430" />
        </mesh>

        {/* Rear Bucket */}
        <mesh castShadow position={[0, 1.8, -3.7]} rotation={[0.3, 0, 0]}>
          <boxGeometry args={[0.6, 0.5, 0.5]} />
          <meshStandardMaterial color="#1f2937" />
        </mesh>

        {/* Rear Stabilizers */}
        <mesh position={[1.2, 0.3, -2.2]}>
          <boxGeometry args={[0.15, 0.8, 0.15]} />
          <meshStandardMaterial color="#374151" />
        </mesh>

        <mesh position={[-1.2, 0.3, -2.2]}>
          <boxGeometry args={[0.15, 0.8, 0.15]} />
          <meshStandardMaterial color="#374151" />
        </mesh>

        {/* Front Wheels */}
        <mesh
          position={[1.15, 0.45, 1.2]}
          rotation={[0, 0, Math.PI / 2]}
          castShadow
        >
          <cylinderGeometry args={[0.45, 0.45, 0.4, 20]} />
          <meshStandardMaterial color="#111827" />
        </mesh>

        <mesh
          position={[-1.15, 0.45, 1.2]}
          rotation={[0, 0, Math.PI / 2]}
          castShadow
        >
          <cylinderGeometry args={[0.45, 0.45, 0.4, 20]} />
          <meshStandardMaterial color="#111827" />
        </mesh>

        {/* Rear Wheels (larger) */}
        <mesh
          position={[1.2, 0.6, -1.3]}
          rotation={[0, 0, Math.PI / 2]}
          castShadow
        >
          <cylinderGeometry args={[0.7, 0.7, 0.5, 20]} />
          <meshStandardMaterial color="#111827" />
        </mesh>

        <mesh
          position={[-1.2, 0.6, -1.3]}
          rotation={[0, 0, Math.PI / 2]}
          castShadow
        >
          <cylinderGeometry args={[0.7, 0.7, 0.5, 20]} />
          <meshStandardMaterial color="#111827" />
        </mesh>

        {/* Exhaust Pipe */}
        <mesh castShadow position={[0.4, 1.9, 0.8]}>
          <cylinderGeometry args={[0.06, 0.06, 0.8, 10]} />
          <meshStandardMaterial color="#111827" />
        </mesh>
      </group>
    );
  }

  if (role === 'public') {
    return (
      <group>
        {/* =========================
       MAIN FRAME
  ========================== */}

        <mesh castShadow position={[0, 1.0, 0]}>
          <boxGeometry args={[0.35, 0.9, 1.4]} />
          <meshStandardMaterial color="#111827" />
        </mesh>

        {/* Battery Pack */}
        <mesh castShadow position={[0, 0.8, 0.15]}>
          <boxGeometry args={[0.45, 0.7, 0.7]} />
          <meshStandardMaterial color="#ef4444" />
        </mesh>

        {/* Seat */}
        <mesh castShadow position={[0, 1.35, -0.15]}>
          <boxGeometry args={[0.35, 0.12, 0.9]} />
          <meshStandardMaterial color="#111827" />
        </mesh>

        {/* Rear Fender */}
        <mesh castShadow position={[0, 1.35, -0.85]} rotation={[0.3, 0, 0]}>
          <boxGeometry args={[0.25, 0.08, 0.7]} />
          <meshStandardMaterial color="#111827" />
        </mesh>

        {/* Front Number Plate */}
        <mesh castShadow position={[0, 1.35, 0.95]} rotation={[-0.25, 0, 0]}>
          <boxGeometry args={[0.45, 0.5, 0.08]} />
          <meshStandardMaterial color="#ef4444" />
        </mesh>

        {/* =========================
       FRONT FORKS
  ========================== */}

        <mesh castShadow position={[0.18, 0.95, 0.9]} rotation={[0.45, 0, 0]}>
          <cylinderGeometry args={[0.04, 0.04, 1.1, 10]} />
          <meshStandardMaterial color="#d1d5db" />
        </mesh>

        <mesh castShadow position={[-0.18, 0.95, 0.9]} rotation={[0.45, 0, 0]}>
          <cylinderGeometry args={[0.04, 0.04, 1.1, 10]} />
          <meshStandardMaterial color="#d1d5db" />
        </mesh>

        {/* Handlebar */}
        <mesh castShadow position={[0, 1.75, 1.05]}>
          <boxGeometry args={[0.9, 0.05, 0.05]} />
          <meshStandardMaterial color="#111827" />
        </mesh>

        {/* =========================
       SWING ARM
  ========================== */}

        <mesh castShadow position={[0, 0.55, -0.75]} rotation={[-0.4, 0, 0]}>
          <boxGeometry args={[0.15, 0.1, 1.0]} />
          <meshStandardMaterial color="#374151" />
        </mesh>

        {/* =========================
       FRONT WHEEL
  ========================== */}

        <mesh
          position={[0, 0.55, 1.45]}
          rotation={[0, 0, Math.PI / 2]}
          castShadow
        >
          <cylinderGeometry args={[0.55, 0.55, 0.08, 32]} />
          <meshStandardMaterial color="#111827" />
        </mesh>

        {/* Front Rim */}
        <mesh
          position={[0, 0.55, 1.45]}
          rotation={[0, 0, Math.PI / 2]}
          castShadow
        >
          <cylinderGeometry args={[0.42, 0.42, 0.09, 32]} />
          <meshStandardMaterial color="#9ca3af" />
        </mesh>

        {/* =========================
       REAR WHEEL
  ========================== */}

        <mesh
          position={[0, 0.55, -1.25]}
          rotation={[0, 0, Math.PI / 2]}
          castShadow
        >
          <cylinderGeometry args={[0.55, 0.55, 0.12, 32]} />
          <meshStandardMaterial color="#111827" />
        </mesh>

        {/* Rear Rim */}
        <mesh
          position={[0, 0.55, -1.25]}
          rotation={[0, 0, Math.PI / 2]}
          castShadow
        >
          <cylinderGeometry args={[0.42, 0.42, 0.13, 32]} />
          <meshStandardMaterial color="#9ca3af" />
        </mesh>

        {/* =========================
       REAR SHOCK
  ========================== */}

        <mesh castShadow position={[0, 1.0, -0.4]} rotation={[-0.6, 0, 0]}>
          <cylinderGeometry args={[0.05, 0.05, 0.8, 12]} />
          <meshStandardMaterial color="#fbbf24" />
        </mesh>

        {/* Front Mudguard */}
        <mesh castShadow position={[0, 1.0, 1.25]} rotation={[0.4, 0, 0]}>
          <boxGeometry args={[0.25, 0.06, 0.8]} />
          <meshStandardMaterial color="#ef4444" />
        </mesh>
      </group>
    );
  }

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
