// حكايات قبل النوم — نفس طريقة عدّاد الركعات: يفتح من المحفوظ في الجوال على طول، ويحدّث المحفوظ بالخلفية.
// أي رابط فيه ?v= (للتجربة) يجي من الإنترنت أول.
// غيّر رقم C مع كل إصدار جديد عشان يطلع شريط «تحديث جديد جاهز».
const C='hk-v0.58';
const A=['./','index.html','story.html','manifest.json','stories/list.json','names/names.json','icon-192.png','apple-touch-icon.png',
 'fonts/marhey-arabic-500-normal.woff2','fonts/marhey-arabic-700-normal.woff2',
 'stories/farfour/scene0.svg','stories/seed/scene0.svg','stories/nest/scene0.svg','stories/bee/scene0.svg','stories/kitten/scene0.svg','stories/ring/scene0.svg','stories/lujuna/scene0.svg','stories/rawan/scene0.svg','stories/nour/scene0.svg'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(A.map(u=>fetch(new Request(u,{cache:'reload'})).then(r=>r.ok?c.put(u,r):0).catch(()=>{})))));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
const key=u=>{const x=new URL(u);x.search='';return x.href};
self.addEventListener('fetch',e=>{const q=e.request;const u=new URL(q.url);
  if(q.method!=='GET'||u.origin!==location.origin||q.headers.has('range')||q.destination==='audio'||q.destination==='video')return;
  const k=key(q.url);
  const net=()=>fetch(q.url,{cache:'no-cache',credentials:'same-origin'}).then(r=>r.redirected?r.blob().then(b=>new Response(b,{status:r.status,headers:r.headers})):r);
  e.respondWith(caches.open(C).then(c=>{
    const upd=()=>net().then(r=>{if(r&&r.ok&&r.status===200)c.put(k,r.clone());return r});
    if(u.searchParams.has('v'))return upd().catch(()=>c.match(k));
    return c.match(k).then(hit=>{
      if(hit){e.waitUntil(upd().catch(()=>{}));return hit}
      return upd().catch(()=>q.mode==='navigate'?c.match(key(new URL('index.html',location.href).href)):Response.error());
    });
  }))});
