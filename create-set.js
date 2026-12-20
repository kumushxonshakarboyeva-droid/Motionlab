// Create Emoji Set: rasm fayllar, ZIP yoki yozilgan emojilardan custom emoji to'plami (100x100 PNG) yaratadi.
(function(){
  var $ = function(id){ return document.getElementById(id); };
  var MAX = 200, IMG_RE = /\.(png|jpe?g|webp|gif|bmp)$/i;
  var root = document.createElement('div'); root.id = 'ml-create'; root.className = 'mls'; root.style.display = 'none';
  root.innerHTML =
    '<div class="mls-head"><button type="button" class="mls-back" id="mlc-back" aria-label="Orqaga">\u2190</button><div><div class="mls-title">Emoji to\u2018plam yaratish</div><div class="mls-sub">Rasm, ZIP yoki emojilardan \u2014 100\u00D7100 custom emoji</div></div></div>' +
    '<div class="mls-body">' +
      '<div class="mls-warn" id="mlc-tgwarn" style="display:none">\u26A0\uFE0F Yuborish faqat MotionLab\u2019ni Telegram ichida ochganda ishlaydi. Tayyorlash va ko\u2018rish hamma joyda ishlaydi.</div>' +
      '<div class="mlc-src">' +
        '<button type="button" class="mls-btn" id="mlc-pick">\uD83D\uDDBC Rasmlar</button>' +
        '<button type="button" class="mls-btn" id="mlc-zip">\uD83D\uDCE6 ZIP</button>' +
      '</div>' +
      '<input type="file" id="mlc-files" accept="image/*" multiple hidden><input type="file" id="mlc-zipf" accept=".zip,application/zip" hidden>' +
      '<label for="mlc-emojis">Yoki emojilarni yozing</label>' +
      '<div class="mls-row"><input id="mlc-emojis" type="text" placeholder="\uD83D\uDE00\uD83D\uDD25\u2764\uFE0F\uD83C\uDF89" autocomplete="off"><button type="button" class="mls-btn" id="mlc-addem">+ Qo\u2018shish</button></div>' +
      '<label>Sig\u2018dirish usuli</label>' +
      '<div class="mlc-fit" id="mlc-fit"><button type="button" class="mls-btn on" data-fit="contain">Butun rasm</button><button type="button" class="mls-btn" data-fit="cover">To\u2018ldirib kesish</button></div>' +
      '<div class="mls-total" id="mlc-count">0 ta tayyor</div>' +
      '<div class="mlc-grid" id="mlc-grid"></div>' +
      '<label for="mlc-title">To\u2018plam nomi</label><input id="mlc-title" type="text" maxlength="64" autocomplete="off">' +
      '<label for="mlc-name">Link (qisqa nom)</label><div class="mls-row"><input id="mlc-name" type="text" maxlength="40" autocomplete="off" autocapitalize="off" spellcheck="false"><button type="button" class="mls-btn mls-dice" id="mlc-dice" aria-label="Yangi link">\uD83C\uDFB2</button></div>' +
      '<label for="mlc-emoji">Belgi emoji (hammasi uchun)</label><input id="mlc-emoji" type="text" maxlength="4" value="\u2728" autocomplete="off">' +
      '<button type="button" class="mls-btn mls-primary" id="mlc-go" disabled>\u25B6 To\u2018plam yaratish</button>' +
      '<div id="mlc-status" class="mls-status" role="status"></div>' +
      '<div class="mls-actions"><button type="button" class="mls-btn" id="mlc-reset" style="display:none">\u21BA Yangi to\u2018plam</button></div>' +
      '<div class="mls-note">Faqat o\u2018zingizniki yoki ruxsat berilgan rasmlardan foydalaning. Bitta to\u2018plamga ko\u2018pi bilan ' + MAX + ' ta emoji sig\u2018adi.</div>' +
    '</div>';
  document.body.appendChild(root);
  var css = document.createElement('style');
  css.textContent = '.mlc-src,.mlc-fit{display:grid;grid-template-columns:1fr 1fr;gap:8px}.mlc-fit .on{background:rgba(125,92,255,.28);border-color:#8a6cff}' +
    '.mlc-grid{display:grid;grid-template-columns:repeat(5,1fr);gap:8px;max-height:260px;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;padding:6px;border:1px solid #2d3443;border-radius:14px;background:rgba(255,255,255,.02)}.mlc-grid:empty{display:none}.mlc-it{position:relative;aspect-ratio:1/1;border-radius:12px;border:1px solid #2d3443;background:repeating-conic-gradient(#222836 0 25%,#1a1f2b 0 50%) 0 0/14px 14px;overflow:hidden}' +
    '.mlc-it img{width:100%;height:100%;display:block;object-fit:contain}.mlc-x{position:absolute;top:2px;right:2px;width:26px;height:26px;border-radius:50%;border:0;background:rgba(0,0,0,.65);color:#fff;font-size:14px;line-height:26px;padding:0}' +
    '.mlc-it.bad{outline:2px solid #ff7a7a}';
  document.head.appendChild(css);

  var items = [], fit = 'contain', busy = false, done = false, linkTouched = false, suffix = rnd();
  function rnd(){ var a = 'abcdefghijklmnopqrstuvwxyz0123456789', s = ''; for (var i = 0; i < 5; i++) s += a.charAt(Math.floor(Math.random() * a.length)); return s; }
  function slug(t){ var s = String(t || '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 24).replace(/_+$/g, ''); return s || 'emoji_set'; }
  function say(m, k){ var e = $('mlc-status'); e.textContent = m || ''; e.className = 'mls-status' + (k ? ' ' + k : ''); }
  function inTg(){ return !!(window.mlTelegramInitData && window.mlTelegramInitData()); }
  function autoLink(){ if (!linkTouched) $('mlc-name').value = slug($('mlc-title').value) + '_' + suffix; }
  function sync(){
    $('mlc-count').textContent = items.length + ' ta tayyor' + (items.length >= MAX ? ' (limit)' : '');
    $('mlc-go').disabled = busy || done || !items.length || !$('mlc-title').value.trim() || !$('mlc-name').value.trim();
    var g = $('mlc-grid'); g.innerHTML = '';
    items.forEach(function(it, i){
      var d = document.createElement('div'); d.className = 'mlc-it'; var im = document.createElement('img'); im.src = it.url; im.alt = it.name || ('emoji ' + (i + 1)); d.appendChild(im);
      var x = document.createElement('button'); x.type = 'button'; x.className = 'mlc-x'; x.textContent = '\u2715'; x.setAttribute('aria-label', 'Olib tashlash');
      x.addEventListener('click', function(){ if (busy) return; URL.revokeObjectURL(it.url); items.splice(items.indexOf(it), 1); sync(); }); d.appendChild(x); g.appendChild(d);
    });
  }
  function toPng(draw){
    var c = document.createElement('canvas'); c.width = c.height = 100; var x = c.getContext('2d'); x.clearRect(0, 0, 100, 100); draw(x);
    return new Promise(function(res){ c.toBlob(res, 'image/png'); });
  }
  async function add(blob, name){
    if (items.length >= MAX) return false;
    var bmp; try { bmp = await createImageBitmap(blob); } catch (e) { return false; }
    var png = await toPng(function(x){
      var s = fit === 'cover' ? Math.max(100 / bmp.width, 100 / bmp.height) : Math.min(100 / bmp.width, 100 / bmp.height), w = bmp.width * s, h = bmp.height * s;
      x.imageSmoothingQuality = 'high'; x.drawImage(bmp, (100 - w) / 2, (100 - h) / 2, w, h);
    });
    if (bmp.close) bmp.close();
    items.push({ blob: png, url: URL.createObjectURL(png), name: name }); return true;
  }
  async function addFiles(files){
    var n = 0, skipped = 0; say('Tayyorlanmoqda\u2026');
    for (var i = 0; i < files.length; i++) { if (await add(files[i], files[i].name)) n++; else skipped++; }
    sync(); say(n + ' ta qo\u2018shildi' + (skipped ? ', ' + skipped + ' ta o\u2018qib bo\u2018lmadi/limitdan oshdi' : '') + '.', n ? 'ok' : 'err');
  }
  // --- ZIP o'qish (kutubxonasiz): saqlangan (0) va deflate (8) fayllar
  async function readZip(buf){
    var dv = new DataView(buf), u8 = new Uint8Array(buf), eocd = -1;
    for (var i = buf.byteLength - 22; i >= Math.max(0, buf.byteLength - 65557); i--) if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
    if (eocd < 0) throw new Error('ZIP fayl emas yoki buzilgan.');
    var n = dv.getUint16(eocd + 10, true), p = dv.getUint32(eocd + 16, true), out = [], dec = new TextDecoder();
    for (var k = 0; k < n; k++) {
      if (dv.getUint32(p, true) !== 0x02014b50) break;
      var method = dv.getUint16(p + 10, true), csize = dv.getUint32(p + 20, true), nl = dv.getUint16(p + 28, true), el = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), off = dv.getUint32(p + 42, true);
      var name = dec.decode(u8.subarray(p + 46, p + 46 + nl)); p += 46 + nl + el + cl;
      if (/\/$/.test(name) || /(^|\/)(__MACOSX|\.)/.test(name) || !IMG_RE.test(name)) continue;
      var lnl = dv.getUint16(off + 26, true), lel = dv.getUint16(off + 28, true), start = off + 30 + lnl + lel, data = u8.subarray(start, start + csize);
      if (method === 0) out.push({ name: name, blob: new Blob([data]) });
      else if (method === 8 && window.DecompressionStream) {
        var ds = new DecompressionStream('deflate-raw'), w = ds.writable.getWriter(); w.write(data); w.close();
        out.push({ name: name, blob: await new Response(ds.readable).blob() });
      }
    }
    out.sort(function(a, b){ return a.name.localeCompare(b.name, undefined, { numeric: true }); });
    return out;
  }
  async function addZip(file){
    try {
      say('ZIP ochilmoqda\u2026'); var list = await readZip(await file.arrayBuffer());
      if (!list.length) { say('ZIP ichida rasm topilmadi (PNG, JPG, WEBP, GIF).', 'err'); return; }
      var n = 0; for (var i = 0; i < list.length; i++) if (await add(list[i].blob, list[i].name)) n++;
      sync(); say(n + ' / ' + list.length + ' ta rasm qo\u2018shildi.', n ? 'ok' : 'err');
    } catch (e) { say('ZIP xatosi: ' + (e.message || e), 'err'); }
  }
  async function addEmojis(){
    var txt = $('mlc-emojis').value, parts = [];
    if (window.Intl && Intl.Segmenter) { var sg = new Intl.Segmenter(undefined, { granularity: 'grapheme' }); for (var s of sg.segment(txt)) parts.push(s.segment); } else parts = Array.from(txt);
    parts = parts.filter(function(g){ return /\p{Extended_Pictographic}|\p{Regional_Indicator}/u.test(g); });
    if (!parts.length) { say('Emoji topilmadi. Telefon klaviaturasidan emoji kiriting.', 'err'); return; }
    var n = 0;
    for (var i = 0; i < parts.length && items.length < MAX; i++) {
      var png = await toPng(function(x){ x.font = '78px "Apple Color Emoji","Noto Color Emoji","Segoe UI Emoji",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(parts[i], 50, 54); });
      items.push({ blob: png, url: URL.createObjectURL(png), name: parts[i] }); n++;
    }
    $('mlc-emojis').value = ''; sync(); say(n + ' ta emoji qo\u2018shildi.', 'ok');
  }
  async function go(){
    if (busy || !items.length) return;
    if (!inTg()) { $('mlc-tgwarn').style.display = ''; say('Avval MotionLab\u2019ni Telegram ichida oching.', 'err'); return; }
    busy = true; sync(); $('mlc-go').disabled = true;
    try {
      var data = await window.mlCreateEmojiPack({ title: $('mlc-title').value, name: $('mlc-name').value, emoji: $('mlc-emoji').value,
        tiles: items.map(function(it){ return { blob: it.blob, ext: 'png', kind: 'png' }; }), onStatus: function(m){ say(m); } });
      done = true; say('\u2713 Tayyor: ' + (data.sticker_count || items.length) + ' ta emoji ' + (data.action === 'added' ? 'mavjud to\u2018plamga qo\u2018shildi.' : 'to\u2018plami yaratildi.'), 'ok');
      $('mlc-reset').style.display = '';
    } catch (e) { say('Xatolik: ' + (e.message || e), 'err'); }
    finally { busy = false; sync(); }
  }
  function reset(){ items.forEach(function(it){ URL.revokeObjectURL(it.url); }); items = []; done = false; linkTouched = false; suffix = rnd(); $('mlc-title').value = ''; $('mlc-name').value = ''; say(''); $('mlc-reset').style.display = 'none'; sync(); }
  function open(){ $('mlc-tgwarn').style.display = inTg() ? 'none' : ''; root.style.display = 'block'; root.scrollTop = 0; sync(); }
  function close(){ root.style.display = 'none'; }

  $('mlc-back').addEventListener('click', close);
  $('mlc-pick').addEventListener('click', function(){ $('mlc-files').click(); });
  $('mlc-zip').addEventListener('click', function(){ $('mlc-zipf').click(); });
  $('mlc-files').addEventListener('change', function(e){ var f = [].slice.call(e.target.files); e.target.value = ''; if (f.length) addFiles(f); });
  $('mlc-zipf').addEventListener('change', function(e){ var f = e.target.files[0]; e.target.value = ''; if (f) addZip(f); });
  $('mlc-addem').addEventListener('click', addEmojis);
  $('mlc-emojis').addEventListener('keydown', function(e){ if (e.key === 'Enter') { e.preventDefault(); addEmojis(); } });
  $('mlc-fit').addEventListener('click', function(e){ var b = e.target.closest('[data-fit]'); if (!b) return; fit = b.dataset.fit; [].forEach.call($('mlc-fit').children, function(x){ x.classList.toggle('on', x === b); }); });
  $('mlc-title').addEventListener('input', function(){ autoLink(); sync(); });
  $('mlc-name').addEventListener('input', function(){ linkTouched = true; sync(); });
  $('mlc-dice').addEventListener('click', function(){ linkTouched = false; suffix = rnd(); autoLink(); sync(); });
  $('mlc-go').addEventListener('click', go);
  $('mlc-reset').addEventListener('click', reset);
  window.mlCreateSet = { open: open, close: close, isOpen: function(){ return root.style.display !== 'none'; }, count: function(){ return items.length; } };
})();
