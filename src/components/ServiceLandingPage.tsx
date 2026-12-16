import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  Brush,
  CheckCircle2,
  Clock,
  Info,
  Mail,
  MapPin,
  Palette,
  Phone,
  Sparkles,
  Users,
} from 'lucide-react';
import {
  resolveLandingVariant,
  type LandingPageData,
} from '../data/landingPages';
import type { GalleryImage, TestimonialItem } from '../types/site';
import { validateInquiryForm } from '../utils/siteRouter';
import { trackConversionEvent } from '../utils/analytics';
import { trackMetaLead } from '../utils/metaPixel';
import { InquirySubmitError, submitInquiryForm } from '../utils/inquiryClient';
import { LandingHeader } from './LandingHeader';
import { LightboxModal } from './LightboxModal';
import { ChildrenArtworkMarquee } from './ChildrenArtworkMarquee';
import type { InquirySuccessPayload } from './InquiryForm';
import { resolveMediaUrl } from '../utils/mediaResolver';

interface ServiceLandingPageProps {
  page: LandingPageData;
  testimonials: TestimonialItem[];
  search: string;
  onNavigate: (path: string) => void;
  onInquirySuccess: (payload: InquirySuccessPayload) => void;
  onOpenCookieSettings?: () => void;
}

const VERIFIED_STUDIO_PILLARS: Array<{
  icon: typeof Award;
  title: string;
  inlineText?: string;
  text?: string;
}> = [
  {
    icon: Award,
    title: '2002 óta működő műterem',
    text: 'Több mint két évtizede folyamatosan várjuk az alkotni vágyókat az Abonyi utca 8. szám alatti műtermünkben.',
  },
  {
    icon: Users,
    title: 'Varga Zsófia',
    inlineText:
      'személyre szólóan segít minden kép folyamatában és a képről képre fejlődésben.',
  },
  {
    icon: Sparkles,
    title: 'Folyamatos, személyre szóló figyelem',
    text: 'Itt nincs kötelező egyenfeladat vagy szigorú „kell” – mindenki a saját tempójában, céljához igazodva kap segítséget.',
  },
  {
    icon: Clock,
    title: 'Teljes időbeni kötetlenség',
    text: 'Csütörtök, péntek és szombat 14:00–21:00 között bármikor érkezhetsz és távozhatsz; a 10 alkalmas bérlet korlátlan ideig érvényes.',
  },
  {
    icon: Brush,
    title: 'Minden anyag és eszköz egy helyen',
    text: 'Többféle technika kipróbálható a helyszínen, visszajáróként névvel ellátott saját dobozban tárolhatod a felszerelésed.',
  },
  {
    icon: Palette,
    title: 'Átlátható, nyilvános díjak',
    text: '1 alkalom: 10 000 Ft (színes anyaghasználat +1 000–2 000 Ft), 10 alkalmas bérlet: 85 000 Ft.',
  },
];

