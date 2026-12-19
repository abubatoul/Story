// حكايات قبل النوم — يحفظ الملفات في الجهاز عشان التطبيق يفتح أسرع (ويشتغل بدون إنترنت للحكايات اللي انفتحت قبل)
// الصفحات وملفات json: من الإنترنت أول (ولو تأخر أكثر من ٣ ثواني أو ما فيه نت، من المحفوظ).
// الصور والأصوات والخط: من المحفوظ على طول، وتتحدث بالخلفية.
const C='hk-v2';
self.addEventListener('install',e=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
const key=u=>{const x=new URL(u);x.search='';return x.href};
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET'||r.headers.has('range'))return;
  const u=new URL(r.url);
  if(u.origin!==location.origin)return;
  const p=u.pathname;
  const fresh=r.mode==='navigate'||/\.(html|json)$/.test(p)||p.endsWith('/');
  const k=r.mode==='navigate'?r.url:key(r.url);
  if(fresh){
    e.respondWith(caches.open(C).then(c=>new Promise(res=>{
      let done=false;const fall=()=>c.match(k).then(m=>{if(m&&!done){done=true;res(m)}});
      const t=setTimeout(fall,3000);
      fetch(r.mode==='navigate'?r.url:r.url,{cache:'no-cache',credentials:'same-origin'}).then(n=>n.redirected?n.blob().then(b=>new Response(b,{status:n.status,statusText:n.statusText,headers:n.headers})):n).then(n=>{clearTimeout(t);if(n.ok)c.put(k,n.clone());if(!done){done=true;res(n)}})
       .catch(()=>{clearTimeout(t);c.match(k).then(m=>{if(!done){done=true;res(m||fetch(r))}})});
    })));
    return;
  }
  if(/\.(svg|mp3|woff2|png)$/.test(p)){
    e.respondWith(caches.open(C).then(c=>c.match(k).then(m=>{
      const net=fetch(r.url).then(n=>{if(n.ok&&n.status===200)c.put(k,n.clone());return n});
      if(m){e.waitUntil(net.catch(()=>{}));return m}
      return net;
    })));
  }
});
