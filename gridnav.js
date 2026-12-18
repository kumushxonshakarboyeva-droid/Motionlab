const { chromium } = require('playwright');
const W=process.env.ML_INDEX||require('path').resolve(__dirname,'../index.html');
(async()=>{
  const br=await chromium.launch(); const ctx=await br.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true}); const p=await ctx.newPage();
  const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.route(/^https?:\/\/(?!file)/,r=>r.abort());
  await p.goto('file://'+W); await p.waitForTimeout(600);
  await p.tap('[data-view="grid"]'); await p.waitForTimeout(400);
  const r={};
  r.goClass=await p.evaluate(()=>[...document.querySelectorAll('#grid-view .ml-progress li')].map(l=>l.className+':'+l.getAttribute('role')));
  const y=()=>p.evaluate(()=>Math.round(window.scrollY));
  const vis=id=>p.evaluate(id=>{const e=document.getElementById(id);const b=e.getBoundingClientRect();return e.offsetParent!==null&&b.top>=0&&b.bottom<=innerHeight},id);
  const li=i=>p.evaluate(i=>document.querySelectorAll('#grid-view .ml-progress li')[i].scrollIntoView({block:'start'}),i);
  r.nav={};
  for (const [i,id] of [[1,'grid-cols'],[2,'grid-generateBtn'],[3,'grid-packTitle'],[0,'grid-modeImage']]) {
    await p.evaluate(()=>window.scrollTo(0,0)); await p.waitForTimeout(100);
    await p.evaluate(i=>document.querySelectorAll('#grid-view .ml-progress li')[i].click(),i); await p.waitForTimeout(900);
    r.nav[id]={visible:await vis(id),scrollY:await y()};
  }
  r.packOpened=await p.evaluate(()=>!document.querySelector('#grid-view .ml-collapsible').classList.contains('ml-hide'));
  // logo
  await p.evaluate(()=>window.scrollTo(0,0));
  r.errs=errs; console.log(JSON.stringify(r,null,1)); await br.close();
})();
