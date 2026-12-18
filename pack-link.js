// To‘plam linki: barcha bo‘limlarda (Grid, Emoji Title, Logo, Font) nomga moslab avtomatik + tasodifiy beriladi.
// 🎲 — yangi link. Birinchi muvaffaqiyatli yaratishdan keyin link qulflanadi (keyingi elementlar shu to‘plamga tushadi).
(function(){
  'use strict';
  var MAP = { 'ў':'o','қ':'q','ғ':'g','ҳ':'h','ш':'sh','ч':'ch','ё':'yo','ю':'yu','я':'ya','ж':'j','ц':'ts','щ':'sh','х':'x','й':'y','а':'a','б':'b','в':'v','г':'g','д':'d','е':'e','з':'z','и':'i','к':'k','л':'l','м':'m','н':'n','о':'o','п':'p','р':'r','с':'s','т':'t','у':'u','ф':'f','ы':'i','э':'e','ь':'','ъ':'' };
  function slug(t){
    t = String(t || '').toLowerCase();
    t = t.replace(/o[‘’ʻ'`]/g, 'o').replace(/g[‘’ʻ'`]/g, 'g');
    t = t.replace(/[^\u0000-\u007f]/g, function(ch){ return MAP[ch] != null ? MAP[ch] : '_'; });
    t = t.replace(/[^a-z0-9]+/g, '_').replace(/_+/g, '_').replace(/^_+|_+$/g, '');
    t = t.slice(0, 24).replace(/_+$/, '');
    if (/^[0-9]/.test(t)) t = 'p_' + t;
    return t || 'stickers';
  }
  function rnd(){ var a = 'abcdefghijklmnopqrstuvwxyz0123456789', r = ''; for (var i = 0; i < 5; i++) r += a.charAt(Math.floor(Math.random() * a.length)); return r; }

  var registry = [];   // { link: <input>, lock: fn }
  function setup(titleId, nameId, emojiId){
    var titleIn = document.getElementById(titleId), linkIn = document.getElementById(nameId), emojiIn = document.getElementById(emojiId);
    if (!titleIn || !linkIn || !emojiIn || linkIn.dataset.autoLink) return;
    linkIn.dataset.autoLink = '1';
    var suffix = rnd(), manual = false, locked = false;
    var build = function(){ return slug(titleIn.value) + '_' + suffix; };
    var auto = function(){ if (!manual && !locked) linkIn.value = build(); };
    titleIn.placeholder = 'To‘plam nomi';
    linkIn.placeholder = 'Link nomi (lotin harf, raqam, _)';
    titleIn.addEventListener('input', auto);
    linkIn.addEventListener('input', function(){ manual = true; });
    var row = linkIn.closest('.packrow');
    var dice = document.createElement('button');
    dice.type = 'button'; dice.className = 'packbtn'; dice.textContent = '🎲'; dice.title = 'Yangi tasodifiy link';
    dice.addEventListener('click', function(){ if (locked) return; manual = false; suffix = rnd(); linkIn.value = build(); });
    if (row) {
      row.style.gridTemplateColumns = '1fr 48px 72px';
      row.insertBefore(dice, emojiIn);
      if (row.closest('.packbox')) {   // yig‘iladigan guruhdan tashqarida qolib ketmasligi uchun faqat quti ichida
      var hint = document.createElement('div');
      hint.className = 'hint'; hint.style.margin = '6px 0 0';
      hint.textContent = 'Link nomga moslab avtomatik beriladi (🎲 — yangisi). Birinchi yaratishdan keyin o‘zgarmaydi.';
      row.insertAdjacentElement('afterend', hint);
      }
    }
    auto();
    registry.push({ link: linkIn, lock: function(){ locked = true; dice.disabled = true; } });
  }
  [['grid-packTitle','grid-packName','grid-packEmoji'],
   ['title-packTitle','title-packName','title-packEmoji'],
   ['logospin-packTitle','logospin-packName','logospin-packEmoji'],
   ['fontPackTitle','fontPackName','fontPackEmoji']].forEach(function(t){ setup(t[0], t[1], t[2]); });

  // Muvaffaqiyatli yaratishdan keyin tegishli bo‘limning linkini qulflash.
  ['mlCreateEmojiPack','mlAddToPack','mlAddEmojiToPack'].forEach(function(fn){
    var orig = window[fn];
    if (typeof orig !== 'function' || orig.__plWrapped) return;
    var w = async function(opts){
      var res = await orig.apply(this, arguments);
      try {
        var nm = opts && opts.name;
        registry.forEach(function(r){ if (nm && r.link.value === nm) r.lock(); });
      } catch (e) {}
      return res;
    };
    w.__plWrapped = true;
    window[fn] = w;
  });
})();
