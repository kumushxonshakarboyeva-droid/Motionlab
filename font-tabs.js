// Font bo'limi uchun pastki tugmalar paneli (tab). Mavjud elementlar KO'CHIRILMAYDI — faqat tanlangan tabga
// tegishlilari ko'rsatiladi, qolganlari 'ml-hide' bilan yashiriladi. Shuning uchun barcha id va hodisalar o'z holicha ishlaydi.
(function(){
  var $ = function(id){ return document.getElementById(id); };
  var fontPanel = $('fontPanel'); if (!fontPanel) return;
  var packbox = fontPanel.querySelector(':scope > .packbox');
  var panels = {};

  function withLabel(el){ var a = []; if (!el) return a; var p = el.previousElementSibling; if (p && p.tagName === 'LABEL') a.push(p); a.push(el); return a; }
  function sec(host, k){ return host ? host.querySelector('.fx-sec[data-sec="' + k + '"]') : null; }
  function visible(el){ return !!el && el.style.display !== 'none'; }

  function syncPack(){
    if (!packbox) return;
    var key = null;
    Object.keys(panels).forEach(function(name){ if (visible(panels[name].panel)) key = panels[name].active; });
    packbox.classList.toggle('ml-hide', key !== 'yuklash');
  }

  function make(name, panel, tabs){
    var owner = new Map();
    tabs.forEach(function(t){ t.nodes.filter(Boolean).forEach(function(n){ owner.set(n, t.key); }); });

    var bar = document.createElement('div'); bar.className = 'ml-toolbar';
    var pill = document.createElement('div'); pill.className = 'ml-toolbar-pill';
    tabs.forEach(function(t){
      var b = document.createElement('button'); b.type = 'button'; b.dataset.tab = t.key;
      b.innerHTML = '<span class="ml-ti">' + t.icon + '</span><span>' + t.label + '</span>';
      b.addEventListener('click', function(){ activate(t.key); });
      pill.appendChild(b);
    });
    var main = document.createElement('button'); main.type = 'button'; main.className = 'ml-toolbar-main'; main.setAttribute('aria-label', 'Yuklash'); main.textContent = '\u2B07';
    main.addEventListener('click', function(){ activate('yuklash'); });
    bar.appendChild(pill); bar.appendChild(main); panel.appendChild(bar);

    function activate(key){
      owner.forEach(function(k, n){ n.classList.toggle('ml-hide', k !== key); });
      pill.querySelectorAll('button').forEach(function(b){ b.classList.toggle('active', b.dataset.tab === key); });
      panels[name].active = key;
      syncPack();
      var act = pill.querySelector('button.active'); if (act && act.scrollIntoView) { try { act.scrollIntoView({block:'nearest', inline:'center'}); } catch (e) {} }
    }
    panels[name] = { panel: panel, active: tabs[0].key, activate: activate };
    activate(tabs[0].key);
  }

  // ---------- PNG Harf ----------
  var png = $('fontPngPanel');
  if (png) {
    var rowDivs = png.querySelector('.font-row') ? png.querySelector('.font-row').children : [];
    var pngTabs = $('fontPngPack') ? $('fontPngPack').nextElementSibling : null;
    var host = $('fxPngControls');
    var tabsEl = png.querySelector('.font-tabs');
    if ($('fontCanvas') && tabsEl) png.insertBefore($('fontCanvas'), tabsEl.nextSibling); // oldindan ko'rish tepada
    make('png', png, [
      { key:'harf', icon:'\uD83D\uDD24', label:'Font', nodes: [].concat(withLabel($('fontLetter')), withLabel($('fontFamily')), [rowDivs[1], $('fontAiOptions'), $('fontGallery')]) },
      { key:'rang', icon:'\uD83C\uDFA8', label:'Rang', nodes: [].concat([rowDivs[0]], withLabel($('fontFillChoice')), [sec(host,'fill'), sec(host,'bg')]) },
      { key:'shakl', icon:'\u2B1B', label:'Shakl', nodes: [sec(host,'shape')] },
      { key:'soya', icon:'\uD83C\uDF11', label:'Soya', nodes: [sec(host,'shadow')] },
      { key:'preset', icon:'\u2B50', label:'Presetlar', nodes: [sec(host,'presets')] },
      { key:'yuklash', icon:'\u2B07\uFE0F', label:'Yuklash', nodes: [$('fontPngExport'), $('fontPngPack'), pngTabs, $('fontBulkExport'), $('fontBulkStatus')] }
    ]);
  }

  // ---------- Animatsiyali Harf ----------
  var anim = $('fontAnimPanel');
  if (anim) {
    var ahost = $('fxAnimControls');
    var labels = [].slice.call(anim.children).filter(function(c){ return c.tagName === 'LABEL'; });
    var placeLabel = labels.filter(function(l){ return /Animatsiya joyi/.test(l.textContent); })[0];
    var motionNodes = [];
    if (placeLabel && $('fontMotionChoice')) {
      var n = placeLabel;
      while (n) { motionNodes.push(n); if (n === $('fontMotionChoice')) break; n = n.nextElementSibling; }
    }
    var webmHint = $('fontWebmPack') ? $('fontWebmPack').nextElementSibling : null;
    var atabs = anim.querySelector('.font-tabs');
    if ($('fontAnimCanvas') && atabs) anim.insertBefore($('fontAnimCanvas'), atabs.nextSibling);
    make('anim', anim, [
      { key:'harf', icon:'\uD83D\uDD24', label:'Font', nodes: [].concat(withLabel($('animLetter')), withLabel($('animFontFamily')), [$('animGallery')]) },
      { key:'rang', icon:'\uD83C\uDFA8', label:'Rang', nodes: [].concat(withLabel($('animColor')), [sec(ahost,'fill'), sec(ahost,'bg')]) },
      { key:'harakat', icon:'\uD83C\uDFAC', label:'Harakat', nodes: motionNodes },
      { key:'zarra', icon:'\u2728', label:'Particle', nodes: [sec(ahost,'particles')] },
      { key:'shakl', icon:'\u2B1B', label:'Shakl', nodes: [sec(ahost,'shape')] },
      { key:'soya', icon:'\uD83C\uDF11', label:'Soya', nodes: [sec(ahost,'shadow')] },
      { key:'preset', icon:'\u2B50', label:'Presetlar', nodes: [sec(ahost,'presets')] },
      { key:'yuklash', icon:'\u2B07\uFE0F', label:'Yuklash', nodes: [$('fontWebmExport'), $('fontWebmPack'), webmHint, $('fontAnimBulkExport'), $('fontAnimStatus')] }
    ]);
  }

  // Panel almashganda (PNG <-> Animatsiya, orqaga) to'plam bloki holatini qayta hisoblash
  document.addEventListener('click', function(){ setTimeout(syncPack, 0); }, true);
  syncPack();
})();
