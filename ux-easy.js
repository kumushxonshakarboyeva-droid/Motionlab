// Qulaylik qatlami (ux-easy): funksiyalarni ishlatishni osonlashtiradi.
// MUHIM: hech qanday tugma, maydon yoki ID o'chirilmaydi va o'zgartirilmaydi.
// Faqat: bo'limlar tartibi, yig'iladigan "qo'shimcha sozlamalar", effekt qidiruvi,
// bosqich raqamlari/chizig'i va "nega tugma o'chiq" izohlari qo'shiladi.
(function(){
  'use strict';
  var $ = function(id){ return document.getElementById(id); };
  var LS_KEY = 'ml-ux-open';
  var store = {};
  try { store = JSON.parse(localStorage.getItem(LS_KEY) || '{}') || {}; } catch(e) { store = {}; }
  function remember(key, open){ store[key] = open ? 1 : 0; try { localStorage.setItem(LS_KEY, JSON.stringify(store)); } catch(e) {} }
  function wasOpen(key, dflt){ return key in store ? !!store[key] : dflt; }
  function safe(fn){ try { fn(); } catch(e) { if (window.console) console.warn('[ux-easy]', e); } }
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
  function val(id, d){ var e = $(id); return e ? e.value : (d || ''); }

  var summaries = [];            // { el, fn }
  var syncers = [];              // o'chiq tugma izohlarini yangilovchilar
  function refreshSummaries(){ summaries.forEach(function(s){ safe(function(){ s.el.innerHTML = s.fn(); }); }); syncers.forEach(function(f){ safe(f); }); }
  var pending = 0;
  function scheduleRefresh(){ clearTimeout(pending); pending = setTimeout(function(){ refreshSummaries(); refreshProgress(); }, 30); }
  ['input','change','click'].forEach(function(ev){ document.addEventListener(ev, scheduleRefresh, true); });

  // ---------- Umumiy yordamchilar
  function badge(head, n, opt){
    if (!head || head.querySelector('.ml-step')) return;
    var wrap = document.createElement('div'); wrap.className = 'ml-head-t';
    var i = document.createElement('i'); i.className = 'ml-step' + (opt ? ' opt' : ''); i.textContent = n;
    wrap.appendChild(i);
    Array.prototype.slice.call(head.childNodes).forEach(function(n2){ if (n2.nodeType !== 1 || n2.tagName !== 'SPAN') wrap.appendChild(n2); });
    head.insertBefore(wrap, head.firstChild);
  }

  // Bo'lim sarlavhasini bosib ochiladigan/yopiladigan qilish (ichidagi hamma narsa saqlanadi)
  function sectionAccordion(sec, key, summaryFn, openByDefault){
    var head = sec.querySelector('.section-head'); if (!head) return;
    sec.classList.add('ml-acc');
    head.setAttribute('role', 'button'); head.tabIndex = 0;
    var sum = document.createElement('div'); sum.className = 'ml-acc-sum';
    head.insertAdjacentElement('afterend', sum);
    summaries.push({ el: sum, fn: summaryFn });
    function set(open, persist){
      sec.classList.toggle('ml-open', open);
      head.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (persist) remember(key, open);
    }
    set(wasOpen(key, !!openByDefault), false);
    head.addEventListener('click', function(){ set(!sec.classList.contains('ml-open'), true); });
    head.addEventListener('keydown', function(e){ if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); head.click(); } });
  }

  // Bir nechta elementni bitta yig'iladigan guruhga o'rash (elementlar ko'chiriladi, o'chirilmaydi)
  function collapseGroup(els, key, title, summaryFn){
    els = els.filter(Boolean); if (!els.length || els[0].closest('.ml-collapsible')) return;
    var wrap = document.createElement('div'); wrap.className = 'ml-collapsible';
    els[0].parentNode.insertBefore(wrap, els[0]);
    els.forEach(function(e){ wrap.appendChild(e); });
    var bar = document.createElement('button'); bar.type = 'button'; bar.className = 'ml-acc-bar';
    bar.innerHTML = '<span class="t">' + esc(title) + '</span><span class="s"></span>';
    wrap.parentNode.insertBefore(bar, wrap);
    summaries.push({ el: bar.querySelector('.s'), fn: summaryFn });
    function set(open, persist){
      wrap.classList.toggle('ml-hide', !open);
      bar.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (persist) remember(key, open);
    }
    set(wasOpen(key, false), false);
    bar.addEventListener('click', function(){ set(wrap.classList.contains('ml-hide'), true); });
  }

  // O'chiq tugma yonida sababini ko'rsatish
  function whyDisabled(btnId, msgFn){
    var b = $(btnId); if (!b || b.nextElementSibling && b.nextElementSibling.classList.contains('ml-why')) return;
    var why = document.createElement('div'); why.className = 'ml-why'; why.hidden = true;
    b.insertAdjacentElement('afterend', why);
    function sync(){
      var off = b.disabled || b.hasAttribute('disabled');
      why.hidden = !off;
      if (off) why.textContent = typeof msgFn === 'function' ? msgFn() : msgFn;
    }
    new MutationObserver(sync).observe(b, { attributes: true, attributeFilter: ['disabled'] });
    sync();
    syncers.push(sync);
  }

  // Bosqichlar chizig'i
  var progressers = [];
  // Bosqich chiziqlari bosiladi: tegishli joyga olib boradi (yopiq guruh bo'lsa ochadi)
  function goTo(target){
    var el = typeof target === 'function' ? target() : (typeof target === 'string' ? $(target) : target);
    if (!el) return;
    var wrap = el.closest && el.closest('.ml-collapsible');
    if (wrap && wrap.classList.contains('ml-hide')) { var bar = wrap.previousElementSibling; if (bar && bar.classList.contains('ml-acc-bar')) bar.click(); }
    var host = (el.closest && (el.closest('.field') || el.closest('.packbox'))) || el;
    try { host.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) { host.scrollIntoView(); }
    host.classList.remove('ml-flash'); void host.offsetWidth; host.classList.add('ml-flash');
    setTimeout(function(){ host.classList.remove('ml-flash'); }, 1400);
  }
  function progress(beforeEl, labels, currentFn, targets){
    if (!beforeEl) return;
    var ol = document.createElement('ol'); ol.className = 'ml-progress';
    ol.innerHTML = labels.map(function(l){ return '<li>' + esc(l) + '</li>'; }).join('');
    if (targets) Array.prototype.forEach.call(ol.children, function(li, i){
      if (!targets[i]) return;
      li.setAttribute('role', 'button'); li.setAttribute('tabindex', '0'); li.classList.add('go');
      var fire = function(){ goTo(targets[i]); };
      li.addEventListener('click', fire);
      li.addEventListener('keydown', function(ev){ if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); fire(); } });
    });
    beforeEl.parentNode.insertBefore(ol, beforeEl);
    progressers.push({ ol: ol, fn: currentFn });
  }
  function refreshProgress(){
    progressers.forEach(function(p){
      safe(function(){
        var cur = p.fn();
        Array.prototype.forEach.call(p.ol.children, function(li, i){
          li.classList.toggle('done', i < cur); li.classList.toggle('now', i === cur);
        });
      });
    });
  }
  function enabled(id){ var b = $(id); return !!b && !b.disabled; }

  // ======================= MOTION =======================
  safe(function(){
    var panel = $('panel'); if (!panel) return;
    var secs = Array.prototype.slice.call(panel.querySelectorAll(':scope > section.section'));
    function find(sel){ return secs.filter(function(s){ return s.querySelector(sel); })[0]; }
    var sText = find('#text'), sCanvas = find('#size'), sPresets = find('#quick'), sFont = find('#font'),
        sAnim = find('#duration'), sColor = find('#textColor'), sTg = find('.tg'), sPack = find('#packList');

    // Yo'l-yo'riq
    var guide = document.createElement('div'); guide.className = 'ml-guide';
    guide.innerHTML = '<b>4 qadam:</b> ① matn yozing → ② effekt tanlang → ③ sozlang (ixtiyoriy: shrift, rang, vaqt) → ④ eksport qiling.';
    panel.insertBefore(guide, panel.firstChild);

    // Bosqich raqamlari
    badge(sText && sText.querySelector('.section-head'), '1');
    badge(sPresets && sPresets.querySelector('.section-head'), '2');
    badge(sTg && sTg.querySelector('.tg-title'), '4');

    // Effekt qidiruvi
    if (sPresets) {
      var q = document.createElement('input'); q.type = 'search'; q.className = 'ml-fxsearch';
      q.placeholder = 'Effekt qidirish… (masalan: pop, neon, slide)'; q.setAttribute('aria-label', 'Effekt qidirish');
      var cnt = document.createElement('div'); cnt.className = 'ml-fxcount';
      var quick = $('quick');
      quick.parentNode.insertBefore(q, quick); quick.parentNode.insertBefore(cnt, quick);
      var applying = false;
      var applyFilter = function(){
        if (applying) return; applying = true;
        var term = q.value.trim().toLowerCase(), shown = 0, total = 0;
        Array.prototype.forEach.call(quick.querySelectorAll('.preset-card'), function(c){
          total++;
          var hay = ((c.getAttribute('data-effect') || '') + ' ' + (c.getAttribute('aria-label') || '') + ' ' + c.textContent).toLowerCase();
          var ok = !term || hay.indexOf(term) !== -1;
          c.style.display = ok ? '' : 'none'; if (ok) shown++;
        });
        cnt.textContent = !total ? '' : (!shown ? '«' + q.value + '» topilmadi' : (term ? (shown + ' / ' + total + ' effekt') : (total + ' ta effekt — ustiga bosib tanlang')));
        cnt.classList.toggle('none', !!total && !shown);
        applying = false;
      };
      var keepTop = 0;   // renderQuick() ro'yxatni qayta chizadi — aylantirish joyini saqlaymiz
      quick.addEventListener('click', function(){ keepTop = quick.scrollTop; }, true);
      q.addEventListener('input', applyFilter);
      new MutationObserver(function(muts){
        // faqat effekt kartalari qayta chizilganda (renderQuick) filtrni qayta qo'llaymiz
        var redrawn = muts.some(function(m){ return Array.prototype.some.call(m.addedNodes, function(n){ return n.nodeType === 1 && n.classList && n.classList.contains('preset-card'); }); });
        if (redrawn && !applying) { applyFilter(); if (keepTop) quick.scrollTop = keepTop; }
      }).observe(quick, { childList: true });
      applyFilter();
    }

    // Tartib: Matn → Effekt → Sozlamalar (yig'ilgan) → Eksport → To'plam
    var label = document.createElement('div'); label.className = 'ml-group-label';
    label.innerHTML = '<i class="ml-step opt">3</i>Sozlamalar<small>ixtiyoriy — bosib oching</small>';
    [sText, sPresets, label, sCanvas, sFont, sAnim, sColor, sTg, sPack].forEach(function(n){ if (n) panel.appendChild(n); });

    // Yig'iladigan sozlamalar (ichidagi hamma maydonlar saqlanadi)
    if (sCanvas) sectionAccordion(sCanvas, 'm-canvas', function(){ return esc(val('size')) + ' · ' + esc(val('fps')) + ($('loopPreview') && $('loopPreview').checked ? ' · takror' : ''); });
    if (sFont)   sectionAccordion(sFont, 'm-font', function(){ return esc(val('font')) + ' · ' + esc(val('fontSize')) + 'px · ' + esc(val('weight')); });
    if (sAnim)   sectionAccordion(sAnim, 'm-anim', function(){ var d = parseFloat(val('delay', '0')) || 0; return esc(val('duration')) + 's · ' + esc(val('easing')) + (d ? ' · kechikish ' + d + 's' : ''); });
    if (sColor)  sectionAccordion(sColor, 'm-color', function(){ return '<i style="background:' + esc(val('textColor')) + '"></i> matn &nbsp; <i style="background:' + esc(val('bgColor')) + '"></i> fon'; });
  });


  // ======================= MOTION: mini preview + bir bosishda stiker =======================
  safe(function(){
    var card = $('previewCard'), src = $('previewText'), view = $('motion-view');
    if (!card || !src || !view) return;

    // 1) Asosiy preview ekrandan chiqib ketsa, kichik nusxasi burchakda ko'rinadi (bosilsa tepaga qaytaradi)
    var mini = document.createElement('button');
    mini.type = 'button'; mini.id = 'mlMini'; mini.hidden = true; mini.setAttribute('aria-label', 'Jonli ko‘rinishga qaytish');
    mini.innerHTML = '<span class="ml-mini-in"></span><span class="ml-mini-tag">Jonli ▲</span>';
    document.body.appendChild(mini);
    var holder = mini.querySelector('.ml-mini-in');
    var rafId = 0;
    function mirror(){
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(function(){
        var c = src.cloneNode(true);       // id/class bir xil: effekt CSS i (#previewText.motion) o'zi qo'llanadi
        holder.replaceChildren(c);
      });
    }
    new MutationObserver(mirror).observe(src, { attributes: true, childList: true, characterData: true, subtree: true });
    mirror();
    var offscreen = false;
    function showHide(){ mini.hidden = !(offscreen && view.offsetParent !== null); }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function(es){ offscreen = !es[0].isIntersecting; showHide(); }, { threshold: 0.12 }).observe(card);
    }
    view.addEventListener('ml:shown', function(){ setTimeout(showHide, 50); });
    view.addEventListener('ml:hidden', function(){ mini.hidden = true; });
    mini.addEventListener('click', function(){ card.scrollIntoView({ behavior: 'smooth', block: 'center' }); });

    // 2) Bir bosishda: tayyorlash -> to'plamga qo'shish -> to'plam yaratish (mavjud tugmalar ishlatiladi)
    var tg = document.querySelector('#panel .tg');
    var add = $('addStickerToPack'), create = $('createStickerPack'), list = $('packList');
    if (tg && add && create && list) {
      var wrap = document.createElement('div'); wrap.className = 'ml-onetap';
      wrap.innerHTML = '<button type="button" class="export" id="mlOneTap">✈ Stikerga qo‘shish</button>' +
        '<div class="hint">Stiker tayyorlanadi va to‘plamga qo‘shiladi (to‘plam yo‘q bo‘lsa yaratiladi). Har bosishda yangi stiker qo‘shiladi. </div>';
      var anchor = tg.querySelector('.tg-title');
      anchor.insertAdjacentElement('afterend', wrap);
      var one = wrap.querySelector('#mlOneTap'), busy = false;
      // Avval to‘plam nomi va linkini tanlang, keyin stikerlarni ketma-ket qo‘shing (maydonlar tugma tepasiga ko‘chirildi; id va hodisalar saqlanadi).
      var rowT = $('packTitle') && $('packTitle').closest('.packrow'), rowN = $('packName') && $('packName').closest('.packrow');
      if (rowT && rowN) {
        var setup = document.createElement('div'); setup.className = 'ml-packsetup';
        var cap = document.createElement('div'); cap.className = 'hint'; cap.style.margin = '10px 0 6px';
        cap.textContent = '1) To‘plam nomi va linkini tanlang';
        $('packTitle').placeholder = 'To‘plam nomi'; $('packName').placeholder = 'Link nomi (lotin harf, raqam, _)';
        setup.appendChild(cap); setup.appendChild(rowT); rowN.style.marginTop = '8px'; setup.appendChild(rowN);
        var cap2 = document.createElement('div'); cap2.className = 'hint'; cap2.style.margin = '10px 0 6px';
        cap2.textContent = '2) Stikerni tayyorlab, qo‘shing';
        wrap.insertBefore(setup, one); wrap.insertBefore(cap2, one);
        // Link nomi avtomatik: to‘plam nomidan lotin harfli slug + tasodifiy qo‘shimcha (band bo‘lmasligi uchun). 🎲 bilan yangisini olish mumkin.
        var tMap = { 'o‘':'o','g‘':'g',"o'":'o',"g'":'g','ʻ':'','‘':'','’':'',"'":'','ў':'o','қ':'q','ғ':'g','ҳ':'h','ш':'sh','ч':'ch','ё':'yo','ю':'yu','я':'ya','ж':'j','ц':'ts','щ':'sh','х':'x','й':'y','а':'a','б':'b','в':'v','г':'g','д':'d','е':'e','з':'z','и':'i','к':'k','л':'l','м':'m','н':'n','о':'o','п':'p','р':'r','с':'s','т':'t','у':'u','ф':'f','ы':'i','э':'e','ь':'','ъ':'' };
        var slug = function(t){
          t = String(t || '').toLowerCase();
          t = t.replace(/o[‘’ʻ'`]/g, 'o').replace(/g[‘’ʻ'`]/g, 'g');
          t = t.replace(/[^\u0000-\u007f]/g, function(ch){ return tMap[ch] != null ? tMap[ch] : '_'; });
          t = t.replace(/[^a-z0-9]+/g, '_').replace(/_+/g, '_').replace(/^_+|_+$/g, '');
          return t.slice(0, 24).replace(/_+$/, '') || 'stickers';
        };
        var rnd = function(){ var a = 'abcdefghijklmnopqrstuvwxyz0123456789', r = ''; for (var i = 0; i < 5; i++) r += a.charAt(Math.floor(Math.random() * a.length)); return r; };
        var suffix = rnd(), manual = false, packLocked = false;
        var linkIn = $('packName'), titleIn = $('packTitle');
        var build = function(){ var b = slug(titleIn.value); if (/^[0-9]/.test(b)) b = 'p_' + b; return b + '_' + suffix; };
        var autoLink = function(){ if (!manual && !packLocked) linkIn.value = build(); };
        titleIn.addEventListener('input', autoLink);
        linkIn.addEventListener('input', function(){ manual = true; });
        var dice = document.createElement('button'); dice.type = 'button'; dice.textContent = '🎲'; dice.className = 'packbtn'; dice.title = 'Yangi tasodifiy link';
        dice.addEventListener('click', function(){ if (packLocked) return; manual = false; suffix = rnd(); linkIn.value = build(); });
        rowN.style.gridTemplateColumns = '1fr 48px 72px';
        rowN.insertBefore(dice, $('packEmoji'));
        autoLink();
        window.__mlLockPackLink = function(){ packLocked = true; dice.disabled = true; };
      }
      var count = function(){ return list.querySelectorAll('.packitem').length; };
      var info = document.createElement('div'); info.className = 'ml-packinfo'; info.hidden = true;
      wrap.appendChild(info);
      var lastUrl = '';
      info.addEventListener('click', function(e){
        if (!e.target.closest('[data-open-pack]') || !lastUrl) return;
        var t = window.Telegram && window.Telegram.WebApp;
        if (t && t.openTelegramLink) t.openTelegramLink(lastUrl); else window.open(lastUrl, '_blank');
      });
      function oldChain(){            // eski server (upload-video yo'q): mavjud ikki tugma ketma-ket
        return (async function(){
          var before = count();
          await add.onclick();
          if (count() <= before) return;
          one.textContent = '⏳ To‘plam yaratilmoqda…';
          await create.onclick();
        })();
      }
      one.addEventListener('click', async function(){
        if (busy) return; busy = true; one.disabled = true; view.classList.add('ml-rendering');
        var label = one.textContent;
        try {
          var tgType = $('tgType');
          if (tgType && tgType.value !== 'Telegram Sticker') { tgType.value = 'Telegram Sticker'; tgType.dispatchEvent(new Event('change', { bubbles: true })); }
          if (!window.mlTelegramInitData || !window.mlTelegramInitData()) { status('Stiker qo‘shish uchun MotionLab’ni Telegram ichida oching'); return; }
          var name = val('packName').trim(), title = val('packTitle').trim();
          if (!name) { status('To‘plam nomini kiriting (pastdagi «To‘plam» bo‘limi)'); return; }
          one.textContent = '⏳ Stiker tayyorlanmoqda…';
          var blob = await exportWebM(true, true);          // mavjud eksport (yuklab olmaydi)
          if (!blob) return;                                // sabab status() orqali ko'rsatilgan
          if (blob.size > 256 * 1024) { status('Stiker 256 KB dan katta — matn yoki effektni soddalashtiring'); return; }
          one.textContent = '⏳ To‘plamga qo‘shilmoqda…';
          try {
            var d = await window.mlAddToPack({ blob: blob, kind: 'webm', title: title || name, name: name, emoji: val('packEmoji') });
            lastUrl = d.pack_url || '';
            if (window.__mlLockPackLink) window.__mlLockPackLink();
            info.hidden = false;
            info.innerHTML = '<span>' + (d.action === 'created' ? 'To‘plam yaratildi' : 'To‘plamga qo‘shildi') + (d.sticker_count ? ' · jami <b>' + esc(d.sticker_count) + '</b> ta stiker' : '') + '</span> ' +
              (lastUrl ? '<button type="button" data-open-pack>To‘plamni ochish ↗</button>' : '');
            status(d.action === 'created' ? 'To‘plam yaratildi ✓' : (d.sticker_count ? d.sticker_count + '-stiker qo‘shildi ✓' : 'Stiker to‘plamga qo‘shildi ✓'));
          } catch (err) {
            var m = String(err && err.message || err);
            if (/404|405|Not Found|Method Not Allowed/i.test(m)) {     // server yangilanmagan
              packStickers.push({ blob: blob, name: (state.text || 'Sticker').slice(0, 24), effect: state.effect });
              renderPackList();
              one.textContent = '⏳ To‘plam yaratilmoqda…';
              await create.onclick();
            } else { status('Xatolik: ' + m); }
          }
        } catch (e) {
          if (window.console) console.warn('[ux-easy] one-tap', e);
        } finally {
          one.textContent = label; one.disabled = false; busy = false; view.classList.remove('ml-rendering');
        }
      });
    }

    // 3) Dasturchi xabarini foydalanuvchi tilida ko'rsatish (asl matn title da saqlanadi)
    var st = $('srvState');
    if (st) {
      var fixing = false;
      var fix = function(){
        if (fixing) return; fixing = true;
        var t = st.textContent || '';
        if (/ALLOWED_ORIGINS|Server:|aloqa yo/.test(t) && !st.dataset.raw) {
          st.dataset.raw = t; st.title = t;
          st.textContent = /aloqa yo/.test(t) ? '⚠ Server hozir javob bermayapti. Birozdan so‘ng qayta urinib ko‘ring.' : '⚠ Server to‘liq sozlanmagan. Administratorga xabar bering.';
        } else if (/tayyor/i.test(t)) { delete st.dataset.raw; }
        fixing = false;
      };
      new MutationObserver(function(){ if (!fixing) { delete st.dataset.raw; fix(); } }).observe(st, { childList: true, characterData: true, subtree: true });
      fix();
    }
  });

  // ======================= EMOJI: GRID =======================
  safe(function(){
    var view = $('grid-view'); if (!view) return;
    progress(view.querySelector('.quick-row'), ['Manba', 'Katakchalar', 'Yaratish', 'To‘plam'], function(){
      if (enabled('grid-addAllBtn')) return 3;
      if (enabled('grid-generateBtn')) return 2;
      return 0;
    }, [function(){ return $('grid-modeImage'); }, 'grid-cols', 'grid-generateBtn', 'grid-packTitle']);
    var box = $('grid-packTitle') && $('grid-packTitle').closest('.packbox');
    if (box) collapseGroup([box], 'g-pack', 'To‘plam sozlamalari', function(){ return esc(val('grid-packTitle')) + ' · ' + esc(val('grid-packName')) + ' · ' + esc(val('grid-packEmoji')); });
    whyDisabled('grid-captureBtn', 'Avval video tanlang.');
    whyDisabled('grid-generateBtn', 'Avval rasm yoki video tanlang (yoki «Matn animatsiya» ni tanlang).');
    whyDisabled('grid-addAllBtn', 'Avval «Grid yaratish» tugmasini bosing.');
  });

  // ======================= EMOJI: TITLE =======================
  safe(function(){
    var view = $('title-view'); if (!view) return;
    if (!view.classList.contains('ml-has-toolbar')) {   // flat_6: o'zining tab paneli bor — ikkilantirmaymiz
      progress(view.querySelector('.field'), ['Matn', 'Uslub', 'Yaratish', 'To‘plam'], function(){
        if (enabled('title-addAllBtn')) return 3;
        var t = $('title-text'); return t && t.value.trim() ? 2 : 0;
      });
      var box = $('title-packTitle') && $('title-packTitle').closest('.packbox');
      if (box) collapseGroup([box], 't-pack', 'To‘plam sozlamalari', function(){ return esc(val('title-packTitle')) + ' · ' + esc(val('title-packName')) + ' · ' + esc(val('title-packEmoji')); });
    }
    whyDisabled('title-addAllBtn', 'Avval «Yaratish» tugmasini bosing.');
  });

  // ======================= LOGO ANIMATSIYASI =======================
  safe(function(){
    var view = $('logospin-view'); if (!view) return;
    progress(view.querySelector('.preview-card'), ['Logo', 'Sozlash', 'Eksport'], function(){
      return enabled('logospin-exportGif') ? 2 : 0;
    }, ['logospin-file', 'logospin-duration', 'logospin-exportTg']);
    var rows = [$('logospin-packTitle'), $('logospin-packName')].map(function(i){ return i && i.closest('.packrow'); });
    collapseGroup(rows, 'l-pack', 'To‘plam sozlamalari', function(){ return esc(val('logospin-packTitle')) + ' · ' + esc(val('logospin-packName')) + ' · ' + esc(val('logospin-packEmoji')); });
    whyDisabled('logospin-exportTg', 'Eksport (GIF, video, stiker) uchun avval logo yoki rasm tanlang.');
    whyDisabled('logospin-addPack', 'To‘plamga qo‘shish uchun avval logo tanlang.');
  });

  scheduleRefresh();
  refreshSummaries(); refreshProgress();
})();
