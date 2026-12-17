const prefix='frettrainer-', version=prefix+'v1';
const files=['index.html','manifest.webmanifest','icon-192.png','icon-512.png'];
const root=self.registration.scope;
self.addEventListener('install',event=>event.waitUntil(
 caches.open(version).then(cache=>cache.addAll(files.map(file=>new Request(new URL(file,root),{cache:'reload'}))))
));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const name of await caches.keys())if(name.startsWith(prefix)&&name!==version)await caches.delete(name);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET'||!req.url.startsWith(root))return;
 const path=req.url.slice(root.length).split('?')[0]||'index.html';
 if(!files.includes(path))return;
 event.respondWith((async()=>{
 const cache=await caches.open(version);
 const url=root+path;
 try{
 const res=await fetch(req);
 if(res.ok&&!res.redirected){
 try{await cache.put(url,res.clone())}catch{}
 return res;
 }
 return await cache.match(url)||res;
 }catch(err){
 const saved=await cache.match(url);
 if(saved)return saved;
 throw err;
 }
 })());
});
