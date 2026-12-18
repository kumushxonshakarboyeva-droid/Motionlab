// Font > Animatsiyali harf: effektlar TURLARGA bo'lingan (Emoji Title'dagi Harakat tabi kabi) va ko'rinadigan preview qotirilgan.
// Eski tugmalar (data-effect / data-motion / data-mfx) joyida qoladi (yashirin) — yangi chiplar ularni bosadi, shuning uchun font.js o'zgarmaydi.
(function(){
  var anim = document.getElementById('fontAnimPanel'); if (!anim) return;
  var css = document.createElement('style');
  css.textContent = '.ml-cat-orig{display:none!important}' +
    '.ml-fontprev{position:sticky;top:0;z-index:6;background:var(--bg,#0b0d14);padding:6px 0 8px;margin:0 -4px 8px;text-align:center;border-bottom:1px solid #1f2330}' +
    '.ml-fontprev canvas{position:static!important;max-width:104px!important;box-shadow:none!important;display:inline-block;vertical-align:top}' +
    '#fontCats .cc-row{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0}' +
    '#fontCats button{min-height:42px;padding:8px 13px;border-radius:12px;border:1px solid #2d3443;background:#191e28;color:#fff;font-size:14px;position:relative}' +
    '#fontCats .cc-cats button{flex:1 1 auto;font-weight:600}#fontCats button.on{background:rgba(125,92,255,.28);border-color:#8a6cff;color:#e3d9ff}' +
    '#fontCats .cc-cats button i{position:absolute;top:4px;right:6px;width:8px;height:8px;border-radius:50%;background:#7d5cff;display:none}#fontCats .cc-cats button.has i{display:block}' +
    '#fontCats .cc-sum{font-size:13px;opacity:.85;margin:6px 0;line-height:1.4}#fontCats .cc-off{border-color:#5a2c35;color:#ff9aa8;width:100%}' +
    '#fontCats .cc-hint{font-size:12px;opacity:.6;margin:4px 0 0;line-height:1.4}';
  document.head.appendChild(css);

  // 1) preview qotirilgan, ttokcha ustida joy egallaydi (kontent ustini bosib ketmaydi)
  ['fontCanvas', 'fontAnimCanvas'].forEach(function(id){
    var c = document.getElementById(id); if (!c || c.parentNode.classList.contains('ml-fontprev')) return;
    var w = document.createElement('div'); w.className = 'ml-fontprev'; c.parentNode.insertBefore(w, c); w.appendChild(c);
  });

  // 2) effektlar turlari
  var effBox = anim.querySelector('.font-effects:not(.font-mfx)');
  var mfxBox = document.getElementById('fontMfx');
  var motBox = document.getElementById('fontMotionChoice');
  if (!effBox || !mfxBox || !motBox) return;
  var btn = function(attr, key){ return anim.querySelector('[data-' + attr + '="' + key + '"]'); };
  var CATS = [
    { n: 'Harakat', items: [['motion','bounce'],['motion','shake'],['motion','swing'],['motion','pulse'],['motion','float'],['motion','zoom']] },
    { n: 'Aylanish va Flip', items: [['motion','rotate3d'],['motion','roll'],['motion','flipv']] },
    { n: 'Surilish', items: [['motion','scroll']] },
    { n: 'Yorug\u2018lik', items: [['effect','shine'],['effect','glow'],['effect','wave'],['effect','rainbow']] },
    { n: 'Dekor', items: [['effect','flowers'],['effect','snow'],['effect','sparkle'],['effect','confetti'],['effect','hearts']] },
    { n: 'Kinetik matn', items: Array.prototype.map.call(mfxBox.querySelectorAll('[data-mfx]'), function(b){ return ['mfx', b.dataset.mfx]; }).filter(function(x){ return x[1] !== 'none'; }) }
  ];
  CATS.forEach(function(c){ c.items = c.items.filter(function(it){ return btn(it[0], it[1]); }); });

  var root = document.createElement('div'); root.id = 'fontCats';
  root.innerHTML = '<label>Effekt turi</label><div class="cc-row cc-cats"></div><div class="cc-row cc-items"></div><div class="cc-sum"></div>' +
    '<div class="cc-row"><button type="button" class="cc-off">\uD83D\uDEAB Hammasini o\u2018chirish</button></div>' +
    '<div class="cc-hint">Harakat va Yorug\u2018lik/Dekor birga ishlaydi. Kinetik matn tanlansa, qolganlari o\u2018chadi. Rotate, Drop, Lines, Terminal uchun matnni | bilan ajrating (Salom|Dunyo).</div>';
  var catsEl = root.querySelector('.cc-cats'), itemsEl = root.querySelector('.cc-items'), sumEl = root.querySelector('.cc-sum');

  // joy: eski "Effekt" yorlig'i turgan joyga (Animatsiya joyi'dan keyin)
  var effLabel = effBox.previousElementSibling;
  effBox.parentNode.insertBefore(root, effLabel && effLabel.tagName === 'LABEL' ? effLabel : effBox);
  var hide = [effLabel, effBox, mfxBox.previousElementSibling, mfxBox, mfxBox.nextElementSibling, motBox.previousElementSibling, motBox];
  hide.forEach(function(n){ if (n && n !== root) n.classList.add('ml-cat-orig'); });
  // font-tabs.js tab'lar o'zgarganda 'ml-hide' qo'shadi — bizning blok ham Harakat tabiga tegishli bo'lishi uchun
  root.classList.add('ml-fontcats-owner');

  var cur = 0;
  function active(it){ var b = btn(it[0], it[1]); return !!b && b.classList.contains('active'); }
  function label(it){ var b = btn(it[0], it[1]); return b ? b.textContent.trim() : it[1]; }
  function paint(){
    var sel = [];
    CATS.forEach(function(c, i){
      var has = c.items.some(active);
      var b = catsEl.children[i]; if (b) { b.classList.toggle('on', i === cur); b.classList.toggle('has', has); }
      c.items.forEach(function(it){ if (active(it)) sel.push(label(it)); });
    });
    Array.prototype.forEach.call(itemsEl.children, function(b){ b.classList.toggle('on', active([b.dataset.a, b.dataset.k])); });
    sumEl.textContent = sel.length ? ('Tanlangan: ' + sel.join(' + ')) : 'Hech narsa tanlanmagan';
  }
  function showCat(i){
    cur = i; itemsEl.innerHTML = '';
    CATS[i].items.forEach(function(it){
      var b = document.createElement('button'); b.type = 'button'; b.dataset.a = it[0]; b.dataset.k = it[1]; b.textContent = label(it);
      b.addEventListener('click', function(){ var o = btn(it[0], it[1]); if (o) o.click(); paint(); });
      itemsEl.appendChild(b);
    });
    paint();
  }
  CATS.forEach(function(c, i){
    var b = document.createElement('button'); b.type = 'button'; b.innerHTML = c.n + '<i></i>';
    b.addEventListener('click', function(){ showCat(i); }); catsEl.appendChild(b);
  });
  root.querySelector('.cc-off').addEventListener('click', function(){
    ['effect', 'motion', 'mfx'].forEach(function(a){ var o = btn(a, 'none'); if (o) o.click(); }); paint();
  });
  // eski tugmalar boshqa yo'l bilan o'zgarsa (preset, kod) ham yangilanadi
  var mo = new MutationObserver(paint);
  [effBox, mfxBox, motBox].forEach(function(b){ mo.observe(b, { attributes: true, attributeFilter: ['class'], subtree: true }); });
  var first = 0; CATS.forEach(function(c, i){ if (!first && c.items.some(active)) first = i; });
  showCat(first);

  // 3) font-tabs.js Harakat tabida eski tugmalarni ko'rsatadi/yashiradi; bizning blok ularning o'rniga turadi.
  //    Tab almashganda blok ham yashirinishi uchun: Harakat tabi tugmasi faol bo'lgandagina ko'rsatamiz.
  function sync(){
    var act = anim.querySelector('.ml-toolbar-pill button.active');
    root.style.display = (!act || act.dataset.tab === 'harakat') ? '' : 'none';
  }
  anim.addEventListener('click', function(){ setTimeout(sync, 0); }, true); sync();
})();
