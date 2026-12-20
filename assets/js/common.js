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
  // advertising enquiry (Web3Forms AJAX; inbox alias lives only in the data attribute)
  var f=document.getElementById('ad-enquiry');
  if(f){
    var ok=document.getElementById('ad-ok'), er=document.getElementById('ad-err');
    var ar=/^ar\b/i.test(document.documentElement.lang||'');
    var TXT=ar?{sending:'جارٍ الإرسال…',thanks:'شكراً لك — تم إرسال رسالتك. سنردّ عليك عبر البريد الإلكتروني الذي أدخلته.',error:'حدث خطأ ما — يُرجى المحاولة مرة أخرى'}
             :{sending:'Sending\u2026',thanks:'Thank you \u2014 your message has been sent. We\u2019ll reply to the email you entered.',error:'Something went wrong \u2014 please try again'};
    var TIMEOUT=15000;
    if(ok){ok.setAttribute('role','status');ok.setAttribute('aria-live','polite');ok.setAttribute('aria-atomic','true');}
    if(er){er.setAttribute('aria-live','assertive');}
    function show(el,text){if(el){el.hidden=false;el.textContent=text;}}
    function hide(el){if(el){el.hidden=true;}}
    var busy=false;
    f.addEventListener('submit',function(ev){
      ev.preventDefault();
      if(busy) return;
      if(f.querySelector('[name=botcheck]').checked) return;
      if(!f.reportValidity()) return;
      var b=f.querySelector('button[type=submit]'), label=b?b.textContent:'';
      var d={}; [].forEach.call(f.elements,function(el){if(el.name&&el.name.charAt(0)!=='_') d[el.name]=el.value.trim();});
      d.site='Elites.ae'; d.subject='Advertising & sponsorship'; d._subject='Elites.ae: advertising enquiry'+(d.company?' — '+d.company:''); d._template='table'; d._captcha='false'; d._replyto=d.email;
      busy=true;
      if(b){b.disabled=true;b.textContent=TXT.sending;}
      f.setAttribute('aria-busy','true');
      hide(er); show(ok,TXT.sending);
      var ctrl=(typeof AbortController!=='undefined')?new AbortController():null;
      var settled=false;
      function finish(sent){
        if(settled) return;
        settled=true; clearTimeout(timer); busy=false;
        f.removeAttribute('aria-busy');
        if(b){b.disabled=false;b.textContent=label;}
        if(sent){f.reset();hide(er);show(ok,TXT.thanks);}
        else{hide(ok);if(er){er.hidden=false;er.textContent=TXT.error;}}
      }
      d.access_key=f.getAttribute('data-ep');d.subject='New advertising enquiry via elites.ae';d.from_name='Elites.ae Editorial Team';d.site='elites.ae';delete d._subject;delete d._template;delete d._captcha;delete d._replyto;
      var timer=setTimeout(function(){if(ctrl){try{ctrl.abort();}catch(e){}}finish(false);},TIMEOUT);
      var opts={method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(d)};
      if(ctrl) opts.signal=ctrl.signal;
      fetch('https://api.web3forms.com/submit',opts)
      .then(function(r){return r.json().then(function(res){finish(!!(r.ok&&res&&res.success));});})
      .catch(function(){finish(false);});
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
