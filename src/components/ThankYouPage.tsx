import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { trackConversionEvent } from '../utils/analytics';

interface ThankYouPageProps {
  accessToken: string | null;
  onUnauthorized: () => void;
  onReturnHome: () => void;
}

interface VerifiedSessionData {
  inquiryId: string;
  serviceName: string | null;
}

export const ThankYouPage: React.FC<ThankYouPageProps> = ({
  accessToken,
  onUnauthorized,
  onReturnHome,
}) => {
  const [status, setStatus] = useState<'verifying' | 'authorized'>('verifying');
  const [verifiedData, setVerifiedData] = useState<VerifiedSessionData | null>(null);
  const trackedIdsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();

    async function verifyAccess() {
      try {
        const headers: Record<string, string> = {};
        if (accessToken) {
          headers.Authorization = `Bearer ${accessToken}`;
        }
        const res = await fetch('/api/thank-you-access', {
          method: 'GET',
          credentials: 'same-origin',
          headers,
          signal: controller.signal,
        });
        const data = await res.json().catch(() => null);
        if (cancelled) return;
        if (
          !res.ok ||
          !data ||
          data.authorized !== true ||
          typeof data.inquiryId !== 'string'
        ) {
          onUnauthorized();
          return;
        }
        setVerifiedData({
          inquiryId: data.inquiryId,
          serviceName: typeof data.serviceName === 'string' ? data.serviceName : null,
        });
        setStatus('authorized');
        if (!trackedIdsRef.current.has(data.inquiryId)) {
          trackedIdsRef.current.add(data.inquiryId);
          trackConversionEvent('thank_you_page_view', {
            inquiry_id: data.inquiryId,
            ...(typeof data.serviceName === 'string'
              ? { service: data.serviceName }
              : {}),
          });
        }
      } catch {
        if (!cancelled) {
          onUnauthorized();
        }
      }
    }

    verifyAccess();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [accessToken, onUnauthorized]);

  if (status !== 'authorized' || !verifiedData) {
    return (
      <main id="main" className="w-full max-w-[1290px] mx-auto px-6 py-12 md:py-20">
        <div className="bg-white p-8 md:p-14 shadow-[0_15px_15px_-10px_rgba(0,0,0,0.05)] max-w-[780px] mx-auto text-center">
          <p className="font-serif-body text-[20px] text-[#4a5568] m-0">
            Ellenőrzés folyamatban...
          </p>
        </div>
      </main>
    );
  }

  return (
    <main id="main" className="w-full max-w-[1290px] mx-auto px-6 py-10 md:py-16">
      <article className="bg-white p-8 md:p-14 shadow-[0_15px_15px_-10px_rgba(0,0,0,0.05)] border-t-4 border-t-[#1283c0] max-w-[780px] mx-auto text-center space-y-6">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-[#edf7fc] text-[#1283c0] rounded-full">
          <CheckCircle2 className="w-9 h-9" aria-hidden="true" />
        </div>

        <h2 className="font-heading font-bold text-[30px] md:text-[38px] leading-[1.2] text-[#1283c0] m-0">
          Köszönjük az érdeklődésed!
        </h2>

        <p className="font-serif-body text-[21px] leading-[1.55] text-[#3e3e3e] max-w-[620px] mx-auto m-0">
          Üzeneted sikeresen megérkezett hozzánk. Köszönjük, hogy felvetted velünk
          a kapcsolatot! Hamarosan jelentkezünk a megadott elérhetőségeiden.
        </p>

        <div className="pt-4">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onReturnHome();
            }}
            className="inline-block bg-[#ce0508] hover:bg-[#940507] text-white font-heading font-bold text-[18px] uppercase px-7 py-3 transition-colors"
          >
            Vissza a főoldalra
          </a>
        </div>
      </article>
    </main>
  );
};
