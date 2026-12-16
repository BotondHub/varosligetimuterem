import React, { useEffect, useState } from 'react';
import rawSiteData from './data/siteData.json';
import type { SiteData } from './types/site';
import {
  detectLanguage,
  getBreadcrumbs,
  normalizePath,
} from './utils/siteRouter';
import { SiteHeader } from './components/SiteHeader';
import { SiteFooter } from './components/SiteFooter';
import { HomePage } from './components/HomePage';
import { PageHero } from './components/PageHero';
import { PricesContactPage } from './components/PricesContactPage';
import { InquiryPage } from './components/InquiryPage';
import { ArtsDirectoryPage } from './components/ArtsDirectoryPage';
import { GenericContentPage } from './components/GenericContentPage';
import { ServicesPage } from './components/ServicesPage';
import { ServiceLandingPage } from './components/ServiceLandingPage';
import { ThankYouPage } from './components/ThankYouPage';
import type { InquirySuccessPayload } from './components/InquiryForm';
import { findLandingPageByPath } from './data/landingPages';
import {
  consumePendingThankYouInquiry,
  redirectToThankYouPage,
  setRobotsNoIndex,
  updateDocumentSeo,
} from './utils/analytics';
import {
  readCookieConsent,
  saveCookieConsent,
  type CookieConsentRecord,
  type CookieConsentSelectionInput,
} from './utils/cookieConsent';
import {
  syncMetaPixelWithConsent,
  trackMetaPageView,
} from './utils/metaPixel';
import { updateGoogleConsentMode } from './utils/googleConsent';
import { CookieConsent } from './components/CookieConsent';

const siteData = rawSiteData as SiteData;

const SITE_ORIGIN = 'https://varosligetimuterem.hu';
const DEFAULT_HU_META_DESC =
  'Várunk mindenkit 1-100 éves korig Varga Zsófia műtermébe, ahol folyamatos személyre szóló segítség, útmutatás mellett lehet rajzolni és festeni.';
const DEFAULT_EN_META_DESC =
  'We welcome everyone aged 1-100 to Zsófia Varga studio in Budapest, with personal guidance in drawing and painting.';
const FOGLALKOZASOK_META_DESC =
  'Rajz- és festőfoglalkozások gyerekeknek és felnőtteknek a Városligeti Nyitott Műteremben: tanfolyamok, workshopok, művészetterápia és egyéni útmutatás.';

