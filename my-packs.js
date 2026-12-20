// «Mening to‘plamlarim»: barcha bo‘limlarda yaratilgan emoji/stiker to‘plamlari bir joyda.
// Yozib borish mlFetch orqali (Motion, Emoji Grid, Emoji Title, Logo, Font — hammasi shu yo‘ldan ketadi), shuning uchun
// boshqa fayllarga tegilmaydi. Ma'lumot shu qurilmada (localStorage) va Telegram CloudStorage'da (bo‘lsa) saqlanadi.
(function(){
  // Ro‘yxat Telegram akkaunt bo‘yicha ajratiladi: bir qurilmada bir nechta akkaunt bo‘lsa, bir-birining to‘plamini ko‘rmaydi.
  var UID = (function(){ try { var u = window.Telegram && window.Telegram.WebApp && window.Telegram.WebApp.initDataUnsafe && window.Telegram.WebApp.initDataUnsafe.user; return u && u.id ? String(u.id) : 'guest'; } catch (e) { return 'guest'; } })();
  var KEY = 'mlMyPacks:v2:' + UID, CLOUD_KEY = 'mlMyPacks', MAX = 60, MAX_THUMBS = 4;
  var view = document.getElementById('packs-view'); if (!view) return;
  var $ = function(id){ return document.getElementById(id); };
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }

  // ---------- saqlash ----------
  var list = [];
  function load(){ try { var a = JSON.parse(localStorage.getItem(KEY) || '[]'); list = Array.isArray(a) ? a : []; } catch (e) { list = []; } }
  function save(){
    list.sort(function(a, b){ return (b.ts || 0) - (a.ts || 0); });
    list = list.slice(0, MAX);
    for (var tries = 0; tries < 4; tries++) {
      try { localStorage.setItem(KEY, JSON.stringify(list)); break; }
      catch (e) { // joy yetmasa eng eski rasmchalarni tashlaymiz
        var i = list.length - 1; while (i >= 0 && !(list[i].thumbs && list[i].thumbs.length)) i--;
        if (i < 0) break; list[i].thumbs = [];
      }
    }
    cloudSave();
  }
  function cloud(){ var tg = window.Telegram && window.Telegram.WebApp; return tg && tg.CloudStorage && tg.CloudStorage.setItem ? tg.CloudStorage : null; }
  function compact(p){ return { n: p.name, t: p.title, u: p.url, k: p.kind, c: p.count, s: p.sections, ts: p.ts, ts0: p.ts0 }; }
  function cloudSave(){
    try {
      var cs = cloud(); if (!cs) return;
      var arr = list.slice(0, 20).map(compact), s = JSON.stringify(arr);
      while (s.length > 3900 && arr.length > 1) { arr.pop(); s = JSON.stringify(arr); }
      cs.setItem(CLOUD_KEY, s, function(){});
    } catch (e) {}
  }
  function cloudLoad(){
    try {
      var cs = cloud(); if (!cs || !cs.getItem) return;
      cs.getItem(CLOUD_KEY, function(err, val){
        if (err || !val) return;
        var arr; try { arr = JSON.parse(val); } catch (e) { return; }
        if (!Array.isArray(arr)) return;
        var have = {}; list.forEach(function(p){ have[p.name] = 1; });
        var added = 0;
        arr.forEach(function(c){ if (c && c.n && !have[c.n]) { list.push({ name: c.n, title: c.t, url: c.u, kind: c.k, count: c.c, sections: c.s || [], ts: c.ts || 0, ts0: c.ts0 || c.ts || 0, thumbs: [] }); added++; } });
        if (added) { save(); render(); }
      });
    } catch (e) {}
  }

  // ---------- qaysi bo‘limda ekanimiz ----------
  function vis(id){ var e = $(id); return !!e && e.style.display !== 'none' && getComputedStyle(e).display !== 'none'; }
  function currentSection(){
    if (vis('fontMiniApp')) return 'Font';
    if (vis('logospin-view')) return 'Logo animatsiyasi';
    if (vis('emoji-view')) return vis('title-view') ? 'Emoji Title' : 'Emoji Grid';
    if (vis('motion-view')) return 'Motion';
    return 'MotionLab';
  }

  // ---------- rasmchalar ----------
  function thumbOf(file){
    return new Promise(function(ok){
      try {
        var done = false, finish = function(v){ if (!done) { done = true; ok(v || null); } };
        setTimeout(function(){ finish(null); }, 3000);
        var url = URL.createObjectURL(file), cv = document.createElement('canvas'); cv.width = 56; cv.height = 56;
        var draw = function(src){ try { var x = cv.getContext('2d'); x.drawImage(src, 0, 0, 56, 56); finish(cv.toDataURL('image/png')); } catch (e) { finish(null); } URL.revokeObjectURL(url); };
        if ((file.type || '').indexOf('video') === 0 || /\.webm$/i.test(file.name || '')) {
          var v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto';
          v.onloadeddata = function(){ try { v.currentTime = 0.05; } catch (e) { draw(v); } };
          v.onseeked = function(){ draw(v); }; v.onerror = function(){ finish(null); URL.revokeObjectURL(url); }; v.src = url;
        } else {
          var im = new Image(); im.onload = function(){ draw(im); }; im.onerror = function(){ finish(null); URL.revokeObjectURL(url); }; im.src = url;
        }
      } catch (e) { ok(null); }
    });
  }

  // ---------- yozib borish ----------
  var ENDPOINT = /\/api\/(create-sticker-pack|stickers\/upload-video|stickers\/upload)(\?|$)/;
  function record(meta, data){
    var name = (data && data.pack_name) || meta.name; if (!name) return;
    var url = (data && data.pack_url) || ('https://t.me/addstickers/' + name);
    var now = Date.now(), p = null;
    list.forEach(function(x){ if (x.name === name) p = x; });
    var added = !!(data && data.action === 'added');
    var n = meta.files.length || 1;
    if (!p) { p = { name: name, title: meta.title || name, url: url, kind: meta.kind, count: 0, sections: [], ts0: now, thumbs: [] }; list.push(p); }
    if (meta.kind === 'emoji' && !added && meta.multi) p.count = Math.max(p.count || 0, n); else p.count = (p.count || 0) + n;
    if (data && typeof data.sticker_count === 'number') p.count = data.sticker_count;
    p.url = url; p.ts = now; if (meta.title) p.title = meta.title; p.kind = meta.kind;
    if (p.sections.indexOf(meta.section) < 0) p.sections.push(meta.section);
    save(); render();
    if (p.thumbs.length < MAX_THUMBS) {
      Promise.all(meta.files.slice(0, MAX_THUMBS - p.thumbs.length).map(thumbOf)).then(function(ts){
        ts.forEach(function(t){ if (t && p.thumbs.length < MAX_THUMBS) p.thumbs.push(t); });
        save(); render();
      });
    }
  }
  var origFetch = window.mlFetch;
  if (typeof origFetch === 'function') {
    window.mlFetch = function(url, opts){
      var req = origFetch.apply(this, arguments), meta = null;
      try {
        if (typeof url === 'string' && ENDPOINT.test(url) && opts && opts.body && typeof FormData !== 'undefined' && opts.body instanceof FormData) {
          var fd = opts.body, files = fd.getAll('stickers').concat(fd.getAll('sticker')).filter(function(f){ return f && f.size != null; });
          meta = { name: fd.get('pack_name') || '', title: fd.get('title') || '', kind: fd.get('sticker_type') === 'custom_emoji' ? 'emoji' : 'stiker',
            files: files, multi: /create-sticker-pack/.test(url) && files.length > 1, section: currentSection() };
        }
      } catch (e) { meta = null; }
      if (meta) req.then(function(res){
        if (!res || !res.ok) return;
        res.clone().json().then(function(d){ record(meta, d || {}); }).catch(function(){ record(meta, {}); });
      }).catch(function(){});
      return req;
    };
  }

  // ---------- ko‘rinish ----------
  var style = document.createElement('style');
  style.textContent = '#packs-view .pk-sum{display:flex;gap:10px;margin:0 0 14px}#packs-view .pk-sum div{flex:1;padding:12px;border-radius:14px;background:#12141c;border:1px solid var(--line,#2a2d3a);text-align:center}' +
    '#packs-view .pk-sum b{display:block;font-size:22px}#packs-view .pk-sum span{font-size:11px;opacity:.65}' +
    '#packs-view .pk-card{padding:12px;border-radius:16px;background:#12141c;border:1px solid var(--line,#2a2d3a);margin-bottom:10px}' +
    '#packs-view .pk-thumbs{display:flex;gap:6px;margin-bottom:10px;min-height:48px}#packs-view .pk-thumbs i{width:48px;height:48px;border-radius:10px;background:repeating-conic-gradient(#2a3142 0% 25%,#222938 0% 50%) 50%/12px 12px;display:grid;place-items:center;font-style:normal;font-size:20px;overflow:hidden}' +
    '#packs-view .pk-thumbs img{width:100%;height:100%;object-fit:contain}' +
    '#packs-view .pk-t{font-weight:800;font-size:16px;word-break:break-word}#packs-view .pk-m{font-size:12px;opacity:.65;margin-top:3px;line-height:1.4}' +
    '#packs-view .pk-tag{display:inline-block;margin:6px 6px 0 0;padding:3px 9px;border-radius:999px;background:rgba(125,92,255,.2);font-size:11px;color:#d9ccff}' +
    '#packs-view .pk-btns{display:flex;gap:8px;margin-top:10px}#packs-view .pk-btns button{flex:1;min-height:42px;border-radius:12px;border:1px solid var(--line,#2a2d3a);background:#1a1d29;color:#fff;font-size:14px}' +
    '#packs-view .pk-btns .go{background:linear-gradient(90deg,#7d5cff,#a855f7);border-color:transparent;font-weight:700;flex:2}#packs-view .pk-btns .x{flex:0 0 46px;color:#ff8a9b}' +
    '#packs-view .pk-empty{padding:26px 14px;text-align:center;opacity:.8;line-height:1.5}#packs-view .pk-filter{display:flex;gap:8px;margin:0 0 12px;flex-wrap:wrap}' +
    '#packs-view .pk-filter button{padding:8px 14px;border-radius:999px;border:1px solid var(--line,#2a2d3a);background:#12141c;color:#fff;font-size:13px}#packs-view .pk-filter button.on{background:rgba(125,92,255,.28);border-color:#8a6cff}' +
    '#ml-packs-badge{display:inline-block;min-width:20px;margin-left:6px;padding:1px 7px;border-radius:999px;background:#7d5cff;color:#fff;font-size:11px;font-weight:800;vertical-align:middle}#ml-packs-badge:empty{display:none}';
  document.head.appendChild(style);

  var filter = 'all';
  function when(ts){ var d = new Date(ts), p = function(n){ return (n < 10 ? '0' : '') + n; }; return p(d.getDate()) + '.' + p(d.getMonth() + 1) + '.' + d.getFullYear() + ' ' + p(d.getHours()) + ':' + p(d.getMinutes()); }
  function toast(msg){ var t = $('ml-toast'); if (!t) return; t.textContent = msg; t.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(function(){ t.classList.remove('show'); }, 2000); }
  function openUrl(u){ var tg = window.Telegram && window.Telegram.WebApp; if (tg && tg.openTelegramLink) tg.openTelegramLink(u); else window.open(u, '_blank'); }

  function render(){
    var badge = $('ml-packs-badge'); if (badge) badge.textContent = list.length ? String(list.length) : '';
    var emojiTotal = list.reduce(function(a, p){ return a + (p.kind === 'emoji' ? (p.count || 0) : 0); }, 0);
    var shown = list.filter(function(p){ return filter === 'all' || p.kind === filter; });
    var h = '<div class="section" style="border:0;padding:0 0 12px"><div class="section-head">Mening to\u2018plamlarim <span>' + list.length + ' TA</span></div>' +
      '<div class="hint" style="margin-top:0">Barcha bo\u2018limlarda (Motion, Emoji Grid, Emoji Title, Logo, Font) yaratgan to\u2018plamlaringiz shu yerda saqlanadi.</div></div>';
    h += '<div class="pk-sum"><div><b>' + list.length + '</b><span>to\u2018plam</span></div><div><b>' + emojiTotal + '</b><span>custom emoji</span></div><div><b>' + list.filter(function(p){ return p.kind !== 'emoji'; }).length + '</b><span>stiker to\u2018plami</span></div></div>';
    h += '<div class="pk-filter">' + [['all', 'Hammasi'], ['emoji', 'Emoji'], ['stiker', 'Stiker']].map(function(f){ return '<button type="button" data-f="' + f[0] + '" class="' + (filter === f[0] ? 'on' : '') + '">' + f[1] + '</button>'; }).join('') + '</div>';
    if (!shown.length) {
      h += '<div class="pk-empty">' + (list.length ? 'Bu turda to\u2018plam yo\u2018q.' : 'Hali to\u2018plam yaratilmagan.<br>Emoji Title yoki Grid\u2019da \u00ABEmoji to\u2018plam yaratish\u00BB ni bossangiz, u shu yerda paydo bo\u2018ladi.') + '</div>';
    }
    shown.forEach(function(p){
      var th = (p.thumbs || []).map(function(t){ return '<i><img alt="" src="' + t + '"></i>'; }).join('');
      if (!th) th = '<i>' + (p.kind === 'emoji' ? '\uD83D\uDE0A' : '\uD83C\uDFF7\uFE0F') + '</i>';
      h += '<div class="pk-card" data-n="' + esc(p.name) + '"><div class="pk-thumbs">' + th + '</div>' +
        '<div class="pk-t">' + esc(p.title) + '</div>' +
        '<div class="pk-m">' + (p.kind === 'emoji' ? 'Custom emoji' : 'Stiker') + ' \u00B7 ' + (p.count || 1) + ' ta \u00B7 ' + esc(p.name) + '<br>' + esc(when(p.ts || p.ts0 || Date.now())) + '</div>' +
        (p.sections || []).map(function(s){ return '<span class="pk-tag">' + esc(s) + '</span>'; }).join('') +
        '<div class="pk-btns"><button type="button" class="go" data-a="open">Telegram\u2019da ochish \u2197</button><button type="button" data-a="copy">Nusxa</button><button type="button" class="x" data-a="del" aria-label="Ro\u2018yxatdan o\u2018chirish">\u2715</button></div></div>';
    });
    if (list.length) h += '<div class="hint">Ro\u2018yxat shu qurilmada saqlanadi (Telegram CloudStorage bo\u2018lsa, qurilmalar o\u2018rtasida ham). \u2715 faqat ro\u2018yxatdan olib tashlaydi, Telegram\u2019dagi to\u2018plamga tegmaydi.</div>';
    view.innerHTML = h;
    var back = null; // orqaga tugmasi navigation.js tomonidan qo'shiladi; innerHTML uni o'chirmasligi uchun pastda tiklanadi
  }
  view.addEventListener('click', function(e){
    var f = e.target.closest('[data-f]'); if (f) { filter = f.dataset.f; render(); return; }
    var b = e.target.closest('[data-a]'); if (!b) return;
    var card = b.closest('.pk-card'), p = null; list.forEach(function(x){ if (x.name === card.dataset.n) p = x; }); if (!p) return;
    if (b.dataset.a === 'open') openUrl(p.url);
    else if (b.dataset.a === 'copy') {
      var done = function(){ toast('Havola nusxalandi'); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(p.url).then(done, function(){ toast(p.url); }); else toast(p.url);
    } else if (b.dataset.a === 'del') {
      if (!confirm('\u00AB' + p.title + '\u00BB ni ro\u2018yxatdan olib tashlaymi? (Telegram\u2019dagi to\u2018plam o\u2018chmaydi)')) return;
      list = list.filter(function(x){ return x !== p; }); save(); render();
    }
  });
  // orqaga tugmasi render'da o'chib ketmasin
  var origRender = render;
  render = function(){
    var back = view.querySelector('.ml-home-back'); origRender();
    if (back) view.insertBefore(back, view.firstChild);
  };
  view.addEventListener('ml:shown', function(){ load(); render(); cloudLoad(); });

  load(); render(); cloudLoad();
  window.mlMyPacks = { list: function(){ return list.slice(); }, refresh: function(){ load(); render(); } };
})();
