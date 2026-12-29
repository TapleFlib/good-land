// Newest page when online; the last saved copy when offline or slow.
const C="verse-memory-77a5d8906d",FONTS="verse-memory-fonts",FILES=["./","manifest.webmanifest","icon-192.png","icon-512.png","apple-touch-icon.png"];
self.addEventListener("install",e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:"no-cache"})))))});
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith("verse-memory-")&&k!==C&&k!==FONTS).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{
  const r=e.request,u=new URL(r.url);if(r.method!=="GET")return;
  if(r.mode==="navigate"&&u.origin===location.origin){
    const net=fetch(r.url,{cache:"no-cache"}).then(async x=>{if(x.ok){const c=await caches.open(C);await c.put("./",x.clone())}return x});
    e.waitUntil(net.catch(()=>{}));
    const saved=()=>caches.match("./");
    e.respondWith(Promise.race([net.then(x=>x.ok?x:saved().then(s=>s||x)),new Promise(ok=>setTimeout(ok,4000)).then(async()=>(await saved())||net)]).catch(async()=>(await saved())||Response.error()));
  }else if(u.origin===location.origin)e.respondWith(caches.match(r).then(s=>s||fetch(r)));
  else if(/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))e.respondWith(caches.open(FONTS).then(async c=>{const s=await c.match(r);if(s)return s;const x=await fetch(r);if(x.ok||x.type==="opaque")c.put(r,x.clone());return x}));
});
