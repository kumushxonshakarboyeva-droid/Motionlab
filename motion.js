const $=id=>document.getElementById(id);
const effects=[
  ["✨","Pop","pop"],["🌊","Slide","slide"],["💎","Neon","neon"],["⚡","Glitch","glitch"],
  ["❤️","Heart","heart"],["🎬","Reveal","reveal"],["🔤","Type","type"],["🌈","Rainbow","rainbow"],
  ["🌫","Blur","blur"],["🪀","Elastic","elastic"],["◐","Masked","masked"],["🧊","3D Glow","threeD"],
  ["👻","Ghost","ghost"],["🌌","Aurora","aurora"],["✨","Shine","shine"],["🔦","Spotlight","spotlight"],["🫧","Breathe","breathe"],["✅","Check","check"],["🖍","Highlight","highlight"],["🛫","Flap","flap"],["🔢","Count","count"],["🔄","Rotate","rotate"],["💻","Terminal","terminal"],["⬇️","Drop","drop"],["👻","Float","ghostfloat"],["📝","Lines","lines"],["🅰️","Weight","weight"],["💥","Pop-Riot","popriot"],["🔫","Pew-Pew","pewpew"],["🤐","Zipper","zipper"],["🎲","Domino","domino"],["📐","Blueprint","blueprint"],["🍬","Candy","candy"],["🍭","Sweet","sweet"],["🪩","Disco","disco"],["💧","Liquid","liquid"],["🧊","Frozen","frozen"],["❄️","Frost","frost"],["🥇","Foil","foil"],["⛄","Winter","winter"],["✍️","Handwriting","handwrite"],["🔥","Fire","fire"],["🧊","Ice","ice"],["⚙️","Metal","metal"]
];
// Blueprint: grid sheet, outline is plotted, filled by a sweep, dimension line + label (4s loop)
function drawBlueprint(ctx,text,w,fs,p,color){
  const INK2="#FF4FD8",INK3="#4FF8FF",clamp01=v=>Math.max(0,Math.min(1,v));
  ctx.save();ctx.textAlign="center";ctx.textBaseline="middle";
  const chars=[...(text||" ")].slice(0,24),gap=fs*.1;
  const widths=chars.map(c=>ctx.measureText(c).width);
  const rowW=widths.reduce((a,b)=>a+b,0)+gap*chars.length;
  const W=rowW+1.6*fs,H=2.3*fs,k=Math.min(1,(w*.94)/W,(w*.94)/H);
  ctx.scale(k,k);
  const x0=-W/2,y0=-H/2,ty=y0+fs,u0=fs/44;
  const e=p<.06?p/.06:p<.88?1:p<.98?(.98-p)/.10:0;
  if(e<=.001){ctx.restore();return;}
  ctx.globalAlpha=e;
  const rr=(x,y,ww,hh,r)=>{ctx.beginPath();if(ctx.roundRect){ctx.roundRect(x,y,ww,hh,r);}else{ctx.rect(x,y,ww,hh);}};
  rr(x0,y0,W,H,.3*fs);ctx.fillStyle="#0b2a55";ctx.fill();
  ctx.save();rr(x0,y0,W,H,.3*fs);ctx.clip();
  ctx.strokeStyle="rgba(79,248,255,.22)";ctx.lineWidth=Math.max(1,u0);ctx.beginPath();
  for(let gx=x0;gx<=x0+W;gx+=.5*fs){ctx.moveTo(gx,y0);ctx.lineTo(gx,y0+H);}
  for(let gy=y0;gy<=y0+H;gy+=.5*fs){ctx.moveTo(x0,gy);ctx.lineTo(x0+W,gy);}
  ctx.stroke();ctx.restore();
  rr(x0+.5,y0+.5,W-1,H-1,.3*fs);ctx.strokeStyle="rgba(79,248,255,.45)";ctx.lineWidth=Math.max(1,u0);ctx.stroke();
  // text positions
  const xs=[];let cur=x0+.8*fs;chars.forEach((c,i)=>{xs.push(cur+widths[i]/2);cur+=widths[i]+gap;});
  const sa=clamp01((p-.06)/.08);
  if(sa>0){ctx.strokeStyle=rgba(INK3,sa);ctx.lineWidth=Math.max(1,fs*.025);ctx.lineJoin="round";chars.forEach((c,i)=>ctx.strokeText(c,xs[i],ty));}
  const bp=p<.14?0:p<.60?(p-.14)/.46:1;
  if(bp>0){ctx.save();ctx.beginPath();ctx.rect(x0+.8*fs,ty-fs,rowW*bp,2*fs);ctx.clip();ctx.fillStyle=color;chars.forEach((c,i)=>ctx.fillText(c,xs[i],ty));ctx.restore();}
  // dimension line
  const sc=p<.22?0:p<.38?EASE((p-.22)/.16):1;
  if(sc>.001){
    const hw=(W-1.2*fs)/2*sc,ly=y0+H-.22*fs-.11*fs,ch=.11*fs;
    ctx.strokeStyle=INK2;ctx.lineWidth=Math.max(1,u0);ctx.beginPath();
    ctx.moveTo(-hw,ly);ctx.lineTo(hw,ly);ctx.moveTo(-hw,ly-ch);ctx.lineTo(-hw,ly+ch);ctx.moveTo(hw,ly-ch);ctx.lineTo(hw,ly+ch);ctx.stroke();
  }
  const la=p<.30?0:p<.42?(p-.30)/.12*.85:.85;
  if(la>0){ctx.globalAlpha=e*la;ctx.fillStyle=INK2;ctx.textAlign="right";ctx.font=`${Math.max(6,.2*fs)}px "Courier New",monospace`;ctx.fillText("REV A \u00b7 1:1",x0+W-.45*fs,y0+.3*fs);}
  ctx.restore();
}
// Domino: letters topple one after another around their bottom-right corner, lie flat, then spring back up (3.2s, delay .09s per letter)
function dominoAngle(u){
  if(u<.10)return 0;
  if(u<.30)return 90*bez(.55,0,1,.45,(u-.10)/.20);
  if(u<.34)return lerp(90,84,EASEOUT((u-.30)/.04));
  if(u<.38)return lerp(84,90,EASE((u-.34)/.04));
  if(u<.72)return 90;
  if(u<.90)return lerp(90,0,bez(.34,1.56,.64,1,(u-.72)/.18));
  return 0;
}
function drawDomino(ctx,text,w,fs,p,color){
  const INK2="#FF4FD8",INK3="#4FF8FF";
  ctx.save();ctx.textAlign="center";ctx.textBaseline="middle";
  const R=letterRow(ctx,text,w,.2,fs);
  const widths=R.chars.map(c=>ctx.measureText(c).width);
  ctx.scale(R.k,R.k);
  const py=fs*.42;
  const x0=R.xs[0]-widths[0]/2-fs*.1,x1=R.xs[R.xs.length-1]+widths[widths.length-1]/2+fs*.1;
  ctx.save();ctx.globalAlpha=.45;ctx.strokeStyle=INK3;ctx.lineWidth=Math.max(2,fs*.05);
  ctx.beginPath();ctx.moveTo(x0,py+fs*.08);ctx.lineTo(x1,py+fs*.08);ctx.stroke();ctx.restore();
  R.chars.forEach((c,i)=>{
    const u=(((p-i*(.09/3.2))%1)+1)%1,a=dominoAngle(u),f=Math.max(0,Math.min(1,a/90));
    const pvx=R.xs[i]+widths[i]/2;
    ctx.save();
    ctx.translate(pvx,py);ctx.rotate(a*Math.PI/180);ctx.translate(-pvx,-py);
    ctx.fillStyle=mixCol(color,INK2,f);
    if(f>.02){ctx.shadowColor=rgba(INK2,.6*f);ctx.shadowBlur=10*(fs/40)*R.k;}
    ctx.fillText(c,R.xs[i],0);
    ctx.restore();
  });
  ctx.restore();
}
// Zip-Merge: letters interlock like zipper teeth behind a travelling slider (CSS: 3.8s, delay .1s per letter)
function drawZipper(ctx,text,w,fs,p,color){
  const INK2="#FF4FD8",INK3="#4FF8FF";
  ctx.save();ctx.textAlign="center";ctx.textBaseline="middle";
  const u0=fs/30,chars=[...(text||" ")].slice(0,24),gap=fs*.12;
  const widths=chars.map(c=>ctx.measureText(c).width);
  const W=widths.reduce((a,b)=>a+b,0)+gap*chars.length+24*u0;
  ctx.scale(Math.min(1,(w*.92)/W),Math.min(1,(w*.92)/W));
  const k=Math.min(1,(w*.92)/W),x0=-W/2;
  const g=q=>q<.08?0:q<.40?bez(.4,0,.2,1,(q-.08)/.32):q<.70?1:q<.92?1-bez(.4,0,.2,1,(q-.70)/.22):0;
  const clamp01=v=>Math.max(0,Math.min(1,v)),gp=g(p);
  let cur=x0+12*u0;
  chars.forEach((c,i)=>{
    const u=(((p-i*(.1/3.8))%1)+1)%1,dir=i%2===0?-1:1;
    let f=0;
    if(u<.08)f=0;else if(u<.32)f=bez(.34,1.28,.5,1,(u-.08)/.24);else if(u<.70)f=1;else if(u<.82)f=1-bez(.34,1.28,.5,1,(u-.70)/.12);
    const cx=cur+widths[i]/2;cur+=widths[i]+gap;
    ctx.save();
    ctx.translate(cx,dir*lerp(26,5,f)*u0);ctx.rotate(dir*lerp(7,0,f)*Math.PI/180);
    ctx.globalAlpha=clamp01(lerp(.2,1,f));ctx.fillStyle=mixCol(INK3,color,clamp01(f));
    ctx.fillText(c,0,0);
    ctx.restore();
  });
  const rr=(x,y,ww,hh,r)=>{ctx.beginPath();if(ctx.roundRect){ctx.roundRect(x,y,ww,hh,r);}else{ctx.rect(x,y,ww,hh);}};
  if(gp>.001){
    ctx.save();ctx.globalAlpha=lerp(.15,.5,gp);
    const sx=x0+6*u0,sw=(W-12*u0)*gp,gr=ctx.createLinearGradient(sx,0,sx+sw,0);
    gr.addColorStop(0,INK2);gr.addColorStop(1,INK3);ctx.fillStyle=gr;
    rr(sx,-u0,sw,2*u0,2*u0);ctx.fill();ctx.restore();
  }
  ctx.save();
  const sw2=12*u0,sh=17*u0,sxc=x0+gp*W;
  const ang=160*Math.PI/180,dx=Math.sin(ang),dy=-Math.cos(ang),half=(Math.abs(sw2*dx)+Math.abs(sh*dy))/2;
  const sg=ctx.createLinearGradient(sxc-dx*half,-dy*half,sxc+dx*half,dy*half);
  sg.addColorStop(0,"#fff");sg.addColorStop(.45,INK3);sg.addColorStop(1,INK2);
  ctx.shadowColor=rgba(INK3,.55);ctx.shadowBlur=12*u0*k;ctx.fillStyle=sg;
  rr(sxc-sw2/2,-sh/2,sw2,sh,[3*u0,3*u0,5*u0,5*u0]);ctx.fill();
  ctx.restore();
  ctx.restore();
}
// ---- helpers shared by Pop-Riot / Pew-Pew (match the CSS timing curves)
function bez(x1,y1,x2,y2,u){
  if(u<=0)return 0;if(u>=1)return 1;
  let lo=0,hi=1,t=u;
  for(let k=0;k<26;k++){const x=3*(1-t)*(1-t)*t*x1+3*(1-t)*t*t*x2+t*t*t;if(x<u)lo=t;else hi=t;t=(lo+hi)/2;}
  return 3*(1-t)*(1-t)*t*y1+3*(1-t)*t*t*y2+t*t*t;
}
const EASE=u=>bez(.25,.1,.25,1,u),EASEOUT=u=>bez(0,0,.58,1,u);
function lerp(a,b,t){return a+(b-a)*t;}
function parseCol(h){h=String(h||"").trim();let m=/^#([0-9a-f]{3})$/i.exec(h);if(m)return m[1].split("").map(x=>parseInt(x+x,16));m=/^#([0-9a-f]{6})$/i.exec(h);return m?[0,2,4].map(i=>parseInt(m[1].substr(i,2),16)):[255,255,255];}
function mixCol(a,b,t){const A=parseCol(a),B=parseCol(b);return "rgb("+A.map((v,i)=>Math.round(lerp(v,B[i],t))).join(",")+")";}
function rgba(h,a){const c=parseCol(h);return "rgba("+c[0]+","+c[1]+","+c[2]+","+Math.max(0,Math.min(1,a))+")";}
function letterRow(ctx,text,w,gapEm,fs){
  const chars=[...(text||" ")].slice(0,24),gap=fs*gapEm;
  const widths=chars.map(c=>ctx.measureText(c).width);
  const total=widths.reduce((a,b)=>a+b,0)+gap*(chars.length-1);
  const k=Math.min(1,(w*.92)/Math.max(1,total));
  const xs=[];let x=-total/2;
  chars.forEach((c,i)=>{xs.push(x+widths[i]/2);x+=widths[i]+gap;});
  return {chars,xs,k};
}
// Pop-Riot: letters leap with a hard comic-book shadow (CSS: 1.5s, cubic-bezier(.3,1.6,.4,1), delay .09s per letter)
function drawPopRiot(ctx,text,w,fs,p,color){
  ctx.save();ctx.textAlign="center";ctx.textBaseline="middle";
  const R=letterRow(ctx,text,w,.04,fs),u0=fs/34;
  ctx.scale(R.k,R.k);
  R.chars.forEach((c,i)=>{
    const u=(((p-i*.06)%1)+1)%1;let a=0;
    if(u<.25)a=bez(.3,1.6,.4,1,u/.25);else if(u<.55)a=1-bez(.3,1.6,.4,1,(u-.25)/.30);
    ctx.save();
    ctx.translate(R.xs[i],-12*u0*a);ctx.rotate(-4*Math.PI/180*a);
    ctx.fillStyle=color;
    if(Math.abs(a)>.002){ctx.shadowColor="#FF4FD8";ctx.shadowOffsetX=0;ctx.shadowOffsetY=12*u0*a*R.k;ctx.shadowBlur=0;}else{ctx.shadowColor="rgba(0,0,0,0)";}
    ctx.fillText(c,0,0);
    ctx.restore();
  });
  ctx.restore();
}
// Pew-Pew: laser bolt in, white flash + spark, recoil, faint glow (CSS: 3.2s, delay .14s per letter)
function drawPewPew(ctx,text,w,fs,p,color){
  const CY="#4FF8FF",PK="#FF4FD8",WH="#FFFFFF";
  ctx.save();ctx.textAlign="center";ctx.textBaseline="middle";
  const R=letterRow(ctx,text,w,.06,fs),u0=fs/34;
  ctx.scale(R.k,R.k);
  R.chars.forEach((c,i)=>{
    const u=(((p-i*.04375)%1)+1)%1;
    let tx=0,sx=1,sy=1,op=1,col=color,strong=0,faint=0,t;
    if(u<.08){t=u/.08;tx=lerp(-170,0,t);sx=lerp(4,1.35,t);sy=lerp(.08,.7,t);col=WH;op=u<.02?u/.02:1;strong=t;}
    else if(u<.12){t=bez(.2,.8,.3,1,(u-.08)/.04);tx=lerp(0,-6,t);sx=lerp(1.35,.88,t);sy=lerp(.7,1.14,t);}
    else if(u<.17){t=EASE((u-.12)/.05);tx=lerp(-6,2,t);sx=lerp(.88,1.04,t);sy=lerp(1.14,.97,t);}
    else if(u<.24){t=EASE((u-.17)/.07);tx=lerp(2,0,t);sx=lerp(1.04,1,t);sy=lerp(.97,1,t);}
    else if(u<.80){}
    else if(u<.92){t=EASE((u-.80)/.12);tx=lerp(0,18,t);op=1-t;faint=1-t;}
    else op=0;
    if(u>=.08&&u<.24){const f=bez(.2,.8,.3,1,(u-.08)/.16);col=mixCol(WH,color,f);strong=1-f;faint=f;}
    else if(u>=.24&&u<.80){col=color;faint=1;}
    else if(u>=.80&&u<.92){col=color;}
    // spark
    let sOp=0,sSc=0;
    if(u>=.07&&u<.08){sOp=(u-.07)/.01;sSc=lerp(0,.45,(u-.07)/.01);}
    else if(u>=.08&&u<.20){t=EASEOUT((u-.08)/.12);sSc=lerp(.45,1.7,t);sOp=1-t;}
    if(op>.001){
      ctx.save();
      ctx.globalAlpha=Math.max(0,Math.min(1,op));
      ctx.translate(R.xs[i]+tx*u0,0);ctx.scale(sx,sy);
      ctx.fillStyle=col;
      const passes=[];
      if(u<.08){passes.push([CY,lerp(4,16,u/.08)*u0,1]);}
      if(strong>0){passes.push([WH,6*u0,strong]);passes.push([CY,16*u0,strong]);passes.push([PK,30*u0,strong]);}
      if(faint>0){passes.push([CY,10*u0,.4*faint]);}
      passes.forEach(P=>{ctx.shadowColor=rgba(P[0],P[2]);ctx.shadowBlur=P[1]*R.k;ctx.fillText(c,0,0);});
      ctx.shadowColor="rgba(0,0,0,0)";ctx.shadowBlur=0;ctx.fillText(c,0,0);
      ctx.restore();
    }
    if(sOp>.002&&sSc>.002){
      ctx.save();ctx.translate(R.xs[i]+tx*u0,0);
      const rr=1.0607*fs*sSc,g=ctx.createRadialGradient(0,0,0,0,0,rr);
      g.addColorStop(0,WH);g.addColorStop(.07,WH);g.addColorStop(.14,CY);g.addColorStop(.26,rgba(PK,.5));g.addColorStop(.46,"rgba(255,79,216,0)");g.addColorStop(1,"rgba(255,79,216,0)");
      ctx.globalAlpha=Math.max(0,Math.min(1,sOp));ctx.fillStyle=g;
      ctx.beginPath();ctx.arc(0,0,.75*fs*sSc,0,Math.PI*2);ctx.fill();
      ctx.restore();
    }
  });
  ctx.restore();
}
// Lines effect: "Hi, my name is|Jasmine." - lines appear one by one (last line is the big one)
function linesParse(text){return (text||" ").split("|").map(x=>x.trim()).filter((x,i)=>i===0||x.length).slice(0,4);}
function drawLines(ctx,lines,w,h,fs0,p,color,family,weight){
  const n=lines.length;
  const sizes=lines.map((_,i)=>(n===1||i===n-1)?fs0:fs0*.55);
  ctx.save();
  ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillStyle=color;
  let maxW=0,totalH=0;
  lines.forEach((l,i)=>{ctx.font=`${weight} ${sizes[i]}px ${family}`;maxW=Math.max(maxW,ctx.measureText(l).width);totalH+=sizes[i]*1.25;});
  const k=Math.min(1,(w*.92)/Math.max(1,maxW),(h*.9)/totalH);
  ctx.scale(k,k);
  const env=p>.9?Math.max(0,(1-p)/.1):1;
  let y=-totalH/2;
  lines.forEach((l,i)=>{
    const lh=sizes[i]*1.25,t0=.06+i*(.5/Math.max(1,n)),q=Math.max(0,Math.min(1,(p-t0)/.14)),e=1-Math.pow(1-q,3);
    ctx.globalAlpha=e*env;ctx.font=`${weight} ${sizes[i]}px ${family}`;
    ctx.fillText(l,0,y+lh/2+(1-e)*sizes[i]*.5);
    y+=lh;
  });
  ctx.restore();
}
// Ghost effect: letters float and flicker like a ghost (glow, wave, fade in/out)
function drawGhostText(ctx,text,w,fs,p,color){
  const chars=[...(text||" ")];
  ctx.save();
  ctx.textAlign="left";ctx.textBaseline="middle";
  const widths=chars.map(c=>ctx.measureText(c).width);
  const total=widths.reduce((a,b)=>a+b,0);
  const k=Math.min(1,(w*.92)/Math.max(1,total));
  ctx.scale(k,k);
  const env=p<.12?p/.12:p>.88?Math.max(0,(1-p)/.12):1;
  let x=-total/2;
  chars.forEach((c,i)=>{
    const ph=p*Math.PI*2+i*.55;
    ctx.globalAlpha=Math.max(0,Math.min(1,(.72+.28*Math.sin(ph+1))*env));
    ctx.shadowColor="rgba(255,255,255,.85)";ctx.shadowBlur=fs*.28;
    ctx.fillStyle=color;
    ctx.fillText(c,x,Math.sin(ph)*fs*.12);
    x+=widths[i];
  });
  ctx.restore();
}
// Terminal effect: "ship deploy --prod|Uploaded 14 pages|Deployed to production" - 1st part typed as a command, rest are output lines
function termParse(text){const parts=(text||" ").split("|").map(x=>x.trim()).filter((x,i)=>i===0||x.length);return {cmd:parts[0]||" ",outs:parts.slice(1,6)};}
function termTyped(cmd,p){const q=Math.max(0,Math.min(1,(p-.06)/.34));return cmd.slice(0,Math.round(cmd.length*q));}
function termShown(i,n,p){const step=Math.min(.14,.34/Math.max(1,n));return p>=.46+i*step;}
function termEnv(p){return p<.04?p/.04:p>.92?Math.max(0,(1-p)/.08):1;}
function drawTerminal(ctx,tl,w,h,fs0,p,color){
  const fs=Math.min(fs0,w*.075);
  ctx.save();
  ctx.font=`600 ${fs}px "Courier New",monospace`;
  ctx.textAlign="left";ctx.textBaseline="middle";ctx.shadowBlur=0;ctx.filter="none";
  const n=tl.outs.length,lines=["$ "+tl.cmd,...tl.outs];
  let lw=0;lines.forEach(l=>{lw=Math.max(lw,ctx.measureText(l).width);});
  const pad=fs*.9,barH=fs*1.7,lh=fs*1.45;
  const cw=lw+pad*2,ch=barH+pad*.6+(1+n)*lh+pad*.5;
  const k=Math.min(1,(w*.94)/cw,(h*.94)/ch);
  ctx.scale(k,k);
  ctx.globalAlpha=termEnv(p);
  const x=-cw/2,y=-ch/2,r=fs*.5;
  const path=()=>{ctx.beginPath();if(ctx.roundRect){ctx.roundRect(x,y,cw,ch,r);}else{ctx.rect(x,y,cw,ch);}};
  path();ctx.fillStyle="#0f1117";ctx.fill();
  ctx.save();path();ctx.clip();ctx.fillStyle="#1a1d27";ctx.fillRect(x,y,cw,barH);ctx.restore();
  path();ctx.strokeStyle="rgba(255,255,255,.14)";ctx.lineWidth=Math.max(1,fs*.04);ctx.stroke();
  ["#ff5f57","#febc2e","#28c840"].forEach((c,i)=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(x+pad*.8+i*fs*.6,y+barH/2,fs*.18,0,Math.PI*2);ctx.fill();});
  ctx.fillStyle="#8a93a3";ctx.textAlign="center";ctx.font=`600 ${fs*.6}px "Courier New",monospace`;ctx.fillText("terminal",0,y+barH/2);
  ctx.textAlign="left";ctx.font=`600 ${fs}px "Courier New",monospace`;
  let ly=y+barH+pad*.6+lh/2;
  const typed=termTyped(tl.cmd,p),pw=ctx.measureText("$ ").width;
  ctx.fillStyle="#4ade80";ctx.fillText("$ ",x+pad,ly);
  ctx.fillStyle=color;ctx.fillText(typed,x+pad+pw,ly);
  if(p<.40||Math.floor(p*16)%2===0){ctx.fillRect(x+pad+pw+ctx.measureText(typed).width+fs*.05,ly-fs*.5,fs*.55,fs*1.0);}
  tl.outs.forEach((o,i)=>{ly+=lh;if(termShown(i,n,p)){ctx.fillStyle=i===n-1?"#4ade80":"#9aa4b2";ctx.fillText(o,x+pad,ly);}});
  ctx.restore();
}
// Rotate effect: write "Payroll for freelancers|studios|agencies" - the words after "|" rotate in a slot
function rotParse(text){
  const src=text||" ";
  if(src.indexOf("|")<0)return {prefix:src,words:[]};
  const parts=src.split("|").map(x=>x.trim()).filter((x,i)=>i===0||x.length);
  const first=parts[0],sp=first.lastIndexOf(" ");
  return {prefix:sp>=0?first.slice(0,sp+1):"",words:[sp>=0?first.slice(sp+1):first,...parts.slice(1)]};
}
function drawRotate(ctx,rp,w,fs,p,color,dir){
  dir=dir||1;const n=rp.words.length;
  const prefixW=ctx.measureText(rp.prefix).width;
  let maxW=0;rp.words.forEach(wd=>{maxW=Math.max(maxW,ctx.measureText(wd).width);});
  const total=prefixW+maxW,k=Math.min(1,(w*.92)/Math.max(1,total)),x0=-total/2;
  ctx.save();ctx.scale(k,k);
  ctx.textAlign="left";ctx.textBaseline="middle";ctx.fillStyle=color;ctx.shadowBlur=0;ctx.filter="none";
  ctx.fillText(rp.prefix,x0,0);
  const sx=x0+prefixW;
  ctx.beginPath();ctx.rect(sx-4,-fs*.65,maxW+8,fs*1.3);ctx.clip();
  const sP=1/n,i=Math.min(n-1,Math.floor(p/sP)),local=(p-i*sP)/sP,TR=.22;
  if(local<1-TR){ctx.globalAlpha=1;ctx.fillText(rp.words[i],sx,0);}
  else{
    let tt=(local-(1-TR))/TR;tt=tt*tt*(3-2*tt);
    ctx.globalAlpha=1-tt;ctx.fillText(rp.words[i],sx,-dir*tt*fs*1.1);
    ctx.globalAlpha=tt;ctx.fillText(rp.words[(i+1)%n],sx,dir*(1-tt)*fs*1.1);
  }
  ctx.restore();
}
// Count effect: first number in the text counts up from 0 (ease-out), rest of the text stays
function countText(text,p){
  const src=text||" ";
  const m=src.match(/\d[\d.,]*/);
  if(!m)return src;
  const raw=m[0].replace(/[.,]+$/,"");
  const dec=(raw.split(".")[1]||"").replace(/\D/g,"").length;
  const target=parseFloat(raw.replace(/,/g,""));
  if(!isFinite(target))return src;
  const t=Math.max(0,Math.min(1,(p-.1)/.5)),e=1-Math.pow(1-t,3);
  let v=(target*e).toFixed(dec);
  if(raw.indexOf(",")>-1)v=Number(v).toLocaleString("en-US",{minimumFractionDigits:dec,maximumFractionDigits:dec});
  return src.replace(raw,v);
}
function countEnv(p){return p<.08?p/.08:p>.9?Math.max(0,(1-p)/.1):1;}
// Flap effect: split-flap board, every character in its own cell that flips into place
function drawFlapBoard(ctx,text,w,fs,p,color){
  const chars=[...(text||" ")].slice(0,20);
  const n=chars.length, gap=fs*.08, chH=fs*1.15;
  let cw=0;
  for(const c of chars){cw=Math.max(cw,ctx.measureText(c).width);}
  cw=Math.max(fs*.6,cw+fs*.22);
  const total=n*cw+(n-1)*gap;
  const k=Math.min(1,(w*.92)/total);
  const env=p>.9?Math.max(0,(1-p)/.1):1;
  const letters="ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  ctx.save();
  ctx.scale(k,k);
  ctx.globalAlpha=env;
  ctx.shadowBlur=0;ctx.filter="none";
  ctx.textAlign="center";ctx.textBaseline="middle";
  const x0=-total/2;
  for(let i=0;i<n;i++){
    const cx=x0+i*(cw+gap)+cw/2;
    const t0=.06+(n>1?i*(.5/(n-1)):0);
    const q=(p-t0)/.16;
    let glyph=chars[i], sy=1;
    if(q<0){glyph="";}
    else if(q<1){const idx=Math.floor(q*4),f=(q*4)%1;glyph=letters[(i*7+idx*11)%letters.length];sy=.25+.75*Math.abs(Math.cos(f*Math.PI));}
    ctx.fillStyle="#15171e";
    ctx.beginPath();
    if(ctx.roundRect){ctx.roundRect(cx-cw/2,-chH/2,cw,chH,fs*.12);}else{ctx.rect(cx-cw/2,-chH/2,cw,chH);}
    ctx.fill();
    if(glyph&&glyph!==" "){ctx.save();ctx.translate(cx,0);ctx.scale(1,sy);ctx.fillStyle=color;ctx.fillText(glyph,0,fs*.02);ctx.restore();}
    ctx.fillStyle="rgba(0,0,0,.6)";
    ctx.fillRect(cx-cw/2,-fs*.015,cw,fs*.03);
  }
  ctx.restore();
}
// Highlight effect: yellow marker sweeps behind the text, text turns dark inside the marker
function hlGeom(x,y,tw,fs){return {x0:x-tw/2-fs*.18,wd:tw+fs*.36,top:y-fs*.52,hh:fs*1.0};}
function drawHighlightBar(ctx,x,y,tw,fs,prog,env){
  if(prog<=0)return;
  const g=hlGeom(x,y,tw,fs);
  ctx.save();
  ctx.globalAlpha=Math.max(0,Math.min(1,env));
  ctx.shadowBlur=0;ctx.filter="none";
  ctx.beginPath();ctx.rect(g.x0-2,g.top-4,g.wd*prog+2,g.hh+8);ctx.clip();
  ctx.fillStyle="#facc15";
  ctx.beginPath();
  if(ctx.roundRect){ctx.roundRect(g.x0,g.top,g.wd,g.hh,fs*.14);}else{ctx.rect(g.x0,g.top,g.wd,g.hh);}
  ctx.fill();
  ctx.restore();
}
function drawHighlightText(ctx,text,x,y,tw,fs,prog){
  if(prog<=0)return;
  const g=hlGeom(x,y,tw,fs);
  ctx.save();
  ctx.shadowBlur=0;ctx.filter="none";
  ctx.beginPath();ctx.rect(g.x0-2,g.top-4,g.wd*prog+2,g.hh+8);ctx.clip();
  ctx.fillStyle="#1b1b1b";
  ctx.fillText(text,x,y);
  ctx.restore();
}
// Check effect: hand-drawn strike line (same curve as the CSS todo design)
function drawCheckStrike(ctx,x,y,tw,fs,prog,env){
  if(prog<=0)return;
  const x0=x-tw/2-fs*.1, wd=tw+fs*.2, cy=y+fs*.02;
  const X=v=>x0+wd*v/100, Y=v=>cy+(v-6)/12*fs*.45;
  ctx.save();
  ctx.globalAlpha=Math.max(0,Math.min(1,env));
  ctx.shadowBlur=0;ctx.filter="none";
  ctx.beginPath();ctx.rect(x0-6,y-fs,wd*prog+6,fs*2);ctx.clip();
  ctx.beginPath();
  ctx.moveTo(X(1),Y(7));
  ctx.bezierCurveTo(X(14),Y(3),X(24),Y(10),X(38),Y(6));
  ctx.bezierCurveTo(X(52),Y(2),X(62),Y(3),X(76),Y(7));
  ctx.bezierCurveTo(X(90),Y(11),X(92),Y(9),X(99),Y(5));
  ctx.strokeStyle="#c2410c";ctx.lineWidth=Math.max(3,fs*.07);ctx.lineCap="round";ctx.lineJoin="round";
  ctx.stroke();
  ctx.restore();
}
// ===== Text effects pack: Candy, Sweet, Disco, Liquid, Frozen, Frost, Foil, Winter =====
const FX_PACK=["candy","sweet","disco","liquid","frozen","frost","foil","winter"];
function fxPreviewCSS(e,col,dur,del,loop){
  const P="#previewText.motion";
  const clip="-webkit-background-clip:text;background-clip:text;color:transparent !important;";
  const lin=`${P}{animation-timing-function:linear !important}`;
  const snow="radial-gradient(3px 3px at 15% 10%,#fff,transparent),radial-gradient(2px 2px at 35% 60%,rgba(255,255,255,.8),transparent),radial-gradient(4px 4px at 55% 30%,#fff,transparent),radial-gradient(2.5px 2.5px at 75% 80%,rgba(255,255,255,.85),transparent),radial-gradient(3px 3px at 90% 45%,#fff,transparent)";
  switch(e){
    case"candy":case"sweet":{const i3=e==="sweet"?"#FF4FD8":"#4FF8FF";
      return lin+`${P}{white-space:pre;background:linear-gradient(180deg,${col} 0%,transparent 38%,#21142b55 72%,transparent 100%),repeating-linear-gradient(135deg,#FF4FD8 0 8px,${col} 8px 16px,${i3} 16px 24px,${col} 24px 32px);background-size:100% 100%,90.51px 90.51px;-webkit-text-stroke:.6px ${col};filter:drop-shadow(0 3px 0 #7a2a6a);${clip}}`;}
    case"disco":
      return lin+`${P}{color:#ff4fd8 !important;letter-spacing:.08em;text-shadow:0 0 6px currentColor,0 0 22px currentColor,3px 3px 0 #4FF8FF}`;
    case"liquid":
      return `${P}{-webkit-text-stroke:1px rgba(79,248,255,.65);background:linear-gradient(0deg,#4FF8FF 0 46%,rgba(79,248,255,.55) 48%,transparent 52% 100%) 0 0/100% 220%;${clip}}`;
    case"frozen":
      return `${P}{position:relative;background:linear-gradient(180deg,#f2fcff 0%,#a8e6ff 50%,#4aa8d8 100%);-webkit-text-stroke:1px #dff6ff;filter:drop-shadow(0 4px 0 #1d5f8a) drop-shadow(0 0 14px rgba(120,210,255,.45));${clip}}${P}::after{content:attr(data-text);position:absolute;inset:0;color:transparent;background:linear-gradient(110deg,transparent 40%,rgba(255,255,255,.95) 50%,transparent 60%) 0 0/250% 100%;-webkit-background-clip:text;background-clip:text;pointer-events:none;animation:fxGlint ${dur}s linear ${del}s ${loop} both}@keyframes fxGlint{0%{background-position:200% 0}100%{background-position:-100% 0}}`;
    case"frost":
      return lin+`${P}{background:linear-gradient(110deg,transparent 40%,rgba(255,255,255,.95) 50%,transparent 60%),linear-gradient(180deg,#fff 0%,#c4ecff 45%,#6cc6f0 100%);background-size:250% 100%,100% 100%;background-position:200% 0,0 0;-webkit-text-stroke:1px rgba(255,255,255,.55);filter:drop-shadow(0 0 12px rgba(125,211,252,.55));${clip}}`;
    case"foil":
      return `${P}{letter-spacing:.06em;background:linear-gradient(115deg,#7a5410 0%,#e9c46a 18%,#fff6c9 32%,#b8860b 48%,#f5d77a 64%,#7a5410 80%,#e9c46a 100%);background-size:250% 100%;filter:drop-shadow(0 2px 0 #3a2806);${clip}}`;
    case"winter":
      return `${P}{position:relative;color:${col} !important;text-shadow:0 0 10px rgba(125,211,252,.8),0 0 28px rgba(56,189,248,.5)}${P}::before{content:attr(data-text);position:absolute;inset:0;color:transparent;text-shadow:none;background:linear-gradient(120deg,transparent 0%,transparent 40%,rgba(255,255,255,.9) 50%,transparent 60%,transparent 100%) 0 0/220% 100%;-webkit-background-clip:text;background-clip:text;pointer-events:none;animation:fxShimmer ${dur}s linear ${del}s ${loop} both}${P}::after{content:"";position:absolute;inset:-60% -30%;pointer-events:none;background-image:${snow};background-size:220px 220px;animation:fxSnow ${dur}s linear ${del}s ${loop} both}@keyframes fxShimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}@keyframes fxSnow{to{background-position:0 220px}}`;
  }
  return "";
}
const FX_TMP={c:null};
function fxTmp(W,H){
  if(!FX_TMP.c||FX_TMP.c.width!==W||FX_TMP.c.height!==H){FX_TMP.c=document.createElement("canvas");FX_TMP.c.width=W;FX_TMP.c.height=H;}
  const x=FX_TMP.c.getContext("2d");x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation="source-over";x.globalAlpha=1;x.shadowBlur=0;x.filter="none";x.clearRect(0,0,W,H);return x;
}
// Paints inside the letter shapes only: draws the text into a scratch layer, fills it via source-in, stamps it on ctx.
function fxGlyphPaint(ctx,text,k,dx,dy,paint){
  const W=ctx.canvas.width,H=ctx.canvas.height,x=fxTmp(W,H);
  x.translate(W/2,H/2);x.scale(k,k);x.font=ctx.font;x.textAlign="center";x.textBaseline="middle";
  x.fillStyle="#000";x.fillText(text,dx,dy);
  x.globalCompositeOperation="source-in";paint(x);
  ctx.drawImage(FX_TMP.c,-W/2,-H/2);
}
function drawFx(ctx,e,text,w,fs,p,color){
  text=text||" ";
  const mw=ctx.measureText(text).width,k=Math.min(1,w*.9/Math.max(1,mw)),u=fs/44,TAU=Math.PI*2,half=fs*.62;
  const fill=(f,dx,dy)=>{ctx.save();ctx.scale(k,k);ctx.fillStyle=f;ctx.fillText(text,dx||0,dy||0);ctx.restore();};
  const glow=(f,c,b,dx,dy)=>{ctx.save();ctx.scale(k,k);ctx.fillStyle=f;ctx.shadowColor=c;ctx.shadowBlur=b;ctx.fillText(text,dx||0,dy||0);ctx.restore();};
  const stroke=(c,lw)=>{ctx.save();ctx.scale(k,k);ctx.strokeStyle=c;ctx.lineWidth=lw;ctx.lineJoin="round";ctx.strokeText(text,0,0);ctx.restore();};
  const vgrad=stops=>{const g=ctx.createLinearGradient(0,-half,0,half);stops.forEach(s=>g.addColorStop(s[0],s[1]));return g;};
  const glint=(sp,dy)=>fxGlyphPaint(ctx,text,k,0,dy||0,x=>{
    const band=fs*1.1,sx=-(mw/2+band)+(mw+2*band)*sp,g=x.createLinearGradient(sx-band,-half,sx+band,half);
    g.addColorStop(0,"rgba(255,255,255,0)");g.addColorStop(.5,"rgba(255,255,255,.95)");g.addColorStop(1,"rgba(255,255,255,0)");
    x.fillStyle=g;x.fillRect(-w,-w,2*w,2*w);});
  switch(e){
    case"candy":case"sweet":{
      const cols=["#FF4FD8",color,e==="sweet"?"#FF4FD8":"#4FF8FF",color],per=fs*.75,off=(p*2*per)%per,m=cols.length;
      const span=mw+fs*2,n=Math.ceil(2*span/per)+3,s0=-span-per+off,a=Math.SQRT1_2;
      const g=ctx.createLinearGradient(a*s0,a*s0,a*(s0+n*per),a*(s0+n*per));
      for(let i=0;i<n;i++)for(let j=0;j<m;j++){g.addColorStop((i*m+j)/(n*m),cols[j]);g.addColorStop(Math.min(1,(i*m+j+1)/(n*m)),cols[j]);}
      fill("#7a2a6a",0,3*u);fill(g);
      fill(vgrad([[0,"rgba(255,255,255,.5)"],[.38,"rgba(255,255,255,0)"],[.72,"rgba(33,20,43,.33)"],[1,"rgba(33,20,43,0)"]]));
      stroke(color,Math.max(1,.6*u));break;}
    case"disco":{
      const hue=(320+p*360)%360,c=`hsl(${hue},100%,65%)`,c2=`hsl(${(hue+175)%360},100%,65%)`;
      fill(c2,3*u,3*u);glow(c,c,22*u);glow(c,c,6*u);break;}
    case"liquid":{
      stroke("rgba(79,248,255,.65)",Math.max(1,u));
      const lvl=.5-.5*Math.cos(p*TAU),ys=half-lvl*2*half*1.06;
      fxGlyphPaint(ctx,text,k,0,0,x=>{
        x.beginPath();x.moveTo(-w,half+fs);x.lineTo(-w,ys);
        for(let i=-w;i<=w;i+=fs*.1)x.lineTo(i,ys+Math.sin(i/(fs*.35)+p*TAU*2)*fs*.035);
        x.lineTo(w,half+fs);x.closePath();
        const g=x.createLinearGradient(0,-half,0,half);g.addColorStop(0,"rgba(79,248,255,.75)");g.addColorStop(1,"#4FF8FF");
        x.fillStyle=g;x.fill();});
      break;}
    case"frozen":{
      const u2=fs/56;
      fill("#1d5f8a",0,4*u2);
      glow(vgrad([[0,"#f2fcff"],[.5,"#a8e6ff"],[1,"#4aa8d8"]]),"rgba(120,210,255,.45)",14*u2);
      stroke("#dff6ff",Math.max(1,u2));glint(p);break;}
    case"frost":{
      glow(vgrad([[0,"#ffffff"],[.45,"#c4ecff"],[1,"#6cc6f0"]]),"rgba(125,211,252,.55)",12*u);
      stroke("rgba(255,255,255,.55)",Math.max(1,u));glint(p);break;}
    case"foil":{
      const ping=.5-.5*Math.cos(p*TAU),sx=-mw/2-ping*1.5*mw,g=ctx.createLinearGradient(sx,-fs*.3,sx+2.5*mw,fs*.3);
      [[0,"#7a5410"],[.18,"#e9c46a"],[.32,"#fff6c9"],[.48,"#b8860b"],[.64,"#f5d77a"],[.8,"#7a5410"],[1,"#e9c46a"]].forEach(s=>g.addColorStop(s[0],s[1]));
      fill("#3a2806",0,2*u);fill(g);break;}
    case"winter":{
      const fy=-8*u*(.5-.5*Math.cos(p*TAU));
      glow(color,"rgba(125,211,252,.8)",10*u,0,fy);glow(color,"rgba(56,189,248,.5)",28*u,0,fy);
      glint(p,fy);
      const W=ctx.canvas.width,H=ctx.canvas.height,rnd=i=>{const v=Math.sin(i*127.1+311.7)*43758.5453;return v-Math.floor(v);};
      ctx.save();
      for(let i=0;i<36;i++){
        const sx=rnd(i*3+1),sy=rnd(i*3+2),sz=rnd(i*3+3),sp=1+(i%2),yy=((sy+p*sp)%1)*H-H/2,xx=sx*W-W/2+Math.sin((p*sp+sy)*TAU)*W*.02;
        ctx.globalAlpha=.55+.4*sz;ctx.fillStyle="#fff";ctx.beginPath();ctx.arc(xx,yy,(1+sz*2.5)*(W/512),0,TAU);ctx.fill();}
      ctx.restore();break;}
  }
}

