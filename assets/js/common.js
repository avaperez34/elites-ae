/* Elites.ae — menu, reveal, directory filter, enquiry form */
(function(){
  var btn=document.querySelector('.menu-btn'), nav=document.querySelector('.nav');
  if(btn&&nav){btn.addEventListener('click',function(){var o=nav.classList.toggle('open');btn.setAttribute('aria-expanded',o?'true':'false');});}
  var rv=document.querySelectorAll('.rv');
  if('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});},{rootMargin:'0px 0px -8% 0px'});
    rv.forEach(function(el){io.observe(el);});
  } else rv.forEach(function(el){el.classList.add('in');});
  // directory filter
  var q=document.getElementById('dir-q'), em=document.getElementById('dir-em');
  if(q){
    var items=[].slice.call(document.querySelectorAll('.prov[data-s]')), groups=[].slice.call(document.querySelectorAll('.dir-group')), chips=[].slice.call(document.querySelectorAll('.chip[data-cat]')), cat='';
    var usp=new URLSearchParams(location.search); if(usp.get('q')) q.value=usp.get('q'); if(usp.get('cat')) cat=usp.get('cat');
    function norm(s){return (s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');}
    function run(){
      var t=norm(q.value.trim()), e=em?em.value:'', n=0;
      items.forEach(function(it){var ok=(!t||norm(it.getAttribute('data-s')).indexOf(t)>=0)&&(!e||it.getAttribute('data-em').indexOf(e)>=0)&&(!cat||it.getAttribute('data-cat')===cat);it.hidden=!ok;if(ok)n++;});
      groups.forEach(function(g){g.hidden=!g.querySelector('.prov:not([hidden])');});
      chips.forEach(function(c){c.setAttribute('aria-pressed',c.getAttribute('data-cat')===cat?'true':'false');});
      var none=document.getElementById('dir-none'); if(none) none.hidden=n>0;
    }
    q.addEventListener('input',run); if(em) em.addEventListener('change',run);
    chips.forEach(function(c){c.addEventListener('click',function(){cat=(cat===c.getAttribute('data-cat'))?'':c.getAttribute('data-cat');run();});});
    run();
  }
  // advertising enquiry (FormSubmit AJAX; inbox alias lives only in the data attribute)
  var f=document.getElementById('ad-enquiry');
  if(f){
    f.addEventListener('submit',function(ev){
      ev.preventDefault();
      if(f.querySelector('[name=_honey]').value) return;
      if(!f.reportValidity()) return;
      var b=f.querySelector('button[type=submit]'); b.disabled=true;
      var d={}; [].forEach.call(f.elements,function(el){if(el.name&&el.name.charAt(0)!=='_') d[el.name]=el.value.trim();});
      d.site='Elites.ae'; d.subject='Advertising & sponsorship'; d._subject='Elites.ae: advertising enquiry'+(d.company?' — '+d.company:''); d._template='table'; d._captcha='false'; d._replyto=d.email;
      var ok=document.getElementById('ad-ok'), er=document.getElementById('ad-err');
      fetch('https://formsubmit.co/ajax/'+f.getAttribute('data-ep'),{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(d)})
      .then(function(r){return r.json().then(function(j){return{ok:r.ok,j:j};},function(){return{ok:r.ok,j:{}};});})
      .then(function(res){var j=res.j||{},t=String(j.success||j.message||j.error||'').toLowerCase();var pend=/confirm|activat|first/.test(t);if((!res.ok||String(j.success)==='false'||j.error)&&!pend){b.disabled=false;er.hidden=false;return;}f.hidden=true;ok.hidden=false;})
      .catch(function(){b.disabled=false;er.hidden=false;});
    });
  }
})();
/* inf-legal-nav */
(function(){
  function mount(){
    if (document.querySelector('.inf-legal')) return;
    var net = document.querySelector('nav.inf-net');
    if (!net) return;
    var ar = /^ar\b/i.test(document.documentElement.lang || '');
    var nav = document.createElement('nav');
    nav.className = 'inf-legal';
    nav.setAttribute('aria-label', ar ? 'قانوني' : 'Legal');
    nav.innerHTML = ar
      ? '<a href="privacy.html">الخصوصية</a><span aria-hidden="true"> · </span><a href="contact.html">اتصل بنا</a>'
      : '<a href="privacy.html">Privacy</a><span aria-hidden="true"> · </span><a href="contact.html">Contact</a>';
    net.insertAdjacentElement('afterend', nav);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();
})();
