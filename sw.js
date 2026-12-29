// Always opens the saved page. Only the app's Update button replaces it (updates/updates.js).
const C="verse-memory-fa60fae37a",FONTS="verse-memory-fonts",PAGE="verse-memory-page",FILES=["manifest.webmanifest","icon-192.png","icon-512.png","apple-touch-icon.png"];
self.addEventListener("install",e=>{self.skipWaiting();const fresh=f=>new Request(f,{cache:"no-cache"});e.waitUntil(Promise.all([caches.open(C).then(c=>c.addAll(FILES.map(fresh))),caches.open(PAGE).then(async c=>{if(!await c.match("./"))await c.add(fresh("./"))})]))});
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith("verse-memory-")&&k!==C&&k!==FONTS&&k!==PAGE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{
  const r=e.request,u=new URL(r.url);if(r.method!=="GET")return;
  if(r.mode==="navigate"&&[".","index.html"].some(p=>new URL(p,location).pathname===u.pathname)){
    e.respondWith(caches.open(PAGE).then(async c=>{const s=await c.match("./");if(s)return s;const x=await fetch(r.url,{cache:"no-cache"});if(x.ok)await c.put("./",x.clone());return x}));
  }else if(u.origin===location.origin)e.respondWith(caches.match(r).then(s=>s||fetch(r)));
  // fonts and the Firebase program have fixed addresses that never change, so one download is enough
  else if(/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)||(u.hostname==="www.gstatic.com"&&u.pathname.startsWith("/firebasejs/")))e.respondWith(caches.open(FONTS).then(async c=>{const s=await c.match(r);if(s)return s;const x=await fetch(r);if(x.ok||x.type==="opaque")c.put(r,x.clone());return x}));
});