// ===== Premium presets: Fire (rising embers), Ice (drifting snow, icicles, cracks), Metal (chrome reflections) =====
function drawPremium(ctx,e,text,w,fs,p,color){
  text=text||" ";
  const TAU=Math.PI*2,H0=ctx.canvas&&ctx.canvas.height||512,mw=ctx.measureText(text).width;
  let k=Math.min(1,w*.9/Math.max(1,mw));
  if(e==="fire")k=Math.min(k,.47*H0/(fs*.94));       // leave head-room for the flames
  const u=fs/44,pu=Math.min(u,3),half=fs*.38,rnd=i=>{const v=Math.sin(i*127.1+311.7)*43758.5453;return v-Math.floor(v);};
  ctx.save();
  if(e==="fire")ctx.translate(0,fs*.2*k);              // letters sit lower, flames use the space above
  const fill=(f,dx,dy)=>{ctx.save();ctx.scale(k,k);ctx.fillStyle=f;ctx.fillText(text,dx||0,dy||0);ctx.restore();};
  const glow=(f,c,b,dx,dy)=>{ctx.save();ctx.scale(k,k);ctx.fillStyle=f;ctx.shadowColor=c;ctx.shadowBlur=b*k;ctx.fillText(text,dx||0,dy||0);ctx.restore();};
  const stroke=(c,lw,dy)=>{ctx.save();ctx.scale(k,k);ctx.strokeStyle=c;ctx.lineWidth=lw;ctx.lineJoin="round";ctx.strokeText(text,0,dy||0);ctx.restore();};
  const vgrad=stops=>{const g=ctx.createLinearGradient(0,-half,0,half);stops.forEach(s=>g.addColorStop(s[0],s[1]));return g;};
  const glint=(sp,band0,alpha)=>fxGlyphPaint(ctx,text,k,0,0,x=>{
    const band=fs*band0,sx=-(mw/2+band)+(mw+2*band)*sp,g=x.createLinearGradient(sx-band,-half,sx+band,half);
    g.addColorStop(0,"rgba(255,255,255,0)");g.addColorStop(.5,"rgba(255,255,255,"+alpha+")");g.addColorStop(1,"rgba(255,255,255,0)");
    x.fillStyle=g;x.fillRect(-w,-w,2*w,2*w);});
  // centre x and top y of every non-space character (text space)
  const charX=[],charTop=[];{let acc="";[...text].forEach(ch=>{const a=ctx.measureText(acc).width,b=ctx.measureText(acc+ch).width;
    if(ch.trim()){charX.push(-mw/2+(a+b)/2);charTop.push(/[A-Z0-9bdfhklt]/.test(ch)?-fs*.36:-fs*.22);}acc+=ch;});}
  if(!charX.length){charX.push(0);charTop.push(-fs*.36);}
  const pick=i=>Math.floor(rnd(i)*charX.length)%charX.length;
  const star=(x,y,r,a,col)=>{ // classic 4-point sparkle
    if(a<=.01)return;
    ctx.save();ctx.translate(x*k,y*k);ctx.globalAlpha=Math.min(1,a);ctx.globalCompositeOperation="lighter";
    const R=r*k,g=ctx.createRadialGradient(0,0,0,0,0,R*.5);g.addColorStop(0,"rgba(255,255,255,.9)");g.addColorStop(1,"rgba(255,255,255,0)");
    ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,R*.5,0,TAU);ctx.fill();
    ctx.fillStyle=col||"#fff";ctx.beginPath();
    for(let i=0;i<8;i++){const rr=i%2?R*.16:R,an=i*Math.PI/4-Math.PI/2;ctx[i?"lineTo":"moveTo"](Math.cos(an)*rr,Math.sin(an)*rr);}
    ctx.closePath();ctx.fill();ctx.restore();};
  switch(e){
    case"fire":{
      const flick=.5+.5*Math.sin(p*TAU*3);
      stroke("#5a1000",Math.min(Math.max(2,3.4*u),fs*.045));
      glow(vgrad([[0,"#fff4b8"],[.35,"#ffc233"],[.7,"#ff6a00"],[1,"#c1180f"]]),"rgba(255,110,0,"+(.55+.3*flick)+")",(18+10*flick)*u);
      fxGlyphPaint(ctx,text,k,0,0,x=>{const g=x.createLinearGradient(0,-half,0,half*.1);g.addColorStop(0,"rgba(255,255,225,.8)");g.addColorStop(1,"rgba(255,255,225,0)");x.fillStyle=g;x.fillRect(-w,-w,2*w,2*w);});
      stroke("rgba(255,214,120,.55)",Math.min(Math.max(1,1.1*u),fs*.014));
      ctx.save();ctx.globalCompositeOperation="lighter";ctx.scale(k,k);
      // flame tongues rooted on the top edge of each letter (teardrop shapes that flicker and sway)
      const nT=Math.max(8,charX.length*3);
      for(let i=0;i<nT;i++){
        const j=i%charX.length,seed=rnd(i*5+1),cx0=charX[j]+(rnd(i*5+2)-.5)*fs*.5,base=charTop[j]+fs*.1;
        const fl=.62+.38*Math.sin((p*(1+(i%3))+seed)*TAU),hh=fs*(.28+.36*rnd(i*5+3))*fl,bw=fs*(.07+.06*rnd(i*5+4));
        const sway=Math.sin((p*2+seed)*TAU)*fs*.05;
        const g=ctx.createLinearGradient(0,base,0,base-hh);
        g.addColorStop(0,"rgba(255,170,30,0)");g.addColorStop(.14,"rgba(255,170,30,.85)");g.addColorStop(.55,"rgba(255,95,10,.62)");g.addColorStop(1,"rgba(210,30,0,0)");
        ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(cx0-bw,base);
        ctx.quadraticCurveTo(cx0-bw*.9,base-hh*.55,cx0+sway,base-hh);
        ctx.quadraticCurveTo(cx0+bw*.9,base-hh*.55,cx0+bw,base);ctx.closePath();ctx.fill();
        // hot core
        const gc=ctx.createLinearGradient(0,base,0,base-hh*.65);gc.addColorStop(0,"rgba(255,235,150,0)");gc.addColorStop(.25,"rgba(255,235,150,.55)");gc.addColorStop(1,"rgba(255,235,150,0)");
        ctx.fillStyle=gc;ctx.beginPath();ctx.moveTo(cx0-bw*.45,base);
        ctx.quadraticCurveTo(cx0-bw*.4,base-hh*.4,cx0+sway*.9,base-hh*.62);
        ctx.quadraticCurveTo(cx0+bw*.4,base-hh*.4,cx0+bw*.45,base);ctx.closePath();ctx.fill();}
      // small flame wisps lifting off
      for(let i=0;i<10;i++){
        const seed=rnd(i*9+201),ph=(p*(1+(i%2))+seed)%1,j=pick(i*9+202);
        const x=charX[j]+Math.sin((ph*2+seed)*TAU)*fs*.06,y=charTop[j]-fs*.1-ph*fs*.55,r=fs*(.05+.06*rnd(i*9+203))*(1-ph*.7),a=Math.pow(1-ph,1.4)*.8;
        if(r<=.4)continue;
        ctx.save();ctx.translate(x,y);ctx.scale(1,1.6);const g=ctx.createRadialGradient(0,0,0,0,0,r);
        g.addColorStop(0,"rgba(255,225,120,"+a+")");g.addColorStop(.5,"rgba(255,110,20,"+a*.7+")");g.addColorStop(1,"rgba(200,30,0,0)");
        ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,r,0,TAU);ctx.fill();ctx.restore();}
      for(let i=0;i<26;i++){ // embers
        const seed=rnd(i*7+11),ph=(p*(1+(i%2))+seed)%1,j=pick(i*7+12);
        const x=charX[j]+Math.sin((ph*3+seed*5)*TAU)*fs*.12+(rnd(i*7+13)-.5)*fs*.3;
        const y=charTop[j]+fs*.1-ph*fs*.95,sz=(1+rnd(i*7+14)*2.2)*pu*(1-ph*.6),a=(ph<.1?ph/.1:1)*(1-ph);
        ctx.fillStyle="rgba(255,205,100,"+a+")";ctx.shadowColor="rgba(255,140,0,"+a+")";ctx.shadowBlur=3*pu;
        ctx.beginPath();ctx.arc(x,y,Math.max(.6,sz),0,TAU);ctx.fill();}
      ctx.restore();break;}
    case"ice":{
      const u2=fs/50;
      fill("#14507f",0,4*u2);
      glow(vgrad([[0,"#f4ffff"],[.45,"#9fe6ff"],[1,"#2e8fd8"]]),"rgba(120,215,255,.5)",14*u2);
      fxGlyphPaint(ctx,text,k,0,0,x=>{
        for(let i=0;i<9;i++){const cx0=(rnd(i*6+1)-.5)*mw,cy0=(rnd(i*6+2)-.5)*fs*.7,a1=rnd(i*6+3)*TAU,l1=fs*(.14+.2*rnd(i*6+4));
          x.fillStyle="rgba(30,120,210,"+(.14+.16*rnd(i*6+5))+")";x.beginPath();x.moveTo(cx0,cy0);
          x.lineTo(cx0+Math.cos(a1)*l1,cy0+Math.sin(a1)*l1);x.lineTo(cx0+Math.cos(a1+1.9)*l1*.8,cy0+Math.sin(a1+1.9)*l1*.8);x.closePath();x.fill();}
        x.strokeStyle="rgba(255,255,255,.6)";x.lineWidth=Math.max(1,.9*u2);x.lineCap="round";x.lineJoin="round";
        for(let i=0;i<12;i++){const cx0=(rnd(i*4+31)-.5)*mw,cy0=(rnd(i*4+32)-.5)*fs*.7,a1=rnd(i*4+33)*TAU,l1=fs*(.12+.2*rnd(i*4+34));
          x.beginPath();x.moveTo(cx0,cy0);x.lineTo(cx0+Math.cos(a1)*l1*.5,cy0+Math.sin(a1)*l1*.5);x.lineTo(cx0+Math.cos(a1+.7)*l1,cy0+Math.sin(a1+.7)*l1);x.stroke();}});
      stroke("#e4fbff",Math.min(Math.max(1.5,1.6*u2),fs*.03));
      glint(p,1.1,.9);
      ctx.save();ctx.scale(k,k); // icicles
      charX.forEach((cx0,j)=>{for(let q=0;q<2;q++){
        const ix=cx0+(q?.14:-.12)*fs+(rnd(j*3+q+51)-.5)*fs*.06,len=fs*(.10+.22*rnd(j*3+q+61)),wd=fs*.05,iy=fs*.36;
        const g=ctx.createLinearGradient(0,iy,0,iy+len);g.addColorStop(0,"rgba(230,250,255,.95)");g.addColorStop(1,"rgba(80,170,230,.85)");
        ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(ix-wd,iy);ctx.lineTo(ix+wd,iy);ctx.lineTo(ix,iy+len);ctx.closePath();ctx.fill();}});
      ctx.restore();
      const W=ctx.canvas.width,H=ctx.canvas.height;
      ctx.save();ctx.fillStyle="#fff";
      for(let i=0;i<30;i++){
        const sx=rnd(i*3+1),sy=rnd(i*3+2),sz=rnd(i*3+3),sp=1+(i%2),yy=((sy+p*sp)%1)*H-H/2,xx=sx*W-W/2+Math.sin((p*sp+sy)*TAU)*W*.02;
        ctx.globalAlpha=.5+.45*sz;ctx.beginPath();ctx.arc(xx,yy,(1+sz*2.4)*(W/512),0,TAU);ctx.fill();}
      ctx.globalAlpha=.85;ctx.font=Math.round(Math.min(fs,H*.2)*.28)+"px sans-serif";ctx.textAlign="center";ctx.textBaseline="middle";
      for(let i=0;i<4;i++){const sx=rnd(i*9+71),sy=rnd(i*9+72),yy=((sy+p)%1)*H-H/2,xx=sx*W-W/2+Math.sin((p+sy)*TAU)*W*.03;
        ctx.save();ctx.translate(xx,yy);ctx.rotate(p*TAU*(i%2?1:-1)+i);ctx.fillText("\u2744",0,0);ctx.restore();}
      ctx.restore();
      for(let i=0;i<5;i++){const j=pick(i*5+81),x=charX[j]+(rnd(i*5+82)-.5)*fs*.25,y=-fs*.28+rnd(i*5+83)*fs*.5,ph=(p*2+rnd(i*5+84))%1;
        star(x,y,fs*(.09+.07*rnd(i*5+85)),Math.pow(Math.max(0,Math.sin(ph*TAU)),3),"#dff6ff");}
      break;}
    case"metal":{
      const u3=fs/50;
      fill("#0d1118",0,5*u3);
      stroke("#0b0e14",Math.min(Math.max(3,4.2*u3),fs*.05));
      fill(vgrad([[0,"#ffffff"],[.2,"#e6edf5"],[.38,"#8695a9"],[.47,"#1f2937"],[.5,"#05070b"],[.53,"#3b475a"],[.66,"#aab8cb"],[.82,"#f2f6fb"],[1,"#7f8da1"]]));
      fxGlyphPaint(ctx,text,k,0,0,x=>{
        const off=((p*2)%1)*mw*1.6-mw*.8,g=x.createLinearGradient(off-fs*.9,0,off+fs*.9,0);
        g.addColorStop(0,"rgba(255,255,255,0)");g.addColorStop(.5,"rgba(255,255,255,.2)");g.addColorStop(1,"rgba(255,255,255,0)");
        x.fillStyle=g;x.fillRect(-w,-w,2*w,2*w);});
      stroke("rgba(255,255,255,.8)",Math.min(Math.max(1,.9*u3),fs*.016));
      glint(p,.5,.6);
      for(let i=0;i<5;i++){const j=pick(i*3+101),x=charX[j]+(rnd(i*3+102)-.5)*fs*.25,y=-fs*.3+rnd(i*3+103)*fs*.5,ph=(p*(1+(i%2))+i*.27)%1;
        star(x,y,fs*(.11+.09*rnd(i*3+104)),Math.pow(Math.max(0,Math.sin(ph*TAU)),3),"#fff");}
      break;}
  }
  ctx.restore();
}
// ===== Handwriting: a hand with a pen writes the text letter by letter =====
const HW_URL="data:image/webp;base64,UklGRvw1AABXRUJQVlA4WAoAAAAQAAAAMwEAcQEAQUxQSKIaAAAB/yckSPD/eGtEpO4TDiNZrRs/Ygl/Tv0XbCxkJgVE9H8CtsUoveZHEe5bEnFn3/c1P0m89t6777bkvqfw5wruOXf34zgWEDFphlmqEVk+M4rwXAEpi1Nmc1CDNZS5U5zneZaw2Zn3N8ESMIMJninex7gjPmJgkgDLPjhnMRGaqWfMt3cwKXimzFubknR6mDIYY2zb7y1eYIR3BnKz/4tq+n3DC7j7JxYKXJ94xEPydc13CUYkv1aFPAP59UXSq8iryKuoV5G8isp4azXkrbUS8iryKmqtSGUGg7aNJCXhz/qenRsdgIiYADY2rgcw5BKVDS7R6qhztA3aSm2Y0zHovTJ0qq3UJj3TZtZ2bDudJICSZ9WOVQEVb9EmxWcK1SZ9DXhffsgbtVPedOU+T7oEkF+jgr3XdrLFPVu7xb71NV8+JGgf2lWr1DkUfDuWmjyrU+e6JF2SLkmXhO4ogxUZsIGincCv/LInybZlS5IkCTfp/EdswLQa975HJBUxA1gnIibAs7Zty9vK2naeNzwstiyzw1UZUMyTmRmbtQKTV2K25wLM9mzNhZitYsYZGuDYiVksPc9z31fDTuJEiqxmREwAZdm21UbSOapqhp/o/x90j3vIzMxMCQbJoKd3z0DOrPLr0PWZdURMgP//uFf9EZn59v4u/XZtXveVL/Y9Hd/Z783GenH2DV2ee6cv9PCy35B9jNx7eOyNXuS5G3qRl93uuig+Phbd9CqPHeimW64d6Ct57DbXhaDUBN2u3XTLNWfQqyBnhy655toN/QZQ6Vayp9xzBh1BEISeghD0ImeuXeiHR6UUfNKgiy5BEEIPIYTeRAi9yxl0oR+dMlrYZ5BrEPQQQkToEhFdcokIvQo5O/RjI5VWgHwG7RKEEKFLRPQiIhGJiIguIYLQQT80BAG9OOc6vQsR0YtIoqckeopEbyJE0KGUKa0CeO/9LQghOiKS6JKkhyRJpEsS6RYRIfRzs5aleI/LG0JEJJIkfS1JL3qTJNJTRIRA6SJ1UI8CDcoL3CIS6fKytRZa08JCa1rO5mxmBs055/zMqU2gpBIY4tKgLyVJ69K0PDdNnrMs19aYudEymJfKldY2tGWsFAAIhIheJcVyb5osmkwWjSbrQGPMOjDP3VKtjAkUpbQEBJeGiKRbUmpZF00sj7E8ZmLRZIy5Nl8MoDzRmDhW46nnS4SIJCnpiCyPGTmbM2/D8jzM2bzt+Fnr0FqrJHclLsorJEnpqRHTQZ7bce9y5syc89yLewCUJNPcCfR0WIjgcgF6l1R6aJBvrDf08BxzXcdXc2YpufUVHYyHU7wI6AsppUqnjvfdduv23MPLhfYmgZDkMBAdVKsarxiR9xn5apeMPGa6bDvsS6/H5AyTNBWNoBZovlSIXjQZ+WJYBzJdmkwXNi/70mCu+SkzIgMgxStHr66xo4eMLJom66DJuZm3Qa8YRkI5yqM0rkQIwZcJImldmrNjOhpZrk3L2ZrWYrBLhKA3zGMCASaHUc4gyGpRJOBLELq8zCDPTRaWs7WOM/eZeRWhV5iSn3Fyv53FQBhGeNUO6WjOjumBprWgtbDQmtblsVsi9AUh/YCM3vyz9WYrC6Po5YLoSTsQ1qW1PDYty71leZlIEgmhnig/otVP/9l/pCaKwjAMX4q+pIfJvdFaC5omi0aW9+kp6VJeFgEwN+x87U4lMwpX+CKa57zPWtBo8piRxyyGMXPOy25zJTKrgkbz3U/saIWrzJHU9GI9tJa1XBt5nXuDmJsx8zKv52erdPL+lzbaMa4GOVJ2y2NrLcvZkMduLztMh2HMPUJP88ikxM2t975YBXHVkVLT7X3Lcs/3drvneRi7EEEY7ERW25//7I1agNfYoeRt01qWheZtD10eu3xx3kd+xoze/+xvhlZdVe8eMy3LvUFv2hHTU0Zfwi5JRE8DpmXz9/79kw2F1/rUw2QtLzNnt4ZMnjOxLr16GQld5mROzK/+1/+lVr+OSMpDLC8bdLk3sjw2TZZrrl12REjkh6t11Fn70v1NnDlSekA7mkzHtSGT5do05m3Iz51R+2u/cqdjG8mtaVoWy8tGli+2BnuI0N+CCdEmW7/zha+1hGeKpLotC5bXMVnWU2utmbkmIrpVfV9Gg3j3y1+4m2ni3NFtwXJt6GnyurWW5yRJdOjIWYj0ivlQJszu/9qvJCDegNza0VprYs68bFprLaxLkCSJbnkOOQNwlk/b3qhFd2+nRl5fklKItZa3DZnWsnw1EkmKJOSsoCDPzIfb3q0lW2FAvP5IT2g0DR0jE9ZioaFpIqWH3EIFFZJnAgAzEbY7dHm/hjcwJJ2YFmuC5VyurbWmaVmW9KVEFDpRJDTLZ3R7e9w9HZIN6Pjq8rIdmdagtSzLci4vGzObsWEQxszPNDC1ZjIde48G49KemqbFXGOy1rF8vdE0TcuMGeY7mZF0s5qPTwsRNkCX9XRfrNvZNNf20GQymSzLMjMY9mJP2SRp0GyFw7EXIRpNy25Na5ncR9O0lrUslonFYlmWuY9hT9iPRCdxe1NN+gcl3sxuy7o9L9+93Jfr8o27/JhNmGxuyrg/xZv1+z6kWaVZGfenI7yxv38fpGsrK/X9o1EhXJKITqvPPvO0BKtye/dZ9VcBukRR66S+2pVpCthUhel6q+z2fRAuJW1Y2agPuseARJMklXo77g+7BZya1da3w6eno1IETUKsrppSAIhg1HdfKrczwqSkztp3XoiAV2tf/ErjGnIKycbv/FY4gT4hUdneWW1AMCoF9XdvRyCYuv5bFON04+5mABBOba3v7LZFkPQqsf8UUlVXzRQLefNfrcOstTrd92rhirlzeVAN2u28ECzewQyAy0KEt24cnkAEwmwtlv9kSd6783wqUCCSPch/L+nDSh0K8ISIShaT/2AR1G9ljyZCUpTApFY3WtHzAgAIBQTpD9Voh3p66A8CUvLHSsfkeeFDBgRhTzZ3/AEuzgAh3KGg2ptuLBSlANHRHEG9Kh4CcJtTgj3Tz3VODyAgrgvpDcJEO/9Y6Z2DeGlBzgCqd//4P/XZ5CXWAryhVLqSiMbAI9MYrDYriRwWPDJ9QYFqtOtROayPZktSokojDic9LKrarYYpG6BPbq2r4mwgTEqsfrrKR1BLKpV8jEU1pv3qaluzIfVPrJ4f9cbCVyKYgmlztQ8pGVT12/X+VCDCV8mhVNY3fQ3kkQCxdis6ON9OAJHS8agQhmEJSEkQQLh9z+6PqpBUyQdTMAwOATIHJM3WtvT7XUFaZTKEhdIx1qocQLnKFz/1/PHZdIHBuE9DpbTfVeRQTL1Sa2KxlWIKUPl6HIMpoFRutz7sQyjMC0ihc34CkUPFynZtbwqCyIxiCYdaqzJAqdQy+KMCiy21lcJBym5fMyBsdMLh7liTAxNIUQLlcFy+/YgkrjTkGOllnEkvtzZAKfLWE1OrVRuTbn5QbbqzYRyFViu+7ShRq+0LSH4YxNbDe2tig7ceo92d0yEW46yTnJ1FqbFvvSCIamulB1MUNcPROKwokbddbaN2MsDCrIwx2sLh7U5sbVaOxosTGIYiHm/9UK8Qi5RiDSx/6jZCLlCLYnBYW7ZQa/X/QixZrVWPHJatYeb3sHSNUzmgLFmoDZ+CyxYYUHCriK928W7C2rkF0xxjuEWmfe7sgvFYDrArXRm0i4CUXYDJyaRWN8JliuD0589uv7dkAUaPu2ubocJCLy7OdJhrRJFd6Obi24GAAJSicEUYq0VPhFzghf7FhAC1ytrx6fnEYcGXahVPKCrN/sUggJiwdau+3536hUNtUahTLUWotNX+nQkC2mTtGqHgimm3wAJZUjmOIaV81ovFopQgaRr3g6AO6EAQBDX9GwkEMNH6ezcNiunxT9c7ZYIAyqmOAAghSvCy0TRNE0KmeVmIJ2mMBSgQZZfSP4yAACAEvGDCKASCIGgmBqUvIwSIWSjK0hUOoCW0gnOKmjVj1hgGoDjxIgDxQhHoLfvHCS4VUgRAlDRv7Vqdj48elgBAzIks9p91B5MgclNnbBznoxL8+Nj24WPbPnxs24ePjVQqtNYoQl4EiMvmHweAgACiqMAoqe2uB14mwwLyEgkUEQikf9Ib5qF1U9DEUTly5Oxj58fmY/uYfeyE1orEK4r79bEPjcwYTaDLHEGtsx4FGPfPJp64SCyOMjjuT4uyjKtpZBUBEeSFCTGT9ZnPMOPis3A0UmH93RtZnPePBk6wcLL/+DSfTouskVpVQgGunIwCzsjnr8+aUrOzMapWssQA3uXOCxZS3z8baqEmLvcA4EuPWa1COwIyG0h9e6NazUJOTx93xx4AF5CnT9hK0yhQnoK56UBQzYLS2saVLAksYiTWFUenSF0zP5PN2rP11o0bxd7TQ6cAgElxowkkiG7/tjUN76HW2NqZTItSsLiKbjL0IP+tfDRGQbyzdtbFwjv8+HSlgnk9NQZKervTz4WLDWX6YL9m5tXyN94l0DbPBYutsD7uJsT8ntphgLA1+dmHje14kRHw23cHm9rPrfn77vywisw/fN7qhMIFZr/55Rnm+tSKAIDUVnsfPBuW9QMyK08fRdE8m/y1SkAPkLBGEaKi2ujh4TRvjqkpn+1lao4t668hLmUYb97NvFDy7tFHh4q+S4wbTq0Nwnk2n/5iUqCdiqp3PpmKAKdn+3snxiw05XCYNZjNs4/Pvo0AlEnbbQtQvIzGUJyMu8cSKg+piYFmkUswvwZ9ywgupFufvR/A63LafzQF5Pzs5LByF7knEmuy9OQAnFuDfHEXdKNqJKzshrEWCJ0bHHbLkdC5Skdp749VadFBqA3WsohzK1/uIf3tX6s6Y2r/X0ABgP/44VFvWqt11qsWie2t1iUrAqXu3Ha/ereBOb2+IdMX6OKbNy3KcpTD0+Uly+PnvUFZr6xvZVFo1eDYBRrCRQSA2f6131S+mAjA+fMhfekv6x4AfPloDA0AAjn65YFz7fVaqJJkfacVBuPhwdPeFAsqCTDs6Gp7PZo4zN1Z+fLXG0JAwt65CACCIns/2h+hU4lp42zzRj00k9HZuHACtZBcpGT1tTv33EF//hjfsKU1LhchZPzsYOxsKwOqmyudysgNeoiwCFsTJZWpR270XJklXxcILyEJcPLjn3aLrdVAq5XNjc3q+HQvFwBceAgRkXgj3MOc/V/lOwiAAoifdEdqNJ5AABXX0jjO8EbqBN92uIC45Y93m8E82fb5LQYEQAB48OOjiXm/E2nlo07LjQdHIgR4mfOK6kpOx3gE89YT8VL/py9X9VzJt4whBCFAefDwvLRUhIJdb7lpfwDiooiIA7w1r6JaRkkCeHh+hlCBbzvEG//79d1KoOaIvuV/Oh5hInnuuHk/s4AAgElT56YTQC5Me+fdvk3qK4kBCMgl4of98+PBYFyK+MDaJFy7XZHlurb/OVYqgXLlnGDC4/xvA1Sbql84NmNFAIRAZzHKwgO84E9Oz3q62ag1cSkvofTOTs9Ou8PSAzqySbJ9L8PCb8zKblwWg8m8GOhxPAcQNNRA48UCQidpkYsUJ6eDfiEShIGhK8RrX980o+5ZrwDgjY1iG1gAEJTTPExreuFAk3jQeTsXRnisJKBClEZBIBcumlplCiB/9NHp6UhMs7nSdKf93pBh5151/+jZx7kS6HqzudJMAyMQijo7UXEULp+IM41YIyjmwMjjFVytH44mE9F5nudOcKkr+uPc+zA2eVkU8HhJEgD8ZDIZqA60fAxSK2jFeo5drUfvO98vCR/f2m1nhnJBKMPCu6c/7210OiFxuQAQAAJQ9r6nPwUu38Uwe+/+qvOz5iO1AwwfPJ4KJbBaa4AQgF7yiZezj8aBVcRVCg6e5Dv9GBkwSeXevVWaKDCGM7T51LJ3TnA5cbkA8ALvAOBqgAnOH7/y1TEDIOqb995//707m60IMjMf81lLTCMv9zHzl8f6sHE7ckoAaKFeqG22sWryUX/U6zoIOAvsqNa+df6GcRhlAeMABLhs1NpGWgWage2fjcTPAAlImPn2N4CK6THWa0QGPbWNqpVa9ezjrs9FZkDCMmrK83PbTmAzoEQrE9ogVKX3VJ4e6k3qOkZoGQBi4saTtJWBywVsbFQplr50gFMrdR3rckg5Lbp+o1OUBcLXmomC1t6JUVCI4PkWCFUspojkrCb/TlkACK1E6SBN0zhWYgSgM83HB2oIS+rGyOyfiQAgUEGUVLMsQagCQW2270r+p1qxpPROKbVfQBaIobSiorLGaBAAxBWF875TKTKQNNYYhZYFQM8/c4AsDlchhGkWRlYpikg5mpaF+0w+9ZkClVZhqFABLQkAn/sP93oFFkwKiMBoTZAUQABIJUkhUmlrIRIW19sn3///AReMixRACAghOrJGqQ/lnvqEAKRggSnm5OOjEgssBVTWKMVm0SLxl+LtnNQ3VoJFhYIXUkC0rDnD25uotnbaZlFZWG2w2lxp2CWLSUMFZBYdBVHhVm0Zo11UpvZ+iarhpvdLGg070CzhSrgZ4VPlL8Rr0SGMMgAUnRp4lfBYxhqtJmKXJMWosEvYlF7pFqlWfdeZRVSSqKULGLdw6t2CxqrqiluYVMXBqxSxyi9bhMZh6aqSsJgsXZCEMliyKJuutE/2lyw2jm/fej5csphqVovhlyqUyq3mo4EocIkCVLbrT3MhlqcUoyqhGZRYpgrCwASqkKUKVGXVnGPZKp1bfCBcrlDX13EsWKYSoY0iN/aKmCRSGh5OpehWe3gCegW6s9k7wXKViOuNwWDGBOD1SiOoVUYl+J+6fgdGhwEEM1tFf5B7E4a7kC6mKLXjHLPbdvzdnz4fVrdv/QLiYg6zcNQDZwZFfr53lBc2rVWqTgBehyjJTnN/gtmV/V8MNldSk3dPDvfOClor4DWodjt9WsyO8On3Jp00UKPjg///6SiMajGI6y4hcSUe+ZmRyXhciCXgimLY0+XElSoSXnMAmlAJhDOCQU+HmgQFgBrtnZ6Mm6sU8FojJjCuBIgZzU+OgjUAEACQ0flk6Cpp7qHAawyixI1LIWbVP3mYNC5cShLjUe/5NNChxjWWQYSRx6xKmT89hVbwLxCUg/OTYxdro6FQ9jtiUwllZoaPDzc68GuI7ePTPps7tzY6N+7vKAEU5RqCIJWQMyIOPtjfyfDSQ/9HGzc3Pv23v0KSAHl50IQIZDYEKQ/PGyH99vnKLwBp8+5vfGGIUiniOhqE2nJWKKfDxBKv5yRNkK7enERxHOB6KkLMpLg9P88sCPTmLdmiFS/K8PKQIkcxG8AX3+i/YyC4aqp4fPR0f1irX0NQjGUyAwqW+uqTPCZe6/nHJ2fSqLr1vkqXxeicA3nzgPL5h2+/o4nXKx756PDxL15+f0tIFwRlVBmk5oTFL39ce5E6E6B1ZCsrW7/yFzdE8xoBKdeOExoXTg5OgtA8QKO11fd/5V6tudLi9UHJWpkmqSlg+PDjzZZGkwSCsFLfuf/O+5/W1wfI6uqqD7YkbtI7H7UjsIkXNt955/PvlcbKtaH62/crQQ2xdzzWQUVBDTFu1NurxU5VeE1A/NOXfxawGZl2h928EuBNp1Im3oqHIuBFoL987YeCdt3+90Z5ssU37iK7e896uqIuguLrd37Y1WhBAO9GH39rLFkIygz0Hj05z7MVXaH8KVwzRRy+BiGEEFAw/vBAx/0cM5vt3Hz37o7RogBZ8KD9CbdrcnUUAiAADH/8oLIpAWdGx0ml8bVWI9CLH33Ry3ar/qpCAhCZTofdrgpTS8zORfuVZHo6huZiN4rPo6qJEl4VACE5PP7wYf5OMyRmXK09f/ToLF1Tix1RxSTSurFSiFwFEKhy1B/53qkCiFmn7D87HGQtJWTmIITp5/XqiOTVEOj/5Ce6vrlKws/cRTc9PRjHQWYOwPBw0t5ArOVKRIT9735os8goj7lYTgYf/D+2HoiK1MHT+AcPHw/E+9uO8Gv/w9NC34whADEvnct18f33f+/JSBwlTBt3bv3K763iCh989/k4bGmgfw2AlcreSV5fA2Rxu3R76wu/seOUshRFpRjzOkmgFebyIHfeT0svF2RBI7O01amICrNAGWM1MR7Lcejvr6eBEpk/VNOTp4+7MMpg8WelEmhrA0uM427ot5jb5fD0aK+0auxKBVnYeIFK69AopRWlOo7l6OcWQCLvPvvWj3sxseCJgAogQEohzHP6vH+w/80flC0lCxuIFwrenuLy072jgyOlJGsvJgB5ASHzDZTJ4S+/eVSPYNfk1353Nyyg5KJLlOls7t50JsMyBQA3P8Uw9gpLFVTWR0XJWPulijLd0od1K/Cq86WNtVVekXHfBDYOADnFFUqEMgSsqpPG1t2bUUq56BJArd64nUQg/DIFWXXDi4qVLFUUGqUPa8RSBYh8DjhrvFU4HuQTU4/EKvC5lCBEViHdaNSdZLTKxbS++5lMCBERm9DGja0uq2qpAsBWu1nbeixXVFiW3UkU+KUKmJ9/jLWqLFfgi4lNdWm9AlJNRjoYZRXADydWXW2PFTKKNkmz4QSBdt7ZBKCKgiitBd57+QRQWWyVaCu0ivZlrtstgVXFA2k7cwcJgEwCKFr6YFdmRhUpVOuvq9uhOAWgTT/7/Ie/9qBTmKo2WpstQF5oEYiStF7LKkIsU6g0k40NZdQy5aJeaTvx5HKFQVAIrFmuABChNYA3S+EDQwWv+qkPNCiyChDUsjhOi1mgdBy3J7cAQbDS76tblK5vhuIWINtsDROs1oZB3x9K2AXH63+GgAi9kjMkz218waseVoOPrz8TFNGAoU7oGCL5g0lPLVG458gfTnHCCQREMc/RUYfM4B1QAsLdIyGIOFLcbqzBU8MkZ/lTKeV+LCcGc49ccwQkCLtSQieeQZaABAnSYzOlVEtA4kyz0AnaAooqICQAkDOPnMkR84gynUDkLSG4UnVGQBAE4ClrTmUKiUIeCXf2uRl5vQe5gmXRw2A3Y/Zrk7c75I42L4cxQNZAn8oOww539mkMhv0ZOT8/MXb8Ke1XMOcMBMgdctaMw6RtrvMHtXkeMsl9BgMgj2TO+TO7Pyqx45RNHnc4VQBhW9qFsCwt87/sAVZQOCA0GwAAULQAnQEqNAFyAT5hMJRGpCMiIyZUGkiADAllbvGAxPcHZgByA6ZRJ3n7nXv/HiOzlFABD0fxHElNMo3kbAuf7t+MH6F+EXuRe6cdN9S3dvwC/x7+ceaHQj5yPwtJF/3XL2RQf8D+yflz9LH+H/3P9F+VXvI/Pf9p/4/8x8Av8n/nv+2/vnthevz91fYM/UQqvIkOEAA6+e6hsJ2Mwm91vep2T+bKJx2Wo5sL5S1jDoFT6+jaNL3HA+r++TNd/42tBxXya4Ywo3nPoAO82JSYNCmWffBETY4jsVZQUuEj2Bc7TS+mEHM13/cMgf9VfCFVI+6vHIogOph/0MdfGQf2hjL0D0zrXw1Eu3lllFERDoOZtP3DIFV25o5Z1jzqrHHaUlv27TyEW+0zH/2D/idfO8HiCPU57yi/XGNMjBm03Nb6jkcnl3/jsQo3FB8C4jksIxOmL/O1F4JU7OoEnvEnSb97w/W7WqTitALXzF5sMrbSE6/MQUEp5mBftKPPyd28xHjqwZGIW5YNjbdIVZoJL560Nc8D8cHP7KzaT7+d9X5UbOi2F/iYQFE16BfNss/t5gue6mW91ojpbwf4Cqq21bo0/ExaIpeEQKIE/0gsv2nVSznFx5aHe12OXtntL0jf/Xr7TWdTJT9rLktecoDcjGs+0ofD3e7f7OcE3gtuWb49VDGb1FId+nfyXH/25o4xW991q+yVkNKI7BZ22VDTFgThGa5NA1jud5nhOm4I51JCL+6nL9wu1AGdO6L2vI6jeZBG74qgEDsDUnDVFr/+5HXeBm3zs1+yv6jmMQSD44Fon9+okqpUXvkLOWWeniQNKKdgiu7V58zVDyhntaA9Y0T0k6yojJ9jivWAd4AqDu1GDSFV5aqeJRtqyGSAWXxTWTgxmqEuZVvPIXyY2DW/E7QZyUfXQrbhcXX6j2uuRgfQ+GnuyMsf/3l7xSsy8jj5DraBYTl4IVUaREanS2sFbhxENoeHytvcvcy46NPaD3HGocByXWasRK76aZpMlTYrXvj0yEq6Tksr3Z+1Ip2G5Hn8LVguE0UeDm8aAIxbZK5zvd0pcXmZJjkz+ovuWxaoXourQExJ3nSebWPf3JUDP2SixAAcYxZT7OlS/IUgAFAgzcFDqmJmU52QJj5S2+j7coK4iGsKBALFJREGC5FRU2tzCvn7L1jL+ELBJ63tS+aWH/HE4TAPo6PEJQzqmcKo9qHHAhkgLpOeMj28mOrj8drKLYsujlZ1GWrI1c6+HwvIBTnGMTmcMKsOLYPHqMbTSzIAgu8KWUOJgJOHTBrVT4GoPqiZwsbc5CQ69xBBY/aVUK1zyl7pOtyWs9L29dGUsjJ0ORnS0n0Pm+IBOTDEV1tOLlVgOD6Wb/WaOVb4cYYMQnPXKP+ZYCiyA70YonSIlIwdY6prX56Jxf4yTL0wG74FhV0aCHeh0xbvUtoXggeOxMCVNiW2yuJGVZz6ZqUm7wZqwbL5GAvVP60/nU0LKEEayOGnRvKYH+3PTnZk7SAlYPEJYtBdKtpsamXsPNLutAlJFK2kJCC31G0NdMCoHCIe/RPpPA4+WmHyrqsMZ0C/dtfHKRVSu4eHj8ktBSMhC7yxbASOL6ghEwB7pd10B3cawGp3LiRTSbbTKE6cPhBFLfwKJxFHBHv568XvKoknqQeYDrbgaP00JlElViN8IO3cgOSEgzuG1i2XnkKe+KEvp3AMe1tf+aVMgVkXS/hxAP5YN+8MVe/8duez0wQdkh9cRILoJU4ZjpNy0Gc6BSJSS/8Sp30M9xD2hK79GEhwgCeYOWfnDA8OfRflPeT9TJRoBOFbknw7Njn909jNp/x257PTD6XPpg7Mrmj/4lnJI9M8+6IDhAE8zXf+O3EdcTj8OGgz3jMdLEXvdnma7/x257PQTOEZXPTUBrHma7/x257PTNblaYS/WuAA/vcRwAM388crCZzXJzejJOOnPFCvzOFsUlMbIkvYzu00esU2d20h37s2o2yDqAZ3RUipHFXujEpvAVr03joOgNPAeCzVv9NqZ/OISJNsU8Mvhqq91yFpema5add2n9Q1rqun8GCX/+9tEgCJtK/GCYox9cFvbAZFyPf0VEvV6JNgTarD57mBzMDl/PFiPzEi6vyljXPYELah8eHrMOZUP+D1ZEWCxaHiwWowrZco6SOuBP4oqncKW3arHtFmT/KDyYDC2iXOjZAcYWywJZAablOXxuh2fJawHRNkKIuh6ibUFUjBi4a71GX3yDt0ddkKoEz1ywkFDHp8n8O26nFuTzKM62sG7hPSnS1s3xSvb/Se3S+pxPKjsTnacI6Dau8tZhHeeC7FVM/KHt7oyVNaviZ72X9aJFRHlOtYALSQ6mjlQJRrmHUkJmoNBKdZ4pPXDxCG4z/YW5xpYB3tSVYRarYtmmA4EJY5rrW1z9p62c5ssxstVH5wFm391ShhsA9/n/k9+AelX1VueeTCgz5SdxxLi5GRsflWjX22Gz4eA9yLJb3QqtDCTQMZMpSI5IWPxwcXL64vE3vQVYe2bHgDyVzNPWOkUh8k4fgwKhxipPaY+CipFbiPfd1WRU8UFY1/r4zJZtkyQG7rVsPsJxfhxiWd0/IUl8MEyP7TF3vRSKfUlmawxQH0U/UQSBayiZ+zJ8O2ZZ+AMyryLH+6HSnQVb1QudQ9QTbuANDVX8ha3s4SvS/wLa1jnuBPH/FP/3Ll1Dc8ReG+F/BpTXHanaCWNKxjqIFj+K+qY6czpTDoo0OmM5we+mwX1jWIkg66suE3cqKhw99t/6h5j8o5yO4165U52BwXZDiyPDuCZ8H55hMGZgX8KKI3GJaa1CZ2nSl5OETMuEA+fydf89UnN8FXPSHwluwEemi3rGox8ccfh/eztlTOyZ4uwqh0wM7d3yIuLSocG57dlJpdG+PfCnF2VV2ic8JmdsjwpLV/1Sd9WYTZvgSzrHvJXMQn3KoWFqHYj1PHmbyNdSMrCfsuUM06gy1hXLapr70a7MLAl8oXA2iMWicwj8oLwSNPOMHQFj4tdxQvN7lmhCV5ESen18Y2sqzJ51ibgVYcTv4Q08nxcBsHNK1UnktzTmw+3kBSLRd042NYnoRvR/sVT2MCSUgS9lkgsr0DPZ1a2JFrmNKsAz81AICyUpE4TbsrKxEhH27lv9Zj+BFB5nM+nAv7dGi3tdkirywvqN1kvcMra1vJFlp4KX69Y1sOhg6ZvHx2PY2vvQe74c7V7JAvlvDJhTAIDrCPw1kViRlPp+XOq0XZREUcOhkB0QopljObrRdVs2DETGoWF4DkwD2M/MR674IvcdxBVpotkQ6Yf174lmeP5GIys+NWGqrjntX78OdMYEtpCHZ9Lkfe1olJ6x4ZFae1Up/oMoEkvKK5Qh4OxK99zOdpP9QuiXbVvoF07jJ0l2OWA17FSeWWV5xmHP/n83NJgjQ/M7cB5bVwNJJoPKQ1w7E+OnVIEMVh29bc7s/7ametLRWZje4DgrX6nDxMHVimtEbdso6QDy9Qhn4gkdf55MC9LtAwNnpgjzzXQ+lChsKqL4/WV525zzrt+gyzyJVlxmN46QI14qk9MCi8TB48bR9eqhw+Vq4HKDbbf3vEp9MCHmM3cU3sZHZ1iHeaE7j4Kdl5WyOd/jjV+sMAIbW30LNzvhsEJivJEJ+MHzanEMAGARf3okAx4Yru6CSGeD9t7/FmA7oGYd+rqonZpYKKk7HDR4NmH3YS6AH/IT7LbZhibSGSZ2uhAHjwPQUgMVBr8MAY1BJc04v22NV2VvTurwt7bdKZiGRDZ39PfUr7aRJADQnhm/zfMQ3075FV8wmOUNBlqi12jcyPQfk/Chn5+qxzYN4nAQeiTE7tO18kX3FZFohWXIFfzV4OsCDMLE0EPuYiKsAILGVFgVuMyAv8rkcImhw9WfxYOzn6CpuVxQNn1NiWuw4sEyLIl83xE4O44E/OSqBTKps/O2+TGqXVZkvihkqDC3vrGQ+6LboIf0d71bFx7nGjcdKrHWmubXC2Rd2Z+Kan/3YAJQCVYPmRIiFAnfe87F+i+0V0kt5MJa2zOoIkK5JyCxTr7eoDl5GQq9oEdOCiua9/HdhH7ubaJt1FqUMSwTZSr99TnWEpKwkpK9hYknx5sjBGmsRNJuxaWOlek+1BNd7fqLX9E88LtVY2XUiqsGkFipnvDOt+u7pURO7wL/M7LHVP+WtDKXoMK2CPvrtC807INtkFtCOlFalxsCNILcRXdEXB/fe7iQNNXWSG45HHiLxeZT5Z24GDO6yEJKi5Tf4DfPMyffh/xr8SSg1qDqU5C+6qRdbkXTZB28tWVaqBCaDf6G5yep6xNAD+KSFPz3wRpH9PTuW7gPcD99plv1IHURwpVHSxgF3RbdIOLBVthQLkY3eJLUMfUL+FR0SclR0EXdwcNz1yU8zBEj8Hfuredn8oDcrHLPBKy9SE7iKgNODmydBCCttOQr3TjqfZLwXgYnYCyVpS1SVrsSVj27sqC9I02eNkbTn8698+a5cKI5eQ7rms+o76BMQULUzicd3KkmTsjKkfZ/Gdo+SNZ7UOdy1r+D4gEc2HoFa5bX6wnyZwQPzC1MJoBLLxpRC5tBfDbnGH6g0UiGeY1HM61zSVxrt6HCkr3kdkJtLKxkmBrKBktp7EGTs1RCnxxgUOEXl6r9CJc/4hxblQ8lgAUg/gR/YcZvw4ilsehDr5M153cCh9HqrbUQ/7VpvBCrkE0paWs42/U1m9BFISzaMM+VC2gCx1ueqF97uAd971qN3tevvZGLQhvGQcgnEx1llzjqDo+HN43Yf555x7WwT4yNgxOCPzJKk1JFZmBaLrsa11voYzwnbBRhNWX7iMvaLcB2HqCZbPpd2xIV9KippdCnAQws3SHe9JEgbi7cGMosX8Ve7dYxmJmLA0FmlJnbAJXK+1VEBoML72CHEEkZxNuIGmdmzM11NwaBZMLDrMLrfBfBobRUbj4/7O0kyWxIQmDYASJd5gamQz81Dv172SeJPtf6oyHzSkjeNZUdZTR6QN59d2xdTK6Byf7tOTtiwOYXtdIHIhi/0blzaAELq/bXi8/4WgcWgUCRgb/a/KPF+4yYE1SSomty+z9tdC7P39oxLiu3t3bOU2bI0v0hDb5KZVXp1/dRjA8GmYSFF0M2bglfd1hK2Y8ycJfowRjHd0POHgXKNkYO0Vhfwr83Z6PNOKoXDzyDhVY737hppXnGimWbcMLpE4tWwHCtQQXXYMrMuLOi3OU8LarvAxlRJWLMwoIDc1STwN2GX7EZ3KzmDDf8b6aXN6Uww6/RCYElN03AEQUwV0sjLRTgwoXgsw645g+ZXFddo03OZ90g47NqOSo52yKD29mXhI6Hj7twxbOnVH9/baJaVNCHlGtzUS4jdQsk+fP2kvMSY7uaM0RjTRPf7OfiqT5FwhO4KyXtjFHGfAwvPTnAIXw7BrwnAP9RM94uMxwY9JTc0gvF8RaIXpz+yDo/tRU2FoDB3fozigSCnIcyNIxhEbj3Q1+fZf9ILdB+xGAzFfJyRIQAnjEtRi/NyG8Y8lKA6jGeHadPWJcQ/GqGBy1V0ik423bgnUUK5VvvjV5tYSmm92qiZyCrHs9HSy3gPcgZIgXp9IpapdDIzQHDk0etTBCXgxblUonRF7OTUHc9cCFj2hRWA8sXZeE5Wax+vKyJWnfMPBpMtbE1ZuUdzLzGPqgwip44a/C2eGTcN7zaBj78/zKdgRkVp/GoQ407lXcRfr8RXrnqOjYrz7M2sw4RpvXhqIV73H/rkYJw3cLemwZLK36EU+8RpsKQsPjuV6jqHWY4X7q23bf649aOUm2tJhg7bkKpC/pEV/CJoq3IaYcOAchDRVPb28ApaoWvAb9ZYGhRKMO1f8w6xahMeqwDckYcf5BYNjEkbOFmWrjVhtnsjiw7Q++4CjLBwredC7078SfDIexXJD6ywZNVJ3nS2GOHNp3fS2kkUHulLhw8qWG9Ac8u3+j+b/7fkLyMfNt8jHi1N9H5+XTO1Vmyib6fpi8EJjJFD5CSh6si0+vSjFEseEPaTpmWjRKHtQ5L7hoQRkq35cR+60evVt0bEX+k/I8Zn9hUz3aWLpmwr/bCrC0nPa4jqDxz8wiF4yo0xXytRtImctctBbFR161GQVwqsi3rfF2ZGOgEMDmtZbxP5ANpA808CbschdcoCao9kh74R38e5XXDeLl/kngE99JL1vsWIUPmXPwbqjzIQIDjotFgvj6w4uaOfq++ooUm6hxlhX77Oudnv8J5fUUJinb0K1838rUFrOSmsH5sMclRJ25L913Kzch4hnarFiYnjuMiCdzaqKr7k3MqK8MpUL4QEbYB1wlj5vCymZFj4OnknFA353mswb9dI8vH8amj4OcKCymm+T6g0tDA1/AllNN2te4BQ0pth+wgZWpaJrEZFzxUE7HJgkzH3oFUqwR1wjaySZzI9DIWnAXAOxKdFCrSEaLInMe6Pw0cbnyiQPtAp4ZLvRUUHP4awZwGIQt9/yAkb+ULomcNvU2OD+7EFfZtRBkBUu4qrGg6sAgOuFJHeCga7ZW8ZizXwhNqmeTN/kThopvscNI0U9mfBl5VOfDBvSmKlgrtTGxDYEWMzG9upTT/Rnvz5ywo55IEwLfeC8GAgl8nZVOAx/Nk+ejnPTvqun8aEy6TLGxZJpw0FH+5lDlhcz+J38YD7vvvf37+f56Jf+SbAGUplBfLClAoc2PtThyAkIKHDJiBz+GBjNpRr4davnH+M63meuQf14iwsTUu7rL74slPMPezLbyhRA3s4tDl8yPOFVQGocTnGnDiSzQvCSE3kfmHtMZviuK0PDEU2VurJfuKdnoRsUWGsvPaEHGUGSagNdfGxTNVav14LiKfFz5I13CWnyDAryw1nh69/F45SquS0H0QZ7IPkvlIgNtd7INUXEg5Rfj6BL8xdEotmhLNzFInvgKjI6SWm2PZmjRE0UJYkC/TuhHCMsqoZhD6Fkx6gEvxft9g/dqGBQN+f9UC3BeZyNhYVmypQ4iFcEHstpxLsD9KNOk0JtoO+Jmhq6bG2PkLM797saexKUZh/5jMZgJwyD9pqUf+myHx1dypf4waTLxdAlGs4Pp//lWcXY7TT05uzyPjwOBcARP98zabtb8eHiE4EKqxDbuUWp9pQADb98OS4mDsaJL0QaX0ufkXLLPyoEJxBQWv+hnFIP44v/cJEmd5mlDwsyfeCALnJyqPM2+4gZ/WVDNt5uCEik1Gjt88AH5mNRslZjuWh8cugjjPrGupFJLUjVEtIR5U7lrNngwuRpHBvyIXL9g2WufA+T/Q4S6nphnAhDkJVKmaCK+T1VHzN/zvzkYug9Ly987In3YxE2ICVQYiwTd9zCWKH2yHgGdULqqJrtzn4x8cD7IxcO31/X9SxUTlPSAvse2g6iR4WfF9j3nVveC9wXbiTjuM4viDTdaopL+LRgZsYDwF76NXFdQBDFksmfV+fBhgvl03khFcrMNmafn4twgUfU4bRMHvUHE7zwcNcVczP8xj0u/WJqORtsFuTe+H1HQcv27OolJyQon8MPgO+3L3qSK9wDU+1qdH7lz6VMO4GtqM+Ikn0ZiSb0+++MlIu0EM7C2A8gu63r54j0bQr55uoGz4XnkpufackWaS8Ld5Y97AlHRB7+ws959nRKGgwOb4xK6NFbFbUi4LNZXSW+Fg08lO0QK0NXdWIXDy7Gvbm/ZXsT54ejWOp5kFJZrVQqPLSIy4hZV2H25gsSh9bGwbEYavh4fB/xu/+JjeUta5o/1gR32VnXtDoW+4SuccDJJYBHmZJS+zo75/4tkig5FtCja056drqdPLxRfljsXboK8/DOfYjIZ6A6VuMeB78kAH4ptd5LUtdRXv0jXJaursAf94NiyXFXCEKmVJU9zaEZG+IW+AvQHSZRsElelahx7eEERDbzb+IYuetu5+s0TiG3lIHHeknFhYxjBIzCR97GxOTD+D7fMCdpHqiEw6Thpfl/wfqflU5bOjdmOor6P7gr7yEOQLtfqwJnpeN6SynWp7NOY/v9tv/y5NUfkuiDIotJylkIhkUWCxyaid+0nkMCxtc3GjMshz4i8au6otOoSPgGuPQQ80v/8TaVvp+GMwW2+dkRPxbMQqlTmIzEoOGrnNR5Qsj0dTrYsEltxQU7L/0ktf+iCLdH236PawQ9c7d10iVEBHeqdw1mdqf3FHMdy3St9zw5ZswzVAEh0YxmymuXFQ+6Tgo2uYEAv8nc1gSL1309UbLGUtoHtjDgEZSnKQ8t/tKDWIMIcE02fbfju9eLAvyuXktO7YtA2CKq8cH6srCDbSvL2udf7+L8bPMpAN8j9wdDDzXowQHlapqds0ME9mq2qiTSbYNCMfUofAMrLB2C2tXRD4G/7+4Qv8hWSmk310CL7PaE3RVwR9qb90XGx/9UUy37uGFGqt/Y0dCtowm6r1qi+vu6T8WGDldPtRPSYTdiOy3rBbgcbULzyZDr/ewmLL0sTIPHNRCkPZXb8UpeLPxpHV93Fn4rPsX5Nd+U4UKvaJqm0NoMAGNf464SPvaMcQ7i0MeSdsBWzvXaqpwlUvD6Hg2LYYUG9qwO/49xMkQI0yk/7bCcgWh5VQzpbPz7kAAo0IRk7p70pRvtDosZkImuaxF1693eXxCGsgydWPluL6uGDTws/07b0Ko2h/xnZ+3BIQ+fmM3tmcsiKkwzDdRBd93KHb0j2pgtvbA/o2Egpbe9HvyesUl9oLfIm/1Ow8M+8ee6DOi3wdksa91AVMTDgitjFaAAAADGdsnpqpTTNWfH8rS2fBa6RZIFDyX/Cgd2aNBYeexiCTpPOcrtpcWWriUj1bKdVe6WHH7V/8HwwKGNXX86UpoGk1SDQpLsnHasUOE53BpGSnSZmZ4et5K1NhgAN9dLv3mefuGpFj+DCyfflII69wjx00v5jPnU+/4HRFm45pcc0eJ7tG4JpPJbKyO3/uWN8MFNqqMWg5C/cs6oSjZ80ZxBDihZSxpUN9uAr8AAASmCAaRkOUefPvODcyx1XvluhGS9xJS6xotrPwxrzcunr2EJTyhOghI4KXWcDVbZHnm8dWjseEF5AABbUNDCMJThagQVYwpIgEjkKVO0/w8CngeZXnplL6BE3LVbzPCe6naaVfUuCCz61BXOT9RjxeYdRPUbv5UcfrQjePfhAAAAuDhmcPlESEYA/duMMCX9cbBNMcARCI7NZijQPrqWPPLVwQitgAADY0byAr0rm6FZf86x38RvXIESgm4wAATSVvhDifhls0+jStO4QQgHKNOSQkpQQAAAAA==";
const HW_ASPECT=308/370,HW_TIPY=164/370;
const HW_IMG=new Image();HW_IMG.src=HW_URL;
function hwPreviewCSS(dur,del,n){
  const P="#previewText.motion",h=5.2;
  return `@property --hw{syntax:"<percentage>";inherits:true;initial-value:0%}@property --ho{syntax:"<number>";inherits:true;initial-value:1}`+
  `${P}{display:inline-block;position:relative;animation-timing-function:linear !important}`+
  `${P} .hwt{display:inline-block;white-space:pre;-webkit-mask-image:linear-gradient(90deg,#000 calc(var(--hw) - 8%),transparent var(--hw));mask-image:linear-gradient(90deg,#000 calc(var(--hw) - 8%),transparent var(--hw))}`+
  `${P} .hwp{position:absolute;left:calc(var(--hw) - 4%);top:66%;height:${h}em;width:${(h*HW_ASPECT).toFixed(3)}em;background:url(${HW_URL}) no-repeat 0 0/100% 100%;transform:translate(0,-${(HW_TIPY*100).toFixed(1)}%);opacity:var(--ho);pointer-events:none;animation:fxPenBob ${Math.max(.12,dur/Math.max(3,n)*1.1).toFixed(3)}s ease-in-out ${del}s infinite alternate}`+
  `@keyframes fxPenBob{from{translate:0 -.09em}to{translate:0 .09em}}`;
}
function drawHandwrite(ctx,text,w,fs,p,color){
  text=text||" ";
  const mw=ctx.measureText(text).width,k=Math.min(1,w*.78/Math.max(1,mw)),TAU=Math.PI*2;
  const wp=Math.max(0,Math.min(1,p/.86)),front=-mw/2+(mw+.5*fs)*wp;
  const ho=p<.88?1:Math.max(0,1-(p-.88)/.08);
  // ink: whole text, then keep only what the pen has already passed (soft edge at the nib)
  const W=ctx.canvas.width,H=ctx.canvas.height,x=fxTmp(W,H);
  x.translate(W/2,H/2);x.scale(k,k);x.font=ctx.font;x.textAlign="center";x.textBaseline="middle";
  x.fillStyle=color;x.fillText(text,0,0);
  x.globalCompositeOperation="destination-in";
  const g=x.createLinearGradient(front-.35*fs,0,front+.08*fs,0);g.addColorStop(0,"#000");g.addColorStop(1,"rgba(0,0,0,0)");
  x.fillStyle=g;x.fillRect(-W,-H,2*W,2*H);
  ctx.drawImage(FX_TMP.c,-W/2,-H/2);
  // hand + pen follow the writing front, nib wobbles up and down like strokes
  if(ho>0&&HW_IMG.complete&&HW_IMG.naturalWidth){
    const n=Math.max(3,[...text.replace(/\s/g,"")].length),bob=Math.sin(wp*n*TAU*.9)*fs*.09;
    const hh=5.2*fs*k,ww=hh*HW_ASPECT,tx=(front-.05*fs)*k,ty=(.28*fs+bob)*k;
    ctx.save();ctx.globalAlpha=ho;ctx.drawImage(HW_IMG,tx,ty-hh*HW_TIPY,ww,hh);ctx.restore();
  }
}
const fonts=["Inter","Arial","Georgia","Courier New","Trebuchet MS","Verdana"];
let state={text:"Hello World",size:"512 × 512",fps:"30 FPS",font:"Inter",fontSize:80,weight:800,spacing:-4,duration:2.5,delay:0,direction:"Normal",easing:"Ease In Out",textColor:"#ffffff",bgColor:"#090a10",effect:"pop",transparent:true,fit:true};
let customFonts=[]; let raf=null; let playing=false;

