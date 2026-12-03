import React, { useEffect, useRef } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { trackConversionEvent } from '../utils/analytics';
import type { InquirySuccessPayload } from './InquiryForm';

interface ThankYouPageProps {
  lastInquiry?: InquirySuccessPayload | null;
  onReturnHome: () => void;
}

export const ThankYouPage: React.FC<ThankYouPageProps> = ({
  lastInquiry,
  onReturnHome,
}) => {
  const trackedIdsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (lastInquiry && !trackedIdsRef.current.has(lastInquiry.inquiryId)) {
      trackedIdsRef.current.add(lastInquiry.inquiryId);
      trackConversionEvent('thank_you_page_view', {
        inquiry_id: lastInquiry.inquiryId,
        ...(lastInquiry.serviceName ? { service: lastInquiry.serviceName } : {}),
      });
    }
  }, [lastInquiry]);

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
