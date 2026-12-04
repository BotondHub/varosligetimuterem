// Core Cloudflare Worker request router handling /api/health, /api/inquiry,
// /koszonom noindex headers, and static asset fallback via env.ASSETS.fetch(request).

import type { WorkerEnv } from './types';
import {
  validateAndNormalizeInquiryPayload,
  type NormalizedInquiry,
} from './inquiryValidation';
import {
  resolveEdgeSmtpConfig,
  sendEdgeSmtpEmail,
  verifyEdgeSmtp,
  type EdgeSocketConnector,
} from './smtpClient';

const MAX_BODY_BYTES = 16 * 1024;
const WORKER_SERVICE_NAME = 'varosligeti-inquiry-worker';

function jsonResponse(
  payload: Record<string, unknown>,
  status: number,
  extraHeaders?: Record<string, string>
): Response {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex, nofollow',
      ...(extraHeaders ?? {}),
    },
  });
}

function isAllowedSameOriginPost(request: Request): boolean {
  const xrw = request.headers.get('x-requested-with');
  if (xrw && xrw.toLowerCase() === 'fetch') {
    return true;
  }
  const origin = request.headers.get('origin');
  const host = (
    request.headers.get('x-forwarded-host') ||
    request.headers.get('host') ||
    ''
  )
    .split(',')[0]
    .trim();
  if (origin && host) {
    try {
      return new URL(origin).host === host;
    } catch {
      return false;
    }
  }
  return !origin;
}

function generateInquiryId(): string {
  const bytes = new Uint8Array(4);
  crypto.getRandomValues(bytes);
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `inq_${Date.now()}_${hex}`;
}

async function handleHealth(
  request: Request,
  env: WorkerEnv,
  connector: EdgeSocketConnector
): Promise<Response> {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return jsonResponse(
      { ok: false, error: 'Method Not Allowed' },
      405,
      { Allow: 'GET, HEAD' }
    );
  }

  const url = new URL(request.url);
  const runVerify = url.searchParams.get('verify') === '1';
  const config = resolveEdgeSmtpConfig(env);

  const payload: Record<string, unknown> = {
    ok: true,
    service: WORKER_SERVICE_NAME,
    runtime: 'cloudflare-workers',
    mailConfigured: config.configured,
    smtpHost: config.smtp?.host ?? null,
    smtpPort: config.smtp?.port ?? null,
    smtpSecure: config.smtp?.secure ?? null,
    fromName: config.fromName,
    ...(config.missingFields.length > 0 ? { missingFields: config.missingFields } : {}),
  };

  if (runVerify && request.method === 'GET') {
    const verification = await verifyEdgeSmtp(env, { connector });
    if (!verification.ok) {
      console.error('[worker-smtp-verify-error]', {
        configured: verification.configured,
        host: verification.host,
        port: verification.port,
        secure: verification.secure,
        code: verification.code,
        responseCode: verification.responseCode,
        command: verification.command,
        missingFields: verification.missingFields,
        diagnostic: verification.diagnostic,
      });
    }
    payload.smtpVerified = verification.ok;
    if (!verification.ok && verification.code) {
      payload.smtpErrorCode = verification.code;
      if (verification.responseCode) {
        payload.smtpResponseCode = verification.responseCode;
      }
      if (verification.command) {
        payload.smtpCommand = verification.command;
      }
    }
  }

  return jsonResponse(payload, 200);
}