function status(msg){var pm=document.getElementById("packMsg");if(pm){pm.textContent=msg;pm.style.display="block"}$("status").textContent=msg;$("status").classList.add("show");clearTimeout(status.t);status.t=setTimeout(()=>$("status").classList.remove("show"),1800)}
function set(id,v){$(id).value=v}
const HW_FONTS=["Caveat","Kalam","Dancing Script","Marck Script","Give You Glory","Mea Culpa","Yesteryear","Pacifico"];
function populateFonts(){
  const opt=x=>`<option>${x}</option>`;
  $("font").innerHTML=`<optgroup label="Fonts">${fonts.map(opt).join("")}</optgroup>`+
    `<optgroup label="✍️ Handwriting">${HW_FONTS.map(opt).join("")}</optgroup>`+
    (customFonts.length?`<optgroup label="Custom">${customFonts.map(x=>opt(x.family)).join("")}</optgroup>`:"");
  $("font").value=state.font;
}
function renderQuick(){
 $("quick").innerHTML=effects.map(e=>{
   const k=keyframes(e[2]);
   const frames=Array.isArray(k)?k.join(""):k;
   const safe=e[2].replace(/[^a-z0-9_-]/gi,"");
   return `<button class="preset-card ${state.effect===e[2]?"active":""}" data-effect="${e[2]}" aria-label="${e[1]} animation preset">
     <span class="preset-preview"><span class="preset-live">LIVE</span><span class="preset-sample" style="animation:preset_${safe} 1.8s ease-in-out infinite both">${e[0]} Aa</span></span>
     <span class="preset-name"><span class="preset-icon">${e[0]}</span>${e[1]}</span>
   </button>
   <style>@keyframes preset_${safe}{${frames}}</style>`;
 }).join("");
 document.querySelectorAll("[data-effect]").forEach(b=>b.onclick=()=>{
   state.effect=b.dataset.effect;
   renderQuick();
   apply();
 });
}
function syncUI(){
 set("text",state.text);set("size",state.size);set("fps",state.fps);set("font",state.font);set("fontSize",state.fontSize);set("weight",state.weight);set("spacing",state.spacing);
 set("duration",state.duration);set("delay",state.delay);set("direction",state.direction);set("easing",state.easing);set("textColor",state.textColor);set("textHex",state.textColor.toUpperCase());set("bgColor",state.bgColor);set("bgHex",state.bgColor.toUpperCase());
 $("fit").checked=state.fit;$("transparency").value=state.transparent?"Transparent":"Background";
 $("fontSizeV").textContent=state.fontSize+"px";$("spacingV").textContent=state.spacing+"px";$("durationV").textContent=state.duration+"s";$("delayV").textContent=state.delay+"s";
 $("stageLabel").textContent=state.size+" • "+state.fps;renderQuick();apply();if(typeof updateWebmExportAvailability==="function")updateWebmExportAvailability();
}
function easing(v){return {"Ease In Out":"ease-in-out","Ease":"ease","Linear":"linear","Ease In":"ease-in","Ease Out":"ease-out","Elastic":"cubic-bezier(.34,1.56,.64,1)"}[v]||"ease-in-out"}
function keyframes(effect){
const K={
fire:["0%,100%{transform:none}"],
ice:["0%,100%{transform:none}"],
metal:["0%,100%{transform:none}"],
blueprint:["0%,100%{transform:none}"],
domino:["0%,100%{transform:none}"],
zipper:["0%,100%{transform:none}"],
popriot:["0%,100%{transform:none}"],
pewpew:["0%,100%{transform:none}"],
lines:["0%,100%{transform:none}"],
weight:["0%,100%{font-weight:100}50%{font-weight:900}"],
drop:["0%,100%{transform:none}"],
ghostfloat:["0%{opacity:0}12%,88%{opacity:1}100%{opacity:0}"],
terminal:["0%,100%{transform:none}"],
rotate:["0%,100%{transform:none}"],
count:["0%,100%{transform:none}"],
flap:["0%,100%{opacity:1}"],
highlight:["0%{opacity:0;color:"+state.textColor+"}12%{opacity:1;color:"+state.textColor+"}35%{color:"+state.textColor+"}60%,82%{opacity:1;color:#1b1b1b}100%{opacity:0;color:#1b1b1b}"],
check:["0%{opacity:0}12%,80%{opacity:1}100%{opacity:0}"],
pop:["0%,100%{transform:scale(.72);opacity:0}45%,65%{transform:scale(1.05);opacity:1}"],
slide:["0%{transform:translateX(-100px);opacity:0}30%,70%{transform:translateX(0);opacity:1}100%{transform:translateX(100px);opacity:0}"],
neon:["0%,100%{opacity:.7;text-shadow:0 0 6px currentColor,0 0 14px currentColor}50%{opacity:1;text-shadow:0 0 7px currentColor,0 0 20px currentColor,0 0 50px #7c4dff}"],
glitch:["0%,100%{transform:translate(0);filter:none}15%{transform:translate(-4px,2px)}30%{transform:translate(4px,-2px)}45%{transform:translate(-2px);filter:hue-rotate(35deg)}60%{transform:translate(3px)}"],
heart:["0%,100%{transform:scale(1)}20%{transform:scale(1.18)}35%{transform:scale(.94)}50%{transform:scale(1.08)}"],
reveal:["0%{clip-path:inset(0 100% 0 0);opacity:0}25%,70%{clip-path:inset(0);opacity:1}100%{clip-path:inset(0 0 0 100%);opacity:0}"],
type:["0%{clip-path:inset(0 100% 0 0)}65%,100%{clip-path:inset(0)}"],
rainbow:["0%{filter:hue-rotate(0deg)}50%{filter:hue-rotate(180deg)}100%{filter:hue-rotate(360deg)}"],
blur:["0%{filter:blur(18px);opacity:0;transform:scale(1.12)}35%,70%{filter:blur(0);opacity:1;transform:scale(1)}100%{filter:blur(18px);opacity:0;transform:scale(.9)}"],
elastic:["0%{transform:scaleX(.2);opacity:0}35%{transform:scaleX(1.12);opacity:1}50%{transform:scaleX(.92)}65%,100%{transform:scaleX(1)}"],
masked:["0%{opacity:.2;transform:translateX(-35px)}50%{opacity:1;transform:translateX(0)}100%{opacity:.2;transform:translateX(35px)}"],
threeD:["0%,100%{transform:perspective(600px) rotateX(0) rotateY(0);text-shadow:2px 2px 0 #666,5px 5px 0 #444,0 0 18px #7c4dff}50%{transform:perspective(600px) rotateX(8deg) rotateY(-8deg);text-shadow:3px 3px 0 #666,7px 7px 0 #444,0 0 35px #7c4dff}"],
ghost:["0%,100%{transform:translateY(8px);opacity:.2;filter:blur(2px)}35%,65%{transform:none;opacity:1;filter:none}"],
aurora:["0%,100%{filter:hue-rotate(0)}50%{filter:hue-rotate(80deg)}"],
shine:[
  "0%,54%{background-position:-180% 0,-0% 0;clip-path:inset(0 100% 0 0)}",
  "55%{background-position:-180% 0,0 0;clip-path:inset(0)}",
  "100%{background-position:180% 0,0 0;clip-path:inset(0)}"
],
spotlight:["0%{filter:brightness(.55)}50%{filter:brightness(1.5)}100%{filter:brightness(.55)}"],
breathe:["0%,100%{transform:scale(1);letter-spacing:-.05em}50%{transform:scale(1.04);letter-spacing:0}"],
candy:["0%{background-position:0 0,0 0}100%{background-position:0 0,90.51px 0}"],
sweet:["0%{background-position:0 0,0 0}100%{background-position:0 0,90.51px 0}"],
disco:["0%{filter:hue-rotate(0deg)}100%{filter:hue-rotate(360deg)}"],
liquid:["0%,100%{background-position:0 -110%}50%{background-position:0 10%}"],
frozen:["0%,100%{transform:none}"],
frost:["0%{background-position:200% 0,0 0}100%{background-position:-100% 0,0 0}"],
foil:["0%,100%{background-position:0 0}50%{background-position:100% 0}"],
winter:["0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}"],
handwrite:["0%{--hw:0%;--ho:1}86%{--hw:108%;--ho:1}95%,100%{--hw:108%;--ho:0}"]
}; return K[effect] || K.pop;
}
// Preview eksport bilan bir xil nisbatda: eksportdagi matn o‘lchami = min(tanlangan, kanvas*16%),
// preview esa shu nisbatni sahna kengligiga ko‘paytiradi.
function prevScale(){
  const stg=document.querySelector("#previewCard .stage"),sw=(stg&&stg.clientWidth)||330;
  const tg=$("tgType")?$("tgType").value:"Telegram Sticker";
  const ew=tg==="Emoji"?100:tg==="Telegram Sticker"?512:(parseInt(state.size)||512);
  const k=sw/ew;
  return {fs:+(Math.min(state.fontSize,ew*.16)*k).toFixed(2),ls:+(state.spacing*k).toFixed(2)};
}
function refreshPreviewSize(){const t=$("previewText");if(!t)return;const v=prevScale();t.style.fontSize=v.fs+"px";t.style.letterSpacing=v.ls+"px";if(typeof placeSide==="function")placeSide()}
window.addEventListener("resize",refreshPreviewSize);
// ===== Matn yonidagi jonli emoji (Telegram uslubida): preview va eksportda bir xil animatsiya =====
Object.assign(state,{sideEmoji:"",sidePos:"right",sideAnim:"auto"});
const SIDE_AUTO={"😉":"wink","😘":"kiss","😂":"laugh","🤣":"laugh","😍":"heartbeat","❤":"heartbeat","💖":"heartbeat","💗":"heartbeat","💓":"heartbeat","🎉":"party","🥳":"party","😎":"cool","👋":"wave","👍":"thumb","🔥":"flame","🌀":"spin","🔄":"spin"};
const SIDE_FONT='"Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji",sans-serif';
function sideGraphemes(t){
  t=String(t||"").trim();if(!t)return[];
  try{return Array.from(new Intl.Segmenter(undefined,{granularity:"grapheme"}).segment(t),x=>x.segment).filter(x=>x.trim()).slice(0,2)}catch(e){return Array.from(t).filter(x=>x.trim()&&x!=="\uFE0F").slice(0,2)}
}
function sideKind(g,mode){
  if(mode&&mode!=="auto")return mode;
  const b=String(g).replace(/[\uFE0F\u20E3]/g,"");
  return SIDE_AUTO[b]||SIDE_AUTO[Array.from(b)[0]]||"float";
}
// Natija E (emoji o'lchami) birligida: dx,dy; rot (rad); sx,sy; py = aylanish markazining pastga siljishi
function sideAnimAt(kind,p){
  const q=p*2,TAU=Math.PI*2,t=q%1;let r={dx:0,dy:0,rot:0,sx:1,sy:1,py:0},b,s;
  switch(kind){
    case"wink":b=(t>.40&&t<.52)?Math.sin(Math.PI*(t-.40)/.12):0;r.dy=-Math.abs(Math.sin(q*TAU))*.06;r.rot=Math.sin(q*TAU)*.07;r.sx=1+.04*b;r.sy=1-.30*b;break;
    case"heartbeat":b=Math.max(0,Math.sin(q*TAU*2));s=1+.16*b*b;r.sx=r.sy=s;break;
    case"kiss":b=(t>.5&&t<.75)?Math.sin(Math.PI*(t-.5)/.25):0;r.rot=Math.sin(q*TAU)*.14;r.dx=b*.06;r.sx=r.sy=1+.15*b;break;
    case"laugh":r.dx=Math.sin(q*TAU*6)*.05;r.dy=-Math.abs(Math.sin(q*TAU*2))*.12;r.rot=Math.sin(q*TAU*6)*.05;break;
    case"party":r.dy=-Math.abs(Math.sin(q*TAU*2))*.2;r.rot=Math.sin(q*TAU*2)*.12;break;
    case"cool":s=1+.08*Math.sin(q*TAU*2);r.sx=r.sy=s;r.rot=Math.sin(q*TAU)*.05;break;
    case"wave":r.py=.35;r.rot=Math.sin(q*TAU*2)*.35;break;
    case"thumb":r.dy=-Math.abs(Math.sin(q*TAU*2))*.12;r.rot=Math.sin(q*TAU*2)*.1;break;
    case"flame":r.py=.35;r.sx=1-.05*Math.sin(q*TAU*3+1);r.sy=1+.10*Math.sin(q*TAU*3);break;
    case"spin":r.rot=q*TAU;break;
    case"bounce":r.dy=-Math.abs(Math.sin(q*TAU*2))*.25;break;
    case"shake":r.dx=Math.sin(q*TAU*8)*.04;r.rot=Math.sin(q*TAU*8)*.08;break;
    default:r.dy=Math.sin(q*TAU)*.06;
  }
  return r;
}
function sideTextWidth(ctx,st,FS){
  ctx.save();ctx.font=`${st.weight} ${FS}px "${st.font}",system-ui,sans-serif`;
  const w=Math.max(...String(st.text||" ").split("\n").map(l=>ctx.measureText(l).width+(st.spacing||0)*Math.max(0,l.length-1)));
  ctx.restore();return w||0;
}
// Eksport: matn chizilgandan keyin emoji(lar)ni yon tomonlariga chizadi.
function drawSideEmoji(ctx,w,h,FS,p,st){
  const fr=st.sideFrames&&st.sideFrames.length?st.sideFrames:null;
  const gs=fr?[null]:sideGraphemes(st.sideEmoji);if(!gs.length)return;
  const ES=Math.min(FS*1.15,w*.3),gap=ES*.12,tw=sideTextWidth(ctx,st,FS),cx=w/2,cy=h/2;
  const items=[];
  if(st.sidePos==="left"||st.sidePos==="both")items.push([cx-tw/2-gap-ES/2,gs[0]]);
  if(st.sidePos==="right"||st.sidePos==="both")items.push([cx+tw/2+gap+ES/2,st.sidePos==="both"?(gs[1]||gs[0]):gs[0]]);
  items.forEach(([x,g])=>{
    x=Math.max(ES*.55,Math.min(w-ES*.55,x));
    if(fr){
      const f=fr[Math.min(fr.length-1,Math.floor(p*fr.length))];
      const a=fr.length>1?{dx:0,dy:0,rot:0,sx:1,sy:1,py:0}:sideAnimAt(st.sideAnim==="auto"?"float":st.sideAnim,p);
      ctx.save();ctx.translate(x+a.dx*ES,cy+a.dy*ES);ctx.translate(0,a.py*ES);ctx.rotate(a.rot);ctx.scale(a.sx,a.sy);ctx.translate(0,-a.py*ES);
      ctx.drawImage(f,-ES/2,-ES/2,ES,ES);ctx.restore();return;
    }
    const a=sideAnimAt(sideKind(g,st.sideAnim),p);
    ctx.save();ctx.translate(x+a.dx*ES,cy+a.dy*ES);ctx.translate(0,a.py*ES);ctx.rotate(a.rot);ctx.scale(a.sx,a.sy);ctx.translate(0,-a.py*ES);
    ctx.font=`${Math.round(ES)}px ${SIDE_FONT}`;ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(g,0,0);ctx.restore();
  });
}
// Preview: sahna ichida absolyut joylashgan emojilar (rAF bilan jonlanadi)
let sideRaf=0,sideEls=[];
function placeSide(){
  const stage=document.querySelector("#previewCard .stage");if(!stage)return;
  cancelAnimationFrame(sideRaf);sideEls.forEach(e=>e.remove());sideEls=[];
  const fr=state.sideFrames&&state.sideFrames.length?state.sideFrames:null;
  const gs=fr?[null]:sideGraphemes(state.sideEmoji);if(!gs.length)return;
  const fs=prevScale().fs,ES=Math.min(fs*1.15,stage.clientWidth*.3),gap=ES*.12;
  const cv=document.createElement("canvas").getContext("2d"),tw=sideTextWidth(cv,state,fs),W=stage.clientWidth/2;
  const spec=[];
  if(state.sidePos==="left"||state.sidePos==="both")spec.push([-(tw/2+gap+ES/2),gs[0]]);
  if(state.sidePos==="right"||state.sidePos==="both")spec.push([tw/2+gap+ES/2,state.sidePos==="both"?(gs[1]||gs[0]):gs[0]]);
  spec.forEach(([x,g])=>{
    x=Math.max(-W+ES*.55,Math.min(W-ES*.55,x));
    let el;
    if(fr){el=document.createElement("canvas");el.width=el.height=fr[0].width;el.style.cssText=`position:absolute;left:50%;top:50%;z-index:3;pointer-events:none;width:${ES}px;height:${ES}px`;el._c=el.getContext("2d");el._k=fr.length>1?null:(state.sideAnim==="auto"?"float":state.sideAnim)}
    else{el=document.createElement("div");el.textContent=g;el.style.cssText=`position:absolute;left:50%;top:50%;z-index:3;pointer-events:none;line-height:1;font:${Math.round(ES)}px ${SIDE_FONT}`;el._k=sideKind(g,state.sideAnim)}
    el.className="side-emoji";el._x=x;el._es=ES;stage.appendChild(el);sideEls.push(el);
  });
  const t0=performance.now(),dur=Math.max(1,state.duration||2);
  (function tick(now){
    const p=((((now-t0)/1000)/dur)%1+1)%1;
    sideEls.forEach(el=>{
      const a=el._k?sideAnimAt(el._k,p):{dx:0,dy:0,rot:0,sx:1,sy:1,py:0},E=el._es;
      if(el._c){const f=fr[Math.min(fr.length-1,Math.floor(p*fr.length))];el._c.clearRect(0,0,el.width,el.height);el._c.drawImage(f,0,0,el.width,el.height)}
      el.style.transformOrigin=`50% ${50+a.py*100}%`;
      el.style.transform=`translate(${el._x+a.dx*E}px,${a.dy*E}px) translate(-50%,-50%) rotate(${a.rot}rad) scale(${a.sx},${a.sy})`;
    });
    sideRaf=requestAnimationFrame(tick);
  })(t0);
}
["sideEmoji","sidePos","sideAnim"].forEach(id=>{const el=$(id);if(!el)return;const f=()=>{state[id]=el.value;placeSide()};el.addEventListener("input",f);el.addEventListener("change",f)});
window.addEventListener("resize",placeSide);

