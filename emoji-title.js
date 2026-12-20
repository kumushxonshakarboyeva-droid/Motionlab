// Emoji menyusi, 2-ustun: Emoji Title (matn -> harf/so'z bo'yicha emoji to'plami)
(function(){
  var textInput = document.getElementById('title-text');
  var splitMode = document.getElementById('title-splitMode');
  var fontSelect = document.getElementById('title-font');
  var colorInput = document.getElementById('title-color');
  var colorHex = document.getElementById('title-colorHex');
  var bgMode = document.getElementById('title-bgMode');
  var bgColorField = document.getElementById('title-bgColorField');
  var bgColorInput = document.getElementById('title-bgColor');
  var bgColorHex = document.getElementById('title-bgColorHex');
  var generateBtn = document.getElementById('title-generateBtn');
  var previewEl = document.getElementById('title-preview');
  var addAllBtn = document.getElementById('title-addAllBtn');
  var statusEl = document.getElementById('title-status');

  var tileBlobs = [];

  // === «Butun matn bo\u2018ylab» rejimi: ibora bitta keng tasvir sifatida chiziladi (shakl, to\u2018ldirish, soya,
  // harakat va particle BUTUN matn bo\u2018ylab uzluksiz), so\u2018ng 100x100 kataklarga kesiladi. Eski rejimlar o\u2018zgarmagan. ===
  var stripOpt = document.createElement('option');
  stripOpt.value = 'strip'; stripOpt.textContent = 'Butun matn (uzluksiz)';
  splitMode.appendChild(stripOpt);
  splitMode.value = 'strip';
  var splitField = splitMode.closest('.field'); if (splitField) splitField.style.display = 'none';
  var stripField = document.createElement('div');
  stripField.className = 'field'; stripField.style.cssText = 'grid-column:1/-1;display:none';
  stripField.innerHTML = '<label>Katak soni (har bir ibora uchun)</label><select id="title-stripN"><option value="auto">Avto (matn uzunligiga qarab)</option>' +
    [2,3,4,5,6,7,8].map(function(n){ return '<option value="'+n+'">'+n+' ta katak</option>'; }).join('') +
    '</select><div class="hint" style="margin:6px 0 0">Bir nechta ibora uchun «|» bilan ajrating: <b>Rahmat | Xayr | Muhim</b>. Har bir ibora o\u2018z kataklarini oladi, shakl va effekt butun ibora bo\u2018ylab davom etadi.</div>';
  splitMode.parentNode.insertAdjacentElement('afterend', stripField);
  // === Shrift tanlash: kartalar (har biri matnni o\u2018z shriftida ko\u2018rsatadi). Select ID bilan joyida, yashirin. ===
  (function(){
    var extra = [['Inter','Inter'],["'Dancing Script'",'Dancing Script'],['Caveat','Caveat'],['Kalam','Kalam'],["'Marck Script'",'Marck Script'],['Yesteryear','Yesteryear'],["'Mea Culpa'",'Mea Culpa'],["'Give You Glory'",'Give You Glory'],
      ['Arial','Arial'],['Georgia','Georgia'],["'Comic Sans MS'",'Comic'],['Monaco, monospace','Monaco'],["'Space Grotesk'",'Grotesk'],["'Press Start 2P'",'Arcade'],["'Shantell Sans'",'Shantell'],['Nabla','Nabla'],["'Bitcount Prop Single'",'Bitcount'],['Mogra','Mogra'],["'Train One'",'Train'],["'Big Shoulders Display'",'Big Shoulders'],['Orbitron','Orbitron']];
    extra.forEach(function(f){
      if (Array.prototype.some.call(fontSelect.options, function(o){ return o.value === f[0]; })) return;
      var o = document.createElement('option'); o.value = f[0]; o.textContent = f[1]; o.style.fontFamily = f[0]; fontSelect.appendChild(o);
    });
    var fld = fontSelect.closest('.field'); if (fld) fld.style.gridColumn = '1 / -1';
    var css = document.createElement('style');
    css.textContent = '#title-fontPick{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin-top:6px;max-height:300px;overflow:auto;padding:2px}' +
      '#title-fontPick button{display:flex;flex-direction:column;align-items:flex-start;gap:2px;padding:10px 12px;border-radius:12px;border:1px solid var(--line,#2a2d3a);background:#12141c;color:#fff;text-align:left;min-height:62px;overflow:hidden}' +
      '#title-fontPick button .fs{font-size:22px;line-height:1.15;white-space:nowrap;max-width:100%;overflow:hidden;text-overflow:ellipsis}#title-fontPick button .fn{font-size:11px;opacity:.6}' +
      '#title-fontPick button.on{background:rgba(125,92,255,.28);border-color:#8a6cff}';
    document.head.appendChild(css);
    var box = document.createElement('div'); box.id = 'title-fontPick';
    function sample(){ var t = (textInput.value || '').replace(/\|/g, ' ').trim(); return (t || 'Aa Bb').slice(0, 14); }
    Array.prototype.forEach.call(fontSelect.options, function(o){
      var b = document.createElement('button'); b.type = 'button'; b.dataset.v = o.value;
      b.innerHTML = '<span class="fs" style="font-family:' + o.value + ',sans-serif;font-weight:700"></span><span class="fn">' + o.textContent + '</span>';
      b.addEventListener('click', function(){ fontSelect.value = o.value; fontSelect.dispatchEvent(new Event('input', {bubbles:true})); fontSelect.dispatchEvent(new Event('change', {bubbles:true})); });
      box.appendChild(b);
    });
    function sync(){
      var smp = sample();
      Array.prototype.forEach.call(box.children, function(b){ b.classList.toggle('on', b.dataset.v === fontSelect.value); b.querySelector('.fs').textContent = smp; });
    }
    fontSelect.style.display = 'none'; fontSelect.insertAdjacentElement('afterend', box);
    fontSelect.addEventListener('change', sync); textInput.addEventListener('input', sync); sync();
    document.addEventListener('ml:font-sync', sync);
    window.mlTitleFontSync = sync;
  })();
  function syncStripField(){ stripField.style.display = splitMode.value === 'strip' ? '' : 'none'; }
  splitMode.addEventListener('change', syncStripField); syncStripField();

  function status(msg, keep){
    statusEl.textContent = msg;
    statusEl.classList.add('show');
    clearTimeout(status.t);
    if (!keep) status.t = setTimeout(function(){ statusEl.classList.remove('show'); }, 2500);
  }

  colorInput.addEventListener('input', function(){ colorHex.value = colorInput.value; });
  colorHex.addEventListener('change', function(){ if (/^#[0-9A-Fa-f]{6}$/.test(colorHex.value)) colorInput.value = colorHex.value; });
  bgColorInput.addEventListener('input', function(){ bgColorHex.value = bgColorInput.value; });
  bgColorHex.addEventListener('change', function(){ if (/^#[0-9A-Fa-f]{6}$/.test(bgColorHex.value)) bgColorInput.value = bgColorHex.value; });
  bgMode.addEventListener('change', function(){ bgColorField.style.display = (bgMode.value === 'color') ? '' : 'none'; });


  // === Matn effektlari (Font bo'limidagidek): to'ldirish, soya, shakl, preset, chat ko'rinishi ===
  var FXIDS = ['title-font','title-color','title-colorHex','title-bgMode','title-bgColor','title-bgColorHex',
    'title-fillType','title-dir','title-color2','title-shOn','title-shBlur','title-shX','title-shY','title-shColor','title-shapeType','title-shapeColor',
    'title-motion','title-speed','title-particle','title-partSize','title-alive'];
  FXIDS.push('title-stripN','title-dur','title-sfType','title-sfColor2','title-sfDir','title-sfSpeed','title-scrollDir','title-bgFx','title-bgTheme');
  var fxHost = document.getElementById('titleFx');
  function fxSel(id, opts){ return '<select id="'+id+'">'+opts.map(function(o){ return '<option value="'+o[0]+'">'+o[1]+'</option>'; }).join('')+'</select>'; }
  function fxRange(id, label, min, max, val){ return '<div class="field"><label>'+label+' <span id="'+id+'V" style="opacity:.6">'+val+'</span></label><input type="range" id="'+id+'" min="'+min+'" max="'+max+'" value="'+val+'" style="width:100%"></div>'; }
  function fxSec(k, html){ return '<div class="fx-sec" data-sec="'+k+'">'+html+'</div>'; }
  if (fxHost) fxHost.innerHTML =
    fxSec('bgtheme', '<div class="field"><label>Mavzuli fon (butun matn ostida)</label><select id="title-bgTheme" style="display:none"><option value="none">Yo\u2018q</option></select><div id="title-themeList"></div><div class="hint" style="margin:8px 0 0">Fonni bosing: fon, shrift va matn rangi birdan o\u2018rnatiladi. Qayta bossangiz fon o\u2018chadi. Animatsiyali fonlar (qor, chiroqlar) video emoji bo\u2018ladi.</div></div>')+
    fxSec('styles', '<div class="field"><label>Mavzuli uslublar (so\u2018zga mos tayyor effektlar)</label><div id="title-styleList" class="ml-chips"></div><div class="hint" style="margin:8px 0 0">Uslubni bosing: shrift, rang, shakl, fon va harakat birdan o\u2018rnatiladi. Keyin Shakl, Rang va Harakat tablarida o\u2018zgartirishingiz mumkin.</div></div>')+
    fxSec('fill',
      '<div class="row"><div class="field"><label>To\u2018ldirish turi</label>'+fxSel('title-fillType',[['solid','Solid'],['gradient','Gradient'],['rainbow','Rainbow']])+'</div>'+
      '<div class="field" id="title-dirField" style="display:none"><label>Yo\u2018nalish</label>'+fxSel('title-dir',[['down','\u2193 Pastga'],['up','\u2191 Tepaga'],['right','\u2192 O\u2018ngga'],['left','\u2190 Chapga'],['dr','\u2198 Diagonal'],['ur','\u2197 Diagonal']])+'</div></div>'+
      '<div class="row" id="title-grad2Row" style="display:none"><div class="field"><label>2-rang</label><div class="color"><input type="color" id="title-color2" value="#ff4fa3"></div></div>'+
      '<div class="field"><label>&nbsp;</label><button type="button" class="btn" id="title-swap" style="width:100%;height:40px">\u21C4 Almashtirish</button></div></div>')+
    fxSec('shadow',
      '<div class="field"><label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="title-shOn"> \uD83C\uDF11 Soya</label></div>'+
      '<div id="title-shBox" style="display:none">'+fxRange('title-shBlur','Xiralik (blur)',0,12,3)+fxRange('title-shX','Gorizontal siljish',-8,8,2)+fxRange('title-shY','Vertikal siljish',-8,8,2)+
      '<div class="field"><label>Soya rangi</label><div class="color"><input type="color" id="title-shColor" value="#000000"></div></div></div>')+
    fxSec('shape',
      '<div class="field"><label>Tayyor ranglar</label><div id="title-presetColors" class="ml-chips"></div></div>'+
      '<div class="row"><div class="field"><label>Matn ortidagi shakl</label>'+fxSel('title-shapeType',[['none','Fonsiz (matn)'],['square','Kvadrat'],['rounded','Yumaloq burchak'],['circle','Doira'],['octagon','Sakkizburchak'],['oval','Oval'],['rect','To\u2018rtburchak'],['hex','Olti burchak'],['slant','Qiyshiq'],['tag','Yorliq'],['ribbon','Lenta']])+'</div>'+
      '<div class="field" id="title-shapeColorField" style="display:none"><label>Shakl rangi</label><div class="color"><input type="color" id="title-shapeColor" value="#7d5cff"></div></div></div>'+
      '<div id="title-sfBox" style="display:none"><div class="field"><label>Orqa fon (shakl ichi)</label>'+fxSel('title-sfType',[['solid','Solid'],['gradient','Gradient'],['rainbow','Rainbow']])+'</div>'+
      '<div class="field" id="title-sfC2Field" style="display:none"><label>2-rang</label><div class="color"><input type="color" id="title-sfColor2" value="#ff4fa3"></div></div>'+
      '<div id="title-sfMoveBox" style="display:none"><div class="field"><label>Yo\u2018nalish</label>'+fxSel('title-sfDir',[['right','\u2192 O\u2018ngga'],['left','\u2190 Chapga'],['up','\u2191 Tepaga'],['down','\u2193 Pastga'],['rotate','\u27F3 Aylanma'],['rotateL','\u27F2 Aylanma 2'],['pingV','\u2195 Tepa-Past'],['pingH','\u2194 O\u2018ng-Chap'],['none','\uD83D\uDEAB Qotib turadi']])+'</div>'+
      '<div class="field"><label>Rang tezligi</label>'+fxSel('title-sfSpeed',[['1','1\u00D7'],['2','2\u00D7'],['3','3\u00D7']])+'</div></div></div>'+
      '<div class="hint" id="title-sfHint" style="margin:6px 0 0">Orqa fon uchun avval yuqoridan shakl tanlang.</div>'+
      '<div class="field"><label>Fon effekti</label>'+fxSel('title-bgFx',[['none','Oddiy'],['zebra','Zebra'],['siren','Sirena'],['flag','Bayroq'],['boom','Boom']])+'</div>')+
    fxSec('motion',
      '<div class="row"><div class="field"><label>Harakat</label>'+fxSel('title-motion',[['none','Yo\u2018q'],['shake','Silkinish'],['bounce','Sakrash'],['wave','To\u2018lqin'],['swing','Tebranish'],['pulse','Puls'],['float','Suzish'],['roll','Aylanish'],['flip','Flip'],['glow','Yorug\u2018lik'],['zoom','Zoom'],['scroll','Surilish']])+'</div>'+
      '<div class="field"><label>Tezlik</label>'+fxSel('title-speed',[['1','1\u00D7'],['2','2\u00D7'],['3','3\u00D7']])+'</div></div>'+
      '<div id="title-scrollBox" style="display:none"><div class="field"><label>Surilish yo\u2018nalishi</label>'+fxSel('title-scrollDir',[['fromLeft','\u2192 Chapdan'],['fromRight','\u2190 O\u2018ngdan'],['fromTop','\u2193 Tepadan'],['fromBottom','\u2191 Pastdan']])+'</div></div>'+
      '<div class="field"><label>Davomiylik</label>'+fxSel('title-dur',[['3','3 soniya'],['2','2 soniya'],['1','1 soniya']])+'</div>'+
      '<div class="field"><label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="title-alive" checked> \uD83D\uDE09 Matndagi emoji belgilar o\u2018zi jonlansin</label></div>'+
      '<div class="hint" style="margin:0">Animatsiyali rejimda har bir emoji serverda tayyorlanadi (10\u201340 soniya) va video emoji bo\u2018lib yuboriladi.</div>')+
    fxSec('particles',
      '<div class="row"><div class="field"><label>Particle</label>'+fxSel('title-particle',[['none','Yo\u2018q'],['stars','Yulduzchalar'],['snow','Qor'],['hearts','Yurakchalar']])+'</div>'+
      '<div class="field"><label>O\u2018lchami</label>'+fxSel('title-partSize',[['0.7','Kichik'],['1','O\u2018rta'],['1.4','Katta']])+'</div></div>')+
    fxSec('bg',
      '<div class="field"><label>Ko\u2018rinish foni</label>'+fxSel('title-prevBg',[['transparent','Oddiy'],['light','Light chat'],['dark','Dark chat']])+'</div>')+
    fxSec('presets',
      '<div class="field"><label>\u2B50 Mening presetlarim</label><div style="display:flex;gap:8px"><input type="text" id="title-pname" maxlength="24" placeholder="Preset nomi"><button type="button" class="btn" id="title-psave">Saqlash</button></div><div id="title-plist" style="display:flex;flex-wrap:wrap;gap:8px;margin-top:10px"></div></div>');

  function fxGet(id, dflt){ var el = document.getElementById(id); return el ? el.value : dflt; }
  function fxState(){
    var on = document.getElementById('title-shOn');
    return { fill: fxGet('title-fillType','solid'), dir: fxGet('title-dir','down'), c2: fxGet('title-color2','#ff4fa3'),
      shOn: !!(on && on.checked), blur: +fxGet('title-shBlur',3), x: +fxGet('title-shX',2), y: +fxGet('title-shY',2), shColor: fxGet('title-shColor','#000000'),
      shape: fxGet('title-shapeType','none'), shapeColor: fxGet('title-shapeColor','#7d5cff'),
      motion: fxGet('title-motion','none'), speed: Math.max(1, Math.round(+fxGet('title-speed',1)) || 1), particle: fxGet('title-particle','none'), partSize: +fxGet('title-partSize',1) || 1,
      alive: !!(document.getElementById('title-alive') && document.getElementById('title-alive').checked),
      sfType: fxGet('title-sfType','solid'), sfC2: fxGet('title-sfColor2','#ff4fa3'), sfDir: fxGet('title-sfDir','right'), sfSpeed: Math.max(1, Math.round(+fxGet('title-sfSpeed',1)) || 1), scrollDir: fxGet('title-scrollDir','fromLeft'), bgFx: fxGet('title-bgFx','none'), bgTheme: fxGet('title-bgTheme','none') };
  }
  function fxFillStyle(ctx, st, color, cx0, cy0, size){
    if (st.fill === 'gradient') {
      var D = {right:[-1,0,1,0],left:[1,0,-1,0],up:[0,1,0,-1],down:[0,-1,0,1],dr:[-.7,-.7,.7,.7],ur:[-.7,.7,.7,-.7]}[st.dir] || [0,-1,0,1], R = size*.42;
      var g = ctx.createLinearGradient(cx0+D[0]*R, cy0+D[1]*R, cx0+D[2]*R, cy0+D[3]*R); g.addColorStop(0, color); g.addColorStop(1, st.c2); return g;
    }
    if (st.fill === 'rainbow') {
      var h = ctx.createLinearGradient(cx0-size*.5, 0, cx0+size*.5, 0);
      for (var i = 0; i <= 6; i++) h.addColorStop(i/6, 'hsl('+(i*60)+',90%,58%)');
      return h;
    }
    return color;
  }
  // Shakl foni: Solid / Gradient / Rainbow; yo\u2018nalish bo\u2018yicha siljiydi, aylanadi yoki borib-keladi (p bo\u2018yicha davriy)
  function sfStyle(ctx, st, x, y, w, h, anim){
    if (st.bgFx === 'siren') {                                  // Sirena: qizil \u2194 ko\u2018k almashinadi
      var m = anim ? 0.5 + 0.5 * Math.sin(anim.p * st.sfSpeed * Math.PI * 4) : 0;
      return 'rgb(' + Math.round(255 + (31 - 255) * m) + ',' + Math.round(31 + (91 - 31) * m) + ',' + Math.round(61 + (255 - 61) * m) + ')';
    }
    if (!st.sfType || st.sfType === 'solid') return st.shapeColor;
    var d = st.sfDir, rot = d === 'rotate' || d === 'rotateL', ping = d === 'pingV' || d === 'pingH';
    var mov = !!anim && d !== 'none' && !rot, dx = 1, dy = 0, TAU = Math.PI * 2;
    if (d === 'left') dx = -1; else if (d === 'up') { dx = 0; dy = -1; } else if (d === 'down' || d === 'pingV') { dx = 0; dy = 1; }
    else if (rot) { var ang = anim ? anim.p * st.sfSpeed * TAU * (d === 'rotateL' ? -1 : 1) : 0; dx = Math.cos(ang); dy = Math.sin(ang); }
    var cx = x + w / 2, cy = y + h / 2, span = Math.max(1, Math.abs(dx) * w + Math.abs(dy) * h), cols = [], i;
    if (st.sfType === 'rainbow') { for (i = 0; i <= 6; i++) cols.push('hsl(' + (i * 60) + ',90%,58%)'); }
    else cols = mov ? [st.shapeColor, st.sfC2, st.shapeColor] : [st.shapeColor, st.sfC2];
    var reps = mov ? 2 : 1, ph = 0;
    if (mov) ph = ping ? 0.5 * (0.5 - 0.5 * Math.cos(anim.p * st.sfSpeed * TAU)) : ((anim.p * st.sfSpeed) % 1);
    var t0 = mov ? -span / 2 - span + ph * span : -span / 2, t1 = mov ? t0 + 2 * span : span / 2;
    var g = ctx.createLinearGradient(cx + dx * t0, cy + dy * t0, cx + dx * t1, cy + dy * t1);
    for (var k = 0; k < reps; k++) for (var j = 0; j < cols.length; j++) g.addColorStop((k + j / (cols.length - 1)) / reps, cols[j]);
    return g;
  }
  // Shakl yo\u2018li: sq=true bo\u2018lsa kvadrat katak, aks holda keng polosa
  function shapePath(ctx, shape, x, y, w, h, sq){
    var TAU = Math.PI * 2, k;
    function rr(r){ ctx.moveTo(x+r,y); ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r); ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath(); }
    function poly(a){ a.forEach(function(q, i){ if (i) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); }); ctx.closePath(); }
    ctx.beginPath();
    switch (shape) {
      case 'square': ctx.rect(x, y, w, h); break;
      case 'rounded': rr(Math.min(w, h) * .22); break;
      case 'circle': if (sq) ctx.arc(x + w / 2, y + h / 2, w / 2, 0, TAU); else rr(h / 2); break;
      case 'octagon': k = Math.min(w, h) * .29; poly([[x+k,y],[x+w-k,y],[x+w,y+k],[x+w,y+h-k],[x+w-k,y+h],[x+k,y+h],[x,y+h-k],[x,y+k]]); break;
      case 'oval': ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, TAU); break;
      case 'rect': if (sq) { y += h * .2; h *= .6; } rr(Math.min(w, h) * .08); break;
      case 'hex': k = sq ? w * .25 : h * .5; poly([[x+k,y],[x+w-k,y],[x+w,y+h/2],[x+w-k,y+h],[x+k,y+h],[x,y+h/2]]); break;
      case 'slant': k = sq ? w * .2 : h * .35; poly([[x+k,y],[x+w,y],[x+w-k,y+h],[x,y+h]]); break;
      case 'tag': k = sq ? w * .25 : h * .4; poly([[x+k,y],[x+w,y],[x+w,y+h],[x+k,y+h],[x,y+h/2]]); break;
      case 'ribbon': k = sq ? w * .2 : h * .3; poly([[x,y],[x+w,y],[x+w-k,y+h/2],[x+w,y+h],[x,y+h],[x+k,y+h/2]]); break;
      default: ctx.rect(x, y, w, h);
    }
  }
  function zebraOverlay(ctx, st, x, y, w, h, anim){              // Zebra: qiya chiziqlar siljiydi (shakl ichida)
    var per = 28, off = anim ? ((anim.p * st.sfSpeed) % 1) * per : 0;
    ctx.clip(); ctx.fillStyle = 'rgba(0,0,0,.22)';
    for (var i = -h - per; i < w + per; i += per) {
      var xx = x + i + off; ctx.beginPath(); ctx.moveTo(xx, y + h); ctx.lineTo(xx + h, y); ctx.lineTo(xx + h + per / 2, y); ctx.lineTo(xx + per / 2, y + h); ctx.closePath(); ctx.fill();
    }
  }
  function fxDrawShape(ctx, st, W, anim){
    if (st.shape === 'none') return;
    ctx.save();
    var m = W*.04, s = W-2*m; ctx.fillStyle = sfStyle(ctx, st, m, m, s, s, anim);
    shapePath(ctx, st.shape, m, m, s, s, true); ctx.fill();
    if (st.bgFx === 'zebra') zebraOverlay(ctx, st, m, m, s, s, anim);
    ctx.restore();
  }
  function fxDrawShapeRect(ctx, st, W, H, anim){
    if (st.shape === 'none') return;
    ctx.save();
    var m = H * .04, x = m, y = m, w = W - 2 * m, h = H - 2 * m; ctx.fillStyle = sfStyle(ctx, st, x, y, w, h, anim);
    shapePath(ctx, st.shape, x, y, w, h, false); ctx.fill();
    if (st.bgFx === 'zebra') zebraOverlay(ctx, st, x, y, w, h, anim);
    ctx.restore();
  }
  // Bayroq / Boom: tayyor tasvirni butunlay buzadi (polosa bo\u2018ylab uzluksiz)
  function postFx(c, st, anim, xoff){
    if (!anim || (st.bgFx !== 'flag' && st.bgFx !== 'boom')) return;
    var W = c.width, H = c.height, t = document.createElement('canvas'); t.width = W; t.height = H; t.getContext('2d').drawImage(c, 0, 0);
    var ctx = c.getContext('2d'), q = anim.p * st.sfSpeed, TAU = Math.PI * 2; ctx.clearRect(0, 0, W, H);
    if (st.bgFx === 'flag') { for (var x = 0; x < W; x++) ctx.drawImage(t, x, 0, 1, H, x, Math.sin(((x + xoff) / 100) * 1.4 - q * TAU) * 4.5, 1, H); }
    else { var sc = 1 + 0.14 * Math.pow(Math.max(0, Math.sin(q * TAU)), 2); ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(sc, sc); ctx.translate(-W / 2, -H / 2); ctx.drawImage(t, 0, 0); ctx.restore(); }
  }
  function fxSync(){
    var f = document.getElementById('title-fillType'); if (!f) return;
    var g = f.value === 'gradient';
    document.getElementById('title-dirField').style.display = g ? '' : 'none';
    document.getElementById('title-grad2Row').style.display = g ? '' : 'none';
    document.getElementById('title-shBox').style.display = document.getElementById('title-shOn').checked ? '' : 'none';
    document.getElementById('title-shapeColorField').style.display = fxGet('title-shapeType','none') === 'none' ? 'none' : '';
    var bg = fxGet('title-prevBg','transparent');
    previewEl.classList.toggle('fx-bg-light', bg === 'light');
    previewEl.classList.toggle('fx-bg-dark', bg === 'dark');
  }
  if (fxHost) {
    fxHost.addEventListener('input', function(ev){ var v = document.getElementById(ev.target.id + 'V'); if (v) v.textContent = ev.target.value; fxSync(); });
    fxHost.addEventListener('change', fxSync);
    document.getElementById('title-swap').addEventListener('click', function(){
      var t = colorInput.value, c2 = document.getElementById('title-color2');
      colorInput.value = c2.value; c2.value = t; colorHex.value = colorInput.value;
      colorInput.dispatchEvent(new Event('input', {bubbles:true}));
    });
    // --- Presetlar (localStorage; ishlamasa ilova baribir ishlayveradi)
    var PKEY = 'mlEmojiTitlePresets';
    var pstore = function(){ try { var a = JSON.parse(localStorage.getItem(PKEY) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } };
    var pput = function(l){ try { localStorage.setItem(PKEY, JSON.stringify(l)); return true; } catch (e) { return false; } };
    var renderPresets = function(){
      var box = document.getElementById('title-plist'), list = pstore(); box.innerHTML = '';
      if (!list.length) { box.innerHTML = '<div class="hint" style="margin:0">Hali preset yo\u2018q. Sozlab, nom berib saqlang.</div>'; return; }
      list.forEach(function(p, i){
        var chip = document.createElement('span'); chip.style.cssText = 'display:inline-flex;align-items:center;border:1px solid var(--line);border-radius:999px;background:#12141c;overflow:hidden';
        var a = document.createElement('button'); a.type = 'button'; a.textContent = p.name; a.style.cssText = 'border:0;background:transparent;color:#fff;padding:9px 12px;font-size:13px';
        a.onclick = function(){
          FXIDS.forEach(function(id){
            var el = document.getElementById(id); if (!el || !(id in p.vals)) return;
            if (el.type === 'checkbox') el.checked = !!p.vals[id]; else el.value = p.vals[id];
            el.dispatchEvent(new Event('input', {bubbles:true})); el.dispatchEvent(new Event('change', {bubbles:true}));
          });
          fxSync();
        };
        var d = document.createElement('button'); d.type = 'button'; d.textContent = '\u00D7'; d.setAttribute('aria-label', 'O\u2018chirish'); d.style.cssText = 'border:0;border-left:1px solid var(--line);background:transparent;color:#fff;opacity:.6;padding:9px 11px';
        d.onclick = function(){ var l = pstore(); l.splice(i, 1); pput(l); renderPresets(); };
        chip.appendChild(a); chip.appendChild(d); box.appendChild(chip);
      });
    };
    document.getElementById('title-psave').addEventListener('click', function(){
      var inp = document.getElementById('title-pname'), list = pstore();
      var name = (inp.value || '').trim() || ('Preset ' + (list.length + 1)), vals = {};
      FXIDS.forEach(function(id){ var el = document.getElementById(id); if (el) vals[id] = (el.type === 'checkbox') ? el.checked : el.value; });
      var k = -1; list.forEach(function(x, i){ if (x.name === name) k = i; });
      if (k >= 0) list[k] = {name:name, vals:vals}; else list.push({name:name, vals:vals});
      if (list.length > 30) list.shift();
      var ok = pput(list); inp.value = ''; renderPresets();
      if (!ok) status('Preset saqlanmadi (brauzer xotirasi yopiq)');
    });
    renderPresets();
  }

  // === Qulay boshqaruv: tanlov ro\u2018yxatlari tugma-chiplar bilan almashtiriladi (select'lar ID bilan joyida, yashirin) ===
  (function(){
    if (!fxHost) return;
    var css = document.createElement('style');
    css.textContent = '.ml-chips{display:flex;flex-wrap:wrap;gap:8px;margin-top:6px}.ml-chips button{flex:1 1 auto;min-height:42px;padding:8px 12px;border-radius:12px;border:1px solid var(--line,#2a2d3a);background:#12141c;color:#fff;font-size:14px}' +
      '.ml-chips button.on{background:rgba(125,92,255,.28);border-color:#8a6cff;color:#d9ccff}.ml-chips.cats button{flex:1 1 0}';
    document.head.appendChild(css);
    var syncs = [];
    function mkChips(selId, labels, cls, only){
      var sel = document.getElementById(selId); if (!sel) return null;
      var box = document.createElement('div'); box.className = 'ml-chips' + (cls ? ' ' + cls : '');
      Array.prototype.forEach.call(sel.options, function(o){
        if (only && only.indexOf(o.value) < 0) return;
        var b = document.createElement('button'); b.type = 'button'; b.dataset.v = o.value; b.innerHTML = (labels && labels[o.value]) || o.textContent;
        b.addEventListener('click', function(){ sel.value = o.value; sel.dispatchEvent(new Event('input', {bubbles:true})); sel.dispatchEvent(new Event('change', {bubbles:true})); });
        box.appendChild(b);
      });
      sel.style.display = 'none'; sel.insertAdjacentElement('afterend', box);
      syncs.push(function(){ Array.prototype.forEach.call(box.children, function(b){ b.classList.toggle('on', b.dataset.v === sel.value); }); });
      return box;
    }
    mkChips('title-sfType', null, 'cats');
    mkChips('title-sfDir', {right:'\u2192', left:'\u2190', up:'\u2191', down:'\u2193', rotate:'\u27F3', rotateL:'\u27F2', pingV:'\u2195', pingH:'\u2194', none:'\uD83D\uDEAB'});
    mkChips('title-shapeType', null);
    (function(){ var f = document.getElementById('title-shapeType'); f = f && f.closest('.field'); if (f) f.style.gridColumn = '1 / -1'; })();
    mkChips('title-bgFx', null);
    mkChips('title-scrollDir', null);
    mkChips('title-speed', null, 'cats');
    mkChips('title-dur', null, 'cats');
    // Tayyor ranglar: bosilsa shakl, gradient va matn rangi birdan o\u2018rnatiladi
    var PRE = [['Binafsha-Qizil','#8a2be2','#e8112d','#ffffff'],['Yashil-Sariq','#1db954','#ffe600','#ffffff'],['Ko\u2018k-Havorang','#1e4fff','#6fd3ff','#ffffff'],['To\u2018q sariq-Pushti','#ff8a00','#ff4fa3','#ffffff'],
      ['Shafaq','#ff9a5a','#c850c0','#ffffff'],['Shohona','#ffd700','#b8860b','#3a2a00'],['O\u2018rmon','#0b6e4f','#7bc96f','#ffffff'],['Rezavor','#2f3fb3','#8b5cf6','#ffffff'],
      ['Nozik','#ffc3d8','#ff9ec4','#5a1f3a'],['Lavanda','#b79cff','#e6dcff','#3b2a6b'],['Shaftoli','#ff9a76','#ffd1a1','#5a2a10'],['Bulutrang','#7ec8ff','#e8f6ff','#1c3b5a'],
      ['Sariyog\u2018','#ffe27a','#fff4c2','#5a4600'],['Yalpiz','#3ddc97','#b8f5d9','#0b4a33'],['Atirgul','#e11d63','#ff7aa8','#ffffff'],['Saqich','#ff6ec7','#7ee8fa','#ffffff']];
    var pbox = document.getElementById('title-presetColors');
    function setv(id, v){ var e = document.getElementById(id); if (!e) return; e.value = v; e.dispatchEvent(new Event('input', {bubbles:true})); e.dispatchEvent(new Event('change', {bubbles:true})); }
    if (pbox) PRE.forEach(function(c){
      var b = document.createElement('button'); b.type = 'button'; b.textContent = c[0];
      b.style.cssText = 'background:linear-gradient(90deg,' + c[1] + ',' + c[2] + ');color:' + c[3] + ';border-color:transparent;text-shadow:none;font-weight:600';
      b.addEventListener('click', function(){
        if (fxGet('title-shapeType','none') === 'none') setv('title-shapeType', 'rounded');
        setv('title-shapeColor', c[1]); setv('title-sfColor2', c[2]); setv('title-sfType', 'gradient');
        if (fxGet('title-sfDir','right') === 'none') setv('title-sfDir', 'right');
        colorInput.value = c[3]; colorHex.value = c[3]; colorInput.dispatchEvent(new Event('input', {bubbles:true}));
      });
      pbox.appendChild(b);
    });

    // === Mavzuli uslublar: «Chegirma», «Yangilik», «Diqqat» kabi so\u2018zlarga mos tayyor effektlar ===
    var STY = [
      {k:'chegirma', n:'\uD83D\uDD25 Chegirma', f:"'Bebas Neue'", tc:'#ffffff', sh:'tag', c1:'#e8112d', c2:'#ff6a00', d:'right', mo:'pulse', sp:2, pt:'none', ds:true, w:['chegirma','skidka','sale','arzon']},
      {k:'yangilik', n:'\uD83D\uDCF0 Yangilik', f:'Montserrat', tc:'#ffffff', sh:'rect', c1:'#1e4fff', c2:'#6fd3ff', d:'right', mo:'scroll', sd:'fromRight', sp:1, pt:'none', ds:true, w:['yangilik','news','xabar','e\'lon','elon']},
      {k:'diqqat', n:'\u26A0\uFE0F Diqqat', f:"'Big Shoulders Display'", tc:'#ffffff', sh:'octagon', c1:'#ff1f3d', c2:'#ff1f3d', st:'solid', fx:'siren', mo:'shake', sp:3, pt:'none', ds:true, w:['diqqat','ogoh','xavf','stop','warning']},
      {k:'aksiya', n:'\uD83C\uDF81 Aksiya', f:"'Baloo 2'", tc:'#3a1a00', sh:'slant', c1:'#ffd700', c2:'#ff8a00', d:'left', fx:'zebra', mo:'bounce', sp:1, pt:'stars', w:['aksiya','promo','sovrin','bonus']},
      {k:'yangi', n:'\u2728 Yangi', f:'Montserrat', tc:'#0b4a33', sh:'rounded', c1:'#3ddc97', c2:'#b8f5d9', d:'right', mo:'zoom', sp:1, pt:'stars', w:['yangi','new','premyera']},
      {k:'muhim', n:'\u2757 Muhim', f:"'Bebas Neue'", tc:'#ffffff', sh:'ribbon', c1:'#e11d63', c2:'#ff7aa8', d:'pingH', mo:'pulse', sp:2, pt:'none', ds:true, w:['muhim','shoshilinch','zudlik','urgent','important']},
      {k:'bepul', n:'\uD83C\uDD93 Bepul', f:"'Baloo 2'", tc:'#ffffff', sh:'circle', c1:'#1db954', c2:'#ffe600', d:'right', mo:'wave', sp:1, pt:'none', ds:true, w:['bepul','tekin','free']},
      {k:'qaynoq', n:'\uD83C\uDF36 Qaynoq', f:"'Bebas Neue'", tc:'#ffffff', sh:'hex', c1:'#ff512f', c2:'#ffd200', d:'up', sfs:2, mo:'shake', sp:2, pt:'none', ds:true, w:['qaynoq','issiq','hot','olov']},
      {k:'premium', n:'\uD83D\uDC51 Premium', f:"'Playfair Display'", tc:'#3a2a00', sh:'rounded', c1:'#ffd700', c2:'#b8860b', d:'right', mo:'glow', sp:1, pt:'stars', w:['premium','vip','eksklyuziv','lux','oltin']},
      {k:'tabrik', n:'\uD83C\uDF89 Tabrik', f:'Pacifico', tc:'#ffffff', sh:'oval', c1:'#ff6ec7', c2:'#8a2be2', d:'rotate', mo:'float', sp:1, pt:'hearts', w:['tabrik','bayram','sovg','mubarak','rahmat','sevgi',"tug'ilgan"]}
    ];
    function setc(id, on){ var e = document.getElementById(id); if (!e) return; e.checked = !!on; e.dispatchEvent(new Event('input', {bubbles:true})); e.dispatchEvent(new Event('change', {bubbles:true})); }
    function applyStyle(o){
      setv('title-font', o.f);
      setv('title-shapeType', o.sh); setv('title-shapeColor', o.c1); setv('title-sfColor2', o.c2);
      setv('title-sfType', o.st || 'gradient'); setv('title-sfDir', o.d || 'right'); setv('title-sfSpeed', String(o.sfs || 1));
      setv('title-bgFx', o.fx || 'none'); setv('title-fillType', 'solid');
      setv('title-motion', o.mo); if (o.sd) setv('title-scrollDir', o.sd); setv('title-speed', String(o.sp || 1)); setv('title-particle', o.pt || 'none');
      setc('title-shOn', !!o.ds);
      colorInput.value = o.tc; colorHex.value = o.tc; colorInput.dispatchEvent(new Event('input', {bubbles:true}));
    }
    var slist = document.getElementById('title-styleList');
    if (slist) STY.forEach(function(o){
      var b = document.createElement('button'); b.type = 'button'; b.textContent = o.n; b.dataset.k = o.k;
      b.style.cssText = 'background:linear-gradient(90deg,' + o.c1 + ',' + o.c2 + ');color:' + o.tc + ';border-color:transparent;font-weight:700;flex:1 1 45%;min-height:48px';
      b.addEventListener('click', function(){ applyStyle(o); });
      slist.appendChild(b);
    });
    // === Mavzuli fonlar (doska, savdo, Yangi yil ...) ===
    var tsel = document.getElementById('title-bgTheme'), tlist = document.getElementById('title-themeList');
    if (tsel && tlist && window.mlBgThemes) {
      var TH = window.mlBgThemes, lastG = '';
      TH.list.forEach(function(o){ var op = document.createElement('option'); op.value = o.k; op.textContent = o.n; tsel.appendChild(op); });
      var tgrid = null;
      TH.list.forEach(function(o){
        if (o.g !== lastG) {
          lastG = o.g; var h = document.createElement('div'); h.className = 'ml-themeh'; h.textContent = o.g; tlist.appendChild(h);
          tgrid = document.createElement('div'); tgrid.className = 'ml-themes'; tlist.appendChild(tgrid);
        }
        var b = document.createElement('button'); b.type = 'button'; b.className = 'ml-themebtn'; b.dataset.k = o.k; b.setAttribute('aria-label', o.g + ': ' + o.n);
        var cv = document.createElement('canvas'); cv.width = 200; cv.height = 100; TH.draw(cv.getContext('2d'), o.k, 200, 100, 0);
        var tx = cv.getContext('2d'); tx.save(); tx.font = '800 34px ' + o.f + ', sans-serif'; tx.fillStyle = o.tc; tx.textAlign = 'center'; tx.textBaseline = 'middle'; tx.fillText('Aa', 100, 54); tx.restore();
        var lb = document.createElement('span'); lb.textContent = o.n + (o.anim ? ' \u2728' : '');
        b.appendChild(cv); b.appendChild(lb);
        b.addEventListener('click', function(){
          if (tsel.value === o.k) { setv('title-bgTheme', 'none'); return; }
          setv('title-bgTheme', o.k); setv('title-shapeType', 'none'); setv('title-fillType', 'solid'); setv('title-bgFx', 'none');
          if ([].some.call(document.getElementById('title-font').options, function(x){ return x.value === o.f; })) setv('title-font', o.f);
          setc('title-shOn', !!o.sh);
          colorInput.value = o.tc; colorHex.value = o.tc; colorInput.dispatchEvent(new Event('input', {bubbles:true}));
        });
        tgrid.appendChild(b);
      });
      var tmark = function(){ [].forEach.call(tlist.querySelectorAll('.ml-themebtn'), function(x){ x.classList.toggle('on', x.dataset.k === tsel.value); }); };
      if (fxHost) { fxHost.addEventListener('input', tmark); fxHost.addEventListener('change', tmark); }
      tmark();
    }
    // Matn yozilganda mos uslubni taklif qilish (o\u2018zi qo\u2018llamaydi)
    var sug = document.createElement('div'); sug.id = 'title-suggest'; sug.style.cssText = 'display:none;margin-top:8px;padding:10px 12px;border-radius:12px;border:1px solid #8a6cff;background:rgba(125,92,255,.14);font-size:14px;align-items:center;gap:10px;justify-content:space-between';
    textInput.insertAdjacentElement('afterend', sug);
    function norm(t){ return String(t || '').toLowerCase().replace(/[\u2018\u2019\u02BB\u02BC`\u00B4]/g, "'") + ' '; }
    function findStyle(t){ var n = norm(t); for (var i = 0; i < STY.length; i++) for (var j = 0; j < STY[i].w.length; j++) if (n.indexOf(STY[i].w[j]) >= 0) return STY[i]; return null; }
    function suggest(){
      var o = findStyle(textInput.value);
      if (!o) { sug.style.display = 'none'; return; }
      sug.innerHTML = '<span>\uD83D\uDCA1 Bu so\u2018zga mos uslub: <b>' + o.n + '</b></span>';
      var ab = document.createElement('button'); ab.type = 'button'; ab.textContent = 'Qo\u2018llash';
      ab.style.cssText = 'border:0;border-radius:10px;padding:9px 14px;background:#7d5cff;color:#fff;font-weight:700';
      ab.addEventListener('click', function(){ applyStyle(o); });
      sug.appendChild(ab); sug.style.display = 'flex';
    }
    textInput.addEventListener('input', suggest); suggest();
    // Harakat: toifalar (Asosiy / Flip / Aylanish / Surilish) + asosiy harakatlar ro\u2018yxati
    var msel = document.getElementById('title-motion'), BASIC = ['shake','bounce','wave','glow','pulse','swing','zoom','float'];
    var cats = document.createElement('div'); cats.className = 'ml-chips cats';
    var CATS = [['none','\uD83D\uDEAB'],['basic','Asosiy'],['flip','Flip'],['roll','Aylanish'],['scroll','Surilish']];
    CATS.forEach(function(c){
      var b = document.createElement('button'); b.type = 'button'; b.dataset.v = c[0]; b.textContent = c[1];
      b.addEventListener('click', function(){
        var v = c[0] === 'basic' ? (BASIC.indexOf(msel.value) >= 0 ? msel.value : 'bounce') : c[0];
        msel.value = v; msel.dispatchEvent(new Event('input', {bubbles:true})); msel.dispatchEvent(new Event('change', {bubbles:true}));
      });
      cats.appendChild(b);
    });
    var fld = msel.closest('.field'); msel.style.display = 'none'; msel.insertAdjacentElement('afterend', cats);
    var basicBox = mkChips('title-motion', null, '', BASIC);
    if (basicBox) cats.insertAdjacentElement('afterend', basicBox);
    if (fld) fld.style.gridColumn = '1 / -1';
    // title-motion uchun chiplar BASIC'dan; toifa chiplari alohida
    var scrollBox = document.getElementById('title-scrollBox');
    function catOf(v){ return v === 'none' ? 'none' : (BASIC.indexOf(v) >= 0 ? 'basic' : v); }
    function uiSync(){
      syncs.forEach(function(f){ f(); });
      var cur = catOf(msel.value);
      Array.prototype.forEach.call(cats.children, function(b){ b.classList.toggle('on', b.dataset.v === cur); });
      if (basicBox) basicBox.style.display = cur === 'basic' ? '' : 'none';
      if (scrollBox) scrollBox.style.display = msel.value === 'scroll' ? '' : 'none';
      var shapeOn = fxGet('title-shapeType','none') !== 'none', sf = fxGet('title-sfType','solid');
      var sfBox = document.getElementById('title-sfBox'), hint = document.getElementById('title-sfHint');
      if (sfBox) sfBox.style.display = shapeOn ? '' : 'none';
      if (hint) hint.style.display = shapeOn ? 'none' : '';
      var c2 = document.getElementById('title-sfC2Field'), mv = document.getElementById('title-sfMoveBox'), sc = document.getElementById('title-shapeColorField');
      if (c2) c2.style.display = sf === 'gradient' ? '' : 'none';
      if (mv) mv.style.display = sf === 'solid' ? 'none' : '';
      if (sc && shapeOn) sc.style.display = sf === 'rainbow' ? 'none' : '';
    }
    fxHost.addEventListener('input', uiSync); fxHost.addEventListener('change', uiSync);
    uiSync();
  })();

  function renderTile(token, anim, target){
    if (token && typeof token === 'object') return renderStripTile(token, anim, target);
    var c = target || document.createElement('canvas');
    if (!target) { c.width = 100; c.height = 100; }
    var ctx = c.getContext('2d');
    if (target) ctx.clearRect(0, 0, 100, 100);
    if (bgMode.value === 'color') {
      ctx.fillStyle = bgColorInput.value;
      ctx.fillRect(0, 0, 100, 100);
    }
    var st = fxState();
    if (st.bgTheme !== 'none' && window.mlBgThemes) window.mlBgThemes.draw(ctx, st.bgTheme, 100, 100, anim ? anim.p : 0);
    fxDrawShape(ctx, st, 100, anim);
    var maxW = (st.shape === 'none') ? 84 : 64;
    var aliveK = (anim && st.alive) ? tileAliveKind(token) : null;
    var fontFamily = fontSelect.value;
    var fontSize = 56;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    do {
      ctx.font = '800 ' + fontSize + 'px ' + fontFamily + ', sans-serif';
      var w = ctx.measureText(token).width;
      if (w <= maxW) break;
      fontSize -= 2;
    } while (fontSize > 10);
    ctx.fillStyle = fxFillStyle(ctx, st, colorInput.value, 50, 54, fontSize);
    ctx.save();
    if (st.shOn) { ctx.shadowColor = st.shColor; ctx.shadowBlur = st.blur; ctx.shadowOffsetX = st.x; ctx.shadowOffsetY = st.y; }
    if (anim && st.motion === 'scroll') {
      var sp = scrollPos(st, anim, w, fontSize, 100, 100, 54);
      if (st.shape !== 'none') { ctx.beginPath(); ctx.rect(4, 4, 92, 92); ctx.clip(); }
      ctx.fillText(token, sp.x, sp.y);
    } else {
      if (anim && st.motion !== 'none') motionTransform(ctx, st, anim);
      if (aliveK) aliveTransform(ctx, aliveK, anim.p, st.speed, 50, 54);
      ctx.fillText(token, 50, 54);
    }
    ctx.restore();
    if (aliveK) aliveFx(ctx, aliveK, anim.p, st.speed, 50, 54);
    if (anim && st.particle !== 'none') paintParts(ctx, st, anim);
    postFx(c, st, anim, ((anim && anim.idx) || 0) * 100);
    return c;
  }


  // --- Butun matn rejimi: chizish
  var stripCache = { key: '', canvas: null };
  function stripCount(text, st){
    var sel = fxGet('title-stripN', 'auto'); if (/^[2-8]$/.test(sel)) return +sel;
    var m = document.createElement('canvas').getContext('2d'); m.font = '800 56px ' + fontSelect.value + ', sans-serif';
    return Math.max(2, Math.min(8, Math.ceil((m.measureText(text).width + (st.shape === 'none' ? 12 : 44)) / 100)));
  }
  function stripTokens(text){
    var st = fxState(), out = [];
    text.split('|').map(function(x){ return x.replace(/\s+/g, ' ').trim(); }).filter(Boolean).forEach(function(ph){
      var n = stripCount(ph, st); for (var i = 0; i < n; i++) out.push({ i: i, n: n, text: ph });
    });
    return out;
  }
  function drawStrip(tok, anim){
    var n = tok.n, W = n * 100, H = 100, text = tok.text, st = fxState();
    var key = [W, text, fontSelect.value, colorInput.value, bgMode.value, bgColorInput.value, JSON.stringify(st), anim ? anim.p : 's'].join('|');
    if (stripCache.key === key && stripCache.canvas) return stripCache.canvas;
    var c = (stripCache.canvas && stripCache.canvas.width === W) ? stripCache.canvas : document.createElement('canvas');
    c.width = W; c.height = H;
    var ctx = c.getContext('2d'); ctx.clearRect(0, 0, W, H);
    if (bgMode.value === 'color') { ctx.fillStyle = bgColorInput.value; ctx.fillRect(0, 0, W, H); }
    if (st.bgTheme !== 'none' && window.mlBgThemes) window.mlBgThemes.draw(ctx, st.bgTheme, W, H, anim ? anim.p : 0);
    fxDrawShapeRect(ctx, st, W, H, anim);
    var maxW = W - 2 * (st.shape === 'none' ? 8 : 26), fs = 56, tw = 0, cy = 54;
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    do { ctx.font = '800 ' + fs + 'px ' + fontSelect.value + ', sans-serif'; tw = ctx.measureText(text).width; if (tw <= maxW) break; fs -= 2; } while (fs > 10);
    var x0 = (W - tw) / 2, aliveList = null;
    var gsize = st.fill === 'rainbow' ? tw * 1.05
      : (st.dir === 'right' || st.dir === 'left') ? tw / .84
      : (st.dir === 'dr' || st.dir === 'ur') ? tw / .84 * .75 : fs;
    ctx.fillStyle = fxFillStyle(ctx, st, colorInput.value, W / 2, cy, gsize);
    ctx.save();
    if (st.shOn) { ctx.shadowColor = st.shColor; ctx.shadowBlur = st.blur; ctx.shadowOffsetX = st.x; ctx.shadowOffsetY = st.y; }
    if (anim && st.motion === 'wave') {                     // to\u2018lqin: harflar ketma-ket, butun matn bo\u2018ylab
      var q = anim.p * st.speed, TAU = Math.PI * 2, acc = '';
      Array.from(text).forEach(function(ch, k){
        ctx.fillText(ch, x0 + ctx.measureText(acc).width, cy + Math.sin(q * TAU - k * 0.6) * 9); acc += ch;
      });
    } else if (anim && st.motion === 'scroll') {              // surilish: matn polosa bo\u2018ylab o\u2018tadi, shakl ichida qirqiladi
      var sp = scrollPos(st, anim, tw, fs, W, H, cy);
      if (st.shape !== 'none') { ctx.beginPath(); ctx.rect(4, 4, W - 8, H - 8); ctx.clip(); }
      ctx.fillText(text, sp.x - tw / 2, sp.y);
    } else {
      if (anim && st.motion !== 'none') motionTransform(ctx, st, anim, W / 2, cy);
      if (anim && st.alive) aliveList = drawRunsAlive(ctx, text, x0, cy, anim.p, st.speed); else ctx.fillText(text, x0, cy);
    }
    ctx.restore();
    if (aliveList) aliveList.forEach(function(f){ aliveFx(ctx, f.kind, anim.p, st.speed, f.cx, f.cy); });
    if (anim && st.particle !== 'none') {
      for (var k2 = 0; k2 < n; k2++) { ctx.save(); ctx.translate(k2 * 100, 0); paintParts(ctx, st, { p: anim.p, idx: k2 }); ctx.restore(); }
    }
    postFx(c, st, anim, 0);
    stripCache = { key: key, canvas: c };
    return c;
  }
  function renderStripTile(tok, anim, target){
    var strip = drawStrip(tok, anim);
    var c = target || document.createElement('canvas');
    if (!target) { c.width = 100; c.height = 100; }
    var ctx = c.getContext('2d'); ctx.clearRect(0, 0, 100, 100);
    ctx.drawImage(strip, tok.i * 100, 0, 100, 100, 0, 0, 100, 100);
    return c;
  }

  // === Animatsiya: harakatlar va particle (hammasi p in [0,1) bo'yicha davriy, shuning uchun takrorlanganda uzilmaydi) ===
  // Surilish: matn markazining o\u2018rni (p bo\u2018yicha davriy)
  function scrollPos(st, a, tw, th, W, H, cy0){
    var f = (a.p * st.speed) % 1, d = st.scrollDir, x = W / 2, y = cy0;
    if (d === 'fromLeft') x = -tw / 2 + f * (W + tw);
    else if (d === 'fromRight') x = W + tw / 2 - f * (W + tw);
    else if (d === 'fromTop') y = -th / 2 + f * (H + th);
    else if (d === 'fromBottom') y = H + th / 2 - f * (H + th);
    return { x: x, y: y };
  }
  function motionTransform(ctx, st, a, cx, cy){
    var q = a.p * st.speed, TAU = Math.PI * 2;
    if (cx == null) cx = 50; if (cy == null) cy = 54;
    ctx.translate(cx, cy);
    switch (st.motion) {
      case 'shake': var w = Math.sin(q * TAU * 6); ctx.translate(w * 5, 0); ctx.rotate(w * 0.06); break;
      case 'bounce': ctx.translate(0, -Math.abs(Math.sin(q * TAU)) * 14); break;
      case 'wave': ctx.translate(0, Math.sin(q * TAU - a.idx * 0.9) * 9); break;
      case 'swing': ctx.translate(0, -30); ctx.rotate(Math.sin(q * TAU) * 0.3); ctx.translate(0, 30); break;
      case 'pulse': var s = 1 + 0.14 * Math.sin(q * TAU); ctx.scale(s, s); break;
      case 'float': ctx.translate(0, Math.sin(q * TAU) * 7); break;
      case 'roll': ctx.rotate(q * TAU); break;
      case 'glow': var gl = 0.5 + 0.5 * Math.sin(q * TAU); ctx.shadowColor = st.shOn ? st.shColor : '#ffffff'; ctx.shadowBlur = 4 + gl * 14; ctx.shadowOffsetX = 0; ctx.shadowOffsetY = 0; break;
      case 'zoom': var zz = 1 + 0.25 * (0.5 - 0.5 * Math.cos(q * TAU)); ctx.scale(zz, zz); break;
      case 'flip': var sx = Math.cos(q * TAU); if (Math.abs(sx) < 0.02) sx = 0.02; ctx.scale(sx, 1); break;
    }
    ctx.translate(-cx, -cy);
  }
  function rnd(i, s){ var x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); }
  function paintParts(ctx, st, a){
    var q = a.p * st.speed, TAU = Math.PI * 2, k = st.partSize, N = 9;
    ctx.save();
    for (var i = 0; i < N; i++) {
      var rx = rnd(i + a.idx * 13, 1), ry = rnd(i + a.idx * 13, 2), rr = rnd(i + a.idx * 13, 3);
      if (st.particle === 'stars') {
        var tw = 0.5 + 0.5 * Math.sin(q * TAU + i * 1.7), r = (2 + rr * 3) * k * tw + 0.3, x = rx * 92 + 4, y = ry * 92 + 4;
        ctx.globalAlpha = 0.35 + 0.65 * tw; ctx.fillStyle = '#fff6b0';
        ctx.beginPath(); ctx.moveTo(x, y - r * 1.8); ctx.quadraticCurveTo(x, y, x + r * 1.8, y); ctx.quadraticCurveTo(x, y, x, y + r * 1.8); ctx.quadraticCurveTo(x, y, x - r * 1.8, y); ctx.quadraticCurveTo(x, y, x, y - r * 1.8); ctx.fill();
      } else if (st.particle === 'snow') {
        var sy = ((ry + q) % 1) * 110 - 5, sx2 = rx * 100 + Math.sin(q * TAU + i) * 4;
        ctx.globalAlpha = 0.9; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(sx2, sy, (1.2 + rr * 1.6) * k, 0, TAU); ctx.fill();
      } else if (st.particle === 'hearts') {
        var hy = (1 - ((ry + q) % 1)) * 110 - 5, hx = rx * 100 + Math.sin(q * TAU + i) * 3, h = (2.5 + rr * 2.5) * k;
        ctx.globalAlpha = 0.9; ctx.fillStyle = '#ff5c8a'; ctx.beginPath();
        ctx.moveTo(hx, hy + h); ctx.bezierCurveTo(hx - h * 2, hy - h * 0.2, hx - h * 0.9, hy - h * 1.6, hx, hy - h * 0.5);
        ctx.bezierCurveTo(hx + h * 0.9, hy - h * 1.6, hx + h * 2, hy - h * 0.2, hx, hy + h); ctx.fill();
      }
    }
    ctx.restore();
  }
  function durMs(){ var d = +fxGet('title-dur', 3); return d === 1 ? 1000 : d === 2 ? 2000 : 2800; }
  function isAnimatedBase(){ var st = fxState(); return (window.mlBgThemes && window.mlBgThemes.animated(st.bgTheme)) || st.motion !== 'none' || st.particle !== 'none' || st.bgFx === 'flag' || st.bgFx === 'boom' || (st.shape !== 'none' && (st.bgFx !== 'none' || (st.sfType !== 'solid' && st.sfDir !== 'none'))); }
  function isAnimated(){ return isAnimatedBase() || (fxState().alive && hasAliveEmoji(textInput.value)); }

  var lastTokens = [], lastCanvases = [], loop = null;
  function stopLoop(){ if (loop) { cancelAnimationFrame(loop.raf); loop = null; } }
  function startLoop(){
    stopLoop();
    if (!lastCanvases.length) return;
    var state = { raf: 0 }, t0 = performance.now(), last = 0;
    function tick(now){
      if (!document.body.contains(lastCanvases[0])) { loop = null; return; }
      if (now - last >= 33) {
        last = now;
        var D = durMs(), p = ((now - t0) % D) / D;
        for (var i = 0; i < lastCanvases.length; i++) renderTile(lastTokens[i], { p: p, idx: i, n: lastCanvases.length }, lastCanvases[i]);
      }
      state.raf = requestAnimationFrame(tick);
    }
    loop = state; state.raf = requestAnimationFrame(tick);
  }
  var emojiView = document.getElementById('emoji-view');
  if (emojiView) {
    emojiView.addEventListener('ml:hidden', stopLoop);
    emojiView.addEventListener('ml:shown', function(){ if (lastCanvases.length && isAnimated()) startLoop(); });
  }

  async function renderTileWebm(token, idx, n){
    var initData = window.mlTelegramInitData && window.mlTelegramInitData();
    if (!initData) throw new Error("Animatsiyali emoji uchun MotionLab'ni Telegram ichida oching");
    var nF = Math.round(durMs() / 1000 * 30), form = new FormData();
    form.append('initData', initData); form.append('size', '100'); form.append('fps', '30'); form.append('frameCount', String(nF));
    var c = document.createElement('canvas'); c.width = 100; c.height = 100;
    for (var i = 0; i < nF; i++) {
      renderTile(token, { p: i / nF, idx: idx, n: n }, c);
      var fb = await new Promise(function(ok, no){ c.toBlob(function(b){ b ? ok(b) : no(new Error('PNG kadr yaratilmadi')); }, 'image/png'); });
      form.append('frames', fb, 'frame_' + String(i).padStart(3, '0') + '.png');
    }
    var ctl = new AbortController(), tmo = setTimeout(function(){ ctl.abort(); }, 100000), res;
    try { res = await window.mlFetch('/api/render/transparent-webm', { method: 'POST', body: form, signal: ctl.signal }); }
    catch (fe) { throw new Error(fe && fe.name === 'AbortError' ? 'Server 100 soniyada javob bermadi' : (fe && fe.message) || "Serverga ulanib bo\u2018lmadi"); }
    finally { clearTimeout(tmo); }
    if (!res.ok) { var er = await res.json().catch(function(){ return {}; }); throw new Error(er.detail || ('Server xatosi: ' + res.status)); }
    var blob = await res.blob();
    if (!blob.size) throw new Error("Server bo\u2018sh WEBM qaytardi");
    return blob;
  }


  // === Bo'g'inlarga ajratish: nechta unli harf bo'lsa, shuncha bo'g'in ===
  // Unlilar: a e i o u o‘ (yangi alifboda Ö). Sh, Ch bitta undosh; G‘ undosh; tutuq oldingi harfga yopishadi.
  // Qoida: unlilar orasida 0 undosh -> unlilar orasidan; 1 undosh -> keyingi bo'g'inga; 2+ undosh -> birinchisi oldingi bo'g'inda qoladi.
  var APOS = "'\u2018\u2019\u02BB\u02BC`\u00B4";
  function syllabify(text){
    var out = [];
    String(text).split(/\s+/).filter(Boolean).forEach(function(word){
      var chars = Array.from(word), units = [], i = 0;
      while (i < chars.length) {
        var ch = chars[i], lo = ch.toLowerCase(), nx = chars[i + 1], nlo = nx ? nx.toLowerCase() : '';
        if ((lo === 'o' || lo === 'g') && nx && APOS.indexOf(nx) >= 0) { units.push({ s: ch + nx, v: lo === 'o' }); i += 2; continue; }
        if (APOS.indexOf(ch) >= 0 && units.length) { units[units.length - 1].s += ch; i++; continue; }
        if ((lo === 's' || lo === 'c') && nlo === 'h') { units.push({ s: ch + nx, v: false }); i += 2; continue; }
        units.push({ s: ch, v: 'aeiou\u00F6'.indexOf(lo) >= 0 });
        i++;
      }
      var vIdx = [];
      units.forEach(function(u, k){ if (u.v) vIdx.push(k); });
      var join = function(a, b){ return units.slice(a, b).map(function(u){ return u.s; }).join(''); };
      if (vIdx.length <= 1) { out.push(join(0, units.length)); return; }
      var cuts = [];
      for (var j = 0; j < vIdx.length - 1; j++) {
        var a = vIdx[j], b = vIdx[j + 1], k2 = b - a - 1;
        cuts.push(k2 === 0 ? b : (k2 === 1 ? a + 1 : a + 2));
      }
      var starts = [0].concat(cuts), ends = cuts.concat(units.length);
      starts.forEach(function(s, q){ out.push(join(s, ends[q])); });
    });
    return out;
  }
  window.mlSyllables = syllabify;

  // === Jonli emoji: 😉 😍 😘 kabi belgilar o'zi harakatlanadi (p in [0,1) bo'yicha davriy) ===
  var EMOJI_RE = /\p{Extended_Pictographic}(?:\uFE0F|\u20E3|[\u{1F3FB}-\u{1F3FF}]|\u200D\p{Extended_Pictographic}\uFE0F?)*/gu;
  var ALIVE = { '😉':'wink', '😜':'wink', '😍':'heartbeat', '🥰':'heartbeat', '❤':'heartbeat', '💖':'heartbeat', '😘':'kiss', '😂':'laugh', '🤣':'laugh',
    '🥳':'party', '🎉':'party', '😎':'cool', '🤩':'cool', '👋':'wave', '👍':'thumb', '🔥':'flame', '⭐':'spin', '🌟':'spin' };
  var PALETTE = ['😉','😍','😘','😂','🥳','😎','🥰','🤩','😜','❤️','🔥','⭐','🎉','👍','👋'];
  function splitRuns(text){
    var out = [], last = 0, m; EMOJI_RE.lastIndex = 0;
    while ((m = EMOJI_RE.exec(text))) { if (m.index > last) out.push({ t: text.slice(last, m.index), e: false }); out.push({ t: m[0], e: true }); last = m.index + m[0].length; }
    if (last < text.length) out.push({ t: text.slice(last), e: false });
    return out;
  }
  function graphemes(s){
    if (window.Intl && Intl.Segmenter) { try { return Array.from(new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(s), function(x){ return x.segment; }); } catch (er) {} }
    var out = []; splitRuns(s).forEach(function(r){ if (r.e) out.push(r.t); else Array.from(r.t).forEach(function(ch){ out.push(ch); }); }); return out;
  }
  function splitEmojiTokens(tokens){
    var out = []; tokens.forEach(function(t){ splitRuns(t).forEach(function(r){ out.push(r.t); }); }); return out;
  }
  function hasAliveEmoji(text){ return splitRuns(String(text || '')).some(function(r){ return r.e; }); }
  function aliveKind(g){
    var base = g.replace(/[\uFE0F\u20E3]/g, '').replace(/[\u{1F3FB}-\u{1F3FF}]/gu, '');
    return ALIVE[base] || ALIVE[Array.from(base)[0]] || 'float';
  }
  function tileAliveKind(token){
    if (typeof token !== 'string') return null;
    var runs = splitRuns(token);
    return (runs.length === 1 && runs[0].e) ? aliveKind(runs[0].t) : null;
  }
  function aliveTransform(ctx, kind, p, speed, cx, cy){
    var q = p * speed, TAU = Math.PI * 2, t = q % 1, s, b;
    ctx.translate(cx, cy - 4);
    switch (kind) {
      case 'wink': b = (t > 0.40 && t < 0.52) ? Math.sin(Math.PI * (t - 0.40) / 0.12) : 0; ctx.translate(0, -Math.abs(Math.sin(q * TAU)) * 3); ctx.rotate(Math.sin(q * TAU) * 0.07); ctx.scale(1 + 0.04 * b, 1 - 0.30 * b); break;
      case 'heartbeat': b = Math.max(0, Math.sin(q * TAU * 2)); s = 1 + 0.16 * b * b; ctx.scale(s, s); break;
      case 'kiss': b = (t > 0.5 && t < 0.75) ? Math.sin(Math.PI * (t - 0.5) / 0.25) : 0; ctx.rotate(Math.sin(q * TAU) * 0.14); ctx.translate(b * 3, 0); ctx.scale(1 + 0.15 * b, 1 + 0.15 * b); break;
      case 'laugh': ctx.translate(Math.sin(q * TAU * 6) * 2.5, -Math.abs(Math.sin(q * TAU * 2)) * 6); ctx.rotate(Math.sin(q * TAU * 6) * 0.05); break;
      case 'party': ctx.translate(0, -Math.abs(Math.sin(q * TAU * 2)) * 10); ctx.rotate(Math.sin(q * TAU * 2) * 0.12); break;
      case 'cool': s = 1 + 0.08 * Math.sin(q * TAU * 2); ctx.scale(s, s); ctx.rotate(Math.sin(q * TAU) * 0.05); break;
      case 'wave': ctx.translate(0, 26); ctx.rotate(Math.sin(q * TAU * 2) * 0.35); ctx.translate(0, -26); break;
      case 'thumb': ctx.translate(0, -Math.abs(Math.sin(q * TAU * 2)) * 7); ctx.rotate(Math.sin(q * TAU * 2) * 0.1); break;
      case 'flame': ctx.translate(0, 26); ctx.scale(1 - 0.05 * Math.sin(q * TAU * 3 + 1), 1 + 0.10 * Math.sin(q * TAU * 3)); ctx.translate(0, -26); break;
      case 'spin': ctx.rotate(q * TAU); break;
      default: ctx.translate(0, Math.sin(q * TAU) * 4);
    }
    ctx.translate(-cx, -(cy - 4));
  }
  function aliveFx(ctx, kind, p, speed, cx, cy){
    var q = p * speed, TAU = Math.PI * 2, i, ph, a, x, y, r;
    function heart(hx, hy, h, col, al){ ctx.globalAlpha = al; ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(hx, hy + h); ctx.bezierCurveTo(hx - h * 2, hy - h * 0.2, hx - h * 0.9, hy - h * 1.6, hx, hy - h * 0.5); ctx.bezierCurveTo(hx + h * 0.9, hy - h * 1.6, hx + h * 2, hy - h * 0.2, hx, hy + h); ctx.fill(); }
    function spark(sx, sy, sr, al){ ctx.globalAlpha = al; ctx.fillStyle = '#fff6b0'; ctx.beginPath(); ctx.moveTo(sx, sy - sr * 1.8); ctx.quadraticCurveTo(sx, sy, sx + sr * 1.8, sy); ctx.quadraticCurveTo(sx, sy, sx, sy + sr * 1.8); ctx.quadraticCurveTo(sx, sy, sx - sr * 1.8, sy); ctx.quadraticCurveTo(sx, sy, sx, sy - sr * 1.8); ctx.fill(); }
    ctx.save();
    if (kind === 'heartbeat') {
      for (i = 0; i < 5; i++) { ph = (q + i / 5) % 1; heart(cx + (rnd(i, 1) * 2 - 1) * 24, cy - 14 - ph * 34, 2.2 + rnd(i, 2) * 2, '#ff5c8a', 1 - ph); }
    } else if (kind === 'kiss') {
      for (i = 0; i < 4; i++) { ph = (q + i / 4) % 1; heart(cx + 10 + ph * 30, cy - 6 - ph * 28 - i * 2, 2.4 + rnd(i, 3) * 1.6, '#ff3d77', 1 - ph); }
    } else if (kind === 'party') {
      var cols = ['#ff4d6d', '#ffd166', '#06d6a0', '#4cc9f0', '#b388ff'];
      for (i = 0; i < 10; i++) { ph = (q + i * 0.07) % 1; a = (i / 10) * TAU; r = ph * 34; x = cx + Math.cos(a) * r; y = cy - 6 + Math.sin(a) * r + ph * ph * 22; ctx.globalAlpha = 1 - ph * 0.8; ctx.fillStyle = cols[i % 5]; ctx.save(); ctx.translate(x, y); ctx.rotate(a + ph * 6); ctx.fillRect(-2, -1, 4, 2.2); ctx.restore(); }
    } else if (kind === 'cool' || kind === 'spin') {
      for (i = 0; i < 4; i++) { var tw = 0.5 + 0.5 * Math.sin(q * TAU * 2 + i * 1.9); spark(cx + (rnd(i, 4) * 2 - 1) * 32, cy + (rnd(i, 5) * 2 - 1) * 30, (1.5 + rnd(i, 6) * 2) * tw + 0.3, 0.3 + 0.7 * tw); }
    }
    ctx.restore();
  }
  function drawRunsAlive(ctx, text, x0, cy, p, speed){
    var runs = splitRuns(text), fx = [];
    if (!runs.some(function(r){ return r.e; })) { ctx.fillText(text, x0, cy); return null; }
    var x = x0;
    runs.forEach(function(r){
      var w = ctx.measureText(r.t).width;
      if (r.e) { var k = aliveKind(r.t); ctx.save(); aliveTransform(ctx, k, p, speed, x + w / 2, cy); ctx.fillText(r.t, x, cy); ctx.restore(); fx.push({ kind: k, cx: x + w / 2, cy: cy }); }
      else ctx.fillText(r.t, x, cy);
      x += w;
    });
    return fx;
  }
  // Emoji palitrasi: bosilsa matnga (kursor joyiga) qo'shiladi
  (function(){
    var host = textInput && textInput.closest('.field'); if (!host) return;
    var wrap = document.createElement('div'); wrap.className = 'field'; wrap.id = 'title-emojiField';
    wrap.innerHTML = '<label>Jonli emoji qo\u2018shish</label><div class="mlx-pal" id="title-emojiPal">' + PALETTE.map(function(em){ return '<button type="button" data-em="' + em + '" aria-label="' + em + '">' + em + '</button>'; }).join('') + '</div>';
    host.parentNode.insertBefore(wrap, host.nextSibling);
    wrap.addEventListener('click', function(ev){
      var b = ev.target.closest('button[data-em]'); if (!b) return;
      var v = textInput.value, s = typeof textInput.selectionStart === 'number' ? textInput.selectionStart : v.length, en = typeof textInput.selectionEnd === 'number' ? textInput.selectionEnd : s;
      if (s === 0 && en === 0 && v.length && document.activeElement !== textInput) { s = en = v.length; }
      textInput.value = v.slice(0, s) + b.dataset.em + v.slice(en);
      var pos = s + b.dataset.em.length; try { textInput.setSelectionRange(pos, pos); } catch (er) {}
      textInput.dispatchEvent(new Event('input', { bubbles: true }));
    });
  })();

  function tokensOf(text){
    if (splitMode.value === 'strip') return stripTokens(text);
    if (splitMode.value === 'char') return graphemes(text.replace(/\s+/g, ''));
    if (splitMode.value === 'syllable') return splitEmojiTokens(syllabify(text));
    return splitEmojiTokens(text.split(/\s+/).filter(Boolean));
  }

  var genId = 0, exporting = false, pendingLive = false, liveT = null;
  async function generate(silent){
    var text = textInput.value.trim();
    var my = ++genId;
    if (!text) {
      stopLoop(); previewEl.innerHTML = ''; tileBlobs = []; lastTokens = []; lastCanvases = []; addAllBtn.disabled = true;
      if (!silent) status('Avval matn kiriting');
      return;
    }
    var tokens = tokensOf(text);
    if (!tokens.length) { if (!silent) status('Yaroqli belgi topilmadi'); return; }
    if (tokens.length > 200) { status('Juda ko\u2018p katak (' + tokens.length + '). Telegram limiti: 200 ta.'); return; }

    // Shrift yuklanmagan bo'lsa canvas zaxira shriftda chizib yuboradi — avval yuklab olamiz.
    try { await document.fonts.load('800 56px ' + fontSelect.value, text); } catch (e) {}
    if (my !== genId) return; // orada yangi so'rov kelgan
    stopLoop();
    previewEl.innerHTML = '';
    tileBlobs = [];
    addAllBtn.disabled = true;
    lastTokens = tokens; lastCanvases = [];
    var pending = tokens.length;
    var stripOn = splitMode.value === 'strip', maxN = 1;
    tokens.forEach(function(t){ if (t && t.n > maxN) maxN = t.n; });
    previewEl.style.cssText = stripOn
      ? 'display:grid;grid-template-columns:repeat(' + maxN + ',minmax(0,1fr));gap:6px 0;margin-top:14px;max-width:' + (maxN * 64) + 'px'
      : 'display:grid;grid-template-columns:repeat(auto-fill,minmax(52px,1fr));gap:6px;margin-top:14px';
    tokens.forEach(function(token, idx){
      var tile = renderTile(token);
      tile.style.cssText = stripOn ? 'width:100%;aspect-ratio:1;border-radius:0;background:var(--surface2)' : 'width:100%;aspect-ratio:1;border-radius:8px;background:var(--surface2)';
      if (stripOn && token.i === 0) tile.style.gridColumnStart = '1';
      previewEl.appendChild(tile);
      lastCanvases.push(tile);
      tile.toBlob(function(blob){
        if (my !== genId) return;
        tileBlobs[idx] = blob;
        pending--;
        if (pending === 0) { addAllBtn.disabled = false; if (!silent) status(tokens.length + ' ta emoji tayyor \u2713'); }
      }, 'image/png');
    });
    if (isAnimated()) startLoop();
  }
  generateBtn.addEventListener('click', function(){ generate(false); });

  // === Jonli ko'rinish: matn yoki sozlama o'zgarsa, emojilar o'zi yangilanadi ===
  var LIVE_SKIP = { 'title-packTitle':1, 'title-packName':1, 'title-packEmoji':1, 'title-pname':1, 'title-prevBg':1 };
  function live(ev){
    var t = ev.target;
    if (!t || !t.id || t.id.indexOf('title-') !== 0 || LIVE_SKIP[t.id]) return;
    if (exporting) { pendingLive = true; return; }
    clearTimeout(liveT);
    liveT = setTimeout(function(){ generate(true); }, 250);
  }
  var liveRoot = document.getElementById('title-view');
  if (liveRoot) { liveRoot.addEventListener('input', live); liveRoot.addEventListener('change', live); }

  addAllBtn.addEventListener('click', async function(){
    addAllBtn.disabled = true;
    exporting = true;
    var toks = lastTokens.slice();
    try {
      var tilesToSend;
      if (isAnimated()) {
        if (!toks.length) throw new Error('Avval "Yaratish" tugmasini bosing');
        if (!(window.mlTelegramInitData && window.mlTelegramInitData())) throw new Error("Animatsiyali emoji uchun MotionLab'ni Telegram ichida oching");
        var vids = [];
        for (var vi = 0; vi < toks.length; vi++) {
          status('Emoji ' + (vi + 1) + '/' + toks.length + ': serverda tayyorlanmoqda (10\u201340 soniya)\u2026', true);
          vids.push(await renderTileWebm(toks[vi], vi, toks.length));
        }
        tilesToSend = vids.map(function(b){ return { blob: b, ext: 'webm', kind: 'webm' }; });
      } else {
        tilesToSend = tileBlobs.map(function(b){ return { blob: b, ext: 'png', kind: 'png' }; });
      }
      await window.mlCreateEmojiPack({
        title: document.getElementById('title-packTitle').value,
        name: document.getElementById('title-packName').value,
        emoji: document.getElementById('title-packEmoji').value,
        tiles: tilesToSend,
        onStatus: status
      });
      status('Emoji to\u2018plami yaratildi \u2713');
    } catch (err) {
      console.error(err);
      status('Xatolik: ' + err.message);
    } finally {
      exporting = false;
      addAllBtn.disabled = !lastTokens.length;
      if (pendingLive) { pendingLive = false; generate(true); }
    }
  });
})();
