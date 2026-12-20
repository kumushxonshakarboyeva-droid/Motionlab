// Vector Font Generator: vektor konturli harflar (kontur, qo'sh kontur, neon, punktir, 3D soya). PNG emoji, SVG va alifbo to'plami.
(function(){
  var $ = function(id){ return document.getElementById(id); };
  var STYLES = [['outline', 'Kontur'], ['double', 'Qo\u2018sh kontur'], ['neon', 'Neon'], ['dashed', 'Punktir'], ['extrude', '3D soya'], ['fillout', 'Kontur + to\u2018ldirish']];
  var CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ\u011E\u00D6\u015E\u00C7\u02BC0123456789'.split('');
  var S = { style: 'outline', font: 'Arial Black', c1: '#ff3d8b', c2: '#ffd23b', w: 5, bg: false, bgc: '#10131b', text: 'A', out: 100 };

  var root = document.createElement('div'); root.id = 'ml-vec'; root.className = 'mls'; root.style.display = 'none';
  root.innerHTML =
    '<div class="mls-head"><button type="button" class="mls-back" id="mlv-back" aria-label="Orqaga">\u2190</button><div><div class="mls-title">Vector Font Generator</div><div class="mls-sub">Vektor konturli harflar: PNG emoji, SVG, alifbo to\u2018plami</div></div></div>' +
    '<div class="mls-body">' +
      '<div class="mll-prev"><canvas id="mlv-cv" width="480" height="480" aria-label="Ko\u2018rinish"></canvas></div>' +
      '<label for="mlv-text">Harf (1\u20132 ta)</label><input id="mlv-text" type="text" maxlength="2" value="A" autocomplete="off">' +
      '<label>Uslub</label><div class="mll-chips" id="mlv-style">' + STYLES.map(function(x){ return '<button type="button" class="mls-btn" data-k="' + x[0] + '">' + x[1] + '</button>'; }).join('') + '</div>' +
      '<label for="mlv-font">Shrift</label><select id="mlv-font"></select>' +
      '<div class="mll-two"><div><label for="mlv-c1">Kontur rangi</label><input id="mlv-c1" type="color" value="#ff3d8b"></div><div><label for="mlv-c2">Ikkinchi rang</label><input id="mlv-c2" type="color" value="#ffd23b"></div></div>' +
      '<label for="mlv-w">Kontur qalinligi</label><input id="mlv-w" type="range" min="2" max="12" value="5">' +
      '<label style="display:flex;gap:10px;align-items:center;font-size:14px;margin-top:8px"><input type="checkbox" id="mlv-bg" style="width:22px;height:22px"> Orqa fon rangi</label><input id="mlv-bgc" type="color" value="#10131b" style="display:none;width:100%;height:46px;border:1px solid #2d3443;border-radius:12px;background:#171b26;padding:3px">' +
      '<div class="mls-warn" id="mlv-tgwarn" style="display:none">\u26A0\uFE0F To\u2018plamga yuborish faqat MotionLab\u2019ni Telegram ichida ochganda ishlaydi. PNG/SVG yuklash hamma joyda ishlaydi.</div>' +
      '<label for="mlv-title">To\u2018plam nomi</label><input id="mlv-title" type="text" maxlength="64" autocomplete="off">' +
      '<label for="mlv-name">Link (qisqa nom)</label><div class="mls-row"><input id="mlv-name" type="text" maxlength="40" autocomplete="off" autocapitalize="off" spellcheck="false"><button type="button" class="mls-btn mls-dice" id="mlv-dice" aria-label="Yangi link">\uD83C\uDFB2</button></div>' +
      '<button type="button" class="mls-btn mls-primary" id="mlv-add">\uFF0B Shu harfni to\u2018plamga qo\u2018shish</button>' +
      '<button type="button" class="mls-btn mls-primary" id="mlv-alpha" style="background:linear-gradient(135deg,#2a8f66,#3a8dff)">\uD83D\uDD24 Butun alifbo to\u2018plami (' + CHARS.length + ' ta)</button>' +
      '<div class="mlc-src"><button type="button" class="mls-btn" id="mlv-png">\u2B07 PNG 100\u00D7100</button><button type="button" class="mls-btn" id="mlv-svg">\u2B07 SVG</button></div>' +
      '<div class="mls-hint">SVG\u2019da harf matn sifatida saqlanadi (shrift o\u2018rnatilgan qurilmada to\u2018g\u2018ri ko\u2018rinadi). PNG hamma joyda bir xil.</div>' +
      '<div id="mlv-status" class="mls-status" role="status"></div>' +
    '</div>';
  document.body.appendChild(root);
  var vcss = document.createElement('style');
  vcss.textContent = '#ml-vec select{width:100%;box-sizing:border-box;min-height:50px;border:1px solid #2d3443;background:#171b26;color:#fff;border-radius:14px;padding:12px 14px;font-size:16px}#ml-vec input[type=range]{width:100%;height:36px}#ml-vec .mll-two input[type=color]{width:100%;height:46px;border:1px solid #2d3443;border-radius:12px;background:#171b26;padding:3px}';
  document.head.appendChild(vcss);

  function esc(t){ return String(t).replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
  function fitSize(ctx, txt, fam, u){ var sz = 78 * u; ctx.font = '900 ' + sz + 'px "' + fam + '"'; var w = ctx.measureText(txt).width; if (w > 80 * u) sz = sz * 80 * u / w; return sz; }
  function paint(ctx, size, txt, st){
    var u = size / 100, fam = st.font; ctx.clearRect(0, 0, size, size);
    if (st.bg) { ctx.fillStyle = st.bgc; ctx.fillRect(0, 0, size, size); }
    var sz = fitSize(ctx, txt, fam, u), x = 50 * u, y = 53 * u, w = st.w * u;
    ctx.save(); ctx.font = '900 ' + sz + 'px "' + fam + '"'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.miterLimit = 2;
    var k = st.style;
    if (k === 'outline') { ctx.strokeStyle = st.c1; ctx.lineWidth = w; ctx.strokeText(txt, x, y); }
    else if (k === 'double') { ctx.strokeStyle = st.c1; ctx.lineWidth = w * 2.1; ctx.strokeText(txt, x, y); ctx.strokeStyle = st.c2; ctx.lineWidth = w * .7; ctx.strokeText(txt, x, y); }
    else if (k === 'neon') { ctx.strokeStyle = st.c1; ctx.shadowColor = st.c1; ctx.shadowBlur = 9 * u; ctx.lineWidth = w * .9; ctx.strokeText(txt, x, y); ctx.strokeText(txt, x, y); ctx.shadowBlur = 0; ctx.strokeStyle = st.c2; ctx.lineWidth = w * .35; ctx.strokeText(txt, x, y); }
    else if (k === 'dashed') { ctx.strokeStyle = st.c1; ctx.lineWidth = w; ctx.setLineDash([w * 1.7, w * 1.2]); ctx.strokeText(txt, x, y); }
    else if (k === 'extrude') {
      var dep = Math.round(5 + st.w * .8);
      ctx.fillStyle = st.c2; ctx.strokeStyle = st.c2; ctx.lineWidth = w * .5;
      for (var i = dep; i >= 1; i--) { ctx.fillText(txt, x + i * .8 * u, y + i * .8 * u); ctx.strokeText(txt, x + i * .8 * u, y + i * .8 * u); }
      ctx.fillStyle = st.c1; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(1.5, w * .35) * u / u; ctx.fillText(txt, x, y); ctx.strokeText(txt, x, y);
    }
    else { ctx.fillStyle = st.c2; ctx.fillText(txt, x, y); ctx.strokeStyle = st.c1; ctx.lineWidth = w; ctx.strokeText(txt, x, y); }
    ctx.restore();
  }
  function svg(txt, st){
    var sz = 58, f = 'font-family="' + esc(st.font) + ', sans-serif" font-weight="900" font-size="' + sz + '" text-anchor="middle" dominant-baseline="central" stroke-linejoin="round" stroke-linecap="round"', t = esc(txt), w = st.w, o = '';
    function tx(extra, dx, dy){ return '<text x="' + (50 + (dx || 0)) + '" y="' + (53 + (dy || 0)) + '" ' + f + ' ' + extra + '>' + t + '</text>'; }
    if (st.bg) o += '<rect width="100" height="100" fill="' + st.bgc + '"/>';
    var k = st.style;
    if (k === 'outline') o += tx('fill="none" stroke="' + st.c1 + '" stroke-width="' + w + '"');
    else if (k === 'double') o += tx('fill="none" stroke="' + st.c1 + '" stroke-width="' + (w * 2.1) + '"') + tx('fill="none" stroke="' + st.c2 + '" stroke-width="' + (w * .7) + '"');
    else if (k === 'neon') o = '<defs><filter id="g" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>' + o + tx('fill="none" stroke="' + st.c1 + '" stroke-width="' + (w * .9) + '" filter="url(#g)"') + tx('fill="none" stroke="' + st.c2 + '" stroke-width="' + (w * .35) + '"');
    else if (k === 'dashed') o += tx('fill="none" stroke="' + st.c1 + '" stroke-width="' + w + '" stroke-dasharray="' + (w * 1.7) + ' ' + (w * 1.2) + '"');
    else if (k === 'extrude') { var dep = Math.round(5 + w * .8); for (var i = dep; i >= 1; i--) o += tx('fill="' + st.c2 + '" stroke="' + st.c2 + '" stroke-width="' + (w * .5) + '"', i * .8, i * .8); o += tx('fill="' + st.c1 + '" stroke="#fff" stroke-width="' + Math.max(1.5, w * .35) + '"'); }
    else o += tx('fill="' + st.c2 + '" stroke="' + st.c1 + '" stroke-width="' + w + '"');
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="512" height="512">' + o + '</svg>';
  }
  window.mlVecPaint = paint; window.mlVecSvg = svg;

  // ---- UI
  var cv = $('mlv-cv'), cx = cv.getContext('2d'), suffix = '', linkTouched = false, busy = false;
  function rnd(){ var a = 'abcdefghijklmnopqrstuvwxyz0123456789', s = ''; for (var i = 0; i < 5; i++) s += a.charAt(Math.floor(Math.random() * a.length)); return s; }
  function slug(t){ var s = String(t || '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 24).replace(/_+$/g, ''); return s || 'vector'; }
  function say(m, k){ var e = $('mlv-status'); e.textContent = m || ''; e.className = 'mls-status' + (k ? ' ' + k : ''); }
  function inTg(){ return !!(window.mlTelegramInitData && window.mlTelegramInitData()); }
  async function ensureFont(){ try { await Promise.race([document.fonts.load('900 60px "' + S.font + '"'), new Promise(function(r){ setTimeout(r, 1500); })]); } catch (e) {} }
  var pending = 0;
  async function redraw(){ var id = ++pending; await ensureFont(); if (id !== pending) return; paint(cx, 480, S.text || 'A', S); }
  function mark(){ [].forEach.call($('mlv-style').children, function(b){ b.classList.toggle('on', b.dataset.k === S.style); }); $('mlv-bgc').style.display = S.bg ? '' : 'none'; }
  function fillFonts(){
    var sel = $('mlv-font'), src = document.getElementById('fontFamily'), seen = {}, list = [];
    if (src) [].forEach.call(src.options, function(o){ var v = o.value || o.text; if (v && !seen[v]) { seen[v] = 1; list.push(v); } });
    ['Arial Black', 'Impact', 'Georgia', 'Trebuchet MS', 'Verdana', 'Courier New'].forEach(function(v){ if (!seen[v]) { seen[v] = 1; list.push(v); } });
    sel.innerHTML = ''; list.forEach(function(v){ var o = document.createElement('option'); o.value = o.textContent = v; o.style.fontFamily = '"' + v + '"'; sel.appendChild(o); });
    sel.value = seen['Arial Black'] ? 'Arial Black' : list[0]; S.font = sel.value;
  }
  function autoLink(){ if (!linkTouched) $('mlv-name').value = slug($('mlv-title').value) + '_' + suffix; }
  function blobOf(txt, size){ var c = document.createElement('canvas'); c.width = c.height = size; paint(c.getContext('2d'), size, txt, S); return new Promise(function(ok){ c.toBlob(ok, 'image/png'); }); }
  function save(blob, name){ var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); }
  function setBusy(v){ busy = v; ['mlv-add', 'mlv-alpha', 'mlv-png', 'mlv-svg'].forEach(function(id){ $(id).disabled = v; }); }
  async function addOne(){
    if (busy) return; var title = $('mlv-title').value.trim(), name = $('mlv-name').value.trim();
    if (!title || !name) { say('To\u2018plam nomi va linkni kiriting.', 'err'); return; }
    setBusy(true);
    try { await ensureFont(); var b = await blobOf(S.text || 'A', 100); var d = await window.mlAddEmojiToPack({ name: name, title: title, emoji: '\u2728', blob: b, kind: 'png' }); say('\u2713 ' + (d && d.action === 'added' ? 'To\u2018plamga qo\u2018shildi.' : 'To\u2018plam yaratildi.'), 'ok'); }
    catch (e) { say('Xatolik: ' + (e.message || e), 'err'); } finally { setBusy(false); }
  }
  async function alphabet(){
    if (busy) return; var title = $('mlv-title').value.trim(), name = $('mlv-name').value.trim();
    if (!title || !name) { say('To\u2018plam nomi va linkni kiriting.', 'err'); return; }
    setBusy(true);
    try {
      await ensureFont(); var tiles = [];
      for (var i = 0; i < CHARS.length; i++) { tiles.push({ blob: await blobOf(CHARS[i], 100), ext: 'png', kind: 'png' }); if (i % 8 === 0) say('Tayyorlanmoqda\u2026 ' + i + ' / ' + CHARS.length); }
      var d = await window.mlCreateEmojiPack({ title: title, name: name, emoji: '\u2728', tiles: tiles, onStatus: function(m){ say(m); } });
      say('\u2713 Alifbo to\u2018plami tayyor: ' + (d.sticker_count || tiles.length) + ' ta emoji.', 'ok');
    } catch (e) { say('Xatolik: ' + (e.message || e), 'err'); } finally { setBusy(false); }
  }
  $('mlv-style').addEventListener('click', function(e){ var b = e.target.closest('[data-k]'); if (!b) return; S.style = b.dataset.k; mark(); redraw(); });
  $('mlv-text').addEventListener('input', function(e){ S.text = e.target.value.slice(0, 2) || 'A'; redraw(); });
  $('mlv-font').addEventListener('change', function(e){ S.font = e.target.value; redraw(); });
  $('mlv-c1').addEventListener('input', function(e){ S.c1 = e.target.value; redraw(); }); $('mlv-c2').addEventListener('input', function(e){ S.c2 = e.target.value; redraw(); });
  $('mlv-w').addEventListener('input', function(e){ S.w = +e.target.value; redraw(); });
  $('mlv-bg').addEventListener('change', function(e){ S.bg = e.target.checked; mark(); redraw(); }); $('mlv-bgc').addEventListener('input', function(e){ S.bgc = e.target.value; redraw(); });
  $('mlv-title').addEventListener('input', autoLink); $('mlv-name').addEventListener('input', function(){ linkTouched = true; });
  $('mlv-dice').addEventListener('click', function(){ linkTouched = false; suffix = rnd(); autoLink(); });
  $('mlv-add').addEventListener('click', addOne); $('mlv-alpha').addEventListener('click', alphabet);
  $('mlv-png').addEventListener('click', async function(){ await ensureFont(); save(await blobOf(S.text || 'A', 100), 'vector-' + slug(S.text) + '-100x100.png'); say('\u2713 PNG yuklandi.', 'ok'); });
  $('mlv-svg').addEventListener('click', function(){ save(new Blob([svg(S.text || 'A', S)], { type: 'image/svg+xml' }), 'vector-' + slug(S.text) + '.svg'); say('\u2713 SVG yuklandi.', 'ok'); });
  function open(){ if (!$('mlv-font').options.length) fillFonts(); suffix = suffix || rnd(); autoLink(); $('mlv-tgwarn').style.display = inTg() ? 'none' : ''; mark(); root.style.display = 'block'; root.scrollTop = 0; redraw(); }
  function close(){ root.style.display = 'none'; }
  $('mlv-back').addEventListener('click', close);
  window.mlVec = { open: open, close: close, isOpen: function(){ return root.style.display !== 'none'; }, state: S };
})();
