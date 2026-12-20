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
    { k:'archa',   n:'Yangi yil', c:['#2a8f4a','#17642f'], o:'#ffd84a', e:['\uD83C\uDF84','\u2B50','\uD83C\uDF81','\u2744\uFE0F'] },
    { k:'santa',   n:'Santa',      c:['#ff5a5a','#c81e2b'], o:'#ffffff', e:['\uD83C\uDF85','\uD83C\uDF81','\u2B50','\u2744\uFE0F'] },
    { k:'qor',     n:'Qorli',      c:['#eaf5ff','#bcdcff'], o:'#4a86c5', e:['\u2744\uFE0F','\u26C4','\u2728','\uD83C\uDF84'] },
    { k:'savod',   n:'Savod',      c:['#fff6c9','#ffe27a'], o:'#2f64c2', e:['\uD83D\uDD24','\u270F\uFE0F','\uD83D\uDCD2','\uD83C\uDD70\uFE0F','\uD83D\uDCCF','\uD83D\uDD8D\uFE0F'] },
    { k:'blogger', n:'Blogger',    c:['#ff4f9a','#7a4bff'], o:'#ffffff', e:['\uD83D\uDCF8','\uD83C\uDFA5','\u2764\uFE0F','\uD83D\uDC4D','\uD83D\uDD14','\u2728'] },
    { k:'reels',   n:'Reels',      c:['#2a2250','#4b2f8f'], o:'#25f4ee', e:['\uD83C\uDFB5','\uD83D\uDCF1','\u2764\uFE0F','\uD83D\uDCAC','\uD83D\uDD25'] }
  ];
  function cv(w){ var c = document.createElement('canvas'); c.width = w; c.height = w; return c; }
  // Katta "aksent" emojilar: harfning burchaklariga joylanadi (o'rdak boshi, qor parchasi, sovg'a va h.k.)
  var ACC = { kitty:['\uD83D\uDC31','\uD83C\uDF80'], qoziqorin:['\uD83C\uDF44','\uD83C\uDF3F'], oqqush:['\uD83E\uDDA2','\uD83E\uDEB6'], ordak:['\uD83E\uDD86','\uD83C\uDF80'], tuxum:['\uD83E\uDD5A','\u2728'],
    kuchuk:['\uD83D\uDC36','\uD83D\uDC3E'], ertak:['\uD83D\uDCDA','\uD83D\uDC26'], maktab:['\uD83C\uDF92','\u270F\uFE0F'], cherkov:['\u26EA','\u2728'], hotdog:['\uD83C\uDF2D','\uD83C\uDF45'], donut:['\uD83C\uDF69','\uD83C\uDF6C'],
    pushti:['\uD83C\uDF80','\uD83D\uDC96'], sevgi:['\u2764\uFE0F','\uD83D\uDC96'], sport:['\u26BD','\uD83C\uDFC6'], sabzavot:['\uD83E\uDD55','\uD83C\uDF45'], gul:['\uD83C\uDF38','\uD83C\uDF37'],
    archa:['\uD83C\uDF84','\u2B50'], santa:['\uD83C\uDF85','\uD83C\uDF81'], qor:['\u26C4','\u2744\uFE0F'], savod:['\u270F\uFE0F','\uD83D\uDCDA'], blogger:['\uD83D\uDCF8','\u2764\uFE0F'], reels:['\uD83C\uDFB5','\uD83D\uDD25'] };
  function render(ctx, text, family, weight, size, key, W){
    var o = null; for (var i = 0; i < LIST.length; i++) if (LIST[i].k === key) o = LIST[i]; if (!o) return;
    text = String(text || 'A'); W = W || 1024; var cx = W / 2, cy = W / 2;
    var m = cv(W).getContext('2d'), wt = (weight >= 800 ? weight : 900); m.textAlign = 'center'; m.textBaseline = 'middle';
    m.font = wt + ' ' + size + 'px "' + family + '"'; var fit = m.measureText(text).width; if (fit > W * .70) size = Math.floor(size * W * .70 / fit);
    var font = wt + ' ' + size + 'px "' + family + '"'; m.font = font;
    var tw = m.measureText(text).width, bw = size * .05, S = size;
    function glyph(c, lw, dx, dy){ c.font = font; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineCap = 'round'; c.lineWidth = lw; c.fillText(text, cx + (dx || 0), cy + (dy || 0)); if (lw) c.strokeText(text, cx + (dx || 0), cy + (dy || 0)); }
    // 1) tashqi "stiker" qirrasi (oq) + kontur
    var rim = cv(W), rc = rim.getContext('2d'); rc.fillStyle = rc.strokeStyle = '#ffffff'; glyph(rc, bw + S * .17);
    var ol = cv(W), oc = ol.getContext('2d'); oc.fillStyle = oc.strokeStyle = o.o; glyph(oc, bw + S * .09);
    // 2) to'ldirish: gradient + siyrak emoji naqsh
    var fl = cv(W), fc = fl.getContext('2d'); fc.fillStyle = fc.strokeStyle = '#fff'; glyph(fc, bw);
    fc.globalCompositeOperation = 'source-in';
    var g = fc.createLinearGradient(0, cy - S * .5, 0, cy + S * .5); g.addColorStop(0, o.c[0]); g.addColorStop(1, o.c[1]); fc.fillStyle = g; fc.fillRect(0, 0, W, W);
    fc.globalCompositeOperation = 'source-atop';
    if (o.e.length) {
      var step = S * .3, x0 = cx - tw / 2 - step, y0 = cy - S * .62, n = 0;
      fc.textAlign = 'center'; fc.textBaseline = 'middle'; fc.font = Math.round(step * .8) + 'px ' + EF; fc.globalAlpha = .10;
      for (var row = 0, y = y0; y < cy + S * .62; y += step * .92, row++) {
        for (var x = x0 + (row % 2) * step / 2; x < cx + tw / 2 + step; x += step, n++) {
          if (rnd(n, 7) < .45) continue;
          fc.save(); fc.translate(x + (rnd(n, 1) - .5) * step * .3, y + (rnd(n, 2) - .5) * step * .3); fc.rotate((rnd(n, 3) - .5) * .8);
          fc.fillText(o.e[Math.floor(rnd(n, 4) * o.e.length)], 0, 0); fc.restore();
        }
      }
      fc.globalAlpha = 1;
    }
    // 3) hajm (3D): ichki soya yuqori-chapda, ichki yorug'lik pastki-o'ngda, yaltiroq chiziq
    function inner(color, dx, dy, blur){
      var t = cv(W), tc = t.getContext('2d'); tc.fillStyle = color; tc.fillRect(0, 0, W, W);
      tc.globalCompositeOperation = 'destination-out'; tc.filter = 'blur(' + blur + 'px)'; tc.fillStyle = tc.strokeStyle = '#000'; glyph(tc, bw, dx, dy); tc.filter = 'none';
      fc.drawImage(t, 0, 0);
    }
    inner('rgba(0,0,0,.30)', S * .04, S * .045, S * .03);
    inner('rgba(255,255,255,.34)', -S * .022, -S * .026, S * .02);
    var hl = fc.createLinearGradient(0, cy - S * .5, 0, cy + S * .5); hl.addColorStop(0, 'rgba(255,255,255,.26)'); hl.addColorStop(.38, 'rgba(255,255,255,.03)'); hl.addColorStop(.6, 'rgba(255,255,255,0)'); hl.addColorStop(1, 'rgba(0,0,0,.18)');
    fc.fillStyle = hl; fc.fillRect(0, 0, W, W);
    var gl = fc.createLinearGradient(0, cy - S * .46, 0, cy - S * .2); gl.addColorStop(0, 'rgba(255,255,255,.38)'); gl.addColorStop(1, 'rgba(255,255,255,0)');
    fc.fillStyle = gl; fc.beginPath(); fc.ellipse(cx, cy - S * .33, tw / 2 * 1.02, S * .13, 0, 0, Math.PI * 2); fc.fill();
    // 4) yig'ish: yumshoq soya -> oq qirra -> kontur -> to'ldirish
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.42)'; ctx.shadowBlur = S * .07; ctx.shadowOffsetY = S * .05; ctx.drawImage(rim, 0, 0); ctx.restore();
    ctx.drawImage(ol, 0, 0); ctx.drawImage(fl, 0, 0);
    // 4b) emojilar harfning TASHQARISIDA, atrofida (harf toza va aniq qoladi)
    if (o.e.length) {
      var MS = 256, k = MS / W, mk = cv(MS), mc = mk.getContext('2d'); mc.scale(k, k); mc.fillStyle = mc.strokeStyle = '#000'; glyph(mc, bw + S * .17);
      var d = mc.getImageData(0, 0, MS, MS).data, pts2 = [], xx, yy, dirs = [[1,0],[-1,0],[0,1],[0,-1],[.7,.7],[-.7,.7],[.7,-.7],[-.7,-.7]];
      var rIn = Math.max(1, Math.round(S * .03 * k)), rOut = Math.max(2, Math.round(S * .12 * k)), mar = Math.round(S * .12 * k);
      function al(x, y){ x = Math.round(x); y = Math.round(y); return (x < 0 || y < 0 || x >= MS || y >= MS) ? 0 : d[(y * MS + x) * 4 + 3]; }
      function near(x, y, r){ for (var i2 = 0; i2 < 8; i2++) if (al(x + dirs[i2][0] * r, y + dirs[i2][1] * r) > 128) return true; return false; }
      for (yy = mar; yy < MS - mar; yy++) for (xx = mar; xx < MS - mar; xx++) {
        if (al(xx, yy) < 64 && !near(xx, yy, rIn) && near(xx, yy, rOut)) pts2.push([xx, yy]);
      }
      for (var q = pts2.length - 1; q > 0; q--) { var z = Math.floor(rnd(q, 11) * (q + 1)), t2 = pts2[q]; pts2[q] = pts2[z]; pts2[z] = t2; }
      var dm = S * .17 * k, chosen = [], es = Math.round(S * .17);
      for (var pi = 0; pi < pts2.length && chosen.length < 40; pi++) {
        var ok = true; for (var ci = 0; ci < chosen.length; ci++) { var ddx = chosen[ci][0] - pts2[pi][0], ddy = chosen[ci][1] - pts2[pi][1]; if (ddx * ddx + ddy * ddy < dm * dm) { ok = false; break; } }
        if (ok) chosen.push(pts2[pi]);
      }
      ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = es + 'px ' + EF;
      chosen.forEach(function(p2, ei){
        ctx.save(); ctx.translate(p2[0] / k, p2[1] / k); ctx.rotate((rnd(ei, 5) - .5) * .9);
        ctx.shadowColor = 'rgba(0,0,0,.3)'; ctx.shadowBlur = S * .02; ctx.shadowOffsetY = S * .012;
        ctx.fillText(o.e[Math.floor(rnd(ei, 6) * o.e.length)], 0, 0); ctx.restore();
      });
      ctx.restore();
    }
    // 5) katta aksent emojilar (burchaklarda)
    var A = ACC[o.k] || (o.e.length ? [o.e[0], o.e[Math.min(1, o.e.length - 1)]] : null);
    if (A) {
      var as = S * .36, L = cx - tw / 2, R = cx + tw / 2, T = cy - S * .5, B = cy + S * .42;
      var pts = [[L + as * .08, T + as * .1, -.25, A[0]], [R - as * .08, T + as * .05, .22, A[1]], [R - as * .1, B - as * .02, -.12, A[0]], [L + as * .1, B + as * .02, .18, A[1]]];
      ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = Math.round(as) + 'px ' + EF;
      pts.forEach(function(q, j){
        if (j === 1 || j === 3) return;
        var px = Math.max(as * .55, Math.min(W - as * .55, q[0])), py = Math.max(as * .55, Math.min(W - as * .55, q[1]));
        ctx.save(); ctx.translate(px, py); ctx.rotate(q[2]);
        ctx.shadowColor = '#fff'; ctx.shadowBlur = 0; for (var a2 = 0; a2 < 8; a2++) { ctx.shadowOffsetX = Math.cos(a2 * .785) * S * .02; ctx.shadowOffsetY = Math.sin(a2 * .785) * S * .02; ctx.fillText(q[3], 0, 0); }
        ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = S * .04; ctx.shadowOffsetX = 0; ctx.shadowOffsetY = S * .025; ctx.fillText(q[3], 0, 0); ctx.restore();
      });
      ctx.restore();
    }
  }

  window.mlLetterStyles = { list: LIST, render: render };
})();
