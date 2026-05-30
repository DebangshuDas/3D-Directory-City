import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { createServer } from 'node:http';
import { Server } from 'socket.io';
import { CORS_ORIGIN, PORT } from './config.js';
import { roomManager } from './RoomManager.js';
import { checkRateLimit, loginUser, registerUser, getSession, } from './session.js';
import { assignAdminToBuilding, canManageBuilding, createBuildingRecord, createFloorRecord, createAdminRequest, deleteFloorRecord, getFloorById, getTokenFromRequest, listAdminRequests, listBuildingsWithAdmins, resolveAdminRequest, } from './admin.js';
const app = express();
app.use(cors({ origin: CORS_ORIGIN }));
app.use(express.json());
app.get('/health', (_req, res) => {
    res.json({ ok: true });
});
app.post('/api/register', async (req, res) => {
    const ip = req.ip ?? 'unknown';
    if (!checkRateLimit(ip)) {
        res.status(429).json({ error: 'Too many requests. Try again later.' });
        return;
    }
    const { username, password, fullName } = req.body;
    if (!username ||
        typeof username !== 'string' ||
        !password ||
        typeof password !== 'string' ||
        !fullName ||
        typeof fullName !== 'string') {
        res.status(400).json({ error: 'username, password, and fullName are required.' });
        return;
    }
    try {
        const session = await registerUser(username, fullName, password);
        res.json(session);
    }
    catch (e) {
        res.status(400).json({ error: e.message });
    }
});
app.post('/api/session', async (req, res) => {
    const ip = req.ip ?? 'unknown';
    if (!checkRateLimit(ip)) {
        res.status(429).json({ error: 'Too many requests. Try again later.' });
        return;
    }
    const { username, password } = req.body;
    if (!username ||
        typeof username !== 'string' ||
        !password ||
        typeof password !== 'string') {
        res.status(400).json({ error: 'username and password are required.' });
        return;
    }
    try {
        const session = await loginUser(username, password);
        res.json(session);
    }
    catch (e) {
        res.status(401).json({ error: e.message });
    }
});
app.post('/api/rooms', async (req, res) => {
    const { token, action } = req.body;
    if (!token || action !== 'create') {
        res.status(400).json({ error: 'token and action "create" are required.' });
        return;
    }
    const session = await getSession(token);
    if (!session) {
        res.status(401).json({ error: 'Invalid session token.' });
        return;
    }
    const roomCode = roomManager.createRoom(session.token, session.userId, session.fullName, session.carColor, session.role);
    res.json({ roomCode });
});
app.post('/api/rooms/join', async (req, res) => {
    const { token, roomCode } = req.body;
    if (!token || !roomCode) {
        res.status(400).json({ error: 'token and roomCode are required.' });
        return;
    }
    const session = await getSession(token);
    if (!session) {
        res.status(401).json({ error: 'Invalid session token.' });
        return;
    }
    try {
        const result = roomManager.joinRoom(session.token, session.userId, session.fullName, session.carColor, session.role, roomCode);
        res.json(result);
    }
    catch (e) {
        res.status(404).json({ error: e.message });
    }
});
app.get('/api/me', async (req, res) => {
    const token = getTokenFromRequest(req);
    if (!token) {
        res.status(400).json({ error: 'Session token is required.' });
        return;
    }
    const session = await getSession(token);
    if (!session) {
        res.status(401).json({ error: 'Invalid session token.' });
        return;
    }
    res.json(session);
});
app.get('/api/buildings', async (req, res) => {
    const token = getTokenFromRequest(req);
    if (!token) {
        res.status(400).json({ error: 'Session token is required.' });
        return;
    }
    const session = await getSession(token);
    if (!session) {
        res.status(401).json({ error: 'Invalid session token.' });
        return;
    }
    try {
        const buildings = await listBuildingsWithAdmins();
        res.json(buildings);
    }
    catch (e) {
        res.status(500).json({ error: e.message });
    }
});
app.post('/api/buildings', async (req, res) => {
    const token = getTokenFromRequest(req);
    if (!token) {
        res.status(400).json({ error: 'Session token is required.' });
        return;
    }
    const session = await getSession(token);
    if (!session) {
        res.status(401).json({ error: 'Invalid session token.' });
        return;
    }
    if (session.role !== 'superadmin') {
        res.status(403).json({ error: 'Only superadmin can create buildings.' });
        return;
    }
    const { name } = req.body;
    if (!name || typeof name !== 'string') {
        res.status(400).json({ error: 'Building name is required.' });
        return;
    }
    try {
        const building = await createBuildingRecord(name);
        res.json(building);
    }
    catch (e) {
        res.status(500).json({ error: e.message });
    }
});
app.post('/api/buildings/:id/assign', async (req, res) => {
    const token = getTokenFromRequest(req);
    if (!token) {
        res.status(400).json({ error: 'Session token is required.' });
        return;
    }
    const session = await getSession(token);
    if (!session) {
        res.status(401).json({ error: 'Invalid session token.' });
        return;
    }
    if (session.role !== 'superadmin') {
        res.status(403).json({ error: 'Only superadmin can assign building admins.' });
        return;
    }
    const { userId } = req.body;
    const buildingId = req.params.id;
    if (!userId) {
        res.status(400).json({ error: 'userId is required.' });
        return;
    }
    try {
        await assignAdminToBuilding(userId, buildingId);
        res.json({ ok: true });
    }
    catch (e) {
        res.status(500).json({ error: e.message });
    }
});
app.post('/api/buildings/:id/floors', async (req, res) => {
    const token = getTokenFromRequest(req);
    if (!token) {
        res.status(400).json({ error: 'Session token is required.' });
        return;
    }
    const session = await getSession(token);
    if (!session) {
        res.status(401).json({ error: 'Invalid session token.' });
        return;
    }
    const buildingId = req.params.id;
    if (!canManageBuilding(session, buildingId)) {
        res.status(403).json({ error: 'Not authorized to manage this building.' });
        return;
    }
    const { name } = req.body;
    if (!name || typeof name !== 'string') {
        res.status(400).json({ error: 'Floor name is required.' });
        return;
    }
    try {
        const floor = await createFloorRecord(buildingId, name);
        res.json(floor);
    }
    catch (e) {
        res.status(500).json({ error: e.message });
    }
});
app.delete('/api/floors/:id', async (req, res) => {
    const token = getTokenFromRequest(req);
    if (!token) {
        res.status(400).json({ error: 'Session token is required.' });
        return;
    }
    const session = await getSession(token);
    if (!session) {
        res.status(401).json({ error: 'Invalid session token.' });
        return;
    }
    const floorId = req.params.id;
    try {
        const floor = await getFloorById(floorId);
        if (!floor) {
            res.status(404).json({ error: 'Floor not found.' });
            return;
        }
        if (!canManageBuilding(session, floor.building_id)) {
            res.status(403).json({ error: 'Not authorized to delete this floor.' });
            return;
        }
        await deleteFloorRecord(floorId);
        res.json({ ok: true });
    }
    catch (e) {
        res.status(500).json({ error: e.message });
    }
});
app.get('/api/admin-requests', async (req, res) => {
    const token = getTokenFromRequest(req);
    if (!token) {
        res.status(400).json({ error: 'Session token is required.' });
        return;
    }
    const session = await getSession(token);
    if (!session) {
        res.status(401).json({ error: 'Invalid session token.' });
        return;
    }
    try {
        const requests = await listAdminRequests(session);
        res.json(requests);
    }
    catch (e) {
        res.status(500).json({ error: e.message });
    }
});
app.post('/api/admin-requests', async (req, res) => {
    const token = getTokenFromRequest(req);
    if (!token) {
        res.status(400).json({ error: 'Session token is required.' });
        return;
    }
    const session = await getSession(token);
    if (!session) {
        res.status(401).json({ error: 'Invalid session token.' });
        return;
    }
    const { type, buildingId, floorId, details } = req.body;
    if (!type || typeof type !== 'string') {
        res.status(400).json({ error: 'Request type is required.' });
        return;
    }
    try {
        const request = await createAdminRequest(session, {
            type: type,
            buildingId,
            floorId,
            details,
        });
        res.json(request);
    }
    catch (e) {
        res.status(500).json({ error: e.message });
    }
});
app.patch('/api/admin-requests/:id', async (req, res) => {
    const token = getTokenFromRequest(req);
    if (!token) {
        res.status(400).json({ error: 'Session token is required.' });
        return;
    }
    const session = await getSession(token);
    if (!session) {
        res.status(401).json({ error: 'Invalid session token.' });
        return;
    }
    if (session.role !== 'superadmin') {
        res.status(403).json({ error: 'Only superadmin can resolve requests.' });
        return;
    }
    const requestId = req.params.id;
    const { status, responseMessage } = req.body;
    if (status !== 'approved' && status !== 'rejected') {
        res.status(400).json({ error: 'status must be approved or rejected.' });
        return;
    }
    try {
        const request = await resolveAdminRequest(requestId, status, session.userId, responseMessage ?? '');
        res.json(request);
    }
    catch (e) {
        res.status(500).json({ error: e.message });
    }
});
const httpServer = createServer(app);
const io = new Server(httpServer, {
    cors: { origin: CORS_ORIGIN },
});
io.use(async (socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token || !(await getSession(token))) {
        next(new Error('Unauthorized'));
        return;
    }
    next();
});
io.on('connection', async (socket) => {
    const token = socket.handshake.auth.token;
    const session = (await getSession(token));
    const player = roomManager.attachSocket(token, socket.id);
    socket.on('joinRoom', ({ roomCode }) => {
        const normalized = roomCode.toUpperCase().trim();
        try {
            roomManager.joinRoom(token, session.userId, session.fullName, session.carColor, session.role, normalized);
            roomManager.attachSocket(token, socket.id);
            socket.join(normalized);
            const players = roomManager.getRoomPlayers(normalized);
            socket.emit('roomState', { players });
            socket.to(normalized).emit('playerJoined', {
                player: roomManager.getRoomPlayers(normalized).find((p) => p.userId === session.userId),
            });
        }
        catch (e) {
            socket.emit('error', { message: e.message });
        }
    });
    socket.on('carUpdate', (car) => {
        const updated = roomManager.updateCar(token, car);
        const p = roomManager.getPlayerByToken(token);
        if (updated && p?.roomCode) {
            socket.to(p.roomCode).emit('carUpdate', {
                userId: session.userId,
                ...car,
            });
        }
    });
    socket.on('disconnect', () => {
        const left = roomManager.leaveBySocket(socket.id);
        if (left) {
            io.to(left.roomCode).emit('playerLeft', { userId: left.userId });
        }
    });
});
httpServer.listen(PORT, () => {
    console.log(`Server listening on http://localhost:${PORT}`);
});
