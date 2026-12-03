import nodemailer from 'nodemailer';

export const INQUIRY_RECIPIENT_EMAIL = 'varosligetimuterem@gmail.com';
export const DEFAULT_MIN_FORM_DWELL_MS = 1200;

export interface NormalizedInquiry {
  id: string;
  name: string;
  email: string;
  phone?: string;
  message: string;
  lang: 'hu' | 'en';
  source: string;
  serviceName?: string;
  pagePath?: string;
  pageUrl?: string;
  extraFields?: Record<string, string>;
  createdAt: string;
}

export interface ValidationFailure {
  ok: false;
  status: number;
  code: 'VALIDATION_ERROR' | 'SPAM_DETECTED';
  error: string;
  fieldErrors?: Partial<Record<'email' | 'message', string>>;
}

export interface ValidationSuccess {
  ok: true;
  data: Omit<NormalizedInquiry, 'id' | 'createdAt'>;
}

export type InquiryValidationResult = ValidationFailure | ValidationSuccess;

export interface MailTransportConfig {
  configured: boolean;
  provider: 'smtp' | 'none';
  recipient: string;
  from: string;
  missingFields: string[];
  smtp?: {
    host: string;
    port: number;
    secure: boolean;
    user: string;
    pass: string;
  };
}

const EMAIL_RE = /^[^\s@<>()[\]\\,;:\s@"]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

export function sanitizeSingleLine(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/[\x00-\x1f\x7f]/g, '')
    .trim()
    .slice(0, maxLen);
}

export function sanitizeMultiline(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/g, '')
    .trim()
    .slice(0, maxLen);
}

export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function sanitizeSafeHttpUrl(value: unknown, maxLen = 300): string | undefined {
  const cleaned = sanitizeSingleLine(value, maxLen);
  if (!cleaned) return undefined;
  try {
    const parsed = new URL(cleaned);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString().slice(0, maxLen);
    }
  } catch {
    return undefined;
  }
  return undefined;
}

export function validateAndNormalizeInquiryPayload(
  rawBody: unknown,
  options?: { nowMs?: number; minFormDwellMs?: number }
): InquiryValidationResult {
  const body = (rawBody && typeof rawBody === 'object' ? rawBody : {}) as Record<string, unknown>;
  const lang: 'hu' | 'en' = body.lang === 'en' ? 'en' : 'hu';

  // Honeypot anti-spam check
  const honeypot = typeof body.website === 'string' ? body.website.trim() : '';
  if (honeypot.length > 0) {
    return {
      ok: false,
      status: 400,
      code: 'SPAM_DETECTED',
      error:
        lang === 'en'
          ? 'The submission could not be processed.'
          : 'A beküldés nem dolgozható fel.',
    };
  }

  // Optional form dwell time check (guards against instant bot submissions)
  const nowMs = options?.nowMs ?? Date.now();
  const minDwellMs = options?.minFormDwellMs ?? DEFAULT_MIN_FORM_DWELL_MS;
  if (typeof body.formLoadedAt === 'number' && Number.isFinite(body.formLoadedAt)) {
    const elapsed = nowMs - body.formLoadedAt;
    if (elapsed >= 0 && elapsed < minDwellMs) {
      return {
        ok: false,
        status: 400,
        code: 'SPAM_DETECTED',
        error:
          lang === 'en'
            ? 'Please wait a moment before submitting the form.'
            : 'Kérjük, várj egy pillanatot az űrlap elküldése előtt.',
      };
    }
  }

  const name = sanitizeSingleLine(body.name, 120);
  const email = sanitizeSingleLine(body.email, 254);
  const phone = sanitizeSingleLine(body.phone, 40) || undefined;
  const message = sanitizeMultiline(body.message, 5000);
  const source = sanitizeSingleLine(body.source, 80) || 'web-form';
  const serviceName = sanitizeSingleLine(body.serviceName, 140) || undefined;
  const pagePath = sanitizeSingleLine(body.pagePath, 200) || undefined;
  const pageUrl = sanitizeSafeHttpUrl(body.pageUrl);

  const fieldErrors: Partial<Record<'email' | 'message', string>> = {};
  if (!email || !EMAIL_RE.test(email)) {
    fieldErrors.email =
      lang === 'en'
        ? 'Please enter a valid email address.'
        : 'Kérjük, adj meg egy érvényes e-mail címet.';
  }
  if (!message) {
    fieldErrors.message =
      lang === 'en'
        ? 'Please enter your message.'
        : 'Kérjük, írd meg az üzeneted.';
  }

  if (fieldErrors.email || fieldErrors.message) {
    return {
      ok: false,
      status: 400,
      code: 'VALIDATION_ERROR',
      error: fieldErrors.email || fieldErrors.message || 'Érvénytelen űrlapadatok.',
      fieldErrors,
    };
  }

  let extraFields: Record<string, string> | undefined;
  if (body.extraFields && typeof body.extraFields === 'object' && !Array.isArray(body.extraFields)) {
    const entries = Object.entries(body.extraFields as Record<string, unknown>).slice(0, 10);
    const cleanedEntries: Record<string, string> = {};
    for (const [rawKey, rawVal] of entries) {
      const k = sanitizeSingleLine(rawKey, 60);
      const v = sanitizeMultiline(typeof rawVal === 'string' ? rawVal : String(rawVal ?? ''), 400);
      if (k && v) {
        cleanedEntries[k] = v;
      }
    }
    if (Object.keys(cleanedEntries).length > 0) {
      extraFields = cleanedEntries;
    }
  }

  return {
    ok: true,
    data: {
      name,
      email,
      phone,
      message,
      lang,
      source,
      serviceName,
      pagePath,
      pageUrl,
      extraFields,
    },
  };
}

