// Emoji Title uchun pastki tugmalar paneli (tab). Elementlar ko'chirilmaydi, faqat ko'rinishi almashadi.
(function(){
  var $ = function(id){ return document.getElementById(id); };
  var col = $('title-view'); if (!col || !$('title-text')) return;
  var host = $('titleFx');
  function sec(k){ return host ? host.querySelector('.fx-sec[data-sec="' + k + '"]') : null; }
  function closest(id, sel){ var el = $(id); return el ? el.closest(sel) : null; }

  // Natija (preview) doim tepada ko'rinib turadi
  var preview = $('title-preview'), first = col.children[0];
  if (preview && first) col.insertBefore(preview, first.nextSibling);
  col.classList.add('ml-has-toolbar');

  var tabs = [
    { key:'matn',    icon:'\uD83D\uDD24', label:'Matn',     nodes:[closest('title-text','.field'), $('title-emojiField'), closest('title-splitMode','.row')] },
    { key:'uslub',   icon:'\u26A1',       label:'Uslub',    nodes:[sec('styles')] },
    { key:'fon',     icon:'\uD83D\uDDBC\uFE0F', label:'Fon',      nodes:[sec('bgtheme')] },
    { key:'rang',    icon:'\uD83C\uDFA8', label:'Rang',     nodes:[closest('title-color','.row'), $('title-bgColorField'), sec('fill'), sec('bg')] },
    { key:'shakl',   icon:'\u2B1B',       label:'Shakl',    nodes:[sec('shape')] },
    { key:'soya',    icon:'\uD83C\uDF11', label:'Soya',     nodes:[sec('shadow')] },
    { key:'harakat', icon:'\uD83C\uDFAC', label:'Harakat',  nodes:[sec('motion')] },
    { key:'zarra',   icon:'\u2728',       label:'Particle', nodes:[sec('particles')] },
    { key:'preset',  icon:'\u2B50',       label:'Presetlar',nodes:[sec('presets')] },
    { key:'yaratish',icon:'\u2B07\uFE0F', label:'Yaratish', nodes:[$('title-generateBtn'), closest('title-packTitle','.packbox'), $('title-addAllBtn')] }
  ];

  var owner = new Map();
  tabs.forEach(function(t){ t.nodes.filter(Boolean).forEach(function(n){ owner.set(n, t.key); }); });

  var bar = document.createElement('div'); bar.className = 'ml-toolbar';
  var pill = document.createElement('div'); pill.className = 'ml-toolbar-pill';
  tabs.forEach(function(t){
    var b = document.createElement('button'); b.type = 'button'; b.dataset.tab = t.key;
    b.innerHTML = '<span class="ml-ti">' + t.icon + '</span><span>' + t.label + '</span>';
    b.addEventListener('click', function(){ activate(t.key); });
    pill.appendChild(b);
  });
  var main = document.createElement('button'); main.type = 'button'; main.className = 'ml-toolbar-main'; main.setAttribute('aria-label', 'Yaratish'); main.textContent = '\u2B07';
  main.addEventListener('click', function(){ activate('yaratish'); });
  bar.appendChild(pill); bar.appendChild(main); col.appendChild(bar);

  function activate(key){
    owner.forEach(function(k, n){ n.classList.toggle('ml-hide', k !== key); });
    pill.querySelectorAll('button').forEach(function(b){ b.classList.toggle('active', b.dataset.tab === key); });
    var act = pill.querySelector('button.active'); if (act && act.scrollIntoView) { try { act.scrollIntoView({block:'nearest', inline:'center'}); } catch (e) {} }
  }
  activate('matn');
})();
