const { chromium } = require('playwright');
const W=process.env.ML_INDEX||require('path').resolve(__dirname,'../index.html');
(async()=>{
  const br=await chromium.launch(); const p=await br.newPage({viewport:{width:390,height:844}}); const errs=[]; p.on('pageerror',e=>errs.push(e.message));
  await p.route(/^https?:\/\/(?!file)/,r=>r.abort());
  await p.goto('file://'+W); await p.waitForTimeout(500);
  const st=()=>p.evaluate(()=>({grid:!!document.querySelector('#grid-view').offsetParent,title:!!document.querySelector('#title-view').offsetParent,switchShown:!!document.querySelector('.emoji-switch').offsetParent,back:!!document.querySelector('#emoji-view .ml-home-back'),wide:document.querySelector('.app').classList.contains('is-wide')}));
  const r={cards:await p.evaluate(()=>[...document.querySelectorAll('#ml-home .ml-tool-name')].map(x=>x.textContent.trim()))};
  await p.click('[data-view="grid"]'); await p.waitForTimeout(200); r.grid=await st();
  await p.click('#emoji-view .ml-home-back'); await p.click('[data-view="emoji"]'); await p.waitForTimeout(200); r.title=await st();
  await p.click('#emoji-view .ml-home-back'); await p.click('[data-view="grid"]'); await p.waitForTimeout(200); r.grid2=await st();
  console.log(JSON.stringify(r,null,1),'errs',errs); await br.close();
})();
