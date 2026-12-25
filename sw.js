// Offline public app shell only. Never cache API responses or private data.
const CACHE='collection-public-shell-20261226-live-v1';
const ROOT=new URL('./',self.registration.scope);
const urls=['index.html','styles.css?v=20261226-live','app.js?v=20261226-live','assets/library-walk.js','assets/library.webp','assets/shelf-texture.webp','assets/favicon.svg'].map(p=>new URL(p,ROOT).href);
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 await cache.addAll(urls.slice(0,3));
 await Promise.allSettled(urls.slice(3).map(url=>cache.add(url)));
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('collection-public-shell-')&&key!==CACHE)await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url);
 if(req.method!=='GET'||url.origin!==ROOT.origin||!url.pathname.startsWith(ROOT.pathname))return;
 if(req.mode==='navigate'&&(url.pathname===ROOT.pathname||url.pathname===new URL('index.html',ROOT).pathname)){
  event.respondWith((async()=>{try{return await fetch(req)}catch{return (await caches.match(urls[0]))||Response.error()}})());return;
 }
 if(!urls.includes(url.href))return;
 event.respondWith((async()=>{const cache=await caches.open(CACHE);try{const res=await fetch(req);if(res.ok)await cache.put(req,res.clone());return res}catch{return (await cache.match(req))||Response.error()}})());
});
