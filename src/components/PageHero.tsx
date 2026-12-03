import React from 'react';
import type { BreadcrumbItem } from '../utils/siteRouter';
import { resolveMediaUrl } from '../utils/mediaResolver';

interface PageHeroProps {
  title: string;
  heroBg: string;
  breadcrumbs: BreadcrumbItem[];
  onNavigate: (path: string) => void;
  overlayClassName?: string;
  bgPositionClassName?: string;
}

export const PageHero: React.FC<PageHeroProps> = ({
  title,
  heroBg,
  breadcrumbs,
  onNavigate,
  overlayClassName,
  bgPositionClassName,
}) => {
  const scrollToMain = () => {
    const mainEl = document.getElementById('main');
    if (mainEl) {
      mainEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const resolvedHeroBg = resolveMediaUrl(
    heroBg || '/wp-content/uploads/2024/01/1920w_1080h_7-1.jpg'
  );

  return (
    <>
      {/* Full-viewport Hero Banner */}
      <section
        className={`relative w-full min-h-screen flex items-center justify-center bg-cover ${bgPositionClassName || 'bg-center'} bg-no-repeat`}
        style={{
          backgroundImage: `url("${resolvedHeroBg}")`,
        }}
      >
        {overlayClassName && (
          <div
            className={`absolute inset-0 pointer-events-none ${overlayClassName}`}
            aria-hidden="true"
          />
        )}
        <div className="relative z-10 w-full max-w-[1290px] mx-auto px-6 pt-24 pb-16 text-center">
          <h1 className="font-heading font-bold text-[36px] md:text-[50px] lg:text-[75px] leading-[1.15] uppercase text-white hero-text-shadow m-0">
            {title}
          </h1>
        </div>

        {/* Bottom Triple-Chevron Scroll Indicator */}
        <button
          type="button"
          onClick={scrollToMain}
          aria-label="Scroll to content"
          className="absolute bottom-7 left-1/2 -translate-x-1/2 z-10 p-2 bg-transparent text-white hover:opacity-80 transition-opacity cursor-pointer"
        >
          <svg
            viewBox="0 0 24 24"
            className="w-9 h-9 drop-shadow"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <polyline points="6 5 12 10 18 5" />
            <polyline points="6 11 12 16 18 11" />
            <polyline points="6 17 12 22 18 17" />
          </svg>
        </button>
      </section>

      {/* Breadcrumbs Row */}
      <div className="w-full max-w-[1290px] mx-auto px-6 pt-6 pb-2">
        <nav
          aria-label="Breadcrumb"
          className="font-heading text-[14px] uppercase tracking-normal flex flex-wrap items-center gap-1.5"
        >
          {breadcrumbs.map((crumb, idx) => (
            <React.Fragment key={`${crumb.label}-${idx}`}>
              {idx > 0 && (
                <span className="text-[#898989]" aria-hidden="true">
                  •
                </span>
              )}
              {crumb.path ? (
                <a
                  href={crumb.path}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(crumb.path!);
                  }}
                  className="text-[#898989] hover:text-[#1084c0] transition-colors"
                >
                  {crumb.label}
                </a>
              ) : (
                <span className="text-[#1084c0]">{crumb.label}</span>
              )}
            </React.Fragment>
          ))}
        </nav>
      </div>
    </>
  );
};