export function describeInquirySource(inquiry: Pick<NormalizedInquiry, 'source' | 'serviceName' | 'pagePath'>): string {
  if (inquiry.serviceName) {
    return inquiry.pagePath
      ? `Szolgáltatási aloldal – ${inquiry.serviceName} (${inquiry.pagePath})`
      : `Szolgáltatási aloldal – ${inquiry.serviceName}`;
  }
  switch (inquiry.source) {
    case 'erdeklodes':
      return 'Érdeklődöm oldal (/erdeklodes/)';
    case 'interested-en':
      return 'Interested oldal – angol (/en/interested/)';
    case 'arak-elerhetosegek':
      return 'Árak / elérhetőségek oldal (/arak-elerhetosegek/)';
    case 'prices-contact-en':
      return 'Prices / contact oldal – angol (/en/prices-contact/)';
    default:
      return inquiry.pagePath
        ? `${inquiry.source} (${inquiry.pagePath})`
        : inquiry.source;
  }
}

export function formatBudapestTimestamp(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  try {
    const formatted = new Intl.DateTimeFormat('hu-HU', {
      timeZone: 'Europe/Budapest',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(date);
    return `${formatted} (Europe/Budapest)`;
  } catch {
    return isoDate;
  }
}

export function buildInquiryEmailContent(
  inquiry: NormalizedInquiry,
  recipient = INQUIRY_RECIPIENT_EMAIL
): {
  to: string;
  replyTo: string;
  subject: string;
  text: string;
  html: string;
} {
  const sourceLabel = describeInquirySource(inquiry);
  const formattedTime = formatBudapestTimestamp(inquiry.createdAt);
  const displayName = inquiry.name || 'Nem adta meg';
  const subjectContext = inquiry.serviceName
    ? inquiry.serviceName
    : inquiry.source === 'arak-elerhetosegek' || inquiry.source === 'prices-contact-en'
      ? 'Árak / elérhetőségek'
      : 'Érdeklődés';
  const subject = sanitizeSingleLine(
    `Új érdeklődés (${subjectContext}) – ${inquiry.name || inquiry.email}`,
    180
  );
  const replyTo = inquiry.name
    ? `"${sanitizeSingleLine(inquiry.name, 80).replace(/["\\]/g, '')}" <${inquiry.email}>`
    : inquiry.email;

  const extraLines: string[] = [];
  const extraRowsHtml: string[] = [];
  if (inquiry.extraFields) {
    for (const [k, v] of Object.entries(inquiry.extraFields)) {
      extraLines.push(`${k}: ${v}`);
      extraRowsHtml.push(
        `<tr><td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;font-weight:600;color:#2d3748;vertical-align:top;width:190px;">${escapeHtml(k)}</td><td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;color:#1a202c;white-space:pre-wrap;">${escapeHtml(v)}</td></tr>`
      );
    }
  }

  const textLines = [
    'Új érdeklődés érkezett a Városligeti Nyitott Műterem weboldaláról.',
    '==================================================================',
    `Név: ${displayName}`,
    `Email-cím: ${inquiry.email}`,
    ...(inquiry.phone ? [`Telefonszám: ${inquiry.phone}`] : []),
    `Forrásoldal / szolgáltatás: ${sourceLabel}`,
    ...(inquiry.serviceName ? [`Szolgáltatás neve: ${inquiry.serviceName}`] : []),
    ...(inquiry.pagePath ? [`Oldal útvonala: ${inquiry.pagePath}`] : []),
    ...(inquiry.pageUrl ? [`Oldal címe (URL): ${inquiry.pageUrl}`] : []),
    `Nyelv: ${inquiry.lang.toUpperCase()}`,
    `Beküldés időpontja: ${formattedTime}`,
    `Azonosító: ${inquiry.id}`,
    ...extraLines,
    '',
    'Üzenet:',
    '------------------------------------------------------------------',
    inquiry.message,
    '------------------------------------------------------------------',
    '',
    'A levélre közvetlenül válaszolhatsz (Reply-To beállítva a feladó címére).',
  ];

  const html = `<!doctype html>
<html lang="hu">
<body style="margin:0;padding:24px;background-color:#f7fafc;font-family:Arial,Helvetica,sans-serif;color:#1a202c;">
  <div style="max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-top:4px solid #1283c0;">
    <div style="padding:20px 24px;background:#f6f5f0;border-bottom:1px solid #e2e8f0;">
      <h1 style="margin:0;font-size:20px;color:#1283c0;">Új érdeklődés – Városligeti Nyitott Műterem</h1>
      <p style="margin:6px 0 0;font-size:14px;color:#4a5568;">${escapeHtml(sourceLabel)}</p>
    </div>
    <div style="padding:20px 24px;">
      <table style="width:100%;border-collapse:collapse;font-size:15px;">
        <tr>
          <td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;font-weight:600;color:#2d3748;width:190px;">Név</td>
          <td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;color:#1a202c;">${escapeHtml(displayName)}</td>
        </tr>
        <tr>
          <td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;font-weight:600;color:#2d3748;">Email-cím</td>
          <td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;color:#1a202c;"><a href="mailto:${escapeHtml(inquiry.email)}" style="color:#1283c0;">${escapeHtml(inquiry.email)}</a></td>
        </tr>
        ${
          inquiry.phone
            ? `<tr>
          <td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;font-weight:600;color:#2d3748;">Telefonszám</td>
          <td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;color:#1a202c;">${escapeHtml(inquiry.phone)}</td>
        </tr>`
            : ''
        }
        ${
          inquiry.serviceName
            ? `<tr>
          <td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;font-weight:600;color:#2d3748;">Szolgáltatás</td>
          <td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;color:#1a202c;">${escapeHtml(inquiry.serviceName)}</td>
        </tr>`
            : ''
        }
        <tr>
          <td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;font-weight:600;color:#2d3748;">Forrásoldal</td>
          <td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;color:#1a202c;">${escapeHtml(sourceLabel)}</td>
        </tr>
        ${
          inquiry.pageUrl
            ? `<tr>
          <td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;font-weight:600;color:#2d3748;">Oldal URL</td>
          <td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;color:#1a202c;word-break:break-all;">${escapeHtml(inquiry.pageUrl)}</td>
        </tr>`
            : ''
        }
        <tr>
          <td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;font-weight:600;color:#2d3748;">Beküldés időpontja</td>
          <td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;color:#1a202c;">${escapeHtml(formattedTime)}</td>
        </tr>
        <tr>
          <td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;font-weight:600;color:#2d3748;">Nyelv / Azonosító</td>
          <td style="padding:8px 12px;border-bottom:1px solid #e2e8f0;color:#4a5568;">${escapeHtml(inquiry.lang.toUpperCase())} • ${escapeHtml(inquiry.id)}</td>
        </tr>
        ${extraRowsHtml.join('\n')}
      </table>

      <div style="margin-top:20px;">
        <div style="font-weight:600;font-size:15px;color:#2d3748;margin-bottom:8px;">Üzenet:</div>
        <div style="padding:14px 16px;background:#f7fafc;border:1px solid #e2e8f0;font-size:15px;line-height:1.6;color:#1a202c;white-space:pre-wrap;">${escapeHtml(inquiry.message)}</div>
      </div>

      <p style="margin:20px 0 0;font-size:13px;color:#718096;">
        A „Válasz” gombra kattintva közvetlenül az érdeklődő email-címére (${escapeHtml(inquiry.email)}) tudsz válaszolni.
      </p>
    </div>
  </div>
</body>
</html>`;

  return {
    to: recipient,
    replyTo,
    subject,
    text: textLines.join('\n'),
    html,
  };
}

export interface MailSendSuccess {
  ok: true;
  provider: 'smtp';
  messageId: string;
  recipient: string;
}

export interface MailSendFailure {
  ok: false;
  provider: 'smtp' | 'none';
  code: 'MAIL_NOT_CONFIGURED' | 'MAIL_DELIVERY_FAILED';
  diagnostic: string;
  smtpCode?: string;
  smtpResponseCode?: number;
  smtpCommand?: string;
  missingFields?: string[];
}

export type MailSendResult = MailSendSuccess | MailSendFailure;

export interface SmtpVerifyResult {
  ok: boolean;
  configured: boolean;
  host?: string;
  port?: number;
  secure?: boolean;
  recipient: string;
  code?: string;
  responseCode?: number;
  command?: string;
  diagnostic: string;
  missingFields: string[];
  checkedAt: string;
}

function readCleanEnv(env: NodeJS.ProcessEnv, key: string): string {
  const val = env[key];
  if (!val || typeof val !== 'string') return '';
  let trimmed = val.trim();
  // Strip accidental matching outer quotes from Secrets UI or .env copy-paste
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"') && trimmed.length >= 2) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'") && trimmed.length >= 2)
  ) {
    trimmed = trimmed.slice(1, -1).trim();
  }
  // Guard against placeholder values copied verbatim from .env.example
  if (/^MY_[A-Z0-9_]+$/.test(trimmed)) return '';
  return trimmed;
}

