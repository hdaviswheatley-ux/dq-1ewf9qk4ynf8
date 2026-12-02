/* DermQuest service worker. Precaches the app shell and ALL ciphertext so the app works offline.
   Only encrypted files and the lock screen are cached; plaintext never touches the cache. */
const VERSION = '6ca33d38e2c0';
const CACHE = 'dermquest-' + VERSION;
const PRECACHE = ["./", "index.html", "lock.js", "manifest.webmanifest", "a.bin", "keywrap.json", "icons/apple-touch-icon.png", "icons/favicon-32.png", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png", "m/03a6e6b5136ea3d11609.bin", "m/05b592c10ebe1325baeb.bin", "m/0f35ce33ea83b24c9a3a.bin", "m/13d513c008a6709a56c1.bin", "m/157aa068992935dee291.bin", "m/15d5292b7e291fb5db87.bin", "m/1802a56bc510fe4ed4e8.bin", "m/19494a61617df06031ba.bin", "m/1a9fb2bc730e4357f5d5.bin", "m/1bd761fe952a819e8d42.bin", "m/1d67bc27b7c5ef496874.bin", "m/1e2e9a944d66a3864972.bin", "m/1ea6e5aa90790412b810.bin", "m/225636c08404fe478a7c.bin", "m/24e9f4765f838231d51f.bin", "m/2672fd91ae526ab31524.bin", "m/29daf5c924fe9512ddc3.bin", "m/2b9939531d09d4849c86.bin", "m/2c8301520736f7ea3446.bin", "m/2d6dca47e34cd133b6c6.bin", "m/303a73b8a27c37377e36.bin", "m/37ff843d46cfb49a8df1.bin", "m/389045f2374478cb4313.bin", "m/3aee3dcc6b10564b6180.bin", "m/3dadcd10dbbf3c7805a7.bin", "m/3e31af7873666e994ce4.bin", "m/419aae32cef9ed18716b.bin", "m/429c2cd1243d7f013f35.bin", "m/4b6264e844a31e8af567.bin", "m/511325302ba70baa5455.bin", "m/54cc3b1b0d84c8c221fc.bin", "m/5704c10df50cb9e7eccf.bin", "m/5f839dd97a2ddd2cf547.bin", "m/62d06e9a779a5c80a42c.bin", "m/6980471c5672c3532b63.bin", "m/6a5d00955b7f18cec217.bin", "m/6e9323e24a8199aaf0cb.bin", "m/701d9aa43eba0e34ac4e.bin", "m/737c8c4976e738a0b993.bin", "m/73957a9a50d24ecf3f81.bin", "m/787b1ff902374690e6cd.bin", "m/7b97e3a11ff94c88676d.bin", "m/7c634f2f8432adf746f9.bin", "m/7f66dd240d747c4551af.bin", "m/818496f3aeb1bc7ecb5d.bin", "m/81a9c4ecbc896179e121.bin", "m/846cf7e1aaf50b9f25b9.bin", "m/84d11801d8fbd46aad4d.bin", "m/880592c9b00825270eb2.bin", "m/8dc85170c2de726c467a.bin", "m/94929e2d9e78d9f988c4.bin", "m/95372629ccc4b7b2a3ba.bin", "m/9556f6b3433d2b199cc2.bin", "m/9663d16f6a004924d90a.bin", "m/976f497df857bbe5bedf.bin", "m/a2cdb000051c2138e551.bin", "m/a5b5888dd2f651bdec3e.bin", "m/a9cb555eec96e7cc86cf.bin", "m/b43e02eb136d871fb148.bin", "m/b57390a5026dd4a76876.bin", "m/be77f8c18242be6165eb.bin", "m/bee381bafc3caa1e9980.bin", "m/bf904e891946f5aa5106.bin", "m/c134738bb78c46f18c7c.bin", "m/c140c693d2e007ca740e.bin", "m/c46ff8df3d3995c1bc5a.bin", "m/c697aa90562931c226b5.bin", "m/c76e5dd90497d8e4c77b.bin", "m/cc5d6213b3c299c90770.bin", "m/cf8aa12b937001a05f2e.bin", "m/d165f887fcdafb0bda22.bin", "m/d6e5ffd362b8a9b90325.bin", "m/d7010e449300c2e482aa.bin", "m/da3ae4b1b285d6771f03.bin", "m/de28f4cb20465794e760.bin", "m/dfe8008f258dc08acd56.bin", "m/e86e63209076dbc54add.bin", "m/f0ff1b770112875424f2.bin", "m/f365af50fd124b3d0767.bin", "m/f56dd0edee0ddd101aad.bin", "m/f7a4cf7f461004d34522.bin", "m/f92101131acdaafb4e06.bin", "m/fba5dd115e8cd0147c50.bin", "m/ff2aad5692402ca30a05.bin"];

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await c.addAll(PRECACHE.map(u => new Request(u, { cache: 'reload' })));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('dermquest-') && k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const hit = await c.match(req, { ignoreSearch: true });
    if (hit) return hit;
    try {
      const res = await fetch(req);
      return res;
    } catch (err) {
      if (req.mode === 'navigate') { const shell = await c.match('index.html'); if (shell) return shell; }
      throw err;
    }
  })());
});
