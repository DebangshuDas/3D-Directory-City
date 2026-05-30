import { randomBytes, randomUUID, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { db, hasDatabase } from './db.js';
const scrypt = promisify(scryptCallback);
const sessions = new Map();
const credentials = new Map();
const rateLimits = new Map();
let authColumnsAvailable = null;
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
function normalizeUsername(username) {
    return username.trim().toLowerCase();
}
async function hashPassword(password) {
    const salt = randomBytes(16).toString('hex');
    const derived = (await scrypt(password, salt, 64));
    return `${salt}:${derived.toString('hex')}`;
}
async function verifyPassword(stored, password) {
    const [salt, hash] = stored.split(':');
    if (!salt || !hash)
        return false;
    const derived = (await scrypt(password, salt, 64));
    try {
        return timingSafeEqual(Buffer.from(hash, 'hex'), derived);
    }
    catch {
        return false;
    }
}
async function hasAuthColumns() {
    if (authColumnsAvailable !== null)
        return authColumnsAvailable;
    if (!hasDatabase || !db) {
        authColumnsAvailable = false;
        return false;
    }
    const { error } = await db
        .from('users')
        .select('username')
        .limit(1)
        .maybeSingle();
    authColumnsAvailable = !error;
    return authColumnsAvailable;
}
function normalizeSession(row) {
    return {
        userId: row.id,
        username: row.username ?? row.full_name,
        fullName: row.full_name,
        token: row.token,
        carColor: row.car_color,
        role: row.role,
        assignedBuildingId: row.assigned_building_id ?? null,
    };
}
async function createLegacySession(fullName) {
    const trimmedFullName = fullName.trim();
    const userId = generateUserId();
    const session = {
        userId,
        username: trimmedFullName,
        fullName: trimmedFullName,
        token: randomUUID(),
        carColor: carColorFromUserId(userId),
        role: 'public',
        assignedBuildingId: null,
    };
    if (hasDatabase && db) {
        const { data: existingUser, error: existingError } = await db
            .from('users')
            .select('id, full_name, token, car_color, role, assigned_building_id')
            .eq('full_name', trimmedFullName)
            .maybeSingle();
        if (existingError)
            throw existingError;
        if (existingUser) {
            return normalizeSession(existingUser);
        }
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
        if (error)
            throw error;
        return normalizeSession(data);
    }
    sessions.set(session.token, session);
    return session;
}
export async function registerUser(username, fullName, password) {
    const normalizedUsername = normalizeUsername(username);
    if (!normalizedUsername || normalizedUsername.length < 3 || normalizedUsername.length > 32) {
        throw new Error('Username must be 3–32 characters and contain only letters and numbers.');
    }
    if (!/^[a-z0-9]+$/.test(normalizedUsername)) {
        throw new Error('Username must contain only lowercase letters and numbers.');
    }
    const trimmedFullName = fullName.trim();
    if (!trimmedFullName || trimmedFullName.length > 64) {
        throw new Error('Full name must be 1–64 characters.');
    }
    if (!password || password.length < 8 || password.length > 128) {
        throw new Error('Password must be 8–128 characters.');
    }
    if (hasDatabase && db && !(await hasAuthColumns())) {
        return createLegacySession(trimmedFullName);
    }
    const userId = generateUserId();
    const session = {
        userId,
        username: normalizedUsername,
        fullName: trimmedFullName,
        token: randomUUID(),
        carColor: carColorFromUserId(userId),
        role: 'public',
        assignedBuildingId: null,
    };
    const passwordHash = await hashPassword(password);
    if (hasDatabase && db) {
        const { data: existingUser, error: existingUserError } = await db
            .from('users')
            .select('id')
            .eq('username', normalizedUsername)
            .maybeSingle();
        if (existingUserError)
            throw existingUserError;
        if (existingUser) {
            throw new Error(`The username "${normalizedUsername}" is already taken.`);
        }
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
            username: session.username,
            full_name: session.fullName,
            password_hash: passwordHash,
            token: session.token,
            role: session.role,
            car_color: session.carColor,
        })
            .select('id, username, full_name, token, car_color, role, assigned_building_id')
            .single();
        if (error)
            throw error;
        return normalizeSession(data);
    }
    if (credentials.has(normalizedUsername)) {
        throw new Error(`The username "${normalizedUsername}" is already taken.`);
    }
    credentials.set(normalizedUsername, { session, passwordHash });
    sessions.set(session.token, session);
    return session;
}
export async function loginUser(username, password) {
    const normalizedUsername = normalizeUsername(username);
    if (!normalizedUsername || normalizedUsername.length < 3 || normalizedUsername.length > 32) {
        throw new Error('Invalid username or password.');
    }
    if (!password) {
        throw new Error('Invalid username or password.');
    }
    if (hasDatabase && db) {
        if (await hasAuthColumns()) {
            const { data, error } = await db
                .from('users')
                .select('id, username, full_name, password_hash, token, car_color, role, assigned_building_id')
                .eq('username', normalizedUsername)
                .maybeSingle();
            if (error)
                throw error;
            if (!data || !data.password_hash) {
                throw new Error('Invalid username or password.');
            }
            if (!(await verifyPassword(data.password_hash, password))) {
                throw new Error('Invalid username or password.');
            }
            let session = normalizeSession(data);
            if (!session.token) {
                const token = randomUUID();
                const { data: updatedData, error: updateError } = await db
                    .from('users')
                    .update({ token })
                    .eq('id', data.id)
                    .select('id, username, full_name, token, car_color, role, assigned_building_id')
                    .single();
                if (updateError)
                    throw updateError;
                if (!updatedData)
                    throw new Error('Failed to refresh session token.');
                session = normalizeSession(updatedData);
            }
            return session;
        }
        const { data, error } = await db
            .from('users')
            .select('id, full_name, token, car_color, role, assigned_building_id')
            .eq('full_name', username.trim())
            .maybeSingle();
        if (error)
            throw error;
        if (!data) {
            throw new Error('Invalid username or password.');
        }
        return normalizeSession(data);
    }
    const entry = credentials.get(normalizedUsername);
    if (!entry || !(await verifyPassword(entry.passwordHash, password))) {
        throw new Error('Invalid username or password.');
    }
    return entry.session;
}
export async function getSession(token) {
    if (hasDatabase && db) {
        const { data, error } = await db
            .from('users')
            .select('id, username, full_name, token, car_color, role, assigned_building_id')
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
