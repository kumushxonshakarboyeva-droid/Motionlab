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
      if (state.bgTheme === o.k) { state.bgTheme = 'none'; apply(); return; }
      state.bgTheme = o.k;
      var tr = $('transparency'); if (tr && tr.value !== 'Background') { tr.value = 'Background'; fire(tr, ['change']); }
      var f = $('font'), nm = o.f.replace(/'/g, '');
      if (f && [].some.call(f.options, function(op){ return op.value === nm; })) { f.value = nm; fire(f, ['input', 'change']); }
      var tc = $('textColor'); if (tc) { tc.value = o.tc; fire(tc, ['input', 'change']); }
      var th = $('textHex'); if (th) th.value = o.tc.toUpperCase();
      apply();
    });
    grid.appendChild(b);
  });
  var _apply = window.apply;
  window.apply = function(){ var r = _apply.apply(this, arguments); try { paint(); mark(); } catch (e) {} return r; };
  apply();
})();
