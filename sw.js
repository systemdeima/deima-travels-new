/* Deima Travels app: keeps the site shell on the phone so it opens instantly and works on a weak connection.
   Pages and scripts: network first, cached copy as fallback. Photos and fonts: cache first. Quote requests are never cached. */
const V='deima-v72';
const SHELL=['./','./index.html','./manifest.webmanifest','./assets/app/icon-192.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET')return;
 const u=new URL(r.url);
 if(u.hostname.endsWith('logic.azure.com')||u.hostname.includes('powerplatform'))return;
 const media=u.hostname==='images.unsplash.com'||/\.(woff2?|png|jpe?g|webp|svg)$/.test(u.pathname);
 if(media){e.respondWith(caches.open(V).then(c=>c.match(r).then(hit=>hit||fetch(r).then(res=>{if(res.ok||res.type==='opaque')c.put(r,res.clone());return res}))));return}
 if(u.origin===location.origin||u.hostname==='cdn.jsdelivr.net'){
  e.respondWith(fetch(r,{cache:'no-cache'}).then(res=>{const cp=res.clone();caches.open(V).then(c=>c.put(r,cp));return res}).catch(()=>caches.match(r).then(m=>m||caches.match('./index.html'))));
 }
});
