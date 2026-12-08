/* DermQuest service worker. Precaches the app shell and ALL ciphertext so the app works offline.
   Only encrypted files and the lock screen are cached; plaintext never touches the cache. */
const VERSION = 'db5233cf5a0c';
const CACHE = 'dermquest-' + VERSION;
const PRECACHE = ["./", "index.html", "lock.js", "manifest.webmanifest", "a.bin", "keywrap.json", "icons/apple-touch-icon.png", "icons/favicon-32.png", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-maskable-512.png", "m/02bae789d883e57e0cc4.bin", "m/0609284247acfcea984b.bin", "m/06a16712698744e10c00.bin", "m/085c396a688d6bbd4dce.bin", "m/090c962b44f1a91bcdc3.bin", "m/12221065a58ff1afeeb1.bin", "m/1441004b1955ffb31853.bin", "m/185f6eb4b676a86ec8d8.bin", "m/19790bdf1a8e6c0fbf65.bin", "m/1acdb8191815bf4a4e6f.bin", "m/1f3b7967aff40d6eafcf.bin", "m/25890d6e5256785b72c4.bin", "m/27f64cc7d0f7c0611ce2.bin", "m/28a15bb9f24c68805437.bin", "m/2d46d7fee32dcf78510b.bin", "m/32b300098b536a061f3c.bin", "m/3bd0cc661faee9be7dd4.bin", "m/3e7a30833df47a7465b4.bin", "m/404691bb8fa500040274.bin", "m/42fd1b360f2ef00259d4.bin", "m/46b659729a7837b37d20.bin", "m/4acc21eaa8e3298125df.bin", "m/4b2db82e5c4781b8d47a.bin", "m/4bce050d730b1d6374ab.bin", "m/4d3fc11731ead1d3689e.bin", "m/4d660b4c11c40b057adb.bin", "m/4d82704a8d0b2deb1bfd.bin", "m/4f4117a9bc92eb6838eb.bin", "m/4f9c6a6826395caff0f6.bin", "m/503e5f9e1755a5e8d888.bin", "m/50b6d883abc795a55b3e.bin", "m/53acbb33dd6bf9b2afb6.bin", "m/54059068c50c2ce4f5f0.bin", "m/55410b470e70d4e2b4c9.bin", "m/574156540af8a641cb24.bin", "m/59b391f3137a2378cb75.bin", "m/5d3910acabc1d4420302.bin", "m/5f8cde34390aa69a77d1.bin", "m/5f9d2bb3946bcdf2c3ce.bin", "m/5fa1484e4a5304aff4c7.bin", "m/6072a237037ad93cacb2.bin", "m/60f6a082305a1e02f523.bin", "m/621110b050bc15f1cf00.bin", "m/622808baaf345f7cc646.bin", "m/648ab1d316a0eae7f828.bin", "m/661c9010f0528a5a2c13.bin", "m/676f517a9da75ea4986c.bin", "m/78262560973b8eca68e5.bin", "m/799cfbc771516b9976b9.bin", "m/799d7679eb83bca2da5c.bin", "m/7a6c70538b07e44f61a9.bin", "m/7c0cebad53429770f9de.bin", "m/7f2dec663703774de420.bin", "m/8153eaeb06ee20296837.bin", "m/84807ccd1905939cc541.bin", "m/84b98b49392d319dd17d.bin", "m/85b82b235c8ff927dd41.bin", "m/86fe444c72227d95a9b0.bin", "m/89c2e52e100d301e84c3.bin", "m/8c615872eaf972bfcae3.bin", "m/8da7b1bb2f7c14f1cd61.bin", "m/8f2d89005f891e0c0132.bin", "m/91a255ae5c97279acac1.bin", "m/93d78efde0adeb02bae2.bin", "m/942ece1deacd687ac846.bin", "m/967dda4ab438f04525c8.bin", "m/97fd3c8488e8cf774659.bin", "m/9a86275c1cf4de4b480f.bin", "m/9b52b5e2318618f004c6.bin", "m/9c3fb5d3bfa1894427d1.bin", "m/9f3ba94296d721b9ecb1.bin", "m/9fbe61c33de6a416c0de.bin", "m/9fd3b22292021e1f9a7b.bin", "m/9fee03dadcd125d39814.bin", "m/a772e6ce574e5c24ab9c.bin", "m/a9875e6a8f32a9fb908e.bin", "m/ab9ffbfc12dc6a411197.bin", "m/abbd6e88594452d15247.bin", "m/acb6df9117c0282be96f.bin", "m/adcdee8b7b0803093ceb.bin", "m/af3df2a7c7fccc7d1c61.bin", "m/b51cad1039971d9be1bc.bin", "m/b63f913592d542b36f80.bin", "m/b85fbda98c78710734d2.bin", "m/bb6be5f15b582135ca6d.bin", "m/be1832e088987b4cf1b3.bin", "m/be98266289d2e34cd274.bin", "m/bf674e480824a3bc8925.bin", "m/c16dd54a2fd01a6bccbc.bin", "m/c220e7636156a96fb6c0.bin", "m/c50e72695042fe0dd23c.bin", "m/c5f6b264a0bbd18bc1dc.bin", "m/c715779a5a975beb6945.bin", "m/cc8ed6a60e3143e1cd31.bin", "m/cee3b9378713c0b48143.bin", "m/d094d47c6fc93419e2fa.bin", "m/d8f43ee3b0b308d4ad50.bin", "m/d980c8b52d42e3bde2df.bin", "m/dc47f6631d11f561086e.bin", "m/ddfd93479dfb98e36408.bin", "m/de11b061a10fac82672d.bin", "m/de713745b6826002b754.bin", "m/def4989e1258695cfa29.bin", "m/e0442c1a4fc384147645.bin", "m/e496170283df736a6aa0.bin", "m/e8243e6060f7002fd29a.bin", "m/e8a781ce8f01233c2af1.bin", "m/ebb65c59c4b83e772012.bin", "m/ebc68e44ed86beb2772a.bin", "m/ec68c4f3ee9786067b36.bin", "m/ed1fcdab2eef11f9f13d.bin", "m/ef3bbddd3952c580ae7f.bin", "m/f067e428c02e358c0047.bin", "m/f182949cc225b72ac1a2.bin", "m/f2d2634be9660bd0ea81.bin", "m/f34c222ad829d965d8d7.bin", "m/f8bd730175f8b2f9ed57.bin", "m/f928bf0e5b4751e148f7.bin", "m/fd08aa2ae0aff7441e27.bin", "m/fe35896871d674a46a38.bin"];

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
