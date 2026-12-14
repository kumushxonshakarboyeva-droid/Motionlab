// Emoji menyusi, 1-ustun: Grid (rasm / video kadri / animatsiyali matn -> 100x100 emoji bo'laklari)
(function(){
  var modeImageBtn = document.getElementById('grid-modeImage');
  var modeVideoBtn = document.getElementById('grid-modeVideo');
  var modeTextBtn = document.getElementById('grid-modeText');
  var imageUpload = document.getElementById('grid-imageUpload');
  var videoUpload = document.getElementById('grid-videoUpload');
  var textBox = document.getElementById('grid-textBox');
  var sourceCard = document.getElementById('grid-sourceCard');
  var imageFile = document.getElementById('grid-imageFile');
  var imageFilename = document.getElementById('grid-imageFilename');
  var videoFile = document.getElementById('grid-videoFile');
  var videoFilename = document.getElementById('grid-videoFilename');
  var videoEl = document.getElementById('grid-videoEl');
  var captureBtn = document.getElementById('grid-captureBtn');
  var sourceCanvas = document.getElementById('grid-sourceCanvas');
  var emptyLabel = document.getElementById('grid-empty');
  var colsSelect = document.getElementById('grid-cols');
  var rowsSelect = document.getElementById('grid-rows');
  var countHint = document.getElementById('grid-countHint');
  var generateBtn = document.getElementById('grid-generateBtn');
  var previewEl = document.getElementById('grid-preview');
  var addAllBtn = document.getElementById('grid-addAllBtn');
  var statusEl = document.getElementById('grid-status');
  var textInput = document.getElementById('grid-text');
  var effectSel = document.getElementById('grid-effect');
  var durSel = document.getElementById('grid-duration');
  var colorInput = document.getElementById('grid-textColor');
  var colorHex = document.getElementById('grid-textHex');

  var ctx = sourceCanvas.getContext('2d');
  var SIZE = 512, T = 100, MAX_TILES = 100, MAX_ANIM_TILES = 36;
  var mode = 'image';
  var snap = null;          // manba rasmning to‘liq o‘lchamli nusxasi (kesish uchun)
  var tiles = [];           // [{blob, ext, kind}]
  var urls = [];
  var busy = false;

  function status(msg, sticky){
    statusEl.textContent = msg;
    statusEl.classList.add('show');
    clearTimeout(status.t);
    if (!sticky) status.t = setTimeout(function(){ statusEl.classList.remove('show'); }, 2500);
  }

  for (var i = 1; i <= 10; i++) {
    var o1 = document.createElement('option'); o1.value = i; o1.textContent = i;
    var o2 = document.createElement('option'); o2.value = i; o2.textContent = i;
    if (i === 3) { o1.selected = true; o2.selected = true; }
    colsSelect.appendChild(o1);
    rowsSelect.appendChild(o2);
  }
  try {
    (window.effects || (typeof effects !== 'undefined' ? effects : [])).forEach(function(e){
      var o = document.createElement('option'); o.value = e[2]; o.textContent = e[0] + ' ' + e[1]; effectSel.appendChild(o);
    });
    effectSel.value = (typeof state !== 'undefined' && state.effect) || 'pop';
  } catch (e) {}

  colorInput.addEventListener('input', function(){ colorHex.value = colorInput.value.toUpperCase(); });
  colorHex.addEventListener('change', function(){ if (/^#[0-9A-Fa-f]{6}$/.test(colorHex.value)) colorInput.value = colorHex.value; });

  function updateCountHint(){
    var total = parseInt(colsSelect.value, 10) * parseInt(rowsSelect.value, 10);
    var lim = (mode === 'text') ? MAX_ANIM_TILES : MAX_TILES;
    countHint.textContent = 'Jami: ' + total + ' emoji' + (total > lim ? ' (' + lim + ' dan oshmasin!)' : '');
  }
  colsSelect.addEventListener('change', updateCountHint);
  rowsSelect.addEventListener('change', updateCountHint);

  function refreshGenerate(){
    generateBtn.disabled = (mode === 'text') ? false : !snap;
  }

  function setMode(m){
    mode = m;
    imageUpload.style.display = (m === 'image') ? '' : 'none';
    videoUpload.style.display = (m === 'video') ? '' : 'none';
    textBox.style.display = (m === 'text') ? '' : 'none';
    sourceCard.style.display = (m === 'text') ? 'none' : '';
    modeImageBtn.classList.toggle('active', m === 'image');
    modeVideoBtn.classList.toggle('active', m === 'video');
    modeTextBtn.classList.toggle('active', m === 'text');
    updateCountHint();
    refreshGenerate();
  }
  modeImageBtn.addEventListener('click', function(){ setMode('image'); });
  modeVideoBtn.addEventListener('click', function(){ setMode('video'); });
  modeTextBtn.addEventListener('click', function(){ setMode('text'); });
  setMode('image');

  // Manbani saqlaymiz: ko‘rinish uchun 512 kvadrat, kesish uchun to‘liq o‘lchamli nusxa.
  function setSource(el, w, h){
    snap = document.createElement('canvas');
    snap.width = w; snap.height = h;
    snap.getContext('2d').drawImage(el, 0, 0, w, h);
    ctx.clearRect(0, 0, SIZE, SIZE);
    var scale = Math.max(SIZE / w, SIZE / h);
    ctx.drawImage(snap, (SIZE - w * scale) / 2, (SIZE - h * scale) / 2, w * scale, h * scale);
    emptyLabel.style.display = 'none';
    refreshGenerate();
  }

  imageFile.addEventListener('change', function(e){
    var f = e.target.files[0];
    if (!f) return;
    imageFilename.textContent = f.name;
    var url = URL.createObjectURL(f);
    var img = new Image();
    img.onload = function(){ setSource(img, img.naturalWidth, img.naturalHeight); URL.revokeObjectURL(url); };
    img.src = url;
  });

  videoFile.addEventListener('change', function(e){
    var f = e.target.files[0];
    if (!f) return;
    videoFilename.textContent = f.name;
    videoEl.src = URL.createObjectURL(f);
    videoEl.style.display = '';
    videoEl.onloadedmetadata = function(){ captureBtn.disabled = false; };
  });

  captureBtn.addEventListener('click', function(){
    if (!videoEl.videoWidth) { status('Video hali yuklanmadi'); return; }
    setSource(videoEl, videoEl.videoWidth, videoEl.videoHeight);
    status('Kadr olindi ✓');
  });

  function clearTiles(){
    urls.forEach(function(u){ URL.revokeObjectURL(u); });
    urls = []; tiles = [];
    previewEl.innerHTML = '';
    addAllBtn.disabled = true;
  }

  function toBlob(c){
    return new Promise(function(ok, no){ c.toBlob(function(b){ b ? ok(b) : no(new Error('PNG yaratilmadi')); }, 'image/png'); });
  }

  // Rasmni cols×rows katakka "cover" qilib joylab, har biri 100×100 bo‘lgan bo‘laklarga kesadi.
  async function sliceSnapshot(cols, rows){
    var W = cols * T, H = rows * T;
    var big = document.createElement('canvas'); big.width = W; big.height = H;
    var bx = big.getContext('2d'); bx.imageSmoothingQuality = 'high';
    var k = Math.max(W / snap.width, H / snap.height);
    bx.drawImage(snap, (W - snap.width * k) / 2, (H - snap.height * k) / 2, snap.width * k, snap.height * k);
    var tc = document.createElement('canvas'); tc.width = T; tc.height = T;
    var tx = tc.getContext('2d'), out = [];
    for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) {
      tx.clearRect(0, 0, T, T);
      tx.drawImage(big, c * T, r * T, T, T, 0, 0, T, T);
      out.push(await toBlob(tc));
    }
    return out;
  }

  function renderPreview(cols, kind){
    previewEl.style.gridTemplateColumns = 'repeat(' + cols + ',1fr)';
    previewEl.style.gap = '2px';
    previewEl.innerHTML = '';
    var vids = [];
    tiles.forEach(function(t){
      var u = URL.createObjectURL(t.blob); urls.push(u);
      var el;
      if (kind === 'webm') {
        el = document.createElement('video');
        el.muted = true; el.loop = true; el.autoplay = true; el.playsInline = true; el.src = u; vids.push(el);
      } else {
        el = document.createElement('img'); el.src = u;
      }
      el.style.cssText = 'width:100%;aspect-ratio:1;display:block;background:var(--surface2)';
      previewEl.appendChild(el);
    });
    // Barcha animatsiyalar bir vaqtda boshlansin
    if (vids.length) setTimeout(function(){ vids.forEach(function(v){ try { v.currentTime = 0; v.play(); } catch (e) {} }); }, 300);
  }

  generateBtn.addEventListener('click', async function(){
    if (busy) return;
    var cols = parseInt(colsSelect.value, 10), rows = parseInt(rowsSelect.value, 10), total = cols * rows;
    var lim = (mode === 'text') ? MAX_ANIM_TILES : MAX_TILES;
    if (total > lim) { status('Jami emoji soni ' + lim + ' dan oshmasligi kerak'); return; }
    if (mode !== 'text' && !snap) { status('Avval rasm yoki video yuklang'); return; }
    busy = true; generateBtn.disabled = true; clearTiles();
    try {
      if (mode === 'text') {
        var txt = textInput.value.trim();
        if (!txt) { status('Avval matn kiriting'); return; }
        // Motion bo‘limining holatini vaqtincha almashtirib, keyin qaytaramiz.
        var saved = Object.assign({}, state);
        var blobs;
        try {
          Object.assign(state, { text: txt, effect: effectSel.value, textColor: colorInput.value, duration: parseFloat(durSel.value), transparent: true, fps: '30 FPS' });
          status('Animatsiya tayyorlanmoqda…', true);
          blobs = await exportWebM(true, true, { grid: { cols: cols, rows: rows, autoFit: true, onStatus: function(m){ status(m, true); } } });
        } finally { Object.assign(state, saved); }
        if (!blobs) return;
        var bigIdx = blobs.findIndex(function(b){ return b.size > 256 * 1024; });
        if (bigIdx >= 0) { status((bigIdx + 1) + '-bo‘lak 256 KB dan katta. Davomiylikni kamaytiring yoki effektni soddalashtiring.'); return; }
        tiles = blobs.map(function(b){ return { blob: b, ext: 'webm', kind: 'webm' }; });
        renderPreview(cols, 'webm');
      } else {
        status('Rasm kesilmoqda…', true);
        var pngs = await sliceSnapshot(cols, rows);
        tiles = pngs.map(function(b){ return { blob: b, ext: 'png', kind: 'png' }; });
        renderPreview(cols, 'png');
      }
      addAllBtn.disabled = false;
      var kb = Math.round(tiles.reduce(function(a, t){ return a + t.blob.size; }, 0) / 1024);
      status('Grid tayyor: ' + tiles.length + ' ta emoji (' + kb + ' KB) ✓');
    } catch (err) {
      console.error(err);
      status('Grid xatosi: ' + err.message);
    } finally {
      busy = false; refreshGenerate();
    }
  });

  // Barcha bo‘laklar bitta custom emoji to‘plamiga (bitta so‘rovda) yuboriladi.
  addAllBtn.addEventListener('click', async function(){
    if (busy || !tiles.length) return;
    busy = true; addAllBtn.disabled = true;
    try {
      await window.mlCreateEmojiPack({
        title: document.getElementById('grid-packTitle').value,
        name: document.getElementById('grid-packName').value,
        emoji: document.getElementById('grid-packEmoji').value,
        tiles: tiles,
        onStatus: function(m){ status(m, true); }
      });
      status('Emoji to\u2018plami yaratildi \u2713');
    } catch (err) {
      console.error(err);
      status('Xatolik: ' + err.message);
    } finally {
      busy = false; addAllBtn.disabled = false;
    }
  });
})();
