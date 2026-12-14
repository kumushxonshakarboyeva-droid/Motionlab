// ==== Logo Animation (360deg spin) ====
(function(){
  var fileInput = document.getElementById('logospin-file');
  var fileNameEl = document.getElementById('logospin-filename');
  var canvas = document.getElementById('logospin-canvas');
  var checker = document.getElementById('logospin-checker');
  var emptyLabel = document.getElementById('logospin-empty');
  var bgPresets = document.getElementById('logospin-bgPresets');
  var colorField = document.getElementById('logospin-colorField');
  var colorInput = document.getElementById('logospin-color');
  var colorHex = document.getElementById('logospin-colorHex');
  var durationInput = document.getElementById('logospin-duration');
  var durationV = document.getElementById('logospin-durationV');
  var dirPresets = document.getElementById('logospin-dirPresets');
  var highlightChk = document.getElementById('logospin-highlight');
  var shadowChk = document.getElementById('logospin-shadow');
  var playBtn = document.getElementById('logospin-playBtn');
  var exportGifBtn = document.getElementById('logospin-exportGif');
  var exportVideoBtn = document.getElementById('logospin-exportVideo');
  var exportTgBtn = document.getElementById('logospin-exportTg');
  var addPackBtn = document.getElementById('logospin-addPack');
  var videoWarn = document.getElementById('logospin-videoWarn');
  var statusEl = document.getElementById('logospin-status');
  var view = document.getElementById('logospin-view');

  var ctx = canvas.getContext('2d', { alpha: true });
  var CANVAS_SIZE = 512;
  var img = null;
  var imgObjectUrl = null;
  var bgType = 'transparent';
  var direction = 1;
  var playing = false;
  var rafId = null;
  var startTime = null;
  var exporting = false; // guards against overlapping exports

  function status(msg){
    statusEl.textContent = msg;
    statusEl.classList.add('show');
    clearTimeout(status.t);
    status.t = setTimeout(function(){ statusEl.classList.remove('show'); }, 2600);
  }

  function shade(hex, percent){
    var f = parseInt(hex.slice(1), 16), t = percent < 0 ? 0 : 255, p = Math.abs(percent) / 100;
    var R = f >> 16, G = f >> 8 & 0x00FF, B = f & 0x0000FF;
    return '#' + (0x1000000 + (Math.round((t - R) * p) + R) * 0x10000 +
      (Math.round((t - G) * p) + G) * 0x100 +
      (Math.round((t - B) * p) + B)).toString(16).slice(1);
  }

  function getDuration(){ return parseFloat(durationInput.value); }

  // Video/Telegram export cannot preserve canvas alpha (MediaRecorder has no
  // alpha-channel capture path), so those two formats are only available
  // when a solid/gradient background is selected. GIF keeps its own
  // chroma-key transparency and is unaffected by this restriction.
  function videoExportAllowed(){ return bgType !== 'transparent'; }

  function refreshExportButtons(){
    var hasImg = !!img;
    exportGifBtn.disabled = exporting || !hasImg;
    var videoOk = hasImg && videoExportAllowed();
    exportVideoBtn.disabled = exporting || !videoOk;
    exportTgBtn.disabled = exporting || !videoOk;
    addPackBtn.disabled = exporting || !videoOk;
    videoWarn.style.display = (hasImg && !videoExportAllowed()) ? '' : 'none';
  }

  function drawFrame(angle){
    var W = CANVAS_SIZE, H = CANVAS_SIZE;
    ctx.clearRect(0, 0, W, H);

    if (bgType === 'solid') {
      ctx.fillStyle = colorInput.value;
      ctx.fillRect(0, 0, W, H);
    } else if (bgType === 'gradient') {
      var g = ctx.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, colorInput.value);
      g.addColorStop(1, shade(colorInput.value, -45));
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    }

    if (!img) return;

    var maxW = W * 0.62, maxH = H * 0.62;
    var ratio = Math.min(maxW / img.width, maxH / img.height);
    var dw = img.width * ratio, dh = img.height * ratio;
    var cx = W / 2, cy = H / 2;
    var cosA = Math.cos(angle);
    var scaleX = Math.max(0.04, Math.abs(cosA));
    var mirror = cosA < 0 ? -1 : 1;

    if (shadowChk.checked) {
      ctx.save();
      ctx.translate(cx, cy + dh / 2 + 16);
      ctx.scale(scaleX, 1);
      ctx.fillStyle = 'rgba(0,0,0,' + (0.32 * scaleX).toFixed(2) + ')';
      ctx.beginPath();
      ctx.ellipse(0, 0, dw * 0.42, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scaleX * mirror, 1);
    ctx.drawImage(img, -dw / 2, -dh / 2, dw, dh);
    ctx.restore();

    if (highlightChk.checked) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(scaleX, 1);
      var pos = (Math.sin(angle) + 1) / 2;
      var hl = ctx.createLinearGradient(-dw / 2, 0, dw / 2, 0);
      hl.addColorStop(Math.max(0, pos - 0.18), 'rgba(255,255,255,0)');
      hl.addColorStop(pos, 'rgba(255,255,255,0.32)');
      hl.addColorStop(Math.min(1, pos + 0.18), 'rgba(255,255,255,0)');
      ctx.fillStyle = hl;
      ctx.fillRect(-dw / 2, -dh / 2, dw, dh);
      ctx.restore();
    }
  }

  function loop(ts){
    if (!startTime) startTime = ts;
    var dur = getDuration();
    var elapsed = ((ts - startTime) / 1000) % dur;
    var angle = (elapsed / dur) * Math.PI * 2 * direction;
    drawFrame(angle);
    if (playing) rafId = requestAnimationFrame(loop);
  }

  function setPlaying(v){
    playing = v;
    playBtn.textContent = v ? '⏸ To\u2018xtatish' : '▶ Oldindan ko\u2018rish';
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    if (v) {
      startTime = null;
      rafId = requestAnimationFrame(loop);
    }
  }

  playBtn.addEventListener('click', function(){
    if (!img) { status('Avval logo yuklang'); return; }
    if (exporting) { status('Eksport tugashini kuting'); return; }
    setPlaying(!playing);
  });

  fileInput.addEventListener('change', function(){
    var file = fileInput.files && fileInput.files[0];
    if (!file) return;
    fileNameEl.textContent = file.name;
    var url = URL.createObjectURL(file);
    var im = new Image();
    im.onload = function(){
      if (imgObjectUrl) URL.revokeObjectURL(imgObjectUrl); // avoid leaking previous blob URLs
      imgObjectUrl = url;
      img = im;
      emptyLabel.style.display = 'none';
      refreshExportButtons();
      drawFrame(0);
      setPlaying(true);
      status('Logo yuklandi \u2713');
    };
    im.onerror = function(){
      URL.revokeObjectURL(url);
      status('Rasmni ochib bo\u2018lmadi');
    };
    im.src = url;
  });

  bgPresets.addEventListener('click', function(e){
    var btn = e.target.closest('.preset');
    if (!btn || exporting) return;
    bgType = btn.getAttribute('data-bg');
    Array.prototype.forEach.call(bgPresets.querySelectorAll('.preset'), function(b){ b.classList.toggle('active', b === btn); });
    colorField.style.display = (bgType === 'transparent') ? 'none' : '';
    checker.style.display = (bgType === 'transparent') ? '' : 'none';
    refreshExportButtons();
  });

  dirPresets.addEventListener('click', function(e){
    var btn = e.target.closest('.preset');
    if (!btn || exporting) return;
    direction = parseInt(btn.getAttribute('data-dir'), 10);
    Array.prototype.forEach.call(dirPresets.querySelectorAll('.preset'), function(b){ b.classList.toggle('active', b === btn); });
  });

  colorInput.addEventListener('input', function(){ colorHex.value = colorInput.value; });
  colorHex.addEventListener('change', function(){
    if (/^#[0-9a-fA-F]{6}$/.test(colorHex.value)) colorInput.value = colorHex.value;
  });

  durationInput.addEventListener('input', function(){ durationV.textContent = getDuration() + 's'; });

  function downloadBlob(blob, filename){
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(function(){ document.body.removeChild(a); URL.revokeObjectURL(a.href); }, 200);
  }

  function beginExport(){
    exporting = true;
    exportGifBtn.disabled = true;
    exportVideoBtn.disabled = true;
    exportTgBtn.disabled = true;
    addPackBtn.disabled = true;
  }

  function endExport(){
    exporting = false;
    refreshExportButtons();
  }

  // ---- GIF export (gif.js, client-side, one full seamless rotation) ----
  exportGifBtn.addEventListener('click', function(){
    if (!img) { status('Avval logo yuklang'); return; }
    if (exporting) return;
    if (typeof GIF === 'undefined') { status('GIF kutubxonasi yuklanmadi (internetni tekshiring)'); return; }
    beginExport();
    status('GIF tayyorlanmoqda\u2026');
    var fps = 24;
    var dur = getDuration();
    var totalFrames = Math.round(fps * dur);
    var gif;
    try {
      gif = new GIF({
        workers: 2,
        quality: 8,
        width: CANVAS_SIZE,
        height: CANVAS_SIZE,
        workerScript: 'https://cdnjs.cloudflare.com/ajax/libs/gif.js/0.2.0/gif.worker.js',
        transparent: bgType === 'transparent' ? 0xFF00FF : null
      });
    } catch (err) {
      status('GIF mexanizmini ishga tushirib bo\u2018lmadi');
      endExport();
      return;
    }
    var wasPlaying = playing;
    setPlaying(false);
    for (var i = 0; i < totalFrames; i++) {
      var angle = (i / totalFrames) * Math.PI * 2 * direction;
      if (bgType === 'transparent') {
        // gif.js has no true alpha encoder, so we key out a magenta backdrop.
        // Note: soft/anti-aliased edges on the source logo can leave a faint
        // magenta fringe after transparency keying — solid/gradient backgrounds
        // avoid this entirely.
        ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
        ctx.fillStyle = '#FF00FF';
        ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
        drawFrame(angle);
      } else {
        drawFrame(angle);
      }
      gif.addFrame(ctx, { copy: true, delay: Math.round(1000 / fps) });
    }
    gif.on('progress', function(p){
      status('GIF tayyorlanmoqda\u2026 ' + Math.round(p * 100) + '%');
    });
    gif.on('finished', function(blob){
      downloadBlob(blob, 'logo-spin.gif');
      status('GIF tayyor \u2713');
      endExport();
      if (wasPlaying) setPlaying(true); else drawFrame(0);
    });
    gif.render();
  });

  // ---- Video export (WebM via MediaRecorder, one seamless rotation loop) ----
  // Only usable for solid/gradient backgrounds — see videoExportAllowed().
  function recordWebm(durationSec, telegramMode, cb){
    if (!window.MediaRecorder || !canvas.captureStream) {
      status('Brauzer video yozib olishni qo\u2018llamaydi');
      endExport();
      return;
    }
    var mimeCandidates = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
    var mime = mimeCandidates.find(function(m){ return MediaRecorder.isTypeSupported(m); });
    var fps = 30;
    var stream = canvas.captureStream(fps);
    var rec;
    try {
      rec = new MediaRecorder(stream, {
        mimeType: mime,
        videoBitsPerSecond: telegramMode ? 350000 : 900000
      });
    } catch (err) {
      status('Video yozuvchini ishga tushirib bo\u2018lmadi: brauzer qo\u2018llamaydi');
      endExport();
      return;
    }
    var chunks = [];
    rec.ondataavailable = function(e){ if (e.data && e.data.size) chunks.push(e.data); };
    rec.onerror = function(){
      status('Video yozishda xatolik yuz berdi');
      endExport();
    };
    rec.onstop = function(){
      var blob = new Blob(chunks, { type: 'video/webm' });
      cb(blob);
    };
    var wasPlaying = playing;
    setPlaying(false);
    var recStart = null;
    function recLoop(ts){
      if (!recStart) recStart = ts;
      var elapsed = (ts - recStart) / 1000;
      var angle = (elapsed / durationSec) * Math.PI * 2 * direction;
      drawFrame(angle);
      if (elapsed < durationSec) {
        requestAnimationFrame(recLoop);
      } else {
        rec.stop();
      }
    }
    rec.start();
    requestAnimationFrame(recLoop);
    return { done: function(){ if (wasPlaying) setPlaying(true); } };
  }

  exportVideoBtn.addEventListener('click', function(){
    if (!img) { status('Avval logo yuklang'); return; }
    if (!videoExportAllowed()) { status('Video uchun rangli yoki gradient fon tanlang'); return; }
    if (exporting) return;
    beginExport();
    status('Video yozilmoqda\u2026');
    var handle = recordWebm(getDuration(), false, function(blob){
      downloadBlob(blob, 'logo-spin.webm');
      status('Video tayyor \u2713');
      endExport();
      if (handle) handle.done();
    });
  });

  exportTgBtn.addEventListener('click', function(){
    if (!img) { status('Avval logo yuklang'); return; }
    if (!videoExportAllowed()) { status('Telegram stiker uchun rangli yoki gradient fon tanlang'); return; }
    if (exporting) return;
    var dur = Math.min(getDuration(), 3); // Telegram video sticker limit: <=3s
    beginExport();
    status('Telegram stiker tayyorlanmoqda\u2026');
    var handle = recordWebm(dur, true, function(blob){
      if (blob.size > 256 * 1024) {
        status('Ogohlantirish: fayl 256KB dan katta, Telegram rad etishi mumkin');
      } else {
        status('Telegram stiker tayyor \u2713');
      }
      downloadBlob(blob, 'logo-spin-telegram-sticker.webm');
      endExport();
      if (handle) handle.done();
    });
  });

  // Telegram stikerni yozib olib, backend orqali to'plamga qo'shadi.
  addPackBtn.addEventListener('click', function(){
    if (!img) { status('Avval logo yuklang'); return; }
    if (!videoExportAllowed()) { status('Telegram stiker uchun rangli yoki gradient fon tanlang'); return; }
    if (exporting) return;
    var dur = Math.min(getDuration(), 3);
    beginExport();
    status('Stiker yozib olinmoqda\u2026');
    var handle = recordWebm(dur, true, async function(blob){
      try {
        status('Telegram\u2019ga yuborilmoqda\u2026');
        var r = await window.mlAddToPack({
          blob: blob, kind: 'webm',
          title: document.getElementById('logospin-packTitle').value,
          name: document.getElementById('logospin-packName').value,
          emoji: document.getElementById('logospin-packEmoji').value
        });
        status(r.action === 'created' ? 'To\u2018plam yaratildi \u2713' : 'To\u2018plamga qo\u2018shildi \u2713');
      } catch (err) {
        console.error(err);
        status('Xatolik: ' + err.message);
      }
      endExport();
      if (handle) handle.done();
    });
  });

  view.addEventListener('ml:shown', function(){
    if (img && !playing && !exporting) setPlaying(true);
  });
  view.addEventListener('ml:hidden', function(){
    if (playing) setPlaying(false);
  });

  colorField.style.display = 'none';
  drawFrame(0);
  refreshExportButtons();
})();
