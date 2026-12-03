import React from 'react';
import type { Lang } from '../utils/siteRouter';
import { InquiryForm, type InquirySuccessPayload } from './InquiryForm';
import { resolveMediaUrl } from '../utils/mediaResolver';

interface InquiryPageProps {
  lang: Lang;
  onInquirySuccess: (payload: InquirySuccessPayload) => void;
}

export const InquiryPage: React.FC<InquiryPageProps> = ({
  lang,
  onInquirySuccess,
}) => {
  return (
    <main id="main" className="w-full max-w-[1290px] mx-auto px-6 py-10 md:py-16">
      <article className="bg-white p-6 md:p-10 shadow-[0_15px_15px_-10px_rgba(0,0,0,0.05)]">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
          {/* Left: Form */}
          <InquiryForm
            lang={lang}
            source={lang === 'en' ? 'interested-en' : 'erdeklodes'}
            onSuccess={onInquirySuccess}
          />

          {/* Right: Portrait */}
          <div className="flex justify-center md:justify-start">
            <img
              src={resolveMediaUrl('/wp-content/uploads/2024/01/erdeklodes.jpg')}
              alt="Varga Zsófia"
              className="w-full max-w-[415px] h-auto object-cover"
            />
          </div>
        </div>
      </article>
    </main>
  );
};
