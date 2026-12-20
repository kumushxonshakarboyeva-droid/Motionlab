// Motion bo'limi: pastki tablar (Matn / Effekt / Sozlama / Yuklash) + effekt turlari. Hech narsa ko'chirilmaydi yoki o'chirilmaydi:
// elementlar faqat 'ml-hide' bilan ko'rsatiladi/yashiriladi, shuning uchun barcha id va hodisalar o'z holicha ishlaydi.
(function(){
  function init(){
    var $ = function(id){ return document.getElementById(id); };
    var view = $('motion-view'), panel = $('panel'), quick = $('quick');
    if (!view || !panel || !quick || $('mlMotionBar')) return;
    var kids = [].slice.call(panel.children).filter(function(c){ return !c.classList.contains('ml-toolbar'); });
    var host = function(sel){ return kids.filter(function(k){ return k.matches(sel) || k.querySelector(sel); })[0]; };
    var guide = kids.filter(function(k){ return k.classList.contains('ml-guide'); })[0];
    var sText = host('#text'), sFx = host('#quick');
    var sExp = host('#mlOneTap');
    var iFx = kids.indexOf(sFx), iExp = kids.indexOf(sExp);
    var settings = kids.filter(function(k, i){ return i > iFx && i < iExp; });
    var rest = kids.filter(function(k, i){ return i > iExp; });
    var sTheme = $('mlThemeSec');
    var pre = kids.filter(function(k, i){ return i < iFx && k !== guide && k !== sText && k !== sTheme; });   // matn yonidagi emoji va h.k. ham Matn tabida
    // Asosiy matn maydoni qo'llanma ostida, birinchi bo'lib turishi kerak (avval sahifa pastida qolib ketardi)
    if (guide && sText && guide.nextElementSibling !== sText) guide.insertAdjacentElement('afterend', sText);
    else if (!guide && sText && panel.firstElementChild !== sText) panel.insertBefore(sText, panel.firstElementChild);
    var tabs = [
      { key:'matn', icon:'\u270F\uFE0F', label:'Matn', nodes:[guide, sText].concat(pre) },
      { key:'effekt', icon:'\u2728', label:'Effekt', nodes:[sFx] },
      { key:'sozlama', icon:'\uD83C\uDF9B\uFE0F', label:'Sozlama', nodes:(sTheme ? [sTheme] : []).concat(settings) },
      { key:'yuklash', icon:'\u2B07\uFE0F', label:'Yuklash', nodes:[sExp].concat(rest) }
    ];
    var owner = new Map();
    tabs.forEach(function(t){ t.nodes.filter(Boolean).forEach(function(n){ owner.set(n, t.key); }); });

    var bar = document.createElement('div'); bar.className = 'ml-toolbar'; bar.id = 'mlMotionBar';
    var pill = document.createElement('div'); pill.className = 'ml-toolbar-pill'; pill.setAttribute('role', 'tablist');
    tabs.forEach(function(t){
      var b = document.createElement('button'); b.type = 'button'; b.dataset.tab = t.key; b.setAttribute('role', 'tab');
      b.innerHTML = '<span class="ml-ti">' + t.icon + '</span><span>' + t.label + '</span>';
      b.addEventListener('click', function(){ activate(t.key, true); });
      pill.appendChild(b);
    });
    var main = document.createElement('button'); main.type = 'button'; main.className = 'ml-toolbar-main'; main.setAttribute('aria-label', 'Yuklash'); main.textContent = '\u2B07';
    main.addEventListener('click', function(){ activate('yuklash', true); });
    bar.appendChild(pill); bar.appendChild(main); view.appendChild(bar);
    panel.style.paddingBottom = '104px';

    function activate(key, scroll){
      owner.forEach(function(k, n){ n.classList.toggle('ml-hide', k !== key); });
      [].forEach.call(pill.querySelectorAll('button'), function(b){ var on = b.dataset.tab === key; b.classList.toggle('active', on); b.setAttribute('aria-selected', on ? 'true' : 'false'); });
      view.dataset.mtab = key;
      if (scroll) { try { panel.scrollIntoView({block:'start'}); } catch (e) {} }
    }
    window.mlMotionTab = activate;
    // Boshqa joydan "Yuklash" ga o'tish (mlExportJump) — Yuklash tabini ochamiz
    var jump = $('mlExportJump'); if (jump) jump.addEventListener('click', function(){ activate('yuklash'); }, true);
    // Effekt tanlanganda sozlama tabiga o'tish tugmasi kerak emas — foydalanuvchi o'zi tanlaydi
    activate('matn');

    // ---- Effekt turlari (faqat ko'rinish filtri; qidiruv bilan birga ishlaydi) ----
    var CATS = [
      ['all', 'Hammasi', null],
      ['basic', 'Asosiy', 'pop slide reveal type blur elastic masked check highlight count breathe drop lines weight handwrite terminal blueprint'],
      ['light', "Yorug'lik", 'neon shine spotlight aurora threeD ghost ghostfloat rainbow disco fire glitch heart'],
      ['move', 'Harakat', 'flap rotate zipper domino popriot pewpew'],
      ['theme', 'Mavzu', 'candy sweet liquid frozen frost foil winter ice metal']
    ];
    var map = {};
    CATS.forEach(function(c){ if (c[2]) c[2].split(' ').forEach(function(k){ map[k] = c[0]; }); });
    var row = document.createElement('div'); row.className = 'ml-cats ml-fxcats'; row.id = 'mlFxCats'; row.setAttribute('role', 'group'); row.setAttribute('aria-label', 'Effekt turlari');
    var cur = 'all';
    CATS.forEach(function(c){
      var b = document.createElement('button'); b.type = 'button'; b.className = 'ml-cat-chip' + (c[0] === 'all' ? ' on' : ''); b.dataset.cat = c[0]; b.textContent = c[1];
      b.addEventListener('click', function(){ cur = c[0]; [].forEach.call(row.children, function(x){ x.classList.toggle('on', x === b); }); apply(); });
      row.appendChild(b);
    });
    var search = sFx.querySelector('.ml-fxsearch');
    (search || quick).parentNode.insertBefore(row, search ? search.nextSibling : quick);
    var busy = false;
    function apply(){
      if (busy) return; busy = true;
      [].forEach.call(quick.querySelectorAll('.preset-card'), function(c){
        var k = c.getAttribute('data-effect');
        c.classList.toggle('ml-cat-hide', cur !== 'all' && (map[k] || 'basic') !== cur);
      });
      busy = false;
    }
    // renderQuick() kartalarni qayta chizadi — turni qayta qo'llaymiz (quick ichini o'zgartirmaymiz, faqat klass)
    new MutationObserver(function(muts){
      if (muts.some(function(m){ return [].some.call(m.addedNodes, function(n){ return n.nodeType === 1 && n.classList && n.classList.contains('preset-card'); }); })) apply();
    }).observe(quick, { childList: true });
    apply();
  }
  if (document.readyState === 'complete') setTimeout(init, 0); else window.addEventListener('load', function(){ setTimeout(init, 0); });
})();
