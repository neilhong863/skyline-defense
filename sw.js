/* 離線快取（由建置腳本產生版本號）。首頁先連網取最新版，連不上才用快取 */
const C='skyline-3b582a3f7d',F=["./", "vendor/three.min.js", "vendor/cloud.js?v=4a663b8e", "assets/saira-latin-500-normal.woff2", "assets/saira-latin-700-normal.woff2", "assets/icon-192.png", "assets/icon-512.png", "manifest.webmanifest", "privacy.html"];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('skyline-')&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return;
 if(r.mode==='navigate'&&!u.pathname.endsWith('privacy.html')){e.respondWith((async()=>{const c=await caches.open(C),t=new AbortController(),k=setTimeout(()=>t.abort(),5000);try{const q=await fetch(r.url,{cache:'no-cache',signal:t.signal});clearTimeout(k);if(q.ok)c.put('./',q.clone());return q}catch(x){clearTimeout(k);return await c.match('./')||fetch(r)}})());return}
 e.respondWith(caches.match(r,{cacheName:C}).then(m=>m||fetch(r)))});
