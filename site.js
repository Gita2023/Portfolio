/* ORMITA site helpers: floating contact button, contact form, language-aware placeholders */
(function(){
  var isAr=function(){return document.documentElement.lang==='ar'};
  var ready=function(f){document.readyState!=='loading'?f():document.addEventListener('DOMContentLoaded',f)};
  ready(function(){
    // --- floating contact button (all pages) ---
    var onIndex=!!document.getElementById('contact');
    var a=document.createElement('a');a.className='float-contact';
    a.href=onIndex?'#contact':'index.html#contact';
    a.innerHTML='<span aria-hidden="true">✉</span><span class="lbl"></span>';
    a.setAttribute('aria-label','Contact');
    document.body.appendChild(a);
    var lbl=a.querySelector('.lbl');
    function setLbl(){lbl.textContent=isAr()?'تواصل معي':'Contact me'}
    setLbl();
    var tick=false;addEventListener('scroll',function(){if(tick)return;tick=true;requestAnimationFrame(function(){a.classList.toggle('show',scrollY>500);tick=false})},{passive:true});


    // --- light / dark theme toggle ---
    var actions=document.querySelector('.nav-actions');
    if(actions){
      var tb=document.createElement('button');tb.type='button';tb.className='theme-btn';
      var cur=function(){return document.documentElement.dataset.theme==='light'?'light':'dark'};
      var paint=function(){var l=cur()==='light',ar=isAr();tb.textContent=l?'🌙':'☀️';tb.setAttribute('aria-label',ar?(l?'الوضع الداكن':'الوضع الفاتح'):(l?'Switch to dark mode':'Switch to light mode'));
        var m=document.querySelector('meta[name=theme-color]');if(m)m.setAttribute('content',l?'#f3f7fb':'#050d1c')};
      tb.addEventListener('click',function(){var n=cur()==='light'?'dark':'light';document.documentElement.dataset.theme=n;try{localStorage.setItem('ormita-theme',n)}catch(e){}paint()});
      actions.insertBefore(tb,actions.firstChild);paint();
      new MutationObserver(paint).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
    }
    // --- mobile menu: aria state + close after choosing a link ---
    var mt=document.getElementById('menuToggle'),mm=document.getElementById('mobileMenu');
    if(mt&&mm){
      mt.setAttribute('aria-controls','mobileMenu');mt.setAttribute('aria-expanded','false');mt.setAttribute('aria-label','Menu');
      mt.addEventListener('click',function(){setTimeout(function(){mt.setAttribute('aria-expanded',String(mm.classList.contains('open')))},0)});
      mm.addEventListener('click',function(e){if(e.target.closest('a')){mm.classList.remove('open');mt.setAttribute('aria-expanded','false')}});
    }
    // --- contact form ---
    var f=document.getElementById('contactForm');
    function setForm(){
      if(!f)return;var ar=isAr();
      f.querySelectorAll('[data-ph-en]').forEach(function(el){el.placeholder=ar?el.dataset.phAr:el.dataset.phEn});
    }
    if(f){
      f.addEventListener('submit',function(e){
        e.preventDefault();
        var st=f.querySelector('.cf-status'),btn=f.querySelector('button[type=submit]'),ar=isAr();
        if(f.elements['bot-field']&&f.elements['bot-field'].value)return;
        st.className='cf-status';st.textContent=ar?'جارٍ الإرسال…':'Sending…';btn.disabled=true;
        var fd=new FormData(f);
        fetch('/',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams(fd).toString()})
          .then(function(r){
            if(r.ok){st.className='cf-status ok';st.textContent=ar?'تم الإرسال ✓ سأرد عليك قريباً.':'Sent ✓ I will get back to you soon.';f.reset();(window.dataLayer=window.dataLayer||[]).push({event:'contact_form_submit',service:(fd.get('service')||'')})}
            else throw new Error('HTTP '+r.status);
          })
          .catch(function(){st.className='cf-status err';st.innerHTML=ar?'تعذّر الإرسال. راسلني على <a href="mailto:2861988ed@gmail.com">البريد</a> أو واتساب.':'Could not send. Please <a href="mailto:2861988ed@gmail.com">email me</a> or use WhatsApp.'})
          .finally(function(){btn.disabled=false});
      });
    }
    setForm();
    // react to language switches on every page
    new MutationObserver(function(){setLbl();setForm()}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  });
})();
