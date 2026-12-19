// Font > PNG Harf (statik): mavzuli fon (doska, daftar, savdo, Yangi yil). Statik rasm: animatsiya fazasi 0.
(function(){
  var TH = window.mlBgThemes, anchor = document.getElementById('fxPngControls') || document.getElementById('fontFillChoice');
  if (!TH || !anchor || document.getElementById('fontThemeList')) return;
  var wrap = document.createElement('div'); wrap.id = 'fontThemeWrap';
  wrap.innerHTML = '<label>Mavzuli fon</label><div id="fontThemeList"></div><div class="font-hint" style="margin:6px 0 0">Fonni bosing: fon, shrift va harf rangi o\u2018rnatiladi. Qayta bossangiz o\u2018chadi. Fonli PNG shaffof emas.</div>';
  anchor.parentNode.insertBefore(wrap, anchor);
  var list = wrap.querySelector('#fontThemeList'), lastG = '', grid = null;
  function fire(el, names){ names.forEach(function(n){ el.dispatchEvent(new Event(n, {bubbles:true})); }); }
  function mark(){ [].forEach.call(list.querySelectorAll('.ml-themebtn'), function(b){ b.classList.toggle('on', b.dataset.k === window.__fontTheme); }); }
  function redraw(){ var e = document.getElementById('fontLetter'); if (e) fire(e, ['input']); }
  TH.list.forEach(function(o){
    if (o.g !== lastG) { lastG = o.g; var h = document.createElement('div'); h.className = 'ml-themeh'; h.textContent = o.g; list.appendChild(h); grid = document.createElement('div'); grid.className = 'ml-themes'; list.appendChild(grid); }
    var b = document.createElement('button'); b.type = 'button'; b.className = 'ml-themebtn'; b.dataset.k = o.k; b.setAttribute('aria-label', o.g + ': ' + o.n);
    var c = document.createElement('canvas'); c.width = 200; c.height = 100; var x = c.getContext('2d'); TH.draw(x, o.k, 200, 100, 0);
    x.save(); x.font = '800 34px ' + o.f + ', sans-serif'; x.fillStyle = o.tc; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('Aa', 100, 54); x.restore();
    var lb = document.createElement('span'); lb.textContent = o.n; b.appendChild(c); b.appendChild(lb);
    b.addEventListener('click', function(){
      if (window.__fontTheme === o.k) { window.__fontTheme = null; mark(); redraw(); return; }
      window.__fontTheme = o.k;
      var col = document.getElementById('fontColor'); if (col) { col.value = o.tc; fire(col, ['input', 'change']); }
      var ff = document.getElementById('fontFamily'), nm = o.f.replace(/'/g, '');
      if (ff && [].some.call(ff.options, function(op){ return op.value === nm || op.text === nm; })) { ff.value = nm; fire(ff, ['input', 'change']); }
      mark(); redraw();
    });
    grid.appendChild(b);
  });
})();

// ---- Tasvirli harf uslublari (letter-styles.js) ----
(function(){
  var LS = window.mlLetterStyles, anchor = document.getElementById('fontThemeWrap');
  if (!LS || !anchor || document.getElementById('fontStyleList')) return;
  var box = document.createElement('div'); box.id = 'fontStyleWrap';
  box.innerHTML = '<label>Tasvirli harf uslubi (emoji naqsh)</label><div id="fontStyleList" class="ml-themes"></div><div class="font-hint" style="margin:6px 0 0">Harf ichi mavzuli emoji bilan to\u2018ladi, qalin kontur va yaltiroq 3D ko\u2018rinish beriladi. Qayta bossangiz o\u2018chadi. 1\u20132 harf yozing.</div>';
  anchor.parentNode.insertBefore(box, anchor);
  var list = box.querySelector('#fontStyleList');
  function fire(el, n){ el.dispatchEvent(new Event(n, {bubbles:true})); }
  function mark(){ [].forEach.call(list.querySelectorAll('.ml-themebtn'), function(b){ b.classList.toggle('on', b.dataset.k === window.__fontStyle); }); }
  function redraw(){ var e = document.getElementById('fontLetter'); if (e) fire(e, 'input'); }
  var fill = document.getElementById('fontFillChoice');
  if (fill) fill.addEventListener('click', function(){ if (window.__fontStyle) { window.__fontStyle = null; mark(); } }, true);
  var thumbs = [];
  LS.list.forEach(function(o){
    var b = document.createElement('button'); b.type = 'button'; b.className = 'ml-themebtn'; b.dataset.k = o.k; b.setAttribute('aria-label', 'Uslub: ' + o.n);
    var c = document.createElement('canvas'); c.width = 160; c.height = 160; c.style.aspectRatio = '1/1';
    var lb = document.createElement('span'); lb.textContent = o.n; b.appendChild(c); b.appendChild(lb);
    thumbs.push([o, c]);
    b.addEventListener('click', function(){
      if (window.__fontStyle === o.k) { window.__fontStyle = null; mark(); redraw(); return; }
      var cb = fill && fill.querySelector('[data-fill-style="color"]'); if (cb && !cb.classList.contains('active')) cb.click();
      window.__fontStyle = o.k;
      var ff = document.getElementById('fontFamily');
      ['Baloo 2', 'Fredoka', 'Arial Black', 'Impact'].some(function(nm){ if ([].some.call(ff.options, function(op){ return op.value === nm; })) { ff.value = nm; fire(ff, 'change'); return true; } });
      mark(); redraw();
    });
    list.appendChild(b);
  });
  (function paintThumbs(i){
    if (i >= thumbs.length) return;
    var o = thumbs[i][0], c = thumbs[i][1], big = document.createElement('canvas'); big.width = big.height = 1024;
    try { LS.render(big.getContext('2d'), 'A', 'Arial Black', 900, 760, o.k, 1024); var x = c.getContext('2d'); x.clearRect(0, 0, 160, 160); x.fillStyle = '#f4f2ee'; x.fillRect(0, 0, 160, 160); x.drawImage(big, 0, 0, 160, 160); } catch (e) {}
    setTimeout(function(){ paintThumbs(i + 1); }, 30);
  })(0);
})();
