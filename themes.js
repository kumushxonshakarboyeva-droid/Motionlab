// Emoji Title uchun mavzuli fonlar (o'qituvchi / savdo / Yangi yil). Butun polosa bo'ylab uzluksiz chiziladi.
// draw(ctx, key, W, H, p): p = 0..1 animatsiya fazasi (tsikl uzluksiz: barcha harakatlar butun sonli takrorlanadi).
(function(){
  var TAU = Math.PI * 2;
  function rnd(i, s){ var x = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return x - Math.floor(x); }
  function lin(ctx, x0, y0, x1, y1, stops){ var g = ctx.createLinearGradient(x0, y0, x1, y1); stops.forEach(function(s){ g.addColorStop(s[0], s[1]); }); return g; }
  function frame(ctx, W, H, c1, c2, b){
    var g = lin(ctx, 0, 0, 0, H, [[0, c1], [.5, c2], [1, c1]]); ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, b); ctx.fillRect(0, H - b, W, b); ctx.fillRect(0, 0, b, H); ctx.fillRect(W - b, 0, b, H);
    ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.fillRect(b, b, W - 2 * b, 2); ctx.fillRect(b, b, 2, H - 2 * b);
  }
  function smudges(ctx, W, H, n, seed){
    for (var i = 0; i < n; i++) {
      var x = rnd(i, seed) * W, y = rnd(i, seed + 1) * H, rx = 14 + rnd(i, seed + 2) * 44, ry = 4 + rnd(i, seed + 3) * 14;
      ctx.fillStyle = 'rgba(255,255,255,' + (0.03 + rnd(i, seed + 4) * 0.05).toFixed(3) + ')';
      ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rnd(i, seed + 5) * 1.2 - .6, 0, TAU); ctx.fill();
    }
  }
  function symbols(ctx, W, H, list, color, seed, step){
    ctx.save(); ctx.fillStyle = color; ctx.textBaseline = 'middle'; ctx.textAlign = 'center';
    var n = Math.max(1, Math.floor(W / step));
    for (var i = 0; i < n; i++) {
      var x = (i + .5) * step + (rnd(i, seed) - .5) * step * .5, y = 16 + rnd(i, seed + 1) * (H - 32);
      ctx.font = (14 + Math.floor(rnd(i, seed + 2) * 10)) + 'px "Shantell Sans", sans-serif';
      ctx.save(); ctx.translate(x, y); ctx.rotate((rnd(i, seed + 3) - .5) * .7); ctx.fillText(list[i % list.length], 0, 0); ctx.restore();
    }
    ctx.restore();
  }
  function star4(ctx, x, y, r){ ctx.beginPath(); ctx.moveTo(x, y - r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.quadraticCurveTo(x, y, x, y + r); ctx.quadraticCurveTo(x, y, x - r, y); ctx.quadraticCurveTo(x, y, x, y - r); ctx.fill(); }
  function snow(ctx, W, H, p, n, seed, col){
    ctx.fillStyle = col || '#fff';
    for (var i = 0; i < n; i++) {
      var k = 1 + Math.floor(rnd(i, seed + 9) * 2), r = .9 + rnd(i, seed + 1) * 2;
      var x = rnd(i, seed) * W + Math.sin(TAU * (p * k + rnd(i, seed + 2))) * 3, y = (rnd(i, seed + 3) * H + p * H * k) % H;
      ctx.globalAlpha = .5 + rnd(i, seed + 4) * .5; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  var T = {
    doska: function(ctx, W, H){
      ctx.fillStyle = lin(ctx, 0, 0, W, H, [[0, '#2f6b52'], [.5, '#285a45'], [1, '#2f6b52']]); ctx.fillRect(0, 0, W, H);
      smudges(ctx, W, H, Math.round(W / 70), 3);
      symbols(ctx, W, H, ['+', '\u2212', '\u00D7', '\u00F7', '\u03C0', '\u221A', '=', 'x\u00B2', '\u2211', '\u2220'], 'rgba(255,255,255,.17)', 11, 120);
      ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(0, H - 14, W, 1);
      frame(ctx, W, H, '#b07a3c', '#7a4e22', 6);
    },
    doska_qora: function(ctx, W, H){
      ctx.fillStyle = lin(ctx, 0, 0, W, H, [[0, '#262626'], [.5, '#171717'], [1, '#262626']]); ctx.fillRect(0, 0, W, H);
      smudges(ctx, W, H, Math.round(W / 60), 8);
      symbols(ctx, W, H, ['\u2605', '\u270E', 'A', 'B', 'C', '1', '2', '3', '\u2713', '\u266A'], 'rgba(255,255,255,.16)', 21, 110);
      frame(ctx, W, H, '#8d6a46', '#5a3f26', 6);
    },
    daftar: function(ctx, W, H){
      ctx.fillStyle = '#fffbe9'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(70,130,210,.55)'; for (var y = 18; y < H; y += 20) ctx.fillRect(0, y, W, 1.5);
      ctx.fillStyle = 'rgba(235,90,90,.7)'; ctx.fillRect(16, 0, 1.5, H);
      ctx.fillStyle = 'rgba(0,0,0,.08)'; for (var i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(6, 16 + i * 34, 3.2, 0, TAU); ctx.fill(); }
    },
    katak: function(ctx, W, H){
      ctx.fillStyle = '#fbfdff'; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(70,130,210,.38)';
      for (var x = 10; x < W; x += 20) ctx.fillRect(x, 0, 1, H);
      for (var y = 10; y < H; y += 20) ctx.fillRect(0, y, W, 1);
      ctx.fillStyle = 'rgba(235,90,90,.55)'; ctx.fillRect(10, 0, 1.5, H);
    },
    savdo: function(ctx, W, H, p){
      ctx.fillStyle = lin(ctx, 0, 0, W, 0, [[0, '#ff3d8b'], [.5, '#ff7a3d'], [1, '#ff3d8b']]); ctx.fillRect(0, 0, W, H);
      var cols = ['#ffffff', '#ffe14d', '#7df3ff', '#c8ff6b'], n = Math.round(W / 9);
      for (var i = 0; i < n; i++) {
        var k = 1 + Math.floor(rnd(i, 5) * 2), x = rnd(i, 1) * W + Math.sin(TAU * (p * k + rnd(i, 2))) * 4, y = (rnd(i, 3) * H + p * H * k) % H;
        ctx.save(); ctx.translate(x, y); ctx.rotate(TAU * (p * k + rnd(i, 6))); ctx.fillStyle = cols[i % 4]; ctx.globalAlpha = .75;
        ctx.fillRect(-3, -1.5, 6, 3); ctx.restore();
      }
      ctx.globalAlpha = 1;
    },
    chegirma: function(ctx, W, H, p){
      ctx.fillStyle = '#e8112d'; ctx.fillRect(0, 0, W, H);
      ctx.save(); ctx.fillStyle = 'rgba(160,0,20,.55)';
      var off = p * 40;
      for (var x = -H - 40 + off; x < W + H; x += 40) { ctx.beginPath(); ctx.moveTo(x, H); ctx.lineTo(x + 20, H); ctx.lineTo(x + 20 + H, 0); ctx.lineTo(x + H, 0); ctx.closePath(); ctx.fill(); }
      ctx.restore();
      ctx.fillStyle = 'rgba(255,255,255,.12)'; for (var xx = 7; xx < W; xx += 14) for (var yy = 7; yy < H; yy += 14) { ctx.beginPath(); ctx.arc(xx, yy, 1.6, 0, TAU); ctx.fill(); }
      ctx.fillStyle = '#ffe14d';
      for (var z = 0; z < W; z += 14) {
        ctx.beginPath(); ctx.moveTo(z, 0); ctx.lineTo(z + 7, 8); ctx.lineTo(z + 14, 0); ctx.fill();
        ctx.beginPath(); ctx.moveTo(z, H); ctx.lineTo(z + 7, H - 8); ctx.lineTo(z + 14, H); ctx.fill();
      }
    },
    narx: function(ctx, W, H){
      ctx.fillStyle = '#ffe14d'; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = '#1a1a1a'; ctx.lineWidth = 2.5; ctx.setLineDash([9, 6]); ctx.strokeRect(6, 6, W - 12, H - 12); ctx.setLineDash([]);
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(20, H / 2, 7, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#1a1a1a'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = 'rgba(0,0,0,.08)'; ctx.fillRect(0, H - 22, W, 22);
    },
    yangiyil: function(ctx, W, H, p){
      ctx.fillStyle = lin(ctx, 0, 0, 0, H, [[0, '#0a1648'], [1, '#2a5aa8']]); ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#fff6c2';
      for (var i = 0; i < W / 40; i++) { ctx.globalAlpha = .35 + .65 * Math.abs(Math.sin(TAU * (p + rnd(i, 4)))); star4(ctx, rnd(i, 1) * W, 6 + rnd(i, 2) * (H * .55), 2 + rnd(i, 3) * 3); }
      ctx.globalAlpha = 1;
      snow(ctx, W, H, p, Math.round(W / 14), 7);
      ctx.fillStyle = '#f4f9ff'; ctx.beginPath(); ctx.moveTo(0, H);
      for (var x = 0; x <= W; x += 4) ctx.lineTo(x, H - 9 - 4 * Math.sin(x / 23) - 3 * Math.sin(x / 9));
      ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
    },
    archa: function(ctx, W, H, p){
      ctx.fillStyle = lin(ctx, 0, 0, W, H, [[0, '#0c4a2a'], [.5, '#0a3b22'], [1, '#0c4a2a']]); ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = 'rgba(255,255,255,.07)'; ctx.lineWidth = 1;
      for (var q = 0; q < W; q += 18) { ctx.beginPath(); ctx.moveTo(q, H); ctx.lineTo(q + 9, H - 14); ctx.lineTo(q + 18, H); ctx.stroke(); }
      ctx.strokeStyle = '#2b2b2b'; ctx.lineWidth = 1.6; ctx.beginPath();
      for (var x = 0; x <= W; x += 2) { var y = 9 + 9 * Math.sin(Math.PI * ((x % 100) / 100)); if (x) ctx.lineTo(x, y); else ctx.moveTo(x, y); }
      ctx.stroke();
      var cols = ['#ff3b3b', '#ffd23b', '#3bb6ff', '#ff6ec7'];
      for (var b = 0; b < W / 25; b++) {
        var bx = b * 25 + 12, by = 11 + 9 * Math.sin(Math.PI * ((bx % 100) / 100)), a = .5 + .5 * Math.sin(TAU * (p + (b % 4) * .25)), c = cols[b % 4];
        ctx.globalAlpha = .25 + .35 * a; ctx.fillStyle = c; ctx.beginPath(); ctx.arc(bx, by + 3, 8, 0, TAU); ctx.fill();
        ctx.globalAlpha = .6 + .4 * a; ctx.beginPath(); ctx.arc(bx, by + 3, 3.4, 0, TAU); ctx.fill();
      }
      ctx.globalAlpha = 1;
    },
    santa: function(ctx, W, H, p){
      ctx.fillStyle = lin(ctx, 0, 0, 0, H, [[0, '#d3142f'], [1, '#9b0b22']]); ctx.fillRect(0, 0, W, H);
      snow(ctx, W, H, p, Math.round(W / 22), 13, 'rgba(255,255,255,.85)');
      ctx.fillStyle = '#fff';
      for (var x = 0; x < W + 14; x += 11) { ctx.beginPath(); ctx.arc(x, H - 3, 9, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(x + 5, 2, 7, 0, TAU); ctx.fill(); }
      ctx.fillStyle = 'rgba(0,0,0,.07)'; for (var y = 0; y < W; y += 11) { ctx.beginPath(); ctx.arc(y + 3, H - 8, 4, 0, TAU); ctx.fill(); }
    }
  };
  var LIST = [
    { k:'doska',      g:'O\u2018qituvchi', n:'Doska',        tc:'#f6f6ee', f:"'Shantell Sans'" },
    { k:'doska_qora', g:'O\u2018qituvchi', n:'Qora doska',   tc:'#ffffff', f:"'Shantell Sans'" },
    { k:'daftar',     g:'O\u2018qituvchi', n:'Daftar',       tc:'#1d3b8b', f:"'Shantell Sans'" },
    { k:'katak',      g:'O\u2018qituvchi', n:'Katakli',      tc:'#1d3b8b', f:"'Shantell Sans'" },
    { k:'savdo',      g:'Savdo / do\u2018kon', n:'Savdo',    tc:'#ffffff', f:"'Baloo 2'", sh:true },
    { k:'chegirma',   g:'Savdo / do\u2018kon', n:'Chegirma', tc:'#ffffff', f:"'Bebas Neue'", sh:true, anim:true },
    { k:'narx',       g:'Savdo / do\u2018kon', n:'Narx belgisi', tc:'#1a1a1a', f:"'Bebas Neue'" },
    { k:'yangiyil',   g:'Yangi yil', n:'Qorli tun',   tc:'#ffffff', f:"'Baloo 2'", sh:true, anim:true },
    { k:'archa',      g:'Yangi yil', n:'Archa chiroqlari', tc:'#fff7d6', f:"'Baloo 2'", sh:true, anim:true },
    { k:'santa',      g:'Yangi yil', n:'Qizil (Santa)', tc:'#ffffff', f:"'Baloo 2'", sh:true, anim:true }
  ];
  var ANIM = { savdo:1, chegirma:1, yangiyil:1, archa:1, santa:1 };
  window.mlBgThemes = {
    list: LIST,
    animated: function(k){ return !!ANIM[k]; },
    draw: function(ctx, k, W, H, p){ var f = T[k]; if (!f) return; ctx.save(); f(ctx, W, H, p || 0); ctx.restore(); }
  };
})();
