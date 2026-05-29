import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import type { UserSession } from '../auth/types'
import { fetchMe } from '../api/client'
import {
  clearRoomCode,
  clearSession,
  loadRoomCode,
  loadSession,
  saveRoomCode,
  saveSession,
} from '../auth/sessionStore'

interface AuthContextValue {
  session: UserSession | null
  roomCode: string | null
  setSession: (session: UserSession) => void
  setRoomCode: (code: string) => void
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSessionState] = useState<UserSession | null>(() =>
    loadSession(),
  )
  const [roomCode, setRoomCodeState] = useState<string | null>(() =>
    loadRoomCode(),
  )

  useEffect(() => {
    if (!session?.token) return

    let active = true
    fetchMe(session.token)
      .then((freshSession) => {
        if (!active) return
        setSessionState(freshSession)
      })
      .catch(() => {
        if (!active) return
        clearSession()
        clearRoomCode()
        setSessionState(null)
        setRoomCodeState(null)
      })

    return () => {
      active = false
    }
  }, [session?.token])

  const setSession = useCallback((s: UserSession) => {
    saveSession(s)
    setSessionState(s)
  }, [])

  const setRoomCode = useCallback((code: string) => {
    saveRoomCode(code)
    setRoomCodeState(code)
  }, [])

  const logout = useCallback(() => {
    clearSession()
    clearRoomCode()
    setSessionState(null)
    setRoomCodeState(null)
  }, [])

  return (
    <AuthContext.Provider
      value={{ session, roomCode, setSession, setRoomCode, logout }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
