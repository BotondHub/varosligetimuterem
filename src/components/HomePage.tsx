import React, { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Phone } from 'lucide-react';
import { HU_HERO_SVG, EN_HERO_SVG } from '../data/heroSvgs';
import { wrapSlideIndex, type Lang } from '../utils/siteRouter';
import { resolveMediaUrl } from '../utils/mediaResolver';
import type { HomeData, PostEntry } from '../types/site';

interface HomePageProps {
  lang: Lang;
  homeData: HomeData;
  cards: PostEntry[];
  onNavigate: (path: string) => void;
}

function useCardsPerView(): number {
  const [count, setCount] = useState(3);
  useEffect(() => {
    const update = () => {
      setCount(window.innerWidth < 768 ? 1 : 3);
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);
  return count;
}

export const HomePage: React.FC<HomePageProps> = ({
  lang,
  homeData,
  cards,
  onNavigate,
}) => {
  const cardsPerView = useCardsPerView();
  const [testimonialIdx, setTestimonialIdx] = useState(0);
  const [postIdx, setPostIdx] = useState(0);

  const testimonials = homeData.testimonials;
  const totalT = testimonials.length;
  const totalP = cards.length;

  useEffect(() => {
    setTestimonialIdx(0);
    setPostIdx(0);
  }, [lang]);

  const visibleTestimonials = Array.from({ length: cardsPerView }, (_, offset) => {
    const idx = wrapSlideIndex(testimonialIdx + offset, totalT);
    return { item: testimonials[idx], idx };
  });

  const visiblePosts = Array.from({ length: cardsPerView }, (_, offset) => {
    const idx = wrapSlideIndex(postIdx + offset, totalP);
    return { item: cards[idx], idx };
  });

  const handleLink = (e: React.MouseEvent, path: string) => {
    e.preventDefault();
    onNavigate(path);
  };

  const rawHeroSvg = lang === 'en' ? EN_HERO_SVG : HU_HERO_SVG;
  const heroSvg = rawHeroSvg.replace(/\sstyle="[^"]*"/i, '');
  const testimonialPagePath = lang === 'en' ? '/en/testimonial/' : '/ajanlasok/';

  return (
    <main id="main" className="w-full">
      {/* 1. Full-Viewport Hero Painted Backdrop + Handwritten SVG */}
      <section
        className="relative w-full h-screen min-h-[600px] bg-cover bg-top bg-no-repeat flex flex-col justify-end overflow-hidden"
        style={{
          backgroundImage: `url("${resolveMediaUrl('/wp-content/uploads/2024/01/main-1.jpg')}")`,
        }}
      >
        <div
          className="absolute inset-0 bg-cover bg-top bg-no-repeat pointer-events-none animate-hero-fade"
          style={{
            backgroundImage: `url("${resolveMediaUrl('/wp-content/uploads/2024/01/main-4.jpg')}")`,
          }}
          aria-hidden="true"
        />
        <div className="relative z-10 w-full flex justify-center px-4 pb-16 sm:pb-14 md:pb-16">
          <div
            className="w-[260px] sm:w-[540px] md:w-[565px] h-[110px] sm:h-[135px] flex items-center justify-center [&>svg]:w-full [&>svg]:h-full [&>svg]:overflow-visible drop-shadow-[0_1px_2px_rgba(0,0,0,0.12)]"
            aria-label={
              lang === 'en'
                ? 'Paint the world the way you want it!'
                : 'Fesd át a világot ahogyan szeretnéd!'
            }
            dangerouslySetInnerHTML={{ __html: heroSvg }}
          />
        </div>
      </section>

      {/* 2. Intro Quote Section */}
      <section className="w-full bg-white py-10 px-6">
        <div className="max-w-[1000px] mx-auto py-4">
          <h2 className="font-serif-body italic font-normal text-center text-[#3e3e3e] text-[27px] md:text-[32px] lg:text-[40px] leading-[1.5]">
            {homeData.quote}
          </h2>
        </div>
      </section>

      {/* 3. Parallax Section 1: Rajziskola mindennapjai képekben */}
      <section
        className="relative w-full min-h-screen flex items-center justify-center parallax-bg px-6 py-12"
        style={{
          backgroundImage: `url("${resolveMediaUrl('/wp-content/uploads/2024/01/main-bgr-1.jpg')}")`,
        }}
      >
        <div className="max-w-[1290px] mx-auto text-center flex flex-col items-center gap-7">
          <h2 className="font-heading font-bold uppercase text-white text-[35px] md:text-[50px] lg:text-[75px] leading-[1.2] hero-text-shadow max-w-[1100px]">
            {homeData.section1Title}
          </h2>
          <a
            href={homeData.section1BtnHref}
            onClick={(e) => handleLink(e, homeData.section1BtnHref)}
            className="inline-block bg-[#ce0508] hover:bg-[#940507] text-white font-heading font-bold text-[22px] md:text-[25px] uppercase px-[22px] py-[10px] transition-colors shadow-none hover:shadow-[0_15px_25px_-7px_rgba(0,0,0,0.15)]"
          >
            {homeData.section1BtnText}
          </a>
        </div>
      </section>

      {/* 4. Framed Studio Brushes Strip */}
      <section className="w-full bg-white py-2">
        <div
          className="w-full min-h-[420px] md:min-h-[650px] bg-cover bg-center"
          style={{
            backgroundImage: `url("${resolveMediaUrl('/wp-content/uploads/2024/01/main-bgr-2.jpg')}")`,
          }}
          role="img"
          aria-label={
            lang === 'en' ? 'Paintbrushes in the studio' : 'Ecsetek a műteremben'
          }
        />
      </section>

      {/* 5. Testimonials Carousel (13 items) */}
      <section className="w-full bg-[#EDF2F7] py-10 px-4 sm:px-6">
        <div className="max-w-[1290px] mx-auto relative">
          <div className="relative flex items-center">
            <button
              type="button"
              onClick={() =>
                setTestimonialIdx((prev) => wrapSlideIndex(prev - 1, totalT))
              }
              aria-label="Previous testimonial"
              className="absolute -left-1 sm:left-0 z-10 w-10 h-12 flex items-center justify-center bg-black/15 hover:bg-black/30 text-white transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>

            <div className="w-full grid grid-cols-1 md:grid-cols-3 gap-6 px-4 sm:px-10">
              {visibleTestimonials.map(({ item, idx }) => (
                <div
                  key={`${item.name}-${idx}`}
                  className="flex flex-col items-center text-center max-w-[500px] mx-auto"
                >
                  <div
                    className="w-full aspect-square bg-cover bg-center mb-5"
                    style={{ backgroundImage: `url("${resolveMediaUrl(item.img)}")` }}
                    role="img"
                    aria-label={item.name}
                  />
                  <blockquote className="font-serif-body italic text-[21px] sm:text-[24px] leading-[1.35] text-[#3e3e3e] mb-4">
                    {item.quote}
                  </blockquote>
                  <a
                    href={testimonialPagePath}
                    onClick={(e) => handleLink(e, testimonialPagePath)}
                    className="font-serif-body italic text-[20px] text-[#1283c0] hover:underline"
                  >
                    {item.name}
                  </a>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() =>
                setTestimonialIdx((prev) => wrapSlideIndex(prev + 1, totalT))
              }
              aria-label="Next testimonial"
              className="absolute -right-1 sm:right-0 z-10 w-10 h-12 flex items-center justify-center bg-black/15 hover:bg-black/30 text-white transition-colors cursor-pointer"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </div>

          {/* Pagination Dots */}
          <div className="flex items-center justify-center gap-2 mt-8">
            {testimonials.map((t, i) => (
              <button
                key={`${t.name}-dot-${i}`}
                type="button"
                onClick={() => setTestimonialIdx(i)}
                aria-label={`Testimonial ${i + 1}`}
                className={`w-2.5 h-2.5 rounded-full transition-colors cursor-pointer ${
                  i === testimonialIdx
                    ? 'bg-[#3e3e3e]'
                    : 'bg-[#3e3e3e]/25 hover:bg-[#3e3e3e]/50'
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 6. Parallax Section 2: Visit / Phone */}
      <section
        className="relative w-full min-h-screen flex items-center justify-center parallax-bg px-6 py-12"
        style={{
          backgroundImage: `url("${resolveMediaUrl('/wp-content/uploads/2024/01/main-bgr-2.jpg')}")`,
        }}
      >
        <div className="max-w-[1290px] mx-auto text-center flex flex-col items-center gap-6">
          <h2 className="font-heading font-bold uppercase text-white text-[35px] md:text-[50px] lg:text-[75px] leading-[1.2] hero-text-shadow">
            {homeData.section2Title}
          </h2>
          <a
            href="tel:+36209461581"
            className="inline-flex items-center gap-4 font-heading font-bold uppercase text-white text-[32px] md:text-[50px] lg:text-[75px] leading-[1.2] hero-text-shadow hover:opacity-90 transition-opacity"
          >
            <Phone className="w-9 h-9 md:w-14 md:h-14 shrink-0" aria-hidden="true" />
            <span>{homeData.section2Phone}</span>
          </a>
        </div>
      </section>

      {/* 7. Post Loop Carousel (Bemutatkozás / Featured Works) */}
      <section className="w-full bg-[#EDF2F7] py-10 px-4 sm:px-6">
        <div className="max-w-[1290px] mx-auto relative">
          <div className="relative flex items-center">
            <button
              type="button"
              onClick={() => setPostIdx((prev) => wrapSlideIndex(prev - 1, totalP))}
              aria-label="Previous slide"
              className="absolute -left-1 sm:left-0 z-10 w-10 h-12 flex items-center justify-center bg-black/15 hover:bg-black/30 text-white transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>

            <div className="w-full grid grid-cols-1 md:grid-cols-3 gap-6 px-4 sm:px-10 items-start">
              {visiblePosts.map(({ item, idx }) => (
                <article
                  key={`${item.path}-${idx}`}
                  className="bg-transparent overflow-hidden flex flex-col"
                >
                  <a
                    href={item.path}
                    onClick={(e) => handleLink(e, item.path)}
                    className="block w-full overflow-hidden group"
                  >
                    <img
                      src={resolveMediaUrl(item.featuredImage)}
                      alt={item.title}
                      className="w-full aspect-[4/3] object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                  </a>
                  <div className="pt-[15px] px-[25px] pb-[25px]">
                    <h2 className="font-heading font-normal text-[26px] lg:text-[33px] leading-[1.2] uppercase text-[#e5001b] pt-[10px] pb-[5px] m-0">
                      <a
                        href={item.path}
                        onClick={(e) => handleLink(e, item.path)}
                        className="text-[#e5001b] hover:opacity-80 transition-opacity"
                      >
                        {item.title}
                      </a>
                    </h2>
                    {item.excerpt && (
                      <div className="mt-2 font-serif-body text-[21px] sm:text-[23px] leading-[1.25] text-[#3e3e3e]">
                        {item.excerpt}
                      </div>
                    )}
                  </div>
                </article>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setPostIdx((prev) => wrapSlideIndex(prev + 1, totalP))}
              aria-label="Next slide"
              className="absolute -right-1 sm:right-0 z-10 w-10 h-12 flex items-center justify-center bg-black/15 hover:bg-black/30 text-white transition-colors cursor-pointer"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </div>

          {/* Pagination Dots */}
          <div className="flex items-center justify-center gap-2 mt-6">
            {cards.map((c, i) => (
              <button
                key={`${c.slug}-dot-${i}`}
                type="button"
                onClick={() => setPostIdx(i)}
                aria-label={`Slide ${i + 1}`}
                className={`w-2.5 h-2.5 rounded-full transition-colors cursor-pointer ${
                  i === postIdx
                    ? 'bg-[#3e3e3e]'
                    : 'bg-[#3e3e3e]/25 hover:bg-[#3e3e3e]/50'
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 8. Parallax Section 3: Works Made in Our Studio */}
      <section
        className="relative w-full min-h-screen flex items-center justify-center parallax-bg px-6 py-12"
        style={{
          backgroundImage: `url("${resolveMediaUrl('/wp-content/uploads/2024/01/footer-bgr.jpg')}")`,
        }}
      >
        <div className="max-w-[1290px] mx-auto text-center flex flex-col items-center gap-7">
          <h2 className="font-heading font-bold uppercase text-white text-[35px] md:text-[50px] lg:text-[75px] leading-[1.2] hero-text-shadow max-w-[1100px]">
            {homeData.section3Title}
          </h2>
          <a
            href={homeData.section3BtnHref}
            onClick={(e) => handleLink(e, homeData.section3BtnHref)}
            className="inline-block bg-[#ce0508] hover:bg-[#940507] text-white font-heading font-bold text-[22px] md:text-[25px] uppercase px-[22px] py-[10px] transition-colors shadow-none hover:shadow-[0_15px_25px_-7px_rgba(0,0,0,0.15)]"
          >
            {homeData.section3BtnText}
          </a>
        </div>
      </section>
    </main>
  );
};
