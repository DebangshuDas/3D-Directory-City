import { User } from 'lucide-react'
import { useState } from 'react'
import { login, register } from '../api/client'
import { useAuth } from '../auth/AuthContext'

export function LoginScreen() {
  const { setSession } = useAuth()
  const [username, setUsername] = useState('')
  const [fullName, setFullName] = useState('')
  const [password, setPassword] = useState('')
  const [isRegister, setIsRegister] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    if (!username.trim() || !password) {
      setError('Username and password are required.')
      return
    }

    if (isRegister && !fullName.trim()) {
      setError('Full name is required for registration.')
      return
    }

    setBusy(true)
    try {
      const session = isRegister
        ? await register(username.trim(), password, fullName.trim())
        : await login(username.trim(), password)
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
          <h1 className="text-2xl font-bold text-white">
            {isRegister ? 'Create an account' : 'Sign in to the city'}
          </h1>
        </div>
        <p className="mb-6 text-center text-sm text-slate-400">
          {isRegister
            ? 'Create a unique username and password. Your display name will be used in the city.'
            : 'Sign in with your username and password to resume your account.'}
        </p>

        <label className="mb-2 block text-sm font-medium text-slate-300">
          Username
        </label>
        <input
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="jdoe123"
          maxLength={32}
          className="mb-4 w-full rounded-xl border border-slate-600 bg-slate-900 px-4 py-3 text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
          autoFocus
        />

        <label className="mb-2 block text-sm font-medium text-slate-300">
          Password
        </label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          minLength={8}
          className="mb-4 w-full rounded-xl border border-slate-600 bg-slate-900 px-4 py-3 text-white placeholder:text-slate-500 focus:border-blue-500 focus:outline-none"
        />

        {isRegister && (
          <>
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
            />
          </>
        )}

        {error && <p className="mb-4 text-sm text-red-400">{error}</p>}

        <button
          type="submit"
          disabled={busy || !username.trim() || !password || (isRegister && !fullName.trim())}
          className="w-full rounded-xl bg-blue-600 py-3 font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
        >
          {busy ? 'Working…' : isRegister ? 'Create account' : 'Sign in'}
        </button>

        <div className="mt-4 text-center text-sm text-slate-400">
          {isRegister ? 'Already have an account?' : 'New here?'}{' '}
          <button
            type="button"
            onClick={() => setIsRegister((current) => !current)}
            className="font-semibold text-blue-300 hover:text-blue-200"
          >
            {isRegister ? 'Sign in' : 'Create account'}
          </button>
        </div>
      </form>
    </div>
  )
}
