// Bosh sahifa uchun pastki navigatsiya (Bosh sahifa / Asboblar / Ulashish) va "Asboblar" ro'yxati.
// Mavjud kartalar va navigatsiyaga tegmaydi: faqat ularni bosish orqali ochadi.
(function(){
  var home = document.getElementById('ml-home'); if (!home) return;
  var $ = function(id){ return document.getElementById(id); };

  var TOOLS = [
    { id:'packs',  icon:'\uD83D\uDCE6', name:'Mening to\u2018plamlarim', desc:'Yaratilgan barcha to\u2018plamlar bir joyda' },
    { id:'font',   icon:'\uD83D\uDD24', name:'Font Generator',  desc:'Harf, raqam va belgilar: PNG va animatsiyali emoji' },
    { id:'title',  icon:'\u2728',       name:'Emoji Title',     desc:'Matndan emoji to\u2018plami (harf yoki so\u2018z bo\u2018yicha)' },
    { id:'grid',   icon:'\uD83D\uDD33', name:'Grid Generator',  desc:'Rasm, GIF yoki videoni emoji to\u2018riga bo\u2018lish' },
    { id:'motion', icon:'\uD83C\uDFAC', name:'Motion',          desc:'Animatsiyali matn va effektlar' },
    { id:'logo',   icon:'\uD83D\uDD04', name:'Logo animatsiyasi', desc:'Logotipni 360\u00B0 aylantirib animatsiya qilish' },
    { id:'vector', icon:'\uD83C\uDD70\uFE0F', name:'Vector Font Generator', desc:'Vektor konturli harflar' },
    { id:'loop',   icon:'\u267E\uFE0F', name:'Loop Generator',  desc:'Takrorlanuvchi naqshli animatsiyalar' },
    { id:'create', icon:'\u2795',       name:'Create Emoji Set', desc:'Media, ZIP yoki emojilardan to\u2018plam yaratish' },
    { id:'copy',   icon:'\uD83D\uDCCB', name:'Copy Emoji Set',  desc:'Emoji to\u2018plamini o\u2018zingizniki qilib nusxalash' },
    { id:'combine',icon:'\uD83E\uDDE9', name:'Combine Emoji Set', desc:'Bir nechta to\u2018plamni bittaga qo\u2018shish' }
  ];

  var tools = document.createElement('div'); tools.id = 'ml-tools';
  tools.innerHTML = '<div class="ml-home-head"><div class="ml-home-logo">\uD83D\uDEE0</div><div><div class="ml-home-title">Asboblar</div><div class="ml-home-sub">Barcha generatorlar bir joyda</div></div></div>' +
    TOOLS.map(function(t){
      return '<button type="button" class="ml-tool-card" data-open="' + t.id + '"' + (t.soon ? ' disabled' : '') + '>' +
        '<div class="ml-tool-icon">' + t.icon + '</div><div class="ml-tool-copy"><div class="ml-tool-name">' + t.name + '</div><div class="ml-tool-desc">' + t.desc + '</div></div>' +
        (t.soon ? '<span class="ml-soon">Tez orada</span>' : '<div class="ml-tool-arrow">\u203A</div>') + '</button>';
    }).join('');
  home.appendChild(tools);

  function openView(key, col){
    var card = home.querySelector('[data-view="' + key + '"]'); if (card) card.click();
    
  }
  var OPEN = {
    font: function(){ var b = $('openFontMiniApp'); if (b) b.click(); },
    title: function(){ openView('emoji'); },
    grid: function(){ openView('grid'); },
    packs: function(){ openView('packs'); },
    motion: function(){ openView('motion'); },
    logo: function(){ openView('logospin'); },
    vector: function(){ if (window.mlVec) window.mlVec.open(); },
    loop: function(){ if (window.mlLoop) window.mlLoop.open(); },
    create: function(){ if (window.mlCreateSet) window.mlCreateSet.open(); },
    copy: function(){ if (window.mlSets) window.mlSets.open('copy'); },
    combine: function(){ if (window.mlSets) window.mlSets.open('combine'); }
  };
  tools.addEventListener('click', function(e){
    var c = e.target.closest('[data-open]'); if (!c || c.disabled) return;
    if (OPEN[c.dataset.open]) OPEN[c.dataset.open]();
  });

  // ---- Pastki navigatsiya
  var nav = document.createElement('nav'); nav.id = 'ml-nav';
  nav.innerHTML = '<button type="button" data-nav="home"><span>\uD83C\uDFE0</span><b>Bosh sahifa</b></button>' +
    '<button type="button" data-nav="tools"><span>\uD83D\uDD27</span><b>Asboblar</b></button>' +
    '<button type="button" data-nav="share"><span>\uD83D\uDCE4</span><b>Ulashish</b></button>';
  document.body.appendChild(nav);

  var toast = document.createElement('div'); toast.id = 'ml-toast'; document.body.appendChild(toast);
  function say(msg){ toast.textContent = msg; toast.classList.add('show'); clearTimeout(say.t); say.t = setTimeout(function(){ toast.classList.remove('show'); }, 2400); }

  function share(){
    var url = window.ML_SHARE_URL || ((location.protocol.indexOf('http') === 0) ? (location.origin + location.pathname) : '');
    var text = 'MotionLab \u2014 emoji va stiker yaratish';
    var tg = window.Telegram && window.Telegram.WebApp;
    if (url && tg && tg.openTelegramLink) { tg.openTelegramLink('https://t.me/share/url?url=' + encodeURIComponent(url) + '&text=' + encodeURIComponent(text)); return; }
    if (url && navigator.share) { navigator.share({ title: 'MotionLab', text: text, url: url }).catch(function(){}); return; }
    if (url && navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(url).then(function(){ say('Havola nusxalandi'); }, function(){ say(url); }); return; }
    say(url || 'Ulashish uchun havola topilmadi');
  }

  nav.addEventListener('click', function(e){
    var b = e.target.closest('button[data-nav]'); if (!b) return;
    if (b.dataset.nav === 'share') { share(); return; }
    home.classList.toggle('ml-show-tools', b.dataset.nav === 'tools');
    window.scrollTo && window.scrollTo(0, 0);
    sync();
  });

  function sync(){
    var font = $('fontMiniApp');
    var fontOpen = !!font && font.style.display !== 'none' && getComputedStyle(font).display !== 'none';
    var homeVisible = getComputedStyle(home).display !== 'none';
    nav.classList.toggle('show', homeVisible && !fontOpen);
    var inTools = home.classList.contains('ml-show-tools');
    nav.querySelectorAll('button[data-nav]').forEach(function(b){
      b.classList.toggle('active', (b.dataset.nav === 'tools') === inTools && b.dataset.nav !== 'share');
    });
  }
  document.addEventListener('click', function(){ setTimeout(sync, 0); }, true);
  ['motion-view','emoji-view','logospin-view'].forEach(function(id){
    var v = $(id); if (v) { v.addEventListener('ml:shown', sync); v.addEventListener('ml:hidden', sync); }
  });
  sync();
})();
