// Keep only the game shell and artwork offline. Stream the six movies on demand.
const CACHE='atg-v25-underground06';
const FILES=[
  "./",
  "./index.html",
  "./air.js?v=06",
  "./assets/copper.webp",
  "./assets/gt.webp",
  "./assets/hatch.webp",
  "./assets/horizon.webp",
  "./assets/sedan.webp",
  "./assets/tar.jpg",
  "./assets/tower.webp",
  "./audio.js?v=06",
  "./boot.js?v=06",
  "./career.js?v=06",
  "./cinema.js?v=06",
  "./content.js?v=06",
  "./cover.webp",
  "./crews.js?v=06",
  "./district.js?v=06",
  "./drive.js?v=06",
  "./fleet.js?v=06",
  "./game.js?v=06",
  "./hooks.js?v=06",
  "./icon-192.png",
  "./icon-512.png",
  "./icon-maskable-512.png",
  "./lite.js?v=06",
  "./look.js?v=06",
  "./manifest.webmanifest?v=06",
  "./meta.js?v=06",
  "./night.css?v=06",
  "./rush.js?v=06",
  "./rush3d.js?v=06",
  "./showroom.webp",
  "./sponsors.js?v=06",
  "./sprint.js?v=06",
  "./studio.js?v=06",
  "./styles.css?v=06",
  "./thumbs.js?v=06",
  "./tour.js?v=06",
  "./tracks.js?v=06",
  "./underground.css?v=06",
  "./underground.js?v=06",
  "./viewer.js?v=06",
  "./visuals.js?v=06"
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
