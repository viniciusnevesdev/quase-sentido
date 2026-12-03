const recursos=["ancoras-053.mjs","digressao-054.mjs", "TOKENS_DESIGN.css", "app.css", "composicao-051.mjs", "contextos.mjs", "contextual.mjs", "demo.mjs", "desdobramentos.mjs", "entrada.mjs", "enunciados.mjs", "gramatica.mjs", "icon-192.png", "icon-512.png", "index.html", "manifest.webmanifest", "motor-040.mjs", "motor-legado.mjs", "motor.mjs", "operacoes-contextuais.mjs", "operacoes.mjs", "profissional-050.mjs", "repertorio-extra-050.mjs", "sessao.mjs"];
const escopo=self.registration.scope, cache='qs-pwa-014:'+escopo;
const urls=recursos.map(x=>new URL(x,escopo).href);
self.addEventListener('install',event=>event.waitUntil(caches.open(cache).then(c=>c.addAll(urls)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('qs-pwa-')&&k.endsWith(':'+escopo)&&k!==cache)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return;
 if(event.request.mode==='navigate'&&event.request.url.startsWith(escopo)){
  event.respondWith(caches.open(cache).then(async c=>(await c.match(new URL('index.html',escopo).href))??fetch(event.request)));return;
 }
 if(urls.includes(event.request.url))event.respondWith(caches.open(cache).then(async c=>(await c.match(event.request))??fetch(event.request)));
});
