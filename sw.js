/* DermQuest service worker. Precaches the app shell and ALL ciphertext so the app works offline.
   Only encrypted files and the lock screen are cached; plaintext never touches the cache. */
const VERSION = 'f77811e0a73f';
const CACHE = 'dermquest-' + VERSION;
const PRECACHE = ["./", "index.html", "lock.js", "manifest.webmanifest", "a.bin", "keywrap.json", "icons/apple-touch-icon.png", "icons/favicon-32.png", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png", "m/0081db9b5045b68708b4.bin", "m/01063a1560fc0a46edb3.bin", "m/01782e27d6a967249d95.bin", "m/026822abc6420b4cd17e.bin", "m/061d4fc9415532c8e9cf.bin", "m/0a119bf752459ba16816.bin", "m/0d2c9857ef0d65b6f95a.bin", "m/0e8ce07bc449e012036b.bin", "m/0f265c00ada6c28b2b65.bin", "m/1127970ce99a25455e4e.bin", "m/11bfc7082e3eba254873.bin", "m/120bd2c34b64170b1480.bin", "m/132a45e908abc8faeb47.bin", "m/16d5b4591de60890a195.bin", "m/19578209e55f674544a8.bin", "m/1bb3cbc6690e3dd7dea2.bin", "m/1ebbc770ff738e9c6c34.bin", "m/1f05387a1656e811323c.bin", "m/273880eb7bf8cc7c0750.bin", "m/27c7975bff7bf1ae5862.bin", "m/2ebb3203bfa92ae33d95.bin", "m/2f2244d3c161d7b5d548.bin", "m/2fb3648d34374cf7af46.bin", "m/3cac9bd8ece6a0687611.bin", "m/3ccc2c3cfabf348457af.bin", "m/3de273d8bfea23451112.bin", "m/3ef7beb76812249eec36.bin", "m/4019188ea3bdbd2436b4.bin", "m/43b86feec73cc8abc17c.bin", "m/446956bdf49249993e27.bin", "m/46a717c78b48c266d2d8.bin", "m/48ba0410d74c7afa1d0f.bin", "m/4adb304bb6bce9b481c1.bin", "m/4f79e1b8ecf12975762e.bin", "m/51d8e5ff03380177af0e.bin", "m/5226e5e74659bbdccbde.bin", "m/5379d9c53763099dbf9c.bin", "m/54c753aa9b2eca016150.bin", "m/586c50e5026381625e77.bin", "m/59b5bd983cb2ed58cb1f.bin", "m/5a83691c6bd57805d8b2.bin", "m/5f37faa0ed53c09f2dea.bin", "m/65a4ede9328043761645.bin", "m/6765ca2afaec54535a2f.bin", "m/67ca69339a7e15f989b1.bin", "m/69be2adb2b21e1dbf9ad.bin", "m/6a838bd8376aea5bcfd8.bin", "m/6d0d06331e15eafa9de0.bin", "m/6ea8ab3c707c1dfde779.bin", "m/709492f773f53a3c313a.bin", "m/745045f72537951cf367.bin", "m/754fe2b3fb94caf102d6.bin", "m/75a9b065a03967c219ae.bin", "m/7651b68e3eb443e3fdab.bin", "m/7bad439fe778a9928b85.bin", "m/7f71d8a98718785a42c4.bin", "m/7fedb32a3889cd90d870.bin", "m/825198eb7fa5f5f1bbc0.bin", "m/83469bda1578f51ad4d9.bin", "m/84e894cc5ae0a489bc2c.bin", "m/859eb7779e934971e901.bin", "m/866aad0bc713cee263e9.bin", "m/8d4ea331a695bad2c9b7.bin", "m/91f04d6cdf6688ef8c32.bin", "m/92a00c205ee52043850e.bin", "m/957fbee3999862a3dd83.bin", "m/96ec2615810cebceb97d.bin", "m/98f7aa37f3493e2b199a.bin", "m/9e3f2ecae19220594d6c.bin", "m/9ecd490ef52990a15b95.bin", "m/9f93be3038f99130e6e2.bin", "m/a1306d1e69cae512e741.bin", "m/a4f32cebcd6ec14eedd9.bin", "m/a4f9686abb1c734e3426.bin", "m/ab9d2ee21fcc00983fd8.bin", "m/acb2fd4354baad3f5e7b.bin", "m/acd40b919aa9a0aae0e2.bin", "m/b0c6d885c92ccb9f8121.bin", "m/b167ef7d4920c62bdd9c.bin", "m/b1a609b4c23bd322927f.bin", "m/b420ef250b37835d0886.bin", "m/b6cb798a6057c5cf8ddb.bin", "m/b85a89f24ad500fe38b2.bin", "m/b887569f761fa11b2187.bin", "m/bbc279e165fa3f099074.bin", "m/bbe0abb3a00703c43485.bin", "m/bbfed98bf04bc3570a83.bin", "m/bdd8130a6e77758e8ba7.bin", "m/bf1af16fd9ee79065058.bin", "m/bff41112b801d705175a.bin", "m/c0b5f5d76706582b932a.bin", "m/c29b7a8f69d09d2146a4.bin", "m/c31e59e820153a38ea7a.bin", "m/c701a8b5ff76548088ff.bin", "m/c878bc374f9065dcb64a.bin", "m/c8803bce79631c8c58f2.bin", "m/c9c274a10f3c91153f3c.bin", "m/cbe1e871ddad68305d1d.bin", "m/ccd8982cae2d511239d2.bin", "m/cf3328c7d9c5b002725b.bin", "m/d0d91009e48f73e586c5.bin", "m/d2b93a7fcbda9d666c1c.bin", "m/d44783e09b5a74c7c947.bin", "m/d699f96f43f4e8b5d401.bin", "m/d6e5728f09fbbb5968c7.bin", "m/d6ff74bc98fad1fd0206.bin", "m/d93159677435b43a499e.bin", "m/dfbe3f7579364c8b0c0b.bin", "m/e30dfb8843ed3633921f.bin", "m/e50774c7b05d2cd7d6ac.bin", "m/e51ebb8185deafc86f16.bin", "m/e86c807bdb7899f49556.bin", "m/e8aa0f6d7b2b0a5deb92.bin", "m/edaf208912ceccb11d04.bin", "m/effe18708c8eda1934c9.bin", "m/f00290fa981bcfeb82ce.bin", "m/f130dfe0bd221168b2f9.bin", "m/f27cfa04774fb69b4e67.bin", "m/fa7770ca9156c102052b.bin", "m/fe1624bddb0b51fe6332.bin"];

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
