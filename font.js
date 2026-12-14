(function(){
const app=document.getElementById('fontMiniApp');if(!app)return;
const home=document.getElementById('fontHome'),panel=document.getElementById('fontPanel'),png=document.getElementById('fontPngPanel'),anim=document.getElementById('fontAnimPanel'),c=document.getElementById('fontCanvas'),ctx=c.getContext('2d'),ac=document.getElementById('fontAnimCanvas'),actx=ac.getContext('2d');
let place='inside',effect='shine',motion='none',mfx='none',raf=0,animFontReady=false,fillStyleMode='color';
const ANIM_MS=2800,FX_FS=358;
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
function clearMfx(){mfx='none';document.querySelectorAll('[data-mfx]').forEach(x=>x.classList.toggle('active',x.dataset.mfx==='none'));}
function setMfx(k){
  mfx=k;
  document.querySelectorAll('[data-mfx]').forEach(x=>x.classList.toggle('active',x.dataset.mfx===k));
  if(k!=='none'){
    effect='none';motion='none';
    document.querySelectorAll('[data-effect]').forEach(x=>x.classList.toggle('active',x.dataset.effect==='none'));
    document.querySelectorAll('[data-motion]').forEach(x=>x.classList.toggle('active',x.dataset.motion==='none'));
  }
}
function setEffect(e){
  if(e!=='none')clearMfx();
  effect=e;
  document.querySelectorAll('[data-effect]').forEach(x=>x.classList.toggle('active',x.dataset.effect===e));
  if(e!=='none'&&motion!=='none'){
    motion='none';
    document.querySelectorAll('[data-motion]').forEach(x=>x.classList.toggle('active',x.dataset.motion==='none'));
  }
}
function setMotion(m){
  if(m!=='none')clearMfx();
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

// Bitta kadrni berilgan 512×512 kontekstga chizadi (jonli ko'rinish ham, eksport ham shuni ishlatadi)
function drawAnimFrame(cx,p){
  const fam=document.getElementById('animFontFamily').value;
  cx.clearRect(0,0,512,512);
  const raw=document.getElementById('animLetter').value||'A';
  if(mfx!=='none'&&typeof mlDrawEffectFrame==='function'){
    // Motion bo'limidagi effektlar (bitta umumiy chizuvchi)
    try{
      mlDrawEffectFrame(cx,512,512,FX_FS,p,{text:raw.slice(0,24),effect:mfx,font:fam,fontSize:360,weight:FONT_WEIGHTS[fam]||800,textColor:document.getElementById('animColor').value,bgColor:'#000000',transparent:true});
    }catch(e){console.error(e);}
    return;
  }
  const ch=raw.slice(0,1);
    cx.textAlign='center';cx.textBaseline='middle';
    cx.font=(FONT_WEIGHTS[fam]||800)+' 360px "'+fam+'"';
    if(place==='behind'){cx.fillStyle='#7d5cff';cx.globalAlpha=.25;cx.fillRect(0,0,512,512);cx.globalAlpha=1}
    if(effect==='rainbow'){const hue=(p*360)%360;cx.fillStyle='hsl('+hue+',85%,60%)';}
    else{cx.fillStyle=document.getElementById('animColor').value;}
    cx.save();
    cx.translate(256,256);
    if(motion==='bounce'){
      const b=Math.abs(Math.sin(p*Math.PI*2));
      const squash=1-b*0.18;
      cx.translate(0,-b*70);
      cx.scale(1+(1-squash)*0.6,squash);
    }else if(motion==='rotate3d'){
      const sx=Math.cos(p*Math.PI*2);
      cx.scale(Math.abs(sx)<0.02?0.02:sx,1);
    }else if(motion==='zoom'){
      const s=0.55+0.45*Math.abs(Math.sin(p*Math.PI*2));
      cx.globalAlpha=0.4+0.6*Math.abs(Math.sin(p*Math.PI*2));
      cx.scale(s,s);
    }
    cx.fillText(ch,0,0);
    cx.restore();
    if(place==='inside'&&effect==='shine'){
      cx.save();cx.globalCompositeOperation='source-atop';
      let x=-160+p*832,g=cx.createLinearGradient(x-70,0,x+70,0);
      g.addColorStop(0,'transparent');g.addColorStop(.5,'rgba(255,255,255,.98)');g.addColorStop(1,'transparent');
      cx.fillStyle=g;cx.fillRect(0,0,512,512);cx.restore();
    }
    if(place==='inside'&&effect==='glow'){
      cx.save();cx.globalCompositeOperation='source-atop';
      const glow=.5+.5*Math.sin(p*Math.PI*2);
      cx.shadowColor='rgba(255,255,255,'+(.4+glow*.5)+')';cx.shadowBlur=30*glow;
      cx.fillStyle='rgba(255,255,255,'+(.15+glow*.25)+')';cx.fillRect(0,0,512,512);cx.restore();
    }
    if(place==='inside'&&effect==='wave'){
      cx.save();cx.globalCompositeOperation='source-atop';
      const grad=cx.createLinearGradient(0,0,0,512);
      const off=(p*512*2)%512;
      grad.addColorStop(0,'rgba(255,255,255,0)');
      grad.addColorStop(Math.min(1,off/512),'rgba(120,200,255,.85)');
      grad.addColorStop(1,'rgba(255,255,255,0)');
      cx.fillStyle=grad;cx.fillRect(0,0,512,512);cx.restore();
    }
    if(place==='inside'&&effect==='flowers'){
      paintFlowers(cx,512,512,p,true);
    }
    if(place==='inside'&&effect==='snow'){
      paintParticles(cx,512,512,p,['❄️','❅','❆'],'down');
    }
    if(place==='inside'&&effect==='sparkle'){
      paintParticles(cx,512,512,p,['✨','⭐','💫'],'twinkle');
    }
    if(place==='inside'&&effect==='confetti'){
      paintParticles(cx,512,512,p,['🎊','🎉','🟡','🔵','🟣'],'confetti');
    }
    if(place==='inside'&&effect==='hearts'){
      paintParticles(cx,512,512,p,['💖','💗','💕','❤️'],'up');
    }
}

function start(){
  cancelAnimationFrame(raf);
  const family=document.getElementById('animFontFamily').value;
  ensureFont(family).then(()=>{animFontReady=true});
  let st=performance.now();
  function f(t){
    drawAnimFrame(actx,((t-st)%ANIM_MS)/ANIM_MS);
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
const animStatus=m=>{const e=document.getElementById('fontAnimStatus');if(e)e.textContent=m;};
const inTelegram=()=>!!(window.mlTelegramInitData&&window.mlTelegramInitData());

// Kadrlarni PNG (alfa bilan) qilib serverga yuboradi; server haqiqiy shaffof VP9 WEBM qaytaradi
async function renderServerWebm(){
  const initData=window.mlTelegramInitData&&window.mlTelegramInitData();
  if(!initData)throw new Error('Shaffof WEBM uchun MotionLab\u2019ni Telegram ichidan oching');
  const family=document.getElementById('animFontFamily').value;
  await ensureFont(family);
  if(mfx==='weight'){try{await document.fonts.load('900 100px "Inter"');await document.fonts.load('100 100px "Inter"');}catch(e){}}
  const nF=Math.round(ANIM_MS/1000*30);
  const form=new FormData();
  form.append('initData',initData);form.append('fps','30');form.append('frameCount',String(nF));
  const oc=document.createElement('canvas');oc.width=512;oc.height=512;
  const ox=oc.getContext('2d',{alpha:true});
  for(let i=0;i<nF;i++){
    drawAnimFrame(ox,i/nF);
    const fb=await new Promise((ok,no)=>oc.toBlob(b=>b?ok(b):no(new Error('PNG kadr yaratilmadi')),'image/png'));
    form.append('frames',fb,'frame_'+String(i).padStart(3,'0')+'.png');
    if(i%8===0){animStatus('Kadrlar tayyorlanmoqda '+(i+1)+'/'+nF+'\u2026');await new Promise(r=>setTimeout(r,0));}
  }
  animStatus('Serverda tayyorlanmoqda (10\u201340 soniya)\u2026');
  const ctl=new AbortController();const tmo=setTimeout(()=>ctl.abort(),100000);
  let res;
  try{res=await window.mlFetch('/api/render/transparent-webm',{method:'POST',body:form,signal:ctl.signal});}
  catch(fe){throw new Error(fe&&fe.name==='AbortError'?'Server 100 soniyada javob bermadi':(fe&&fe.message)||'Serverga ulanib bo\u2018lmadi');}
  finally{clearTimeout(tmo);}
  if(!res.ok){const e=await res.json().catch(()=>({}));throw new Error(e.detail||('Server xatosi: '+res.status));}
  const blob=await res.blob();
  if(!blob.size)throw new Error('Server bo\u2018sh WEBM qaytardi');
  return blob;
}
function saveBlob(blob,name){
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a');a.download=name;a.href=url;a.click();
  setTimeout(()=>URL.revokeObjectURL(url),4000);
}
document.getElementById('fontWebmExport').onclick=async()=>{
  const btn=document.getElementById('fontWebmExport'),both=[btn,document.getElementById('fontWebmPack')];
  if(!inTelegram()){
    // Telegramdan tashqarida: brauzer yozuvi (shaffoflik kafolatlanmaydi)
    animStatus('Telegramdan tashqarida oddiy WEBM yoziladi (shaffoflik kafolatlanmaydi).');
    recordAnim(btn,'\u2193 WEBM yaratish',blob=>saveBlob(blob,'font-letter-anim.webm'));
    return;
  }
  const label=btn.textContent;both.forEach(x=>x.disabled=true);btn.textContent='Tayyorlanmoqda\u2026';
  try{
    const blob=await renderServerWebm();
    saveBlob(blob,'font-letter-anim.webm');
    animStatus('Shaffof WEBM yuklandi \u2713 ('+Math.round(blob.size/1024)+' KB)');
  }catch(err){console.error(err);animStatus('Xatolik: '+err.message);}
  finally{both.forEach(x=>x.disabled=false);btn.textContent=label;}
};
document.getElementById('fontWebmPack').onclick=async()=>{
  const btn=document.getElementById('fontWebmPack'),other=document.getElementById('fontWebmExport');
  if(!inTelegram()){animStatus('To\u2018plamga qo\u2018shish uchun MotionLab\u2019ni Telegram ichidan oching.');return;}
  const label=btn.textContent;btn.disabled=true;other.disabled=true;btn.textContent='Tayyorlanmoqda\u2026';
  try{
    const blob=await renderServerWebm();
    animStatus('Tayyor ('+Math.round(blob.size/1024)+' KB). Telegram\u2019ga yuborilmoqda\u2026');
    btn.disabled=false;btn.textContent=label;
    await addToPack(blob,'webm',btn);
    animStatus(document.getElementById('fontPackStatus').textContent);
  }catch(err){console.error(err);animStatus('Xatolik: '+err.message);}
  finally{btn.disabled=false;other.disabled=false;btn.textContent=label;}
};

// === Motion effektlari tanlovi (Motion bo'limidagi ro'yxatning o'zi) ===
(function buildMfx(){
  const fx=document.querySelector('#fontAnimPanel .font-effects');
  if(!fx||typeof effects==='undefined')return;
  const lab=document.createElement('label');lab.textContent='\uD83C\uDF9E Motion effektlari';
  const box=document.createElement('div');box.id='fontMfx';box.className='font-effects font-mfx';
  const mk=(emoji,name,key)=>{const b=document.createElement('button');b.type='button';b.dataset.mfx=key;b.textContent=emoji?(emoji+' '+name):name;if(key==='none')b.classList.add('active');b.onclick=()=>setMfx(key);return b;};
  box.appendChild(mk('','Yo\u2018q','none'));
  effects.forEach(e=>box.appendChild(mk(e[0],e[1],e[2])));
  const hint=document.createElement('div');hint.className='font-hint';
  hint.textContent='Maslahat: Rotate, Drop, Lines, Terminal effektlarida matnni | bilan ajrating (masalan: Salom|Dunyo|Hammaga).';
  fx.insertAdjacentElement('afterend',lab);lab.insertAdjacentElement('afterend',box);box.insertAdjacentElement('afterend',hint);
})();
})();

// Home sahifadagi "Font" kartasi shu mini-ilovani ochadi
(function(){const b=document.getElementById('openFontMiniApp'),a=document.getElementById('fontMiniApp');if(!b||!a)return;b.onclick=()=>{a.style.display='block';document.getElementById('fontHome').style.display='grid';document.getElementById('fontPanel').style.display='none';};})();