// ---- Emoji faylini yuklash: .tgs/.json (Lottie), .webm, .gif/.apng/.webp, .png -> kadrlar massivi ----
state.sideFrames=null;
const SIDE_S=256;
function sideCanvas(){const c=document.createElement("canvas");c.width=c.height=SIDE_S;return c}
function sideFit(c,src,sw,sh){const x=c.getContext("2d"),k=Math.min(SIDE_S/sw,SIDE_S/sh),dw=sw*k,dh=sh*k;x.clearRect(0,0,SIDE_S,SIDE_S);x.drawImage(src,(SIDE_S-dw)/2,(SIDE_S-dh)/2,dw,dh)}
function loadLottie(){return window.lottie?Promise.resolve(window.lottie):new Promise((res,rej)=>{const sc=document.createElement("script");sc.src="https://cdnjs.cloudflare.com/ajax/libs/lottie-web/5.12.2/lottie.min.js";sc.onload=()=>window.lottie?res(window.lottie):rej(new Error("Lottie yuklanmadi"));sc.onerror=()=>rej(new Error("Lottie kutubxonasi yuklanmadi (internetni tekshiring)"));document.head.appendChild(sc)})}
async function framesFromLottie(json){
  const lottie=await loadLottie(),cv=sideCanvas(),holder=document.createElement("div");
  const anim=lottie.loadAnimation({container:holder,renderer:"canvas",loop:false,autoplay:false,animationData:json,rendererSettings:{context:cv.getContext("2d"),clearCanvas:true,preserveAspectRatio:"xMidYMid meet"}});
  await new Promise((res,rej)=>{let done=false;const ok=()=>{if(!done){done=true;res()}};anim.addEventListener("DOMLoaded",ok);anim.addEventListener("data_failed",()=>rej(new Error("Lottie fayli noto‘g‘ri")));setTimeout(()=>done||rej(new Error("Lottie o‘qilmadi")),8000)});
  const total=Math.max(1,anim.totalFrames),N=Math.min(60,Math.max(1,Math.round(total))),out=[];
  for(let i=0;i<N;i++){anim.goToAndStop(i*total/N,true);const c=sideCanvas();c.getContext("2d").drawImage(cv,0,0);out.push(c)}
  anim.destroy();return out;
}
async function framesFromImage(file){
  const buf=await file.arrayBuffer(),out=[];
  if(typeof ImageDecoder!=="undefined"){
    try{
      const dec=new ImageDecoder({data:buf,type:file.type||"image/gif"});await dec.tracks.ready;
      const n=Math.min(60,dec.tracks.selectedTrack.frameCount||1);
      for(let i=0;i<n;i++){const {image}=await dec.decode({frameIndex:i});const c=sideCanvas();sideFit(c,image,image.displayWidth,image.displayHeight);image.close();out.push(c)}
      if(out.length)return out;
    }catch(e){out.length=0}
  }
  const bmp=await createImageBitmap(new Blob([buf],{type:file.type||"image/png"}));const c=sideCanvas();sideFit(c,bmp,bmp.width,bmp.height);return[c];
}
async function framesFromVideo(file){
  const url=URL.createObjectURL(file),v=document.createElement("video");v.muted=true;v.playsInline=true;v.src=url;
  await new Promise((res,rej)=>{v.onloadedmetadata=res;v.onerror=()=>rej(new Error("Videoni o‘qib bo‘lmadi"))});
  const d=Math.max(.2,Math.min(v.duration||2,6)),N=Math.min(48,Math.max(2,Math.round(d*16))),out=[];
  for(let i=0;i<N;i++){v.currentTime=Math.min(v.duration||d,i*d/N);await new Promise(r=>{v.onseeked=r});const c=sideCanvas();sideFit(c,v,v.videoWidth,v.videoHeight);out.push(c)}
  URL.revokeObjectURL(url);return out;
}
async function loadSideFile(file){
  const nm=file.name.toLowerCase(),lab=$("sideFileName");
  try{
    lab.textContent="Yuklanmoqda…";let fr;
    if(nm.endsWith(".tgs")){const txt=await new Response(file.stream().pipeThrough(new DecompressionStream("gzip"))).text();fr=await framesFromLottie(JSON.parse(txt))}
    else if(nm.endsWith(".json")){fr=await framesFromLottie(JSON.parse(await file.text()))}
    else if(nm.endsWith(".webm")||(file.type||"").startsWith("video/")){fr=await framesFromVideo(file)}
    else{fr=await framesFromImage(file)}
    if(!fr||!fr.length)throw new Error("Kadr topilmadi");
    state.sideFrames=fr;lab.textContent="✓ "+file.name+(fr.length>1?" • "+fr.length+" kadr":" • statik (animatsiyani o‘zim beraman)");
    $("sideFileClear").style.display="block";placeSide();
  }catch(e){state.sideFrames=null;lab.textContent="✗ "+(e&&e.message?e.message:"Faylni o‘qib bo‘lmadi");$("sideFileClear").style.display="none";placeSide()}
}
if($("sideFile")){
  $("sideFile").addEventListener("change",e=>{const f=e.target.files&&e.target.files[0];if(f)loadSideFile(f)});
  $("sideFileClear").addEventListener("click",()=>{state.sideFrames=null;$("sideFile").value="";$("sideFileName").textContent=".tgs  .json (Lottie)  .webm  .gif  .png  .webp";$("sideFileClear").style.display="none";placeSide()});
}
{const _ap=apply;apply=function(){const r=_ap.apply(this,arguments);placeSide();return r}}

