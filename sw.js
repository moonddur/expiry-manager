const CACHE='expiry-manager-shell-v16';
const ROOT=new URL('./',self.location.href).href;
const ASSETS=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'].map(x=>new URL(x,ROOT).href);
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS))));
self.addEventListener('activate',event=>event.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('expiry-manager-shell-')&&k!==CACHE)await caches.delete(k);await self.clients.claim();})()));
self.addEventListener('fetch',event=>{
 const r=event.request,u=new URL(r.url);
 if(r.method!=='GET'||u.origin!==self.location.origin||!u.href.startsWith(ROOT))return;
 if(r.mode==='navigate'){
 event.respondWith((async()=>{const c=await caches.open(CACHE);try{const res=await fetch(r);if(res.ok&&(u.pathname===new URL(ROOT).pathname||u.pathname===new URL('index.html',ROOT).pathname)){await c.put(new URL('index.html',ROOT).href,res.clone());}if(res.ok)return res;const cached=await c.match(new URL('index.html',ROOT).href);return cached||res;}catch(e){return (await c.match(new URL('index.html',ROOT).href))||Response.error();}})());return;
 }
 if(ASSETS.includes(u.href))event.respondWith((async()=>{const c=await caches.open(CACHE);return (await c.match(r))||fetch(r);})());
});
