import type { CloudflarePagesEnv, PagesFunction } from './cloudflare';

export const onRequest: PagesFunction<CloudflarePagesEnv> = async (context) => {
  const { request } = context;
  const url = new URL(request.url);
  const path = url.pathname.toLowerCase();

  if (
    (request.method === 'GET' || request.method === 'HEAD') &&
    (path === '/koszonom' || path === '/koszonom/')
  ) {
    const res = await context.next();
    const nextHeaders = new Headers(res.headers);
    nextHeaders.set('X-Robots-Tag', 'noindex, nofollow');
    return new Response(res.body, {
      status: res.status,
      statusText: res.statusText,
      headers: nextHeaders,
    });
  }

  return context.next();
};
