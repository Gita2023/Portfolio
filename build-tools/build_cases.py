#!/usr/bin/env python3
"""Generates one static case-study page per project (case-<slug>.html) from projects.json.
Usage:  python3 build_cases.py  <path-to-site-folder>
Edit projects.json (numbers/text), re-run, and upload the new case-*.html files."""
import json,re,sys,html,os
SITE=sys.argv[1] if len(sys.argv)>1 else '../Portfolio-main'
P=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'projects.json'),encoding='utf8'))
AR_TITLES=["تحليل شرائح العملاء واستجابة الحملات","تحليل لوحة Marketing Navigator","لوحة أداء المبيعات","متتبع إيرادات التجزئة","تحليل أداء التجارة الإلكترونية","لوحة قائمة الدخل","متتبع الرؤى المالية","لوحة التطوير العقاري","لوحة أسعار العقارات في السعودية","لوحة مزوّد خدمات الرافعات","تحليل AD Works"]
SLUGS=["customer-segmentation-campaign-response","marketing-navigator-analysis","sales-performance-dashboard","retail-revenue-tracker","ecommerce-performance-analysis","income-statement-dashboard","financial-insights-tracker","real-estate-development-dashboard","saudi-real-estate-prices-dashboard","crane-service-provider-dashboard","ad-works-analysis"]
CAT_AR={"Marketing":"التسويق","Retail":"التجزئة","Financial":"المالية","Real Estate":"العقارات","Operations":"العمليات","Business Analysis":"تحليل الأعمال"}
E_=lambda t:html.escape(t,quote=True)
def hl(t): return re.sub(r'(\$[\d.,]+[KMB]?|\d[\d,.]*%)',r'<mark>\1</mark>',E_(t))
def sents_en(t): return [x for x in re.split(r'(?<=[.!?])\s+(?=[A-Z“"(])',t.strip()) if x]
def sents_ar(t): return [x for x in re.split(r'(?<=[.!?])\s+',t.strip()) if x]
KEY=re.compile(r'(findings|found that|I found|revealed|showed|highlighted|indicated)',re.I)
def split_case(p):
    en,ar=sents_en(p['en']),sents_ar(p['ar'])
    if len(en)!=len(ar) or len(en)<3: return None
    k=next((i for i,s in enumerate(en) if i>0 and KEY.search(s)),None)
    if k is None or k<2: return None
    return {'ctx':(en[:1],ar[:1]),'app':(en[1:k],ar[1:k]),'fin':(en[k:],ar[k:])}
def recs(p):
    en,ar=sents_en(p['rec_en']),sents_ar(p['rec_ar'])
    return (en,ar) if len(en)==len(ar) else ([p['rec_en']],[p['rec_ar']])
lab=open(os.path.join(SITE,'data labeling.html'),encoding='utf8').read()
HEAD=lab[:lab.index('</head>')]
HDR=lab[lab.index('<body>'):lab.index('<section class="page-hero"')]
FOOT=lab[lab.index('<footer'):lab.index('</footer>')+9]
TAIL='''<script>
const translations={};
function setLang(lang){document.documentElement.lang=lang;document.documentElement.dir=lang==='ar'?'rtl':'ltr';document.querySelectorAll('[data-en][data-ar]').forEach(el=>{el.textContent=el.dataset[lang]});document.querySelectorAll('[data-en-html][data-ar-html]').forEach(el=>{el.innerHTML=el.dataset[lang+'Html']});const b=document.getElementById('langToggle');if(b)b.textContent=lang==='ar'?'English':'العربية';localStorage.setItem('ormita-lang',lang);document.dispatchEvent(new Event('langchange'))}
document.getElementById('langToggle')?.addEventListener('click',()=>setLang(document.documentElement.lang==='ar'?'en':'ar'));
document.getElementById('menuToggle')?.addEventListener('click',()=>document.getElementById('mobileMenu')?.classList.toggle('open'));
setLang(localStorage.getItem('ormita-lang')||'en');
</script><script src="motion.js"></script><script src="site.js"></script><script src="player.js"></script></body></html>'''
def make_head(title,desc,page,extra=''):
    h=re.sub(r'<title>.*?</title>','<title>'+E_(title)+' | ORMITA</title>',HEAD)
    for pat in [r'(<meta name="description" content=")[^"]*"',r'(<meta property="og:title" content=")[^"]*"',r'(<meta property="og:description" content=")[^"]*"',r'(<meta name="twitter:title" content=")[^"]*"',r'(<meta name="twitter:description" content=")[^"]*"']:
        val=(title+' | ORMITA') if 'title' in pat else desc
        h=re.sub(pat,lambda m:m.group(1)+E_(val)+'"',h)
    h=h.replace('https://ormita.netlify.app/data%20labeling.html','https://ormita.netlify.app/'+page)
    return h+extra+'</head>'
def bil(en,ar,tag='p',cls=''):
    c=f' class="{cls}"' if cls else ''
    return f'<{tag}{c} data-en-html="{E_(hl(en))}" data-ar-html="{E_(hl(ar))}">{hl(en)}</{tag}>'
def li(items_en,items_ar):
    return '<ul class="case-list">'+''.join(f'<li data-en-html="{E_(hl(a))}" data-ar-html="{E_(hl(b))}">{hl(a)}</li>' for a,b in zip(items_en,items_ar))+'</ul>'
def yt(u):
    m=re.search(r'embed/([\w-]{6,})',u or '');return m.group(1) if m else None
