const CACHE='coret-curiga-v4';
const FILES=["./", "./index.html", "./manifest.json", "./css/style.css", "./icons/icon-192.png", "./icons/icon-512.png", "./js/data.js", "./js/characters.js", "./js/audio.js", "./js/ui.js", "./js/drawing.js", "./js/offline.js", "./js/voting.js", "./js/main.js", "./js/online.js", "./js/voice.js"];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
// internet dulu biar update masuk, cache dipakai kalau offline
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||e.request.url.includes('/socket.io/'))return;e.respondWith(fetch(e.request).then(r=>{const copy=r.clone();if(r.ok)caches.open(CACHE).then(c=>c.put(e.request,copy));return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});
