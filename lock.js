/* DermQuest unlock shell. Public file: contains no study content.
   Everything sensitive (cards, figures, app code) is AES-256-GCM ciphertext (a.bin, m/*.bin).
   Password -> PBKDF2-SHA256 (600k, public salt) -> KEK -> unwraps the random content key (keywrap.json). */
(function () {
'use strict';
const $ = s => document.querySelector(s);
const te = new TextEncoder(), td = new TextDecoder();
const b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const DB = 'dermquest-auth', STORE = 'kv', KEYNAME = 'aes-key';

/* ---------- tiny IndexedDB key store (non-extractable CryptoKey) ---------- */
function idb() { return new Promise((res, rej) => { const r = indexedDB.open(DB, 1); r.onupgradeneeded = () => r.result.createObjectStore(STORE); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); }
async function kvGet(k) { try { const db = await idb(); return await new Promise((res, rej) => { const q = db.transaction(STORE).objectStore(STORE).get(k); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); }); } catch (_) { return undefined; } }
async function kvSet(k, v) { const db = await idb(); return new Promise((res, rej) => { const t = db.transaction(STORE, 'readwrite'); t.objectStore(STORE).put(v, k); t.oncomplete = res; t.onerror = () => rej(t.error); }); }
async function kvDel(k) { try { const db = await idb(); return await new Promise(res => { const t = db.transaction(STORE, 'readwrite'); t.objectStore(STORE).delete(k); t.oncomplete = res; t.onerror = res; }); } catch (_) {} }

/* ---------- crypto (key wrapping, v2) ----------
   password --PBKDF2-SHA256(600k, salt from keywrap.json)--> KEK --AES-GCM unwrap--> CEK --AES-GCM--> content */
const AAD_WRAP = te.encode('dq-keywrap-v2');
const hex = h => Uint8Array.from(h.match(/../g) || [], x => parseInt(x, 16));
async function deriveKek(pw, kw) {
  const base = await crypto.subtle.importKey('raw', te.encode(pw), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: hex(kw.s), iterations: kw.i, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
}
async function unwrapCek(pw, kw) {   // throws WrongKey on a wrong password
  if (!kw || kw.v !== 2 || !(kw.i >= 600000)) throw new Error('bad keywrap');
  const kek = await deriveKek(pw, kw);
  let raw;
  try { raw = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: hex(kw.n), additionalData: AAD_WRAP }, kek, hex(kw.c)); }
  catch (e) { throw new WrongKey('wrong password'); }
  return crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']);   // non-extractable CEK
}
async function decryptFile(key, name, buf) {
  const u = new Uint8Array(buf);
  return crypto.subtle.decrypt({ name: 'AES-GCM', iv: u.slice(0, 12), additionalData: te.encode(name) }, key, u.slice(12));
}
async function fetchBuf(path) { const r = await fetch(path); if (!r.ok) throw new Error('net:' + path + ' ' + r.status); return r.arrayBuffer(); }

class WrongKey extends Error {}
async function openBundle(key) {
  const buf = await fetchBuf('a.bin');
  try { return JSON.parse(td.decode(await decryptFile(key, 'a.bin', buf))); }
  catch (e) { throw new WrongKey('wrong key'); }
}

/* ---------- boot the decrypted app ---------- */
async function boot(key, bundle, setMsg) {
  const urls = {}, entries = Object.entries(bundle.images);
  let done = 0;
  await Promise.all(entries.map(async ([k, file]) => {
    const pt = await decryptFile(key, file, await fetchBuf(file));
    urls[k] = URL.createObjectURL(new Blob([pt], { type: (bundle.imgtypes || {})[k] || 'image/jpeg' }));
    if (setMsg && ++done % 12 === 0) setMsg('Decrypting figures… ' + done + '/' + entries.length, true);
  }));
  const st = document.createElement('style'); st.id = 'app-css'; st.textContent = bundle.css; document.head.appendChild(st);
  document.body.innerHTML = bundle.body;
  document.body.classList.add('unlocked');
  document.title = 'DermQuest';
  window.DERM_DATA = bundle.data; window.DERM_IMAGES = urls;
  const sc = document.createElement('script'); sc.textContent = bundle.js; document.body.appendChild(sc);
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (_) {}
}

/* ---------- service worker ---------- */
let swReady = Promise.resolve();
if ('serviceWorker' in navigator) {
  swReady = navigator.serviceWorker.register('sw.js').then(reg => {
    const installed = new Promise(res => {
      const w = reg.installing || reg.waiting || reg.active;
      if (!w || w.state === 'activated') return res();
      w.addEventListener('statechange', () => { if (w.state === 'activated' || w.state === 'redundant') res(); });
    });
    return Promise.race([installed, new Promise(r => setTimeout(r, 25000))]);
  }).catch(e => console.warn('SW registration failed', e));
}

/* ---------- lock / sign-out ---------- */
window.DQLock = {
  async lock() { await kvDel(KEYNAME); location.replace(location.pathname.replace(/[^/]*$/, '')); },
  async lockAndErase() {
    await kvDel(KEYNAME);
    try { const regs = await navigator.serviceWorker.getRegistrations(); await Promise.all(regs.map(r => r.unregister())); } catch (_) {}
    try { const ks = await caches.keys(); await Promise.all(ks.map(k => caches.delete(k))); } catch (_) {}
    location.replace(location.pathname.replace(/[^/]*$/, ''));
  }
};

/* ---------- UI ---------- */
const form = $('#form'), pw = $('#pw'), msg = $('#msg'), go = $('#go');
function setMsg(t, ok) { msg.textContent = t || ''; msg.className = ok ? 'ok' : ''; }
$('#show').addEventListener('click', () => { const s = pw.type === 'password'; pw.type = s ? 'text' : 'password'; $('#show').textContent = s ? 'Hide' : 'Show'; });

async function offlineNote() {
  try { if (await caches.match('a.bin')) $('#off').textContent = '✓ Saved for offline use on this device'; } catch (_) {}
}

async function getKeywrap() { const r = await fetch('keywrap.json'); if (!r.ok) throw new Error(r.status === 404 ? 'This app has not been set up with a password yet.' : 'net:keywrap.json ' + r.status); return r.json(); }

async function autoUnlock() {
  const key = await kvGet(KEYNAME);
  if (!key) return false;
  setMsg('Unlocking…', true);
  try { const bundle = await openBundle(key); await boot(key, bundle, setMsg); return true; }
  catch (e) {
    if (e instanceof WrongKey) { await kvDel(KEYNAME); setMsg('Password changed or updated. Please sign in again.'); }
    else { setMsg('Could not load the app (offline before first unlock?). ' + e.message); }
    return false;
  }
}

form.addEventListener('submit', async ev => {
  ev.preventDefault();
  if (!pw.value) return;
  go.disabled = true; setMsg('Checking password…', true);
  try {
    await swReady;                       // let the service worker cache ciphertext first (one download)
    const kw = await getKeywrap();
    let key, bundle;
    try { key = await unwrapCek(pw.value, kw); bundle = await openBundle(key); }
    catch (e) {
      if (e instanceof WrongKey) {
        setMsg('Wrong password. Try again.'); form.classList.remove('shake'); void form.offsetWidth; form.classList.add('shake');
        pw.select(); go.disabled = false; return;
      }
      throw e;
    }
    if ($('#remember').checked) { try { await kvSet(KEYNAME, key); } catch (e) { console.warn('could not remember key', e); } }
    setMsg('Unlocked. Decrypting…', true);
    await boot(key, bundle, setMsg);
  } catch (e) {
    console.error(e);
    setMsg('Could not load the app: ' + (e.message || e) + '. Check your connection and try again.');
    go.disabled = false;
  }
});

(async function init() {
  offlineNote(); swReady.then(offlineNote);
  const ok = await autoUnlock();
  if (!ok) { pw.focus({ preventScroll: true }); }
})();
})();
