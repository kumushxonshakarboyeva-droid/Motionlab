// Font bo'limi: shrift tanlash kartalari (Emoji Title'dagidek) — PNG harf va Animatsiyali harf uchun.
// Eski <select> lar ID bilan joyida qoladi (yashirin), shuning uchun font.js o'zgarmaydi.
(function(){
  var EXTRA = ['Inter','Dancing Script','Caveat','Kalam','Marck Script','Space Grotesk','Press Start 2P','Shantell Sans','Nabla','Bitcount Prop Single','Mogra','Train One','Big Shoulders Display','Orbitron','Comic Sans MS','Monaco'];
  var NAMES = { 'Bitcount Prop Single':'Bitcount', 'Press Start 2P':'Arcade', 'Space Grotesk':'Grotesk', 'Shantell Sans':'Shantell', 'Train One':'Train', 'Comic Sans MS':'Comic' };
  var css = document.createElement('style');
  css.textContent = '.ml-fontpick{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:6px 0 10px;max-height:300px;overflow:auto;padding:2px}' +
    '.ml-fontpick button{display:flex;flex-direction:column;align-items:flex-start;gap:2px;padding:10px 12px;border-radius:12px;border:1px solid #2a2d3a;background:#12141c;color:#fff;text-align:left;min-height:62px;overflow:hidden}' +
    '.ml-fontpick .fs{font-size:24px;line-height:1.15;white-space:nowrap;max-width:100%;overflow:hidden;text-overflow:ellipsis}.ml-fontpick .fn{font-size:11px;opacity:.6}' +
    '.ml-fontpick button.on{background:rgba(125,92,255,.28);border-color:#8a6cff}';
  document.head.appendChild(css);
  function build(selId, textId){
    var sel = document.getElementById(selId); if (!sel) return;
    var have = {}; Array.prototype.forEach.call(sel.options, function(o){ have[o.value || o.textContent] = 1; });
    var grp = document.createElement('optgroup'); grp.label = 'Qo\u2018shimcha';
    EXTRA.forEach(function(f){ if (have[f]) return; var o = document.createElement('option'); o.value = f; o.textContent = NAMES[f] || f; grp.appendChild(o); });
    if (grp.children.length) sel.appendChild(grp);
    var box = document.createElement('div'); box.className = 'ml-fontpick'; box.dataset.for = selId;
    Array.prototype.forEach.call(sel.options, function(o){
      var v = o.value || o.textContent, b = document.createElement('button'); b.type = 'button'; b.dataset.v = v;
      b.innerHTML = '<span class="fs" style="font-family:\'' + v.replace(/'/g, '') + '\',sans-serif;font-weight:700"></span><span class="fn"></span>';
      b.querySelector('.fn').textContent = NAMES[v] || o.textContent;
      b.addEventListener('click', function(){ sel.value = v; sel.dispatchEvent(new Event('input', {bubbles:true})); sel.dispatchEvent(new Event('change', {bubbles:true})); });
      box.appendChild(b);
    });
    var tx = document.getElementById(textId);
    function sync(){
      var smp = ((tx && tx.value) || 'Aa').slice(0, 10) || 'Aa';
      Array.prototype.forEach.call(box.children, function(b){ b.classList.toggle('on', b.dataset.v === (sel.value || sel.selectedOptions[0].textContent)); b.querySelector('.fs').textContent = smp; });
    }
    sel.style.display = 'none'; sel.insertAdjacentElement('afterend', box);
    sel.addEventListener('change', sync); if (tx) tx.addEventListener('input', sync); sync();
    // font-tabs.js tab almashtirganda tanlovga 'ml-hide' qo'yadi; kartalar ham shuni takrorlasin
    var follow = function(){ box.classList.toggle('ml-hide', sel.classList.contains('ml-hide')); };
    new MutationObserver(follow).observe(sel, { attributes: true, attributeFilter: ['class'] }); follow();
  }
  build('fontFamily', 'fontLetter');
  build('animFontFamily', 'animLetter');
})();
