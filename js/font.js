(function(){
const app=document.getElementById('fontMiniApp');if(!app)return;
const home=document.getElementById('fontHome'),panel=document.getElementById('fontPanel'),png=document.getElementById('fontPngPanel'),anim=document.getElementById('fontAnimPanel'),c=document.getElementById('fontCanvas'),ctx=c.getContext('2d'),ac=document.getElementById('fontAnimCanvas'),actx=ac.getContext('2d');
let place='inside',effect='shine',motion='none',raf=0,animFontReady=false,fillStyleMode='color';
// Umumiy zarracha effekti: qor (pastga), yurak (yuqoriga), yulduzcha (miltillash), konfetti (pastga + aylanish)
function paintParticles(context,w,h,phase,glyphs,mode){
  const spacing=Math.max(28,Math.round(w/8));
  context.save();
  context.globalCompositeOperation='source-atop';
  context.font=Math.round(spacing*0.85)+'px sans-serif';
  context.textAlign='center';context.textBaseline='middle';
  let idx=0;
  for(let y=spacing/2;y<h;y+=spacing){
    for(let x=spacing/2;x<w;x+=spacing){
      let px=x,py=y,alpha=1,scale=1,rot=0;
      if(mode==='down'||mode==='confetti'){
        py=((y+phase*h*1.3+idx*7)%(h+spacing))-spacing/2;
        px=x+Math.sin(phase*Math.PI*2+idx)*spacing*0.15;
        if(mode==='confetti')rot=(phase*Math.PI*2*2+idx);
      }else if(mode==='up'){
        py=h-(((h-y)+phase*h*1.3+idx*7)%(h+spacing))+spacing/2;
        px=x+Math.sin(phase*Math.PI*2+idx)*spacing*0.15;
      }else if(mode==='twinkle'){
        scale=0.55+0.45*Math.abs(Math.sin(phase*Math.PI*4+idx*1.3));
        alpha=0.35+0.65*Math.abs(Math.sin(phase*Math.PI*4+idx*1.3));
      }
      context.save();
      context.globalAlpha=alpha;
      context.translate(px,py);
      if(rot)context.rotate(rot);
      if(scale!==1)context.scale(scale,scale);
      context.fillText(glyphs[idx%glyphs.length],0,0);
      context.restore();
      idx++;
    }
  }
  context.restore();
}

// Harf shakli ichiga gul naqshini chizadi (source-atop orqali faqat harf konturi ichida ko'rinadi)
const FLOWER_GLYPHS=['🌸','🌺','🌼','🌷','🌹'];
function paintFlowers(context,w,h,phase,animate){
  const spacing=Math.max(28,Math.round(w/8));
  context.save();
  context.globalCompositeOperation='source-atop';
  context.font=Math.round(spacing*0.95)+'px sans-serif';
  context.textAlign='center';context.textBaseline='middle';
  let idx=0;
  for(let y=spacing/2;y<h;y+=spacing){
    for(let x=spacing/2;x<w;x+=spacing){
      context.save();
      const drift=animate?Math.sin(phase*Math.PI*2+idx)*spacing*0.12:0;
      context.translate(x+drift,y+drift);
      if(animate)context.rotate(phase*Math.PI*2*0.2+idx);
      context.fillText(FLOWER_GLYPHS[idx%FLOWER_GLYPHS.length],0,0);
      context.restore();
      idx++;
    }
  }
  context.restore();
}

// Har bir shrift oilasi uchun to'g'ri og'irlik (Google Fonts <link> orqali shu og'irliklar yuklangan)
const FONT_WEIGHTS={'Arial':900,'Georgia':900,'Times New Roman':900,'Courier New':900,'Impact':900,'Trebuchet MS':900,'Montserrat':800,'Pacifico':400,'Bebas Neue':400,'Playfair Display':700,'Baloo 2':700,'Give You Glory':400,'Yesteryear':400,'Mea Culpa':400};
const fontLoadCache={};
function ensureFont(family){
  const weight=FONT_WEIGHTS[family]||800;
  const key=family+weight;
  if(fontLoadCache[key])return fontLoadCache[key];
  if(!('fonts' in document)){fontLoadCache[key]=Promise.resolve();return fontLoadCache[key];}
  fontLoadCache[key]=document.fonts.load(weight+' 100px "'+family+'"').then(()=>document.fonts.load(weight+' 360px "'+family+'"')).catch(()=>{});
  return fontLoadCache[key];
}

async function draw(){
  const family=document.getElementById('fontFamily').value;
  await ensureFont(family);
  const weight=FONT_WEIGHTS[family]||800;
  ctx.clearRect(0,0,1024,1024);
  ctx.font=weight+' '+Math.min(+document.getElementById('fontPngSize').value,900)+'px "'+family+'"';
  ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.fillStyle=document.getElementById('fontColor').value;
  ctx.fillText((document.getElementById('fontLetter').value||'A').slice(0,2),512,512);
  if(fillStyleMode==='flowers')paintFlowers(ctx,1024,1024,0,false);
}
['input','change'].forEach(e=>['fontLetter','fontFamily','fontColor','fontPngSize'].forEach(id=>document.getElementById(id).addEventListener(e,draw)));

document.getElementById('animFontFamily').addEventListener('change',()=>{animFontReady=false;ensureFont(document.getElementById('animFontFamily').value).then(()=>animFontReady=true);});

document.querySelectorAll('[data-font-mode]').forEach(b=>b.onclick=()=>{home.style.display='none';panel.style.display='block';png.style.display=b.dataset.fontMode==='png'?'block':'none';anim.style.display=b.dataset.fontMode==='anim'?'block':'none';if(b.dataset.fontMode==='png')draw();else start()});
document.getElementById('fontBackBtn').onclick=()=>{app.style.display='none';cancelAnimationFrame(raf);};
document.getElementById('fontPanelBack').onclick=()=>{panel.style.display='none';home.style.display='grid';cancelAnimationFrame(raf);};
document.querySelectorAll('[data-png-kind]').forEach(b=>b.onclick=()=>{document.querySelectorAll('[data-png-kind]').forEach(x=>x.classList.remove('active'));b.classList.add('active');document.getElementById('fontAiOptions').style.display=b.dataset.pngKind==='ai'?'block':'none'});
document.querySelectorAll('[data-fill-style]').forEach(b=>b.onclick=()=>{document.querySelectorAll('[data-fill-style]').forEach(x=>x.classList.remove('active'));b.classList.add('active');fillStyleMode=b.dataset.fillStyle;draw();});
document.querySelectorAll('[data-anim-place]').forEach(b=>b.onclick=()=>{document.querySelectorAll('[data-anim-place]').forEach(x=>x.classList.remove('active'));b.classList.add('active');place=b.dataset.animPlace});
document.querySelectorAll('[data-effect]').forEach(b=>b.onclick=()=>setEffect(b.dataset.effect));
document.querySelectorAll('[data-motion]').forEach(b=>b.onclick=()=>setMotion(b.dataset.motion));
function setEffect(e){
  effect=e;
  document.querySelectorAll('[data-effect]').forEach(x=>x.classList.toggle('active',x.dataset.effect===e));
  if(e!=='none'&&motion!=='none'){
    motion='none';
    document.querySelectorAll('[data-motion]').forEach(x=>x.classList.toggle('active',x.dataset.motion==='none'));
  }
}
function setMotion(m){
  motion=m;
  document.querySelectorAll('[data-motion]').forEach(x=>x.classList.toggle('active',x.dataset.motion===m));
  if(m!=='none'&&effect!=='none'){
    effect='none';
    document.querySelectorAll('[data-effect]').forEach(x=>x.classList.toggle('active',x.dataset.effect==='none'));
  }
}
document.getElementById('fontPngExport').onclick=async()=>{await draw();const a=document.createElement('a');a.download='font-letter.png';a.href=c.toDataURL('image/png');a.click()};

// === Backend: to'plamga qo'shish ===
const packStatus=m=>{document.getElementById('fontPackStatus').textContent=m;};
const packFields=()=>({
  title:document.getElementById('fontPackTitle').value,
  name:document.getElementById('fontPackName').value,
  emoji:document.getElementById('fontPackEmoji').value
});
async function addToPack(blob,kind,btn){
  const label=btn.textContent;btn.disabled=true;
  try{
    packStatus('Telegram\u2019ga yuborilmoqda\u2026');
    const r=await window.mlAddToPack(Object.assign({blob,kind},packFields()));
    packStatus(r.action==='created'?'To\u2018plam yaratildi \u2713':'To\u2018plamga qo\u2018shildi \u2713');
  }catch(err){console.error(err);packStatus('Xatolik: '+err.message);}
  finally{btn.disabled=false;btn.textContent=label;}
}
document.getElementById('fontPngPack').onclick=async()=>{
  const btn=document.getElementById('fontPngPack');
  await draw();
  // Telegram statik stikeri: bir tomoni aniq 512 px
  const t=document.createElement('canvas');t.width=512;t.height=512;
  t.getContext('2d').drawImage(c,0,0,512,512);
  const blob=await new Promise(ok=>t.toBlob(ok,'image/png'));
  if(!blob){packStatus('PNG yaratilmadi');return;}
  await addToPack(blob,'png',btn);
};

// === Recraft AI integratsiyasi ===
// PASTDAGI MANZILNI O'ZINGIZNING DEPLOY QILGAN BACKEND URL'INGIZGA ALMASHTIRING
// (backend kodi va joylashtirish qo'llanmasi: recraft-backend/README.md)
const RECRAFT_BACKEND_URL=(window.ML_BACKEND_URL || '') + '/api/generate-letter';

document.getElementById('fontAiGenerate').onclick=async()=>{
  const btn=document.getElementById('fontAiGenerate'),status=document.getElementById('fontAiStatus');
  if(btn.disabled)return;
  const letter=(document.getElementById('fontLetter').value||'A').slice(0,2);
  const prompt=document.getElementById('fontAiPrompt').value.trim();
  const style=document.getElementById('fontAiStyle').value;
  btn.disabled=true;const orig=btn.textContent;btn.textContent='Yaratilmoqda...';
  status.textContent='AI rasm generatsiya qilmoqda, biroz kuting (10-20 soniya)...';
  try{
    const resp=await window.mlFetch(RECRAFT_BACKEND_URL,{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({letter,prompt,style})
    });
    const data=await resp.json();
    if(!resp.ok||!data.url){
      status.textContent='❌ Xatolik: '+(data.error||'noma\u2018lum xato');
      return;
    }
    const img=new Image();
    img.crossOrigin='anonymous';
    await new Promise((res,rej)=>{img.onload=res;img.onerror=rej;img.src=data.url;});
    ctx.clearRect(0,0,1024,1024);
    ctx.drawImage(img,0,0,1024,1024);
    status.textContent='✅ Tayyor! Endi "↓ PNG yaratish" bilan yuklab olishingiz mumkin.';
  }catch(e){
    console.error(e);
    status.textContent='❌ Server bilan bog\u2018lanib bo\u2018lmadi. Backend ishga tushganini tekshiring.';
  }finally{
    btn.disabled=false;btn.textContent=orig;
  }
};

// O'zbek lotin alifbosi (29 harf) + 0-9 raqamlar — har biri alohida PNG bo'lib ZIP ichida yig'iladi
const UZ_LATIN_CHARS=['A','B','D','E','F','G',"G‘",'H','I','J','K','L','M','N','O',"O‘",'P','Q','R','S','Sh','T','U','V','X','Y','Z','Ch','Ng','0','1','2','3','4','5','6','7','8','9'];
function safeFileName(s){return s.replace(/[^\w]/g,'_')||'char';}
document.getElementById('fontBulkExport').onclick=async()=>{
  const btn=document.getElementById('fontBulkExport'),status=document.getElementById('fontBulkStatus');
  if(!window.JSZip){alert('ZIP kutubxonasi yuklanmadi — internet aloqasini tekshiring va sahifani qayta yuklang.');return;}
  if(btn.disabled)return;
  btn.disabled=true;const origText=btn.textContent;
  const family=document.getElementById('fontFamily').value;
  await ensureFont(family);
  const weight=FONT_WEIGHTS[family]||800;
  const color=document.getElementById('fontColor').value;
  const sizeVal=Math.min(+document.getElementById('fontPngSize').value,900);
  const zip=new JSZip();
  for(let i=0;i<UZ_LATIN_CHARS.length;i++){
    const ch=UZ_LATIN_CHARS[i];
    btn.textContent='Yaratilmoqda...';
    status.textContent=(i+1)+'/'+UZ_LATIN_CHARS.length+' — "'+ch+'"';
    ctx.clearRect(0,0,1024,1024);
    ctx.font=weight+' '+sizeVal+'px "'+family+'"';
    ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillStyle=color;
    ctx.fillText(ch,512,512);
    if(fillStyleMode==='flowers')paintFlowers(ctx,1024,1024,0,false);
    const blob=await new Promise(res=>c.toBlob(res,'image/png'));
    zip.file((i+1<10?'0':'')+(i+1)+'_'+safeFileName(ch)+'.png',blob);
    await new Promise(r=>setTimeout(r,0));
  }
  status.textContent='ZIP tayyorlanmoqda...';
  const zipBlob=await zip.generateAsync({type:'blob'});
  const url=URL.createObjectURL(zipBlob);
  const a=document.createElement('a');a.download='uzbek-lotin-harflar-raqamlar.zip';a.href=url;a.click();
  setTimeout(()=>URL.revokeObjectURL(url),5000);
  btn.disabled=false;btn.textContent=origText;
  status.textContent='Tayyor! '+UZ_LATIN_CHARS.length+' ta fayl yuklandi.';
  draw();
};

function start(){
  cancelAnimationFrame(raf);
  const family=document.getElementById('animFontFamily').value;
  ensureFont(family).then(()=>{animFontReady=true});
  let st=performance.now();
  function f(t){
    let p=((t-st)%2800)/2800;
    const fam=document.getElementById('animFontFamily').value;
    actx.clearRect(0,0,512,512);
    const ch=(document.getElementById('animLetter').value||'A').slice(0,1);
    actx.textAlign='center';actx.textBaseline='middle';
    actx.font=(FONT_WEIGHTS[fam]||800)+' 360px "'+fam+'"';
    if(place==='behind'){actx.fillStyle='#7d5cff';actx.globalAlpha=.25;actx.fillRect(0,0,512,512);actx.globalAlpha=1}
    if(effect==='rainbow'){const hue=(p*360)%360;actx.fillStyle='hsl('+hue+',85%,60%)';}
    else{actx.fillStyle=document.getElementById('animColor').value;}
    actx.save();
    actx.translate(256,256);
    if(motion==='bounce'){
      const b=Math.abs(Math.sin(p*Math.PI*2));
      const squash=1-b*0.18;
      actx.translate(0,-b*70);
      actx.scale(1+(1-squash)*0.6,squash);
    }else if(motion==='rotate3d'){
      const sx=Math.cos(p*Math.PI*2);
      actx.scale(Math.abs(sx)<0.02?0.02:sx,1);
    }else if(motion==='zoom'){
      const s=0.55+0.45*Math.abs(Math.sin(p*Math.PI*2));
      actx.globalAlpha=0.4+0.6*Math.abs(Math.sin(p*Math.PI*2));
      actx.scale(s,s);
    }
    actx.fillText(ch,0,0);
    actx.restore();
    if(place==='inside'&&effect==='shine'){
      actx.save();actx.globalCompositeOperation='source-atop';
      let x=-160+p*832,g=actx.createLinearGradient(x-70,0,x+70,0);
      g.addColorStop(0,'transparent');g.addColorStop(.5,'rgba(255,255,255,.98)');g.addColorStop(1,'transparent');
      actx.fillStyle=g;actx.fillRect(0,0,512,512);actx.restore();
    }
    if(place==='inside'&&effect==='glow'){
      actx.save();actx.globalCompositeOperation='source-atop';
      const glow=.5+.5*Math.sin(p*Math.PI*2);
      actx.shadowColor='rgba(255,255,255,'+(.4+glow*.5)+')';actx.shadowBlur=30*glow;
      actx.fillStyle='rgba(255,255,255,'+(.15+glow*.25)+')';actx.fillRect(0,0,512,512);actx.restore();
    }
    if(place==='inside'&&effect==='wave'){
      actx.save();actx.globalCompositeOperation='source-atop';
      const grad=actx.createLinearGradient(0,0,0,512);
      const off=(p*512*2)%512;
      grad.addColorStop(0,'rgba(255,255,255,0)');
      grad.addColorStop(Math.min(1,off/512),'rgba(120,200,255,.85)');
      grad.addColorStop(1,'rgba(255,255,255,0)');
      actx.fillStyle=grad;actx.fillRect(0,0,512,512);actx.restore();
    }
    if(place==='inside'&&effect==='flowers'){
      paintFlowers(actx,512,512,p,true);
    }
    if(place==='inside'&&effect==='snow'){
      paintParticles(actx,512,512,p,['❄️','❅','❆'],'down');
    }
    if(place==='inside'&&effect==='sparkle'){
      paintParticles(actx,512,512,p,['✨','⭐','💫'],'twinkle');
    }
    if(place==='inside'&&effect==='confetti'){
      paintParticles(actx,512,512,p,['🎊','🎉','🟡','🔵','🟣'],'confetti');
    }
    if(place==='inside'&&effect==='hearts'){
      paintParticles(actx,512,512,p,['💖','💗','💕','❤️'],'up');
    }
    raf=requestAnimationFrame(f);
  }
  raf=requestAnimationFrame(f);
}

// Haqiqiy WEBM eksporti — canvas.captureStream() + MediaRecorder orqali bitta to'liq animatsiya siklini yozib oladi
let recorder=null,recChunks=[];
function pickMime(){
  const cands=['video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm'];
  for(const t of cands){if(window.MediaRecorder&&MediaRecorder.isTypeSupported(t))return t;}
  return '';
}
function recordAnim(btn,idleText,onBlob){
  const both=[document.getElementById('fontWebmExport'),document.getElementById('fontWebmPack')];
  if(!ac.captureStream||!window.MediaRecorder){
    alert('Ushbu brauzer video yozib olishni (MediaRecorder) qo\'llab-quvvatlamaydi. Iltimos, Chrome yoki Firefox\'ning yangi versiyasidan foydalaning.');
    return;
  }
  if(recorder&&recorder.state==='recording')return;
  const mime=pickMime();
  const stream=ac.captureStream(30);
  recChunks=[];
  try{
    recorder=new MediaRecorder(stream,mime?{mimeType:mime}:undefined);
  }catch(e){
    alert('WEBM yozib olishda xatolik: '+e.message);
    return;
  }
  recorder.ondataavailable=e=>{if(e.data&&e.data.size)recChunks.push(e.data);};
  recorder.onstop=()=>{
    both.forEach(x=>x.disabled=false);btn.textContent=idleText;
    onBlob(new Blob(recChunks,{type:'video/webm'}));
  };
  both.forEach(x=>x.disabled=true);btn.textContent='● Yozilmoqda...';
  recorder.start();
  setTimeout(()=>{if(recorder&&recorder.state==='recording')recorder.stop();},2900);
}
document.getElementById('fontWebmExport').onclick=()=>recordAnim(document.getElementById('fontWebmExport'),'↓ WEBM yaratish',blob=>{
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a');a.download='font-letter-anim.webm';a.href=url;a.click();
  setTimeout(()=>URL.revokeObjectURL(url),4000);
});
document.getElementById('fontWebmPack').onclick=()=>{
  const btn=document.getElementById('fontWebmPack');
  recordAnim(btn,'📦 To\u2018plamga qo\u2018shish (video stiker)',blob=>addToPack(blob,'webm',btn));
};
})();

// Home sahifadagi "Font" kartasi shu mini-ilovani ochadi
(function(){const b=document.getElementById('openFontMiniApp'),a=document.getElementById('fontMiniApp');if(!b||!a)return;b.onclick=()=>{a.style.display='block';document.getElementById('fontHome').style.display='grid';document.getElementById('fontPanel').style.display='none';};})();
