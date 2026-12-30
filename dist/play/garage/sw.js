// Keep only the game shell and artwork offline. Stream the six movies on demand.
const CACHE='atg-v27-underground09';
const FILES=[
  "./",
  "./index.html",
  "./air.js?v=09",
  "./assets/chapters.webp",
  "./assets/copper.webp",
  "./assets/gt.webp",
  "./assets/hatch.webp",
  "./assets/horizon.webp",
  "./assets/sedan.webp",
  "./assets/tar.jpg",
  "./assets/tower.webp",
  "./assets/windows.webp",
  "./audio.js?v=09",
  "./boot.js?v=09",
  "./career.js?v=09",
  "./cinema.js?v=09",
  "./content.js?v=09",
  "./cover.webp",
  "./crews.js?v=09",
  "./district.js?v=09",
  "./drive.js?v=09",
  "./fleet.js?v=09",
  "./game.js?v=09",
  "./golden.js?v=09",
  "./harbour.css?v=09",
  "./harbour.js?v=09",
  "./hooks.js?v=09",
  "./icon-192.png",
  "./icon-512.png",
  "./icon-maskable-512.png",
  "./key-logic.js?v=09",
  "./legacy.js?v=09",
  "./lite.js?v=09",
  "./look.js?v=09",
  "./manifest.webmanifest?v=09",
  "./meta.js?v=09",
  "./night.css?v=09",
  "./rush.js?v=09",
  "./rush3d.js?v=09",
  "./showroom.webp",
  "./skyline.js?v=09",
  "./sponsors.js?v=09",
  "./sprint.js?v=09",
  "./studio.js?v=09",
  "./styles.css?v=09",
  "./thumbs.js?v=09",
  "./tour.js?v=09",
  "./tracks.js?v=09",
  "./underground.css?v=09",
  "./underground.js?v=09",
  "./viewer.js?v=09",
  "./visuals.js?v=09"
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
