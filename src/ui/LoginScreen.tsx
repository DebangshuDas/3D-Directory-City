import { User } from 'lucide-react'
import { useState } from 'react'
import { createSession } from '../api/client'
import { useAuth } from '../auth/AuthContext'

export function LoginScreen() {
  const { setSession } = useAuth()
  const [fullName, setFullName] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!fullName.trim()) return
    setBusy(true)
    setError(null)
    try {
      const session = await createSession(fullName.trim())
      setSession(session)
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-slate-900/90 backdrop-blur-sm">
      <form
        onSubmit={(e) => void handleSubmit(e)}
        className="modal-enter w-full max-w-md rounded-2xl border border-slate-600 bg-slate-800 p-8 shadow-2xl"
      >
        <div className="mb-6 flex items-center justify-center gap-2">
          <User className="h-8 w-8 text-blue-400" />
          <h1 className="text-2xl font-bold text-white">Sign in to the city</h1>
        </div>
        <p className="mb-6 text-center text-sm text-slate-400">
          Enter your full name. A unique user ID and car will be assigned — no
          password required.
        </p>
        <label className="mb-2 block text-sm font-medium text-slate-300">
          Full name
        </label>
        <input
          type="text"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder="Jane Doe"
          maxLength={64}
          className="mb-4 w-full rounded-xl border border-slate-600 bg-slate-900 px-4 py-3 text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
          autoFocus
        />
        {error && (
          <p className="mb-4 text-sm text-red-400">{error}</p>
        )}
        <button
          type="submit"
          disabled={busy || !fullName.trim()}
          className="w-full rounded-xl bg-blue-600 py-3 font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
        >
          {busy ? 'Signing in…' : 'Enter city'}
        </button>
      </form>
    </div>
  )
}
