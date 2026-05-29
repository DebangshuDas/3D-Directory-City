import { randomBytes, randomUUID } from 'node:crypto'
import type { UserSession } from './types.js'

const sessions = new Map<string, UserSession>()
const rateLimits = new Map<string, { count: number; resetAt: number }>()

const RATE_LIMIT = 20
const RATE_WINDOW_MS = 60_000

export function generateUserId(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let suffix = ''
  const bytes = randomBytes(6)
  for (let i = 0; i < 6; i++) {
    suffix += chars[bytes[i]! % chars.length]
  }
  return `U-${suffix}`
}

export function generateRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  let code = ''
  const bytes = randomBytes(6)
  for (let i = 0; i < 6; i++) {
    code += chars[bytes[i]! % chars.length]
  }
  return code
}

export function carColorFromUserId(userId: string): string {
  let hash = 0
  for (let i = 0; i < userId.length; i++) {
    hash = userId.charCodeAt(i) + ((hash << 5) - hash)
  }
  const hue = Math.abs(hash) % 360
  return hslToHex(hue, 65, 45)
}

function hslToHex(h: number, s: number, l: number): string {
  s /= 100
  l /= 100
  const a = s * Math.min(l, 1 - l)
  const f = (n: number) => {
    const k = (n + h / 30) % 12
    const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1)
    return Math.round(255 * color)
      .toString(16)
      .padStart(2, '0')
  }
  return `#${f(0)}${f(8)}${f(4)}`
}

export function checkRateLimit(ip: string): boolean {
  const now = Date.now()
  const entry = rateLimits.get(ip)
  if (!entry || now > entry.resetAt) {
    rateLimits.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS })
    return true
  }
  if (entry.count >= RATE_LIMIT) return false
  entry.count++
  return true
}

export function createSession(fullName: string): UserSession {
  const trimmed = fullName.trim()
  if (!trimmed || trimmed.length > 64) {
    throw new Error('Full name must be 1–64 characters.')
  }
  const userId = generateUserId()
  const session: UserSession = {
    userId,
    fullName: trimmed,
    token: randomUUID(),
    carColor: carColorFromUserId(userId),
  }
  sessions.set(session.token, session)
  return session
}

export function getSession(token: string): UserSession | undefined {
  return sessions.get(token)
}

export function validateRoomCode(code: string): boolean {
  return /^[A-Z0-9]{6}$/.test(code)
}
