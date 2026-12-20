(function(){
const app=document.getElementById('fontMiniApp');if(!app)return;
const home=document.getElementById('fontHome'),panel=document.getElementById('fontPanel'),png=document.getElementById('fontPngPanel'),anim=document.getElementById('fontAnimPanel'),c=document.getElementById('fontCanvas'),ctx=c.getContext('2d'),ac=document.getElementById('fontAnimCanvas'),actx=ac.getContext('2d');
let place='inside',effect='shine',motion='none',mfx='none',raf=0,animFontReady=false,fillStyleMode='color';
const ANIM_MS=2800,FX_FS=358;
// Umumiy zarracha effekti: qor (pastga), yurak (yuqoriga), yulduzcha (miltillash), konfetti (pastga + aylanish)

// === Matn effektlari: to'ldirish (Solid/Gradient/Rainbow), soya, particle sozlamalari, chat ko'rinishi ===
const fxPart={speed:1,size:1};
let presetBusy=false;
function fxState(pfx){
  const g=id=>document.getElementById(pfx+'-'+id);
  if(!g('c2'))return {fill:'solid',dir:'down',c2:'#ff4fa3',shOn:false,blur:8,x:3,y:4,shColor:'#000000',shape:'none',shapeColor:'#7d5cff'};
  const act=document.querySelector('[data-fx-group="'+pfx+'-fill"] .active');
  const dr=document.querySelector('[data-fx-group="'+pfx+'-dir"] .active');
  const sh=document.querySelector('[data-fx-group="'+pfx+'-shape"] .active');
  return {fill:act?act.dataset.fxfill:'solid',dir:dr?dr.dataset.fxdir:'down',c2:g('c2').value,shOn:g('shOn').checked,blur:+g('blur').value,x:+g('shX').value,y:+g('shY').value,shColor:g('shColor').value,shape:sh?sh.dataset.fxshape:'none',shapeColor:g('shapeColor').value};
}
function fxFill(ctx,st,color,cx0,cy0,size,p){
  if(st.fill==='gradient'){
    const D={right:[-1,0,1,0],left:[1,0,-1,0],up:[0,1,0,-1],down:[0,-1,0,1],dr:[-.7,-.7,.7,.7],ur:[-.7,.7,.7,-.7]}[st.dir]||[0,-1,0,1],R=size*.42;
    const g=ctx.createLinearGradient(cx0+D[0]*R,cy0+D[1]*R,cx0+D[2]*R,cy0+D[3]*R);g.addColorStop(0,color);g.addColorStop(1,st.c2);return g;}
  if(st.fill==='rainbow'){const g=ctx.createLinearGradient(cx0-size*.5,0,cx0+size*.5,0);for(let i=0;i<=6;i++)g.addColorStop(i/6,'hsl('+((i*60+p*360)%360)+',90%,58%)');return g;}
  return color;
}
function fxShadow(ctx,st,k){if(st.shOn){ctx.shadowColor=st.shColor;ctx.shadowBlur=st.blur*k;ctx.shadowOffsetX=st.x*k;ctx.shadowOffsetY=st.y*k;}}
// Matn ortidagi shakl: eng oxirida 'destination-over' bilan chiziladi, shuning uchun overlay effektlariga tegmaydi
function fxShape(ctx,st,W){
  if(!st||!st.shape||st.shape==='none')return;
  ctx.save();ctx.globalCompositeOperation='destination-over';ctx.fillStyle=st.shapeColor;
  const m=W*.03,s=W-2*m;ctx.beginPath();
  if(st.shape==='square')ctx.rect(m,m,s,s);
  else if(st.shape==='rounded'){const r=s*.22;ctx.moveTo(m+r,m);ctx.arcTo(m+s,m,m+s,m+s,r);ctx.arcTo(m+s,m+s,m,m+s,r);ctx.arcTo(m,m+s,m,m,r);ctx.arcTo(m,m,m+s,m,r);ctx.closePath();}
  else if(st.shape==='circle')ctx.arc(W/2,W/2,s/2,0,Math.PI*2);
  else if(st.shape==='octagon'){const k=s*.29;[[m+k,m],[m+s-k,m],[m+s,m+k],[m+s,m+s-k],[m+s-k,m+s],[m+k,m+s],[m,m+s-k],[m,m+k]].forEach((q,i)=>i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1]));ctx.closePath();}
  ctx.fill();ctx.restore();
}
function setPreviewBg(mode){
  ['fontCanvas','fontAnimCanvas'].forEach(id=>{const el=document.getElementById(id);if(!el)return;el.classList.toggle('fx-bg-light',mode==='light');el.classList.toggle('fx-bg-dark',mode==='dark');});
  document.querySelectorAll('[data-fxbg]').forEach(b=>b.classList.toggle('active',b.dataset.fxbg===mode));
}
function fxRange(id,label,min,max,val){return '<label>'+label+' <span id="'+id+'V" style="opacity:.6">'+val+'</span></label><input id="'+id+'" type="range" min="'+min+'" max="'+max+'" value="'+val+'" style="width:100%">';}
function fxBlock(pfx,withParticles){
  const btn=(attr,val,txt,act)=>'<button type="button"'+(act?' class="active"':'')+' '+attr+'="'+val+'">'+txt+'</button>';
  const sec=(k,html)=>'<div class="fx-sec" data-sec="'+k+'">'+html+'</div>';
  return '<div class="fxbox">'+
    sec('fill',
      '<label>To‘ldirish turi</label><div class="font-choice" data-fx-group="'+pfx+'-fill">'+btn('data-fxfill','solid','Solid',1)+btn('data-fxfill','gradient','Gradient')+btn('data-fxfill','rainbow','Rainbow')+'</div>'+
      '<div id="'+pfx+'-c2row" style="display:none"><label>2-rang va yo‘nalish</label><div class="font-row"><div><input id="'+pfx+'-c2" type="color" value="#ff4fa3"></div><div><button type="button" id="'+pfx+'-swap" class="fx-mini">⇄ Almashtirish</button></div></div>'+
      '<div class="font-choice" data-fx-group="'+pfx+'-dir">'+btn('data-fxdir','right','→')+btn('data-fxdir','left','←')+btn('data-fxdir','up','↑')+btn('data-fxdir','down','↓',1)+btn('data-fxdir','dr','↘')+btn('data-fxdir','ur','↗')+'</div></div>'+
      (withParticles?'<div class="font-hint">To‘ldirish turi oddiy rejimda ishlaydi; soya hamma rejimda.</div>':''))+
    sec('shadow',
      '<label class="fx-inline"><input type="checkbox" id="'+pfx+'-shOn"> 🌑 Soya</label>'+
      '<div id="'+pfx+'-shBox" style="display:none">'+fxRange(pfx+'-blur','Xiralik (blur)',0,40,8)+fxRange(pfx+'-shX','Gorizontal siljish',-30,30,3)+fxRange(pfx+'-shY','Vertikal siljish',-30,30,4)+
      '<label>Soya rangi</label><input id="'+pfx+'-shColor" type="color" value="#000000"></div>')+
    (withParticles?sec('particles',
      '<label>Particle tezligi</label><div class="font-choice" data-fx-group="'+pfx+'-pspeed">'+btn('data-fxpspeed','1','1×',1)+btn('data-fxpspeed','2','2×')+btn('data-fxpspeed','3','3×')+'</div>'+
      '<label>Particle o‘lchami</label><div class="font-choice" data-fx-group="'+pfx+'-psize">'+btn('data-fxpsize','0.7','Kichik')+btn('data-fxpsize','1','O‘rta',1)+btn('data-fxpsize','1.4','Katta')+'</div>'):'')+
    sec('shape',
      '<label>Matn ortidagi shakl</label><div class="font-choice" data-fx-group="'+pfx+'-shape">'+btn('data-fxshape','none','Yo‘q',1)+btn('data-fxshape','square','Kvadrat')+btn('data-fxshape','rounded','Yumaloq burchak')+btn('data-fxshape','circle','Doira')+btn('data-fxshape','octagon','Sakkizburchak')+'</div>'+
      '<div id="'+pfx+'-shapeRow" style="display:none"><label>Shakl rangi</label><input id="'+pfx+'-shapeColor" type="color" value="#7d5cff"></div>')+
    sec('presets',
      '<label>⭐ Mening presetlarim</label><div style="display:flex;gap:8px"><input id="'+pfx+'-pname" class="font-input" placeholder="Preset nomi" maxlength="24" style="flex:1"><button type="button" id="'+pfx+'-psave" class="fx-mini">Saqlash</button></div><div id="'+pfx+'-plist" class="fx-presets"></div>')+
    sec('bg',
      '<label>Ko‘rinish foni</label><div class="font-choice" data-fx-group="'+pfx+'-bg">'+btn('data-fxbg','transparent','Shaffof',1)+btn('data-fxbg','light','Light chat')+btn('data-fxbg','dark','Dark chat')+'</div>')+
    '</div>';
}
['png','anim'].forEach(pfx=>{
  const host=document.getElementById(pfx==='png'?'fxPngControls':'fxAnimControls');if(!host)return;
  host.innerHTML=fxBlock(pfx,pfx==='anim');
  const redraw=()=>{if(pfx==='png'&&!presetBusy)draw();};
  host.addEventListener('click',e=>{
    if(e.target.id===pfx+'-swap'){
      const mainEl=document.getElementById(pfx==='png'?'fontColor':'animColor'),c2=document.getElementById(pfx+'-c2'),t=mainEl.value;
      mainEl.value=c2.value;c2.value=t;mainEl.dispatchEvent(new Event('input',{bubbles:true}));redraw();return;
    }
    const b=e.target.closest('button[data-fxfill],button[data-fxdir],button[data-fxshape],button[data-fxbg],button[data-fxpspeed],button[data-fxpsize]');if(!b)return;
    b.parentElement.querySelectorAll('button').forEach(x=>x.classList.remove('active'));b.classList.add('active');
    if(b.dataset.fxfill){document.getElementById(pfx+'-c2row').style.display=b.dataset.fxfill==='gradient'?'':'none';redraw();}
    if(b.dataset.fxdir||b.dataset.fxshape){if(b.dataset.fxshape)document.getElementById(pfx+'-shapeRow').style.display=b.dataset.fxshape==='none'?'none':'';redraw();}
    if(b.dataset.fxbg)setPreviewBg(b.dataset.fxbg);
    if(b.dataset.fxpspeed)fxPart.speed=+b.dataset.fxpspeed;
    if(b.dataset.fxpsize)fxPart.size=+b.dataset.fxpsize;
  });
  const onInput=e=>{
    const t=e.target;if(!t.id||/-pname$/.test(t.id))return;
    const v=document.getElementById(t.id+'V');if(v)v.textContent=t.value;
    if(t.id===pfx+'-shOn')document.getElementById(pfx+'-shBox').style.display=t.checked?'':'none';
    redraw();
  };
  host.addEventListener('input',onInput);host.addEventListener('change',onInput);
});

