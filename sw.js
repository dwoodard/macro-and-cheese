const build='19'
const version='macro-and-cheese-v'+build
const files=['index.html','share.html','og-mighty-mac.jpg','foods.js','everyday.js','prepared.js','food5.webp','food6.webp','plan.js','portions.js','app.js','ui.js','scan.js','style.css','food0.webp','food1.webp','food2.webp','food3.webp','food4.webp','app.webmanifest','mac-192.png','mac-512.png']
const base=self.registration.scope
self.oninstall=e=>e.waitUntil((async()=>{
 const cache=await caches.open(version)
 await cache.addAll(files.map(path=>new Request(new URL(path+'?build='+build,base),{cache:'reload'})))
 await self.skipWaiting()
})())
self.onactivate=e=>e.waitUntil((async()=>{
 await clients.claim()
 await Promise.all((await caches.keys()).filter(k=>k.startsWith('macro-and-cheese-')&&k!==version).map(k=>caches.delete(k)))
})())
self.onmessage=e=>{if(e.data==='build')e.ports[0]?.postMessage(build)}
self.onfetch=e=>{
 const u=new URL(e.request.url)
 if(e.request.method!=='GET'||!u.href.startsWith(base))return
 const path=u.pathname.slice(new URL(base).pathname.length)||'index.html'
 if(!files.includes(path))return
 e.respondWith(caches.open(version).then(c=>c.match(new URL(path,base).href,{ignoreSearch:true})).then(r=>r||fetch(e.request)))
}