function normalizeSmtpPassword(rawPass: string, smtpHost: string): string {
  // Google displays 16-character Gmail App Passwords in 4 groups of 4 separated by spaces.
  // Normalize whitespace (including NBSP) for Gmail hosts so authentication never fails on spaces.
  if (smtpHost.toLowerCase().includes('gmail.com')) {
    const compact = rawPass.replace(/\s+/g, '');
    if (/^[a-zA-Z0-9]{16}$/.test(compact)) {
      return compact;
    }
  }
  return rawPass;
}

function formatNodemailerFrom(from: string, fallbackAddress: string): string | { name: string; address: string } {
  const trimmed = from.trim();
  const angleMatch = /^(.*?)<([^<>\s]+@[^<>\s]+)>$/.exec(trimmed);
  if (angleMatch) {
    const rawName = angleMatch[1].trim().replace(/^["']|["']$/g, '').trim();
    const address = angleMatch[2].trim();
    if (EMAIL_RE.test(address)) {
      return rawName ? { name: rawName, address } : address;
    }
  }
  if (EMAIL_RE.test(trimmed)) {
    return trimmed;
  }
  const cleanName = trimmed.replace(/[\r\n<>]/g, '').trim();
  return { name: cleanName || 'Városligeti Nyitott Műterem', address: fallbackAddress };
}

function scrubSecretFromDiagnostic(text: string, secret?: string): string {
  let out = text.replace(/[\r\n]+/g, ' ').trim();
  if (secret && secret.length >= 4) {
    out = out.split(secret).join('[REDACTED]');
    const compact = secret.replace(/\s+/g, '');
    if (compact.length >= 4 && compact !== secret) {
      out = out.split(compact).join('[REDACTED]');
    }
  }
  return out.slice(0, 240);
}

function extractSmtpErrorDetails(err: unknown, secret?: string): {
  smtpCode: string;
  smtpResponseCode?: number;
  smtpCommand?: string;
  diagnostic: string;
} {
  const errObj = (err && typeof err === 'object' ? err : {}) as {
    code?: string;
    responseCode?: number;
    command?: string;
    response?: string;
    message?: string;
  };
  const smtpCode =
    errObj.code ||
    (typeof errObj.responseCode === 'number' ? `SMTP_${errObj.responseCode}` : 'SMTP_ERROR');
  const smtpResponseCode =
    typeof errObj.responseCode === 'number' ? errObj.responseCode : undefined;
  const smtpCommand =
    typeof errObj.command === 'string' && errObj.command.trim()
      ? errObj.command.trim().slice(0, 40)
      : undefined;
  const rawDetail = errObj.response || errObj.message || '';
  const safeDetail = rawDetail ? scrubSecretFromDiagnostic(rawDetail, secret) : '';
  const diagnostic = safeDetail
    ? `SMTP transport failure (${smtpCode}${smtpCommand ? ` @ ${smtpCommand}` : ''}): ${safeDetail}`
    : `SMTP transport failure (${smtpCode}${smtpCommand ? ` @ ${smtpCommand}` : ''})`;
  return { smtpCode, smtpResponseCode, smtpCommand, diagnostic };
}

export function resolveMailTransportConfig(env: NodeJS.ProcessEnv = process.env): MailTransportConfig {
  const configuredRecipient = readCleanEnv(env, 'INQUIRY_TO_EMAIL');
  const recipient =
    configuredRecipient && EMAIL_RE.test(configuredRecipient)
      ? configuredRecipient
      : INQUIRY_RECIPIENT_EMAIL;

  const smtpHost = readCleanEnv(env, 'SMTP_HOST');
  const smtpUser = readCleanEnv(env, 'SMTP_USER');
  const rawSmtpPass = readCleanEnv(env, 'SMTP_PASS');

  const missingFields: string[] = [];
  if (!smtpHost) missingFields.push('SMTP_HOST');
  if (!smtpUser) missingFields.push('SMTP_USER');
  if (!rawSmtpPass) missingFields.push('SMTP_PASS');

  if (missingFields.length > 0) {
    return {
      configured: false,
      provider: 'none',
      recipient,
      from: '',
      missingFields,
    };
  }

  const smtpPass = normalizeSmtpPassword(rawSmtpPass, smtpHost);
  const rawPort = Number(readCleanEnv(env, 'SMTP_PORT') || '465');
  const port = Number.isFinite(rawPort) && rawPort > 0 && rawPort <= 65535 ? rawPort : 465;
  const rawSecure = readCleanEnv(env, 'SMTP_SECURE').toLowerCase();
  const secure = rawSecure ? rawSecure === 'true' || rawSecure === '1' : port === 465;
  const from =
    readCleanEnv(env, 'SMTP_FROM') ||
    readCleanEnv(env, 'MAIL_FROM') ||
    `"Városligeti Nyitott Műterem" <${smtpUser}>`;

  return {
    configured: true,
    provider: 'smtp',
    recipient,
    from,
    missingFields: [],
    smtp: {
      host: smtpHost,
      port,
      secure,
      user: smtpUser,
      pass: smtpPass,
    },
  };
}

export interface MailSenderDependencies {
  env?: NodeJS.ProcessEnv;
  createSmtpTransport?: typeof nodemailer.createTransport;
}

function createSmtpTransporter(
  smtp: NonNullable<MailTransportConfig['smtp']>,
  createSmtpTransport?: typeof nodemailer.createTransport
) {
  const createTransport = createSmtpTransport ?? nodemailer.createTransport;
  return createTransport({
    host: smtp.host,
    port: smtp.port,
    secure: smtp.secure,
    auth: {
      user: smtp.user,
      pass: smtp.pass,
    },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 15_000,
  });
}

export async function verifySmtpTransport(
  deps: MailSenderDependencies = {}
): Promise<SmtpVerifyResult> {
  const checkedAt = new Date().toISOString();
  const config = resolveMailTransportConfig(deps.env ?? process.env);
  if (!config.configured || !config.smtp) {
    return {
      ok: false,
      configured: false,
      recipient: config.recipient,
      code: 'MAIL_NOT_CONFIGURED',
      diagnostic: `Missing required SMTP configuration: ${config.missingFields.join(', ')}`,
      missingFields: config.missingFields,
      checkedAt,
    };
  }

  try {
    const transporter = createSmtpTransporter(config.smtp, deps.createSmtpTransport);
    await transporter.verify();
    return {
      ok: true,
      configured: true,
      host: config.smtp.host,
      port: config.smtp.port,
      secure: config.smtp.secure,
      recipient: config.recipient,
      diagnostic: `SMTP connection and authentication verified (${config.smtp.host}:${config.smtp.port}, secure=${config.smtp.secure})`,
      missingFields: [],
      checkedAt,
    };
  } catch (err) {
    const details = extractSmtpErrorDetails(err, config.smtp.pass);
    return {
      ok: false,
      configured: true,
      host: config.smtp.host,
      port: config.smtp.port,
      secure: config.smtp.secure,
      recipient: config.recipient,
      code: details.smtpCode,
      responseCode: details.smtpResponseCode,
      command: details.smtpCommand,
      diagnostic: details.diagnostic,
      missingFields: [],
      checkedAt,
    };
  }
}

export async function sendInquiryEmail(
  inquiry: NormalizedInquiry,
  deps: MailSenderDependencies = {}
): Promise<MailSendResult> {
  const config = resolveMailTransportConfig(deps.env ?? process.env);
  if (!config.configured || !config.smtp) {
    return {
      ok: false,
      provider: 'none',
      code: 'MAIL_NOT_CONFIGURED',
      missingFields: config.missingFields,
      diagnostic: `Missing required SMTP configuration: ${config.missingFields.join(', ')}`,
    };
  }

  const emailContent = buildInquiryEmailContent(inquiry, config.recipient);

  try {
    const transporter = createSmtpTransporter(config.smtp, deps.createSmtpTransport);

    const info = await transporter.sendMail({
      from: formatNodemailerFrom(config.from, config.smtp.user),
      to: emailContent.to,
      replyTo: emailContent.replyTo,
      subject: emailContent.subject,
      text: emailContent.text,
      html: emailContent.html,
    });

    const accepted = Array.isArray(info?.accepted) ? info.accepted : [];
    const rejected = Array.isArray(info?.rejected) ? info.rejected : [];
    if (rejected.length > 0 && accepted.length === 0) {
      return {
        ok: false,
        provider: 'smtp',
        code: 'MAIL_DELIVERY_FAILED',
        diagnostic: 'SMTP server rejected recipient address.',
      };
    }

    const messageId =
      typeof info?.messageId === 'string' && info.messageId.trim()
        ? info.messageId.trim()
        : `smtp_${Date.now()}`;

    return {
      ok: true,
      provider: 'smtp',
      messageId,
      recipient: emailContent.to,
    };
  } catch (err) {
    const details = extractSmtpErrorDetails(err, config.smtp.pass);
    return {
      ok: false,
      provider: 'smtp',
      code: 'MAIL_DELIVERY_FAILED',
      smtpCode: details.smtpCode,
      smtpResponseCode: details.smtpResponseCode,
      smtpCommand: details.smtpCommand,
      diagnostic: details.diagnostic,
    };
  }
}

export class SlidingWindowRateLimiter {
  private readonly hits = new Map<string, number[]>();
  private readonly maxRequests: number;
  private readonly windowMs: number;

  constructor(maxRequests = 5, windowMs = 15 * 60 * 1000) {
    this.maxRequests = maxRequests;
    this.windowMs = windowMs;
  }

  check(key: string, now = Date.now()): { allowed: boolean; retryAfterSec: number; remaining: number } {
    const cutoff = now - this.windowMs;
    // Periodically clean old keys to keep memory bounded
    if (this.hits.size > 500) {
      for (const [k, timestamps] of this.hits.entries()) {
        const fresh = timestamps.filter((t) => t > cutoff);
        if (fresh.length === 0) this.hits.delete(k);
        else this.hits.set(k, fresh);
      }
    }

    const recent = (this.hits.get(key) ?? []).filter((t) => t > cutoff);
    if (recent.length >= this.maxRequests) {
      const oldest = recent[0];
      const retryAfterSec = Math.max(1, Math.ceil((oldest + this.windowMs - now) / 1000));
      this.hits.set(key, recent);
      return { allowed: false, retryAfterSec, remaining: 0 };
    }

    recent.push(now);
    this.hits.set(key, recent);
    return {
      allowed: true,
      retryAfterSec: 0,
      remaining: Math.max(0, this.maxRequests - recent.length),
    };
  }
}