made=[]
for i,p in enumerate(P):
    slug,tar=SLUGS[i],AR_TITLES[i];page=f'case-{slug}.html';t=p['title']
    sp=split_case(p);r_en,r_ar=recs(p)
    first=sents_en(p['en'])[0];first_ar=sents_ar(p['ar'])[0]
    desc=(first if len(first)<=170 else first[:167].rsplit(' ',1)[0]+'…')
    if sp:
        body=(f'<h2 data-en="The challenge" data-ar="التحدي">The challenge</h2>'+bil(' '.join(sp['ctx'][0]),' '.join(sp['ctx'][1]))+
              f'<h2 data-en="Approach" data-ar="المنهجية">Approach</h2>'+bil(' '.join(sp['app'][0]),' '.join(sp['app'][1]))+
              f'<h2 data-en="Key findings" data-ar="أهم النتائج">Key findings</h2>'+li(sp['fin'][0],sp['fin'][1]))
    else:
        body=f'<h2 data-en="Overview" data-ar="نظرة عامة">Overview</h2>'+bil(p['en'],p['ar'])
    rec_html=f'<h2 data-en="Recommended actions" data-ar="الإجراءات الموصى بها">Recommended actions</h2>'+li(r_en,r_ar)
    vid=yt(p.get('video'))
    video=(f'<button class="vid" data-src="{E_(p["video"])}" data-title="{E_(t)}" aria-label="Play video: {E_(t)}"><span class="chrome"><i></i><i></i><i></i><em>{E_(t)}</em></span><img loading="lazy" alt="" src="https://i.ytimg.com/vi/{vid}/hqdefault.jpg"><span class="play"></span><span class="cap" data-en="Watch demo" data-ar="شاهد العرض">Watch demo</span></button>' if vid else '')
    same=([(j,q) for j,q in enumerate(P) if j!=i and q['category']==p['category']]+[(j,q) for j,q in enumerate(P) if j!=i and q['category']!=p['category']])[:2]
    rel=''.join(f'<a class="cv-card rel" href="case-{SLUGS[j]}.html"><span class="lbl" data-en="{E_(q["category"])}" data-ar="{E_(CAT_AR.get(q["category"],q["category"]))}">{E_(q["category"])}</span><h3 data-en="{E_(q["title"])}" data-ar="{E_(AR_TITLES[j])}">{E_(q["title"])}</h3></a>' for j,q in same)
    prv,nxt=P[i-1],P[(i+1)%len(P)];pi,ni=(i-1)%len(P),(i+1)%len(P)
    ld={"@context":"https://schema.org","@graph":[{"@type":"CreativeWork","name":t,"description":first,"author":{"@type":"Person","name":"Mohamed Sameer"},"publisher":{"@type":"Organization","name":"ORMITA Analytics Solutions"},"genre":p['category'],"about":"Power BI","url":"https://ormita.netlify.app/"+page},
        {"@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"Home","item":"https://ormita.netlify.app/"},{"@type":"ListItem","position":2,"name":"Data analysis projects","item":"https://ormita.netlify.app/data%20analysis.html"},{"@type":"ListItem","position":3,"name":t}]}]}
    extra='<script type="application/ld+json">'+json.dumps(ld,ensure_ascii=False)+'</script>'
    out=make_head(t,desc,page,extra)+HDR+f'''<section class="page-hero"><div class="container"><nav class="crumbs" aria-label="Breadcrumb"><a href="data analysis.html" data-en="← All analytics projects" data-ar="← كل مشاريع التحليل">← All analytics projects</a></nav><div class="eyebrow" data-en="{E_(p['category'])} · POWER BI" data-ar="{E_(CAT_AR.get(p['category'],p['category']))} · POWER BI">{E_(p['category'])} · POWER BI</div><h1 data-en="{E_(t)}" data-ar="{E_(tar)}">{E_(t)}</h1></div></section>
<main id="main"><section class="section" style="padding-top:10px"><div class="container case-grid"><article class="case-body">{body}<div class="recommend case-rec">{rec_html}</div></article><aside class="case-side">{video}<div class="cv-card case-cta"><h3 data-en="Want a dashboard like this?" data-ar="تريد لوحة مثل هذه؟">Want a dashboard like this?</h3><p data-en="Tell me about your data and your goal." data-ar="أخبرني عن بياناتك وهدفك.">Tell me about your data and your goal.</p><a class="btn" href="index.html#contact" data-en="Get in touch ↗" data-ar="تواصل معي ↗">Get in touch ↗</a></div></aside></div>
<div class="container"><h2 class="faq-h" style="margin-top:46px" data-en="More case studies" data-ar="مشاريع أخرى">More case studies</h2><div class="cv-3 rel-grid">{rel}</div><nav class="case-nav"><a href="case-{SLUGS[pi]}.html" data-en="← Previous project" data-ar="→ المشروع السابق">← Previous project</a><a href="case-{SLUGS[ni]}.html" data-en="Next project →" data-ar="← المشروع التالي">Next project →</a></nav></div></section></main>
{FOOT}
'''+TAIL
    open(os.path.join(SITE,page),'w',encoding='utf8').write(out);made.append((page,bool(sp),len(sents_en(p['en']))))
for m in made: print(m)
# sitemap
sm=open(os.path.join(SITE,'sitemap.xml')).read()
for page,_,_ in made+[('privacy.html',0,0)]:
    if page not in sm: sm=sm.replace('</urlset>',f'  <url><loc>https://ormita.netlify.app/{page}</loc></url>\n</urlset>')
open(os.path.join(SITE,'sitemap.xml'),'w').write(sm)
