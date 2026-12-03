// Native Cloudflare Workers / Pages Functions Gmail SMTP client over `cloudflare:sockets`
// supporting implicit TLS (port 465, secureTransport: 'on') and STARTTLS (port 587),
// full RFC 5321/4954/5322/2047 UTF-8 MIME formatting, AUTH PLAIN/LOGIN, and verify().

import type { CloudflarePagesEnv } from '../cloudflare';
import {
  EMAIL_RE,
  INQUIRY_RECIPIENT_EMAIL,
  buildInquiryEmailContent,
  type NormalizedInquiry,
} from './inquiryValidation';

export interface EdgeSmtpConfig {
  configured: boolean;
  recipient: string;
  fromName: string;
  fromAddress: string;
  missingFields: string[];
  smtp?: {
    host: string;
    port: number;
    secure: boolean;
    user: string;
    pass: string;
  };
}

export interface EdgeSmtpVerifyResult {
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

export type EdgeSmtpSendResult =
  | {
      ok: true;
      provider: 'smtp';
      messageId: string;
      recipient: string;
    }
  | {
      ok: false;
      provider: 'smtp' | 'none';
      code: 'MAIL_NOT_CONFIGURED' | 'MAIL_DELIVERY_FAILED';
      smtpCode?: string;
      smtpResponseCode?: number;
      smtpCommand?: string;
      diagnostic: string;
      missingFields?: string[];
    };

export interface EdgeSocketLike {
  readable: ReadableStream<Uint8Array>;
  writable: WritableStream<Uint8Array>;
  opened?: Promise<unknown>;
  close(): Promise<void>;
  startTls?(): EdgeSocketLike;
}

export type EdgeSocketConnector = (
  address: { hostname: string; port: number },
  options: { secureTransport: 'off' | 'on' | 'starttls' }
) => EdgeSocketLike;

const encoder = new TextEncoder();
const decoder = new TextDecoder();

function readCleanEnv(env: CloudflarePagesEnv, key: string): string {
  const raw = env[key];
  if (typeof raw !== 'string') return '';
  let trimmed = raw.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"') && trimmed.length >= 2) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'") && trimmed.length >= 2)
  ) {
    trimmed = trimmed.slice(1, -1).trim();
  }
  if (/^MY_[A-Z0-9_]+$/.test(trimmed)) return '';
  return trimmed;
}

function normalizeSmtpPassword(rawPass: string, smtpHost: string): string {
  if (smtpHost.toLowerCase().includes('gmail.com')) {
    const compact = rawPass.replace(/\s+/g, '');
    if (/^[a-zA-Z0-9]{16}$/.test(compact)) {
      return compact;
    }
  }
  return rawPass;
}

