import { PROXIMITY_RADIUS, PROXIMITY_SPEED_EPS } from '../data/mapLayout'
import type { BuildingMeta } from '../fs/types'

export { PROXIMITY_RADIUS, PROXIMITY_SPEED_EPS }

export function findNearestBuilding(
  buildings: BuildingMeta[],
  carX: number,
  carZ: number,
  radius = PROXIMITY_RADIUS,
): BuildingMeta | null {
  let nearest: BuildingMeta | null = null
  let nearestDist = Infinity

  for (const b of buildings) {
    const [bx, , bz] = b.position
    const dx = carX - bx
    const dz = carZ - bz
    const dist = Math.sqrt(dx * dx + dz * dz)
    if (dist < radius && dist < nearestDist) {
      nearestDist = dist
      nearest = b
    }
  }

  return nearest
}
