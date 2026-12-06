/* ORMITA motion layer — safe to include on any page. */
(function(){
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine=matchMedia('(pointer:fine)').matches;
  var b=document.body;
  // background layers + progress bar + cursor spotlight
  var bg=document.createElement('div');bg.className='bg-fx';bg.innerHTML='<div class="blob b1"></div><div class="blob b2"></div><div class="blob b3"></div>';
  b.prepend(bg);
  var pr=document.createElement('div');pr.className='progress';b.prepend(pr);
  var spot=null;if(fine&&!reduce){spot=document.createElement('div');spot.className='spot';b.appendChild(spot)}
  var nav=document.querySelector('.nav');
  function onScroll(){var h=document.documentElement;var p=h.scrollTop/(h.scrollHeight-h.clientHeight||1);pr.style.transform='scaleX('+p+')';if(nav)nav.classList.toggle('scrolled',h.scrollTop>20)}
  addEventListener('scroll',onScroll,{passive:true});onScroll();
  if(spot){addEventListener('pointermove',function(e){spot.style.opacity=1;spot.style.transform='translate('+e.clientX+'px,'+e.clientY+'px) translate(-50%,-50%)'},{passive:true})}
  // card glow follows cursor
  document.addEventListener('pointermove',function(e){var c=e.target.closest&&e.target.closest('.service,.project-card,.contact-card,.stat,.detail-card,.annotation-card');if(!c)return;var r=c.getBoundingClientRect();c.style.setProperty('--mx',(e.clientX-r.left)+'px');c.style.setProperty('--my',(e.clientY-r.top)+'px')},{passive:true});
  // reveal on scroll
  var targets=document.querySelectorAll('.section-head,.about-grid>*,.service,.project-card,.stat,.cta,.contact-card,.detail-card,.annotation-card,.page-hero .container>*,.filters');
  targets.forEach(function(el,i){el.classList.add('reveal');var sib=Array.prototype.indexOf.call(el.parentNode.children,el)%4;if(sib)el.classList.add('d'+sib)});
  if('IntersectionObserver' in window&&!reduce){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.12,rootMargin:'0px 0px -40px 0px'});
    targets.forEach(function(t){io.observe(t)});
  }else targets.forEach(function(t){t.classList.add('in')});
  // count-up numbers
  function countUp(el){
    var raw=el.dataset.count;var m=raw.match(/^([^\d.]*)([\d,.]+)(.*)$/);if(!m)return;
    var pre=m[1],num=parseFloat(m[2].replace(/,/g,'')),suf=m[3],dec=(m[2].split('.')[1]||'').length,comma=m[2].indexOf(',')>-1;
    if(reduce){return}
    var t0=performance.now(),dur=1600;
    (function f(t){var k=Math.min((t-t0)/dur,1),e=1-Math.pow(1-k,4),v=num*e;
      var s=v.toFixed(dec);if(comma)s=Number(s).toLocaleString('en-US',{minimumFractionDigits:dec,maximumFractionDigits:dec});
      el.textContent=pre+s+suf;if(k<1)requestAnimationFrame(f)})(t0);
  }
  var cs=document.querySelectorAll('[data-count]');
  if('IntersectionObserver' in window){var io2=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){countUp(e.target);io2.unobserve(e.target)}})},{threshold:.5});cs.forEach(function(c){io2.observe(c)})}
  // 3D tilt on dashboard
  var d=document.querySelector('.dashboard');
  if(d&&fine&&!reduce){
    var host=d.parentNode;
    host.addEventListener('pointermove',function(e){var r=d.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;d.style.transform='perspective(1000px) rotateY('+(x*10)+'deg) rotateX('+(-y*10)+'deg)'});
    host.addEventListener('pointerleave',function(){d.style.transform=''});
  }
  // rotating headline word (home only)
  if(document.querySelector('.typed')&&!reduce){
    var words={en:['work smarter.','drive growth.','tell the story.','power decisions.'],ar:['تعمل بذكاء.','تقود النمو.','تروي القصة.','تدعم قراراتك.']};
    var wi=0,ci=0,del=false;
    (function tick(){var ty=document.querySelector('.typed');if(!ty){return void setTimeout(tick,500)}if(!ty.firstChild)ty.appendChild(document.createTextNode(''));var lang=document.documentElement.lang==='ar'?'ar':'en';var w=words[lang][wi%4];
      if(!del){ci++;ty.firstChild.nodeValue=w.slice(0,ci);if(ci===w.length){del=true;return void setTimeout(tick,1700)}}
      else{ci--;ty.firstChild.nodeValue=w.slice(0,ci);if(ci===0){del=false;wi++}}
      setTimeout(tick,del?35:70)})();
  }
  // wave the bars gently after intro
  var bars=document.querySelector('.bars');if(bars)setTimeout(function(){bars.classList.add('wave')},1800);
})();