function parseFromHeader(
  rawFrom: string,
  smtpUser: string
): { name: string; address: string } {
  const trimmed = rawFrom.trim();
  if (!trimmed) {
    return { name: 'Városligeti Nyitott Műterem', address: smtpUser };
  }
  const angleMatch = /^(.*?)<([^<>\s]+@[^<>\s]+)>$/.exec(trimmed);
  if (angleMatch) {
    const name = angleMatch[1].trim().replace(/^["']|["']$/g, '').trim();
    const address = angleMatch[2].trim();
    if (EMAIL_RE.test(address)) {
      return { name: name || 'Városligeti Nyitott Műterem', address };
    }
  }
  if (EMAIL_RE.test(trimmed)) {
    return { name: 'Városligeti Nyitott Műterem', address: trimmed };
  }
  // Plain display name (e.g. "Városligeti Nyitott Műterem") paired with authenticated Gmail address
  return { name: trimmed.replace(/[\r\n<>]/g, '').trim(), address: smtpUser };
}

export function resolveEdgeSmtpConfig(env: CloudflarePagesEnv): EdgeSmtpConfig {
  const configuredRecipient = readCleanEnv(env, 'INQUIRY_TO_EMAIL');
  const recipient =
    configuredRecipient && EMAIL_RE.test(configuredRecipient)
      ? configuredRecipient
      : INQUIRY_RECIPIENT_EMAIL;

  const smtpHost = readCleanEnv(env, 'SMTP_HOST') || 'smtp.gmail.com';
  const smtpUser = readCleanEnv(env, 'SMTP_USER');
  const rawSmtpPass = readCleanEnv(env, 'SMTP_PASS');

  const missingFields: string[] = [];
  if (!smtpHost) missingFields.push('SMTP_HOST');
  if (!smtpUser) missingFields.push('SMTP_USER');
  if (!rawSmtpPass) missingFields.push('SMTP_PASS');

  if (missingFields.length > 0) {
    return {
      configured: false,
      recipient,
      fromName: 'Városligeti Nyitott Műterem',
      fromAddress: smtpUser || INQUIRY_RECIPIENT_EMAIL,
      missingFields,
    };
  }

  const smtpPass = normalizeSmtpPassword(rawSmtpPass, smtpHost);
  const rawPort = Number(readCleanEnv(env, 'SMTP_PORT') || '465');
  const port = Number.isFinite(rawPort) && rawPort > 0 && rawPort <= 65535 ? rawPort : 465;
  const rawSecure = readCleanEnv(env, 'SMTP_SECURE').toLowerCase();
  const secure = rawSecure ? rawSecure === 'true' || rawSecure === '1' : port === 465;

  const rawFrom = readCleanEnv(env, 'SMTP_FROM') || readCleanEnv(env, 'MAIL_FROM');
  const parsedFrom = parseFromHeader(rawFrom, smtpUser);

  return {
    configured: true,
    recipient,
    fromName: parsedFrom.name,
    fromAddress: parsedFrom.address,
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

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...slice);
  }
  return btoa(binary);
}

function utf8ToBase64(text: string): string {
  return bytesToBase64(encoder.encode(text));
}

function wrapBase64Lines(b64: string, lineLen = 76): string {
  const lines: string[] = [];
  for (let i = 0; i < b64.length; i += lineLen) {
    lines.push(b64.slice(i, i + lineLen));
  }
  return lines.join('\r\n');
}

function encodeRfc2047(text: string): string {
  const clean = text.replace(/[\r\n]+/g, ' ').trim();
  if (!clean) return '';
  if (/^[\x20-\x7e]*$/.test(clean) && !/[=?]/.test(clean)) {
    return clean;
  }
  return `=?UTF-8?B?${utf8ToBase64(clean)}?=`;
}

function formatAddressHeader(name: string, address: string): string {
  const cleanAddr = address.replace(/[\r\n<>]/g, '').trim();
  const cleanName = name.replace(/[\r\n<>]/g, '').trim();
  if (!cleanName) return cleanAddr;
  if (/^[\x20-\x7e]*$/.test(cleanName) && !/["\\=?]/.test(cleanName)) {
    return `"${cleanName}" <${cleanAddr}>`;
  }
  return `${encodeRfc2047(cleanName)} <${cleanAddr}>`;
}

function dotStuffSmtpData(rawMessage: string): string {
  const crlf = rawMessage.replace(/\r?\n/g, '\r\n');
  return crlf.replace(/(^|\r\n)\./g, '$1..');
}

function scrubSecret(text: string, secret?: string): string {
  let out = text.replace(/[\r\n]+/g, ' ').trim();
  if (secret && secret.length >= 4) {
    out = out.split(secret).join('[REDACTED]');
    const compact = secret.replace(/\s+/g, '');
    if (compact.length >= 4 && compact !== secret) {
      out = out.split(compact).join('[REDACTED]');
    }
    const b64 = utf8ToBase64(secret);
    if (b64.length >= 4) {
      out = out.split(b64).join('[REDACTED]');
    }
  }
  return out.slice(0, 260);
}

class SmtpProtocolError extends Error {
  readonly code: string;
  readonly responseCode?: number;
  readonly command?: string;

  constructor(message: string, opts: { code: string; responseCode?: number; command?: string }) {
    super(message);
    this.name = 'SmtpProtocolError';
    this.code = opts.code;
    this.responseCode = opts.responseCode;
    this.command = opts.command;
  }
}

class SmtpLineSession {
  private socket: EdgeSocketLike;
  private reader: ReadableStreamDefaultReader<Uint8Array>;
  private writer: WritableStreamDefaultWriter<Uint8Array>;
  private buffer = '';
  private readonly timeoutMs: number;

  constructor(socket: EdgeSocketLike, timeoutMs = 12_000) {
    this.socket = socket;
    this.reader = socket.readable.getReader();
    this.writer = socket.writable.getWriter();
    this.timeoutMs = timeoutMs;
  }

  private async withTimeout<T>(promise: Promise<T>, command: string): Promise<T> {
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      return await Promise.race([
        promise,
        new Promise<never>((_, reject) => {
          timer = setTimeout(() => {
            reject(
              new SmtpProtocolError(`SMTP timeout during ${command}`, {
                code: 'ETIMEDOUT',
                command,
              })
            );
          }, this.timeoutMs);
        }),
      ]);
    } finally {
      if (timer !== undefined) clearTimeout(timer);
    }
  }

  async readResponse(command: string): Promise<{ code: number; lines: string[]; raw: string }> {
    const lines: string[] = [];
    while (true) {
      const nlIdx = this.buffer.indexOf('\n');
      if (nlIdx !== -1) {
        const line = this.buffer.slice(0, nlIdx).replace(/\r$/, '');
        this.buffer = this.buffer.slice(nlIdx + 1);
        lines.push(line);
        const match = /^(\d{3})([ -])/.exec(line);
        if (match && match[2] === ' ') {
          return {
            code: Number(match[1]),
            lines,
            raw: lines.join(' '),
          };
        }
        continue;
      }

      const { value, done } = await this.withTimeout(this.reader.read(), command);
      if (done) {
        throw new SmtpProtocolError('SMTP connection closed unexpectedly', {
          code: 'ECONNCLOSED',
          command,
        });
      }
      if (value) {
        this.buffer += decoder.decode(value, { stream: true });
      }
    }
  }

  async writeRaw(data: string, command: string): Promise<void> {
    await this.withTimeout(this.writer.write(encoder.encode(data)), command);
  }

  async sendCommand(
    line: string,
    commandLabel: string,
    expectedCodes: number[]
  ): Promise<{ code: number; lines: string[]; raw: string }> {
    await this.writeRaw(`${line}\r\n`, commandLabel);
    const res = await this.readResponse(commandLabel);
    if (!expectedCodes.includes(res.code)) {
      const isAuth = commandLabel.startsWith('AUTH');
      throw new SmtpProtocolError(res.raw || `Unexpected SMTP response ${res.code}`, {
        code: isAuth ? 'EAUTH' : `SMTP_${res.code}`,
        responseCode: res.code,
        command: commandLabel,
      });
    }
    return res;
  }

  async upgradeToStartTls(): Promise<void> {
    if (typeof this.socket.startTls !== 'function') {
      throw new SmtpProtocolError('Socket does not support STARTTLS upgrade', {
        code: 'ESTARTTLS',
        command: 'STARTTLS',
      });
    }
    this.reader.releaseLock();
    this.writer.releaseLock();
    this.socket = this.socket.startTls();
    if (this.socket.opened) {
      await this.socket.opened;
    }
    this.reader = this.socket.readable.getReader();
    this.writer = this.socket.writable.getWriter();
    this.buffer = '';
  }

  async closeGracefully(): Promise<void> {
    try {
      await this.writeRaw('QUIT\r\n', 'QUIT');
      await this.readResponse('QUIT').catch(() => undefined);
    } catch {
      // Ignore errors while closing
    }
    try {
      this.reader.releaseLock();
    } catch {
      // ignore
    }
    try {
      this.writer.releaseLock();
    } catch {
      // ignore
    }
    try {
      await this.socket.close();
    } catch {
      // ignore
    }
  }
}

async function openDefaultCloudflareSocket(
  address: { hostname: string; port: number },
  options: { secureTransport: 'off' | 'on' | 'starttls' }
): Promise<EdgeSocketLike> {
  const { connect } = await import('cloudflare:sockets');
  return connect(address, options);
}

async function connectAndAuthenticate(
  smtp: NonNullable<EdgeSmtpConfig['smtp']>,
  connector?: EdgeSocketConnector
): Promise<SmtpLineSession> {
  const secureTransport: 'on' | 'starttls' | 'off' = smtp.secure
    ? 'on'
    : smtp.port === 587
      ? 'starttls'
      : 'off';

  const socket = connector
    ? connector({ hostname: smtp.host, port: smtp.port }, { secureTransport })
    : await openDefaultCloudflareSocket({ hostname: smtp.host, port: smtp.port }, { secureTransport });

  if (socket.opened) {
    await socket.opened;
  }

  const session = new SmtpLineSession(socket);
  try {
    const greeting = await session.readResponse('CONNECT');
    if (greeting.code !== 220) {
      throw new SmtpProtocolError(greeting.raw, {
        code: `SMTP_${greeting.code}`,
        responseCode: greeting.code,
        command: 'CONNECT',
      });
    }

    let ehlo = await session.sendCommand('EHLO varosligetimuterem.hu', 'EHLO', [250]);

    if (!smtp.secure && smtp.port === 587) {
      await session.sendCommand('STARTTLS', 'STARTTLS', [220]);
      await session.upgradeToStartTls();
      ehlo = await session.sendCommand('EHLO varosligetimuterem.hu', 'EHLO', [250]);
    }

    const ehloText = ehlo.lines.join(' ').toUpperCase();
    const supportsPlain = ehloText.includes('PLAIN') || !ehloText.includes('LOGIN');

    if (supportsPlain) {
      const authPayload = utf8ToBase64(`\0${smtp.user}\0${smtp.pass}`);
      await session.sendCommand(`AUTH PLAIN ${authPayload}`, 'AUTH PLAIN', [235]);
    } else {
      await session.sendCommand('AUTH LOGIN', 'AUTH LOGIN', [334]);
      await session.sendCommand(utf8ToBase64(smtp.user), 'AUTH LOGIN USER', [334]);
      await session.sendCommand(utf8ToBase64(smtp.pass), 'AUTH LOGIN PASS', [235]);
    }

    return session;
  } catch (err) {
    await session.closeGracefully();
    throw err;
  }
}

export function buildRawMimeMessage(params: {
  fromName: string;
  fromAddress: string;
  to: string;
  replyToName: string;
  replyToAddress: string;
  subject: string;
  text: string;
  html: string;
  messageId: string;
  date?: Date;
}): string {
  const boundary = `vnm_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
  const dateHeader = (params.date ?? new Date()).toUTCString();

  const headers = [
    `Date: ${dateHeader}`,
    `Message-ID: ${params.messageId}`,
    `From: ${formatAddressHeader(params.fromName, params.fromAddress)}`,
    `To: ${params.to}`,
    `Reply-To: ${formatAddressHeader(params.replyToName, params.replyToAddress)}`,
    `Subject: ${encodeRfc2047(params.subject)}`,
    'MIME-Version: 1.0',
    `Content-Type: multipart/alternative; boundary="${boundary}"`,
  ];

  const textBody = wrapBase64Lines(utf8ToBase64(params.text));
  const htmlBody = wrapBase64Lines(utf8ToBase64(params.html));

  return [
    ...headers,
    '',
    `--${boundary}`,
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
    '',
    textBody,
    '',
    `--${boundary}`,
    'Content-Type: text/html; charset=UTF-8',
    'Content-Transfer-Encoding: base64',
    '',
    htmlBody,
    '',
    `--${boundary}--`,
    '',
  ].join('\r\n');
}

function classifyError(err: unknown, secret?: string): {
  code: string;
  responseCode?: number;
  command?: string;
  diagnostic: string;
} {
  if (err instanceof SmtpProtocolError) {
    const safeMsg = scrubSecret(err.message, secret);
    return {
      code: err.code,
      responseCode: err.responseCode,
      command: err.command,
      diagnostic: `SMTP transport failure (${err.code}${err.command ? ` @ ${err.command}` : ''}): ${safeMsg}`,
    };
  }
  const msg = err instanceof Error ? err.message : String(err ?? 'Unknown SMTP error');
  const safeMsg = scrubSecret(msg, secret);
  return {
    code: 'SMTP_CONNECT_ERROR',
    diagnostic: `SMTP connection error: ${safeMsg}`,
  };
}

export async function verifyEdgeSmtp(
  env: CloudflarePagesEnv,
  options?: { connector?: EdgeSocketConnector }
): Promise<EdgeSmtpVerifyResult> {
  const checkedAt = new Date().toISOString();
  const config = resolveEdgeSmtpConfig(env);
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
    const session = await connectAndAuthenticate(config.smtp, options?.connector);
    await session.closeGracefully();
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
    const details = classifyError(err, config.smtp.pass);
    return {
      ok: false,
      configured: true,
      host: config.smtp.host,
      port: config.smtp.port,
      secure: config.smtp.secure,
      recipient: config.recipient,
      code: details.code,
      responseCode: details.responseCode,
      command: details.command,
      diagnostic: details.diagnostic,
      missingFields: [],
      checkedAt,
    };
  }
}

export async function sendEdgeSmtpEmail(
  inquiry: NormalizedInquiry,
  env: CloudflarePagesEnv,
  options?: { connector?: EdgeSocketConnector }
): Promise<EdgeSmtpSendResult> {
  const config = resolveEdgeSmtpConfig(env);
  if (!config.configured || !config.smtp) {
    return {
      ok: false,
      provider: 'none',
      code: 'MAIL_NOT_CONFIGURED',
      missingFields: config.missingFields,
      diagnostic: `Missing required SMTP configuration: ${config.missingFields.join(', ')}`,
    };
  }

  const content = buildInquiryEmailContent(inquiry, config.recipient);
  const messageId = `<${inquiry.id}.${Math.random().toString(36).slice(2, 8)}@varosligetimuterem.hu>`;
  const rawMime = buildRawMimeMessage({
    fromName: config.fromName,
    fromAddress: config.fromAddress,
    to: content.to,
    replyToName: content.replyToName,
    replyToAddress: content.replyToAddress,
    subject: content.subject,
    text: content.text,
    html: content.html,
    messageId,
  });

  let session: SmtpLineSession | null = null;
  try {
    session = await connectAndAuthenticate(config.smtp, options?.connector);
    await session.sendCommand(`MAIL FROM:<${config.fromAddress}>`, 'MAIL FROM', [250]);
    await session.sendCommand(`RCPT TO:<${content.to}>`, 'RCPT TO', [250, 251]);
    await session.sendCommand('DATA', 'DATA', [354]);
    await session.writeRaw(`${dotStuffSmtpData(rawMime)}\r\n.\r\n`, 'DATA_BODY');
    const dataRes = await session.readResponse('DATA_END');
    if (dataRes.code !== 250) {
      throw new SmtpProtocolError(dataRes.raw || `SMTP DATA rejected (${dataRes.code})`, {
        code: `SMTP_${dataRes.code}`,
        responseCode: dataRes.code,
        command: 'DATA_END',
      });
    }
    await session.closeGracefully();
    return {
      ok: true,
      provider: 'smtp',
      messageId,
      recipient: content.to,
    };
  } catch (err) {
    if (session) {
      await session.closeGracefully();
    }
    const details = classifyError(err, config.smtp.pass);
    return {
      ok: false,
      provider: 'smtp',
      code: 'MAIL_DELIVERY_FAILED',
      smtpCode: details.code,
      smtpResponseCode: details.responseCode,
      smtpCommand: details.command,
      diagnostic: details.diagnostic,
    };
  }
}
