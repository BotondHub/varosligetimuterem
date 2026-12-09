import React, { useEffect, useState } from 'react';
import { ChevronUp } from 'lucide-react';
import { HEADER_CONFIG } from '../data/siteNavigation';
import type { Lang } from '../utils/siteRouter';

interface SiteFooterProps {
  lang: Lang;
  onNavigate: (path: string) => void;
  onOpenCookieSettings?: () => void;
}

export const SiteFooter: React.FC<SiteFooterProps> = ({
  lang,
  onNavigate,
  onOpenCookieSettings,
}) => {
  const cfg = HEADER_CONFIG[lang];
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 250);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleNav = (e: React.MouseEvent, path: string) => {
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <footer className="w-full">
      {/* Upper 5-column Directory Band (#f8f7f4) */}
      <div className="bg-[#f8f7f4] py-8 px-6">
        <div className="max-w-[1290px] mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
          {cfg.footerColumns.map((col, idx) => (
            <div key={col.headingPath} className="flex flex-col">
              <p className="mb-3 font-serif-body italic text-[21px] text-[#000000]">
                <a
                  href={col.headingPath}
                  onClick={(e) => handleNav(e, col.headingPath)}
                  className="text-[#000000] hover:text-[#1283c0] transition-colors"
                >
                  {col.heading}
                </a>
              </p>
              {col.links.length > 0 && (
                <div className="flex flex-col space-y-1.5 font-heading text-[16px] font-normal text-[#313131]">
                  {col.links.map((link) => (
                    <a
                      key={link.path}
                      href={link.path}
                      onClick={(e) => handleNav(e, link.path)}
                      className="text-[#313131] hover:text-[#1283c0] transition-colors leading-snug"
                    >
                      {link.label}
                    </a>
                  ))}
                </div>
              )}
              {idx === 4 && (
                <div className="mt-12 flex justify-end">
                  <a
                    href="https://hu-hu.facebook.com/varosligetinyitott.muterem"
                    target="_blank"
                    rel="noreferrer noopener"
                    aria-label="Facebook"
                    className="text-[#4e4e4e] hover:text-[#1283c0] transition-colors inline-flex items-center"
                  >
                    <svg
                      viewBox="0 0 320 512"
                      fill="currentColor"
                      className="w-[30px] h-[30px]"
                      aria-hidden="true"
                    >
                      <path d="M279.14 288l14.22-92.66h-88.91v-60.13c0-25.35 12.42-50.06 52.24-50.06h40.42V6.26S260.43 0 225.36 0c-73.22 0-121.08 44.38-121.08 124.72v70.62H22.89V288h81.39v224h100.17V288z" />
                    </svg>
                  </a>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Copyright Bar */}
      <div className="bg-white py-5 px-6">
        <div className="max-w-[1290px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-[14px] text-[#3e3e3e] font-serif-body">
          <div className="sm:w-1/2 sm:text-center">{cfg.copyright}</div>
          <div className="sm:w-1/2 sm:text-center flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
            <a
              href="/bemutatkozas/partnerek/"
              onClick={(e) => handleNav(e, '/bemutatkozas/partnerek/')}
              className="text-[#3e3e3e] hover:text-[#1283c0] transition-colors"
            >
              partnerek
            </a>
            {onOpenCookieSettings && (
              <>
                <span aria-hidden="true" className="text-[#a0aec0]">
                  ·
                </span>
                <button
                  type="button"
                  onClick={onOpenCookieSettings}
                  className="text-[#3e3e3e] hover:text-[#1283c0] transition-colors bg-transparent border-0 p-0 cursor-pointer font-serif-body text-[14px]"
                >
                  Cookie beállítások
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Scroll to Top Button */}
      {showTop && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          aria-label="Scroll to top"
          className="fixed bottom-[30px] right-[30px] z-30 w-10 h-10 flex items-center justify-center bg-[#EDF2F7]/75 hover:bg-[#EDF2F7] text-[#3e3e3e] transition-colors shadow-sm"
        >
          <ChevronUp className="w-5 h-5" />
        </button>
      )}
    </footer>
  );
};
