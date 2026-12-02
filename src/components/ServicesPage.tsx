import React from 'react';
import { serviceNameToSlugPath } from '../data/landingPages';

export const SERVICES_LIST: readonly string[] = [
  'Rajztanfolyam felnőtteknek',
  'Rajztanítás gyerekeknek',
  'Művészetterápia gyerekeknek',
  'Rajztanulás gyerekeknek',
  '3D rajztanfolyam',
  'Rajzoktatás felnőtteknek',
  'Rajzszakkör gyerekeknek',
  'Képzőművészeti oktatás',
  'Műterem',
  'Rajzszakkör',
  'Festő workshop',
  'Rajziskola felnőtteknek',
  'Jobb agyféltekés rajztanfolyam felnőtteknek',
  'Rajziskola gyerekeknek',
  'Festészet oktatás',
  'Rajzoktatás gyerekeknek',
  'Művészetterápia Budapest',
  'Rajztanfolyam',
  'Rajztanfolyam gyerekeknek',
  'Jobb agyféltekés rajztanfolyam gyerekeknek',
  'Rajz workshop',
  'Alkotó workshop',
  'Jobb agyféltekés rajztanfolyam',
  'Kreatív élmény ajándék',
  'Rajziskola',
  'Rajztanulás',
  'Páros élményfestés',
  'Művészetterápia felnőtteknek',
];

interface ServicesPageProps {
  onNavigate?: (path: string) => void;
}

export const ServicesPage: React.FC<ServicesPageProps> = ({ onNavigate }) => {
  return (
    <main id="main" className="w-full max-w-[1290px] mx-auto px-6 py-10 md:py-16">
      <article className="bg-white p-6 md:p-10 shadow-[0_15px_15px_-10px_rgba(0,0,0,0.05)]">
        <h2 className="font-heading font-bold text-[28px] md:text-[34px] leading-[1.2] uppercase text-[#1283c0] pb-4 mb-8 border-b-2 border-[#0ea5b8]/30">
          SZOLGÁLTATÁSOK
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 md:gap-6">
          {SERVICES_LIST.map((serviceName, idx) => {
            const targetPath = serviceNameToSlugPath(serviceName);
            return (
              <a
                key={`${serviceName}-${idx}`}
                href={targetPath}
                onClick={(e) => {
                  if (onNavigate) {
                    e.preventDefault();
                    onNavigate(targetPath);
                  }
                }}
                className="bg-[#f7fafc] border border-[#1283c0]/20 border-t-4 border-t-[#1283c0] hover:border-t-[#0ea5b8] hover:bg-white hover:shadow-[0_12px_24px_-8px_rgba(18,131,192,0.18)] transition-all duration-200 p-6 flex items-center justify-center text-center min-h-[120px] no-underline cursor-pointer"
              >
                <h3 className="font-heading font-medium text-[19px] leading-[1.35] text-[#2d3748] m-0">
                  {serviceName}
                </h3>
              </a>
            );
          })}
        </div>
      </article>
    </main>
  );
};
