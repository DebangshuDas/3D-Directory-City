import { generateRoomCode, validateRoomCode } from './session.js';
const DEFAULT_CAR = { x: 0, y: 0.35, z: 15, yaw: 0, speed: 0 };
export class RoomManager {
    rooms = new Map();
    tokenToPlayer = new Map();
    createRoom(token, userId, fullName, carColor, role) {
        const existing = this.tokenToPlayer.get(token);
        if (existing?.roomCode) {
            return existing.roomCode;
        }
        let code = generateRoomCode();
        while (this.rooms.has(code)) {
            code = generateRoomCode();
        }
        const room = { code, players: new Map() };
        const player = this.makePlayer(token, userId, fullName, carColor, role, code);
        room.players.set(userId, player);
        this.rooms.set(code, room);
        this.tokenToPlayer.set(token, player);
        return code;
    }
    joinRoom(token, userId, fullName, carColor, role, roomCode) {
        const normalized = roomCode.toUpperCase().trim();
        if (!validateRoomCode(normalized)) {
            throw new Error('Invalid room code format.');
        }
        const room = this.rooms.get(normalized);
        if (!room) {
            throw new Error('Room not found. Check the code and try again.');
        }
        const existing = this.tokenToPlayer.get(token);
        if (existing?.roomCode && existing.roomCode !== normalized) {
            this.leaveRoom(token);
        }
        let player = room.players.get(userId);
        if (!player) {
            player = this.makePlayer(token, userId, fullName, carColor, role, normalized);
            room.players.set(userId, player);
            this.tokenToPlayer.set(token, player);
        }
        else {
            player.token = token;
            player.fullName = fullName;
            player.carColor = carColor;
            player.role = role;
            this.tokenToPlayer.set(token, player);
        }
        return { roomCode: normalized, playerCount: room.players.size };
    }
    attachSocket(token, socketId) {
        const player = this.tokenToPlayer.get(token);
        if (!player)
            return null;
        player.socketId = socketId;
        return player;
    }
    getPlayerByToken(token) {
        return this.tokenToPlayer.get(token);
    }
    getPlayerBySocket(socketId) {
        for (const player of this.tokenToPlayer.values()) {
            if (player.socketId === socketId)
                return player;
        }
        return undefined;
    }
    getRoomPlayers(roomCode) {
        const room = this.rooms.get(roomCode);
        if (!room)
            return [];
        return Array.from(room.players.values()).map(toPublicPlayer);
    }
    getOtherPlayers(roomCode, userId) {
        return this.getRoomPlayers(roomCode).filter((p) => p.userId !== userId);
    }
    updateCar(token, car) {
        const player = this.tokenToPlayer.get(token);
        if (!player || !player.roomCode)
            return null;
        player.car = { ...car };
        return toPublicPlayer(player);
    }
    leaveBySocket(socketId) {
        const player = this.getPlayerBySocket(socketId);
        if (!player)
            return null;
        const roomCode = player.roomCode;
        const userId = player.userId;
        if (roomCode) {
            const room = this.rooms.get(roomCode);
            room?.players.delete(userId);
            if (room && room.players.size === 0) {
                this.rooms.delete(roomCode);
            }
        }
        player.socketId = null;
        player.roomCode = null;
        this.tokenToPlayer.delete(player.token);
        return roomCode ? { roomCode, userId } : null;
    }
    leaveRoom(token) {
        const player = this.tokenToPlayer.get(token);
        if (!player)
            return;
        if (player.roomCode) {
            const room = this.rooms.get(player.roomCode);
            room?.players.delete(player.userId);
            if (room && room.players.size === 0) {
                this.rooms.delete(player.roomCode);
            }
        }
        this.tokenToPlayer.delete(token);
    }
    makePlayer(token, userId, fullName, carColor, role, roomCode) {
        return {
            userId,
            fullName,
            carColor,
            token,
            socketId: null,
            car: { ...DEFAULT_CAR },
            roomCode,
            role,
        };
    }
}
function toPublicPlayer(player) {
    return {
        userId: player.userId,
        fullName: player.fullName,
        carColor: player.carColor,
        car: { ...player.car },
        role: player.role,
    };
}
export const roomManager = new RoomManager();
