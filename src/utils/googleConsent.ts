import type { CookieConsentSelectionInput } from './cookieConsent';

export type GoogleConsentStatus = 'granted' | 'denied';

export interface GoogleConsentState {
  ad_storage: GoogleConsentStatus;
  ad_user_data: GoogleConsentStatus;
  ad_personalization: GoogleConsentStatus;
  analytics_storage: GoogleConsentStatus;
}

export interface GoogleConsentWindow {
  gtag?: (
    command: 'consent',
    action: 'default' | 'update',
    params: Partial<GoogleConsentState>
  ) => void;
}

export const DEFAULT_GOOGLE_CONSENT_STATE: Readonly<GoogleConsentState> = {
  ad_storage: 'denied',
  ad_user_data: 'denied',
  ad_personalization: 'denied',
  analytics_storage: 'denied',
};

export function mapCookieCategoriesToGoogleConsent(
  selection: CookieConsentSelectionInput
): GoogleConsentState {
  const adStatus: GoogleConsentStatus = selection.marketing
    ? 'granted'
    : 'denied';
  const analyticsStatus: GoogleConsentStatus = selection.statistics
    ? 'granted'
    : 'denied';

  return {
    ad_storage: adStatus,
    ad_user_data: adStatus,
    ad_personalization: adStatus,
    analytics_storage: analyticsStatus,
  };
}

/**
 * Dispatches an immediate Google Consent Mode v2 update to gtag()
 * whenever a visitor selects, changes, or revokes cookie categories.
 */
export function updateGoogleConsentMode(
  selection: CookieConsentSelectionInput,
  options: { win?: GoogleConsentWindow } = {}
): GoogleConsentState {
  const state = mapCookieCategoriesToGoogleConsent(selection);
  const win =
    options.win ??
    (typeof window !== 'undefined'
      ? (window as unknown as GoogleConsentWindow)
      : undefined);

  if (win && typeof win.gtag === 'function') {
    try {
      win.gtag('consent', 'update', state);
    } catch {
      // Never allow consent signaling errors to disrupt site operation
    }
  }

  return state;
}