function apply(){
const effectLabel=effects.find(e=>e[2]===state.effect)?.[1]||state.effect;
if($("previewEffect")) $("previewEffect").textContent="• "+effectLabel;
const t=$("previewText");t.textContent=state.text||" ";t.style.fontFamily=`"${state.font}",system-ui,sans-serif`;t.style.fontSize=prevScale().fs+"px";t.style.fontWeight=state.weight;t.style.letterSpacing=prevScale().ls+"px";t.style.color=state.textColor;
$("previewCard").style.background=state.transparent?"conic-gradient(#2b2f40 25%,#1f2230 0 50%,#2b2f40 0 75%,#1f2230 0) 0 0/20px 20px":state.bgColor;
if(window.__countRaf){cancelAnimationFrame(window.__countRaf);window.__countRaf=0;}t.style.opacity="";
t.className="";
if(state.effect==="rainbow"||state.effect==="aurora"){t.style.background=state.effect==="rainbow"?"linear-gradient(90deg,#ff4d6d,#ff9f1c,#ffe66d,#4cd97b,#45caff,#7c5cff,#ff4fd8)":"linear-gradient(90deg,#8d5cff,#39d9ff,#55ffb2,#a76cff,#ff61c8)";t.style.webkitBackgroundClip="text";t.style.backgroundClip="text";t.style.color="transparent"}
else if(state.effect==="shine"){
  // Shine = original text color + a narrow white glossy reflection sweeping once left -> right.
  t.style.setProperty("--shine-base",state.textColor);
  t.style.backgroundImage="linear-gradient(112deg,transparent 0%,transparent 43%,rgba(255,255,255,0.08) 45%,rgba(255,255,255,0.72) 48.5%,#fff 50%,rgba(255,255,255,0.72) 51.5%,rgba(255,255,255,0.08) 55%,transparent 57%,transparent 100%),linear-gradient(var(--shine-base),var(--shine-base))";
  t.style.backgroundSize="260% 100%,100% 100%";
  t.style.backgroundPosition="-180% 0,0 0";
  t.style.webkitBackgroundClip="text";
  t.style.backgroundClip="text";
  t.style.webkitTextFillColor="transparent";
  t.style.color="transparent";
}
else{t.style.background="";t.style.webkitBackgroundClip="";t.style.backgroundClip="";t.style.color=state.textColor}
const styleId="motion-dynamic";document.getElementById(styleId)?.remove();const s=document.createElement("style");s.id=styleId;
s.textContent=`@keyframes motionEffect{${keyframes(state.effect).join?keyframes(state.effect).join(""):keyframes(state.effect)}} #previewText.motion{animation:motionEffect ${state.duration}s ${easing(state.easing)} ${state.delay}s ${state.direction==="Alternate"?"alternate":state.direction==="Alternate Reverse"?"alternate-reverse":state.direction==="Reverse"?"reverse":"normal"} ${$("loopPreview").checked?"infinite":"1"} both}`;
if(state.effect==="check"){
  const svg="<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 12' preserveAspectRatio='none'><path d='M1 7 C 14 3, 24 10, 38 6 S 62 3, 76 7 S 92 9, 99 5' fill='none' stroke='#c2410c' stroke-width='3' stroke-linecap='round' vector-effect='non-scaling-stroke'/></svg>";
  s.textContent+=`#previewText.motion{position:relative}#previewText.motion::after{content:"";position:absolute;left:-4%;right:-4%;top:50%;height:.4em;transform:translateY(-45%);background:url("data:image/svg+xml,${encodeURIComponent(svg)}") no-repeat center/100% 100%;clip-path:inset(0 100% 0 0);animation:checkStrike ${state.duration}s linear ${state.delay}s ${$("loopPreview").checked?"infinite":"1"} both}@keyframes checkStrike{0%,30%{clip-path:inset(0 100% 0 0)}70%,100%{clip-path:inset(0 0 0 0)}}`;
}
if(state.effect==="fire"||state.effect==="ice"||state.effect==="metal"){
  const stg=t.closest(".stage")||t.parentElement,sw=Math.max(140,Math.min(520,(stg&&stg.clientWidth)||340));
  const cv=document.createElement("canvas");cv.width=512;cv.height=512;cv.style.cssText="display:block;width:"+sw+"px;height:"+sw+"px;max-width:100%";
  t.textContent="";t.appendChild(cv);
  const cx=cv.getContext("2d",{alpha:true}),dur=Math.max(.5,state.duration)*1000,del=state.delay*1000,loop=$("loopPreview").checked,t0=performance.now();
  const wt=state.weight,fnt=state.font,fsz=state.fontSize;
  const snap=()=>({text:state.text,effect:state.effect,font:fnt,fontSize:fsz,weight:wt,textColor:state.textColor,bgColor:state.bgColor,transparent:true});
  const tick=now=>{
    if(!["fire","ice","metal"].includes(state.effect)||!document.body.contains(t))return;
    const el=now-t0-del,q=el<0?0:(loop?(el%dur)/dur:Math.min(el/dur,1));
    try{mlDrawEffectFrame(cx,512,512,Math.min(state.fontSize,512*.16),q,snap());}catch(e){}
    window.__countRaf=requestAnimationFrame(tick);
  };
  window.__countRaf=requestAnimationFrame(tick);
}
if(state.effect==="blueprint"){
  const dur=state.duration,loopI=$("loopPreview").checked?"infinite":"1";
  t.textContent="";
  const bw=document.createElement("div");bw.className="bpc";bw.textContent=state.text||" ";t.appendChild(bw);
  s.textContent+=`@property --bp{syntax:"<percentage>";inherits:false;initial-value:0%}#previewText.motion{--ink:${state.textColor};--ink-2:#FF4FD8;--ink-3:#4FF8FF}#previewText.motion .bpc{position:relative;display:inline-block;padding:.5em .8em .8em;line-height:1;letter-spacing:.1em;color:transparent;-webkit-text-stroke:1px var(--ink-3);background:linear-gradient(90deg,var(--ink) var(--bp),transparent var(--bp)),linear-gradient(color-mix(in srgb,var(--ink-3) 22%,transparent) 1px,transparent 1px),linear-gradient(90deg,color-mix(in srgb,var(--ink-3) 22%,transparent) 1px,transparent 1px),#0b2a55;background-size:100% 100%,.5em .5em,.5em .5em,auto;background-origin:content-box,border-box,border-box,border-box;background-repeat:no-repeat,repeat,repeat,no-repeat;-webkit-background-clip:text,border-box,border-box,border-box;background-clip:text,border-box,border-box,border-box;border-radius:.3em;box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--ink-3) 45%,transparent);animation:fxBp ${dur}s ${loopI}}#previewText.motion .bpc::before{content:"";position:absolute;left:.6em;right:.6em;bottom:.22em;height:.22em;background:linear-gradient(var(--ink-2),var(--ink-2)) center/100% 1px no-repeat,linear-gradient(var(--ink-2),var(--ink-2)) left/1px 100% no-repeat,linear-gradient(var(--ink-2),var(--ink-2)) right/1px 100% no-repeat;transform-origin:center;animation:fxBpDim ${dur}s ${loopI}}#previewText.motion .bpc::after{content:"REV A \\00b7  1:1";position:absolute;top:1.5em;right:2.25em;font-size:.2em;letter-spacing:.08em;color:var(--ink-2);-webkit-text-stroke:0;animation:fxBpLbl ${dur}s ${loopI}}@keyframes fxBp{0%{opacity:0;--bp:0%;-webkit-text-stroke-color:transparent}6%{opacity:1;--bp:0%;-webkit-text-stroke-color:transparent}14%{--bp:0%;-webkit-text-stroke-color:var(--ink-3)}60%{--bp:100%;-webkit-text-stroke-color:var(--ink-3)}88%{opacity:1;--bp:100%;-webkit-text-stroke-color:var(--ink-3)}98%,100%{opacity:0;--bp:100%;-webkit-text-stroke-color:var(--ink-3)}}@keyframes fxBpDim{0%,22%{transform:scaleX(0);opacity:0}38%,88%{transform:scaleX(1);opacity:1}98%,100%{transform:scaleX(1);opacity:0}}@keyframes fxBpLbl{0%,30%{opacity:0}42%,88%{opacity:.85}98%,100%{opacity:0}}`;
}
if(state.effect==="domino"){
  const dch=[...(state.text||" ")].slice(0,24),dur=state.duration,loopI=$("loopPreview").checked?"infinite":"1";
  t.textContent="";
  const dw=document.createElement("div");dw.className="dmc";
  dch.forEach((c,i)=>{const b=document.createElement("b");b.textContent=c===" "?"\u00a0":c;b.style.setProperty("--i",i);dw.appendChild(b);});
  t.appendChild(dw);
  s.textContent+=`#previewText.motion{--ink:${state.textColor};--ink-2:#FF4FD8;--ink-3:#4FF8FF}#previewText.motion .dmc{display:inline-flex;letter-spacing:.2em;color:var(--ink);padding-bottom:.15em;border-bottom:.05em solid color-mix(in srgb,var(--ink-3) 45%,transparent)}#previewText.motion .dmc b{font-weight:inherit;display:inline-block;transform-origin:100% 100%;animation:fxDomino ${dur}s ${loopI};animation-delay:calc(var(--i)*${(.09/3.2*dur).toFixed(3)}s)}@keyframes fxDomino{0%,10%{transform:rotate(0deg);color:var(--ink);text-shadow:0 0 0 transparent;animation-timing-function:cubic-bezier(.55,0,1,.45)}30%{transform:rotate(90deg);color:var(--ink-2);text-shadow:0 0 .25em color-mix(in srgb,var(--ink-2) 60%,transparent);animation-timing-function:ease-out}34%{transform:rotate(84deg);animation-timing-function:ease-in}38%,72%{transform:rotate(90deg);color:var(--ink-2);text-shadow:0 0 .25em color-mix(in srgb,var(--ink-2) 60%,transparent);animation-timing-function:cubic-bezier(.34,1.56,.64,1)}90%,100%{transform:rotate(0deg);color:var(--ink);text-shadow:0 0 0 transparent}}`;
}
if(state.effect==="zipper"){
  const zch=[...(state.text||" ")].slice(0,24),dur=state.duration,loopI=$("loopPreview").checked?"infinite":"1";
  t.textContent="";
  const zw=document.createElement("div");zw.className="zpc";
  zch.forEach((c,i)=>{const b=document.createElement("b");b.textContent=c===" "?"\u00a0":c;b.style.setProperty("--i",i);zw.appendChild(b);});
  t.appendChild(zw);
  s.textContent+=`#previewText.motion{--ink:${state.textColor};--ink-2:#FF4FD8;--ink-3:#4FF8FF}#previewText.motion .zpc{position:relative;display:inline-flex;letter-spacing:.12em;padding:0 .4em;color:var(--ink)}#previewText.motion .zpc b{--dir:-1;font-weight:inherit;display:inline-block;animation:fxZipmesh ${dur}s cubic-bezier(.34,1.28,.5,1) ${loopI};animation-delay:calc(var(--i)*${(.1/3.8*dur).toFixed(3)}s)}#previewText.motion .zpc b:nth-child(even){--dir:1}#previewText.motion .zpc::before{content:"";position:absolute;left:.2em;right:.2em;top:50%;height:.0667em;margin-top:-.0333em;border-radius:.0667em;background:linear-gradient(90deg,var(--ink-2),var(--ink-3));transform-origin:left center;animation:fxZipseam ${dur}s cubic-bezier(.4,0,.2,1) ${loopI}}#previewText.motion .zpc::after{content:"";position:absolute;top:50%;left:0;width:.4em;height:.5667em;margin:-.2667em 0 0 -.2em;border-radius:.1em .1em .1667em .1667em;background:linear-gradient(160deg,#fff 0%,var(--ink-3) 45%,var(--ink-2) 100%);box-shadow:0 0 .4em color-mix(in srgb,var(--ink-3) 55%,transparent);animation:fxZipslider ${dur}s cubic-bezier(.4,0,.2,1) ${loopI}}@keyframes fxZipmesh{0%,8%{transform:translateY(calc(var(--dir)*.8667em)) rotate(calc(var(--dir)*7deg));opacity:.2;color:var(--ink-3)}32%,70%{transform:translateY(calc(var(--dir)*.1667em)) rotate(0deg);opacity:1;color:var(--ink)}82%,100%{transform:translateY(calc(var(--dir)*.8667em)) rotate(calc(var(--dir)*7deg));opacity:.2;color:var(--ink-3)}}@keyframes fxZipseam{0%,8%{transform:scaleX(0);opacity:.15}40%,70%{transform:scaleX(1);opacity:.5}92%,100%{transform:scaleX(0);opacity:.15}}@keyframes fxZipslider{0%,8%{left:0}40%,70%{left:100%}92%,100%{left:0}}`;
}
if(state.effect==="popriot"||state.effect==="pewpew"){
  const isPop=state.effect==="popriot",pch=[...(state.text||" ")].slice(0,24),dur=state.duration,loopI=$("loopPreview").checked?"infinite":"1";
  t.textContent="";
  pch.forEach((c,i)=>{const b=document.createElement("b");b.className=isPop?"pb":"pwb";b.textContent=c===" "?"\u00a0":c;b.style.setProperty("--i",i);t.appendChild(b);});
  s.textContent+=`#previewText.motion{--ink:${state.textColor};--ink-2:#FF4FD8;--ink-3:#4FF8FF}`+(isPop
   ?`#previewText.motion .pb{font-weight:inherit;display:inline-block;letter-spacing:.04em;animation:fxPop ${dur}s cubic-bezier(.3,1.6,.4,1) ${loopI};animation-delay:calc(var(--i)*${(.06*dur).toFixed(3)}s)}@keyframes fxPop{0%,55%,100%{transform:translateY(0);text-shadow:0 0 0 var(--ink-2)}25%{transform:translateY(-.353em) rotate(-4deg);text-shadow:0 .353em 0 var(--ink-2)}}`
   :`#previewText.motion .pwb{position:relative;font-weight:inherit;display:inline-block;letter-spacing:.06em;animation:fxPew ${dur}s ${loopI};animation-delay:calc(var(--i)*${(.04375*dur).toFixed(3)}s)}#previewText.motion .pwb::after{content:"";position:absolute;left:50%;top:50%;width:1.5em;height:1.5em;margin:-.75em 0 0 -.75em;border-radius:50%;background:radial-gradient(circle,#fff 0 7%,var(--ink-3) 14%,color-mix(in srgb,var(--ink-2) 50%,transparent) 26%,transparent 46%);opacity:0;pointer-events:none;animation:fxPewSpark ${dur}s ease-out ${loopI};animation-delay:calc(var(--i)*${(.04375*dur).toFixed(3)}s)}@keyframes fxPew{0%{opacity:0;transform:translateX(-5em) scale(4,.08);color:#fff;text-shadow:0 0 .12em var(--ink-3),0 0 .3em var(--ink-3);animation-timing-function:linear}2%{opacity:1;animation-timing-function:linear}8%{transform:translateX(0) scale(1.35,.7);color:#fff;text-shadow:0 0 .18em #fff,0 0 .47em var(--ink-3),0 0 .9em var(--ink-2);animation-timing-function:cubic-bezier(.2,.8,.3,1)}12%{transform:translateX(-.18em) scale(.88,1.14)}17%{transform:translateX(.06em) scale(1.04,.97)}24%,80%{opacity:1;transform:none;color:var(--ink);text-shadow:0 0 .3em color-mix(in srgb,var(--ink-3) 40%,transparent)}92%,100%{opacity:0;transform:translateX(.53em);text-shadow:none}}@keyframes fxPewSpark{0%,7%{opacity:0;transform:scale(0)}8%{opacity:1;transform:scale(.45)}20%{opacity:0;transform:scale(1.7)}100%{opacity:0;transform:scale(1.7)}}`);
}
if(state.effect==="lines"){
  const ln=linesParse(state.text);t.textContent="";
  ln.forEach((l,i)=>{const d=document.createElement("div");d.className="lnrow"+((ln.length===1||i===ln.length-1)?" lnbig":"");d.textContent=l;d.style.animationDelay=(state.delay+i*(.5*state.duration/Math.max(1,ln.length)))+"s";t.appendChild(d);});
  s.textContent+=`#previewText.motion .lnrow{opacity:0;font-size:.55em;line-height:1.25;animation:lnIn ${state.duration}s ease-out ${$("loopPreview").checked?"infinite":"1"} both}#previewText.motion .lnbig{font-size:1em}@keyframes lnIn{0%{opacity:0;transform:translateY(.4em)}14%{opacity:1;transform:translateY(0)}88%{opacity:1}100%{opacity:0}}`;
}
if(state.effect==="weight"){
  s.textContent+=`#previewText.motion{font-family:"Inter",Arial,sans-serif !important}`;
}
if(state.effect==="ghostfloat"){
  const gch=[...(state.text||" ")].slice(0,40);t.textContent="";
  gch.forEach((c,i)=>{const b=document.createElement("span");b.className="ghc";b.textContent=c===" "?"\u00a0":c;b.style.animationDelay=(-(i*.55/(2*Math.PI))*state.duration)+"s";t.appendChild(b);});
  s.textContent+=`#previewText.motion .ghc{display:inline-block;text-shadow:0 0 .3em rgba(255,255,255,.85);animation:ghBob ${state.duration}s ease-in-out infinite}@keyframes ghBob{0%,100%{transform:translateY(0);opacity:.75}25%{transform:translateY(-.12em);opacity:1}75%{transform:translateY(.12em);opacity:.6}}`;
}
if(state.effect==="terminal"){
  const tl=termParse(state.text),loop=$("loopPreview").checked,dur=Math.max(.5,state.duration)*1000,del=state.delay*1000,t0=performance.now();
  t.textContent="";
  const card=document.createElement("div");card.className="termcard";
  const bar=document.createElement("div");bar.className="termbar";bar.innerHTML="<i></i><i></i><i></i><span>terminal</span>";
  const body=document.createElement("div");body.className="termbody";
  const cmd=document.createElement("div"),pr=document.createElement("span"),ct=document.createElement("span"),cur=document.createElement("span");
  pr.className="tp";pr.textContent="$ ";cur.className="tcur";cur.textContent="\u258c";
  cmd.appendChild(pr);cmd.appendChild(ct);cmd.appendChild(cur);body.appendChild(cmd);
  const outEls=tl.outs.map((o,i)=>{const d=document.createElement("div");d.className="tout"+(i===tl.outs.length-1?" tok":"");d.textContent=o;body.appendChild(d);return d;});
  card.appendChild(bar);card.appendChild(body);t.appendChild(card);
  s.textContent+=`#previewText.motion .termcard{display:inline-block;text-align:left;font:600 .42em "Courier New",monospace;background:#0f1117;border:1px solid rgba(255,255,255,.14);border-radius:.6em;overflow:hidden;color:${state.textColor};white-space:pre;line-height:1.45}#previewText .termbar{display:flex;align-items:center;gap:.4em;padding:.55em .8em;background:#1a1d27}#previewText .termbar i{width:.7em;height:.7em;border-radius:50%;display:inline-block}#previewText .termbar i:nth-child(1){background:#ff5f57}#previewText .termbar i:nth-child(2){background:#febc2e}#previewText .termbar i:nth-child(3){background:#28c840}#previewText .termbar span{margin:0 auto;color:#8a93a3;font-size:.8em}#previewText .termbody{padding:.6em .9em .8em}#previewText .tp,#previewText .tok{color:#4ade80}#previewText .tout{color:#9aa4b2}`;
  const tick=now=>{
    if(state.effect!=="terminal"||!document.body.contains(t))return;
    const el=now-t0-del,q=el<0?0:(loop?(el%dur)/dur:Math.min(el/dur,1));
    ct.textContent=termTyped(tl.cmd,q);
    cur.style.visibility=(q<.40||Math.floor(q*16)%2===0)?"visible":"hidden";
    outEls.forEach((d,i)=>{d.style.visibility=termShown(i,outEls.length,q)?"visible":"hidden";});
    card.style.opacity=String(termEnv(q));
    window.__countRaf=requestAnimationFrame(tick);
  };
  window.__countRaf=requestAnimationFrame(tick);
}
if(state.effect==="rotate"||state.effect==="drop"){
  const rp=rotParse(state.text);
  if(rp.words.length>1){
    t.textContent="";t.appendChild(document.createTextNode(rp.prefix));
    const slot=document.createElement("span");slot.className="rotslot";
    rp.words.forEach((wd,i)=>{const sp=document.createElement("span");sp.className="rotw";sp.textContent=wd;sp.style.animationName="rotW"+i;slot.appendChild(sp);});
    t.appendChild(slot);
    const sg=state.effect==="drop"?-1:1,n=rp.words.length,sP=100/n,tr=sP*.22,pc=x=>(Math.round(x*100)/100)+"%";let kf="";
    for(let i=0;i<n;i++){
      const k=i===0?`0%{opacity:1;transform:translateY(0)}${pc(sP-tr)}{opacity:1;transform:translateY(0)}${pc(sP)}{opacity:0;transform:translateY(${-100*sg}%)}${pc(100-tr)}{opacity:0;transform:translateY(${100*sg}%)}100%{opacity:1;transform:translateY(0)}`
        :`0%,${pc(i*sP-tr)}{opacity:0;transform:translateY(${100*sg}%)}${pc(i*sP)},${pc((i+1)*sP-tr)}{opacity:1;transform:translateY(0)}${pc((i+1)*sP)},100%{opacity:0;transform:translateY(${-100*sg}%)}`;
      kf+=`@keyframes rotW${i}{${k}}`;
    }
    s.textContent+=`#previewText.motion .rotslot{display:inline-grid;overflow:hidden;vertical-align:bottom;line-height:1.25;height:1.25em;text-align:left}#previewText.motion .rotw{grid-area:1/1;white-space:pre;opacity:0;animation-duration:${state.duration}s;animation-timing-function:ease-in-out;animation-delay:${state.delay}s;animation-iteration-count:${$("loopPreview").checked?"infinite":"1"};animation-fill-mode:both}`+kf;
  }
}
if(state.effect==="count"){
  const base=state.text||" ",dur=Math.max(.5,state.duration)*1000,del=state.delay*1000,loop=$("loopPreview").checked,t0=performance.now();
  const tick=now=>{
    if(state.effect!=="count"||!document.body.contains(t))return;
    const el=now-t0-del;
    const q=el<0?0:(loop?(el%dur)/dur:Math.min(el/dur,1));
    t.textContent=countText(base,q);t.style.opacity=String(countEnv(q));
    window.__countRaf=requestAnimationFrame(tick);
  };
  window.__countRaf=requestAnimationFrame(tick);
}
if(state.effect==="flap"){
  const fch=[...(state.text||" ")].slice(0,20);t.textContent="";
  fch.forEach((c,i)=>{const b=document.createElement("b");b.className="flapc";b.textContent=c===" "?"\u00a0":c;b.style.animationDelay=(state.delay+i*(.35*state.duration/Math.max(1,fch.length)))+"s";t.appendChild(b);});
  s.textContent+=`#previewText.motion .flapc{display:inline-block;min-width:.7em;padding:.1em .12em;margin:0 .04em;border-radius:.12em;text-align:center;font-weight:inherit;color:${state.textColor};background:linear-gradient(transparent calc(50% - 1px),rgba(0,0,0,.6) calc(50% - 1px),rgba(0,0,0,.6) calc(50% + 1px),transparent calc(50% + 1px)),#15171e;opacity:0;animation:flapIn ${state.duration}s ease-out ${$("loopPreview").checked?"infinite":"1"} both}@keyframes flapIn{0%{opacity:0;transform:rotateX(-90deg)}12%{opacity:1;transform:rotateX(0)}80%{opacity:1}92%,100%{opacity:0}}`;
}
if(state.effect==="highlight"){
  s.textContent+=`#previewText.motion{position:relative;z-index:0}#previewText.motion::before{content:"";position:absolute;left:-.18em;right:-.18em;top:6%;bottom:6%;background:#facc15;border-radius:.14em;z-index:-1;clip-path:inset(0 100% 0 0);animation:hlSweep ${state.duration}s linear ${state.delay}s ${$("loopPreview").checked?"infinite":"1"} both}@keyframes hlSweep{0%,22%{clip-path:inset(0 100% 0 0)}55%,100%{clip-path:inset(0 0 0 0)}}`;
}
t.removeAttribute("data-text");
if(state.effect==="handwrite"){
  t.style.webkitTextFillColor="";
  const txt=state.text||" ";t.textContent="";
  const hs=document.createElement("span");hs.className="hwt";hs.textContent=txt;t.appendChild(hs);
  const hp=document.createElement("span");hp.className="hwp";hp.setAttribute("aria-hidden","true");t.appendChild(hp);
  s.textContent+=hwPreviewCSS(state.duration,state.delay,[...txt.replace(/\s/g,"")].length);
}
if(FX_PACK.includes(state.effect)){
  t.style.webkitTextFillColor="";
  t.setAttribute("data-text",state.text||" ");
  s.textContent+=fxPreviewCSS(state.effect,state.textColor,state.duration,state.delay,$("loopPreview").checked?"infinite":"1");
}
document.head.appendChild(s);t.classList.add("motion");
}
function bind(id,key,transform=x=>x){$(id).addEventListener("input",e=>{state[key]=transform(e.target.value);syncUI()});$(id).addEventListener("change",e=>{state[key]=transform(e.target.value);syncUI()})}
bind("text","text");bind("size","size");bind("fps","fps");bind("font","font");bind("fontSize","fontSize",Number);bind("weight","weight",Number);bind("spacing","spacing",Number);bind("duration","duration",Number);bind("delay","delay",Number);bind("direction","direction");bind("easing","easing");
function colorBind(color,hex,key){$(color).oninput=()=>{state[key]=$(color).value;$(hex).value=state[key].toUpperCase();apply()};$(hex).onchange=()=>{let v=$(hex).value.trim();if(/^#[0-9a-f]{6}$/i.test(v)){state[key]=v;$(color).value=v;apply()}else status("Use a 6-digit HEX color")}}
colorBind("textColor","textHex","textColor");colorBind("bgColor","bgHex","bgColor");
$("loopPreview").onchange=apply;
$("fontFile").onchange=async e=>{const f=e.target.files[0];if(!f)return;const family="Custom_"+Date.now();const url=URL.createObjectURL(f);const ff=new FontFace(family,`url(${url})`);try{await ff.load();document.fonts.add(ff);customFonts.push({family,name:f.name});state.font=family;populateFonts();$("fontName").textContent=f.name;apply();status("Font loaded ✓")}catch{status("Font could not be loaded")}};
$("play").onclick=()=>{const t=$("previewText");t.classList.remove("motion");void t.offsetWidth;t.classList.add("motion");playing=true;$("play").textContent="❚❚";setTimeout(()=>{playing=false;$("play").textContent="▶"},state.duration*1000)};
$("scrub").oninput=e=>{$("time").textContent=((e.target.value/1000)*state.duration).toFixed(1)+"s / "+state.duration+"s"};
$("reset").onclick=()=>{state={text:"Hello World",size:"512 × 512",fps:"30 FPS",font:"Inter",fontSize:80,weight:800,spacing:-4,duration:2.5,delay:0,direction:"Normal",easing:"Ease In Out",textColor:"#ffffff",bgColor:"#090a10",effect:"pop",transparent:true,fit:true};$("fontName").textContent="No custom font selected";syncUI();status("Reset ✓")};
$("openPanel").onclick=()=>$("panel").classList.toggle("open");
$("fit").onchange=e=>{state.fit=e.target.checked;apply()};
function updateWebmExportAvailability(){
  const unsupported=!!state.transparent && $("tgType").value==="Emoji";
  $("tgExport").disabled=unsupported;
  $("webmExport").disabled=!!state.transparent || unsupported;
  $("webmTransparentWarn").style.display=state.transparent?"":"none";
}
$("tgType").addEventListener("change",updateWebmExportAvailability);
$("tgType").addEventListener("change",()=>{if($("tgType").value==="Telegram Sticker"&&!state.transparent&&(!state.bgTheme||state.bgTheme==="none")){state.transparent=true;$("transparency").value="Transparent";apply();updateWebmExportAvailability()}});
["tgType","size"].forEach(id=>{const el=$(id);if(el)el.addEventListener("change",refreshPreviewSize)});
$("transparency").onchange=e=>{state.transparent=e.target.value==="Transparent";apply();updateWebmExportAvailability()};
updateWebmExportAvailability();
$("check").onclick=()=>{let msg=[];if(state.transparent&&$("tgType").value==="Emoji")msg.push("Shaffof animatsiya emoji formatida qo‘llanmaydi");if($("tgType").value==="Telegram Sticker"&&state.size!=="512 × 512")msg.push("sticker will be exported at 512×512");if($("tgType").value==="Emoji"&&state.size!=="100 × 100")msg.push("emoji will be exported at 100×100");if(state.duration>3)msg.push("duration will be limited to 3s");status(msg.length?"⚠ "+msg.join(" • "):"✓ Ready for Telegram")};
$("tgPreview").onclick=()=>{$("play").click();status("Telegram preview ready ✓")};

// Umumiy effekt chizuvchi: Motion eksporti va Font (animatsiyali harf) shuni ishlatadi.
// state: {text,effect,font,fontSize,weight,textColor,bgColor,transparent,fsMul?}
function mlDrawEffectFrame(ctx,w,h,FS,p,state){
  ctx.clearRect(0,0,w,h);
  if(!state.transparent){ctx.fillStyle=state.bgColor;ctx.fillRect(0,0,w,h)}
  if(!state.transparent&&state.bgTheme&&state.bgTheme!=="none"&&window.mlBgThemes){ctx.save();const ts=h/100;ctx.scale(ts,ts);window.mlBgThemes.draw(ctx,state.bgTheme,w/ts,100,p);ctx.restore()}
  ctx.save();
  ctx.translate(w/2,h/2);
  ctx.textAlign="center";
  ctx.textBaseline="middle";
  ctx.fillStyle=state.textColor;
  ctx.font=`${state.weight} ${FS}px "${state.font}",Arial,sans-serif`;
  let x=0,y=0,alpha=1,scale=1,rotation=0,checkEnv=1,checkProg=0,hlEnv=1,hlProg=0,drawText=state.text||" ",skipGen=false;
  const wave=Math.sin(p*Math.PI*2);
  const ping=Math.sin(p*Math.PI);
  switch(state.effect){
    case"pop":scale=.72+.33*Math.min(p*2,1)*Math.sin(Math.min(p*2,1)*Math.PI/2);alpha=Math.min(p*5,1);break;
    case"slide":x=(p<.3?-w*.18*(1-p/.3):p>.7?w*.18*((p-.7)/.3):0);alpha=p<.3?p/.3:p>.7?(1-p)/.3:1;break;
    case"neon":alpha=.72+.28*(.5+.5*wave);ctx.shadowColor=state.textColor;ctx.shadowBlur=10+18*(.5+.5*wave);break;
    case"glitch":x=(Math.sin(p*Math.PI*18)>0.75?5:-5);y=(Math.sin(p*Math.PI*27)>0.82?-3:0);break;
    case"heart":scale=1+.13*Math.max(0,Math.sin(p*Math.PI*4));break;
    case"reveal":alpha=p<.25?p/.25:p>.75?(1-p)/.25:1; x=(p<.25?-w*.12*(1-p/.25):p>.75?w*.12*((p-.75)/.25):0);break;
    case"type":alpha=Math.min(1,p*3);break;
    case"rainbow":{
      const shift=(p*360)%360;
      const g=ctx.createLinearGradient(-w*.45,0,w*.45,0);
      const stops=[[0,`hsl(${shift},100%,68%)`],[.16,`hsl(${(shift+60)%360},100%,68%)`],[.33,`hsl(${(shift+120)%360},100%,68%)`],[.5,`hsl(${(shift+180)%360},100%,68%)`],[.66,`hsl(${(shift+240)%360},100%,68%)`],[.83,`hsl(${(shift+300)%360},100%,68%)`],[1,`hsl(${shift},100%,68%)`]];
      stops.forEach(([at,c])=>g.addColorStop(at,c));
      ctx.fillStyle=g;
      break;
    }
    case"blur":alpha=Math.sin(Math.min(p,1)*Math.PI);ctx.filter=`blur(${Math.max(0,10*(1-p))}px)`;break;
    case"elastic":scale=.2+.8*Math.sin(Math.min(1,p*1.25)*Math.PI/2);break;
    case"masked":x=-w*.10+Math.sin(p*Math.PI)*w*.10;alpha=.2+.8*Math.sin(p*Math.PI);break;
    case"threeD":rotation=wave*.08;ctx.shadowColor="#7c4dff";ctx.shadowBlur=22;break;
    case"ghost":y=8*wave;alpha=.2+.8*Math.sin(p*Math.PI);ctx.filter=`blur(${2*(1-alpha)}px)`;break;
    case"shine":{
      // Type the text first, then run ONE narrow, diagonal, glossy white reflection over all letters.
      const typeEnd=.56;
      const fullText=state.text||" ";
      if(p < typeEnd){
        const revealP=Math.max(0,Math.min(1,p/typeEnd));
        ctx.save();
        ctx.beginPath();
        ctx.rect(-w*.52,-h*.28,w*1.04*revealP,h*.56);
        ctx.clip();
        ctx.fillStyle=state.textColor;
        ctx.fillText(fullText,x,y);
        ctx.restore();
      }else{
        const sweepP=Math.max(0,Math.min(1,(p-typeEnd)/(1-typeEnd)));
        // Base text.
        ctx.fillStyle=state.textColor;
        ctx.fillText(fullText,x,y);

        // Clip the shine to the already-painted letters.
        ctx.save();
        ctx.globalCompositeOperation="source-atop";
        const sx=-w*.62+sweepP*w*1.24;
        const band=w*.075;
        const glow=ctx.createLinearGradient(sx-band*2.6,-h*.38,sx+band*2.6,h*.38);
        glow.addColorStop(0,"rgba(255,255,255,0)");
        glow.addColorStop(.38,"rgba(255,255,255,0)");
        glow.addColorStop(.48,"rgba(255,255,255,.28)");
        glow.addColorStop(.50,"rgba(255,255,255,.72)");
        glow.addColorStop(.52,"rgba(255,255,255,.28)");
        glow.addColorStop(.62,"rgba(255,255,255,0)");
        glow.addColorStop(1,"rgba(255,255,255,0)");
        ctx.fillStyle=glow;
        ctx.shadowColor="rgba(255,255,255,.95)";
        ctx.shadowBlur=w*.025;
        ctx.fillRect(-w*.7,-h*.45,w*1.4,h*.9);

        // Thin, very bright diagonal core — the actual glossy flash.
        const core=ctx.createLinearGradient(sx-band*.55,-h*.34,sx+band*.55,h*.34);
        core.addColorStop(0,"rgba(255,255,255,0)");
        core.addColorStop(.43,"rgba(255,255,255,.25)");
        core.addColorStop(.49,"rgba(255,255,255,.95)");
        core.addColorStop(.50,"#ffffff");
        core.addColorStop(.51,"rgba(255,255,255,.95)");
        core.addColorStop(.57,"rgba(255,255,255,.25)");
        core.addColorStop(1,"rgba(255,255,255,0)");
        ctx.fillStyle=core;
        ctx.shadowColor="#ffffff";
        ctx.shadowBlur=w*.035;
        ctx.fillRect(-w*.7,-h*.45,w*1.4,h*.9);
        ctx.restore();
      }
      break;
    }
    case"aurora":{
      const shift=(p*140)%360;
      const g=ctx.createLinearGradient(-w*.5,0,w*.5,0);
      g.addColorStop(0,`hsl(${(shift+250)%360},100%,70%)`);
      g.addColorStop(.35,`hsl(${(shift+160)%360},100%,70%)`);
      g.addColorStop(.7,`hsl(${(shift+80)%360},100%,70%)`);
      g.addColorStop(1,`hsl(${shift},100%,70%)`);
      ctx.fillStyle=g;
      break;
    }
    case"spotlight":ctx.filter=`brightness(${.65+.75*Math.sin(p*Math.PI)})`;break;
    case"breathe":scale=1+.04*wave;break;
    case"terminal":{drawTerminal(ctx,termParse(state.text),w,h,state.fontSize,p,state.textColor);alpha=1;skipGen=true;break;}
    case"fire":case"ice":case"metal":{drawPremium(ctx,state.effect,state.text,w,FS,p,state.textColor);alpha=1;skipGen=true;break;}
    case"candy":case"sweet":case"disco":case"liquid":case"frozen":case"frost":case"foil":case"winter":{drawFx(ctx,state.effect,state.text,w,FS,p,state.textColor);alpha=1;skipGen=true;break;}
    case"handwrite":{drawHandwrite(ctx,state.text,w,FS,p,state.textColor);alpha=1;skipGen=true;break;}
    case"blueprint":{drawBlueprint(ctx,state.text,w,FS,p,state.textColor);alpha=1;skipGen=true;break;}
    case"domino":{drawDomino(ctx,state.text,w,FS,p,state.textColor);alpha=1;skipGen=true;break;}
    case"zipper":{drawZipper(ctx,state.text,w,FS,p,state.textColor);alpha=1;skipGen=true;break;}
    case"popriot":{drawPopRiot(ctx,state.text,w,FS,p,state.textColor);alpha=1;skipGen=true;break;}
    case"pewpew":{drawPewPew(ctx,state.text,w,FS,p,state.textColor);alpha=1;skipGen=true;break;}
    case"lines":{drawLines(ctx,linesParse(state.text),w,h,FS,p,state.textColor,`"${state.font}",Arial,sans-serif`,state.weight);alpha=1;skipGen=true;break;}
    case"weight":{const wt=Math.round(100+800*(.5-.5*Math.cos(p*Math.PI*2)));ctx.font=`${wt} ${FS}px "Inter",Arial,sans-serif`;break;}
    case"ghostfloat":{drawGhostText(ctx,state.text,w,FS,p,state.textColor);alpha=1;skipGen=true;break;}
    case"rotate":case"drop":{const rp=rotParse(state.text);if(rp.words.length>1){drawRotate(ctx,rp,w,FS,p,state.textColor,state.effect==="drop"?-1:1);alpha=1;skipGen=true;}break;}
    case"count":{const fw=ctx.measureText(state.text||" ").width;drawText=countText(state.text,p);alpha=countEnv(p);ctx.textAlign="left";x=-fw/2;break;}
    case"flap":{drawFlapBoard(ctx,state.text,w,FS,p,state.textColor);alpha=1;break;}
    case"highlight":{hlEnv=p<.1?p/.1:p>.9?(1-p)/.1:1;hlProg=Math.max(0,Math.min(1,(p-.22)/.33));alpha=hlEnv;drawHighlightBar(ctx,x,y,ctx.measureText(state.text||" ").width,FS,hlProg,hlEnv);break;}
    case"check":checkEnv=p<.12?p/.12:p>.88?(1-p)/.12:1;checkProg=Math.max(0,Math.min(1,(p-.30)/.40));alpha=checkEnv*(1-.35*checkProg);break;
  }
  ctx.globalAlpha=Math.max(0,Math.min(1,alpha));
  ctx.rotate(rotation);
  ctx.scale(scale,scale);
  if(state.effect!=="shine"&&state.effect!=="flap"&&!skipGen){
    ctx.fillText(drawText,x,y);
    if(state.effect==="highlight"){drawHighlightText(ctx,state.text||" ",x,y,ctx.measureText(state.text||" ").width,FS,hlProg);}
    if(state.effect==="check"){drawCheckStrike(ctx,x,y,ctx.measureText(state.text||" ").width,FS,checkProg,checkEnv);}
  }
  ctx.restore();
}
// Telegram stikerida orqa fon bo‘lmasligi kerak: «Background» tanlangan bo‘lsa ham stiker eksporti doim shaffof chiqadi.
async function exportWebM(telegram=false,returnBlob=false,opts=null){
  const noTheme=!state.bgTheme||state.bgTheme==="none";   // mavzuli fon tanlangan bo‘lsa, u ataylab fon bilan chiqadi
  const forceT=telegram&&!opts&&noTheme&&$("tgType").value==="Telegram Sticker"&&!state.transparent;
  const prevT=state.transparent;
  if(forceT)state.transparent=true;
  try{return await exportWebM_core(telegram,returnBlob,opts)}finally{state.transparent=prevT}
}
async function exportWebM_core(telegram=false,returnBlob=false,opts=null){
const st=Object.assign({},state); // eksport boshidagi holat: render paytida matn/effekt o‘zgarsa ham animatsiyalar aralashmaydi
const grid=opts&&opts.grid||null;
try{await document.fonts.load(`${st.weight} 64px "${st.font}"`)}catch(e){}
const tgMode=$("tgType").value;
if(!grid && st.transparent && tgMode==="Emoji"){status("Shaffof VP9 eksporti faqat 512×512 video sticker uchun");return null}
const w=grid?grid.cols*100:(telegram?(tgMode==="Emoji"?100:512):parseInt(st.size));
const h=grid?grid.rows*100:w;
const canvas=document.createElement("canvas");canvas.width=w;canvas.height=h;
const ctx=canvas.getContext("2d",{alpha:true});
const fps=Math.min(parseInt(st.fps)||30,30);
// Matn o‘lchami: oddiy rejimda eski qoida; grid rejimida kenglikka avto-moslash (yoki slayder).
let FS=Math.min(st.fontSize,w*.16);
if(grid){
  if(grid.autoFit){
    const mctx=document.createElement("canvas").getContext("2d");
    mctx.font=`${st.weight} 100px "${st.font}",Arial,sans-serif`;
    const mw=Math.max(1,...String(st.text||" ").split("|").map(t=>mctx.measureText(t.trim()||" ").width));
    FS=Math.max(10,Math.min(100*w*.86/mw,h*.78));
  }else FS=st.fontSize;
}
const duration=telegram?Math.min(st.duration,3):st.duration;
const useServer=grid?true:st.transparent; // faqat shaffof fon serverda; rangli fon brauzerda (tez)
if(!useServer && (!window.MediaRecorder||!canvas.captureStream)){status("This browser cannot create Telegram WebM stickers");return null}
const mimeCandidates=[
  "video/webm;codecs=vp9",
  "video/webm;codecs=vp9,opus"
];
const mime=window.MediaRecorder?mimeCandidates.find(x=>MediaRecorder.isTypeSupported(x)):null;
if(!useServer && !mime){status("VP9 WebM is not supported in this browser. Use Chrome/Telegram WebView.");return null}
const stream=useServer?null:canvas.captureStream(fps);
const rec=useServer?null:new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:450000});
const chunks=[];
return await new Promise(async (resolve)=>{
function drawFrame(p){mlDrawEffectFrame(ctx,w,h,FS,p,st);drawSideEmoji(ctx,w,h,FS,p,st)}


// ===== Grid: katta kadrni 100×100 bo‘laklarga kesib, har birini shaffof VP9 WEBM qilish =====
if(grid){
  const gs=m=>{status(m);if(grid.onStatus)grid.onStatus(m)};
  const initData=window.mlTelegramInitData();
  if(!initData){gs("Emoji eksporti uchun MotionLab'ni Telegram ichidan oching");resolve(null);return;}
  const T=100,nF=Math.max(2,Math.min(90,Math.ceil(duration*30))),total=grid.cols*grid.rows;
  const tileFrames=Array.from({length:total},()=>[]);
  const tc=document.createElement("canvas");tc.width=T;tc.height=T;
  const tx=tc.getContext("2d",{alpha:true,willReadFrequently:false});
  try{
    for(let i=0;i<nF;i++){
      drawFrame(i/nF);
      for(let t=0;t<total;t++){
        const cx=(t%grid.cols)*T,cy=Math.floor(t/grid.cols)*T;
        tx.clearRect(0,0,T,T);tx.drawImage(canvas,cx,cy,T,T,0,0,T,T);
        tileFrames[t].push(await new Promise((ok,no)=>tc.toBlob(b=>b?ok(b):no(new Error("PNG kadr yaratilmadi")),"image/png")));
      }
      if(i%6===0)gs(`Kadrlar kesilmoqda… ${Math.round((i+1)/nF*100)}%`);
    }
    const out=new Array(total);let done=0,next=0;
    const worker=async()=>{
      while(true){
        const t=next++;if(t>=total)return;
        const form=new FormData();
        form.append("fps","30");form.append("frameCount",String(nF));form.append("size",String(T));
        tileFrames[t].forEach((b,i)=>form.append("frames",b,`frame_${String(i).padStart(3,"0")}.png`));
        tileFrames[t]=null;
        const ctl=new AbortController(),tmo=setTimeout(()=>ctl.abort(),100000);
        let res;
        try{res=await window.mlFetch("/api/render/transparent-webm",{method:"POST",body:form,signal:ctl.signal});}
        catch(fe){throw new Error(fe&&fe.name==="AbortError"?"Server 100 soniyada javob bermadi":(fe&&fe.message)||"Serverga ulanib bo‘lmadi");}
        finally{clearTimeout(tmo);}
        if(!res.ok){const err=await res.json().catch(()=>({}));throw new Error(`${t+1}-bo‘lak: ${err.detail||"Server xatosi "+res.status}`)}
        const blob=await res.blob();
        if(!blob.size)throw new Error(`${t+1}-bo‘lak: server bo‘sh WEBM qaytardi`);
        out[t]=blob;done++;gs(`Serverda tayyorlanmoqda… ${done}/${total}`);
      }
    };
    await Promise.all([worker(),worker()]);
    resolve(out);return;
  }catch(err){gs("Grid eksport xatosi: "+err.message);resolve(null);return;}
}

// Transparent export uses server-side FFmpeg/libvpx-vp9. Browser MediaRecorder
// is intentionally used only for opaque backgrounds because alpha is unreliable.
if(useServer){
  if(!telegram){ status("Shaffof VP9 eksporti Telegram video sticker rejimida ishlaydi"); resolve(null); return; }
  const initData=window.mlTelegramInitData();
  if(!initData){ status("Telegram sticker eksporti uchun MotionLab'ni Telegram ichidan oching"); resolve(null); return; }
  const alphaFrames=Math.max(2,Math.min(90,Math.ceil(duration*30)));
  const form=new FormData();
  form.append("initData",initData);
  form.append("fps","30");
  form.append("frameCount",String(alphaFrames));
  try{
    for(let i=0;i<alphaFrames;i++){
      drawFrame(i/alphaFrames);
      const frameBlob=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error("PNG kadr yaratilmadi")),"image/png"));
      form.append("frames",frameBlob,`frame_${String(i).padStart(3,"0")}.png`);
    }
    status("Serverda tayyorlanmoqda…");
    const ctl=new AbortController();const tmo=setTimeout(()=>ctl.abort(),100000);
    let res;
    try{res=await window.mlFetch("/api/render/transparent-webm",{method:"POST",body:form,signal:ctl.signal});}
    catch(fe){throw new Error(fe&&fe.name==="AbortError"?"Server 100 soniyada javob bermadi":(fe&&fe.message)||"Serverga ulanib bo‘lmadi");}
    finally{clearTimeout(tmo);}
    if(!res.ok){const err=await res.json().catch(()=>({}));throw new Error(err.detail||`Server xatosi: ${res.status}`)}
    const blob=await res.blob();
    if(!blob.size)throw new Error("Server bo‘sh WEBM qaytardi");
    if(returnBlob){status("Sticker tayyor ✓");resolve(blob);return;}
    const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="motionlab-transparent.webm";a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);
    status(st.transparent?"Shaffof WebM yuklandi ✓":"Telegram WebM yuklandi ✓");resolve(blob);return;
  }catch(err){status("Eksport xatosi: "+err.message);resolve(null);return;}
}

