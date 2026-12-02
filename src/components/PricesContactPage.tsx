import React from 'react';
import type { Lang } from '../utils/siteRouter';
import { InquiryForm, type InquirySuccessPayload } from './InquiryForm';

interface PricesContactPageProps {
  lang: Lang;
  onInquirySuccess: (payload: InquirySuccessPayload) => void;
}

export const PricesContactPage: React.FC<PricesContactPageProps> = ({
  lang,
  onInquirySuccess,
}) => {
  const isEn = lang === 'en';

  return (
    <main id="main" className="w-full max-w-[1290px] mx-auto px-6 py-10 md:py-16">
      <article className="bg-white p-6 md:p-10 shadow-[0_15px_15px_-10px_rgba(0,0,0,0.05)]">
        <div className="space-y-8">
          {/* Address & Hours */}
          <div className="font-serif-body text-[21px] leading-[1.5] text-[#3e3e3e] space-y-4">
            <p>
              <strong>{isEn ? 'Address:' : 'Címünk:'}</strong> Budapest XIV.ker.
              Abonyi utca 8.
            </p>
            <p>
              {isEn
                ? 'People can work in the studio on Thursday, Friday and Saturday from 14:00 to 21:00. Everyone can use these hours freely — turn up and leave when they want.'
                : 'A műteremben dolgozni csütörtök, péntek, szombat délután 14 órától este 21 óráig lehet. Mindenki saját igénye szerint használja ki a rendelkezésre álló időt.'}
            </p>
          </div>

          {/* 2-Column Pricing Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-[#f6f5f0] p-6 md:p-8 flex flex-col justify-between min-h-[210px]">
              <div>
                <h3 className="font-heading font-normal text-[24px] text-[#3e3e3e] mb-2">
                  {isEn ? '1 session' : '1 alkalom'}
                </h3>
                <p className="font-serif-body italic text-[20px] text-[#3e3e3e]">
                  {isEn
                    ? 'this could mean a whole day'
                    : 'amely akár az egész délutánt – estét magába foglalja'}
                </p>
              </div>
              <div className="mt-8">
                <h3 className="font-heading font-normal text-[24px] text-[#3e3e3e] tabular-nums mb-1">
                  10 000 Ft
                </h3>
                {!isEn && (
                  <p className="font-serif-body text-[19px] text-[#3e3e3e]">
                    színes anyagok használata 1000,-2000-HUF
                  </p>
                )}
              </div>
            </div>

            <div className="bg-[#f6f5f0] p-6 md:p-8 flex flex-col justify-between min-h-[210px]">
              <div>
                <h3 className="font-heading font-normal text-[24px] text-[#3e3e3e] mb-2">
                  {isEn ? '10 session' : '10 alkalom – bérlet'}
                </h3>
                <p className="font-serif-body italic text-[20px] text-[#3e3e3e]">
                  {isEn
                    ? 'sessions cannot be lost, as the pass is valid for an unlimited period'
                    : 'az alkalmakat nem lehet elveszíteni, azaz végtelen időre szól'}
                </p>
              </div>
              <div className="mt-8">
                <h3 className="font-heading font-normal text-[24px] text-[#3e3e3e] tabular-nums">
                  85 000 Ft
                </h3>
              </div>
            </div>
          </div>

          <hr className="border-0 border-t border-[#3e3e3e]" />

          {/* Shared Inquiry Form */}
          <div className="max-w-[590px]">
            <InquiryForm
              lang={lang}
              source={isEn ? 'prices-contact-en' : 'arak-elerhetosegek'}
              onSuccess={onInquirySuccess}
            />
          </div>

          <hr className="border-0 border-t border-[#3e3e3e]" />

          {/* Booking & Contact */}
          <div className="font-serif-body text-[21px] leading-[1.5] text-[#3e3e3e] space-y-4">
            <p>
              {isEn
                ? 'Let me know on your arrival before 14:00 o’clock on the day, at the latest.'
                : 'Bejelentkezni legkésőbb aznap 14 óráig lehet:'}
            </p>
            <p className="text-[24px] leading-[1.5]">
              <a
                href="tel:+36209461581"
                className="text-[#1283c0] hover:underline block w-fit"
              >
                +36 20 9461 581
              </a>
              <a
                href="mailto:varosligetimuterem@gmail.com"
                className="text-[#d80004] hover:underline block w-fit"
              >
                varosligetimuterem@gmail.com
              </a>
            </p>
          </div>
        </div>
      </article>
    </main>
  );
};
