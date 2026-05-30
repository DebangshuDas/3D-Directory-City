export interface MapNode {
  id: string
  position: [number, number, number]
}

export interface RoadSegment {
  from: [number, number, number]
  to: [number, number, number]
  width: number
}

/** Road graph nodes (x, y, z) — y is up in Three.js */
export const MAP_NODES: MapNode[] = [
  { id: 'center', position: [0, 0, 0] },
  { id: 'east', position: [28, 0, 0] },
  { id: 'west', position: [-28, 0, 0] },
  { id: 'north', position: [0, 0, -28] },
  { id: 'south', position: [0, 0, 28] },
  { id: 'ne', position: [20, 0, -20] },
  { id: 'nw', position: [-20, 0, -20] },
  { id: 'se', position: [20, 0, 20] },
  { id: 'sw', position: [-20, 0, 20] },
]

const nodeById = new Map(MAP_NODES.map((n) => [n.id, n]))

function segment(fromId: string, toId: string, width = 5): RoadSegment {
  const from = nodeById.get(fromId)!.position
  const to = nodeById.get(toId)!.position
  return { from, to, width }
}

export const ROAD_SEGMENTS: RoadSegment[] = [
  segment('center', 'east'),
  segment('center', 'west'),
  segment('center', 'north'),
  segment('center', 'south'),
  segment('center', 'ne'),
  segment('center', 'nw'),
  segment('center', 'se'),
  segment('center', 'sw'),
  segment('ne', 'north'),
  segment('ne', 'east'),
  segment('nw', 'north'),
  segment('nw', 'west'),
  segment('se', 'south'),
  segment('se', 'east'),
  segment('sw', 'south'),
  segment('sw', 'west'),
  segment('east', 'se'),
  segment('se', 'south'),
  segment('south', 'sw'),
  segment('sw', 'west'),
  segment('west', 'nw'),
  segment('nw', 'north'),
  segment('north', 'ne'),
  segment('ne', 'east'),
]

/** Building slots offset from road nodes */
const BUILDING_SLOTS: [number, number, number][] = [
  [8, 0, -8],
  [-8, 0, -8],
  [8, 0, 8],
  [-8, 0, 8],
  [32, 0, -6],
  [32, 0, 6],
  [-32, 0, -6],
  [-32, 0, 6],
  [6, 0, -32],
  [-6, 0, -32],
  [6, 0, 32],
  [-6, 0, 32],
  [24, 0, -24],
  [-24, 0, -24],
  [24, 0, 24],
  [-24, 0, 24],
]

export function assignBuildingPositions(
  count: number,
): [number, number, number][] {
  const positions: [number, number, number][] = []
  for (let i = 0; i < count; i++) {
    if (i < BUILDING_SLOTS.length) {
      positions.push(BUILDING_SLOTS[i])
    } else {
      const angle = (i / count) * Math.PI * 2
      const radius = 36 + (i % 4) * 4
      positions.push([
        Math.cos(angle) * radius,
        0,
        Math.sin(angle) * radius,
      ])
    }
  }
  return positions
}

export const PROXIMITY_RADIUS = 10
export const PROXIMITY_SPEED_EPS = 1.2
