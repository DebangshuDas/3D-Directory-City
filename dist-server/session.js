import { randomBytes, randomUUID } from 'node:crypto';
import { db, hasDatabase } from './db.js';
const sessions = new Map();
const rateLimits = new Map();
const RATE_LIMIT = 20;
const RATE_WINDOW_MS = 60_000;
export function generateUserId() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let suffix = '';
    const bytes = randomBytes(6);
    for (let i = 0; i < 6; i++) {
        suffix += chars[bytes[i] % chars.length];
    }
    return `U-${suffix}`;
}
export function generateRoomCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    const bytes = randomBytes(6);
    for (let i = 0; i < 6; i++) {
        code += chars[bytes[i] % chars.length];
    }
    return code;
}
export function carColorFromUserId(userId) {
    let hash = 0;
    for (let i = 0; i < userId.length; i++) {
        hash = userId.charCodeAt(i) + ((hash << 5) - hash);
    }
    const hue = Math.abs(hash) % 360;
    return hslToHex(hue, 65, 45);
}
function hslToHex(h, s, l) {
    s /= 100;
    l /= 100;
    const a = s * Math.min(l, 1 - l);
    const f = (n) => {
        const k = (n + h / 30) % 12;
        const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
        return Math.round(255 * color)
            .toString(16)
            .padStart(2, '0');
    };
    return `#${f(0)}${f(8)}${f(4)}`;
}
export function checkRateLimit(ip) {
    const now = Date.now();
    const entry = rateLimits.get(ip);
    if (!entry || now > entry.resetAt) {
        rateLimits.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
        return true;
    }
    if (entry.count >= RATE_LIMIT)
        return false;
    entry.count++;
    return true;
}
function normalizeSession(row) {
    return {
        userId: row.id,
        fullName: row.full_name,
        token: row.token,
        carColor: row.car_color,
        role: row.role,
        assignedBuildingId: row.assigned_building_id ?? null,
    };
}
export async function createSession(fullName) {
    const trimmed = fullName.trim();
    if (!trimmed || trimmed.length > 64) {
        throw new Error('Full name must be 1–64 characters.');
    }
    const userId = generateUserId();
    const session = {
        userId,
        fullName: trimmed,
        token: randomUUID(),
        carColor: carColorFromUserId(userId),
        role: 'public',
        assignedBuildingId: null,
    };
    if (hasDatabase && db) {
        const countResult = await db
            .from('users')
            .select('id', { count: 'exact', head: true });
        if (!countResult.error && countResult.count === 0) {
            session.role = 'superadmin';
        }
        const { data, error } = await db
            .from('users')
            .insert({
            id: session.userId,
            full_name: session.fullName,
            token: session.token,
            role: session.role,
            car_color: session.carColor,
        })
            .select('id, full_name, token, car_color, role, assigned_building_id')
            .single();
        if (error) {
            console.warn('Supabase session insertion failed:', error.message);
        }
        else if (data) {
            return normalizeSession(data);
        }
    }
    sessions.set(session.token, session);
    return session;
}
export async function getSession(token) {
    if (hasDatabase && db) {
        const { data, error } = await db
            .from('users')
            .select('id, full_name, token, car_color, role, assigned_building_id')
            .eq('token', token)
            .single();
        if (!error && data) {
            return normalizeSession(data);
        }
    }
    return sessions.get(token);
}
export function validateRoomCode(code) {
    return /^[A-Z0-9]{6}$/.test(code);
}
