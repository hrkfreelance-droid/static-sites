// Keeps the last good copy so the stories open with no signal inside the temple.
const V='aw-1';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(V).then(c=>c.addAll(['/','/icon.png','/manifest.webmanifest'])))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.pathname.startsWith('/api/'))return;
 const own=u.origin===location.origin;if(!own&&!/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))return;
 const net=()=>fetch(e.request).then(r=>{if(r.ok||r.type==='opaque'){const c=r.clone();e.waitUntil(caches.open(V).then(k=>k.put(e.request,c)))}return r});
 e.respondWith(own?net().catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('/'))):caches.match(e.request).then(r=>r||net()))});
