// Font > PNG Harf: tasvirli harf uslublari (emoji naqshli, qalin konturli, yaltiroq 3D ko'rinish).
(function(){
  function rnd(i, s){ var x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); }
  var EF = '"Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji",sans-serif';
  var LIST = [
    { k:'kitty',   n:'Kitty',     c:['#ffb98a','#ff8f6b'], o:'#fff1e8', e:['\uD83D\uDC3E','\uD83D\uDC96','\uD83C\uDF80'] },
    { k:'qoziqorin', n:'Qo\u2018ziqorin', c:['#f2dfbd','#d9b98a'], o:'#8a5a2b', e:['\uD83C\uDF44'] },
    { k:'oqqush',  n:'Oqqush',    c:['#ffffff','#e9eef7'], o:'#9aa6bd', e:['\uD83E\uDDA2'] },
    { k:'ordak',   n:'O\u2018rdak', c:['#fff7da','#ffe9a6'], o:'#e2b53c', e:['\uD83E\uDD86','\uD83C\uDF80'] },
    { k:'tuxum',   n:'Tuxum',     c:['#fffaf0','#f6e7c8'], o:'#d9c39a', e:[] },
    { k:'kuchuk',  n:'Kuchuk',    c:['#8be3ac','#ff9ec8'], o:'#2f7a52', e:['\uD83D\uDC36','\uD83D\uDC3E','\uD83E\uDDB4'] },
    { k:'ertak',   n:'Ertak',     c:['#b6dd96','#8cc069'], o:'#5b4326', e:['\uD83C\uDF43','\uD83D\uDCDA','\uD83C\uDF4E','\uD83D\uDC26'] },
    { k:'maktab',  n:'Maktab',    c:['#ffe7a6','#ffc95c'], o:'#c0392b', e:['\uD83C\uDFEB','\u270F\uFE0F','\uD83D\uDCDA','\uD83C\uDF92'] },
    { k:'cherkov', n:'Ibodatxona', c:['#f1ede2','#d9d2c0'], o:'#6b5b4a', e:['\u26EA','\uD83D\uDD4C'] },
    { k:'hotdog',  n:'Hot-dog',   c:['#ffbd59','#ea8a2c'], o:'#7a3a12', e:['\uD83C\uDF2D'] },
    { k:'donut',   n:'Donut',     c:['#ff9cc2','#ff6fa3'], o:'#b83270', e:['\uD83C\uDF69','\u2728','\uD83C\uDF6C'] },
    { k:'pushti',  n:'Pushti',    c:['#ffb3d4','#ff86b8'], o:'#d63f87', e:['\uD83C\uDF80','\uD83D\uDC96','\uD83E\uDE77'] },
    { k:'sevgi',   n:'Yuraklar',  c:['#ff5c97','#ff3d7a'], o:'#ffffff', e:['\u2764\uFE0F','\uD83D\uDC9B','\uD83D\uDC9A','\uD83D\uDC99','\uD83D\uDC9C','\uD83E\uDDE1'] },
    { k:'sport',   n:'Sport',     c:['#2a8f66','#17644a'], o:'#ffffff', e:['\u26BD','\uD83C\uDFC0','\uD83C\uDFC8','\uD83C\uDFBE'] },
    { k:'sabzavot',n:'Sabzavot',  c:['#b4e86a','#63b83a'], o:'#2f6b1f', e:['\uD83E\uDD55','\uD83C\uDF45','\uD83C\uDF3D','\uD83E\uDD66','\uD83E\uDED1','\uD83C\uDF46'] },
    { k:'gul',     n:'Gullar',    c:['#ffe0ec','#ffc2d9'], o:'#e57fa6', e:['\uD83C\uDF38','\uD83C\uDF37','\uD83C\uDF3C'] },
    { k:'archa',   n:'Yangi yil', c:['#2a8f4a','#17642f'], o:'#ffd84a', e:['\uD83C\uDF84','\u2B50','\uD83C\uDF81','\u2744\uFE0F'] }
  ];
  function cv(w){ var c = document.createElement('canvas'); c.width = w; c.height = w; return c; }
  function render(ctx, text, family, weight, size, key, W){
    var o = null; for (var i = 0; i < LIST.length; i++) if (LIST[i].k === key) o = LIST[i]; if (!o) return;
    text = String(text || 'A'); W = W || 1024; var cx = W / 2, cy = W / 2;
    var m = cv(W).getContext('2d'), wt = (weight >= 800 ? weight : 900); m.textAlign = 'center'; m.textBaseline = 'middle';
    m.font = wt + ' ' + size + 'px "' + family + '"'; var fit = m.measureText(text).width; if (fit > W * .74) size = Math.floor(size * W * .74 / fit);
    var font = wt + ' ' + size + 'px "' + family + '"'; m.font = font;
    var tw = m.measureText(text).width, bw = size * .07;
    function glyph(c, mode, lw){ c.font = font; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineCap = 'round'; c.lineWidth = lw; if (mode === 'stroke') c.strokeText(text, cx, cy); else { c.fillText(text, cx, cy); if (lw) c.strokeText(text, cx, cy); } }
    // kontur qatlami
    var ol = cv(W), oc = ol.getContext('2d'); oc.fillStyle = oc.strokeStyle = o.o; glyph(oc, 'fill', bw + size * .09);
    // to'ldirish qatlami
    var fl = cv(W), fc = fl.getContext('2d'); fc.fillStyle = fc.strokeStyle = '#fff'; glyph(fc, 'fill', bw);
    fc.globalCompositeOperation = 'source-in';
    var g = fc.createLinearGradient(0, cy - size * .5, 0, cy + size * .5); g.addColorStop(0, o.c[0]); g.addColorStop(1, o.c[1]); fc.fillStyle = g; fc.fillRect(0, 0, W, W);
    fc.globalCompositeOperation = 'source-atop';
    if (o.e.length) {
      var step = size * .17, x0 = cx - tw / 2 - step, y0 = cy - size * .62, n = 0;
      fc.textAlign = 'center'; fc.textBaseline = 'middle'; fc.font = Math.round(step * 1.05) + 'px ' + EF;
      for (var row = 0, y = y0; y < cy + size * .62; y += step * .95, row++) {
        for (var x = x0 + (row % 2) * step / 2; x < cx + tw / 2 + step; x += step, n++) {
          fc.save(); fc.translate(x + (rnd(n, 1) - .5) * step * .35, y + (rnd(n, 2) - .5) * step * .35); fc.rotate((rnd(n, 3) - .5) * .9);
          fc.fillText(o.e[Math.floor(rnd(n, 4) * o.e.length)], 0, 0); fc.restore();
        }
      }
    }
    var hl = fc.createLinearGradient(0, cy - size * .5, 0, cy + size * .5); hl.addColorStop(0, 'rgba(255,255,255,.38)'); hl.addColorStop(.42, 'rgba(255,255,255,0)'); hl.addColorStop(.78, 'rgba(0,0,0,0)'); hl.addColorStop(1, 'rgba(0,0,0,.2)');
    fc.fillStyle = hl; fc.fillRect(0, 0, W, W);
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.3)'; ctx.shadowBlur = size * .05; ctx.shadowOffsetY = size * .03; ctx.drawImage(ol, 0, 0); ctx.restore();
    ctx.drawImage(fl, 0, 0);
  }
  window.mlLetterStyles = { list: LIST, render: render };
})();
