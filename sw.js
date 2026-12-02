/* DermQuest service worker. Precaches the app shell and ALL ciphertext so the app works offline.
   Only encrypted files and the lock screen are cached; plaintext never touches the cache. */
const VERSION = '9de13888ea00';
const CACHE = 'dermquest-' + VERSION;
const PRECACHE = ["./", "index.html", "lock.js", "manifest.webmanifest", "v.json", "a.bin", "icons/apple-touch-icon.png", "icons/favicon-32.png", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png", "m/000019a6153fc2974640.bin", "m/019ba1beae23d95f9409.bin", "m/029e516075c6c14b5db5.bin", "m/0f3768a6da8e75c2f4a8.bin", "m/1841868c74be84f8f2c6.bin", "m/19f9d1fb65ceef85b9e0.bin", "m/1c25dfae4873552e904d.bin", "m/25e27c1c943dcd7b66eb.bin", "m/27a678b9bbe277a9f23a.bin", "m/2cfed7d8ff4acf6bad09.bin", "m/32e512f1bee9f44924e4.bin", "m/37047830553d70ba1772.bin", "m/3bec2b06db8414051be6.bin", "m/3ea745ca3bfc2b0fb803.bin", "m/479b7c0d57ccadf8243a.bin", "m/4c1baf593d9b743ab553.bin", "m/4eeb26322f2ffd5999a9.bin", "m/51b3054965082d336d0f.bin", "m/52af7e7fcfe873a05430.bin", "m/5bda2872a02489197762.bin", "m/613e41d84dcb8ef60134.bin", "m/64efabe8db293afbc9a7.bin", "m/6ac9ade3f3c5e9fafda9.bin", "m/6c68fc31db90bf89ec71.bin", "m/6cb76def6951137fd1ff.bin", "m/6cf72d7e056aa4d92081.bin", "m/6d0c50c906695b24ddbb.bin", "m/6e6aeaf70f67fefc9270.bin", "m/704a911b6b94db0793b0.bin", "m/734568e25384e558bd35.bin", "m/7527572b4f1bed82b068.bin", "m/772a0ea1ca408ec65d17.bin", "m/7a052f114c4811f2faec.bin", "m/7ae5aadde479526805cd.bin", "m/802152bcd77d38554ab5.bin", "m/80b8e0b00478390061c1.bin", "m/84a9b7c09b1849104424.bin", "m/84c7426aa4fec69c771c.bin", "m/8500f929a55a909d7eaf.bin", "m/86628c3228bf290085f1.bin", "m/877a66192a30cb98bdfb.bin", "m/89869a39ffe8a51cefbd.bin", "m/8b5d3790e61a0760f797.bin", "m/901be075c2901d370704.bin", "m/9229a59d70a666b75ea3.bin", "m/96241b6372a49418a993.bin", "m/9b3e0ef7b0fc9b6c735d.bin", "m/9b534c83d3753126bcd7.bin", "m/9b67c0fcc0a324d5ba0c.bin", "m/9cb55472a62b14e86ca1.bin", "m/9f9f7ec10a080c2740bd.bin", "m/a0ac1185fcff5a8d2f89.bin", "m/a231bc0a96a28e8ef22f.bin", "m/a238ae09ae3091093569.bin", "m/a81c072928a57248c033.bin", "m/aea5ba38dbb5fbffc0d1.bin", "m/af4d2e13ced8dd9d6d12.bin", "m/b66539aa946c530e8a57.bin", "m/b72ff86b01a3085f6cb0.bin", "m/b82eb316084e3b126f36.bin", "m/b928cbcbf2e811bc78a4.bin", "m/bad66f922c849a76ba9d.bin", "m/bb00b0a11efe8c032185.bin", "m/c36fdf9da9c4e74aa7c3.bin", "m/c4ccfb79d0cba0d5f02c.bin", "m/d30c8cd6f4caf0856731.bin", "m/d43b0825ab32c2ec6dad.bin", "m/d51e5b3c0531d5499049.bin", "m/db687b8809b56a316bad.bin", "m/dd373221d1c6b5e19a9a.bin", "m/de204bf7747577936ddd.bin", "m/e14f47b27dad737e2686.bin", "m/e81df11bd24ce3f8dab1.bin", "m/ec02bfed5f474721d086.bin", "m/ed03eaddc7e043bab6a3.bin", "m/ee7e266e2dbb43eb52ad.bin", "m/ef4082644b8314c88e69.bin", "m/f1f8740e68cab59f4489.bin", "m/f3218ee932ee69ddb802.bin", "m/f4314023dee83a6aea11.bin", "m/f457fd498d9172a8ffeb.bin", "m/f770820233bab7c6b701.bin", "m/f82adc660cac76d12b84.bin", "m/ff6efb8a3bb88b70b7c3.bin"];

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
