const { chromium } = require('playwright'); const fs=require('fs');
const W=process.env.ML_INDEX||require('path').resolve(__dirname,'../index.html'); const BASE=process.env.ML_BASE; // BASE: oldingi (asl) index.html — undan hech qaysi id yo'qolmaganini tekshiradi
const ids=f=>new Set([...fs.readFileSync(f,'utf8').matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]));
const b=ids(W); const a=BASE?ids(BASE):b;
console.log('ids',a.size,b.size,'missing',[...a].filter(x=>!b.has(x)));
(async()=>{
  const br=await chromium.launch(); const p=await br.newPage({viewport:{width:390,height:844}});
  const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.route(/^https?:\/\/(?!file)/,r=>r.abort());
  await p.addInitScript(()=>{ window.__calls=[]; window.__n=0;
    window.Telegram={WebApp:{initData:'user=1&hash=x',initDataUnsafe:{user:{id:1}},ready(){},expand(){},openTelegramLink(u){__calls.push('open '+u)},BackButton:{show(){},hide(){},onClick(){}},HapticFeedback:{notificationOccurred(){}}}};
    const of=window.fetch; window.fetch=function(u,o){ u=String(u);
      if(u.includes('/api/stickers/upload-video')){ __n++; __calls.push('upload-video');   // main_8.py javob shakli: sticker_count YO'Q
        return Promise.resolve(new Response(JSON.stringify({ok:true,action:__n===1?'created':'added',pack_name:'x_by_bot',pack_url:'https://t.me/addstickers/x_by_bot',bytes:2000}),{status:200})); }
      return of.apply(this,arguments); }; });
  await p.goto('file://'+W); await p.waitForTimeout(500);
  const r={};
  // MOTION
  await p.click('[data-view="motion"]'); await p.waitForTimeout(300); await p.click('#mlMotionBar [data-tab=yuklash]');
  await p.evaluate(()=>{ window.exportWebM=async()=>new Blob([new Uint8Array(2000)],{type:'video/webm'}); document.getElementById('mlOneTap').scrollIntoView(); });
  await p.click('#mlOneTap'); await p.waitForTimeout(400); r.one1=await p.textContent('.ml-packinfo');
  await p.click('#mlOneTap'); await p.waitForTimeout(400); r.one2=await p.textContent('.ml-packinfo'); r.status=await p.textContent('#status');
  await p.evaluate(()=>window.scrollTo(0,900)); await p.waitForTimeout(400); r.mini=await p.evaluate(()=>!document.getElementById('mlMini').hidden);
  await p.click('#mlMotionBar [data-tab=effekt]'); await p.fill('.ml-fxsearch','glit'); r.search=await p.textContent('.ml-fxcount'); await p.fill('.ml-fxsearch','');
  // EMOJI -> title view with flat_6 toolbar
  await p.evaluate(()=>{window.scrollTo(0,0);document.querySelector('.ml-home-back').click()}); await p.click('[data-view="emoji"]'); await p.waitForTimeout(300);
   await p.waitForTimeout(300);
  r.titleStripAbsent=await p.evaluate(()=>!document.querySelector('#title-view .ml-progress')&&!document.querySelector('#title-view .ml-acc-bar'));
  r.tabs=await p.evaluate(()=>[...document.querySelectorAll('#title-view .ml-toolbar-pill button')].map(b=>b.dataset.tab).join(','));
  await p.click('#title-view .ml-toolbar-pill [data-tab="rang"]'); r.rangShown=await p.evaluate(()=>document.getElementById('title-color').offsetParent!==null);
  await p.click('#title-view .ml-toolbar-pill [data-tab="yaratish"]'); await p.waitForTimeout(200);
  r.titlePackVisible=await p.evaluate(()=>document.getElementById('title-packName').offsetParent!==null);
  r.titleWhy=await p.evaluate(()=>{const w=document.querySelector('#title-view .ml-why');return w?(w.hidden?'hidden':w.textContent):'none'});
  await p.screenshot({path:'title.png'});
  // grid
  await p.evaluate(()=>document.querySelector('.ml-home-back').click()); await p.click('[data-view="grid"]'); await p.waitForTimeout(200);
  r.gridStrip=await p.evaluate(()=>document.querySelectorAll('#grid-view .ml-progress li').length);
  await p.evaluate(()=>document.querySelector('.ml-home-back').click()); await p.click('[data-view="logospin"]'); await p.waitForTimeout(300);
  r.logoStrip=await p.evaluate(()=>document.querySelectorAll('#logospin-view .ml-progress li').length);
  await p.evaluate(()=>document.querySelector('.ml-home-back').click()); 
  const fontBtn=await p.$('[data-view="font"]'); if(fontBtn){await fontBtn.click(); await p.waitForTimeout(300); r.fontOpens=true}
  console.log(r); console.log('calls',await p.evaluate(()=>__calls)); console.log('errors',errs); await br.close();
})();
