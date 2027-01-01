/* Brightway Academy: keeps a copy of the website on the visitor's device.
   Pages: the newest copy if it arrives within 1.5 seconds, otherwise the saved one.
   News and lists: the newest copy if it arrives within 4 seconds, otherwise the saved one.
   Pictures and files: the saved copy, refreshed quietly. Sign-ins and personal records are never saved here. */
const C='bw-1',CORE=['/','/privacy.html','/favicon.ico','/icon-192.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>Promise.allSettled(CORE.map(u=>c.add(u)))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
const keep=(k,r)=>{if(r&&r.ok&&r.type==='basic'){const x=r.clone();return caches.open(C).then(c=>c.put(k,x)).catch(()=>{})}};
const first=(e,k,ms)=>{const net=fetch(e.request).then(r=>{e.waitUntil(Promise.resolve(keep(k,r)));return r});e.waitUntil(net.catch(()=>{}));
  return caches.match(k).then(old=>old?Promise.race([net.then(r=>r.ok?r:old).catch(()=>old),new Promise(y=>setTimeout(()=>y(old),ms))]):net)};
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin||r.headers.has('range'))return;
  if(u.pathname==='/admin.json'||u.pathname==='/sw.js'||/[?&]admin/.test(u.search))return;
  if(r.mode==='navigate'){e.respondWith(first(e,u.pathname,1500));return}
  if(/\.json$/.test(u.pathname)){e.respondWith(first(e,u.pathname,4000));return}
  if(/\.(png|jpe?g|webp|svg|ico|woff2?)$/.test(u.pathname)){const k=u.pathname+u.search,net=fetch(r).then(x=>{e.waitUntil(Promise.resolve(keep(k,x)));return x});e.respondWith(caches.match(k).then(old=>{if(old){e.waitUntil(net.catch(()=>{}));return old}return net}))}});
