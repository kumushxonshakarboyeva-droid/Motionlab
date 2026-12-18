// Qulaylik qatlami: nomsiz maydonlarga aria-label, tab rollari, jonli xabarlar. Mavjud elementlarga faqat atribut qo'shadi.
(function(){
  function nameOf(el){
    if (el.getAttribute('aria-label') || el.getAttribute('aria-labelledby')) return '';
    if (el.id && document.querySelector('label[for="' + el.id + '"]')) return '';
    if (el.closest('label')) return '';
    var t = '', p = el.previousElementSibling;
    if (p && p.tagName === 'LABEL') t = p.textContent;
    if (!t) { var f = el.closest('.field,.row > div,.form-group'); var l = f && f.querySelector('label'); if (l) t = l.textContent; }
    if (!t) t = el.getAttribute('placeholder') || el.getAttribute('title') || '';
    if (!t) { var pr = el.parentElement && el.parentElement.previousElementSibling; if (pr && /LABEL|DIV|SPAN/.test(pr.tagName) && pr.textContent.length < 40) t = pr.textContent; }
    return (t || '').replace(/\s+/g, ' ').trim();
  }
  function label(){
    document.querySelectorAll('input:not([type=hidden]),select,textarea').forEach(function(el){
      var n = nameOf(el); if (n) el.setAttribute('aria-label', n);
      else if (!el.getAttribute('aria-label') && !(el.id && document.querySelector('label[for="' + el.id + '"]')) && !el.closest('label')) el.setAttribute('aria-label', el.id || el.name || el.type || 'maydon');
    });
    document.querySelectorAll('button').forEach(function(b){
      if (!b.textContent.trim() && !b.getAttribute('aria-label')) b.setAttribute('aria-label', b.title || b.id || 'tugma');
    });
    document.querySelectorAll('.ml-toolbar-pill').forEach(function(pill){
      pill.setAttribute('role', 'tablist');
      pill.querySelectorAll('button').forEach(function(b){ b.setAttribute('role', 'tab'); b.setAttribute('aria-selected', b.classList.contains('active') ? 'true' : 'false'); });
    });
    ['ml-toast', 'srvState'].forEach(function(id){ var e = document.getElementById(id); if (e && !e.getAttribute('aria-live')) e.setAttribute('aria-live', 'polite'); });
    document.querySelectorAll('[id$="-status"],[id$="Status"]').forEach(function(e){ if (!e.getAttribute('aria-live')) e.setAttribute('aria-live', 'polite'); });
  }
  var t = null;
  function later(){ clearTimeout(t); t = setTimeout(label, 120); }
  label();
  // faqat yangi tugunlar qo'shilganda va tab sinfi o'zgarganda (atributlarni biz o'zgartiramiz, shuning uchun 'aria-*' kuzatilmaydi)
  new MutationObserver(later).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
})();
