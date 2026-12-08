// Ndar Santé : mode hors ligne
const C="ndar-sante-v10",F=["./","index.html","social/","garde.js","manifest.webmanifest","icon-180.png","icon-192.png","icon-512.png","img/pont.jpg","img/quais.jpg","img/nuit.jpg","img/ouverture.jpg"];
const FONTS=/^https:\/\/fonts\.(googleapis|gstatic)\.com\//;
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)));self.skipWaiting()});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET")return;const u=new URL(r.url);
  // Polices : copie locale d'abord
  if(FONTS.test(r.url)){e.respondWith(caches.match(r).then(m=>m||fetch(r).then(n=>{const c=n.clone();caches.open(C).then(x=>x.put(r,c));return n})));return}
  if(u.origin!==location.origin)return;
  // Site : réseau d'abord pour avoir la garde à jour, sinon la dernière copie
  e.respondWith(fetch(r).then(n=>{if(n.ok){const c=n.clone();caches.open(C).then(x=>x.put(r,c))}return n}).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||(r.mode==="navigate"?caches.match("index.html"):undefined))))});
