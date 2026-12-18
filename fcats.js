const { chromium } = require('playwright');
const W=process.env.ML_INDEX||require('path').resolve(__dirname,'../index.html');
(async()=>{
  const br=await chromium.launch(); const ctx=await br.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:2}); const p=await ctx.newPage();
  const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.route(/^https?:\/\/(?!file)/,r=>r.abort());
  await p.addInitScript(()=>{ window.Telegram={WebApp:{initData:'user=1&hash=x',initDataUnsafe:{user:{id:1}},ready(){},expand(){},openTelegramLink(){},BackButton:{show(){},hide(){},onClick(){}},HapticFeedback:{notificationOccurred(){}}}};});
  await p.goto('file://'+W); await p.waitForTimeout(600);
  const r={};
  await p.evaluate(()=>document.getElementById('openFontMiniApp').click()); await p.waitForTimeout(200);
  await p.evaluate(()=>document.querySelector('[data-font-mode="anim"]').click()); await p.waitForTimeout(400);
  const tab=k=>p.evaluate(k=>document.querySelector('#fontAnimPanel .ml-toolbar-pill button[data-tab="'+k+'"]').click(),k);
  await tab('harakat'); await p.waitForTimeout(300);
  const vis=sel=>p.evaluate(sel=>[...document.querySelectorAll(sel)].filter(e=>e.offsetParent!==null).length,sel);
  r.catsVisible=await vis('#fontCats'); r.origVisible=await vis('#fontAnimPanel .font-effects button');
  r.cats=await p.evaluate(()=>[...document.querySelectorAll('#fontCats .cc-cats button')].map(b=>b.textContent));
  r.items0=await p.evaluate(()=>[...document.querySelectorAll('#fontCats .cc-items button')].map(b=>b.textContent));
  const st=()=>p.evaluate(()=>[...document.querySelectorAll('#fontAnimPanel [data-effect].active,#fontAnimPanel [data-motion].active,#fontAnimPanel [data-mfx].active')].map(b=>b.dataset.effect||b.dataset.motion||b.dataset.mfx).join(','));
  r.initial=await st(); r.sum0=await p.evaluate(()=>document.querySelector('#fontCats .cc-sum').textContent);
  console.log(JSON.stringify({catsVisible:r.catsVisible,origVisible:r.origVisible,cats:r.cats,items0:r.items0,initial:r.initial}));
  await p.evaluate(()=>document.querySelector('#fontCats .cc-cats button').click());
  await p.evaluate(()=>[...document.querySelectorAll('#fontCats .cc-items button')].find(b=>b.dataset.k==='bounce').click()); r.afterBounce=await st(); r.sum1=await p.evaluate(()=>document.querySelector('#fontCats .cc-sum').textContent);
  // Yorug'lik -> Glow
  await p.evaluate(()=>[...document.querySelectorAll('#fontCats .cc-cats button')][3].click());
  await p.evaluate(()=>[...document.querySelectorAll('#fontCats .cc-items button')].find(b=>b.dataset.k==='glow').click()); r.afterGlow=await st();
  // Kinetik -> birinchi
  await p.evaluate(()=>[...document.querySelectorAll('#fontCats .cc-cats button')][5].click());
  r.kineticCount=await p.evaluate(()=>document.querySelectorAll('#fontCats .cc-items button').length);
  await p.evaluate(()=>document.querySelector('#fontCats .cc-items button').click()); r.afterKinetic=await st();
  await p.evaluate(()=>window.scrollTo(0,0)); await p.screenshot({path:'fcats.png'});
  // hammasini o'chirish
  await p.evaluate(()=>document.querySelector('#fontCats .cc-off').click()); r.afterOff=await st();
  // boshqa tabda yashirinishi
  await tab('rang'); await p.waitForTimeout(150); r.hiddenOnRang=await vis('#fontCats');
  await tab('harakat'); await p.waitForTimeout(150); r.backOnHarakat=await vis('#fontCats');
  // preview qotgan
  r.prev=await p.evaluate(()=>{const w=document.querySelector('#fontAnimPanel .ml-fontprev');const c=w.querySelector('canvas');return {sticky:getComputedStyle(w).position,w:Math.round(c.getBoundingClientRect().width),id:c.id}});
  await p.evaluate(()=>window.scrollTo(0,400)); await p.waitForTimeout(200);
  r.prevTopAfterScroll=await p.evaluate(()=>Math.round(document.querySelector('#fontAnimPanel .ml-fontprev').getBoundingClientRect().top));
  await p.screenshot({path:'fcats2.png'});
  r.errs=errs; console.log(JSON.stringify(r,null,1)); await br.close();
})();
