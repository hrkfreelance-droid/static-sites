// Keeps the last good copy so the stories open with no signal inside the temple.
const V='aw-2';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(V).then(c=>c.addAll(['/','/icon.png','/manifest.webmanifest'])))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.pathname.startsWith('/api/'))return;
 const own=u.origin===location.origin;if(own&&u.pathname.startsWith('/audio/')){e.respondWith(sound(e.request,u));return}if(!own&&!/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))return;
 const net=()=>fetch(e.request).then(r=>{if(r.ok||r.type==='opaque'){const c=r.clone();e.waitUntil(caches.open(V).then(k=>k.put(e.request,c)))}return r});
 e.respondWith(own?net().catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('/'))):caches.match(e.request).then(r=>r||net()))});
// Sound files: keep the whole file, and answer the part requests that iPhones make.
async function sound(req,u){const c=await caches.open(V);let r=await c.match(u.pathname);
 if(!r){r=await fetch(u.pathname);if(!r.ok)return r;await c.put(u.pathname,r.clone())}
 const m=/bytes=(\d+)-(\d*)/.exec(req.headers.get('range')||'');if(!m)return r;
 const b=await r.arrayBuffer(),s=+m[1],t=m[2]?Math.min(+m[2],b.byteLength-1):b.byteLength-1;
 if(s>=b.byteLength)return new Response(null,{status:416,headers:{'Content-Range':`bytes */${b.byteLength}`}});
 return new Response(b.slice(s,t+1),{status:206,headers:{'Content-Type':'audio/mpeg','Accept-Ranges':'bytes','Content-Range':`bytes ${s}-${t}/${b.byteLength}`,'Content-Length':String(t-s+1)}})}
