import React from 'react';
import type { PostEntry } from '../types/site';

interface ArtsDirectoryPageProps {
  posts: PostEntry[];
  onNavigate: (path: string) => void;
}

export const ArtsDirectoryPage: React.FC<ArtsDirectoryPageProps> = ({
  posts,
  onNavigate,
}) => {
  return (
    <main id="main" className="w-full max-w-[1290px] mx-auto px-6 py-10 md:py-14">
      <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 list-none m-0 p-0">
        {posts.map((post) => (
          <li key={post.id} className="group flex flex-col">
            <a
              href={post.path}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(post.path);
              }}
              className="block w-full aspect-[2/3] overflow-hidden bg-[#f6f5f0]"
            >
              {post.featuredImage ? (
                <img
                  src={post.featuredImage}
                  alt={post.title}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center border border-[#e2e8f0] bg-gradient-to-b from-[#f6f5f0] to-[#edf2f7]">
                  <span className="font-heading text-[32px] text-[#1283c0]/70 uppercase tracking-wider mb-2">
                    {post.title.slice(0, 1)}
                  </span>
                  <span className="font-serif-body italic text-[17px] text-[#4a5568]">
                    {post.title}
                  </span>
                </div>
              )}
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
    </main>
  );
};
