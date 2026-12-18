// Yagona backend manzili config.js ichida — barcha tab/fetch shu yerdan foydalanadi.
// Hech qachon '/api/...' kabi nisbiy yo'l bilan to'g'ridan-to'g'ri fetch chaqirmang.
window.ML_BACKEND_URL = (window.ML_BACKEND_URL || "https://motionlab-production-5dbacf67.up.railway.app").replace(/\/+$/, "");
window.mlBackendReady = /^https:\/\/[^\s]+$/.test(window.ML_BACKEND_URL) && window.ML_BACKEND_URL.indexOf("PUT-") === -1;

window.mlTelegramUserId = function(){
  try {
    return (window.Telegram && Telegram.WebApp && Telegram.WebApp.initDataUnsafe &&
      Telegram.WebApp.initDataUnsafe.user && Telegram.WebApp.initDataUnsafe.user.id) || null;
  } catch (e) { return null; }
};
window.mlTelegramInitData = function(){
  try {
    return (window.Telegram && Telegram.WebApp && Telegram.WebApp.initData) || "";
  } catch (e) { return ""; }
};
window.mlFetch = function(url, opts){
  opts = opts || {};
  opts.headers = opts.headers || {};
  // Nisbiy /api/... yo'llarni doim ML_BACKEND_URL orqali yuboramiz —
  // aks holda HTML boshqa domenda joylashtirilsa so'rovlar noto'g'ri manzilga ketadi.
  if (typeof url === 'string' && url.charAt(0) === '/') {
    if (!window.mlBackendReady) { return Promise.reject(new Error('Backend manzili sozlanmagan: config.js ichiga Railway manzilini yozing.')); }
    url = window.ML_BACKEND_URL + url;
  }
  var initData = window.mlTelegramInitData();
  if (initData) {
    // Serverda HMAC-SHA256 orqali tekshiriladigan yagona ishonchli auth manbasi.
    opts.headers['X-Telegram-Init-Data'] = initData;
  }
  var uid = window.mlTelegramUserId();
  if (uid) {
    // Faqat qulaylik/logging uchun — bu qiymat mijoz tomonidan soxtalashtirilishi mumkin,
    // shuning uchun serverda AUTH sifatida ishlatilmasligi kerak.
    opts.headers['X-Telegram-User-Id'] = uid;
  }
  return fetch(url, opts);
};

// Custom emoji to'plamini bitta so'rovda yaratadi (Grid va Emoji Title ishlatadi).
// opts: { title, name, emoji, tiles:[{blob, ext, kind:'png'|'webm'}], onStatus(msg) }
window.mlCreateEmojiPack = async function(opts){
  var say = opts.onStatus || function(){};
  var tiles = opts.tiles || [];
  if (!tiles.length) throw new Error("Avval bo'laklarni tayyorlang");
  if (!(opts.title || '').trim()) throw new Error("To'plam nomini kiriting");
  if (!(opts.name || '').trim()) throw new Error('Short name kiriting');
  if (!window.mlTelegramInitData()) throw new Error("Avval MotionLab'ni Telegram ichida oching");
  var fd = new FormData();
  fd.append('title', opts.title.trim());
  fd.append('pack_name', opts.name.trim());
  fd.append('emoji', (opts.emoji || '').trim().slice(0, 2) || '\u2728');
  fd.append('sticker_type', 'custom_emoji');
  fd.append('sticker_format', tiles[0].kind === 'png' ? 'static' : 'video');
  tiles.forEach(function(t, i){
    fd.append('stickers', t.blob, 'emoji_' + (i < 9 ? '0' : '') + (i + 1) + '.' + t.ext);
  });
  say("Telegram'ga yuborilmoqda\u2026 (" + tiles.length + ' ta)');
  var res = await window.mlFetch('/api/create-sticker-pack', { method: 'POST', body: fd });
  var data = await res.json().catch(function(){ return {}; });
  if (!res.ok) throw new Error(data.detail || data.message || ('Server xatosi: ' + res.status));
  var tg = window.Telegram && window.Telegram.WebApp;
  if (data.pack_url) {
    if (tg && tg.openTelegramLink) tg.openTelegramLink(data.pack_url); else window.open(data.pack_url, '_blank');
  }
  return data;
};


// Bitta stikerni foydalanuvchi to'plamiga qo'shadi (to'plam yo'q bo'lsa yaratadi).
// opts: { blob, kind:'png'|'webm', title, name, emoji }
// png  -> /api/stickers/upload       (512 px PNG)
// webm -> /api/stickers/upload-video (server FFmpeg bilan Telegram talabiga moslaydi)
window.mlAddToPack = async function(opts){
  if (!(opts.name || '').trim()) throw new Error('Short name kiriting');
  if (!window.mlTelegramInitData()) throw new Error("Avval MotionLab'ni Telegram ichida oching");
  var isPng = opts.kind === 'png';
  var fd = new FormData();
  fd.append('pack_name', opts.name.trim());
  fd.append('title', (opts.title || opts.name).trim());
  fd.append('emoji', (opts.emoji || '').trim().slice(0, 2) || '\u2728');
  fd.append('sticker', opts.blob, isPng ? 'sticker.png' : 'sticker.webm');
  var res = await window.mlFetch(isPng ? '/api/stickers/upload' : '/api/stickers/upload-video', { method: 'POST', body: fd });
  var data = await res.json().catch(function(){ return {}; });
  if (!res.ok) throw new Error(data.detail || data.message || ('Server xatosi: ' + res.status));
  var tg = window.Telegram && window.Telegram.WebApp;
  if (data.pack_url) {
    if (tg && tg.openTelegramLink) tg.openTelegramLink(data.pack_url); else window.open(data.pack_url, '_blank');
  }
  return data;
};

// Bitta custom emoji (100x100) ni to'plamga qo'shadi; to'plam yo'q bo'lsa yaratadi.
// opts: { blob, kind:'png'|'webm', title, name, emoji }
window.mlAddEmojiToPack = async function(opts){
  if (!(opts.name || '').trim()) throw new Error('Short name kiriting');
  if (!window.mlTelegramInitData()) throw new Error("Avval MotionLab'ni Telegram ichida oching");
  var isPng = opts.kind === 'png';
  var fd = new FormData();
  fd.append('title', (opts.title || opts.name).trim());
  fd.append('pack_name', opts.name.trim());
  fd.append('emoji', (opts.emoji || '').trim().slice(0, 2) || '\u2728');
  fd.append('sticker_type', 'custom_emoji');
  fd.append('sticker_format', isPng ? 'static' : 'video');
  fd.append('stickers', opts.blob, isPng ? 'emoji.png' : 'emoji.webm');
  var res = await window.mlFetch('/api/create-sticker-pack', { method: 'POST', body: fd });
  var data = await res.json().catch(function(){ return {}; });
  if (!res.ok) throw new Error(data.detail || data.message || ('Server xatosi: ' + res.status));
  var tg = window.Telegram && window.Telegram.WebApp;
  if (data.pack_url) {
    if (tg && tg.openTelegramLink) tg.openTelegramLink(data.pack_url); else window.open(data.pack_url, '_blank');
  }
  return data;
};
