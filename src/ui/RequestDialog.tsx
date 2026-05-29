import { useEffect, useState } from 'react'
import {
  createAdminRequest,
  fetchAdminRequests,
  fetchBuildings,
  resolveAdminRequest,
} from '../api/client'
import type { SessionResponse } from '../api/client'

interface RequestDialogProps {
  session: SessionResponse
  token: string
}

export function RequestDialog({ session, token }: RequestDialogProps) {
  const [open, setOpen] = useState(false)
  const [requestType, setRequestType] = useState<
    'request_assignment' | 'request_new_building' | 'request_add_floor'
  >('request_assignment')
  const [message, setMessage] = useState('')
  const [newBuildingName, setNewBuildingName] = useState('')
  const [newFloorName, setNewFloorName] = useState('')
  const [selectedBuildingId, setSelectedBuildingId] = useState('')
  const [requests, setRequests] = useState<any[]>([])
  const [buildings, setBuildings] = useState<any[]>([])
  const [feedback, setFeedback] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!open) return

    setLoading(true)
    Promise.all([fetchAdminRequests(token), fetchBuildings(token)])
      .then(([items, buildingItems]) => {
        setRequests(items)
        setBuildings(buildingItems)
      })
      .catch((error) => setFeedback(error.message))
      .finally(() => setLoading(false))
  }, [open, token])

  const submitRequest = async () => {
    setLoading(true)
    setFeedback(null)
    try {
      const payload = {
        type: requestType,
        buildingId: requestType === 'request_add_floor' ? selectedBuildingId : undefined,
        details:
          requestType === 'request_assignment'
            ? { reason: message }
            : requestType === 'request_new_building'
            ? { name: newBuildingName, reason: message }
            : requestType === 'request_add_floor'
            ? { name: newFloorName, reason: message }
            : { reason: message },
      }

      await createAdminRequest(token, payload)
      setMessage('')
      setNewBuildingName('')
      setNewFloorName('')
      setSelectedBuildingId('')
      setFeedback('Request submitted successfully.')
      const refreshed = await fetchAdminRequests(token)
      setRequests(refreshed)
    } catch (error: any) {
      setFeedback(error.message)
    } finally {
      setLoading(false)
    }
  }

  const handleResolve = async (requestId: string, action: 'approved' | 'rejected') => {
    setLoading(true)
    try {
      await resolveAdminRequest(token, requestId, action, `Handled by ${session.fullName}`)
      const refreshed = await fetchAdminRequests(token)
      setRequests(refreshed)
    } catch (error: any) {
      setFeedback(error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed right-4 bottom-6 z-30">
      <button
        type="button"
        className="rounded-full bg-blue-600 px-5 py-3 text-white shadow-lg hover:bg-blue-500"
        onClick={() => setOpen((value) => !value)}
      >
        {open ? 'Close Requests' : 'Requests'}
      </button>

      {open ? (
        <div className="mt-3 w-[360px] rounded-xl bg-white/95 p-4 shadow-xl ring-1 ring-black/5 backdrop-blur-sm">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Admin Requests</h2>
            <span className="text-sm text-slate-500">{session.role}</span>
          </div>

          <div className="mb-4">
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Request type
            </label>
            <select
              value={requestType}
              onChange={(event) => setRequestType(event.target.value as any)}
              className="mb-3 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
            >
              <option value="request_assignment">Request building assignment</option>
              <option value="request_new_building">Request new building</option>
              <option value="request_add_floor">Request add floor</option>
            </select>

            {requestType === 'request_new_building' ? (
              <input
                type="text"
                value={newBuildingName}
                onChange={(event) => setNewBuildingName(event.target.value)}
                placeholder="New building name"
                className="mb-3 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
              />
            ) : null}

            {requestType === 'request_add_floor' ? (
              <>
                <select
                  value={selectedBuildingId}
                  onChange={(event) => setSelectedBuildingId(event.target.value)}
                  className="mb-3 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                >
                  <option value="">Select building</option>
                  {buildings.map((building) => (
                    <option key={building.id} value={building.id}>
                      {building.name}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={newFloorName}
                  onChange={(event) => setNewFloorName(event.target.value)}
                  placeholder="New floor name"
                  className="mb-3 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
                />
              </>
            ) : null}

            <label className="mb-2 block text-sm font-medium text-slate-700">
              Notes / reason
            </label>
            <textarea
              rows={3}
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
            />
            <button
              type="button"
              onClick={submitRequest}
              disabled={
                loading ||
                (requestType === 'request_assignment' && !message.trim()) ||
                (requestType === 'request_new_building' && !newBuildingName.trim()) ||
                (requestType === 'request_add_floor' && (!selectedBuildingId || !newFloorName.trim()))
              }
              className="mt-2 inline-flex items-center justify-center rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-400"
            >
              Submit Request
            </button>
          </div>

          <div className="space-y-2">
            <h3 className="text-sm font-semibold text-slate-900">Recent requests</h3>
            {loading ? (
              <p className="text-sm text-slate-500">Loading…</p>
            ) : requests.length === 0 ? (
              <p className="text-sm text-slate-500">No requests yet.</p>
            ) : (
              requests.map((request) => (
                <div key={request.id} className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-slate-900">{request.type}</span>
                    <span className="text-xs uppercase tracking-[0.16em] text-slate-500">
                      {request.status}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-slate-600">{JSON.stringify(request.details)}</p>
                  <p className="mt-2 text-xs text-slate-500">
                    Requested by {request.requester_user_id} • {new Date(request.created_at).toLocaleString()}
                  </p>
                  {session.role === 'superadmin' && request.status === 'pending' ? (
                    <div className="mt-3 flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleResolve(request.id, 'approved')}
                        className="rounded-xl bg-emerald-600 px-3 py-2 text-sm font-semibold text-white hover:bg-emerald-500"
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => handleResolve(request.id, 'rejected')}
                        className="rounded-xl bg-rose-600 px-3 py-2 text-sm font-semibold text-white hover:bg-rose-500"
                      >
                        Reject
                      </button>
                    </div>
                  ) : null}
                </div>
              ))
            )}
          </div>

          {feedback ? <p className="mt-3 text-sm text-blue-700">{feedback}</p> : null}
        </div>
      ) : null}
    </div>
  )
}
