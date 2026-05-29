import type { UserSession } from './types.js'
import { db, hasDatabase } from './db.js'

function ensureDatabase() {
  if (!hasDatabase || !db) {
    throw new Error('Database is not configured.')
  }
  return db
}

export function getTokenFromRequest(req: any): string | undefined {
  const authHeader = req.headers?.authorization
  if (typeof authHeader === 'string') {
    const [, token] = authHeader.split(' ')
    if (token) return token
  }
  if (typeof req.body?.token === 'string') return req.body.token
  return undefined
}

export function canManageBuilding(session: UserSession, buildingId: string): boolean {
  if (session.role === 'superadmin') return true
  return session.assignedBuildingId === buildingId
}

export async function listBuildingsWithAdmins() {
  const database = ensureDatabase()
  const { data: buildings, error: buildingError } = await database
    .from('buildings')
    .select('id, name, admin_user_id, root_path, created_at, updated_at')

  if (buildingError) throw buildingError

  const adminIds = Array.from(
    new Set(
      (buildings as any[])
        .map((building) => building.admin_user_id)
        .filter((id) => id !== null),
    ),
  )

  const admins = adminIds.length
    ? await database
        .from('users')
        .select('id, full_name')
        .in('id', adminIds)
        .then((result) => {
          if (result.error) throw result.error
          return result.data ?? []
        })
    : []

  const adminMap = new Map((admins as any[]).map((admin) => [admin.id, admin.full_name]))

  return (buildings as any[]).map((building) => ({
    ...building,
    adminName: building.admin_user_id
      ? adminMap.get(building.admin_user_id) ?? null
      : null,
  }))
}

export async function createBuildingRecord(name: string) {
  const database = ensureDatabase()
  const { data, error } = await database
    .from('buildings')
    .insert({ name })
    .select('id, name, admin_user_id, root_path, created_at, updated_at')
    .single()

  if (error) throw error
  return data
}

export async function assignAdminToBuilding(userId: string, buildingId: string) {
  const database = ensureDatabase()
  const { data: existingBuilding, error: buildingError } = await database
    .from('buildings')
    .select('admin_user_id')
    .eq('id', buildingId)
    .single()

  if (buildingError) throw buildingError
  if (!existingBuilding) {
    throw new Error('Building not found.')
  }

  const previousAdminId = existingBuilding.admin_user_id
  if (previousAdminId && previousAdminId !== userId) {
    const { error: clearError } = await database
      .from('users')
      .update({ assigned_building_id: null })
      .eq('id', previousAdminId)
    if (clearError) throw clearError
  }

  const { error: clearOldUserError } = await database
    .from('buildings')
    .update({ admin_user_id: null })
    .eq('admin_user_id', userId)
  if (clearOldUserError) throw clearOldUserError

  const { error: assignBuildingError } = await database
    .from('buildings')
    .update({ admin_user_id: userId })
    .eq('id', buildingId)
  if (assignBuildingError) throw assignBuildingError

  const { error: assignUserError } = await database
    .from('users')
    .update({ role: 'admin', assigned_building_id: buildingId })
    .eq('id', userId)
  if (assignUserError) throw assignUserError

  return true
}

export async function createFloorRecord(buildingId: string, name: string) {
  const database = ensureDatabase()
  const { data, error } = await database
    .from('floors')
    .insert({ building_id: buildingId, name })
    .select('id, building_id, name, sort_order, created_at, updated_at')
    .single()

  if (error) throw error
  return data
}

export async function deleteFloorRecord(floorId: string) {
  const database = ensureDatabase()
  const { error } = await database.from('floors').delete().eq('id', floorId)
  if (error) throw error
  return true
}

export async function getFloorById(floorId: string) {
  const database = ensureDatabase()
  const { data, error } = await database
    .from('floors')
    .select('id, building_id')
    .eq('id', floorId)
    .single()

  if (error) throw error
  return data
}

export async function listAdminRequests(session: UserSession) {
  const database = ensureDatabase()
  if (session.role === 'superadmin') {
    const { data, error } = await database
      .from('admin_requests')
      .select('*')
      .order('created_at', { ascending: false })
    if (error) throw error
    return data
  }

  const { data, error } = await database
    .from('admin_requests')
    .select('*')
    .eq('requester_user_id', session.userId)
    .order('created_at', { ascending: false })

  if (error) throw error
  return data
}

export async function createAdminRequest(
  session: UserSession,
  payload: {
    type: 'request_assignment' | 'request_new_building' | 'request_add_floor' | 'request_delete_floor'
    buildingId?: string
    floorId?: string
    details?: unknown
  },
) {
  const database = ensureDatabase()
  const { data, error } = await database
    .from('admin_requests')
    .insert({
      requester_user_id: session.userId,
      type: payload.type,
      building_id: payload.buildingId ?? null,
      floor_id: payload.floorId ?? null,
      details: payload.details ?? {},
    })
    .select('*')
    .single()

  if (error) throw error
  return data
}

export async function resolveAdminRequest(
  requestId: string,
  action: 'approved' | 'rejected',
  handlerId: string,
  responseMessage: string,
) {
  const database = ensureDatabase()
  const { data: request, error: requestError } = await database
    .from('admin_requests')
    .select('*')
    .eq('id', requestId)
    .single()

  if (requestError) throw requestError
  if (!request) throw new Error('Request not found.')
  if (request.status !== 'pending') throw new Error('Request is already resolved.')

  if (action === 'approved') {
    switch (request.type) {
      case 'request_assignment': {
        let buildingId = request.building_id
        if (!buildingId) {
          const { data: availableBuildings, error } = await database
            .from('buildings')
            .select('id')
            .is('admin_user_id', null)
            .limit(1)
          if (error) throw error
          if (!availableBuildings || availableBuildings.length === 0) {
            throw new Error('No unassigned building available.')
          }
          buildingId = availableBuildings[0].id
        }
        await assignAdminToBuilding(request.requester_user_id, buildingId)
        break
      }
      case 'request_new_building': {
        const name = (request.details as any)?.name ?? 'New Building'
        const { data: building, error: createError } = await database
          .from('buildings')
          .insert({ name })
          .select('id')
          .single()
        if (createError) throw createError
        await assignAdminToBuilding(request.requester_user_id, building.id)
        break
      }
      case 'request_add_floor': {
        if (!request.building_id) throw new Error('Building ID is required for add floor.')
        const name = (request.details as any)?.name ?? 'New Floor'
        await createFloorRecord(request.building_id, name)
        break
      }
      case 'request_delete_floor': {
        if (!request.floor_id) throw new Error('Floor ID is required for delete floor.')
        await deleteFloorRecord(request.floor_id)
        break
      }
      default:
        throw new Error('Unsupported request type.')
    }
  }

  const { data, error } = await database
    .from('admin_requests')
    .update({
      status: action,
      handled_by_user_id: handlerId,
      response_message: responseMessage,
      updated_at: new Date().toISOString(),
    })
    .eq('id', requestId)
    .select('*')
    .single()

  if (error) throw error
  return data
}
