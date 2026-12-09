(function(){
  // Menu plein écran
  var btn=document.getElementById('menuBtn'),ov=document.getElementById('overlay'),close=document.getElementById('menuClose');
  function open(){ov.hidden=false;btn.setAttribute('aria-expanded','true');document.body.classList.add('lock');close.focus();}
  function shut(){ov.hidden=true;btn.setAttribute('aria-expanded','false');document.body.classList.remove('lock');btn.focus();}
  if(btn&&ov&&close){
    btn.addEventListener('click',open);
    close.addEventListener('click',shut);
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!ov.hidden)shut();});
    ov.addEventListener('click',function(e){var a=e.target.closest('a');if(a&&a.getAttribute('href').indexOf('#')>-1&&a.pathname===location.pathname){shut();}});
  }
  // Boîte de réservation directe : fermable, mémorisée pour la session
  var rate=document.getElementById('rate'),x=document.getElementById('rateX');
  if(rate&&x){
    try{if(sessionStorage.getItem('rateClosed')==='1')rate.hidden=true;}catch(e){}
    x.addEventListener('click',function(){rate.hidden=true;try{sessionStorage.setItem('rateClosed','1');}catch(e){}});
  }
  // Vidéo d'en-tête : démarre en sourdine, pause possible, respecte « réduire les animations »
  var v=document.querySelector('video.vid'),ctl=document.getElementById('vidCtl');
  if(v&&ctl){
    var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    v.addEventListener('canplay',function(){v.classList.add('on');ctl.hidden=false;if(reduce){v.pause();ctl.textContent='Lecture';}else{var p=v.play();if(p&&p.catch)p.catch(function(){ctl.textContent='Lecture';});}});
    ctl.addEventListener('click',function(){if(v.paused){v.play();ctl.textContent='Pause';}else{v.pause();ctl.textContent='Lecture';}});
    v.load();
  }
})();
// Accueil : barre transparente sur la vidéo, pleine au défilement
(function(){
  if(!document.body.classList.contains('home')&&!document.body.classList.contains('overhero'))return;
  var h=document.querySelector('header.site'),p=document.querySelector('.promo'),root=document.documentElement;
  function upd(){
    var ph=p?p.offsetHeight:0,y=window.pageYOffset||0;
    root.style.setProperty('--ph',ph+'px');
    root.style.setProperty('--ht',Math.max(0,ph-y)+'px');
    var sc=y>Math.max(40,ph);if(h)h.classList.toggle('solid',sc);document.body.classList.toggle('scrolled',y>window.innerHeight*0.6);
  }
  upd();window.addEventListener('scroll',upd,{passive:true});window.addEventListener('resize',upd);
})();
(function(){
  // Vidéos d'ambiance : lecture seulement quand visibles, jamais en économie de données
  var lv=[].slice.call(document.querySelectorAll('video[data-lazyvid]'));
  if(lv.length){
    var cn=navigator.connection||{},rm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches,
        slow=!!(cn.saveData||/(^|-)2g$/.test(cn.effectiveType||''));
    if(!rm&&!slow&&'IntersectionObserver' in window){
      var io=new IntersectionObserver(function(es){es.forEach(function(e){var v=e.target;
        if(e.isIntersecting){v.preload='auto';var p=v.play();if(p&&p.catch)p.catch(function(){});}else{v.pause();}});},{threshold:.35});
      lv.forEach(function(v){io.observe(v);});
    }
  }
})();

/* Rappel : réservation commencée */
(function(){
 try{
  if(/reservation\.html/.test(location.pathname))return;
  var d=JSON.parse(localStorage.getItem('leon_resa_draft')||'null');
  if(!d||!d.a||!d.d||Date.now()-d.t>7*864e5)return;
  var f=function(v){return new Date(v+'T00:00:00').toLocaleDateString('fr-FR',{day:'numeric',month:'short'})};
  var n=document.createElement('div');n.className='relance';n.setAttribute('role','status');
  n.innerHTML='<p><strong>Votre réservation vous attend</strong><span>'+f(d.a)+' → '+f(d.d)+'</span></p><a class="btn sm" href="reservation.html?reprendre=1">Reprendre</a><button type="button" aria-label="Fermer">✕</button>';
  n.querySelector('button').addEventListener('click',function(){n.remove()});
  document.body.appendChild(n);
 }catch(e){}
})();