async function handleInquiry(
  request: Request,
  env: WorkerEnv,
  connector: EdgeSocketConnector
): Promise<Response> {
  if (request.method !== 'POST') {
    return jsonResponse(
      { ok: false, emailDelivered: false, error: 'Method Not Allowed' },
      405,
      { Allow: 'POST' }
    );
  }

  if (!isAllowedSameOriginPost(request)) {
    return jsonResponse(
      {
        ok: false,
        emailDelivered: false,
        code: 'FORBIDDEN_ORIGIN',
        error: 'A kérés forrása nem engedélyezett.',
      },
      403
    );
  }

  let rawBody: unknown;
  try {
    const text = await request.text();
    if (text.length > MAX_BODY_BYTES) {
      return jsonResponse(
        {
          ok: false,
          emailDelivered: false,
          code: 'PAYLOAD_TOO_LARGE',
          error: 'A beküldött üzenet túl nagy.',
        },
        413
      );
    }
    rawBody = text ? JSON.parse(text) : {};
  } catch {
    return jsonResponse(
      {
        ok: false,
        emailDelivered: false,
        code: 'INVALID_JSON',
        error: 'Érvénytelen kérésformátum.',
      },
      400
    );
  }

  const validation = validateAndNormalizeInquiryPayload(rawBody);
  if (!validation.ok) {
    return jsonResponse(
      {
        ok: false,
        emailDelivered: false,
        code: validation.code,
        error: validation.error,
        ...(validation.fieldErrors ? { fieldErrors: validation.fieldErrors } : {}),
      },
      validation.status
    );
  }

  const record: NormalizedInquiry = {
    id: generateInquiryId(),
    ...validation.data,
    createdAt: new Date().toISOString(),
  };

  const mailResult = await sendEdgeSmtpEmail(record, env, { connector });
  if (!mailResult.ok) {
    console.error('[worker-inquiry-mail-error]', {
      inquiryId: record.id,
      source: record.source,
      provider: mailResult.provider,
      code: mailResult.code,
      ...(mailResult.smtpCode ? { smtpCode: mailResult.smtpCode } : {}),
      ...(mailResult.smtpResponseCode
        ? { smtpResponseCode: mailResult.smtpResponseCode }
        : {}),
      ...(mailResult.smtpCommand ? { smtpCommand: mailResult.smtpCommand } : {}),
      diagnostic: mailResult.diagnostic,
      ...(mailResult.missingFields?.length
        ? { missingFields: mailResult.missingFields }
        : {}),
    });

    const status = mailResult.code === 'MAIL_NOT_CONFIGURED' ? 503 : 502;
    const userError =
      record.lang === 'en'
        ? 'Our email delivery service is temporarily unavailable, so your message was not sent. Please try again shortly or email varosligetimuterem@gmail.com directly.'
        : 'Az üzenet elküldése technikai hiba miatt nem sikerült, a levél nem ment el. Kérjük, próbáld újra később, vagy írj közvetlenül a varosligetimuterem@gmail.com címre.';

    return jsonResponse(
      {
        ok: false,
        emailDelivered: false,
        code: mailResult.code,
        error: userError,
      },
      status
    );
  }

  return jsonResponse(
    {
      ok: true,
      emailDelivered: true,
      inquiryId: record.id,
    },
    200
  );
}

export async function handleWorkerRequest(
  request: Request,
  env: WorkerEnv,
  options: { connector: EdgeSocketConnector }
): Promise<Response> {
  const url = new URL(request.url);
  const path = url.pathname.toLowerCase();

  if (path === '/api/health' || path === '/api/health/') {
    return handleHealth(request, env, options.connector);
  }

  if (path === '/api/inquiry' || path === '/api/inquiry/') {
    return handleInquiry(request, env, options.connector);
  }

  // Never let unknown /api/* routes fall through to static index.html
  if (path === '/api' || path.startsWith('/api/')) {
    return jsonResponse({ ok: false, error: 'Not Found' }, 404);
  }

  // Permanent 301 redirect from legacy Szolgáltatások URLs to /foglalkozasok/
  if (
    (request.method === 'GET' || request.method === 'HEAD') &&
    (path === '/szolgaltatasok' ||
      path === '/szolgaltatasok/' ||
      path === '/bemutatkozas/szolgaltatasok' ||
      path === '/bemutatkozas/szolgaltatasok/')
  ) {
    const target = new URL('/foglalkozasok/', url.origin);
    target.search = url.search;
    return new Response(null, {
      status: 301,
      headers: {
        Location: target.toString(),
        'Cache-Control': 'public, max-age=3600',
      },
    });
  }

  // Serve static SPA assets via Cloudflare ASSETS binding
  const assetResponse = await env.ASSETS.fetch(request);

  if (
    (request.method === 'GET' || request.method === 'HEAD') &&
    (path === '/koszonom' || path === '/koszonom/')
  ) {
    const headers = new Headers(assetResponse.headers);
    headers.set('X-Robots-Tag', 'noindex, nofollow');
    return new Response(assetResponse.body, {
      status: assetResponse.status,
      statusText: assetResponse.statusText,
      headers,
    });
  }

  return assetResponse;
}
