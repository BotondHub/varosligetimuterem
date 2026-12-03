import type { CloudflarePagesEnv, PagesFunction } from '../cloudflare';
import { resolveEdgeSmtpConfig, verifyEdgeSmtp } from '../_lib/smtpClient';

export const onRequestGet: PagesFunction<CloudflarePagesEnv> = async (context) => {
  const { request, env } = context;
  const url = new URL(request.url);
  const runVerify = url.searchParams.get('verify') === '1';

  const config = resolveEdgeSmtpConfig(env);

  const basePayload: Record<string, unknown> = {
    ok: true,
    runtime: 'cloudflare-pages',
    mailConfigured: config.configured,
    smtpHost: config.smtp?.host ?? null,
    smtpPort: config.smtp?.port ?? null,
    smtpSecure: config.smtp?.secure ?? null,
    fromName: config.fromName,
    ...(config.missingFields.length > 0 ? { missingFields: config.missingFields } : {}),
  };

  if (runVerify) {
    const verification = await verifyEdgeSmtp(env);
    if (!verification.ok) {
      console.error('[cf-smtp-verify-error]', {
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
    basePayload.smtpVerified = verification.ok;
    if (!verification.ok && verification.code) {
      basePayload.smtpErrorCode = verification.code;
      if (verification.responseCode) {
        basePayload.smtpResponseCode = verification.responseCode;
      }
      if (verification.command) {
        basePayload.smtpCommand = verification.command;
      }
    }
  }

  return new Response(JSON.stringify(basePayload), {
    status: 200,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex, nofollow',
    },
  });
};
