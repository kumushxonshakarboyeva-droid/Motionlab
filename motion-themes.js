// Motion uchun mavzuli fonlar (themes.js dagi bilan bir xil): jonli ko'rinish + eksport (mlDrawEffectFrame ichida chiziladi).
(function(){
  var TH = window.mlBgThemes, list = document.getElementById('mlThemeList'), card = document.getElementById('previewCard');
  if (!TH || !list || !card || typeof state === 'undefined') return;
  var cv = document.createElement('canvas'); cv.id = 'mlThemeBg'; cv.width = 256; cv.height = 256;
  cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;z-index:1;display:none;pointer-events:none';
  var host = card.querySelector('.checker'); if (host) host.insertAdjacentElement('afterend', cv); else card.insertBefore(cv, card.firstChild);
  var raf = 0, lastG = '', grid = null;
  function $(id){ return document.getElementById(id); }
  function fire(el, names){ names.forEach(function(n){ el.dispatchEvent(new Event(n, {bubbles:true})); }); }
  function paint(){
    var k = state.bgTheme; if (!k || k === 'none') { cv.style.display = 'none'; raf = 0; return; }
    cv.style.display = '';
    var ctx = cv.getContext('2d'), dur = Math.max(.5, +state.duration || 2.5);
    function once(now){
      var p = TH.animated(state.bgTheme) ? ((now / 1000) % dur) / dur : 0;
      ctx.clearRect(0, 0, 256, 256); ctx.save(); ctx.scale(2.56, 2.56); TH.draw(ctx, state.bgTheme, 100, 100, p); ctx.restore();
    }
    once(performance.now());
    if (TH.animated(k) && !raf) {
      raf = requestAnimationFrame(function t2(now){ if (!state.bgTheme || state.bgTheme === 'none' || !TH.animated(state.bgTheme)) { raf = 0; return; } if (card.offsetParent) once(now); raf = requestAnimationFrame(t2); });
    }
  }
  function mark(){ [].forEach.call(list.querySelectorAll('.ml-themebtn'), function(b){ b.classList.toggle('on', b.dataset.k === state.bgTheme); }); }
  TH.list.forEach(function(o){
    if (o.g !== lastG) { lastG = o.g; var h = document.createElement('div'); h.className = 'ml-themeh'; h.textContent = o.g; list.appendChild(h); grid = document.createElement('div'); grid.className = 'ml-themes'; list.appendChild(grid); }
    var b = document.createElement('button'); b.type = 'button'; b.className = 'ml-themebtn'; b.dataset.k = o.k; b.setAttribute('aria-label', o.g + ': ' + o.n);
    var c = document.createElement('canvas'); c.width = 200; c.height = 100; var x = c.getContext('2d'); TH.draw(x, o.k, 200, 100, 0);
    x.save(); x.font = '800 34px ' + o.f + ', sans-serif'; x.fillStyle = o.tc; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('Aa', 100, 54); x.restore();
    var lb = document.createElement('span'); lb.textContent = o.n + (o.anim ? ' \u2728' : ''); b.appendChild(c); b.appendChild(lb);
    b.addEventListener('click', function(){
      if (state.bgTheme === o.k) { themeOff(false); return; }
      if (!state.bgTheme || state.bgTheme === 'none') stashPrev();
      state.bgTheme = o.k; stashed = '';
      var tr = $('transparency'); if (tr && tr.value !== 'Background') { tr.value = 'Background'; fire(tr, ['change']); }
      var f = $('font'), nm = o.f.replace(/'/g, '');
      if (f && [].some.call(f.options, function(op){ return op.value === nm; })) { f.value = nm; fire(f, ['input', 'change']); }
      var tc = $('textColor'); if (tc) { tc.value = o.tc; fire(tc, ['input', 'change']); }
      var th = $('textHex'); if (th) th.value = o.tc.toUpperCase();
      apply();
    });
    grid.appendChild(b);
  });
  // ---- Effekt tanlanganda mavzuli fonni o'chirish / qaytarish
  var prev = null, stashed = '', autoOff = true;
  function stashPrev(){ var tr = $('transparency'), tc = $('textColor'), th = $('textHex'), f = $('font'); prev = { tr: tr && tr.value, tc: tc && tc.value, th: th && th.value, f: f && f.value }; }
  function themeOff(auto){
    var k = state.bgTheme; if (!k || k === 'none') return;
    state.bgTheme = 'none'; if (auto) stashed = k;
    if (prev) { var tr = $('transparency'), tc = $('textColor'), th = $('textHex'), f = $('font');
      if (tr && prev.tr != null && tr.value !== prev.tr) { tr.value = prev.tr; fire(tr, ['change']); }
      if (tc && prev.tc != null) { tc.value = prev.tc; fire(tc, ['input', 'change']); } if (th && prev.th != null) th.value = prev.th;
      if (f && prev.f != null && f.value !== prev.f) { f.value = prev.f; fire(f, ['input', 'change']); } }
    apply();
  }
  function themeBack(){ if (!stashed) return; var b = list.querySelector('.ml-themebtn[data-k="' + stashed + '"]'); stashed = ''; if (b) b.click(); else apply(); }
  var bar = document.createElement('div'); bar.id = 'mlThemeHold'; bar.className = 'ml-themehold';
  bar.innerHTML = '<label class="ml-themehold-row"><input type="checkbox" id="mlThemeAuto" checked><span>Effekt tanlaganda mavzuli fonni o\u2018chirish</span></label>' +
    '<div class="ml-themehold-msg" id="mlThemeMsg" style="display:none"><span id="mlThemeMsgT"></span><button type="button" id="mlThemeBack">\u21A9 Fonni qaytarish</button></div>';
  list.parentNode.insertBefore(bar, list);
  $('mlThemeAuto').addEventListener('change', function(){ autoOff = this.checked; });
  $('mlThemeBack').addEventListener('click', themeBack);
  document.addEventListener('click', function(e){
    var b = e.target.closest && e.target.closest('[data-effect]'); if (!b || !autoOff) return;
    if (state.bgTheme && state.bgTheme !== 'none') { themeOff(true); }
  });
  function syncMsg(){ var m = $('mlThemeMsg'); if (!m) return; var on = !!stashed && (!state.bgTheme || state.bgTheme === 'none');
    m.style.display = on ? '' : 'none'; if (on) { var o = TH.list.filter(function(x){ return x.k === stashed; })[0]; $('mlThemeMsgT').textContent = 'Mavzuli fon o\u2018chirildi' + (o ? ' (' + o.n + ')' : ''); } }
  var _apply = window.apply;
  window.apply = function(){ var r = _apply.apply(this, arguments); try { paint(); mark(); syncMsg(); } catch (e) {} return r; };
  apply();
})();
