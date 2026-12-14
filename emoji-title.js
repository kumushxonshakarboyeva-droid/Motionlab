// Emoji menyusi, 2-ustun: Emoji Title (matn -> harf/so'z bo'yicha emoji to'plami)
(function(){
  var textInput = document.getElementById('title-text');
  var splitMode = document.getElementById('title-splitMode');
  var fontSelect = document.getElementById('title-font');
  var colorInput = document.getElementById('title-color');
  var colorHex = document.getElementById('title-colorHex');
  var bgMode = document.getElementById('title-bgMode');
  var bgColorField = document.getElementById('title-bgColorField');
  var bgColorInput = document.getElementById('title-bgColor');
  var bgColorHex = document.getElementById('title-bgColorHex');
  var generateBtn = document.getElementById('title-generateBtn');
  var previewEl = document.getElementById('title-preview');
  var addAllBtn = document.getElementById('title-addAllBtn');
  var statusEl = document.getElementById('title-status');

  var tileBlobs = [];

  function status(msg){
    statusEl.textContent = msg;
    statusEl.classList.add('show');
    clearTimeout(status.t);
    status.t = setTimeout(function(){ statusEl.classList.remove('show'); }, 2500);
  }

  colorInput.addEventListener('input', function(){ colorHex.value = colorInput.value; });
  colorHex.addEventListener('change', function(){ if (/^#[0-9A-Fa-f]{6}$/.test(colorHex.value)) colorInput.value = colorHex.value; });
  bgColorInput.addEventListener('input', function(){ bgColorHex.value = bgColorInput.value; });
  bgColorHex.addEventListener('change', function(){ if (/^#[0-9A-Fa-f]{6}$/.test(bgColorHex.value)) bgColorInput.value = bgColorHex.value; });
  bgMode.addEventListener('change', function(){ bgColorField.style.display = (bgMode.value === 'color') ? '' : 'none'; });

  function renderTile(token){
    var c = document.createElement('canvas');
    c.width = 100; c.height = 100;
    var ctx = c.getContext('2d');
    if (bgMode.value === 'color') {
      ctx.fillStyle = bgColorInput.value;
      ctx.fillRect(0, 0, 100, 100);
    }
    var fontFamily = fontSelect.value;
    var fontSize = 56;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    do {
      ctx.font = '800 ' + fontSize + 'px ' + fontFamily + ', sans-serif';
      var w = ctx.measureText(token).width;
      if (w <= 84) break;
      fontSize -= 2;
    } while (fontSize > 10);
    ctx.fillStyle = colorInput.value;
    ctx.fillText(token, 50, 54);
    return c;
  }

  generateBtn.addEventListener('click', async function(){
    var text = textInput.value.trim();
    if (!text) { status('Avval matn kiriting'); return; }
    var tokens = (splitMode.value === 'char')
      ? Array.from(text.replace(/\s+/g, ''))
      : text.split(/\s+/).filter(Boolean);
    if (!tokens.length) { status('Yaroqli belgi topilmadi'); return; }

    // Shrift yuklanmagan bo'lsa canvas zaxira shriftda chizib yuboradi — avval yuklab olamiz.
    try { await document.fonts.load('800 56px ' + fontSelect.value, text); } catch (e) {}
    previewEl.innerHTML = '';
    tileBlobs = [];
    var pending = tokens.length;
    tokens.forEach(function(token, idx){
      var tile = renderTile(token);
      tile.style.cssText = 'width:100%;aspect-ratio:1;border-radius:8px;background:var(--surface2)';
      previewEl.appendChild(tile);
      tile.toBlob(function(blob){
        tileBlobs[idx] = blob;
        pending--;
        if (pending === 0) { addAllBtn.disabled = false; status(tokens.length + ' ta emoji tayyor \u2713'); }
      }, 'image/png');
    });
  });

  addAllBtn.addEventListener('click', async function(){
    addAllBtn.disabled = true;
    try {
      await window.mlCreateEmojiPack({
        title: document.getElementById('title-packTitle').value,
        name: document.getElementById('title-packName').value,
        emoji: document.getElementById('title-packEmoji').value,
        tiles: tileBlobs.map(function(b){ return { blob: b, ext: 'png', kind: 'png' }; }),
        onStatus: status
      });
      status('Emoji to\u2018plami yaratildi \u2713');
    } catch (err) {
      console.error(err);
      status('Xatolik: ' + err.message);
    } finally {
      addAllBtn.disabled = false;
    }
  });
})();
