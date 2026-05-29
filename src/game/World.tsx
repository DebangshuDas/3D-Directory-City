import { Sky, Text } from '@react-three/drei'
import { RoadNetwork } from './RoadNetwork'
import { BuildingMesh } from './BuildingMesh'
import { Car } from './Car'
import { OtherCar } from './OtherCar'
import { ProximityLabels } from './ProximityLabels'
import { FollowCamera } from './FollowCamera'
import { useApp } from '../context/AppContext'
import { useMultiplayer } from '../multiplayer/MultiplayerContext'

export function World() {
  const { buildings } = useApp()
  const { remotePlayers } = useMultiplayer()

  return (
    <>
      <color attach="background" args={['#87ceeb']} />
      <fog attach="fog" args={['#87ceeb', 40, 120]} />
      <Sky sunPosition={[80, 40, 60]} />
      <ambientLight intensity={0.45} />
      <directionalLight
        position={[30, 50, 20]}
        intensity={1.2}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-far={100}
        shadow-camera-left={-50}
        shadow-camera-right={50}
        shadow-camera-top={50}
        shadow-camera-bottom={-50}
      />

      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[200, 200]} />
        <meshStandardMaterial color="#4ade80" />
      </mesh>

      <RoadNetwork />

      {buildings.map((b, i) => (
        <BuildingMesh key={b.id} building={b} colorIndex={i} />
      ))}

      {buildings.length === 0 && (
        <Text
          position={[0, 4, 0]}
          fontSize={1.2}
          color="#1e293b"
          anchorX="center"
          anchorY="middle"
        >
          Add folders to your city directory
        </Text>
      )}

      {buildings.map((b) => (
        <Text
          key={`label-${b.id}`}
          position={[b.position[0], 7.2, b.position[2]]}
          fontSize={0.55}
          color="#0f172a"
          anchorX="center"
          anchorY="middle"
          outlineWidth={0.04}
          outlineColor="#ffffff"
        >
          {b.name}
        </Text>
      ))}

      <Car />
      {remotePlayers.map((p) => (
        <OtherCar key={p.userId} player={p} />
      ))}
      <ProximityLabels />
      <FollowCamera />
    </>
  )
}
