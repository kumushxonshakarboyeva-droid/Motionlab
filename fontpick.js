const { chromium } = require('playwright');
const fs=require('fs');
const W=process.env.ML_INDEX||require('path').resolve(__dirname,'../index.html');
(async()=>{
  const br=await chromium.launch(); const ctx=await br.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,deviceScaleFactor:2,acceptDownloads:true}); const p=await ctx.newPage();
  const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.route(/^https?:\/\/(?!file)/,r=>r.abort());
  await p.addInitScript(()=>{ window.Telegram={WebApp:{initData:'user=1&hash=x',initDataUnsafe:{user:{id:1}},ready(){},expand(){},openTelegramLink(){},BackButton:{show(){},hide(){},onClick(){}},HapticFeedback:{notificationOccurred(){}}}};});
  await p.goto('file://'+W); await p.waitForTimeout(600);
  const r={};
  await p.evaluate(()=>document.getElementById('openFontMiniApp').click()); await p.waitForTimeout(300);
  await p.evaluate(()=>document.querySelector('[data-font-mode="png"]').click()); await p.waitForTimeout(300);
  r.pngCards=await p.evaluate(()=>document.querySelectorAll('.ml-fontpick[data-for="fontFamily"] button').length);
  r.outChoice=await p.evaluate(()=>[...document.querySelectorAll('#fontOutChoice button')].map(b=>b.textContent+(b.classList.contains('active')?'*':'')));
  // karta bosish -> select va canvas o'zgaradi
  const before=await p.evaluate(()=>document.getElementById('fontCanvas').toDataURL().length);
  await p.evaluate(()=>document.querySelector('.ml-fontpick[data-for="fontFamily"] button[data-v="Orbitron"]').click()); await p.waitForTimeout(500);
  r.pngFont=await p.evaluate(()=>document.getElementById('fontFamily').value);
  r.pngOn=await p.evaluate(()=>document.querySelector('.ml-fontpick[data-for="fontFamily"] button.on').dataset.v);
  // PNG eksport 100x100
  const [dl]=await Promise.all([p.waitForEvent('download'), p.evaluate(()=>document.getElementById('fontPngExport').click())]);
  const path='/tmp/dl.png'; await dl.saveAs(path); const b=fs.readFileSync(path); r.pngName=dl.suggestedFilename(); r.pngDims=[b.readUInt32BE(16),b.readUInt32BE(20)];
  // asl o'lcham
  await p.evaluate(()=>document.querySelector('#fontOutChoice [data-out="big"]').click());
  const [dl2]=await Promise.all([p.waitForEvent('download'), p.evaluate(()=>document.getElementById('fontPngExport').click())]);
  await dl2.saveAs('/tmp/dl2.png'); const b2=fs.readFileSync('/tmp/dl2.png'); r.bigDims=[b2.readUInt32BE(16),b2.readUInt32BE(20)]; r.bigName=dl2.suggestedFilename();
  await p.evaluate(()=>document.querySelector('#fontOutChoice [data-out="emoji"]').click());
  // animatsiyali
  await p.evaluate(()=>document.getElementById('fontPanelBack').click()); await p.waitForTimeout(200);
  await p.evaluate(()=>document.querySelector('[data-font-mode="anim"]').click()); await p.waitForTimeout(400);
  r.animCards=await p.evaluate(()=>document.querySelectorAll('.ml-fontpick[data-for="animFontFamily"] button').length);
  const a1=await p.evaluate(()=>document.getElementById('fontAnimCanvas').toDataURL().slice(-80));
  await p.evaluate(()=>document.querySelector('.ml-fontpick[data-for="animFontFamily"] button[data-v="Mogra"]').click()); await p.waitForTimeout(600);
  r.animFont=await p.evaluate(()=>document.getElementById('animFontFamily').value);
  r.animOn=await p.evaluate(()=>document.querySelector('.ml-fontpick[data-for="animFontFamily"] button.on').dataset.v);
  await p.evaluate(()=>document.querySelector('.ml-fontpick[data-for="animFontFamily"]').scrollIntoView()); await p.screenshot({path:'fontpick.png'});
  // typing updates samples
  await p.evaluate(()=>{const e=document.getElementById('animLetter');e.value='Hi';e.dispatchEvent(new Event('input',{bubbles:true}));});
  r.sample=await p.evaluate(()=>document.querySelector('.ml-fontpick[data-for="animFontFamily"] .fs').textContent);
  // server webm size param
  await p.evaluate(()=>{ window.__sizes=[]; window.mlFetch=function(u,o){ window.__sizes.push(o.body.get('size')); return Promise.resolve(new Response(new Blob([new Uint8Array(20)]),{status:200})); }; });
  await p.evaluate(()=>document.getElementById('fontWebmExport').click()); await p.waitForTimeout(4000);
  r.webmSizeEmoji=await p.evaluate(()=>window.__sizes.slice());
  await p.evaluate(()=>document.querySelector('#fontOutChoice [data-out="big"]').click()); await p.evaluate(()=>{window.__sizes=[]});
  await p.evaluate(()=>document.getElementById('fontWebmExport').click()); await p.waitForTimeout(4000);
  r.webmSizeBig=await p.evaluate(()=>window.__sizes.slice());
  r.errs=errs; console.log(JSON.stringify(r,null,1)); await br.close();
})();