export const ServiceLandingPage: React.FC<ServiceLandingPageProps> = ({
  page,
  testimonials,
  search,
  onNavigate,
  onInquirySuccess,
  onOpenCookieSettings,
}) => {
  const resolved = useMemo(
    () => resolveLandingVariant(page, search),
    [page, search]
  );

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState('');
  const [errors, setErrors] = useState<{ email?: string; message?: string }>(
    {}
  );
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const submittingRef = useRef(false);
  const formLoadedAtRef = useRef<number>(Date.now());

  useEffect(() => {
    formLoadedAtRef.current = Date.now();
  }, [page.path]);

  const matchedTestimonials = useMemo(() => {
    return page.testimonialIndices
      .map((idx) => testimonials[idx])
      .filter((t): t is TestimonialItem => Boolean(t));
  }, [page.testimonialIndices, testimonials]);

  const lightboxImages: GalleryImage[] = useMemo(
    () =>
      page.trustGallery.map((item) => ({
        thumb: item.src,
        full: item.src,
        alt: `${page.serviceName} – ${item.caption}`,
        caption: item.caption,
      })),
    [page.trustGallery, page.serviceName]
  );

  const scrollToForm = () => {
    const el = document.getElementById('erdeklodes-urlap');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    window.setTimeout(() => {
      const input = document.getElementById(
        'landing-inquiry-email'
      ) as HTMLInputElement | null;
      if (input) input.focus({ preventScroll: true });
    }, 350);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingRef.current) return;

    setServerError('');
    const result = validateInquiryForm({ name, email, message }, 'hu');
    if (!result.valid) {
      setErrors(result.errors);
      return;
    }

    setErrors({});
    submittingRef.current = true;
    setSubmitting(true);
    try {
      const submitted = await submitInquiryForm({
        name,
        email,
        message: message.trim(),
        lang: 'hu',
        source: 'service-landing',
        serviceName: page.serviceName,
        pagePath: page.path,
        website,
        formLoadedAt: formLoadedAtRef.current,
      });
      try {
        trackConversionEvent('generate_lead', {
          service: page.serviceName,
          landing_path: page.path,
          variant: resolved.variant,
          inquiry_id: submitted.inquiryId,
        });
      } catch {
        // Isolate analytics errors from Meta Pixel and redirect flow
      }
      try {
        trackMetaLead({
          inquiryId: submitted.inquiryId,
          serviceName: page.serviceName,
          source: 'service-landing',
        });
      } catch {
        // Isolate Meta Pixel errors from Google Ads and redirect flow
      }
      onInquirySuccess({
        inquiryId: submitted.inquiryId,
        serviceName: page.serviceName,
      });
    } catch (err) {
      submittingRef.current = false;
      setSubmitting(false);
      if (err instanceof InquirySubmitError) {
        setServerError(err.message);
      } else {
        setServerError(
          'Az üzenet küldése sikertelen volt. Kérjük, próbáld újra vagy írj a varosligetimuterem@gmail.com címre.'
        );
      }
    }
  };

  return (
    <div id="wrapper" className="min-h-screen flex flex-col relative bg-[#F7FAFC]">
      <a
        href="#erdeklodes-urlap"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:bg-white focus:text-[#1283c0] focus:px-4 focus:py-2"
      >
        Ugrás az érdeklődési űrlaphoz
      </a>

      <LandingHeader
        ctaLabel={resolved.ctaLabel}
        onCtaClick={scrollToForm}
        onNavigate={onNavigate}
      />

      <main id="main" className="flex-1 w-full">
        {/* A) Above-the-fold Hero Section */}
        <section
          className="relative w-full min-h-[600px] lg:min-h-[670px] flex items-center bg-cover bg-center bg-no-repeat pt-28 pb-16 px-6"
          style={{ backgroundImage: `url("${resolveMediaUrl(page.heroImage)}")` }}
        >
          <div
            className="absolute inset-0 bg-gradient-to-b from-[#0b4b6e]/75 via-[#0e5f8c]/60 to-[#0a3c59]/82 pointer-events-none"
            aria-hidden="true"
          />

          <div className="relative z-10 w-full max-w-[1290px] mx-auto">
            <div className="max-w-[880px] text-white space-y-5">
              {(() => {
                const isJobbAgyfeltekesSplitHero =
                  page.path === '/jobb-agyfeltekes-rajztanfolyam-felnotteknek/' ||
                  page.path === '/jobb-agyfeltekes-rajztanfolyam/';
                const colonIdx = isJobbAgyfeltekesSplitHero
                  ? resolved.headline.indexOf(':')
                  : -1;

                if (colonIdx !== -1) {
                  const servicePart = resolved.headline.slice(0, colonIdx + 1);
                  const taglinePart = resolved.headline.slice(colonIdx + 1).trim();

                  return (
                    <>
                      <h1 className="font-heading font-bold text-[26px] sm:text-[34px] lg:text-[40px] leading-[1.18] tracking-[-0.01em] text-white hero-text-shadow text-balance m-0">
                        <span>{servicePart}</span>{' '}
                        <span className="block mt-2 font-semibold text-[21px] sm:text-[26px] lg:text-[31px] leading-[1.25] text-white/95">
                          {taglinePart}
                        </span>
                      </h1>

                      <p className="font-serif-body text-[18px] sm:text-[20px] md:text-[21px] leading-[1.45] text-white/90 max-w-[780px] hero-text-shadow m-0">
                        {page.heroSubtitle}
                      </p>
                    </>
                  );
                }

                const heroSubtitleParagraphs = page.heroSubtitle.split('\n\n');
                const isMultiParagraphHero = heroSubtitleParagraphs.length > 1;

                return (
                  <>
                    <h1
                      className={`font-heading font-bold ${
                        page.unifiedContent || isMultiParagraphHero
                          ? 'text-[28px] sm:text-[36px] lg:text-[44px]'
                          : 'text-[34px] sm:text-[44px] lg:text-[54px]'
                      } leading-[1.15] text-white hero-text-shadow m-0`}
                    >
                      {resolved.headline}
                    </h1>

                    {isMultiParagraphHero ? (
                      <div className="bg-[#083047]/60 backdrop-blur-[2px] border-l-4 border-[#6ee7f5] p-5 sm:p-6 max-w-[840px] space-y-3.5 shadow-[0_12px_28px_-10px_rgba(0,0,0,0.45)]">
                        {heroSubtitleParagraphs.map((paragraph, idx) => (
                          <p
                            key={idx}
                            className="font-serif-body text-[18px] sm:text-[19px] md:text-[20px] leading-[1.6] text-white/95 hero-text-shadow m-0"
                          >
                            {paragraph}
                          </p>
                        ))}
                      </div>
                    ) : (
                      <p className="font-serif-body text-[20px] md:text-[23px] leading-[1.45] text-white/95 max-w-[780px] hero-text-shadow">
                        {page.heroSubtitle}
                      </p>
                    )}
                  </>
                );
              })()}

              {/* Verifiable Quick Trust Highlights */}
              <div className="flex flex-wrap gap-x-6 gap-y-2 pt-1 font-heading text-[15px] text-white/95">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-[#6ee7f5]" aria-hidden="true" />
                  Budapest XIV. Abonyi utca 8.
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-[#6ee7f5]" aria-hidden="true" />
                  Csütörtök–Szombat 14:00–21:00
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-[#6ee7f5]" aria-hidden="true" />
                  2002 óta működő műterem
                </span>
              </div>

              {/* Primary Hero CTA + Direct Phone */}
              <div className="pt-3 flex flex-col sm:flex-row sm:items-center gap-4">
                <button
                  type="button"
                  onClick={scrollToForm}
                  className="bg-[#ce0508] hover:bg-[#940507] text-white font-heading font-bold text-[18px] md:text-[20px] uppercase px-7 py-3.5 transition-colors shadow-[0_12px_24px_-6px_rgba(0,0,0,0.35)] cursor-pointer text-center"
                >
                  {resolved.ctaLabel}
                </button>
                <a
                  href="tel:+36209461581"
                  className="inline-flex items-center justify-center gap-2 bg-white/15 hover:bg-white/25 border border-white/40 text-white font-heading font-bold text-[16px] px-5 py-3.5 transition-colors whitespace-nowrap"
                >
                  <Phone className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>+36 20 9461 581</span>
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* B) A szolgáltatás bemutatása */}
        <section className="w-full max-w-[1290px] mx-auto px-6 py-12 md:py-16">
          <div className="bg-white p-6 md:p-10 shadow-[0_15px_15px_-10px_rgba(0,0,0,0.05)] space-y-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 space-y-4">
                <span className="font-heading font-bold text-[14px] uppercase tracking-wider text-[#0ea5b8]">
                  {page.serviceName}
                </span>
                <h2 className="font-heading font-bold text-[28px] md:text-[36px] leading-[1.2] text-[#1283c0] m-0">
                  {page.introHeading}
                </h2>
                {page.introSubtitle && (
                  <p className="font-heading font-medium text-[20px] md:text-[22px] leading-[1.35] text-[#2d3748] m-0">
                    {page.introSubtitle}
                  </p>
                )}
                <div className="space-y-3">
                  {page.introLead.split('\n\n').map((paragraph, idx) => (
                    <p
                      key={idx}
                      className="font-serif-body text-[21px] leading-[1.5] text-[#3e3e3e] m-0"
                    >
                      {paragraph}
                    </p>
                  ))}
                </div>
              </div>
              <div className="lg:col-span-5">
                <img
                  src={resolveMediaUrl(page.sectionImage)}
                  alt={page.serviceName}
                  className="w-full aspect-[4/3] object-cover border border-[#1283c0]/15 shadow-sm"
                />
              </div>
            </div>

            {/* Structured Questions Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-[#f7fafc] border border-[#1283c0]/20 border-t-4 border-t-[#1283c0] p-6 space-y-3">
                <h3 className="font-heading font-bold text-[19px] uppercase text-[#1283c0] m-0">
                  Mit kínálunk?
                </h3>
                {page.details.whatWeOffer.split('\n\n').map((paragraph, idx) => (
                  <p
                    key={idx}
                    className="font-serif-body text-[19px] leading-[1.5] text-[#3e3e3e] m-0"
                  >
                    {paragraph}
                  </p>
                ))}
              </div>

              {page.details.whoIsItFor && (
                <div className="bg-[#f7fafc] border border-[#1283c0]/20 border-t-4 border-t-[#0ea5b8] p-6 space-y-2">
                  <h3 className="font-heading font-bold text-[19px] uppercase text-[#1283c0] m-0">
                    Kinek szól?
                  </h3>
                  <p className="font-serif-body text-[19px] leading-[1.5] text-[#3e3e3e] m-0">
                    {page.details.whoIsItFor}
                  </p>
                </div>
              )}

              <div
                className={`bg-[#f7fafc] border border-[#1283c0]/20 border-t-4 border-t-[#0ea5b8] p-6 space-y-3 ${
                  page.details.whoIsItFor && !page.details.whyChooseThis
                    ? 'md:col-span-2'
                    : ''
                }`}
              >
                <h3 className="font-heading font-bold text-[19px] uppercase text-[#1283c0] m-0">
                  {page.details.whatYouGetHeading ??
                    (page.unifiedContent
                      ? 'Mit kapsz?'
                      : 'Mit kapsz a foglalkozások során?')}
                </h3>
                {page.details.whatYouGet.split('\n').every((line) => line.startsWith('- ')) ? (
                  <ul className="space-y-2.5 list-disc pl-5 m-0 font-serif-body text-[19px] leading-[1.5] text-[#3e3e3e]">
                    {page.details.whatYouGet.split('\n').map((line, idx) => (
                      <li key={idx} className="m-0">
                        {line.slice(2)}
                      </li>
                    ))}
                  </ul>
                ) : (
                  page.details.whatYouGet.split('\n\n').map((paragraph, idx) => (
                    <p
                      key={idx}
                      className="font-serif-body text-[19px] leading-[1.5] text-[#3e3e3e] m-0"
                    >
                      {paragraph}
                    </p>
                  ))
                )}
              </div>

              {page.details.whyChooseThis && (
                <div
                  className={`bg-[#f7fafc] border border-[#1283c0]/20 border-t-4 border-t-[#1283c0] p-6 space-y-3 ${
                    page.details.whoIsItFor ? '' : 'md:col-span-2'
                  }`}
                >
                  <h3 className="font-heading font-bold text-[19px] uppercase text-[#1283c0] m-0">
                    Miért érdemes ezt választanod?
                  </h3>
                  {page.details.whyChooseThis.split('\n\n').map((paragraph, idx) => (
                    <p
                      key={idx}
                      className="font-serif-body text-[19px] leading-[1.5] text-[#3e3e3e] m-0"
                    >
                      {paragraph}
                    </p>
                  ))}
                </div>
              )}
            </div>

            {page.childrenArtworkMarquee &&
              page.childrenArtworkMarquee.length > 0 && (
                <ChildrenArtworkMarquee
                  images={page.childrenArtworkMarquee}
                  serviceName={page.serviceName}
                />
              )}

            {page.artTherapyArtworkMarquee &&
              page.artTherapyArtworkMarquee.length > 0 && (
                <ChildrenArtworkMarquee
                  images={page.artTherapyArtworkMarquee}
                  serviceName={page.serviceName}
                  galleryLabel={`${page.serviceName} – műtermi alkotások galériája`}
                  itemAltPrefix="műtermi alkotás"
                  compact
                />
              )}

            {page.teacherApproach && (
              <div className="bg-[#f7fafc] border border-[#1283c0]/20 border-l-4 border-l-[#0ea5b8] p-6 md:p-7 space-y-3">
                <h3 className="font-heading font-bold text-[19px] uppercase text-[#1283c0] m-0">
                  A tanár szemlélete
                </h3>
                {page.teacherApproach.split('\n\n').map((paragraph, idx) => (
                  <p
                    key={idx}
                    className="font-serif-body text-[19px] leading-[1.5] text-[#3e3e3e] m-0"
                  >
                    {paragraph}
                  </p>
                ))}
              </div>
            )}

            {/* Benefits list */}
            <div className="bg-[#edf2f7]/80 border border-[#1283c0]/20 p-6 md:p-8 space-y-4">
              <h3 className="font-heading font-bold text-[20px] uppercase text-[#2d3748] m-0">
                Milyen előnyökkel jár a részvétel?
              </h3>
              {page.details.benefitsLead && (
                <p className="font-serif-body text-[19px] leading-[1.5] text-[#3e3e3e] m-0">
                  {page.details.benefitsLead}
                </p>
              )}
              <ul
                className={`grid grid-cols-1 ${
                  page.details.benefits.length === 2
                    ? 'md:grid-cols-2'
                    : 'md:grid-cols-3'
                } gap-4 list-none m-0 p-0`}
              >
                {page.details.benefits.map((benefit, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3 bg-white p-4 border border-[#1283c0]/15"
                  >
                    <CheckCircle2
                      className="w-5 h-5 text-[#0ea5b8] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span className="font-serif-body text-[18px] leading-[1.45] text-[#3e3e3e]">
                      {benefit}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            {page.scheduleNote && (
              <div className="bg-[#f7fafc] border border-[#1283c0]/25 border-l-4 border-l-[#0ea5b8] p-5 md:p-6 space-y-2">
                <h3 className="font-heading font-bold text-[19px] uppercase text-[#1283c0] m-0 flex items-center gap-2">
                  <Clock className="w-5 h-5 text-[#0ea5b8] shrink-0" aria-hidden="true" />
                  <span>Időpontok</span>
                </h3>
                <p className="font-serif-body text-[19px] leading-[1.5] text-[#2d3748] m-0">
                  <strong>{page.scheduleNote}</strong>
                </p>
              </div>
            )}

            {page.transparencyNote && (
              <div className="bg-[#f6f5f0] border-l-4 border-[#1283c0] p-5 flex items-start gap-3">
                <Info
                  className="w-5 h-5 text-[#1283c0] shrink-0 mt-1"
                  aria-hidden="true"
                />
                <p className="font-serif-body text-[18px] leading-[1.5] text-[#3e3e3e] m-0">
                  {page.transparencyNote}
                </p>
              </div>
            )}
          </div>
        </section>

        {/* C) Miért válasszanak minket? */}
        <section className="w-full bg-[#1283c0] text-white py-12 md:py-16 px-6">
          <div className="max-w-[1290px] mx-auto space-y-8">
            <div className="text-center max-w-[800px] mx-auto space-y-3">
              <h2 className="font-heading font-bold text-[28px] md:text-[36px] uppercase text-white m-0">
                Miért válaszd a Városligeti Nyitott Műtermet?
              </h2>
              <p className="font-serif-body text-[20px] text-white/90 m-0">
                Minden alábbi tény a műtermünk 2002 óta tartó mindennapi működésén alapul.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {VERIFIED_STUDIO_PILLARS.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <div
                    key={pillar.title}
                    className="bg-white text-[#3e3e3e] p-6 border-t-4 border-t-[#0ea5b8] shadow-sm space-y-2.5"
                  >
                    <div className="inline-flex items-center justify-center w-10 h-10 bg-[#1283c0]/10 text-[#1283c0]">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </div>
                    {pillar.inlineText ? (
                      <h3 className="font-heading font-normal text-[19px] text-[#2d3748] m-0">
                        <strong className="font-bold">{pillar.title}</strong>{' '}
                        {pillar.inlineText}
                      </h3>
                    ) : (
                      <>
                        <h3 className="font-heading font-bold text-[19px] text-[#2d3748] m-0">
                          {pillar.title}
                        </h3>
                        {pillar.text && (
                          <p className="font-serif-body text-[18px] leading-[1.45] text-[#4a5568] m-0">
                            {pillar.text}
                          </p>
                        )}
                      </>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="text-center pt-2">
              <button
                type="button"
                onClick={scrollToForm}
                className="bg-[#ce0508] hover:bg-[#940507] text-white font-heading font-bold text-[18px] uppercase px-7 py-3.5 transition-colors shadow-md cursor-pointer"
              >
                {resolved.ctaLabel}
              </button>
            </div>
          </div>
        </section>

        {/* D) Bizalomépítés: Műtermi fotók, tanulói munkák és valódi vélemények */}
        <section className="w-full max-w-[1290px] mx-auto px-6 py-12 md:py-16 space-y-12">
          {/* Gallery */}
          <div className="bg-white p-6 md:p-10 shadow-[0_15px_15px_-10px_rgba(0,0,0,0.05)] space-y-6">
            <div className="space-y-2">
              <h2 className="font-heading font-bold text-[26px] md:text-[32px] uppercase text-[#1283c0] m-0">
                Betekintés a műterembe és a tanulók munkáiba
              </h2>
              <p className="font-serif-body text-[20px] text-[#4a5568] m-0">
                Valódi fotók a foglalkozásainkról és a műteremben készült alkotásokból – kattints a nagyításhoz.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {page.trustGallery.map((item, idx) => (
                <button
                  key={`${item.src}-${idx}`}
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  className="group text-left bg-[#f7fafc] border border-[#1283c0]/15 overflow-hidden hover:shadow-md transition-shadow cursor-pointer"
                >
                  <div className="overflow-hidden aspect-[4/3]">
                    <img
                      src={resolveMediaUrl(item.src)}
                      alt={`${page.serviceName} – ${item.caption}`}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </div>
                  <p className="p-3 font-serif-body text-[16px] text-[#3e3e3e] m-0">
                    {item.caption}
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* Verified Testimonials */}
          {matchedTestimonials.length > 0 && (
            <div className="bg-[#EDF2F7] p-6 md:p-10 space-y-6">
              <h2 className="font-heading font-bold text-[26px] md:text-[32px] uppercase text-[#1283c0] text-center m-0">
                Résztvevőink mondták rólunk
              </h2>

              <div
                className={`grid grid-cols-1 ${
                  matchedTestimonials.length === 2
                    ? 'md:grid-cols-2 max-w-[920px] mx-auto'
                    : 'md:grid-cols-3'
                } gap-6`}
              >
                {matchedTestimonials.map((t) => (
                  <blockquote
                    key={t.name}
                    className="bg-white p-6 flex flex-col items-center text-center shadow-sm border-t-4 border-t-[#0ea5b8] m-0"
                  >
                    <img
                      src={resolveMediaUrl(t.img)}
                      alt={t.name}
                      className="w-28 h-28 object-cover mb-4 border border-[#1283c0]/20"
                    />
                    <p className="font-serif-body italic text-[19px] leading-[1.45] text-[#3e3e3e] mb-4 flex-1">
                      {t.quote}
                    </p>
                    <footer className="font-heading font-bold text-[16px] uppercase text-[#1283c0]">
                      {t.name}
                    </footer>
                  </blockquote>
                ))}
              </div>
            </div>
          )}
        </section>

        {/* E) Érdeklődési lehetőség (#erdeklodes-urlap) */}
        <section
          id="erdeklodes-urlap"
          className="w-full max-w-[1290px] mx-auto px-6 pb-16 scroll-mt-6"
        >
          <div className="bg-white p-6 md:p-10 shadow-[0_15px_25px_-10px_rgba(18,131,192,0.16)] border-t-4 border-t-[#ce0508]">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left: Short Conversion Form */}
              <div className="lg:col-span-7 space-y-5">
                <div className="space-y-2">
                  <span className="font-heading font-bold text-[14px] uppercase tracking-wide text-[#0ea5b8]">
                    {page.serviceName}
                  </span>
                  <h2 className="font-heading font-bold text-[26px] md:text-[32px] leading-[1.2] text-[#1283c0] m-0">
                    {page.inquiryHeading}
                  </h2>
                  <p className="font-serif-body text-[19px] leading-[1.45] text-[#3e3e3e] m-0">
                    Bármi kérdésed van vagy bejelentkeznél egy alkalomra, írj nekünk röviden – Varga Zsófia hamarosan válaszol!
                  </p>
                </div>

                <form onSubmit={handleSubmit} noValidate className="space-y-4">
                  {/* Invisible anti-spam honeypot */}
                  <div className="sr-only" aria-hidden="true">
                    <label htmlFor="landing-inquiry-website">Website</label>
                    <input
                      id="landing-inquiry-website"
                      name="website"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={website}
                      onChange={(e) => setWebsite(e.target.value)}
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="landing-inquiry-name"
                        className="block font-heading font-medium text-[15px] text-[#2d3748] mb-1"
                      >
                        Név
                      </label>
                      <input
                        id="landing-inquiry-name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Hogyan szólíthatunk?"
                        className="w-full border border-[#cbd5e0] rounded-[3px] px-3 py-2.5 text-[18px] font-serif-body text-[#3e3e3e] bg-white focus:outline-none focus:border-[#1283c0]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="landing-inquiry-email"
                        className="block font-heading font-medium text-[15px] text-[#2d3748] mb-1"
                      >
                        Email <span className="text-[#d80004]">*</span>
                      </label>
                      <input
                        id="landing-inquiry-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="pelda@email.hu"
                        className="w-full border border-[#cbd5e0] rounded-[3px] px-3 py-2.5 text-[18px] font-serif-body text-[#3e3e3e] bg-white focus:outline-none focus:border-[#1283c0]"
                      />
                      {errors.email && (
                        <p className="mt-1 text-[14px] font-heading text-[#d80004]">
                          {errors.email}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="landing-inquiry-message"
                      className="block font-heading font-medium text-[15px] text-[#2d3748] mb-1"
                    >
                      Üzenet <span className="text-[#d80004]">*</span>
                    </label>
                    <textarea
                      id="landing-inquiry-message"
                      rows={4}
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder={page.inquiryPromptPlaceholder}
                      className="w-full border border-[#cbd5e0] rounded-[3px] px-3 py-2.5 text-[18px] font-serif-body text-[#3e3e3e] bg-white focus:outline-none focus:border-[#1283c0]"
                    />
                    {errors.message && (
                      <p className="mt-1 text-[14px] font-heading text-[#d80004]">
                        {errors.message}
                      </p>
                    )}
                  </div>

                  {serverError && (
                    <p role="alert" className="text-[15px] font-heading text-[#d80004]">
                      {serverError}
                    </p>
                  )}

                  <div className="pt-1 flex flex-wrap items-center gap-4">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="bg-[#ce0508] hover:bg-[#940507] disabled:opacity-60 text-white font-heading font-bold text-[18px] uppercase px-7 py-3 transition-colors cursor-pointer"
                    >
                      {submitting ? 'Küldés folyamatban...' : resolved.ctaLabel}
                    </button>
                    <span className="font-serif-body text-[15px] text-[#718096]">
                      Bejelentkezni legkésőbb aznap 14 óráig szükséges.
                    </span>
                  </div>
                </form>
              </div>

              {/* Right: Verified Studio Facts & Portrait */}
              <div className="lg:col-span-5 bg-[#f6f5f0] p-6 space-y-5 border border-[#1283c0]/15">
                <div className="flex items-center gap-4">
                  <img
                    src={resolveMediaUrl('/wp-content/uploads/2024/01/erdeklodes.jpg')}
                    alt="Varga Zsófia festőművész-rajztanár"
                    className="w-24 h-24 object-cover border border-[#1283c0]/20 shrink-0"
                  />
                  <div>
                    <h3 className="font-heading font-bold text-[20px] text-[#1283c0] m-0">
                      Varga Zsófia
                    </h3>
                    <p className="font-serif-body italic text-[17px] text-[#3e3e3e] m-0">
                      Festőművész-rajztanár, a műterem vezetője
                    </p>
                  </div>
                </div>

                <div className="space-y-2.5 font-serif-body text-[18px] text-[#3e3e3e] border-t border-[#cbd5e0] pt-4">
                  <p className="flex items-start gap-2.5 m-0">
                    <MapPin
                      className="w-5 h-5 text-[#1283c0] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>
                      <strong>Cím:</strong> Budapest XIV. ker. Abonyi utca 8.
                    </span>
                  </p>
                  <p className="flex items-start gap-2.5 m-0">
                    <Clock
                      className="w-5 h-5 text-[#1283c0] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>
                      <strong>Nyitvatartás:</strong> Csütörtök, Péntek, Szombat
                      14:00–21:00
                    </span>
                  </p>
                  <p className="flex items-center gap-2.5 m-0">
                    <Phone
                      className="w-5 h-5 text-[#1283c0] shrink-0"
                      aria-hidden="true"
                    />
                    <a
                      href="tel:+36209461581"
                      className="text-[#1283c0] hover:underline font-heading font-medium"
                    >
                      +36 20 9461 581
                    </a>
                  </p>
                  <p className="flex items-center gap-2.5 m-0">
                    <Mail
                      className="w-5 h-5 text-[#ce0508] shrink-0"
                      aria-hidden="true"
                    />
                    <a
                      href="mailto:varosligetimuterem@gmail.com"
                      className="text-[#ce0508] hover:underline break-all"
                    >
                      varosligetimuterem@gmail.com
                    </a>
                  </p>
                </div>

                <div className="bg-white p-4 border border-[#cbd5e0] space-y-1.5 font-serif-body text-[17px]">
                  <p className="font-heading font-bold text-[15px] uppercase text-[#2d3748] m-0">
                    Nyilvános áraink
                  </p>
                  <p className="m-0">
                    1 alkalom: <strong>10 000 Ft</strong>
                  </p>
                  <p className="m-0 text-[15px] text-[#4a5568]">
                    Színes anyagok használata: 1 000–2 000,- HUF
                  </p>
                  <p className="m-0">
                    10 alkalmas bérlet: <strong>85 000 Ft</strong>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Distraction-free minimal Landing Footer */}
      <footer className="w-full bg-white border-t border-[#e2e8f0] py-5 px-6">
        <div className="max-w-[1290px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-[15px] font-serif-body text-[#4a5568]">
          <span>© 2026 Városligeti Nyitott Műterem</span>
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
            <span>Budapest XIV. ker. Abonyi utca 8. • +36 20 9461 581</span>
            {onOpenCookieSettings && (
              <>
                <span aria-hidden="true" className="text-[#a0aec0]">
                  ·
                </span>
                <button
                  type="button"
                  onClick={onOpenCookieSettings}
                  className="text-[#4a5568] hover:text-[#1283c0] transition-colors bg-transparent border-0 p-0 cursor-pointer font-serif-body text-[15px]"
                >
                  Cookie beállítások
                </button>
              </>
            )}
          </div>
        </div>
      </footer>

      {lightboxIndex !== null && (
        <LightboxModal
          images={lightboxImages}
          activeIndex={lightboxIndex}
          onClose={() => setLightboxIndex(null)}
          onChangeIndex={(next) => setLightboxIndex(next)}
        />
      )}
    </div>
  );
};