// MediaRecorder handlers are attached only after the alpha-render branch has returned.
rec.ondataavailable=e=>e.data.size&&chunks.push(e.data);
rec.onstop=()=>{
  stream.getTracks().forEach(t=>t.stop());
  const blob=new Blob(chunks,{type:mime});
  if(returnBlob){resolve(blob);return}
  const a=document.createElement("a");
  a.href=URL.createObjectURL(blob);
  a.download=telegram?"motionlab-telegram.webm":"motionlab.webm";
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  status(telegram?"Telegram WebM exported ✓":"WebM exported ✓");
  resolve(blob);
};
// Paint the first frame before recording so Telegram never receives a blank/static first frame.
drawFrame(0);
rec.start();
const start=performance.now();
function draw(now){
  const p=Math.min((now-start)/1000/duration,1);
  drawFrame(p);
  if(p<1)requestAnimationFrame(draw);else setTimeout(()=>rec.stop(),80);
}
requestAnimationFrame(draw);
});
}
$("tgExport").onclick=()=>exportWebM(true);$("webmExport").onclick=()=>exportWebM(false);
const BACKEND_URL=window.ML_BACKEND_URL;
let packStickers=[];

function renderPackList(){
  const box=$("packList");
  if(!packStickers.length){
    box.innerHTML='';
    return;
  }
  box.innerHTML=packStickers.map((s,i)=>
    `<span class="packitem">${i+1}. ${s.name} · ${Math.round(s.blob.size/1024)} KB</span>`
  ).join("");
}

