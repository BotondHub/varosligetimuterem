import React from 'react';
import { resolveMediaUrl } from '../utils/mediaResolver';

interface LandingHeaderProps {
  ctaLabel: string;
  onCtaClick: () => void;
  onNavigate: (path: string) => void;
}

export const LandingHeader: React.FC<LandingHeaderProps> = ({
  ctaLabel,
  onCtaClick,
  onNavigate,
}) => {
  const handleHomeClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    onNavigate('/');
  };

  return (
    <header
      id="masthead"
      className="site-header absolute top-0 left-0 right-0 z-40 bg-transparent"
      role="banner"
    >
      {/* Desktop Landing Header: Logo + Single Conversion CTA (Zero Nav Distractions) */}
      <div className="hidden lg:block w-full px-5 pt-5">
        <div className="max-w-[1290px] mx-auto flex items-center justify-between min-h-[72px]">
          <a
            href="/"
            onClick={handleHomeClick}
            aria-label="Városligeti Nyitott Műterem"
            className="inline-flex items-center shrink-0"
          >
            <img
              src={resolveMediaUrl('/wp-content/uploads/2024/01/logo.png')}
              alt="Városligeti Nyitott Műterem"
              className="max-w-[360px] h-auto max-h-[72px] object-contain"
            />
          </a>

          <div className="flex items-center gap-4">
            <a
              href="tel:+36209461581"
              className="font-heading font-medium text-[16px] text-white hover:text-white/90 transition-colors hero-text-shadow whitespace-nowrap"
            >
              +36 20 9461 581
            </a>
            <button
              type="button"
              onClick={onCtaClick}
              className="bg-[#ce0508] hover:bg-[#940507] text-white font-heading font-bold text-[16px] leading-[1.3] px-5 py-2.5 uppercase transition-colors whitespace-nowrap shrink-0 shadow-[0_10px_20px_-6px_rgba(0,0,0,0.28)] cursor-pointer"
            >
              {ctaLabel}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Landing Header: Logo + Compact Single CTA */}
      <div className="lg:hidden relative w-full px-4 pt-3 pb-2 flex items-center justify-between gap-2 min-h-[76px]">
        <a
          href="/"
          onClick={handleHomeClick}
          aria-label="Városligeti Nyitott Műterem"
          className="inline-block shrink-0"
        >
          <img
            src={resolveMediaUrl('/wp-content/uploads/2024/01/mobil-logo.png')}
            alt="Városligeti Nyitott Műterem"
            className="w-[175px] max-w-[52vw] h-auto object-contain"
          />
        </a>

        <button
          type="button"
          onClick={onCtaClick}
          className="bg-[#ce0508] hover:bg-[#940507] text-white font-heading font-bold text-[12px] sm:text-[13px] uppercase px-3 py-2 transition-colors whitespace-nowrap shrink-0 shadow-sm cursor-pointer"
        >
          {ctaLabel}
        </button>
      </div>
    </header>
  );
};