export default function App() {
  const [currentPath, setCurrentPath] = useState<string>(() =>
    normalizePath(window.location.pathname)
  );
  const [currentSearch, setCurrentSearch] = useState<string>(
    () => window.location.search
  );
  const [lastInquiry] = useState<InquirySuccessPayload | null>(() =>
    normalizePath(window.location.pathname) === '/koszonom/'
      ? consumePendingThankYouInquiry()
      : null
  );
  const [cookieConsent, setCookieConsent] = useState<CookieConsentRecord | null>(
    () => readCookieConsent()
  );
  const [cookieSettingsOpen, setCookieSettingsOpen] = useState(false);

  const currentPageUrl = `${currentPath}${currentSearch}`;
  const marketingGranted = Boolean(cookieConsent?.categories.marketing);

  // Synchronize Meta Pixel lifecycle with stored or updated marketing consent
  useEffect(() => {
    syncMetaPixelWithConsent(marketingGranted, currentPageUrl);
    // Intentionally triggered on consent status change; SPA transitions are tracked below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [marketingGranted]);

  // Track SPA route transitions without duplicating the initial PageView
  useEffect(() => {
    if (!marketingGranted) return;
    trackMetaPageView(currentPageUrl);
  }, [currentPageUrl, marketingGranted]);

  const handleSaveCookieConsent = (selection: CookieConsentSelectionInput) => {
    const saved = saveCookieConsent(selection);
    updateGoogleConsentMode(saved.categories);
    syncMetaPixelWithConsent(saved.categories.marketing, currentPageUrl);
    setCookieConsent(saved);
    setCookieSettingsOpen(false);
  };

  useEffect(() => {
    const onPopState = () => {
      setCurrentPath(normalizePath(window.location.pathname));
      setCurrentSearch(window.location.search);
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = (nextPath: string) => {
    const [pathOnly, queryPart] = nextPath.split('?');
    const normalized = normalizePath(pathOnly);
    const nextSearch = queryPart ? `?${queryPart}` : '';
    const fullUrl = `${normalized}${nextSearch}`;
    if (normalized !== currentPath || nextSearch !== currentSearch) {
      window.history.pushState({}, '', fullUrl);
      setCurrentPath(normalized);
      setCurrentSearch(nextSearch);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleInquirySuccess = (payload: InquirySuccessPayload) => {
    redirectToThankYouPage(payload);
  };

  const isThankYou = currentPath === '/koszonom/';
  const matchedLanding = isThankYou ? undefined : findLandingPageByPath(currentPath);
  const lang = matchedLanding || isThankYou ? 'hu' : detectLanguage(currentPath);
  const siteBrand =
    lang === 'en'
      ? 'The Open Studio in Városliget'
      : 'Városligeti Nyitott Műterem';

  // Match Home
  const isHome = currentPath === '/' || currentPath === '/en/home-2/';

  // Match Page or Post
  const matchedPage = siteData.pages.find((p) => p.path === currentPath);
  const matchedPost = siteData.posts.find((p) => p.path === currentPath);

  const isFoglalkozasok = currentPath === '/foglalkozasok/';

  const pageTitle = isHome
    ? lang === 'en'
      ? 'Home'
      : 'Főoldal'
    : isThankYou
      ? 'Köszönjük az érdeklődésed!'
      : matchedPage?.title ||
        matchedPost?.title ||
        (isFoglalkozasok
          ? 'Foglalkozások'
          : currentPath === '/alkotasok/'
            ? 'Alkotások'
            : 'Oldal');

  useEffect(() => {
    document.documentElement.lang = lang === 'en' ? 'en-GB' : 'hu-HU';
    setRobotsNoIndex(isThankYou);
    const canonicalUrl = `${SITE_ORIGIN}${currentPath}`;
    if (matchedLanding) {
      updateDocumentSeo(
        matchedLanding.seoTitle,
        matchedLanding.metaDescription,
        canonicalUrl
      );
    } else if (isThankYou) {
      updateDocumentSeo(
        `Köszönjük az érdeklődésed! - ${siteBrand}`,
        'Üzeneted sikeresen megérkezett hozzánk. Hamarosan jelentkezünk a megadott elérhetőségeiden.',
        canonicalUrl
      );
    } else if (isFoglalkozasok) {
      updateDocumentSeo(
        `Foglalkozások - ${siteBrand}`,
        FOGLALKOZASOK_META_DESC,
        canonicalUrl
      );
    } else {
      updateDocumentSeo(
        `${pageTitle} - ${siteBrand}`,
        lang === 'en' ? DEFAULT_EN_META_DESC : DEFAULT_HU_META_DESC,
        canonicalUrl
      );
    }
  }, [lang, pageTitle, siteBrand, matchedLanding, isThankYou, isFoglalkozasok, currentPath]);

  // Home carousel posts: HU shows 6 Bemutatkozás posts; EN shows first 6 Arts posts with verified images
  const homeCarouselPosts =
    lang === 'en'
      ? siteData.posts
          .filter((p) => p.category === 'arts' && Boolean(p.featuredImage))
          .slice(0, 6)
      : siteData.posts.filter((p) => p.category === 'bemutatkozas');

  // Render content view
  const renderMainContent = () => {
    if (isHome) {
      return (
        <HomePage
          lang={lang}
          homeData={lang === 'en' ? siteData.en.home : siteData.hu.home}
          cards={homeCarouselPosts}
          onNavigate={navigate}
        />
      );
    }

    // Unified Thank You page (/koszonom/) with noindex
    if (isThankYou) {
      return (
        <>
          <PageHero
            title="Köszönjük!"
            heroBg="/wp-content/uploads/2024/01/header-bgr.jpg"
            breadcrumbs={getBreadcrumbs(currentPath, 'Köszönjük!', 'hu')}
            onNavigate={navigate}
          />
          <ThankYouPage
            lastInquiry={lastInquiry}
            onReturnHome={() => navigate('/')}
          />
        </>
      );
    }

    // Pricing / Contact pages
    if (
      currentPath === '/arak-elerhetosegek/' ||
      currentPath === '/en/prices-contact/'
    ) {
      const heroBg =
        matchedPage?.heroBg || '/wp-content/uploads/2024/01/1920w_1080h_10.jpg';
      return (
        <>
          <PageHero
            title={matchedPage?.title || pageTitle}
            heroBg={heroBg}
            breadcrumbs={getBreadcrumbs(currentPath, pageTitle, lang)}
            onNavigate={navigate}
          />
          <PricesContactPage
            lang={lang}
            onInquirySuccess={handleInquirySuccess}
          />
        </>
      );
    }

    // Inquiry form pages
    if (currentPath === '/erdeklodes/' || currentPath === '/en/interested/') {
      const heroBg =
        matchedPage?.heroBg || '/wp-content/uploads/2024/01/header-bgr.jpg';
      return (
        <>
          <PageHero
            title={matchedPage?.title || pageTitle}
            heroBg={heroBg}
            breadcrumbs={getBreadcrumbs(currentPath, pageTitle, lang)}
            onNavigate={navigate}
          />
          <InquiryPage lang={lang} onInquirySuccess={handleInquirySuccess} />
        </>
      );
    }

    // Classes / Services overview page (/foglalkozasok/)
    if (isFoglalkozasok) {
      return (
        <>
          <PageHero
            title="Foglalkozások"
            heroBg="/wp-content/uploads/2024/01/main-bgr-1.jpg"
            overlayClassName="bg-gradient-to-b from-[#082d44]/40 via-[#0a3652]/35 to-[#082d44]/50"
            bgPositionClassName="bg-[position:58%_50%] md:bg-center"
            breadcrumbs={getBreadcrumbs(currentPath, 'Foglalkozások', lang)}
            onNavigate={navigate}
          />
          <ServicesPage onNavigate={navigate} />
        </>
      );
    }

    // Student Artwork Directory pages
    if (
      currentPath === '/alkotasok/' ||
      currentPath === '/en/alkotasok/' ||
      currentPath === '/en/arts/' ||
      currentPath === '/en/proba-arts/'
    ) {
      const isEnArts = currentPath === '/en/arts/';
      const list = siteData.posts.filter(
        (p) => p.category === (isEnArts ? 'arts' : 'alkotasok')
      );
      const heroBg =
        matchedPage?.heroBg || '/wp-content/uploads/2024/01/1920w_650h_9.jpg';
      return (
        <>
          <PageHero
            title={matchedPage?.title || (isEnArts ? 'Arts' : 'Alkotások')}
            heroBg={heroBg}
            breadcrumbs={getBreadcrumbs(currentPath, pageTitle, lang)}
            onNavigate={navigate}
          />
          <ArtsDirectoryPage posts={list} lang={lang} onNavigate={navigate} />
        </>
      );
    }

    // Any matched Page
    if (matchedPage) {
      return (
        <>
          <PageHero
            title={matchedPage.title}
            heroBg={matchedPage.heroBg}
            breadcrumbs={getBreadcrumbs(currentPath, matchedPage.title, lang)}
            onNavigate={navigate}
          />
          <GenericContentPage
            contentHtml={matchedPage.contentHtml}
            gallery={matchedPage.gallery}
            galleryVariant={
              matchedPage.path === '/rajziskola-kepekben/' ||
              matchedPage.path === '/festmenyek-grafikak/' ||
              matchedPage.path === '/alkotasok/falfestmenyek-faldekoraciok/'
                ? 'pinterest'
                : 'masonry'
            }
            onNavigate={navigate}
          />
        </>
      );
    }

    // Any matched Post
    if (matchedPost) {
      return (
        <>
          <PageHero
            title={matchedPost.title}
            heroBg={
              matchedPost.featuredImage ||
              '/wp-content/uploads/2024/01/1920w_1080h_11.jpg'
            }
            breadcrumbs={getBreadcrumbs(currentPath, matchedPost.title, lang)}
            onNavigate={navigate}
          />
          <GenericContentPage
            contentHtml={matchedPost.contentHtml}
            gallery={matchedPost.gallery}
            galleryVariant={
              matchedPost.path === '/bemutatkozas/hogyan-kezdunk/' ||
              matchedPost.path === '/en/instruction/how-do-we-start/'
                ? 'grid5'
                : matchedPost.path === '/bemutatkozas/anyagok-eszkozok/'
                  ? 'grid2'
                  : matchedPost.path === '/bemutatkozas/kiket-var-a-muterem/' ||
                      matchedPost.path === '/bemutatkozas/mi-tortenik-a-muteremben/'
                    ? 'pinterest'
                    : 'masonry'
            }
            featuredImage={matchedPost.featuredImage}
            title={matchedPost.title}
            lang={lang}
            onNavigate={navigate}
          />
        </>
      );
    }

    // Fallback: redirect unknown path to home cleanly
    return (
      <HomePage
        lang={lang}
        homeData={lang === 'en' ? siteData.en.home : siteData.hu.home}
        cards={homeCarouselPosts}
        onNavigate={navigate}
      />
    );
  };

  const cookieConsentOverlay = (
    <CookieConsent
      consent={cookieConsent}
      settingsOpen={cookieSettingsOpen}
      onOpenSettings={() => setCookieSettingsOpen(true)}
      onCloseSettings={() => setCookieSettingsOpen(false)}
      onSaveConsent={handleSaveCookieConsent}
      onNavigate={navigate}
    />
  );

  if (matchedLanding) {
    return (
      <>
        <ServiceLandingPage
          page={matchedLanding}
          testimonials={siteData.hu.home.testimonials}
          search={currentSearch}
          onNavigate={navigate}
          onInquirySuccess={handleInquirySuccess}
          onOpenCookieSettings={() => setCookieSettingsOpen(true)}
        />
        {cookieConsentOverlay}
      </>
    );
  }

  return (
    <div id="wrapper" className="min-h-screen flex flex-col relative">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-white focus:text-[#1283c0] focus:px-4 focus:py-2"
      >
        Skip to content
      </a>

      <SiteHeader currentPath={currentPath} lang={lang} onNavigate={navigate} />

      <div className="flex-1">{renderMainContent()}</div>

      <SiteFooter
        lang={lang}
        onNavigate={navigate}
        onOpenCookieSettings={() => setCookieSettingsOpen(true)}
      />

      {cookieConsentOverlay}
    </div>
  );
}
