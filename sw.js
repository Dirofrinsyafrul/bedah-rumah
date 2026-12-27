// Menyimpan kerangka aplikasi supaya tetap terbuka tanpa sinyal. Data dan panggilan Google tidak disimpan di sini.
const NAMA='bedah-rumah-4',ISI=['./','index.html','google.js','config.js','manifest.webmanifest','ikon-192.png','ikon-512.png'];
addEventListener('install',e=>{skipWaiting();e.waitUntil(caches.open(NAMA).then(c=>c.addAll(ISI)))});
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!=NAMA).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!='GET'||u.origin!=location.origin)return;
 e.respondWith(fetch(e.request).then(r=>{if(r.ok){const s=r.clone();caches.open(NAMA).then(c=>c.put(e.request,s))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||(e.request.mode=='navigate'?caches.match('index.html'):Response.error()))))});
