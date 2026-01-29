
for caching offline tailwindcss
// sw.js with Workbox
importScripts('https://storage.googleapis.com/workbox-cdn/releases/6.5.4/workbox-sw.js');

workbox.setConfig({ debug: false });

// Cache Tailwind CDN with stale-while-revalidate
workbox.routing.registerRoute(
  new RegExp('cdn\\.tailwindcss\\.com'),
  new workbox.strategies.StaleWhileRevalidate({
    cacheName: 'tailwind-cdn',
    plugins: [
      new workbox.expiration.ExpirationPlugin({
        maxEntries: 1,
        maxAgeSeconds: 7 * 24 * 60 * 60, // 1 week
        purgeOnQuotaError: true,
      }),
      new workbox.cacheableResponse.CacheableResponsePlugin({
        statuses: [0, 200],
      }),
    ],
  })
);

https://github.com/codekingdev00/SmartExam.git