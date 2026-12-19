// Font > PNG Harf > AI: tayyor uslub tavsiflari (rasmdagidek 3D harflar) + AI natijasidan oq fonni olib tashlash.
(function(){
  var opts = document.getElementById('fontAiOptions'), ta = document.getElementById('fontAiPrompt'), st = document.getElementById('fontAiStatus'),
      cvs = document.getElementById('fontCanvas'), sel = document.getElementById('fontAiStyle'), gen = document.getElementById('fontAiGenerate');
  if (!opts || !ta || !cvs || !gen || document.getElementById('fontAiPresets')) return;
  var T = [
    ['\uD83D\uDC31 Kitty', 'soft pastel pink and orange kitten-themed letter with cat ears, paw prints, tiny hearts and bows, glossy plush 3D'],
    ['\uD83C\uDF44 Qo\u2018ziqorin', 'cream beige letter decorated with red spotted mushroom caps growing on it, cute storybook 3D'],
    ['\uD83E\uDDA2 Oqqush', 'white glossy letter shaped from an elegant swan with curved neck and feathers, 3D render', 'bright magenta (#ff00ff)'],
    ['\uD83E\uDD86 O\u2018rdak', 'soft cream letter with cute duck heads and blue bow ties, glossy clay 3D'],
    ['\uD83E\uDD5A Tuxum', 'smooth cream egg-white bubble letter, soft glossy 3D inflated', 'bright magenta (#ff00ff)'],
    ['\uD83D\uDC36 Kuchuk', 'colorful pastel letter with cute puppies sitting on it and paw print patterns, 3D'],
    ['\uD83D\uDCDA Ertak', 'letter made of tree branches with green vines, bookshelves with books, small birds and an apple, fairy-tale illustration'],
    ['\uD83C\uDFEB Maktab', 'letter built from tiny colorful school houses, pencils and books, cute illustration'],
    ['\uD83C\uDF2D Hot-dog', 'letter made of glossy hot dogs with mustard and ketchup, 3D food render'],
    ['\uD83C\uDF69 Donut', 'letter made of pink frosted donut with colorful sprinkles, glossy 3D food render'],
    ['\uD83C\uDF80 Pushti bant', 'bubbly glossy pink letter decorated with satin ribbons and bows, 3D'],
    ['\uD83E\uDDF6 To\u2018qilgan', 'knitted wool yarn letter with stitched texture and little hearts, cozy 3D'],
    ['\uD83E\uDD55 Sabzavot', 'letter made of fresh colorful vegetables, tomatoes, carrots, peppers, broccoli, glossy 3D'],
    ['\u26BD Sport', 'letter made of sports balls, soccer, basketball, football, 3D render'],
    ['\uD83C\uDF38 Gullar', 'soft cream letter covered with pastel pink flowers and petals, delicate 3D'],
    ['\uD83C\uDF84 Yangi yil', 'letter decorated like a Christmas tree with lights, ornaments, snow and gift boxes, glossy 3D'],
    ['\u2744\uFE0F Qor', 'frosted ice letter covered with snow and snowflakes, glossy 3D winter style', 'bright magenta (#ff00ff)'],
    ['\uD83E\uDDD1\u200D\uD83C\uDFEB Doska', 'letter drawn with white chalk on a green school blackboard, chalk texture, handwritten style', 'keep']
  ];
  var box = document.createElement('div'); box.id = 'fontAiPresets';
  box.innerHTML = '<label>Tayyor AI uslublar (rasmdagidek 3D harf)</label><div id="fontAiPresetList" class="ml-themes" style="grid-template-columns:1fr 1fr 1fr"></div>' +
    '<label style="display:flex;gap:8px;align-items:center;margin:10px 0 0;font-size:14px"><input type="checkbox" id="fontAiRmBg" checked style="width:22px;height:22px"> Oq fonni olib tashlash (shaffof emoji uchun)</label>' +
    '<div class="font-hint" style="margin:6px 0 8px">Uslubni bossangiz tavsif avtomatik yoziladi. Keyin \u00AB\u2728 AI bilan yaratish\u00BB. Har bir yaratish AI krediti sarflaydi.</div>';
  opts.insertBefore(box, opts.firstChild);
  var list = box.querySelector('#fontAiPresetList'), tpl = '';
  function letter(){ return (document.getElementById('fontLetter').value || 'A').slice(0, 2); }
  function build(t, bgc){ return 'The letter "{L}" as a large decorative 3D letter, ' + t + ', single centered, isolated on a plain solid ' + (bgc || 'pure white') + ' background, no shadow on background, no extra text'; }
  T.forEach(function(o){
    var b = document.createElement('button'); b.type = 'button'; b.className = 'ml-themebtn'; b.style.minHeight = '48px'; b.style.padding = '8px 4px'; b.textContent = o[0];
    b.addEventListener('click', function(){
      tpl = build(o[1], o[2] === 'keep' ? 'green blackboard' : o[2]); var rb = document.getElementById('fontAiRmBg'); if (rb) rb.checked = o[2] !== 'keep'; ta.value = tpl.replace('{L}', letter()); ta.dataset.tpl = tpl;
      if (sel) sel.value = 'realistic_image';
      [].forEach.call(list.children, function(x){ x.classList.toggle('on', x === b); });
    });
    list.appendChild(b);
  });
  // Harf o'zgargan bo'lsa, yaratishdan oldin tavsifdagi harfni yangilash
  gen.addEventListener('click', function(){ if (ta.dataset.tpl && ta.value.indexOf('The letter "') === 0) ta.value = ta.dataset.tpl.replace('{L}', letter()); }, true);
  ta.addEventListener('input', function(){ if (ta.value !== (ta.dataset.tpl || '').replace('{L}', letter())) delete ta.dataset.tpl; });

  // Oq fonni olib tashlash: burchaklardan boshlab fonga o'xshash piksellarni shaffof qiladi
  function removeBg(){
    var x = cvs.getContext('2d'), W = cvs.width, H = cvs.height, im = x.getImageData(0, 0, W, H), d = im.data;
    var pts = [[2, 2], [W - 3, 2], [2, H - 3], [W - 3, H - 3]], bg = [0, 0, 0], n = 0;
    pts.forEach(function(p){ var i = (p[1] * W + p[0]) * 4; if (d[i + 3] > 200) { bg[0] += d[i]; bg[1] += d[i + 1]; bg[2] += d[i + 2]; n++; } });
    if (!n) return false; bg = bg.map(function(v){ return v / n; });
    var agree = pts.every(function(p){ var i = (p[1] * W + p[0]) * 4; return Math.abs(d[i] - bg[0]) + Math.abs(d[i + 1] - bg[1]) + Math.abs(d[i + 2] - bg[2]) < 60; });
    if (!agree) return false;                                              // burchaklar bir xil fon bo\u2018lmasa tegmaymiz
    var tol = 38, seen = new Uint8Array(W * H), stack = [];
    function near(i){ return d[i + 3] > 0 && Math.abs(d[i] - bg[0]) < tol && Math.abs(d[i + 1] - bg[1]) < tol && Math.abs(d[i + 2] - bg[2]) < tol; }
    pts.forEach(function(p){ stack.push(p[1] * W + p[0]); });
    while (stack.length) {
      var q = stack.pop(); if (seen[q]) continue; seen[q] = 1; var i = q * 4; if (!near(i)) continue;
      d[i + 3] = 0; var cx = q % W, cy = (q - cx) / W;
      if (cx > 0) stack.push(q - 1); if (cx < W - 1) stack.push(q + 1); if (cy > 0) stack.push(q - W); if (cy < H - 1) stack.push(q + W);
    }
    // chekka yumshatish: shaffof piksel yonidagi och piksellarni yarim shaffof qilish
    for (var y = 1; y < H - 1; y++) for (var xx = 1; xx < W - 1; xx++) {
      var k = (y * W + xx) * 4; if (d[k + 3] === 0) continue;
      if (d[k - 1] === 0 || d[k + 7] === 0 || d[k - W * 4 + 3] === 0 || d[k + W * 4 + 3] === 0) { var l = (d[k] + d[k + 1] + d[k + 2]) / 3; if (l > 225) d[k + 3] = 90; }
    }
    x.putImageData(im, 0, 0); return true;
  }
  window.mlRemoveAiBg = removeBg;
  if (st) new MutationObserver(function(){
    if (st.textContent.indexOf('\u2705') !== 0) return;
    var cb = document.getElementById('fontAiRmBg'); if (!cb || !cb.checked) return;
    if (removeBg()) st.textContent = '\u2705 Tayyor, fon olib tashlandi. Endi \u00AB\u2193 PNG yaratish\u00BB bilan yuklab olishingiz mumkin.';
  }).observe(st, { childList: true, characterData: true, subtree: true });
})();