$("addStickerToPack").onclick=async()=>{
  if($("tgType").value!=="Telegram Sticker"){
    status("Select Telegram Sticker first");
    return;
  }
  const btn=$("addStickerToPack");
  btn.disabled=true;
  status("Rendering "+(effects.find(e=>e[2]===state.effect)?.[1]||state.effect)+" animation…");
  try{
    const blob=await exportWebM(true,true);
    if(!blob)return;
    if(blob.size>256*1024){
      status("Sticker is over 256 KB — reduce text/effect complexity");
      return;
    }
    packStickers.push({
      blob,
      name:(state.text||"Sticker").slice(0,24).replace(/\s+/g," "),
      effect:state.effect
    });
    renderPackList();
    status(`Sticker ${packStickers.length} added · ${state.effect} ✓`);
  }catch(err){
    console.error(err);
    status("Could not create sticker");
  }finally{
    btn.disabled=false;
  }
};

$("createStickerPack").onclick=async()=>{
  if($("addStickerToPack").disabled){
    status("Sticker tayyorlanmoqda, kuting…");
    return;
  }
  if(!packStickers.length){
    status("Avval ＋ Add ni bosing");
    return;
  }
  const tg=window.Telegram&&window.Telegram.WebApp;
  const initData=tg?.initData||"";
  if(!initData){
    status("Open MotionLab from Telegram first");
    return;
  }

  const title=$("packTitle").value.trim();
  const packName=$("packName").value.trim();
  const emoji=($("packEmoji").value.trim()||"✨").slice(0,2);
  if(!title){status("Enter a pack title");return}
  if(!packName){status("Enter a pack name");return}

  const btn=$("createStickerPack");
  btn.disabled=true;
  btn.textContent="Creating…";

  try{
    const form=new FormData();
    form.append("title",title);
    form.append("pack_name",packName);
    form.append("emoji",emoji);
    packStickers.forEach((s,i)=>{
      form.append("stickers",s.blob,`motionlab_${i+1}.webm`);
    });

    const res=await fetch(BACKEND_URL+"/api/create-sticker-pack",{
      method:"POST",
      headers:{"X-Telegram-Init-Data":initData},
      body:form
    });
    const data=await res.json().catch(()=>({}));
    if(!res.ok)throw new Error(data.detail||data.message||"Server error");

    status("Sticker Pack created ✓");
    if(data.pack_url){
      if(tg?.openTelegramLink)tg.openTelegramLink(data.pack_url);
      else window.open(data.pack_url,"_blank");
    }
  }catch(err){
    console.error(err);
    status("Pack error: "+err.message);
  }finally{
    btn.disabled=false;
    btn.textContent="To‘plam yaratish";
  }
};

