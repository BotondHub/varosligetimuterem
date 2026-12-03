// Shared Cloudflare Pages Functions environment and handler types.

export interface CloudflarePagesEnv {
  SMTP_HOST?: string;
  SMTP_PORT?: string;
  SMTP_SECURE?: string;
  SMTP_USER?: string;
  SMTP_PASS?: string;
  SMTP_FROM?: string;
  MAIL_FROM?: string;
  INQUIRY_TO_EMAIL?: string;
  [key: string]: string | undefined;
}

export interface PagesEventContext<
  Env = CloudflarePagesEnv,
  Params extends Record<string, string | string[]> = Record<string, string>,
> {
  request: Request;
  env: Env;
  params: Params;
  waitUntil(promise: Promise<unknown>): void;
  passThroughOnException(): void;
  next(input?: Request | string, init?: RequestInit): Promise<Response>;
}

export type PagesFunction<Env = CloudflarePagesEnv> = (
  context: PagesEventContext<Env>
) => Response | Promise<Response>;
