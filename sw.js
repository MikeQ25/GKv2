const CACHE='gk-programme-v10';
const ASSETS=['./index.html','./manifest.json'];
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)));
  self.skipWaiting();
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(keys=>
    Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))
  ));
  self.clients.claim();
});
self.addEventListener('fetch',e=>{
  if(e.request.url.includes('/videos/')){
    e.respondWith(caches.match(e.request).then(cached=>{
      if(cached) return cached;
      return fetch(e.request).then(resp=>{
        if(resp&&resp.status===200){
          const cl=resp.clone();
          caches.open(CACHE).then(c=>c.put(e.request,cl));
        }
        return resp;
      }).catch(()=>caches.match('./index.html'));
    }));
    return;
  }
  e.respondWith(
    caches.match(e.request).then(cached=>{
      if(cached) return cached;
      return fetch(e.request).then(resp=>{
        if(!resp||resp.status!==200||resp.type!=='basic'){
          return caches.match('./index.html')||resp;
        }
        const cl=resp.clone();
        caches.open(CACHE).then(c=>c.put(e.request,cl));
        return resp;
      }).catch(()=>caches.match('./index.html'));
    })
  );
});