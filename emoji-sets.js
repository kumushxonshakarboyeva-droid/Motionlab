// Copy Emoji Set / Combine Emoji Set: boshqa to'plam(lar)dagi emoji yoki stikerlarni yangi to'plamga ko'chiradi.
// Ish serverda bo'laklab bajariladi (/api/emoji-set/info, /api/emoji-set/copy); to'xtab qolsa, qolgan joyidan davom ettiriladi.
(function(){
  var $ = function(id){ return document.getElementById(id); };
  var CHUNK = 10;
  var MODES = {
    copy:    { title: 'Emoji to\u2018plamni nusxalash', sub: 'Boshqa to\u2018plamni o\u2018zingizniki qilib oling', ph: 'https://t.me/addemoji/\u2026', go: 'Nusxalashni boshlash',   def: ' (nusxa)', min: 1, max: 1 },
    combine: { title: 'To\u2018plamlarni birlashtirish', sub: 'Bir nechta to\u2018plamni bittaga qo\u2018shing', ph: 'Har bir qatorga bitta havola:\nhttps://t.me/addemoji/\u2026\nhttps://t.me/addemoji/\u2026', go: 'Birlashtirishni boshlash', def: 'Birlashtirilgan to\u2018plam', min: 2, max: 10 }
  };

  var root = document.createElement('div'); root.id = 'ml-sets'; root.className = 'mls'; root.style.display = 'none';
  root.innerHTML =
    '<div class="mls-head"><button type="button" class="mls-back" id="mls-back" aria-label="Orqaga">\u2190</button><div><div class="mls-title" id="mls-title"></div><div class="mls-sub" id="mls-sub"></div></div></div>' +
    '<div class="mls-body">' +
      '<div class="mls-warn" id="mls-tgwarn" style="display:none">\u26A0\uFE0F Nusxalash faqat MotionLab\u2019ni Telegram ichida ochganda ishlaydi.</div>' +
      '<label for="mls-src" id="mls-srclabel">Manba to\u2018plam havolasi</label>' +
      '<textarea id="mls-src" rows="3" spellcheck="false" autocapitalize="off" autocomplete="off"></textarea>' +
      '<button type="button" class="mls-btn" id="mls-check">\uD83D\uDD0D Tekshirish</button>' +
      '<div id="mls-info" class="mls-info"></div>' +
      '<label for="mls-name-in">Yangi to\u2018plam nomi</label><input id="mls-name-in" type="text" maxlength="64" autocomplete="off">' +
      '<label for="mls-link">Link (qisqa nom)</label><div class="mls-row"><input id="mls-link" type="text" maxlength="40" autocomplete="off" autocapitalize="off" spellcheck="false"><button type="button" class="mls-btn mls-dice" id="mls-dice" aria-label="Yangi tasodifiy link">\uD83C\uDFB2</button></div>' +
      '<div class="mls-hint">Link nomga moslab o\u2018zi yoziladi, oxiriga 5 ta tasodifiy belgi qo\u2018shiladi. Mavjud to\u2018plam linkini yozsangiz, belgilar o\u2018shanga qo\u2018shiladi.</div>' +
      '<button type="button" class="mls-btn mls-primary" id="mls-go" disabled></button>' +
      '<div id="mls-prog" class="mls-prog" style="display:none"><div class="mls-bar"><i id="mls-fill"></i></div><div id="mls-progtxt" class="mls-progtxt"></div><button type="button" class="mls-btn" id="mls-stop">\u25A0 To\u2018xtatish</button></div>' +
      '<div id="mls-status" class="mls-status" role="status"></div>' +
      '<div class="mls-actions"><button type="button" class="mls-btn mls-primary" id="mls-open" style="display:none">Telegramda ochish</button><button type="button" class="mls-btn" id="mls-reset" style="display:none">\u21BA Yangidan boshlash</button></div>' +
      '<div class="mls-note">Faqat o\u2018zingizniki yoki ruxsat berilgan to\u2018plamlarni nusxalang. Mualliflik huquqiga rioya qiling.</div>' +
    '</div>';
  document.body.appendChild(root);

  var st = null;
  function fresh(mode){ return { mode: mode, info: null, offset: 0, total: 0, running: false, stop: false, started: false, done: false, packUrl: '', linkTouched: false }; }
  function mode(){ return MODES[st.mode]; }
  function say(msg, kind){ var el = $('mls-status'); el.textContent = msg || ''; el.className = 'mls-status' + (kind ? ' ' + kind : ''); }
  function rand5(){ var s = '', a = 'abcdefghijklmnopqrstuvwxyz0123456789'; for (var i = 0; i < 5; i++) s += a.charAt(Math.floor(Math.random() * a.length)); return s; }
  function slug(t){ var s = String(t || '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 24).replace(/_+$/g, ''); return s || 'emoji_set'; }
  function makeLink(){ return slug($('mls-name-in').value) + '_' + rand5(); }
  function refreshLink(){ if (!st.linkTouched && !st.started) $('mls-link').value = makeLink(); }
  function sourceList(){ return ($('mls-src').value || '').split(/[\s,;]+/).filter(Boolean); }
  function inTelegram(){ return !!(window.mlTelegramInitData && window.mlTelegramInitData()); }
  function lock(on){ ['mls-src', 'mls-name-in', 'mls-link', 'mls-dice', 'mls-check'].forEach(function(id){ $(id).disabled = !!on; }); }
  function syncGo(){
    var ok = !!st.info && !st.info.over_limit && st.info.total > 0 && !st.running && !st.done;
    var title = $('mls-name-in').value.trim(), link = $('mls-link').value.trim();
    $('mls-go').disabled = !(ok && title && link);
    $('mls-go').textContent = st.started && !st.done ? '\u25B6 Davom ettirish' : '\u25B6 ' + mode().go;
  }
  async function errText(res){ var j = null; try { j = await res.json(); } catch (e) {} return (j && (j.detail || j.message)) || ('Server xatosi: ' + res.status); }

  function open(m){
    if (!MODES[m]) return;
    st = fresh(m);
    var cfg = mode();
    $('mls-title').textContent = cfg.title; $('mls-sub').textContent = cfg.sub;
    $('mls-src').placeholder = cfg.ph; $('mls-src').rows = m === 'combine' ? 5 : 2; $('mls-src').value = '';
    $('mls-srclabel').textContent = m === 'combine' ? 'Manba to\u2018plamlar (kamida 2 ta, har biri alohida qatorda)' : 'Manba to\u2018plam havolasi';
    $('mls-name-in').value = ''; $('mls-link').value = ''; $('mls-info').innerHTML = '';
    $('mls-prog').style.display = 'none'; $('mls-open').style.display = 'none'; $('mls-reset').style.display = 'none';
    $('mls-fill').style.width = '0%'; say('');
    lock(false); syncGo();
    $('mls-tgwarn').style.display = inTelegram() ? 'none' : '';
    root.style.display = 'block'; root.scrollTop = 0;
  }
  function close(){ if (st && st.running) { st.stop = true; } root.style.display = 'none'; }
  function isOpen(){ return root.style.display !== 'none'; }

  async function check(){
    if (st.running) return;
    var list = sourceList(), cfg = mode();
    if (list.length < cfg.min) { say(st.mode === 'combine' ? 'Birlashtirish uchun kamida 2 ta to\u2018plam havolasini kiriting.' : 'To\u2018plam havolasini kiriting.', 'err'); return; }
    if (list.length > cfg.max) { say('Nusxalash uchun bitta to\u2018plam kerak. Bir nechtasi uchun \u201CBirlashtirish\u201Dni tanlang.', 'err'); return; }
    if (!inTelegram()) { $('mls-tgwarn').style.display = ''; say('Avval MotionLab\u2019ni Telegram ichida oching.', 'err'); return; }
    say('Tekshirilmoqda\u2026'); $('mls-check').disabled = true;
    try {
      var fd = new FormData(); fd.append('sources', list.join('\n'));
      var res = await window.mlFetch('/api/emoji-set/info', { method: 'POST', body: fd });
      if (!res.ok) throw new Error(await errText(res));
      var info = await res.json();
      if (st.mode === 'combine' && info.sets.length < 2) throw new Error('Birlashtirish uchun kamida 2 xil to\u2018plam kerak (takrorlari hisobga olinmaydi).');
      st.info = info; st.total = info.total;
      var html = info.sets.map(function(s){ return '<div class="mls-set"><b>' + esc(s.title) + '</b><span>' + s.count + ' ta \u2022 ' + (s.sticker_type === 'custom_emoji' ? 'emoji' : 'stiker') + '</span></div>'; }).join('');
      html += '<div class="mls-total' + (info.over_limit ? ' bad' : '') + '">Jami: <b>' + info.total + '</b> ta' + (info.over_limit ? ' \u2014 limit ' + info.limit + ' ta' : ' (limit ' + info.limit + ')') + '</div>';
      $('mls-info').innerHTML = html;
      if (!$('mls-name-in').value.trim()) { $('mls-name-in').value = st.mode === 'copy' ? (info.sets[0].title + mode().def).slice(0, 64) : mode().def; }
      refreshLink();
      say(info.over_limit ? 'Bitta to\u2018plamga ko\u2018pi bilan ' + info.limit + ' ta sig\u2018adi. Ba\u2019zi to\u2018plamlarni olib tashlang.' : 'Tayyor. Nomni va linkni tekshirib, boshlang.', info.over_limit ? 'err' : 'ok');
    } catch (e) {
      st.info = null; $('mls-info').innerHTML = '';
      say(e.message || 'Tekshirib bo\u2018lmadi', 'err');
    } finally { $('mls-check').disabled = false; syncGo(); }
  }
  function esc(t){ return String(t).replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }

  function progress(){
    var pct = st.total ? Math.round(st.offset / st.total * 100) : 0;
    $('mls-fill').style.width = pct + '%';
    $('mls-progtxt').textContent = st.offset + ' / ' + st.total + ' ta ko\u2018chirildi (' + pct + '%)';
  }
  async function go(){
    if (st.running || !st.info) return;
    var title = $('mls-name-in').value.trim(), link = $('mls-link').value.trim();
    if (!title || !link) { say('Nom va linkni kiriting.', 'err'); return; }
    if (!inTelegram()) { $('mls-tgwarn').style.display = ''; say('Avval MotionLab\u2019ni Telegram ichida oching.', 'err'); return; }
    st.running = true; st.stop = false; st.started = true; lock(true);
    $('mls-prog').style.display = ''; $('mls-reset').style.display = 'none'; $('mls-go').disabled = true; $('mls-stop').disabled = false; say('');
    progress();
    var sources = sourceList().join('\n');
    try {
      while (st.offset < st.total) {
        if (st.stop) { say('To\u2018xtatildi: ' + st.offset + ' / ' + st.total + '. \u201CDavom ettirish\u201D bilan qolganini ko\u2018chirasiz.', ''); break; }
        var fd = new FormData();
        fd.append('sources', sources); fd.append('title', title); fd.append('pack_name', link);
        fd.append('offset', String(st.offset)); fd.append('limit', String(CHUNK));
        var res = await window.mlFetch('/api/emoji-set/copy', { method: 'POST', body: fd });
        if (!res.ok) throw new Error(await errText(res));
        var j = await res.json();
        st.packUrl = j.pack_url || st.packUrl;
        if (j.processed === 0 && !j.done) throw new Error('Server hech narsani ko\u2018chira olmadi. Birozdan keyin qayta urinib ko\u2018ring.');
        st.offset = j.next_offset; progress();
        if (j.done) { st.done = true; break; }
      }
      if (st.done || st.offset >= st.total) {
        st.done = true; st.offset = st.total; progress();
        say('\u2713 Tayyor: ' + st.total + ' ta ' + (st.info.sticker_type === 'custom_emoji' ? 'emoji' : 'stiker') + ' ko\u2018chirildi.', 'ok');
        $('mls-open').style.display = ''; $('mls-reset').style.display = '';
      } else { $('mls-reset').style.display = ''; }
    } catch (e) {
      say('Xatolik: ' + (e.message || e) + (st.offset ? ' (' + st.offset + ' / ' + st.total + ' ko\u2018chirilgan; \u201CDavom ettirish\u201D ni bosing)' : ''), 'err');
      $('mls-reset').style.display = '';
    } finally { st.running = false; $('mls-stop').disabled = true; if (!st.done) { $('mls-go').disabled = false; } syncGo(); }
  }
  function openPack(){
    var tg = window.Telegram && window.Telegram.WebApp;
    if (!st.packUrl) return;
    if (tg && tg.openTelegramLink) tg.openTelegramLink(st.packUrl); else window.open(st.packUrl, '_blank');
  }
  function reset(){ if (st.running) return; open(st.mode); }

  $('mls-back').addEventListener('click', close);
  $('mls-check').addEventListener('click', check);
  $('mls-go').addEventListener('click', go);
  $('mls-stop').addEventListener('click', function(){ if (st.running) { st.stop = true; $('mls-stop').disabled = true; say('Joriy bo\u2018lak tugagach to\u2018xtatiladi\u2026'); } });
  $('mls-open').addEventListener('click', openPack);
  $('mls-reset').addEventListener('click', reset);
  $('mls-dice').addEventListener('click', function(){ st.linkTouched = false; $('mls-link').value = makeLink(); syncGo(); });
  $('mls-name-in').addEventListener('input', function(){ refreshLink(); syncGo(); });
  $('mls-link').addEventListener('input', function(){ st.linkTouched = true; syncGo(); });
  $('mls-src').addEventListener('input', function(){ if (st.info && !st.started) { st.info = null; $('mls-info').innerHTML = ''; say(''); syncGo(); } });

  window.mlSets = { open: open, close: close, isOpen: isOpen };
})();
