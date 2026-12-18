// Emoji menyusi: Grid va Emoji Title bitta menyuda, alohida ustunlarda.
// Keng ekranda (>=900px) ikkala ustun yonma-yon; telefonda tepadagi tugma bilan almashtiriladi.
(function(){
  var view = document.getElementById('emoji-view');
  var app = document.querySelector('.app');
  var btns = view.querySelectorAll('.emoji-switch button');
  var cols = view.querySelectorAll('.emoji-col');
  function pick(name){
    btns.forEach(function(b){ b.classList.toggle('active', b.getAttribute('data-col') === name); });
    cols.forEach(function(c){ c.classList.toggle('active', c.getAttribute('data-col') === name); });
  }
  btns.forEach(function(b){ b.addEventListener('click', function(){ pick(b.getAttribute('data-col')); }); });
  view.addEventListener('ml:shown', function(){ if (!view.dataset.only) app.classList.add('is-wide'); });
  view.addEventListener('ml:hidden', function(){ app.classList.remove('is-wide'); });
})();
