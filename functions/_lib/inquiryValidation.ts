// Pure Web-Standard validation, sanitization, and email content builder
// shared across Cloudflare Pages Functions with zero Node.js dependencies.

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

export const EMAIL_RE = /^[^\s@<>()[\]\\,;:\s@"]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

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

export function describeInquirySource(
  inquiry: Pick<NormalizedInquiry, 'source' | 'serviceName' | 'pagePath'>
): string {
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
      return inquiry.pagePath ? `${inquiry.source} (${inquiry.pagePath})` : inquiry.source;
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
  replyToName: string;
  replyToAddress: string;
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
  const replyToName = inquiry.name
    ? sanitizeSingleLine(inquiry.name, 80).replace(/["\\<>]/g, '')
    : '';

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
    replyToName,
    replyToAddress: inquiry.email,
    subject,
    text: textLines.join('\n'),
    html,
  };
}
