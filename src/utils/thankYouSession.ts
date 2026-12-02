import crypto from 'node:crypto';

export const THANK_YOU_COOKIE_NAME = 'vnm_thankyou_session';
export const THANK_YOU_TTL_MS = 15 * 60 * 1000; // 15 minutes

export interface ThankYouSessionRecord {
  token: string;
  inquiryId: string;
  serviceName?: string;
  lang: 'hu' | 'en';
  createdAt: number;
  expiresAt: number;
}

export class ThankYouSessionStore {
  private readonly sessions = new Map<string, ThankYouSessionRecord>();
  private readonly ttlMs: number;

  constructor(ttlMs = THANK_YOU_TTL_MS) {
    this.ttlMs = ttlMs;
  }

  createSession(
    input: { inquiryId: string; serviceName?: string; lang: 'hu' | 'en' },
    now = Date.now()
  ): ThankYouSessionRecord {
    this.pruneExpired(now);
    const token = crypto.randomBytes(32).toString('hex');
    const record: ThankYouSessionRecord = {
      token,
      inquiryId: input.inquiryId,
      serviceName: input.serviceName,
      lang: input.lang,
      createdAt: now,
      expiresAt: now + this.ttlMs,
    };
    this.sessions.set(token, record);
    return record;
  }

  verifyToken(token: string | undefined | null, now = Date.now()): ThankYouSessionRecord | null {
    if (!token || typeof token !== 'string') return null;
    const trimmed = token.trim();
    if (!trimmed) return null;
    const record = this.sessions.get(trimmed);
    if (!record) return null;
    if (record.expiresAt <= now) {
      this.sessions.delete(trimmed);
      return null;
    }
    return record;
  }

  pruneExpired(now = Date.now()): void {
    for (const [token, record] of this.sessions.entries()) {
      if (record.expiresAt <= now) {
        this.sessions.delete(token);
      }
    }
  }
}

export function parseCookieValue(cookieHeader: string | undefined, name: string): string | undefined {
  if (!cookieHeader || typeof cookieHeader !== 'string') return undefined;
  const parts = cookieHeader.split(';');
  for (const part of parts) {
    const eqIdx = part.indexOf('=');
    if (eqIdx === -1) continue;
    const key = part.slice(0, eqIdx).trim();
    if (key === name) {
      try {
        return decodeURIComponent(part.slice(eqIdx + 1).trim());
      } catch {
        return part.slice(eqIdx + 1).trim();
      }
    }
  }
  return undefined;
}

export function extractThankYouTokenFromRequest(headers: {
  authorization?: string;
  cookie?: string;
}): string | undefined {
  const authHeader = headers.authorization;
  if (typeof authHeader === 'string' && authHeader.toLowerCase().startsWith('bearer ')) {
    const bearer = authHeader.slice(7).trim();
    if (bearer) return bearer;
  }
  return parseCookieValue(headers.cookie, THANK_YOU_COOKIE_NAME);
}

export function formatThankYouSetCookie(token: string, ttlMs = THANK_YOU_TTL_MS): string {
  const maxAgeSec = Math.max(1, Math.floor(ttlMs / 1000));
  return `${THANK_YOU_COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; Max-Age=${maxAgeSec}; HttpOnly; Secure; SameSite=None; Partitioned`;
}
