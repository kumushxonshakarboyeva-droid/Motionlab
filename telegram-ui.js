// Telegram bilan bog'liq umumiy qatlam: "Orqaga" tugmasi, Telegramdan tashqari ogohlantirish,
// holat xabarlari rangi va Motion'da eksportga tezkor tugma. Mavjud funksiyalarga tegmaydi.
(function(){
  var tg = window.Telegram && Telegram.WebApp;
  function vis(el){ return !!el && el.style.display !== 'none' && getComputedStyle(el).display !== 'none'; }
  function $(id){ return document.getElementById(id); }

  // --- 1) Telegram "Orqaga" tugmasi: mavjud orqaga tugmalarini bosadi
  function goBack(){
    if (window.mlSets && window.mlSets.isOpen()) { window.mlSets.close(); setTimeout(syncBack, 0); return; }
    var font = $('fontMiniApp');
    if (vis(font)) {
      if (vis($('fontPanel'))) $('fontPanelBack').click(); else $('fontBackBtn').click();
      return;
    }
    var views = ['motion-view','emoji-view','logospin-view'];
    for (var i=0;i<views.length;i++){
      var v = $(views[i]);
      if (vis(v)) { var b = v.querySelector('.ml-home-back'); if (b) b.click(); return; }
    }
  }
  function atHome(){ return !(window.mlSets && window.mlSets.isOpen()) && !vis($('fontMiniApp')) && vis($('ml-home')); }
  function syncBack(){
    try{
      if (!tg || !tg.BackButton) return;
      if (atHome()) tg.BackButton.hide(); else tg.BackButton.show();
    }catch(e){}
    syncJump();
  }
  try{ if (tg && tg.BackButton) tg.BackButton.onClick(goBack); }catch(e){}
  document.addEventListener('click', function(){ setTimeout(syncBack, 0); }, true);
  ['motion-view','emoji-view','logospin-view'].forEach(function(id){
    var v=$(id); if(v){ v.addEventListener('ml:shown', syncBack); v.addEventListener('ml:hidden', syncBack); }
  });

  // --- 2) Telegramdan tashqarida ochilganda oldindan ogohlantirish
  function banner(){
    var home = $('ml-home'); if (!home || home.querySelector('.ml-tg-banner')) return;
    var inTg = !!(window.mlTelegramInitData && window.mlTelegramInitData());
    if (inTg) return;
    var d = document.createElement('div'); d.className = 'ml-tg-banner';
    d.innerHTML = '<span>⚠️ Telegramdan tashqarida ochilgan. To‘plamga qo‘shish va shaffof WEBM faqat MotionLab’ni Telegram ichida ochganda ishlaydi.</span><button type="button" aria-label="Yopish">×</button>';
    d.querySelector('button').onclick = function(){ d.remove(); };
    home.insertBefore(d, home.firstChild);
  }
  banner();

  // --- 3) Holat xabarlari: muvaffaqiyat yashil, xato qizil
  function tone(el){
    var t = el.textContent || '';
    el.classList.toggle('ml-status-err', /Xatolik|❌|xato/i.test(t));
    el.classList.toggle('ml-status-ok', !/Xatolik|❌|xato/i.test(t) && /✓|✅|Tayyor|yuklandi|qo\u2018shildi|yaratildi/i.test(t));
  }
  ['fontBulkStatus','fontAiStatus','fontPackStatus','fontAnimStatus'].forEach(function(id){
    var el = $(id); if (!el) return;
    new MutationObserver(function(){ tone(el); }).observe(el, {childList:true, characterData:true, subtree:true});
  });

  // --- 4) Motion: telefonda "Eksport" tugmasi panelni ochib, eksport bo'limiga olib boradi
  function syncJump(){
    var b = $('mlExportJump'); if (!b) return;
    b.style.display = vis($('motion-view')) ? '' : 'none';
  }
  var jump = $('mlExportJump');
  if (jump) jump.addEventListener('click', function(){
    var p = $('panel'); if (p) p.classList.add('open');
    var t = document.querySelector('#motion-view .tg');
    if (t) setTimeout(function(){ t.scrollIntoView({behavior:'smooth', block:'start'}); }, 60);
  });

  try{ if (tg) { tg.ready(); tg.expand(); } }catch(e){}
  syncBack();
})();
