const CACHE='gk-programme-v10';
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.add(self.registration.scope)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET') return;
  const url=new URL(e.request.url);
  if(url.pathname.includes('/videos/')){
    e.respondWith(caches.match(e.request).then(cached=>{
      if(cached) return cached;
      return fetch(e.request).then(resp=>{
        if(resp&&resp.status===200){const cl=resp.clone();caches.open(CACHE).then(c=>c.put(e.request,cl));}
        return resp;
      }).catch(()=>caches.match(e.request));
    }));
    return;
  }
  if(e.request.mode==='navigate'){
    e.respondWith(caches.match(e.request).then(cached=>{
      if(cached) return cached;
      return fetch(e.request).then(resp=>{
        if(!resp||resp.status!==200) return caches.match(self.registration.scope)||resp;
        const cl=resp.clone();caches.open(CACHE).then(c=>c.put(e.request,cl));return resp;
      }).catch(()=>caches.match(self.registration.scope));
    }));
    return;
  }
  e.respondWith(caches.match(e.request).then(cached=>{
    if(cached) return cached;
    return fetch(e.request).then(resp=>{
      if(!resp||resp.status!==200||resp.type==='opaque') return resp;
      const cl=resp.clone();caches.open(CACHE).then(c=>c.put(e.request,cl));return resp;
    }).catch(()=>caches.match(e.request));
  }));
});