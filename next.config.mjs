// pictures and clips stay in the visitor's browser for a day, then refresh quietly in the background
const files = '/:dir(reels|mail|work|icons)/:file(.+\\.(?:webp|mp4))';
export default { reactStrictMode: false, devIndicators: false, headers: async () => [{ source: files, headers: [{ key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=2592000' }] }] };
