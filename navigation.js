// Bosh sahifa (kartalar) va bo'limlar o'rtasida o'tish.
// Bo'lim ochilganda/yopilganda view'ga 'ml:shown' / 'ml:hidden' hodisalari yuboriladi.
(function(){
  var home = document.getElementById('ml-home');
  var VIEWS = { motion: 'motion-view', emoji: 'emoji-view', logospin: 'logospin-view' };
  var current = null;

  function viewEl(key){ return document.getElementById(VIEWS[key]); }

  function addBack(view){
    if (view.querySelector('.ml-home-back')) return;
    var b = document.createElement('button');
    b.className = 'ml-home-back'; b.type = 'button'; b.textContent = '\u2190 MotionLab';
    b.style.display = 'block';
    b.addEventListener('click', goHome);
    view.insertBefore(b, view.firstChild);
  }

  function show(key){
    if (current && current !== key) viewEl(current).dispatchEvent(new CustomEvent('ml:hidden'));
    Object.keys(VIEWS).forEach(function(k){ viewEl(k).style.display = (k === key) ? '' : 'none'; });
    home.style.display = 'none';
    addBack(viewEl(key));
    current = key;
    window.scrollTo(0, 0);
    viewEl(key).dispatchEvent(new CustomEvent('ml:shown'));
  }

  function goHome(){
    if (current) viewEl(current).dispatchEvent(new CustomEvent('ml:hidden'));
    Object.keys(VIEWS).forEach(function(k){ viewEl(k).style.display = 'none'; });
    home.style.display = 'block';
    current = null;
    window.scrollTo(0, 0);
  }

  home.querySelectorAll('[data-view]').forEach(function(card){
    card.addEventListener('click', function(){ show(card.getAttribute('data-view')); });
  });
})();
