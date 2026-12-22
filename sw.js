const CACHE='mealplanner-v1';
const URLS=['./','./index.html','https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap'];

self.addEventListener('install',function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){return c.addAll(URLS);}));
  self.skipWaiting();
});

self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.filter(function(k){return k!==CACHE;}).map(function(k){return caches.delete(k);}));
  }));
  self.clients.claim();
});

self.addEventListener('fetch',function(e){
  var url=new URL(e.request.url);
  // Don't cache Supabase API calls or CORS proxies
  if(url.hostname.includes('supabase')||url.hostname.includes('allorigins')||url.hostname.includes('corsproxy')){
    return;
  }
  e.respondWith(
    caches.match(e.request).then(function(cached){
      var fetched=fetch(e.request).then(function(response){
        if(response&&response.status===200){
          var clone=response.clone();
          caches.open(CACHE).then(function(c){c.put(e.request,clone);});
        }
        return response;
      }).catch(function(){return cached;});
      return cached||fetched;
    })
  );
});
