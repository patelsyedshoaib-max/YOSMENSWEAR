import crypto from 'node:crypto';

const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length >= 16
    ? process.env.SESSION_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

export interface TokenPayload {
  sub: string;
  role: 'customer' | 'admin' | 'admin-gate';
  username?: string;
  mobileNumber?: string;
  exp: number;
}

function base64UrlEncode(input: Buffer | string): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

function base64UrlDecode(input: string): string {
  const padded = input.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  return Buffer.from(padded + '='.repeat(padLen), 'base64').toString('utf8');
}

export function timingSafeStringEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) {
    // Perform dummy comparison to avoid leaking length via timing
    crypto.timingSafeEqual(bufA, bufA);
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;
  const derivedHex = crypto.scryptSync(password, salt, 64).toString('hex');
  return timingSafeStringEqual(derivedHex, expectedHex);
}

export function signToken(
  payload: Omit<TokenPayload, 'exp'>,
  ttlSeconds: number
): string {
  const fullPayload: TokenPayload = {
    ...payload,
    exp: Math.floor(Date.now() / 1000) + ttlSeconds,
  };
  const header = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'YOS' }));
  const body = base64UrlEncode(JSON.stringify(fullPayload));
  const signature = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(`${header}.${body}`)
    .digest();
  return `${header}.${body}.${base64UrlEncode(signature)}`;
}

export function verifyToken(token: string): TokenPayload | null {
  if (typeof token !== 'string' || token.length > 2048) return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [header, body, sig] = parts;
  const expectedSig = base64UrlEncode(
    crypto.createHmac('sha256', SESSION_SECRET).update(`${header}.${body}`).digest()
  );
  if (!timingSafeStringEqual(sig, expectedSig)) return null;

  try {
    const parsed = JSON.parse(base64UrlDecode(body)) as TokenPayload;
    if (!parsed || typeof parsed.exp !== 'number' || !parsed.sub || !parsed.role) {
      return null;
    }
    if (parsed.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function verifyGatePin(inputPin: unknown): boolean {
  if (typeof inputPin !== 'string') return false;
  const configured = process.env.ADMIN_GATE_PIN?.trim();
  const expectedPin = configured && configured.length > 0 ? configured : '0000';
  return timingSafeStringEqual(inputPin.trim(), expectedPin);
}

export function verifyStampPin(inputPin: unknown): boolean {
  if (typeof inputPin !== 'string') return false;
  const configured = process.env.ADMIN_STAMP_PIN?.trim();
  const expectedPin = configured && configured.length > 0 ? configured : '0000';
  return timingSafeStringEqual(inputPin.trim(), expectedPin);
}

export function getEnvAdminCredentials(): { username: string; password: string } | null {
  const password = process.env.ADMIN_PASSWORD?.trim();
  if (!password) return null;
  const username = (process.env.ADMIN_USERNAME?.trim() || 'admin').toLowerCase();
  return { username, password };
}

export function generateId(prefix: string): string {
  return `${prefix}_${crypto.randomBytes(9).toString('hex')}`;
}

export function normalizeMobile(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const cleaned = raw.replace(/[\s\-().]/g, '').trim();
  const hasPlus = cleaned.startsWith('+');
  const digitsOnly = cleaned.replace(/\D/g, '');
  if (digitsOnly.length < 8 || digitsOnly.length > 15) {
    return null;
  }
  return hasPlus ? `+${digitsOnly}` : digitsOnly;
}

export function maskMobile(mobile: string): string {
  if (mobile.length <= 4) return '••••';
  return `${mobile.slice(0, Math.min(3, mobile.length - 4))}${'•'.repeat(
    Math.max(2, mobile.length - 7)
  )}${mobile.slice(-4)}`;
}

export function sanitizeText(raw: unknown, maxLen: number): string {
  if (typeof raw !== 'string') return '';
  return raw.replace(/[\u0000-\u001F\u007F]/g, '').trim().slice(0, maxLen);
}

export function escapeRegex(input: string): string {
  return input.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function generateOtpCode(): string {
  return String(crypto.randomInt(100000, 999999));
}

export function hashOtpCode(mobileNumber: string, code: string): string {
  return crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(`${mobileNumber}:${code.trim()}`)
    .digest('hex');
}

export function verifyOtpHash(
  mobileNumber: string,
  code: string,
  expectedHash: string
): boolean {
  const candidate = hashOtpCode(mobileNumber, code);
  return timingSafeStringEqual(candidate, expectedHash);
}
