// Per ogni nuova versione aumentare il numero.
const NOME='remember-v2';
const FILE=['./','index.html','manifest.json','onest.woff2','icon-192.png','icon-512.png','icon-maskable-512.png','apple-touch-icon.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(NOME).then(c=>c.addAll(FILE.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
// Cancella solo le vecchie copie di R€member, non quelle delle altre app dello stesso sito.
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('remember-')&&n!==NOME).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return;
  e.respondWith((async()=>{
    const c=await caches.open(NOME);
    if(e.request.mode==='navigate'){
      try{const r=await fetch(e.request.url,{cache:'no-cache'});if(r.ok)c.put('index.html',r.clone());return r}
      catch{return await c.match('index.html')||Response.error()}
    }
    return await c.match(e.request)||fetch(e.request);
  })());
});
