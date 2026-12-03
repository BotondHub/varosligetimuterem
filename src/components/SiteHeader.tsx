import React, { useState } from 'react';
import { ChevronDown, Menu, X } from 'lucide-react';
import { HEADER_CONFIG } from '../data/siteNavigation';
import { getAlternateLanguagePath, type Lang } from '../utils/siteRouter';
import { resolveMediaUrl } from '../utils/mediaResolver';

interface SiteHeaderProps {
  currentPath: string;
  lang: Lang;
  onNavigate: (path: string) => void;
}

export const SiteHeader: React.FC<SiteHeaderProps> = ({
  currentPath,
  lang,
  onNavigate,
}) => {
  const cfg = HEADER_CONFIG[lang];
  const altLangPath = getAlternateLanguagePath(currentPath);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [expandedMobile, setExpandedMobile] = useState<string | null>(null);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);

  const handleNav = (e: React.MouseEvent, path: string) => {
    e.preventDefault();
    setMobileOpen(false);
    setOpenDropdown(null);
    onNavigate(path);
  };

  const logoSrc = resolveMediaUrl(
    lang === 'en'
      ? '/wp-content/uploads/2024/01/logo_en.png'
      : '/wp-content/uploads/2024/01/logo.png'
  );

  return (
    <>
      <header
        id="masthead"
        className="site-header absolute top-0 left-0 right-0 z-40 bg-transparent"
        role="banner"
      >
        {/* Desktop Header */}
        <div className="hidden lg:block w-full">
          {/* Top Row */}
          <div className="w-full px-5 pt-5">
            <div className="max-w-[1290px] mx-auto flex items-center justify-between min-h-[72px]">
              {/* Left: Brand Logo */}
              <a
                href={cfg.homePath}
                onClick={(e) => handleNav(e, cfg.homePath)}
                className="inline-block shrink-0"
                aria-label={cfg.logoAlt}
              >
                <img
                  src={logoSrc}
                  alt={cfg.logoAlt}
                  className="max-w-[360px] h-auto max-h-[72px] object-contain"
                />
              </a>

              {/* Right: Home icon + Interested CTA + Secondary Nav + Lang switch */}
              <div className="flex items-center gap-4">
                <a
                  href={cfg.homePath}
                  onClick={(e) => handleNav(e, cfg.homePath)}
                  aria-label={lang === 'en' ? 'Home' : 'Főoldal'}
                  className="inline-flex items-center justify-center p-1 hover:opacity-80 transition-opacity"
                >
                  <img
                    src={resolveMediaUrl('/wp-content/uploads/2024/01/home.png')}
                    alt=""
                    className="w-[33px] h-[28px] object-contain"
                  />
                </a>

                <a
                  href={cfg.interestedPath}
                  onClick={(e) => handleNav(e, cfg.interestedPath)}
                  className="bg-[#ce0508] hover:bg-[#940507] text-white font-serif-body italic font-normal text-[18px] leading-[28.8px] px-[15px] pt-[5px] pb-[6px] uppercase transition-colors whitespace-nowrap shrink-0 shadow-none hover:shadow-[0_15px_25px_-7px_rgba(0,0,0,0.1)]"
                >
                  {cfg.interestedLabel}
                </a>

                <nav aria-label="Secondary Navigation" className="relative">
                  <ul className="flex items-center gap-1 list-none m-0 p-0">
                    <li
                      className="relative"
                      onMouseEnter={() => setOpenDropdown('secondary')}
                      onMouseLeave={() => setOpenDropdown(null)}
                    >
                      <div className="flex items-center">
                        <a
                          href={cfg.secondary.path}
                          onClick={(e) => handleNav(e, cfg.secondary.path)}
                          className="font-serif-body italic text-[18px] text-white hover:text-white/90 px-2.5 py-2 inline-flex items-center gap-1 whitespace-nowrap"
                        >
                          <span>{cfg.secondary.label}</span>
                          <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                        </a>
                      </div>
                      {openDropdown === 'secondary' && cfg.secondary.children && (
                        <ul className="absolute right-0 top-full min-w-[280px] bg-[#1283c0] shadow-[0_2px_13px_0_rgba(0,0,0,0.1)] list-none m-0 p-0 z-50">
                          {cfg.secondary.children.map((sub) => (
                            <li key={sub.path}>
                              <a
                                href={sub.path}
                                onClick={(e) => handleNav(e, sub.path)}
                                className="block font-heading text-[15px] uppercase text-[#F7FAFC] hover:text-white hover:bg-[#027bb9] px-4 py-2.5 whitespace-nowrap transition-colors"
                              >
                                {sub.label}
                              </a>
                            </li>
                          ))}
                        </ul>
                      )}
                    </li>
                    <li>
                      <a
                        href={altLangPath}
                        onClick={(e) => handleNav(e, altLangPath)}
                        className="font-serif-body italic text-[18px] text-white hover:text-white/90 px-2.5 py-2 inline-block whitespace-nowrap"
                      >
                        {cfg.langSwitchLabel}
                      </a>
                    </li>
                  </ul>
                </nav>
              </div>
            </div>
          </div>

          {/* Main Navigation Row */}
          <div className="w-full px-5">
            <div className="max-w-[1290px] mx-auto flex items-center justify-end min-h-[80px]">
              <nav aria-label="Primary Navigation">
                <ul className="flex items-center gap-1 list-none m-0 p-0">
                  {cfg.primary.map((item) => {
                    const hasChildren = Boolean(item.children?.length);
                    return (
                      <li
                        key={item.path}
                        className="relative"
                        onMouseEnter={() =>
                          hasChildren && setOpenDropdown(item.path)
                        }
                        onMouseLeave={() =>
                          hasChildren && setOpenDropdown(null)
                        }
                      >
                        <a
                          href={item.path}
                          onClick={(e) => handleNav(e, item.path)}
                          className="font-heading font-bold text-[17px] uppercase text-white hover:text-white/90 px-[10.2px] py-[10.2px] inline-flex items-center gap-1 whitespace-nowrap"
                        >
                          <span>{item.label}</span>
                          {hasChildren && (
                            <ChevronDown
                              className="w-4 h-4"
                              aria-hidden="true"
                            />
                          )}
                        </a>
                        {hasChildren && openDropdown === item.path && (
                          <ul className="absolute left-0 top-full min-w-[300px] bg-[#1283c0] shadow-[0_2px_13px_0_rgba(0,0,0,0.1)] list-none m-0 p-0 z-50">
                            {item.children!.map((sub) => (
                              <li key={sub.path}>
                                <a
                                  href={sub.path}
                                  onClick={(e) => handleNav(e, sub.path)}
                                  className="block font-heading text-[15px] uppercase text-[#F7FAFC] hover:text-white hover:bg-[#027bb9] px-4 py-2.5 whitespace-nowrap transition-colors"
                                >
                                  {sub.label}
                                </a>
                              </li>
                            ))}
                          </ul>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </nav>
            </div>
          </div>
        </div>

        {/* Mobile Header */}
        <div className="lg:hidden relative w-full px-4 pt-3 pb-1 flex items-center justify-center min-h-[86px]">
          <a
            href={cfg.homePath}
            onClick={(e) => handleNav(e, cfg.homePath)}
            className="inline-block"
            aria-label={cfg.logoAlt}
          >
            <img
              src={resolveMediaUrl('/wp-content/uploads/2024/01/mobil-logo.png')}
              alt={cfg.logoAlt}
              className="w-[222px] max-w-[68vw] h-auto object-contain"
            />
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label={lang === 'en' ? 'Open menu' : 'Menü megnyitása'}
            className="absolute right-3 top-5 p-2 text-white bg-transparent hover:bg-white/10 transition-colors cursor-pointer"
          >
            <Menu className="w-8 h-8" />
          </button>
        </div>
      </header>

      {/* Mobile Slide-Out Drawer */}
      {mobileOpen && (
        <div
          id="mobile-drawer"
          className="fixed inset-0 z-50 flex justify-end bg-black/50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label={lang === 'en' ? 'Mobile Navigation' : 'Mobil menü'}
        >
          <div className="w-full max-w-[340px] h-full bg-[#1283c0] text-white overflow-y-auto flex flex-col">
            <div className="flex items-center justify-end p-4 border-b border-white/15">
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label={lang === 'en' ? 'Close menu' : 'Menü bezárása'}
                className="p-2 text-white hover:bg-white/10"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            <nav className="flex-1 px-5 py-4" aria-label="Mobile Navigation">
              <ul className="list-none m-0 p-0">
                <li className="border-b border-white/15">
                  <a
                    href={cfg.homePath}
                    onClick={(e) => handleNav(e, cfg.homePath)}
                    className="block py-3.5 font-heading font-bold text-[15px] uppercase text-[#F7FAFC] hover:text-white"
                  >
                    {lang === 'en' ? 'Home' : 'Főoldal'}
                  </a>
                </li>

                <li className="border-b border-white/15 py-3">
                  <a
                    href={cfg.interestedPath}
                    onClick={(e) => handleNav(e, cfg.interestedPath)}
                    className="inline-block bg-[#ce0508] hover:bg-[#940507] text-white font-serif-body italic text-[16px] uppercase px-4 py-1.5"
                  >
                    {cfg.interestedLabel}
                  </a>
                </li>

                {cfg.primary.map((item) => {
                  const hasChildren = Boolean(item.children?.length);
                  const isOpen = expandedMobile === item.path;
                  return (
                    <li key={item.path} className="border-b border-white/15">
                      <div className="flex items-center justify-between">
                        <a
                          href={item.path}
                          onClick={(e) => handleNav(e, item.path)}
                          className="flex-1 py-3.5 font-heading font-bold text-[15px] uppercase text-[#F7FAFC] hover:text-white"
                        >
                          {item.label}
                        </a>
                        {hasChildren && (
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedMobile(isOpen ? null : item.path)
                            }
                            aria-expanded={isOpen}
                            aria-label={`${item.label} almenü`}
                            className="px-3 py-3 border-l border-white/15 text-white"
                          >
                            <ChevronDown
                              className={`w-4 h-4 transition-transform ${
                                isOpen ? 'rotate-180' : ''
                              }`}
                            />
                          </button>
                        )}
                      </div>
                      {hasChildren && isOpen && (
                        <ul className="list-none m-0 pl-4 pb-2">
                          {item.children!.map((sub) => (
                            <li key={sub.path} className="border-t border-white/10">
                              <a
                                href={sub.path}
                                onClick={(e) => handleNav(e, sub.path)}
                                className="block py-2.5 font-heading text-[14px] uppercase text-[#EDF2F7] hover:text-white"
                              >
                                {sub.label}
                              </a>
                            </li>
                          ))}
                        </ul>
                      )}
                    </li>
                  );
                })}

                {/* Secondary Varga Zsofia */}
                <li className="border-b border-white/15">
                  <div className="flex items-center justify-between">
                    <a
                      href={cfg.secondary.path}
                      onClick={(e) => handleNav(e, cfg.secondary.path)}
                      className="flex-1 py-3.5 font-heading font-bold text-[15px] uppercase text-[#F7FAFC] hover:text-white"
                    >
                      {cfg.secondary.label}
                    </a>
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedMobile(
                          expandedMobile === 'secondary' ? null : 'secondary'
                        )
                      }
                      aria-expanded={expandedMobile === 'secondary'}
                      aria-label="Varga Zsófia almenü"
                      className="px-3 py-3 border-l border-white/15 text-white"
                    >
                      <ChevronDown
                        className={`w-4 h-4 transition-transform ${
                          expandedMobile === 'secondary' ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                  </div>
                  {expandedMobile === 'secondary' &&
                    cfg.secondary.children && (
                      <ul className="list-none m-0 pl-4 pb-2">
                        {cfg.secondary.children.map((sub) => (
                          <li key={sub.path} className="border-t border-white/10">
                            <a
                              href={sub.path}
                              onClick={(e) => handleNav(e, sub.path)}
                              className="block py-2.5 font-heading text-[14px] uppercase text-[#EDF2F7] hover:text-white"
                            >
                              {sub.label}
                            </a>
                          </li>
                        ))}
                      </ul>
                    )}
                </li>

                <li>
                  <a
                    href={altLangPath}
                    onClick={(e) => handleNav(e, altLangPath)}
                    className="block py-3.5 font-serif-body italic text-[16px] text-white"
                  >
                    {lang === 'en' ? 'Magyar (hu)' : 'English (en)'}
                  </a>
                </li>
              </ul>
            </nav>
          </div>
        </div>
      )}
    </>
  );
};
