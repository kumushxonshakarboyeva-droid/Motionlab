const { chromium } = require('playwright');
const W=process.env.ML_INDEX||require('path').resolve(__dirname,'../index.html');
(async()=>{
  const br=await chromium.launch(); const p=await br.newPage({viewport:{width:390,height:844},deviceScaleFactor:2});
  const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.route(/^https?:\/\/(?!file)/,r=>r.abort());
  await p.addInitScript(()=>{ window.Telegram={WebApp:{initData:'user=1&hash=x',initDataUnsafe:{user:{id:1}},ready(){},expand(){},openTelegramLink(){},BackButton:{show(){},hide(){},onClick(){}},HapticFeedback:{notificationOccurred(){}}}};});
  await p.goto('file://'+W); await p.waitForTimeout(500);
  await p.click('[data-view="emoji"]'); await p.waitForTimeout(300);  await p.waitForTimeout(200);
  const set=(id,v)=>p.evaluate(([id,v])=>{const e=document.getElementById(id); e.value=v; e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));},[id,v]);
  const tab=k=>p.evaluate(k=>document.querySelector('.ml-toolbar-pill button[data-tab="'+k+'"]').click(),k);
  const snap=()=>p.evaluate(()=>[...document.querySelectorAll('#title-preview canvas')].map(c=>c.toDataURL().slice(-60)).join('|'));
  const r={};
  r.tabs=await p.evaluate(()=>[...document.querySelectorAll('.ml-toolbar-pill button')].map(b=>b.dataset.tab).join(','));
  // taklif
  r.sug={};
  for (const t of ['Chegirma 50%','YANGILIK','Diqqat!','Tugadi','Bepul','Tug‘ilgan kun','Salom','Yangi yil']) {
    await set('title-text',t); r.sug[t]=await p.evaluate(()=>{const e=document.getElementById('title-suggest'); return e.style.display==='none'?'-':e.querySelector('b').textContent;});
  }
  // uslublarni qo'llash
  await tab('uslub'); r.styleBtns=await p.evaluate(()=>document.querySelectorAll('#title-styleList button').length);
  r.anim={};
  await set('title-text','Chegirma');
  const keys=await p.evaluate(()=>[...document.querySelectorAll('#title-styleList button')].map(b=>b.dataset.k));
  for (const k of keys) {
    await p.evaluate(k=>document.querySelector('#title-styleList button[data-k="'+k+'"]').click(),k); await p.waitForTimeout(500);
    const a=await snap(); await p.waitForTimeout(450); const b=await snap();
    const st=await p.evaluate(()=>['title-font','title-shapeType','title-motion','title-bgFx','title-particle'].map(i=>document.getElementById(i).value).join('/'));
    r.anim[k]={animates:a!==b,state:st,tiles:await p.evaluate(()=>document.querySelectorAll('#title-preview canvas').length)}; 
    if(k==='chegirma'||k==='diqqat'||k==='premium'){ await p.evaluate(()=>document.getElementById('title-preview').scrollIntoView()); await p.screenshot({path:'sty-'+k+'.png',clip:{x:0,y:0,width:390,height:300}}); }
  }
  // taklif tugmasi
  await set('title-text','Diqqat'); await tab('matn'); await p.evaluate(()=>document.querySelector('#title-suggest button').click()); await p.waitForTimeout(300);
  r.viaSuggest=await p.evaluate(()=>document.getElementById('title-bgFx').value+'/'+document.getElementById('title-motion').value);
  await tab('uslub'); await p.evaluate(()=>window.scrollTo(0,0)); await p.screenshot({path:'sty-tab.png'});
  r.errs=errs; console.log(JSON.stringify(r,null,1)); await br.close();
})();
