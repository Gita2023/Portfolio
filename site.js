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
        if(f._gotcha&&f._gotcha.value)return;
        st.className='cf-status';st.textContent=ar?'جارٍ الإرسال…':'Sending…';btn.disabled=true;
        var fd=new FormData(f);
        fetch('https://formsubmit.co/ajax/2861988ed@gmail.com',{method:'POST',headers:{'Accept':'application/json'},body:fd})
          .then(function(r){return r.json()})
          .then(function(j){
            if(j.success==='true'||j.success===true){st.className='cf-status ok';st.textContent=ar?'تم الإرسال ✓ سأرد عليك قريباً.':'Sent ✓ I will get back to you soon.';f.reset()}
            else throw new Error(j.message||'fail');
          })
          .catch(function(){st.className='cf-status err';st.textContent=ar?'تعذّر الإرسال. راسلني مباشرة على البريد أو واتساب.':'Could not send. Please email or WhatsApp me directly.'})
          .finally(function(){btn.disabled=false});
      });
    }
    setForm();
    // react to language switches on every page
    new MutationObserver(function(){setLbl();setForm()}).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  });
})();
