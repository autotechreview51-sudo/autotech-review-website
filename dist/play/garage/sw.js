// Keep only the game shell and artwork offline. Stream the six movies on demand.
const CACHE='atg-v28-underground10';
const FILES=[
  "./",
  "./index.html",
  "./air.js?v=10",
  "./assets/chapters.webp",
  "./assets/copper.webp",
  "./assets/gt.webp",
  "./assets/hatch.webp",
  "./assets/horizon.webp",
  "./assets/sedan.webp",
  "./assets/tangerine.webp",
  "./assets/tar.jpg",
  "./assets/tower.webp",
  "./assets/windows.webp",
  "./audio.js?v=10",
  "./boot.js?v=10",
  "./career.js?v=10",
  "./cinema.js?v=10",
  "./content.js?v=10",
  "./cover.webp",
  "./crews.js?v=10",
  "./district.js?v=10",
  "./drive.js?v=10",
  "./fleet.js?v=10",
  "./game.js?v=10",
  "./golden.js?v=10",
  "./harbour.css?v=10",
  "./harbour.js?v=10",
  "./hooks.js?v=10",
  "./icon-192.png",
  "./icon-512.png",
  "./icon-maskable-512.png",
  "./key-logic.js?v=10",
  "./legacy.js?v=10",
  "./lite.js?v=10",
  "./look.js?v=10",
  "./manifest.webmanifest?v=10",
  "./meta.js?v=10",
  "./night.css?v=10",
  "./rush.js?v=10",
  "./rush3d.js?v=10",
  "./showroom.webp",
  "./skyline.js?v=10",
  "./sponsors.js?v=10",
  "./sprint.js?v=10",
  "./studio.js?v=10",
  "./styles.css?v=10",
  "./thumbs.js?v=10",
  "./tour.js?v=10",
  "./tracks.js?v=10",
  "./underground.css?v=10",
  "./underground.js?v=10",
  "./viewer.js?v=10",
  "./visuals.js?v=10"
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
