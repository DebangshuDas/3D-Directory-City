import express from 'express'
import cors from 'cors'
import { createServer } from 'node:http'
import { Server } from 'socket.io'
import { CORS_ORIGIN, PORT } from './config.js'
import { roomManager } from './RoomManager.js'
import {
  checkRateLimit,
  createSession,
  getSession,
} from './session.js'
import type { CarState } from './types.js'

const app = express()
app.use(cors({ origin: CORS_ORIGIN }))
app.use(express.json())

app.get('/health', (_req, res) => {
  res.json({ ok: true })
})

app.post('/api/session', (req, res) => {
  const ip = req.ip ?? 'unknown'
  if (!checkRateLimit(ip)) {
    res.status(429).json({ error: 'Too many requests. Try again later.' })
    return
  }
  const { fullName } = req.body as { fullName?: string }
  if (!fullName || typeof fullName !== 'string') {
    res.status(400).json({ error: 'fullName is required.' })
    return
  }
  try {
    const session = createSession(fullName)
    res.json(session)
  } catch (e) {
    res.status(400).json({ error: (e as Error).message })
  }
})

app.post('/api/rooms', (req, res) => {
  const { token, action } = req.body as { token?: string; action?: string }
  if (!token || action !== 'create') {
    res.status(400).json({ error: 'token and action "create" are required.' })
    return
  }
  const session = getSession(token)
  if (!session) {
    res.status(401).json({ error: 'Invalid session token.' })
    return
  }
  const roomCode = roomManager.createRoom(
    session.token,
    session.userId,
    session.fullName,
    session.carColor,
  )
  res.json({ roomCode })
})

app.post('/api/rooms/join', (req, res) => {
  const { token, roomCode } = req.body as { token?: string; roomCode?: string }
  if (!token || !roomCode) {
    res.status(400).json({ error: 'token and roomCode are required.' })
    return
  }
  const session = getSession(token)
  if (!session) {
    res.status(401).json({ error: 'Invalid session token.' })
    return
  }
  try {
    const result = roomManager.joinRoom(
      session.token,
      session.userId,
      session.fullName,
      session.carColor,
      roomCode,
    )
    res.json(result)
  } catch (e) {
    res.status(404).json({ error: (e as Error).message })
  }
})

const httpServer = createServer(app)
const io = new Server(httpServer, {
  cors: { origin: CORS_ORIGIN },
})

io.use((socket, next) => {
  const token = socket.handshake.auth?.token as string | undefined
  if (!token || !getSession(token)) {
    next(new Error('Unauthorized'))
    return
  }
  next()
})

io.on('connection', (socket) => {
  const token = socket.handshake.auth.token as string
  const session = getSession(token)!
  const player = roomManager.attachSocket(token, socket.id)

  socket.on('joinRoom', ({ roomCode }: { roomCode: string }) => {
    const normalized = roomCode.toUpperCase().trim()
    try {
      roomManager.joinRoom(
        token,
        session.userId,
        session.fullName,
        session.carColor,
        normalized,
      )
      roomManager.attachSocket(token, socket.id)
      socket.join(normalized)
      const players = roomManager.getRoomPlayers(normalized)
      socket.emit('roomState', { players })
      socket.to(normalized).emit('playerJoined', {
        player: roomManager.getRoomPlayers(normalized).find(
          (p) => p.userId === session.userId,
        ),
      })
    } catch (e) {
      socket.emit('error', { message: (e as Error).message })
    }
  })

  socket.on('carUpdate', (car: CarState) => {
    const updated = roomManager.updateCar(token, car)
    const p = roomManager.getPlayerByToken(token)
    if (updated && p?.roomCode) {
      socket.to(p.roomCode).emit('carUpdate', {
        userId: session.userId,
        ...car,
      })
    }
  })

  socket.on('disconnect', () => {
    const left = roomManager.leaveBySocket(socket.id)
    if (left) {
      io.to(left.roomCode).emit('playerLeft', { userId: left.userId })
    }
  })
})

httpServer.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`)
})