// === Mening presetlarim: panel sozlamalarini saqlash va qayta qo'llash (localStorage, xato bo'lsa ham ilova ishlayveradi) ===
const PRESET_SKIP=new Set(['fontLetter','animLetter','fontAiPrompt','fontAiStyle']);
function presetStore(kind){try{const a=JSON.parse(localStorage.getItem('mlFontPresets:'+kind)||'[]');return Array.isArray(a)?a:[];}catch(e){return [];}}
function presetPut(kind,list){try{localStorage.setItem('mlFontPresets:'+kind,JSON.stringify(list));return true;}catch(e){return false;}}
function presetSnapshot(panel){
  const vals={};
  panel.querySelectorAll('input,select,textarea').forEach(el=>{
    if(!el.id||PRESET_SKIP.has(el.id)||/-pname$/.test(el.id)||el.type==='file'||el.type==='button')return;
    vals[el.id]=el.type==='checkbox'?el.checked:el.value;
  });
  const groups=[...panel.querySelectorAll('.font-choice')].map(g=>[...g.children].findIndex(b=>b.classList.contains('active')));
  return {vals,groups};
}
function presetApply(panel,snap,after){
  presetBusy=true;
  try{
    Object.keys(snap.vals).forEach(id=>{
      const el=document.getElementById(id);if(!el||!panel.contains(el))return;
      if(el.type==='checkbox')el.checked=!!snap.vals[id];else el.value=snap.vals[id];
      el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));
    });
    const gs=panel.querySelectorAll('.font-choice');
    snap.groups.forEach((idx,i)=>{const g=gs[i];if(g&&idx>=0&&g.children[idx])g.children[idx].click();});
  }finally{presetBusy=false;}
  if(after)after();
}
function renderPresets(pfx){
  const box=document.getElementById(pfx+'-plist');if(!box)return;
  const panel=document.getElementById(pfx==='png'?'fontPngPanel':'fontAnimPanel'),list=presetStore(pfx);
  box.innerHTML='';
  if(!list.length){box.innerHTML='<div class="font-hint">Hali preset yo‘q. Sozlab, nom berib saqlang.</div>';return;}
  list.forEach((p,i)=>{
    const chip=document.createElement('span');chip.className='fx-chip';
    const a=document.createElement('button');a.type='button';a.textContent=p.name;
    a.onclick=()=>presetApply(panel,p.snap,()=>{if(pfx==='png')draw();});
    const d=document.createElement('button');d.type='button';d.textContent='×';d.setAttribute('aria-label','O‘chirish');
    d.onclick=()=>{const l=presetStore(pfx);l.splice(i,1);presetPut(pfx,l);renderPresets(pfx);};
    chip.appendChild(a);chip.appendChild(d);box.appendChild(chip);
  });
}
['png','anim'].forEach(pfx=>{
  const saveBtn=document.getElementById(pfx+'-psave');if(!saveBtn)return;
  const panel=document.getElementById(pfx==='png'?'fontPngPanel':'fontAnimPanel');
  saveBtn.onclick=()=>{
    const inp=document.getElementById(pfx+'-pname'),list=presetStore(pfx);
    const name=(inp.value||'').trim()||('Preset '+(list.length+1));
    const item={name,snap:presetSnapshot(panel)},k=list.findIndex(x=>x.name===name);
    if(k>=0)list[k]=item;else list.push(item);
    if(list.length>30)list.shift();
    const ok=presetPut(pfx,list);
    inp.value='';renderPresets(pfx);
    if(!ok){const box=document.getElementById(pfx+'-plist');box.insertAdjacentHTML('afterbegin','<div class="font-hint" style="color:#ff7a7a">Preset saqlanmadi (brauzer xotirasi yopiq).</div>');}
  };
  renderPresets(pfx);
});
function paintParticles(context,w,h,phase,glyphs,mode){
  phase=phase*fxPart.speed;
  const spacing=Math.max(28,Math.round(w/8*fxPart.size));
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


// Galereya: alifbo va raqamlar kichik rasmlar to'ri ko'rinishida (tanlangan font, rang va uslubda)
function renderGallery(family,weight){
  const box=document.getElementById('fontGallery');if(!box||typeof UZ_LATIN_CHARS==='undefined')return;
  const T=96,color=document.getElementById('fontColor').value;
  const size=Math.min(+document.getElementById('fontPngSize').value,900)*T/1024;
  const cur=(document.getElementById('fontLetter').value||'').slice(0,2);
  box.innerHTML='';
  UZ_LATIN_CHARS.forEach(ch=>{
    const cell=document.createElement('button');cell.type='button';
    cell.style.cssText='border:2px solid '+(ch===cur?'#7d5cff':'transparent')+';border-radius:12px;padding:4px;background:#1b2130;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:2px';
    const cv=document.createElement('canvas');cv.width=T;cv.height=T;cv.style.cssText='width:100%;aspect-ratio:1;border-radius:8px;background:repeating-conic-gradient(#2a3142 0% 25%,#222938 0% 50%) 50%/16px 16px';
    const x=cv.getContext('2d');
    x.font=weight+' '+size+'px "'+family+'"';x.textAlign='center';x.textBaseline='middle';x.fillStyle=color;x.fillText(ch,T/2,T/2);
    if(fillStyleMode==='flowers')paintFlowers(x,T,T,0,false);
    const lb=document.createElement('span');lb.textContent=ch;lb.style.cssText='font-size:11px;opacity:.6;color:#fff';
    cell.appendChild(cv);cell.appendChild(lb);
    cell.onclick=()=>{document.getElementById('fontLetter').value=ch;draw();};
    box.appendChild(cell);
  });
}

async function draw(){
  const family=document.getElementById('fontFamily').value;
  await ensureFont(family);
  const weight=FONT_WEIGHTS[family]||800;
  ctx.clearRect(0,0,1024,1024);
  if(window.__fontTheme&&window.mlBgThemes){ctx.save();ctx.scale(10.24,10.24);window.mlBgThemes.draw(ctx,window.__fontTheme,100,100,0);ctx.restore();}
  ctx.font=weight+' '+Math.min(+document.getElementById('fontPngSize').value,900)+'px "'+family+'"';
  ctx.textAlign='center';ctx.textBaseline='middle';
  if(window.__fontStyle&&window.mlLetterStyles){window.mlLetterStyles.render(ctx,(document.getElementById('fontLetter').value||'A').slice(0,2),family,weight,Math.min(+document.getElementById('fontPngSize').value,900),window.__fontStyle,1024);}else
  {const col=document.getElementById('fontColor').value,sz=Math.min(+document.getElementById('fontPngSize').value,900),fxs=fxState('png'),plain=fillStyleMode==='color';
  ctx.fillStyle=plain?fxFill(ctx,fxs,col,512,512,sz,0):col;
  ctx.save();if(plain)fxShadow(ctx,fxs,2);
  ctx.fillText((document.getElementById('fontLetter').value||'A').slice(0,2),512,512);
  ctx.restore();}
  if(fillStyleMode==='flowers')paintFlowers(ctx,1024,1024,0,false);
  fxShape(ctx,fxState('png'),1024);
  renderGallery(family,weight);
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
// Natija formati: Emoji 100\u00D7100 (Telegram custom emoji, standart) yoki asl o'lcham
const outEmoji=()=>{const b=document.querySelector('#fontOutChoice button.active');return !b||b.dataset.out==='emoji';};
document.querySelectorAll('#fontOutChoice button').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('#fontOutChoice button').forEach(x=>x.classList.toggle('active',x===b));}));
function toOutBlob(cv){
  if(!outEmoji())return new Promise(res=>cv.toBlob(res,'image/png'));
  const t=document.createElement('canvas');t.width=100;t.height=100;
  const tx=t.getContext('2d');tx.imageSmoothingQuality='high';tx.drawImage(cv,0,0,100,100);
  return new Promise(res=>t.toBlob(res,'image/png'));
}
document.getElementById('fontPngExport').onclick=async()=>{await draw();const blob=await toOutBlob(c);const url=URL.createObjectURL(blob);const a=document.createElement('a');a.download=outEmoji()?'font-emoji-100x100.png':'font-letter.png';a.href=url;a.click();setTimeout(()=>URL.revokeObjectURL(url),4000)};

