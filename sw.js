'use strict';
/* Service worker of the public site: keeps every file of the game, to play without a network too.
   Copied from the Czech games (Cestina/sw.js). VERSION and FILES are written by build.js --public:
   do not change them by hand here (in src/ they stay empty). */

const VERSION = '79f520fb1c';
const FILES = [
  './',
  'fonts/OFL-alegreya.txt',
  'fonts/OFL-alegreyasanssc.txt',
  'fonts/OFL-caveat.txt',
  'fonts/OFL-cinzeldecorative.txt',
  'fonts/OFL-labelleaurore.txt',
  'fonts/OFL-marckscript.txt',
  'fonts/alegreya-400-cyrillic-ext.woff2',
  'fonts/alegreya-400-cyrillic.woff2',
  'fonts/alegreya-400-greek-ext.woff2',
  'fonts/alegreya-400-greek.woff2',
  'fonts/alegreya-400-italic-cyrillic-ext.woff2',
  'fonts/alegreya-400-italic-cyrillic.woff2',
  'fonts/alegreya-400-italic-greek-ext.woff2',
  'fonts/alegreya-400-italic-greek.woff2',
  'fonts/alegreya-400-italic-latin-ext.woff2',
  'fonts/alegreya-400-italic-latin.woff2',
  'fonts/alegreya-400-italic-vietnamese.woff2',
  'fonts/alegreya-400-latin-ext.woff2',
  'fonts/alegreya-400-latin.woff2',
  'fonts/alegreya-400-vietnamese.woff2',
  'fonts/alegreya-600-cyrillic-ext.woff2',
  'fonts/alegreya-600-cyrillic.woff2',
  'fonts/alegreya-600-greek-ext.woff2',
  'fonts/alegreya-600-greek.woff2',
  'fonts/alegreya-600-latin-ext.woff2',
  'fonts/alegreya-600-latin.woff2',
  'fonts/alegreya-600-vietnamese.woff2',
  'fonts/alegreya-sans-sc-500-cyrillic-ext.woff2',
  'fonts/alegreya-sans-sc-500-cyrillic.woff2',
  'fonts/alegreya-sans-sc-500-greek-ext.woff2',
  'fonts/alegreya-sans-sc-500-greek.woff2',
  'fonts/alegreya-sans-sc-500-latin-ext.woff2',
  'fonts/alegreya-sans-sc-500-latin.woff2',
  'fonts/alegreya-sans-sc-500-vietnamese.woff2',
  'fonts/alegreya-sans-sc-700-cyrillic-ext.woff2',
  'fonts/alegreya-sans-sc-700-cyrillic.woff2',
  'fonts/alegreya-sans-sc-700-greek-ext.woff2',
  'fonts/alegreya-sans-sc-700-greek.woff2',
  'fonts/alegreya-sans-sc-700-latin-ext.woff2',
  'fonts/alegreya-sans-sc-700-latin.woff2',
  'fonts/alegreya-sans-sc-700-vietnamese.woff2',
  'fonts/caveat-500-cyrillic-ext.woff2',
  'fonts/caveat-500-cyrillic.woff2',
  'fonts/caveat-500-latin-ext.woff2',
  'fonts/caveat-500-latin.woff2',
  'fonts/cinzel-decorative-700-latin-ext.woff2',
  'fonts/cinzel-decorative-700-latin.woff2',
  'fonts/fonts.css',
  'fonts/la-belle-aurore-400-latin-ext.woff2',
  'fonts/la-belle-aurore-400-latin.woff2',
  'fonts/marck-script-400-cyrillic.woff2',
  'fonts/marck-script-400-latin-ext.woff2',
  'fonts/marck-script-400-latin.woff2',
  'goatcounter.js',
  'icons/apple-180.png',
  'icons/favicon-32.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/maskable-512.png',
  'icons/og.png',
  'index.html',
  'manifest.webmanifest',
  'world.js'
];
const CACHE = 'villaggio-' + VERSION;

self.addEventListener('install', e => {
  /* cache: 'reload' takes the files from the network, not from the browser's memory (GitHub keeps it
     10 minutes): without it, Safari kept the old pages again. */
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('villaggio-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

/* First the saved copy (fast and offline); if it is missing, the network. */
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(req, { ignoreSearch: true });
    if (hit) return hit;
    try {
      const res = await fetch(req);
      if (res.ok) c.put(req, res.clone());
      return res;
    } catch (err) {
      if (req.mode === 'navigate') return c.match('index.html');
      throw err;
    }
  }));
});