renderPackList();

populateFonts();syncUI();
try{if(window.Telegram?.WebApp){Telegram.WebApp.ready();Telegram.WebApp.expand()}}catch(e){console.warn(e)}

// ---- Server holatini tekshirish + shrift oldindan yuklash ----
if(document.fonts&&document.fonts.load){try{document.fonts.load('100 40px "Inter"');document.fonts.load('900 40px "Inter"');}catch(e){}}
(function(){
  var el=document.getElementById("srvState");
  if(!el||!window.mlBackendReady)return;
  var c=new AbortController();setTimeout(function(){c.abort()},25000);
  el.textContent="Server tekshirilmoqda…";
  fetch(window.ML_BACKEND_URL+"/health",{signal:c.signal}).then(function(r){return r.json()}).then(function(d){
    var bad=[];
    if(!d.telegram_configured)bad.push("BOT_TOKEN kiritilmagan");
    if(!d.ffmpeg)bad.push("ffmpeg yo‘q (main.py/Dockerfile yangilanmagan bo‘lishi mumkin)");
    el.textContent=bad.length?"⚠ Server: "+bad.join("; "):"✓ Server tayyor";
    el.style.color=bad.length?"#ff8a8a":"#7ddc9a";
  }).catch(function(){el.textContent="⚠ Server bilan aloqa yo‘q (manzil yoki ALLOWED_ORIGINS)";el.style.color="#ff8a8a";});
})();
