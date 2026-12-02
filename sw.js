/* DermQuest service worker. Precaches the app shell and ALL ciphertext so the app works offline.
   Only encrypted files and the lock screen are cached; plaintext never touches the cache. */
const VERSION = '27edf8f40742';
const CACHE = 'dermquest-' + VERSION;
const PRECACHE = ["./", "index.html", "lock.js", "manifest.webmanifest", "a.bin", "keywrap.json", "icons/apple-touch-icon.png", "icons/favicon-32.png", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png", "m/060564f5833a0c349817.bin", "m/0690ad0b167bb8cba6c5.bin", "m/0b9996d5562aa9ea4e5e.bin", "m/12326357dc899f6261a2.bin", "m/136930e8cfbb06124ba7.bin", "m/1611aab5247235c4a83e.bin", "m/194fcc6e035b53cb9847.bin", "m/1b05608b672b46be93bd.bin", "m/1cec74aae974998d6abd.bin", "m/211b9132f083fa6f32a8.bin", "m/215e9baced6a8cb8e0b0.bin", "m/22e17e7a97e489900432.bin", "m/274ca27185d5c2b694e4.bin", "m/28fe6fd8234e31918e25.bin", "m/2a296a10a32691e1c70a.bin", "m/2ed4de8f3fed01e84f47.bin", "m/2f7bcb7f7fce71d153d6.bin", "m/2fb0ecb4d24afaf8534e.bin", "m/35dee39ab8634311fbf8.bin", "m/3632d66ecad1c62eae88.bin", "m/36a72b92424199e757b0.bin", "m/39c583c6ab8996b62c2e.bin", "m/3bace7a732df6df28b4d.bin", "m/3ea8298e715a175b8fee.bin", "m/416fbdf38e70c77461c8.bin", "m/41ba71b76d17c19b5b04.bin", "m/41eb290c8a6961831f10.bin", "m/4bf67825db9489c90cad.bin", "m/4f04ef0cb98a3b44fe23.bin", "m/53df6a180c913326f701.bin", "m/5400db4e9504cdd9f24b.bin", "m/5ca328c37688bfff73f4.bin", "m/5e1745b423cf70869216.bin", "m/5eb2d1ca11c7ae6a2cc2.bin", "m/619773b129212f3c4797.bin", "m/6501faf4af93c4ae07d1.bin", "m/689ca760ea12fde5d868.bin", "m/69428c78558a2e2de876.bin", "m/6f33a154351761757f64.bin", "m/7201c199c2819a23e16c.bin", "m/79cead9b4f8a903e36f0.bin", "m/7a11f0ceef3ee9404122.bin", "m/7f9a069be3d81c59e72f.bin", "m/81c972ae319a61afec84.bin", "m/82ac8300ca21a0d8523f.bin", "m/84de56f7a1c2c2950781.bin", "m/887a8a65c0f4dc340e0c.bin", "m/8a3574732cef36a8e19c.bin", "m/8e6c928d99966d9a18c8.bin", "m/8f011d47b9ab3f1c2bc6.bin", "m/9bc24322609058980032.bin", "m/9cf94ade36c5b7087ce0.bin", "m/a536150f966b0f0733a5.bin", "m/a8f9ce6118a6f7f1e446.bin", "m/ac570d56ebf13121e170.bin", "m/afe737e70e607971f654.bin", "m/b018bbc4e77c71f9a932.bin", "m/b19654bc1e39e1a93a13.bin", "m/b3d7c9e90c4baaffefd1.bin", "m/b51e9e9ad437a9c65c54.bin", "m/b780aeb9b217650dc46e.bin", "m/be37c6ddf1bf4684e34f.bin", "m/bfb73d2ee886c2e9e3d8.bin", "m/c539ff429e3a50bb99ed.bin", "m/cf7d526b8424cef4e7b5.bin", "m/d1c47f73f714b4f91c57.bin", "m/d362a8d33cc43451df33.bin", "m/d630bfbe9f42ee3a8955.bin", "m/d6c3b710aab1879e1372.bin", "m/d8f00eac77cfce3a1607.bin", "m/d9c6ad870dd54ef265ca.bin", "m/de2f881b6c2a1d056ba5.bin", "m/e0ca52e029cb438d1037.bin", "m/e144d2bcf7eeb04ddccd.bin", "m/e244df9a85be9d3a0deb.bin", "m/e33322340527500f94b1.bin", "m/e4826ac3eb9459457900.bin", "m/e61b17bf122f9c51c006.bin", "m/ec0c21d1d9a227dbf304.bin", "m/ef5aea2847f379faceee.bin", "m/f4bd3a12805fc078a9ce.bin", "m/fdedbaec82a2e9bcb5e0.bin", "m/febfcb24ef9be4ecf6e1.bin", "m/ff1788a1ee6e85377a8a.bin"];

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