// === Backend: to'plamga qo'shish ===
const packStatus=m=>{const e=document.getElementById('fontPackStatus');e.textContent=m;try{e.scrollIntoView({block:'nearest',behavior:'smooth'});}catch(_){}};
const packFields=()=>({
  title:document.getElementById('fontPackTitle').value,
  name:document.getElementById('fontPackName').value,
  emoji:document.getElementById('fontPackEmoji').value
});
async function addToPack(blob,kind,btn){
  const label=btn.textContent;btn.disabled=true;
  try{
    packStatus('Telegram\u2019ga yuborilmoqda\u2026');
    const r=await window.mlAddEmojiToPack(Object.assign({blob,kind},packFields()));
    packStatus(r.action==='created'?'To\u2018plam yaratildi \u2713':'To\u2018plamga qo\u2018shildi \u2713');
  }catch(err){console.error(err);packStatus('Xatolik: '+err.message);}
  finally{btn.disabled=false;btn.textContent=label;}
}
document.getElementById('fontPngPack').onclick=async()=>{
  const btn=document.getElementById('fontPngPack');
  await draw();
  // Telegram custom emoji: aniq 100×100 px, shaffof fon
  const t=document.createElement('canvas');t.width=100;t.height=100;
  const tx=t.getContext('2d');tx.imageSmoothingQuality='high';tx.drawImage(c,0,0,100,100);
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

// Yangi o'zbek lotin alifbosi (O'RQ-1184, 2026-yil 21-oktyabr): 28 harf + tutuq belgisi (ʼ) + 0-9 raqamlar.
// O'→Ö, G'→Ğ, Sh→Ş, Ch→Ç; "Ng" alohida harf emas. Har biri alohida PNG bo'lib ZIP ichida yig'iladi.
const UZ_LATIN_CHARS=['A','B','D','E','F','G','\u011E','H','I','J','K','L','M','N','O','\u00D6','P','Q','R','S','\u015E','T','U','V','X','Y','Z','\u00C7','\u02BC','0','1','2','3','4','5','6','7','8','9'];
const UZ_FILE_NAMES={'\u011E':'G_breve','\u00D6':'O_umlaut','\u015E':'S_cedilla','\u00C7':'C_cedilla','\u02BC':'tutuq'};
function safeFileName(s){return UZ_FILE_NAMES[s]||(s.replace(/[^\w]/g,'_')||'char');}
// Hamma harfni joriy sozlama (uslub, fon, shakl, rang) bilan chizadi — ko'rinib turgan harf bilan bir xil natija.
async function bulkRender(status,btn,label){
  const letterEl=document.getElementById('fontLetter'),prev=letterEl.value;
  const zipTiles=[],packTiles=[];
  try{
    for(let i=0;i<UZ_LATIN_CHARS.length;i++){
      const ch=UZ_LATIN_CHARS[i];
      btn.textContent=label;
      status.textContent=(i+1)+'/'+UZ_LATIN_CHARS.length+' \u2014 "'+ch+'"';
      letterEl.value=ch;
      await draw();
      const blob=await toOutBlob(c);
      zipTiles.push({ch,blob});
      const t=document.createElement('canvas');t.width=100;t.height=100;
      const tx=t.getContext('2d');tx.imageSmoothingQuality='high';tx.drawImage(c,0,0,100,100);
      packTiles.push({ch,blob:await new Promise(ok=>t.toBlob(ok,'image/png'))});
      await new Promise(r=>setTimeout(r,0));
    }
  }finally{letterEl.value=prev;}
  return {zipTiles,packTiles};
}
async function bulkToPack(packTiles,status){
  if(typeof window.mlCreateEmojiPack!=='function')throw new Error('Telegram funksiyasi yuklanmadi');
  const f=packFields();
  const r=await window.mlCreateEmojiPack({title:f.title,name:f.name,emoji:f.emoji||'\uD83D\uDE00',
    tiles:packTiles.map(x=>({blob:x.blob,ext:'png',kind:'png'})),onStatus:m=>{status.textContent=m;}});
  return r;
}
async function bulkRun(btn,doZip,doPack){
  const status=document.getElementById('fontBulkStatus'),others=['fontBulkExport','fontBulkPack'].map(id=>document.getElementById(id)).filter(Boolean);
  if(btn.disabled)return;
  if(doZip&&!window.JSZip){alert('ZIP kutubxonasi yuklanmadi \u2014 internet aloqasini tekshiring va sahifani qayta yuklang.');return;}
  others.forEach(x=>x.disabled=true);const orig=btn.textContent;
  let msg=[];
  try{
    const {zipTiles,packTiles}=await bulkRender(status,btn,'Yaratilmoqda...');
    if(doZip){
      const zip=new JSZip();
      zipTiles.forEach((x,i)=>zip.file((i+1<10?'0':'')+(i+1)+'_'+safeFileName(x.ch)+'.png',x.blob));
      status.textContent='ZIP tayyorlanmoqda...';
      const zb=await zip.generateAsync({type:'blob'});
      const url=URL.createObjectURL(zb);const a=document.createElement('a');a.download='uzbek-yangi-alifbo-raqamlar.zip';a.href=url;a.click();
      setTimeout(()=>URL.revokeObjectURL(url),5000);
      msg.push('ZIP: '+zipTiles.length+' ta fayl');
    }
    if(doPack){
      try{status.textContent='Telegram\u2019ga yuborilmoqda\u2026';await bulkToPack(packTiles,status);msg.push('to\u2018plamga '+packTiles.length+' ta harf qo\u2018shildi \u2713');}
      catch(err){console.error(err);msg.push('to\u2018plam xatosi: '+err.message);}
    }
    status.textContent='Tayyor! '+msg.join(' \u2022 ');
  }catch(err){console.error(err);status.textContent='Xatolik: '+err.message;}
  finally{others.forEach(x=>x.disabled=false);btn.textContent=orig;draw();}
}
document.getElementById('fontBulkExport').onclick=function(){bulkRun(this,true,true);};
(function(){
  const z=document.getElementById('fontBulkExport');if(!z||document.getElementById('fontBulkPack'))return;
  z.textContent='\uD83D\uDCE6 Alifbo + 0-9 \u2014 ZIP va to\u2018plamga hammasini qo\u2018shish';
  const p=document.createElement('button');p.id='fontBulkPack';p.className=z.className;p.style.cssText=z.style.cssText;
  p.textContent='\u2795 Faqat to\u2018plamga: hamma harf (A\u2013Z, \u00D6 \u011E \u015E \u00C7, 0\u20139)';
  p.onclick=function(){bulkRun(this,false,true);};
  z.insertAdjacentElement('afterend',p);
})();

// Bitta kadrni berilgan 512×512 kontekstga chizadi (jonli ko'rinish ham, eksport ham shuni ishlatadi)
function drawAnimFrame(cx,p){
  const fam=document.getElementById('animFontFamily').value;
  cx.clearRect(0,0,512,512);
  const raw=document.getElementById('animLetter').value||'A';
  if(mfx!=='none'&&typeof mlDrawEffectFrame==='function'){
    // Motion bo'limidagi effektlar (bitta umumiy chizuvchi)
    cx.save();fxShadow(cx,fxState('anim'),1);
    try{
      mlDrawEffectFrame(cx,512,512,FX_FS,p,{text:raw.slice(0,24),effect:mfx,font:fam,fontSize:360,weight:FONT_WEIGHTS[fam]||800,textColor:document.getElementById('animColor').value,bgColor:'#000000',transparent:true});
    }catch(e){console.error(e);}
    cx.restore();
    fxShape(cx,fxState('anim'),512);
    return;
  }
  const ch=raw.slice(0,1);
    cx.textAlign='center';cx.textBaseline='middle';
    const isScroll=motion==='scroll',txt=isScroll?raw:ch;
    cx.font=(FONT_WEIGHTS[fam]||800)+' '+(isScroll?240:360)+'px "'+fam+'"';
    const tw=isScroll?cx.measureText(txt).width:0;let scrollX=0;
    if(place==='behind'){cx.fillStyle='#7d5cff';cx.globalAlpha=.25;cx.fillRect(0,0,512,512);cx.globalAlpha=1}
    if(effect==='rainbow'){const hue=(p*360)%360;cx.fillStyle='hsl('+hue+',85%,60%)';}
    else{cx.fillStyle=fxFill(cx,fxState('anim'),document.getElementById('animColor').value,0,0,360,p);}
    cx.save();
    fxShadow(cx,fxState('anim'),1);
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
    }else if(motion==='shake'){
      const w=Math.sin(p*Math.PI*2*6);cx.translate(w*16,0);cx.rotate(w*0.06);
    }else if(motion==='swing'){
      cx.translate(0,-150);cx.rotate(Math.sin(p*Math.PI*2)*0.32);cx.translate(0,150);
    }else if(motion==='pulse'){
      const s2=1+0.14*Math.sin(p*Math.PI*2);cx.scale(s2,s2);
    }else if(motion==='float'){
      cx.translate(0,Math.sin(p*Math.PI*2)*30);
    }else if(motion==='roll'){
      cx.rotate(p*Math.PI*2);
    }else if(motion==='flipv'){
      const sy=Math.cos(p*Math.PI*2);cx.scale(1,Math.abs(sy)<0.02?0.02:sy);
    }else if(motion==='scroll'){
      scrollX=256+tw/2-p*(512+tw);
    }
    cx.fillText(txt,scrollX,0);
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
    fxShape(cx,fxState('anim'),512);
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
async function renderServerWebm(size){
  size=size||512;
  const initData=window.mlTelegramInitData&&window.mlTelegramInitData();
  if(!initData)throw new Error('Shaffof WEBM uchun MotionLab\u2019ni Telegram ichidan oching');
  const family=document.getElementById('animFontFamily').value;
  await ensureFont(family);
  if(mfx==='weight'){try{await document.fonts.load('900 100px "Inter"');await document.fonts.load('100 100px "Inter"');}catch(e){}}
  const nF=Math.round(ANIM_MS/1000*30);
  const form=new FormData();
  form.append('initData',initData);form.append('size',String(size));form.append('fps','30');form.append('frameCount',String(nF));
  const oc=document.createElement('canvas');oc.width=512;oc.height=512;
  const ox=oc.getContext('2d',{alpha:true});
  const sc=size===512?oc:document.createElement('canvas');if(sc!==oc){sc.width=size;sc.height=size;}
  const sx=sc.getContext('2d',{alpha:true});
  for(let i=0;i<nF;i++){
    drawAnimFrame(ox,i/nF);
    if(sc!==oc){sx.clearRect(0,0,size,size);sx.imageSmoothingQuality='high';sx.drawImage(oc,0,0,size,size);}
    const fb=await new Promise((ok,no)=>sc.toBlob(b=>b?ok(b):no(new Error('PNG kadr yaratilmadi')),'image/png'));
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
    const blob=await renderServerWebm(outEmoji()?100:512);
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
    const blob=await renderServerWebm(100);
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

// === Animatsiyali harf: alifbo galereyasi + hammasini WEBM qilib ZIP yuklash ===
function renderAnimGallery(){
  const box=document.getElementById('animGallery');if(!box||typeof UZ_LATIN_CHARS==='undefined')return;
  const T=96,fam=document.getElementById('animFontFamily').value,w=FONT_WEIGHTS[fam]||800;
  const color=document.getElementById('animColor').value,cur=document.getElementById('animLetter').value;
  box.innerHTML='';
  UZ_LATIN_CHARS.forEach(ch=>{
    const cell=document.createElement('button');cell.type='button';
    cell.style.cssText='border:2px solid '+(ch===cur?'#7d5cff':'transparent')+';border-radius:12px;padding:4px;background:#1b2130;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:2px';
    const cv=document.createElement('canvas');cv.width=T;cv.height=T;cv.style.cssText='width:100%;aspect-ratio:1;border-radius:8px;background:repeating-conic-gradient(#2a3142 0% 25%,#222938 0% 50%) 50%/16px 16px';
    const x=cv.getContext('2d');x.font=w+' '+(T*0.7)+'px "'+fam+'"';x.textAlign='center';x.textBaseline='middle';x.fillStyle=color;x.fillText(ch,T/2,T/2);
    const lb=document.createElement('span');lb.textContent=ch;lb.style.cssText='font-size:11px;opacity:.6;color:#fff';
    cell.appendChild(cv);cell.appendChild(lb);
    cell.onclick=()=>{document.getElementById('animLetter').value=ch;renderAnimGallery();};
    box.appendChild(cell);
  });
}
const refreshAnimGallery=()=>ensureFont(document.getElementById('animFontFamily').value).then(renderAnimGallery);
document.getElementById('animFontFamily').addEventListener('change',refreshAnimGallery);
document.getElementById('animColor').addEventListener('input',renderAnimGallery);
document.getElementById('animLetter').addEventListener('input',renderAnimGallery);
refreshAnimGallery();

let animBulkStop=false,animBulkBusy=false;
document.getElementById('fontAnimBulkExport').onclick=async()=>{
  const btn=document.getElementById('fontAnimBulkExport');
  if(animBulkBusy){animBulkStop=true;btn.textContent='To\u2018xtatilmoqda\u2026';return;}
  if(typeof JSZip==='undefined'){animStatus('Xatolik: JSZip yuklanmadi');return;}
  const server=inTelegram();
  if(!server&&(!ac.captureStream||!window.MediaRecorder)){animStatus('Xatolik: bu brauzer video yozib olishni qo\u2018llab-quvvatlamaydi');return;}
  if(recorder&&recorder.state==='recording')return;
  const note=server?'Har bir belgi serverda tayyorlanadi (10\u201340 soniya). 39 ta belgi uchun bir necha daqiqa ketishi mumkin.':'Har bir belgi brauzerda yoziladi (taxminan 3 soniya, shaffoflik kafolatlanmaydi).';
  if(!confirm(note+'\nDavom etamizmi? (Jarayonni tugma orqali to\u2018xtatib, tayyor qismini yuklab olish mumkin.)'))return;
  const input=document.getElementById('animLetter'),saved=input.value,label=btn.textContent;
  const others=[document.getElementById('fontWebmExport'),document.getElementById('fontWebmPack')];
  animBulkBusy=true;animBulkStop=false;others.forEach(x=>x.disabled=true);btn.textContent='\u25A0 To\u2018xtatib, ZIP qilish';
  const zip=new JSZip();let done=0;const t0=Date.now();
  try{
    for(let i=0;i<UZ_LATIN_CHARS.length&&!animBulkStop;i++){
      const ch=UZ_LATIN_CHARS[i];input.value=ch;renderAnimGallery();
      const left=done?Math.round((Date.now()-t0)/done*(UZ_LATIN_CHARS.length-done)/60000*10)/10:null;
      animStatus((i+1)+'/'+UZ_LATIN_CHARS.length+' \u2014 "'+ch+'"'+(left!==null?' \u2022 taxminan '+left+' daqiqa qoldi':''));
      let blob;
      if(server){blob=await renderServerWebm(outEmoji()?100:512);}
      else{
        blob=await new Promise(res=>{recordAnim(others[0],'\u2193 WEBM yaratish',res);});
        others.forEach(x=>x.disabled=true);
      }
      zip.file((i+1<10?'0':'')+(i+1)+'_'+safeFileName(ch)+'.webm',blob);done++;
      await new Promise(r=>setTimeout(r,0));
    }
    if(!done){animStatus('Hech narsa tayyorlanmadi.');}
    else{
      animStatus('ZIP tayyorlanmoqda\u2026');
      const zb=await zip.generateAsync({type:'blob'});
      saveBlob(zb,'uzbek-yangi-alifbo-raqamlar-webm.zip');
      animStatus('Tayyor \u2713 '+done+' ta WEBM yuklandi'+(animBulkStop?' (to\u2018xtatilgan)':''));
    }
  }catch(err){
    console.error(err);
    if(done){
      try{const zb=await zip.generateAsync({type:'blob'});saveBlob(zb,'uzbek-yangi-alifbo-raqamlar-webm.zip');}catch(_){}
      animStatus('Xatolik: '+err.message+'. Tayyor '+done+' tasi ZIP qilib yuklandi.');
    }else animStatus('Xatolik: '+err.message);
  }finally{
    animBulkBusy=false;animBulkStop=false;input.value=saved;renderAnimGallery();
    others.forEach(x=>x.disabled=false);btn.textContent=label;
  }
};
})();

// Home sahifadagi "Font" kartasi shu mini-ilovani ochadi
(function(){const b=document.getElementById('openFontMiniApp'),a=document.getElementById('fontMiniApp');if(!b||!a)return;b.onclick=()=>{a.style.display='block';document.getElementById('fontHome').style.display='grid';document.getElementById('fontPanel').style.display='none';};})();
