// Ndar Santé : mode hors ligne
const C="ndar-sante-v16",F=["./","index.html","social/","garde.js","manifest.webmanifest","icon-180.png","icon-192.png","icon-512.png","img/pont.jpg","img/quais.jpg","img/nuit.jpg","img/ouverture.jpg"];
const FONTS=/^https:\/\/fonts\.(googleapis|gstatic)\.com\//;
// Délai maximal d'attente du réseau avant d'afficher la copie enregistrée (signal faible)
const WAIT=3000;
// Après un délai dépassé, le réseau est jugé lent pendant 20 s : la copie est servie tout de suite (mise à jour en arrière-plan)
let slowUntil=0;
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)));self.skipWaiting()});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET")return;const u=new URL(r.url);
  // Polices : copie locale d'abord
  if(FONTS.test(r.url)){e.respondWith(caches.match(r).then(m=>m||fetch(r).then(n=>{if(n.ok||n.type==="opaque"){const c=n.clone();caches.open(C).then(x=>x.put(r,c)).catch(()=>{})}return n})));return}
  if(u.origin!==location.origin)return;
  // Les échanges avec le serveur (avis, administration) ne sont jamais gardés
  if(u.pathname.startsWith("/api/"))return;
  // La vidéo d'ouverture n'est jamais mise en cache (trop lourde)
  if(u.pathname.endsWith(".mp4"))return;
  const saved=()=>caches.match(r,{ignoreSearch:true}).then(m=>m||(r.mode==="navigate"?caches.match("index.html"):undefined));
  // Site : réseau d'abord pour avoir la garde à jour ; si le réseau ne répond pas en 3 s ou échoue, la dernière copie
  const net=fetch(r).then(n=>{if(n.status===200){const c=n.clone();caches.open(C).then(x=>x.put(r,c)).catch(()=>{})}return n});
  e.waitUntil(net.catch(()=>{}));
  e.respondWith(new Promise(res=>{let done=false;const give=v=>{if(!done){done=true;res(v)}};
    const tm=setTimeout(()=>{slowUntil=Date.now()+20000;saved().then(m=>{if(m)give(m)})},Date.now()<slowUntil?0:WAIT);
    net.then(n=>{clearTimeout(tm);give(n)},()=>{clearTimeout(tm);saved().then(m=>give(m||Response.error()))})}))});
