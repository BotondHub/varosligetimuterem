import type { Lang } from './siteRouter';

export interface InquirySubmissionInput {
  name: string;
  email: string;
  phone?: string;
  message: string;
  lang: Lang;
  source: string;
  serviceName?: string;
  pagePath?: string;
  pageUrl?: string;
  website?: string;
  formLoadedAt?: number;
  extraFields?: Record<string, string>;
}

export interface InquirySubmissionResponse {
  inquiryId: string;
  accessToken: string;
  serviceName?: string;
}

export class InquirySubmitError extends Error {
  readonly code?: string;
  readonly status?: number;

  constructor(message: string, code?: string, status?: number) {
    super(message);
    this.name = 'InquirySubmitError';
    this.code = code;
    this.status = status;
  }
}

export async function submitInquiryForm(
  input: InquirySubmissionInput
): Promise<InquirySubmissionResponse> {
  const isEn = input.lang === 'en';
  const pagePath =
    input.pagePath ??
    (typeof window !== 'undefined' ? window.location.pathname : undefined);
  const pageUrl =
    input.pageUrl ??
    (typeof window !== 'undefined' ? window.location.href : undefined);

  let res: Response;
  try {
    res = await fetch('/api/inquiry', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'fetch',
      },
      credentials: 'same-origin',
      body: JSON.stringify({
        name: input.name,
        email: input.email,
        phone: input.phone,
        message: input.message,
        lang: input.lang,
        source: input.source,
        serviceName: input.serviceName,
        pagePath,
        pageUrl,
        website: input.website ?? '',
        formLoadedAt: input.formLoadedAt,
        extraFields: input.extraFields,
      }),
    });
  } catch {
    throw new InquirySubmitError(
      isEn
        ? 'Network error while sending your message. Please check your connection and try again.'
        : 'Hálózati hiba történt a küldés során. Kérjük, ellenőrizd a kapcsolatot és próbáld újra.',
      'NETWORK_ERROR'
    );
  }

  const body = (await res.json().catch(() => null)) as
    | {
        ok?: boolean;
        emailDelivered?: boolean;
        inquiryId?: string;
        accessToken?: string;
        code?: string;
        error?: string;
      }
    | null;

  if (
    !res.ok ||
    !body ||
    body.ok !== true ||
    body.emailDelivered !== true ||
    typeof body.inquiryId !== 'string' ||
    typeof body.accessToken !== 'string'
  ) {
    if (res.status === 429) {
      throw new InquirySubmitError(
        isEn
          ? 'Too many submissions in a short time. Please wait a few minutes and try again.'
          : 'Túl sok beküldés történt rövid idő alatt. Kérjük, várj néhány percet, majd próbáld újra.',
        'RATE_LIMITED',
        429
      );
    }
    const serverMessage =
      typeof body?.error === 'string' && body.error.trim()
        ? body.error.trim()
        : isEn
          ? 'Could not send your message right now. Please try again or email varosligetimuterem@gmail.com.'
          : 'Az üzenet elküldése jelenleg nem sikerült. Kérjük, próbáld újra vagy írj közvetlenül a varosligetimuterem@gmail.com címre.';
    throw new InquirySubmitError(serverMessage, body?.code, res.status);
  }

  return {
    inquiryId: body.inquiryId,
    accessToken: body.accessToken,
    serviceName: input.serviceName,
  };
}
