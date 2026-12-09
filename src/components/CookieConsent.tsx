import React, { useEffect, useId, useState } from 'react';
import { X } from 'lucide-react';
import type {
  CookieConsentRecord,
  CookieConsentSelectionInput,
} from '../utils/cookieConsent';

interface CookieConsentProps {
  consent: CookieConsentRecord | null;
  settingsOpen: boolean;
  onOpenSettings: () => void;
  onCloseSettings: () => void;
  onSaveConsent: (selection: CookieConsentSelectionInput) => void;
  onNavigate: (path: string) => void;
}

export const CookieConsent: React.FC<CookieConsentProps> = ({
  consent,
  settingsOpen,
  onOpenSettings,
  onCloseSettings,
  onSaveConsent,
  onNavigate,
}) => {
  const modalTitleId = useId();
  const bannerTitleId = useId();
  const [statisticsEnabled, setStatisticsEnabled] = useState<boolean>(false);
  const [marketingEnabled, setMarketingEnabled] = useState<boolean>(false);

  // Sync draft toggle switches whenever the customization modal opens
  useEffect(() => {
    if (settingsOpen) {
      setStatisticsEnabled(consent?.categories.statistics ?? false);
      setMarketingEnabled(consent?.categories.marketing ?? false);
    }
  }, [settingsOpen, consent]);

  // Allow closing the customization modal via Escape key
  useEffect(() => {
    if (!settingsOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCloseSettings();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [settingsOpen, onCloseSettings]);

  const handleAcceptAll = () => {
    onSaveConsent({ statistics: true, marketing: true });
  };

  const handleOnlyNecessary = () => {
    onSaveConsent({ statistics: false, marketing: false });
  };

  const handleSaveCustom = () => {
    onSaveConsent({
      statistics: statisticsEnabled,
      marketing: marketingEnabled,
    });
  };

  const handlePrivacyClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    if (settingsOpen) {
      onCloseSettings();
    }
    onNavigate('/adatvedelmi-nyilatkozat/');
  };

  const showBanner = consent === null && !settingsOpen;

  if (!showBanner && !settingsOpen) {
    return null;
  }

  return (
    <>
      {showBanner && (
        <aside
          role="region"
          aria-labelledby={bannerTitleId}
          aria-label="Sütibeállítások"
          className="fixed bottom-3 inset-x-3 sm:bottom-5 sm:inset-x-5 z-50 pointer-events-none"
        >
          <div className="pointer-events-auto max-w-[980px] mx-auto bg-white border border-[#d8d5cc] shadow-[0_18px_42px_-14px_rgba(26,32,44,0.24)] px-5 py-4 sm:px-6 sm:py-5">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 lg:gap-6">
              <div className="space-y-1.5 max-w-[560px]">
                <h2
                  id={bannerTitleId}
                  className="font-heading font-bold text-[16px] text-[#2d3748] leading-snug m-0"
                >
                  Sütibeállítások
                </h2>
                <p className="font-heading text-[14px] leading-[1.55] text-[#4a5568] m-0">
                  A weboldal sütiket használ a megfelelő működéshez és –
                  hozzájárulásod esetén – a látogatottság és hirdetéseink
                  eredményességének méréséhez. Te döntöd el, milyen sütiket
                  engedélyezel.{' '}
                  <a
                    href="/adatvedelmi-nyilatkozat/"
                    onClick={handlePrivacyClick}
                    className="text-[#1283c0] hover:underline whitespace-nowrap"
                  >
                    Adatvédelmi tájékoztató
                  </a>
                </p>
              </div>

              <div className="flex flex-col sm:flex-row sm:flex-wrap lg:flex-nowrap items-stretch sm:items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={handleAcceptAll}
                  className="bg-[#ce0508] hover:bg-[#940507] text-white font-heading font-bold text-[14px] leading-tight px-5 py-2.5 min-h-[44px] transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1283c0]"
                >
                  Összes süti elfogadása
                </button>
                <button
                  type="button"
                  onClick={handleOnlyNecessary}
                  className="bg-[#f8f7f4] hover:bg-[#edf2f7] text-[#2d3748] border border-[#cbd5e0] font-heading font-medium text-[14px] leading-tight px-4 py-2.5 min-h-[44px] transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1283c0]"
                >
                  Csak szükséges sütik
                </button>
                <button
                  type="button"
                  onClick={onOpenSettings}
                  className="bg-white hover:bg-[#f8f7f4] text-[#1283c0] border border-[#1283c0]/40 hover:border-[#1283c0] font-heading font-medium text-[14px] leading-tight px-4 py-2.5 min-h-[44px] transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1283c0]"
                >
                  Beállítások testreszabása
                </button>
              </div>
            </div>
          </div>
        </aside>
      )}

      {settingsOpen && (
        <div
          className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[#1a202c]/45 backdrop-blur-[2px]"
          onClick={onCloseSettings}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={modalTitleId}
            onClick={(e) => e.stopPropagation()}
            className="w-full sm:max-w-[580px] max-h-[90vh] flex flex-col bg-white border border-[#d8d5cc] shadow-[0_24px_60px_-16px_rgba(26,32,44,0.32)] overflow-hidden"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between gap-4 px-5 py-4 sm:px-6 bg-[#f8f7f4] border-b border-[#e5e2d9]">
              <div>
                <h2
                  id={modalTitleId}
                  className="font-heading font-bold text-[18px] text-[#2d3748] leading-snug m-0"
                >
                  Cookie beállítások
                </h2>
                <p className="font-heading text-[13px] text-[#4a5568] mt-0.5 m-0">
                  Városligeti Nyitott Műterem
                </p>
              </div>
              <button
                type="button"
                onClick={onCloseSettings}
                aria-label="Beállítások bezárása"
                className="w-11 h-11 flex items-center justify-center text-[#4a5568] hover:text-[#2d3748] hover:bg-[#edf2f7] transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1283c0]"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="px-5 py-4 sm:px-6 sm:py-5 overflow-y-auto space-y-4">
              <p className="font-heading text-[14px] leading-[1.55] text-[#4a5568] m-0">
                Alább kategóriánként szabályozhatod, mely sütik működéséhez
                járulsz hozzá. Döntésedet bármikor módosíthatod vagy
                visszavonhatod a láblécben található „Cookie beállítások”
                hivatkozásra kattintva.{' '}
                <a
                  href="/adatvedelmi-nyilatkozat/"
                  onClick={handlePrivacyClick}
                  className="text-[#1283c0] hover:underline"
                >
                  Adatvédelmi tájékoztató
                </a>
              </p>

              <div className="divide-y divide-[#edf2f7] border-t border-b border-[#edf2f7]">
                {/* 1. Necessary */}
                <div className="py-4 flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-baseline gap-2.5 flex-wrap">
                      <h3 className="font-heading font-bold text-[15px] text-[#2d3748] m-0">
                        Szükséges sütik
                      </h3>
                      <span className="font-heading text-[12px] font-medium text-[#4a5568]">
                        Mindig aktív
                      </span>
                    </div>
                    <p className="font-heading text-[13px] leading-[1.5] text-[#4a5568] m-0">
                      Ezek biztosítják a weboldal alapvető működését, a
                      biztonságos űrlapküldést és a sütibeállításaid
                      megjegyzését. Ezek a sütik nem kapcsolhatók ki.
                    </p>
                  </div>
                  <div className="pt-0.5 shrink-0">
                    <button
                      type="button"
                      role="switch"
                      aria-checked="true"
                      aria-label="Szükséges sütik mindig aktívak"
                      disabled
                      className="relative inline-flex h-6 w-11 items-center rounded-full bg-[#1283c0]/55 cursor-not-allowed"
                    >
                      <span className="inline-block h-4 w-4 translate-x-6 rounded-full bg-white shadow-sm" />
                    </button>
                  </div>
                </div>

                {/* 2. Statistics */}
                <div className="py-4 flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-baseline gap-2.5 flex-wrap">
                      <h3 className="font-heading font-bold text-[15px] text-[#2d3748] m-0">
                        Statisztikai sütik
                      </h3>
                      <span className="font-heading text-[12px] text-[#718096]">
                        {statisticsEnabled ? 'Engedélyezve' : 'Kikapcsolva'}
                      </span>
                    </div>
                    <p className="font-heading text-[13px] leading-[1.5] text-[#4a5568] m-0">
                      Segítenek megérteni, hogyan használják a látogatók a
                      weboldalt, hogy tovább fejleszthessük tartalmainkat és
                      tájékoztatásunkat.
                    </p>
                  </div>
                  <div className="pt-0.5 shrink-0">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={statisticsEnabled}
                      aria-label="Statisztikai sütik engedélyezése"
                      onClick={() => setStatisticsEnabled((prev) => !prev)}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1283c0] ${
                        statisticsEnabled ? 'bg-[#1283c0]' : 'bg-[#cbd5e0]'
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 rounded-full bg-white shadow-sm transition-transform ${
                          statisticsEnabled ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </div>
                </div>

                {/* 3. Marketing */}
                <div className="py-4 flex items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-baseline gap-2.5 flex-wrap">
                      <h3 className="font-heading font-bold text-[15px] text-[#2d3748] m-0">
                        Marketing sütik
                      </h3>
                      <span className="font-heading text-[12px] text-[#718096]">
                        {marketingEnabled ? 'Engedélyezve' : 'Kikapcsolva'}
                      </span>
                    </div>
                    <p className="font-heading text-[13px] leading-[1.5] text-[#4a5568] m-0">
                      Ide tartozik a Meta Pixel és a hirdetési célú mérés.
                      Hozzájárulásoddal segítesz felmérni hirdetéseink
                      eredményességét és relevánsabb tájékoztatást nyújtani
                      foglalkozásainkról.
                    </p>
                  </div>
                  <div className="pt-0.5 shrink-0">
                    <button
                      type="button"
                      role="switch"
                      aria-checked={marketingEnabled}
                      aria-label="Marketing sütik engedélyezése"
                      onClick={() => setMarketingEnabled((prev) => !prev)}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1283c0] ${
                        marketingEnabled ? 'bg-[#1283c0]' : 'bg-[#cbd5e0]'
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 rounded-full bg-white shadow-sm transition-transform ${
                          marketingEnabled ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-5 py-4 sm:px-6 bg-[#f8f7f4] border-t border-[#e5e2d9] flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-2.5">
              <button
                type="button"
                onClick={handleOnlyNecessary}
                className="bg-white hover:bg-[#edf2f7] text-[#2d3748] border border-[#cbd5e0] font-heading font-medium text-[14px] leading-tight px-4 py-2.5 min-h-[44px] transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1283c0]"
              >
                Csak szükséges sütik
              </button>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleSaveCustom}
                  className="bg-[#1283c0] hover:bg-[#0d6c9f] text-white font-heading font-bold text-[14px] leading-tight px-4 py-2.5 min-h-[44px] transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1283c0]"
                >
                  Beállítások mentése
                </button>
                <button
                  type="button"
                  onClick={handleAcceptAll}
                  className="bg-[#ce0508] hover:bg-[#940507] text-white font-heading font-bold text-[14px] leading-tight px-4 py-2.5 min-h-[44px] transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1283c0]"
                >
                  Összes elfogadása
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
