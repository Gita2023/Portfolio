/* ORMITA cookie consent — Google Tag Manager loads ONLY after the visitor accepts. */
(function(){
  var KEY='ormita-consent',GTM='GTM-NGS4DM3T';
  var get=function(){try{return localStorage.getItem(KEY)}catch(e){return null}};
  var set=function(v){try{localStorage.setItem(KEY,v)}catch(e){}};
  var isAr=function(){return document.documentElement.lang==='ar'};
  var loaded=false;
  function loadGTM(){
    if(loaded)return;loaded=true;
    window.dataLayer=window.dataLayer||[];
    window.dataLayer.push({'gtm.start':new Date().getTime(),event:'gtm.js'});
    var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtm.js?id='+GTM;
    document.head.appendChild(s);
  }
  var T={
    en:{t:'Cookies & analytics',p:'We use Google Tag Manager to understand how the site is used. It only loads if you accept. Your language and theme choices are stored on your device either way.',a:'Accept',d:'Decline',m:'Privacy policy'},
    ar:{t:'الكوكيز والتحليلات',p:'نستخدم Google Tag Manager لفهم كيفية استخدام الموقع، ولا يعمل إلا إذا وافقت. تُحفظ اختياراتك للغة والمظهر على جهازك في كل الأحوال.',a:'موافق',d:'رفض',m:'سياسة الخصوصية'}
  };
  var css='.cc{position:fixed;inset-inline:16px;bottom:16px;z-index:300;max-width:560px;margin-inline:auto;padding:18px 20px;border-radius:18px;background:rgba(7,21,42,.96);color:#e8f0fa;border:1px solid rgba(255,255,255,.14);box-shadow:0 20px 60px rgba(0,0,0,.5);backdrop-filter:blur(14px);font-size:14px;line-height:1.7}'+
  '.cc b{display:block;font-size:15px;margin-bottom:4px}.cc p{margin:0 0 12px;color:#b9c9dc}'+
  '.cc-row{display:flex;flex-wrap:wrap;gap:10px;align-items:center}.cc button{font:inherit;font-weight:800;font-size:14px;border-radius:12px;padding:10px 18px;cursor:pointer;border:1px solid rgba(255,255,255,.2);background:transparent;color:#e8f0fa}'+
  '.cc button.ok{background:linear-gradient(110deg,#2de2cf,#6fe9ff 45%,#7c8cff);color:#03182b;border:0}.cc a{color:#2de2cf;margin-inline-start:auto;font-size:13px;text-decoration:underline}'+
  'html[data-theme=light] .cc{background:rgba(255,255,255,.97);color:#0e2238;border-color:rgba(12,36,66,.15)}html[data-theme=light] .cc p{color:#44586e}html[data-theme=light] .cc button{color:#0e2238;border-color:rgba(12,36,66,.25)}html[data-theme=light] .cc a{color:#0a8f84}'+
  '@media(max-width:600px){.float-contact{bottom:150px!important}}';
  var box=null;
  function paint(){if(!box)return;var t=T[isAr()?'ar':'en'];box.querySelector('b').textContent=t.t;box.querySelector('p').textContent=t.p;box.querySelector('.ok').textContent=t.a;box.querySelector('.no').textContent=t.d;box.querySelector('a').textContent=t.m}
  function close(){if(box){box.remove();box=null}}
  function show(){
    if(box)return;
    if(!document.getElementById('cc-style')){var st=document.createElement('style');st.id='cc-style';st.textContent=css;document.head.appendChild(st)}
    box=document.createElement('div');box.className='cc';box.setAttribute('role','dialog');box.setAttribute('aria-live','polite');box.setAttribute('aria-label','Cookie consent');
    box.innerHTML='<b></b><p></p><div class="cc-row"><button type="button" class="ok"></button><button type="button" class="no"></button><a href="privacy.html#cookies"></a></div>';
    document.body.appendChild(box);paint();
    box.querySelector('.ok').addEventListener('click',function(){set('granted');close();loadGTM()});
    box.querySelector('.no').addEventListener('click',function(){set('denied');close()});
  }
  window.ormitaConsent={open:function(){show()},status:get};
  function init(){
    var c=get();
    if(c==='granted')loadGTM();else if(c!=='denied')show();
    new MutationObserver(paint).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
    document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-consent-open]');if(b){e.preventDefault();show()}});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
