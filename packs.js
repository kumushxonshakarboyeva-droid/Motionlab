const { chromium } = require('playwright');
const W=process.env.ML_INDEX||require('path').resolve(__dirname,'../index.html');
(async()=>{
  const br=await chromium.launch(); const ctx=await br.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:2}); const p=await ctx.newPage();
  const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.route(/^https?:\/\/(?!file)/,r=>r.abort());
  await p.addInitScript(()=>{ window.__cloud={}; window.__opened=[];
    window.Telegram={WebApp:{initData:'user=1&hash=x',initDataUnsafe:{user:{id:1}},ready(){},expand(){},openTelegramLink(u){window.__opened.push(u)},BackButton:{show(){},hide(){},onClick(){}},HapticFeedback:{notificationOccurred(){}},
      CloudStorage:{setItem(k,v,cb){window.__cloud[k]=v;cb&&cb(null,true)},getItem(k,cb){cb(null,window.__cloud[k]||'')}}}};
    const of=window.fetch; window.fetch=function(u,o){ u=String(u);
      if(u.includes('/api/create-sticker-pack')){ const n=o.body.getAll('stickers').length; return Promise.resolve(new Response(JSON.stringify({pack_url:'https://t.me/addemoji/'+o.body.get('pack_name'),action:'created'}),{status:200})); }
      if(u.includes('/api/stickers/upload-video')){ return Promise.resolve(new Response(JSON.stringify({pack_url:'https://t.me/addstickers/'+o.body.get('pack_name'),action:'added'}),{status:200})); }
      return of.apply(this,arguments); }; });
  await p.goto('file://'+W); await p.waitForTimeout(600);
  const r={};
  r.cardOnHome=await p.evaluate(()=>!!document.querySelector('[data-view="packs"]'));
  // Emoji Title -> to'plam yaratish
  await p.tap('[data-view="emoji"]'); await p.waitForTimeout(300);  await p.waitForTimeout(200);
  const set=(id,v)=>p.evaluate(([id,v])=>{const e=document.getElementById(id); e.value=v; e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));},[id,v]);
  await set('title-text','Salom dunyo'); await set('title-shapeType','rounded'); await set('title-packTitle','Mening sinovim'); await set('title-packName','sinov_by_bot'); await p.waitForTimeout(600);
  await p.evaluate(()=>document.getElementById('title-generateBtn').click()); await p.waitForTimeout(700);
  await p.evaluate(()=>document.getElementById('title-addAllBtn').click()); await p.waitForTimeout(1800);
  r.stored=await p.evaluate(()=>JSON.parse(localStorage.getItem('mlMyPacks:v1')||'[]').map(x=>({n:x.name,t:x.title,k:x.kind,c:x.count,s:x.sections,th:x.thumbs.length,u:x.url})));
  r.cloudSet=await p.evaluate(()=>!!window.__cloud.mlMyPacks);
  // 2-to'plam: Grid text emas, oddiy stiker qo'shish (mlAddToPack)
  await p.evaluate(async()=>{ await window.mlAddToPack({blob:new Blob([new Uint8Array(10)],{type:'video/webm'}),kind:'webm',title:'Stiker t',name:'stk_by_bot',emoji:'😀'}); });
  await p.waitForTimeout(800);
  // ko'rinish
  await p.evaluate(()=>document.querySelector('.ml-home-back').click()); await p.waitForTimeout(200);
  r.badge=await p.evaluate(()=>document.getElementById('ml-packs-badge').textContent);
  await p.tap('[data-view="packs"]'); await p.waitForTimeout(400);
  r.view=await p.evaluate(()=>({cards:document.querySelectorAll('#packs-view .pk-card').length,titles:[...document.querySelectorAll('#packs-view .pk-t')].map(e=>e.textContent),sum:[...document.querySelectorAll('#packs-view .pk-sum b')].map(e=>e.textContent),back:!!document.querySelector('#packs-view .ml-home-back'),imgs:document.querySelectorAll('#packs-view .pk-thumbs img').length}));
  await p.screenshot({path:'packs.png'});
  await p.evaluate(()=>[...document.querySelectorAll('#packs-view .pk-filter button')].find(b=>b.dataset.f==='emoji').click()); await p.waitForTimeout(200);
  r.emojiFilter=await p.evaluate(()=>document.querySelectorAll('#packs-view .pk-card').length);
  await p.evaluate(()=>document.querySelector('#packs-view [data-a="open"]').click()); r.opened=await p.evaluate(()=>window.__opened);
  // qayta yuklash: saqlanganmi
  await p.reload(); await p.waitForTimeout(600);
  r.afterReload=await p.evaluate(()=>window.mlMyPacks.list().length);
  // o'chirish
  await p.tap('[data-view="packs"]'); await p.waitForTimeout(300); p.once('dialog',d=>d.accept());
  await p.evaluate(()=>document.querySelector('#packs-view [data-a="del"]').click()); await p.waitForTimeout(200);
  r.afterDelete=await p.evaluate(()=>window.mlMyPacks.list().length);
  r.errs=errs; console.log(JSON.stringify(r,null,1)); await br.close();
})();
