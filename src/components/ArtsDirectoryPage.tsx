import React from 'react';
import type { PostEntry } from '../types/site';
import { resolveMediaUrl } from '../utils/mediaResolver';

interface ArtsDirectoryPageProps {
  posts: PostEntry[];
  lang?: 'hu' | 'en';
  onNavigate: (path: string) => void;
}

export const ArtsDirectoryPage: React.FC<ArtsDirectoryPageProps> = ({
  posts,
  lang = 'hu',
  onNavigate,
}) => {
  const postsWithArt = posts.filter((p) => Boolean(p.featuredImage));
  const postsAwaitingArt = posts.filter((p) => !p.featuredImage);

  return (
    <main id="main" className="w-full max-w-[1290px] mx-auto px-6 py-10 md:py-14 space-y-12">
      <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 list-none m-0 p-0">
        {postsWithArt.map((post) => (
          <li key={post.id} className="group flex flex-col">
            <a
              href={post.path}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(post.path);
              }}
              className="block w-full aspect-[2/3] overflow-hidden bg-[#f6f5f0]"
            >
              <img
                src={resolveMediaUrl(post.featuredImage)}
                alt={post.title}
                decoding="async"
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
            </a>
            <h2 className="mt-3 font-heading font-normal text-[21px] text-[#3e3e3e] m-0">
              <a
                href={post.path}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(post.path);
                }}
                className="text-[#3e3e3e] hover:text-[#1283c0] transition-colors"
              >
                {post.title}
              </a>
            </h2>
          </li>
        ))}
      </ul>

      {postsAwaitingArt.length > 0 && (
        <section className="border-t border-[#e2e8f0] pt-8">
          <h2 className="font-heading text-[20px] font-medium text-[#3e3e3e] mb-4">
            {lang === 'en'
              ? 'More studio artists (galleries being updated)'
              : 'További alkotóink (galériák feltöltés alatt)'}
          </h2>
          <ul className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-2.5 list-none m-0 p-0">
            {postsAwaitingArt.map((post) => (
              <li key={post.id}>
                <a
                  href={post.path}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(post.path);
                  }}
                  className="font-heading text-[17px] text-[#3e3e3e] hover:text-[#1283c0] transition-colors"
                >
                  {post.title}
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
    </main>
  );
};
