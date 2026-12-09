export const COOKIE_CONSENT_STORAGE_KEY = 'vnm_cookie_consent_v1';
export const COOKIE_CONSENT_VERSION = '1.0.0';
export const COOKIE_CONSENT_CHANGE_EVENT = 'vnm:cookie-consent-change';

export interface CookieConsentCategories {
  necessary: true;
  statistics: boolean;
  marketing: boolean;
}

export interface CookieConsentRecord {
  version: string;
  updatedAt: string;
  categories: CookieConsentCategories;
}

export interface CookieConsentSelectionInput {
  statistics: boolean;
  marketing: boolean;
}

export interface StorageLike {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
  removeItem: (key: string) => void;
}

type ConsentListener = (record: CookieConsentRecord | null) => void;

const listeners = new Set<ConsentListener>();
let memoryFallbackRecord: CookieConsentRecord | null = null;

function getDefaultStorage(): StorageLike | null {
  if (typeof window === 'undefined') {
    return null;
  }
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function isValidCookieConsentRecord(
  value: unknown
): value is CookieConsentRecord {
  if (!value || typeof value !== 'object') {
    return false;
  }
  const candidate = value as Partial<CookieConsentRecord>;
  if (
    candidate.version !== COOKIE_CONSENT_VERSION ||
    typeof candidate.updatedAt !== 'string' ||
    !candidate.updatedAt.trim() ||
    !candidate.categories ||
    typeof candidate.categories !== 'object'
  ) {
    return false;
  }

  const cats = candidate.categories as Partial<CookieConsentCategories>;
  return (
    cats.necessary === true &&
    typeof cats.statistics === 'boolean' &&
    typeof cats.marketing === 'boolean'
  );
}

export function readCookieConsent(
  storage: StorageLike | null = getDefaultStorage()
): CookieConsentRecord | null {
  if (storage) {
    try {
      const raw = storage.getItem(COOKIE_CONSENT_STORAGE_KEY);
      if (!raw) {
        return null;
      }
      const parsed: unknown = JSON.parse(raw);
      if (isValidCookieConsentRecord(parsed)) {
        return parsed;
      }
      return null;
    } catch {
      return memoryFallbackRecord;
    }
  }
  return memoryFallbackRecord;
}

export function saveCookieConsent(
  selection: CookieConsentSelectionInput,
  options: {
    storage?: StorageLike | null;
    now?: () => Date;
  } = {}
): CookieConsentRecord {
  const storage =
    options.storage !== undefined ? options.storage : getDefaultStorage();
  const now = options.now ?? (() => new Date());

  const record: CookieConsentRecord = {
    version: COOKIE_CONSENT_VERSION,
    updatedAt: now().toISOString(),
    categories: {
      necessary: true,
      statistics: Boolean(selection.statistics),
      marketing: Boolean(selection.marketing),
    },
  };

  memoryFallbackRecord = record;

  if (storage) {
    try {
      storage.setItem(COOKIE_CONSENT_STORAGE_KEY, JSON.stringify(record));
    } catch {
      // Keep in-memory fallback when localStorage is restricted
    }
  }

  for (const listener of listeners) {
    try {
      listener(record);
    } catch {
      // Isolate listener errors
    }
  }

  if (typeof window !== 'undefined' && typeof CustomEvent === 'function') {
    try {
      window.dispatchEvent(
        new CustomEvent<CookieConsentRecord>(COOKIE_CONSENT_CHANGE_EVENT, {
          detail: record,
        })
      );
    } catch {
      // Ignore event dispatch errors in restricted environments
    }
  }

  return record;
}

export function clearCookieConsentForTests(
  storage: StorageLike | null = getDefaultStorage()
): void {
  memoryFallbackRecord = null;
  if (storage) {
    try {
      storage.removeItem(COOKIE_CONSENT_STORAGE_KEY);
    } catch {
      // Ignore
    }
  }
  for (const listener of listeners) {
    try {
      listener(null);
    } catch {
      // Ignore
    }
  }
}

export function hasMarketingConsent(
  storage: StorageLike | null = getDefaultStorage()
): boolean {
  const record = readCookieConsent(storage);
  return Boolean(record?.categories.marketing);
}

export function hasStatisticsConsent(
  storage: StorageLike | null = getDefaultStorage()
): boolean {
  const record = readCookieConsent(storage);
  return Boolean(record?.categories.statistics);
}

export function subscribeCookieConsent(listener: ConsentListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
