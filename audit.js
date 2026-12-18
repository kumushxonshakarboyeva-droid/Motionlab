const { chromium } = require('playwright');
const W=process.env.ML_INDEX||require('path').resolve(__dirname,'../index.html');
(async()=>{
  const br=await chromium.launch(); const ctx=await br.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:2}); const p=await ctx.newPage();
  const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.route(/^https?:\/\/(?!file)/,r=>r.abort());
  await p.addInitScript(()=>{ window.Telegram={WebApp:{initData:'user=1&hash=x',initDataUnsafe:{user:{id:1}},ready(){},expand(){},openTelegramLink(){},BackButton:{show(){},hide(){},onClick(){}},HapticFeedback:{notificationOccurred(){}}}};});
  const t0=Date.now(); await p.goto('file://'+W,{waitUntil:'load'}); const loadMs=Date.now()-t0; await p.waitForTimeout(500);
  const audit=()=>p.evaluate(()=>{
    const vis=e=>{const r=e.getBoundingClientRect();const s=getComputedStyle(e);return r.width>0&&r.height>0&&s.visibility!=='hidden'&&s.display!=='none'&&e.offsetParent!==null};
    const all=[...document.querySelectorAll('body *')].filter(vis);
    const ctl=all.filter(e=>e.matches('button,a,select,input:not([type=hidden]),[role=button],summary,label[for]'));
    const small=ctl.filter(e=>{const r=e.getBoundingClientRect();return Math.min(r.width,r.height)<40 && !e.matches('input[type=range],input[type=checkbox],input[type=radio]')});
    const fonts=all.filter(e=>e.childNodes.length&&[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())).map(e=>parseFloat(getComputedStyle(e).fontSize));
    const tiny=all.filter(e=>[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())&&!e.classList.contains('preset-live')&&parseFloat(getComputedStyle(e).fontSize)<12).length;
    const overflowX=document.documentElement.scrollWidth>innerWidth+1;
    const noLabel=ctl.filter(e=>e.matches('input,select')&&!e.getAttribute('aria-label')&&!(e.id&&document.querySelector('label[for="'+e.id+'"]'))&&!e.closest('label')&&!(e.previousElementSibling&&e.previousElementSibling.tagName==='LABEL')).length;
    const iconBtnNoName=ctl.filter(e=>e.matches('button')&&!e.textContent.trim()&&!e.getAttribute('aria-label')).length;
    return {nodes:all.length,controls:ctl.length,smallTargets:small.length,smallEx:small.slice(0,4).map(e=>(e.id||e.className||e.tagName).toString().slice(0,30)+':'+Math.round(e.getBoundingClientRect().width)+'x'+Math.round(e.getBoundingClientRect().height)),tinyText:tiny,overflowX,inputsNoLabel:noLabel,iconBtnNoName,docH:document.documentElement.scrollHeight};
  });
  const r={loadMs, home:await audit()};
  const go=async(name,fn)=>{await p.evaluate(fn);await p.waitForTimeout(500);r[name]=await audit();};
  await go('motion',()=>document.querySelector('[data-view="motion"]').click());
  await p.evaluate(()=>document.querySelector('.ml-home-back').click()); await p.waitForTimeout(200);
  await go('emojiGrid',()=>document.querySelector('[data-view="grid"]').click());
  await p.evaluate(()=>document.querySelector('.ml-home-back').click()); await p.waitForTimeout(200);
  await go('emojiTitle',()=>document.querySelector('[data-view="emoji"]').click());
  await p.evaluate(()=>document.querySelector('.ml-home-back').click()); await p.waitForTimeout(200);
  await go('logo',()=>document.querySelector('[data-view="logospin"]').click());
  await p.evaluate(()=>document.querySelector('.ml-home-back').click()); await p.waitForTimeout(200);
  await go('packs',()=>document.querySelector('[data-view="packs"]').click());
  await p.evaluate(()=>document.querySelector('.ml-home-back').click()); await p.waitForTimeout(200);
  await go('fontMenu',()=>document.getElementById('openFontMiniApp').click());
  await go('fontAnim',()=>document.querySelector('[data-font-mode="anim"]').click());
  // kontrast (taxminiy): matn rangi va fon
  r.contrast=await p.evaluate(()=>{
    const lum=c=>{const m=c.match(/\d+(\.\d+)?/g).map(Number);const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f(m[0])+.7152*f(m[1])+.0722*f(m[2])};
    const bg=e=>{while(e){const c=getComputedStyle(e).backgroundColor;const m=c.match(/[\d.]+/g);if(m&&(m.length<4||+m[3]>0.5))return c;e=e.parentElement}return 'rgb(11,13,20)'};
    const bad=[];document.querySelectorAll('body *').forEach(e=>{if(!e.offsetParent)return;if(![...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()))return;const s=getComputedStyle(e);const a=lum(s.color),b=lum(bg(e));const cr=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);if(cr<4.5)bad.push(cr.toFixed(1)+':'+e.textContent.trim().slice(0,22))});
    return {count:bad.length,ex:bad.slice(0,6)};});
  r.errs=errs; console.log(JSON.stringify(r,null,1)); await br.close();
})();
