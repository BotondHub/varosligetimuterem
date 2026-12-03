import type { CloudflarePagesEnv, PagesFunction } from '../cloudflare';
import {
  validateAndNormalizeInquiryPayload,
  type NormalizedInquiry,
} from '../_lib/inquiryValidation';
import { sendEdgeSmtpEmail } from '../_lib/smtpClient';

const MAX_BODY_BYTES = 16 * 1024;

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

export const onRequestPost: PagesFunction<CloudflarePagesEnv> = async (context) => {
  const { request, env } = context;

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

  const mailResult = await sendEdgeSmtpEmail(record, env);
  if (!mailResult.ok) {
    // Log strictly non-PII, non-secret SMTP diagnostics for Cloudflare logs
    console.error('[cf-inquiry-mail-error]', {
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
};
