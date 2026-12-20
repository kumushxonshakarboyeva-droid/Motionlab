// Loop Generator: uzluksiz takrorlanuvchi naqsh animatsiyalari -> video emoji (100x100) yoki stiker (512x512).
(function(){
  var $ = function(id){ return document.getElementById(id); };
  var TAU = Math.PI * 2;
  var PATTERNS = [['stripes', '\u2571 Chiziq'], ['dots', '\u25CF Nuqta'], ['checker', '\u25A6 Katak'], ['waves', '\u3030 To\u2018lqin'], ['rings', '\u25CE Halqa'], ['spiral', '\uD83C\uDF00 Spiral'], ['emoji', '\u2B50 Emoji']];
  var MOTIONS = [['slide', '\u2192 Surilish'], ['spin', '\u21BB Aylanish'], ['pulse', '\u25C9 Puls'], ['hue', '\uD83C\uDF08 Rang']];
  var DIRS = [['r', '\u2192', 0], ['l', '\u2190', 180], ['d', '\u2193', 90], ['u', '\u2191', 270], ['dr', '\u2198', 45], ['ul', '\u2196', 225]];
  var SHAPES = [['square', 'Kvadrat'], ['round', 'Yumaloq kvadrat'], ['circle', 'Aylana']];
  var S = { pattern: 'stripes', motion: 'slide', dir: 'r', shape: 'round', c1: '#ff4fa3', c2: '#4f7bff', emoji: '\u2B50', cell: 22, speed: 1, dur: 2, out: 'emoji' };

  var root = document.createElement('div'); root.id = 'ml-loop'; root.className = 'mls'; root.style.display = 'none';
  function chips(id, list, key){ return '<div class="mll-chips" id="' + id + '">' + list.map(function(x){ return '<button type="button" class="mls-btn" data-k="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>'; }
  root.innerHTML =
    '<div class="mls-head"><button type="button" class="mls-back" id="mll-back" aria-label="Orqaga">\u2190</button><div><div class="mls-title">Loop Generator</div><div class="mls-sub">Uzluksiz takrorlanuvchi naqsh animatsiyasi</div></div></div>' +
    '<div class="mls-body">' +
      '<div class="mll-prev"><canvas id="mll-cv" width="240" height="240" aria-label="Ko\u2018rinish"></canvas></div>' +
      '<label>Naqsh</label>' + chips('mll-pattern', PATTERNS) +
      '<label>Harakat</label>' + chips('mll-motion', MOTIONS) +
      '<div id="mll-dirbox"><label>Yo\u2018nalish</label>' + chips('mll-dir', DIRS) + '</div>' +
      '<div class="mll-two"><div><label for="mll-c1">Rang 1</label><input id="mll-c1" type="color" value="#ff4fa3"></div><div><label for="mll-c2">Rang 2</label><input id="mll-c2" type="color" value="#4f7bff"></div></div>' +
      '<div id="mll-embox"><label for="mll-emoji">Emoji (naqsh uchun)</label><input id="mll-emoji" type="text" maxlength="4" value="\u2B50" autocomplete="off"></div>' +
      '<label for="mll-cell">Naqsh o\u2018lchami</label><input id="mll-cell" type="range" min="12" max="40" value="22">' +
      '<div class="mll-two"><div><label for="mll-speed">Tezlik</label><select id="mll-speed"><option value="1">Sekin</option><option value="2">O\u2018rta</option><option value="3">Tez</option></select></div><div><label for="mll-dur">Davomiylik</label><select id="mll-dur"><option value="1">1 soniya</option><option value="2" selected>2 soniya</option><option value="3">3 soniya</option></select></div></div>' +
      '<label>Shakl</label>' + chips('mll-shape', SHAPES) +
      '<label>Natija</label><div class="mll-chips" id="mll-out"><button type="button" class="mls-btn" data-k="emoji">\uD83D\uDE0A Emoji 100\u00D7100</button><button type="button" class="mls-btn" data-k="sticker">\uD83C\uDFF7 Stiker 512\u00D7512</button></div>' +
      '<div class="mls-warn" id="mll-tgwarn" style="display:none">\u26A0\uFE0F WEBM yaratish faqat MotionLab\u2019ni Telegram ichida ochganda ishlaydi. Ko\u2018rinish hamma joyda ishlaydi.</div>' +
      '<label for="mll-title">To\u2018plam nomi</label><input id="mll-title" type="text" maxlength="64" autocomplete="off">' +
      '<label for="mll-name">Link (qisqa nom)</label><div class="mls-row"><input id="mll-name" type="text" maxlength="40" autocomplete="off" autocapitalize="off" spellcheck="false"><button type="button" class="mls-btn mls-dice" id="mll-dice" aria-label="Yangi link">\uD83C\uDFB2</button></div>' +
      '<button type="button" class="mls-btn mls-primary" id="mll-add">\uFF0B To\u2018plamga qo\u2018shish</button>' +
      '<button type="button" class="mls-btn" id="mll-dl">\u2B07 WEBM yuklab olish</button>' +
      '<div id="mll-status" class="mls-status" role="status"></div>' +
    '</div>';
  document.body.appendChild(root);
  var css = document.createElement('style');
  css.textContent = '.mll-prev{display:flex;justify-content:center;padding:6px 0}.mll-prev canvas{width:min(70vw,260px);height:auto;aspect-ratio:1/1;border-radius:16px;background:repeating-conic-gradient(#222836 0 25%,#1a1f2b 0 50%) 0 0/16px 16px;border:1px solid #2d3443}' +
    '.mll-chips{display:flex;flex-wrap:wrap;gap:8px}.mll-chips .mls-btn{padding:10px 13px;min-height:44px;font-size:14px}.mll-chips .on{background:rgba(125,92,255,.28);border-color:#8a6cff}' +
    '.mll-two{display:grid;grid-template-columns:1fr 1fr;gap:10px}.mll-two input[type=color]{width:100%;height:46px;border:1px solid #2d3443;border-radius:12px;background:#171b26;padding:3px}' +
    '#ml-loop input[type=range]{width:100%;height:36px}#ml-loop select,#ml-loop input[type=text]{min-height:50px;width:100%;box-sizing:border-box;border:1px solid #2d3443;background:#171b26;color:#fff;border-radius:14px;padding:13px 14px;font-size:16px}';
  document.head.appendChild(css);

  // ---- ranglar
  function hex2rgb(h){ h = String(h).replace('#', ''); if (h.length === 3) h = h.replace(/./g, '$&$&'); var n = parseInt(h, 16) || 0; return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function hue(hex, deg){
    var c = hex2rgb(hex).map(function(v){ return v / 255; }), mx = Math.max.apply(0, c), mn = Math.min.apply(0, c), l = (mx + mn) / 2, d = mx - mn, h = 0, s = 0;
    if (d) { s = d / (1 - Math.abs(2 * l - 1)); h = mx === c[0] ? ((c[1] - c[2]) / d + 6) % 6 : mx === c[1] ? (c[2] - c[0]) / d + 2 : (c[0] - c[1]) / d + 4; h *= 60; }
    return 'hsl(' + Math.round((h + deg) % 360) + ',' + Math.round(s * 100) + '%,' + Math.round(l * 100) + '%)';
  }
  function maskPath(ctx, shape){
    ctx.beginPath();
    if (shape === 'circle') ctx.arc(50, 50, 50, 0, TAU);
    else if (shape === 'round') { var r = 22; ctx.moveTo(r, 0); ctx.arcTo(100, 0, 100, 100, r); ctx.arcTo(100, 100, 0, 100, r); ctx.arcTo(0, 100, 0, 0, r); ctx.arcTo(0, 0, 100, 0, r); ctx.closePath(); }
    else ctx.rect(0, 0, 100, 100);
  }
  // p: 0..1 (tsikl). Hamma harakatlar butun sonli takrorlanadi -> uzluksiz loop.
  function draw(ctx, st, size, p){
    var k = +st.speed || 1, P = +st.cell || 22, ang = 0;
    DIRS.forEach(function(d){ if (d[0] === st.dir) ang = d[2] * Math.PI / 180; });
    var a = st.c1, b = st.c2;
    st = Object.assign({}, st); if (st.pattern === 'rings' && st.motion === 'spin') { st.motion = 'slide'; st.dir = 'r'; } if (st.pattern === 'spiral' && st.motion === 'pulse') st.motion = 'spin';
    if (st.motion === 'hue') { a = hue(st.c1, p * 360 * k); b = hue(st.c2, p * 360 * k); }
    ctx.clearRect(0, 0, size, size); ctx.save(); ctx.scale(size / 100, size / 100);
    maskPath(ctx, st.shape); ctx.clip();
    ctx.fillStyle = b; ctx.fillRect(0, 0, 100, 100);
    ctx.save(); ctx.translate(50, 50);
    if (st.motion === 'pulse') { var sc = 1 + .28 * Math.sin(TAU * p * k); ctx.scale(sc, sc); }
    if (st.motion === 'spin') ctx.rotate(TAU * p * k);
    var V = { r: [1, 0], l: [-1, 0], d: [0, 1], u: [0, -1], dr: [1, 1], ul: [-1, -1] }[st.dir] || [1, 0], sl = st.motion === 'slide' ? p * k : 0;
    var LX = 2 * P, LY = 2 * P;                                       // surilish masofasi naqsh davriga butun karrali -> uzluksiz loop
    if (st.pattern === 'dots') { LX = P * 1.1; LY = P * 1.98; } else if (st.pattern === 'emoji') { LX = P * 1.15; LY = P * 2.07; }
    var dx = V[0] * sl * LX, dy = V[1] * sl * LY;
    ctx.fillStyle = a;
    var R = 150;
    if (st.pattern === 'stripes') {
      ctx.rotate(Math.PI / 4); ctx.rotate(0);
      var s2 = (V[0] + V[1]) * sl * 2 * P;
      for (var i = -12; i <= 12; i++) ctx.fillRect(i * 2 * P + s2 % (2 * P), -R, P, 2 * R);
    } else if (st.pattern === 'dots') {
      var step = P * 1.1;
      for (var y = -8; y <= 8; y++) for (var x = -8; x <= 8; x++) {
        var px = x * step + (y % 2 ? step / 2 : 0) + dx % step, py = y * step * .9 + dy % (step * 1.8);
        ctx.beginPath(); ctx.arc(px, py, P * .36, 0, TAU); ctx.fill();
      }
    } else if (st.pattern === 'checker') {
      var cx = dx % (2 * P), cy = dy % (2 * P);
      for (var yy = -8; yy <= 8; yy++) for (var xx = -8; xx <= 8; xx++) if ((xx + yy) & 1) ctx.fillRect(xx * P + cx, yy * P + cy, P, P);
    } else if (st.pattern === 'waves') {
      var ph = st.motion === 'slide' ? p * k * TAU : 0, vy = Math.sin(ang), vx = Math.cos(ang);
      for (var r = -8; r <= 8; r++) {
        ctx.beginPath();
        for (var t = -R; t <= R; t += 4) { var yv = r * P * 1.6 + 6 * Math.sin(t / P * 1.6 + ph * (vx >= 0 ? 1 : -1)) + (vy ? ((vy > 0 ? 1 : -1) * p * k * P * 3.2) % (P * 3.2) : 0); if (t === -R) ctx.moveTo(t, yv); else ctx.lineTo(t, yv); }
        ctx.lineTo(R, yv + P * .8); ctx.lineTo(-R, yv + P * .8); ctx.closePath(); ctx.fill();
      }
    } else if (st.pattern === 'rings') {
      var off = st.motion === 'slide' ? ((ang > Math.PI / 2 && ang < 3 * Math.PI / 2) ? -1 : 1) * p * k * P * 2 : 0;
      for (var n = 12; n >= -1; n--) { var rr = n * P + (off % (2 * P) + 2 * P) % (2 * P) - P; if (rr <= 0) continue; ctx.fillStyle = (n % 2 === 0) ? a : b; ctx.beginPath(); ctx.arc(0, 0, rr, 0, TAU); ctx.fill(); }
    } else if (st.pattern === 'spiral') {
      var N = 12, rot = st.motion === 'slide' ? ((ang > Math.PI / 2 && ang < 3 * Math.PI / 2) ? -1 : 1) * p * k * TAU * 2 / N : 0;
      ctx.rotate(rot);
      for (var q = 0; q < N; q += 2) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, R, q * TAU / N, (q + 1) * TAU / N); ctx.closePath(); ctx.fill(); }
    } else if (st.pattern === 'emoji') {
      var es = P * 1.15; ctx.font = Math.round(P * .95) + 'px "Apple Color Emoji","Noto Color Emoji","Segoe UI Emoji",sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      var em = st.emoji || '\u2B50';
      for (var ey = -5; ey <= 5; ey++) for (var ex = -5; ex <= 5; ex++) ctx.fillText(em, ex * es + (ey % 2 ? es / 2 : 0) + dx % es, ey * es * .9 + dy % (es * 1.8));
    }
    ctx.restore(); ctx.restore();
  }
  window.mlLoopDraw = draw;

  // ---- UI
  var cv = $('mll-cv'), cx = cv.getContext('2d'), raf = 0, t0 = 0, suffix = '', linkTouched = false, busy = false;
  function rnd(){ var a = 'abcdefghijklmnopqrstuvwxyz0123456789', s = ''; for (var i = 0; i < 5; i++) s += a.charAt(Math.floor(Math.random() * a.length)); return s; }
  function slug(t){ var s = String(t || '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 24).replace(/_+$/g, ''); return s || 'loop'; }
  function say(m, k){ var e = $('mll-status'); e.textContent = m || ''; e.className = 'mls-status' + (k ? ' ' + k : ''); }
  function inTg(){ return !!(window.mlTelegramInitData && window.mlTelegramInitData()); }
  function mark(){
    [['mll-pattern', 'pattern'], ['mll-motion', 'motion'], ['mll-dir', 'dir'], ['mll-shape', 'shape'], ['mll-out', 'out']].forEach(function(m){
      [].forEach.call($(m[0]).children, function(b){ b.classList.toggle('on', b.dataset.k === S[m[1]]); });
    });
    $('mll-dirbox').style.display = S.motion === 'slide' ? '' : 'none';
    $('mll-embox').style.display = S.pattern === 'emoji' ? '' : 'none';
  }
  function frame(now){
    if (root.style.display === 'none') { raf = 0; return; }
    var dur = (+S.dur || 2) * 1000; draw(cx, S, 240, ((now - t0) % dur) / dur); raf = requestAnimationFrame(frame);
  }
  function play(){ if (!raf) { t0 = performance.now(); raf = requestAnimationFrame(frame); } }
  function bind(id, list, key){ $(id).addEventListener('click', function(e){ var b = e.target.closest('[data-k]'); if (!b) return; S[key] = b.dataset.k; mark(); }); }
  bind('mll-pattern', PATTERNS, 'pattern'); bind('mll-motion', MOTIONS, 'motion'); bind('mll-dir', DIRS, 'dir'); bind('mll-shape', SHAPES, 'shape'); bind('mll-out', 0, 'out');
  $('mll-c1').addEventListener('input', function(e){ S.c1 = e.target.value; }); $('mll-c2').addEventListener('input', function(e){ S.c2 = e.target.value; });
  $('mll-emoji').addEventListener('input', function(e){ S.emoji = e.target.value || '\u2B50'; });
  $('mll-cell').addEventListener('input', function(e){ S.cell = +e.target.value; });
  $('mll-speed').addEventListener('change', function(e){ S.speed = +e.target.value; });
  $('mll-dur').addEventListener('change', function(e){ S.dur = +e.target.value; t0 = performance.now(); });
  function autoLink(){ if (!linkTouched) $('mll-name').value = slug($('mll-title').value) + '_' + suffix; }
  $('mll-title').addEventListener('input', autoLink);
  $('mll-name').addEventListener('input', function(){ linkTouched = true; });
  $('mll-dice').addEventListener('click', function(){ linkTouched = false; suffix = rnd(); autoLink(); });

  async function renderWebm(){
    var initData = window.mlTelegramInitData && window.mlTelegramInitData();
    if (!initData) throw new Error("WEBM yaratish uchun MotionLab'ni Telegram ichida oching");
    var size = S.out === 'sticker' ? 512 : 100, nF = Math.round((+S.dur || 2) * 30), form = new FormData();
    form.append('initData', initData); form.append('size', String(size)); form.append('fps', '30'); form.append('frameCount', String(nF));
    var c = document.createElement('canvas'), x; c.width = c.height = size; x = c.getContext('2d');
    for (var i = 0; i < nF; i++) {
      draw(x, S, size, i / nF);
      var fb = await new Promise(function(ok, no){ c.toBlob(function(b){ b ? ok(b) : no(new Error('PNG kadr yaratilmadi')); }, 'image/png'); });
      form.append('frames', fb, 'frame_' + String(i).padStart(3, '0') + '.png');
      if (i % 10 === 0) say('Kadrlar tayyorlanmoqda\u2026 ' + Math.round(i / nF * 100) + '%');
    }
    say('Serverda WEBM kodlanmoqda\u2026');
    var ctl = new AbortController(), tmo = setTimeout(function(){ ctl.abort(); }, 100000), res;
    try { res = await window.mlFetch('/api/render/transparent-webm', { method: 'POST', body: form, signal: ctl.signal }); }
    catch (fe) { throw new Error(fe && fe.name === 'AbortError' ? 'Server 100 soniyada javob bermadi' : (fe && fe.message) || "Serverga ulanib bo\u2018lmadi"); }
    finally { clearTimeout(tmo); }
    if (!res.ok) { var er = await res.json().catch(function(){ return {}; }); throw new Error(er.detail || ('Server xatosi: ' + res.status)); }
    var blob = await res.blob(); if (!blob.size) throw new Error("Server bo\u2018sh WEBM qaytardi"); return blob;
  }
  function setBusy(v){ busy = v; $('mll-add').disabled = v; $('mll-dl').disabled = v; }
  async function download(){
    if (busy) return; setBusy(true);
    try { var b = await renderWebm(), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'loop-' + (S.out === 'sticker' ? '512' : '100') + '.webm'; document.body.appendChild(a); a.click(); a.remove(); say('\u2713 WEBM tayyor (' + Math.round(b.size / 1024) + ' KB).', 'ok'); }
    catch (e) { say('Xatolik: ' + (e.message || e), 'err'); } finally { setBusy(false); }
  }
  async function add(){
    if (busy) return;
    var title = $('mll-title').value.trim(), name = $('mll-name').value.trim();
    if (!title || !name) { say('To\u2018plam nomi va linkni kiriting.', 'err'); return; }
    setBusy(true);
    try {
      var blob = await renderWebm(); say('Telegram\u2019ga yuborilmoqda\u2026'); var data;
      if (S.out === 'emoji') data = await window.mlAddEmojiToPack({ name: name, title: title, emoji: '\u2728', blob: blob, kind: 'webm' });
      else {
        var fd = new FormData(); fd.append('pack_name', name); fd.append('title', title); fd.append('emoji', '\u2728'); fd.append('sticker', blob, 'sticker.webm');
        var res = await window.mlFetch('/api/stickers/upload-video', { method: 'POST', body: fd }); data = await res.json().catch(function(){ return {}; });
        if (!res.ok) throw new Error(data.detail || data.message || ('Server xatosi: ' + res.status));
        var tg = window.Telegram && window.Telegram.WebApp; if (data.pack_url) { if (tg && tg.openTelegramLink) tg.openTelegramLink(data.pack_url); else window.open(data.pack_url, '_blank'); }
      }
      say('\u2713 ' + (data && data.action === 'added' ? 'To\u2018plamga qo\u2018shildi.' : 'To\u2018plam yaratildi.') + ' Yana qo\u2018shish uchun sozlamani o\u2018zgartirib qayta bosing.', 'ok');
    } catch (e) { say('Xatolik: ' + (e.message || e), 'err'); } finally { setBusy(false); }
  }
  $('mll-add').addEventListener('click', add); $('mll-dl').addEventListener('click', download);
  function open(){ suffix = suffix || rnd(); autoLink(); $('mll-tgwarn').style.display = inTg() ? 'none' : ''; mark(); root.style.display = 'block'; root.scrollTop = 0; play(); }
  function close(){ root.style.display = 'none'; }
  $('mll-back').addEventListener('click', close);
  mark();
  window.mlLoop = { open: open, close: close, isOpen: function(){ return root.style.display !== 'none'; }, state: S };
})();
