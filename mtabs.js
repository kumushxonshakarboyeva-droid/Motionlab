const { chromium } = require('playwright');
const W=process.env.ML_INDEX||require('path').resolve(__dirname,'../index.html');
(async()=>{
  const br=await chromium.launch(); const ctx=await br.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true}); const p=await ctx.newPage();
  const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.route(/^https?:\/\/(?!file)/,r=>r.abort());
  await p.addInitScript(()=>{ window.Telegram={WebApp:{initData:'u',initDataUnsafe:{user:{id:1}},ready(){},expand(){},openTelegramLink(){},BackButton:{show(){},hide(){},onClick(){}},HapticFeedback:{notificationOccurred(){}}}};});
  await p.goto('file://'+W); await p.waitForTimeout(600);
  await p.evaluate(()=>document.querySelector('[data-view="motion"]').click()); await p.waitForTimeout(500);
  const vis=()=>p.evaluate(()=>{const P=document.getElementById('panel');return [...P.children].filter(c=>!c.classList.contains('ml-toolbar')&&!c.classList.contains('ml-hide')&&c.offsetHeight>0).map(c=>(c.id||c.className.split(' ').slice(0,2).join('.')))});
  const r={};
  r.matn=await vis();
  for(const t of ['effekt','sozlama','yuklash']){ await p.click(`#mlMotionBar [data-tab=${t}]`); await p.waitForTimeout(150); r[t]=await vis(); }
  await p.click('#mlMotionBar [data-tab=effekt]');
  r.cards=await p.evaluate(()=>document.querySelectorAll('#quick .preset-card').length);
  for(const c of ['basic','light','move','theme','all']){ await p.click(`#mlFxCats [data-cat=${c}]`); r['cat_'+c]=await p.evaluate(()=>[...document.querySelectorAll('#quick .preset-card')].filter(x=>x.offsetParent).length); }
  await p.click('#mlFxCats [data-cat=light]');
  await p.fill('.ml-fxsearch','neon'); await p.waitForTimeout(150);
  r.search=await p.evaluate(()=>[...document.querySelectorAll('#quick .preset-card')].filter(x=>x.offsetParent).map(x=>x.dataset.effect));
  await p.fill('.ml-fxsearch',''); 
  await p.click('#quick .preset-card[data-effect=glitch]'); await p.waitForTimeout(300);
  r.selected=await p.evaluate(()=>[document.querySelector('#quick .preset-card.active,#quick .preset-card.on,#quick .preset-card.selected')?.dataset.effect, document.querySelectorAll('#quick .preset-card').length, [...document.querySelectorAll('#quick .preset-card')].filter(x=>x.offsetParent).length]);
  // ID soni
  r.ids=await p.evaluate(()=>document.querySelectorAll('[id]').length);
  await p.screenshot({path:'/tmp/mtabs-effekt.png'});
  await p.click('#mlMotionBar [data-tab=yuklash]'); await p.waitForTimeout(200);
  await p.screenshot({path:'/tmp/mtabs-yuk.png'});
  console.log(JSON.stringify(r,null,1),'errors',errs); await br.close();
})();
