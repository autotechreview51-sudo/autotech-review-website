// Keep only the game shell and artwork offline. Stream the six movies on demand.
const CACHE='atg-v26-underground08';
const FILES=[
  "./",
  "./index.html",
  "./air.js?v=08",
  "./assets/copper.webp",
  "./assets/gt.webp",
  "./assets/hatch.webp",
  "./assets/horizon.webp",
  "./assets/sedan.webp",
  "./assets/tar.jpg",
  "./assets/tower.webp",
  "./audio.js?v=08",
  "./boot.js?v=08",
  "./career.js?v=08",
  "./cinema.js?v=08",
  "./content.js?v=08",
  "./cover.webp",
  "./crews.js?v=08",
  "./district.js?v=08",
  "./drive.js?v=08",
  "./fleet.js?v=08",
  "./game.js?v=08",
  "./hooks.js?v=08",
  "./icon-192.png",
  "./icon-512.png",
  "./icon-maskable-512.png",
  "./key-logic.js?v=08",
  "./legacy.js?v=08",
  "./lite.js?v=08",
  "./look.js?v=08",
  "./manifest.webmanifest?v=08",
  "./meta.js?v=08",
  "./night.css?v=08",
  "./rush.js?v=08",
  "./rush3d.js?v=08",
  "./showroom.webp",
  "./sponsors.js?v=08",
  "./sprint.js?v=08",
  "./studio.js?v=08",
  "./styles.css?v=08",
  "./thumbs.js?v=08",
  "./tour.js?v=08",
  "./tracks.js?v=08",
  "./underground.css?v=08",
  "./underground.js?v=08",
  "./viewer.js?v=08",
  "./visuals.js?v=08"
];
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 await cache.addAll(FILES.map(path=>new Request(new URL(path,self.registration.scope),{cache:'reload'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(/^atg-v[0-9]+(?:-gt|-underground[0-9]+)?$/.test(key)&&key!==CACHE)await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET'||!req.url.startsWith(self.registration.scope)||req.headers.has('range'))return;
 const path='./'+req.url.slice(self.registration.scope.length).split('?')[0];
 if(path!=='./'&&!FILES.some(file=>file.split('?')[0]===path))return;
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  const hit=await cache.match(req);
  if(hit&&req.mode!=='navigate')return hit;
  try{return await fetch(req)}
  catch{return hit||await cache.match(req,{ignoreSearch:true})||Response.error()}
 })());
});
