import {createClient} from '@supabase/supabase-js';
import {config} from './config.js';
const $=id=>document.getElementById(id);
const translations={
ar:{portal:'بوابة العملاء',dev:'بيئة تطوير',logout:'تسجيل الخروج',hero:'كل مشاريعك.\nفي مكان واحد.',heroDesc:'مساحة عمل مركزية للتحليلات وذكاء الأعمال والهندسة، مع حفظ مشاريعك في السحابة.',feature1:'تحليلات البيانات و BI Studio',feature2:'Villa و Container Studio',feature3:'مشاريع خاصة مرتبطة بحسابك',access:'حساب ORMITA',signIn:'تسجيل الدخول',signDesc:'استخدم حسابًا مسجلًا في بيئة التطوير.',email:'البريد الإلكتروني',password:'كلمة المرور',limited:'التسجيل العام واستعادة كلمة المرور غير متاحين بعد. هذه النسخة للاختبار فقط.',workspace:'مساحة عملي',refresh:'تحديث',projectCount:'المشاريع المحفوظة',categories:'أقسام المنصة',paidAccess:'الصلاحيات المدفوعة',myProjects:'مشاريعي',cloud:'حفظ سحابي',metadata:'يمكنك حفظ بيانات المشروع الأساسية. ربط ملفات الأدوات والتقارير سيأتي لاحقًا.',product:'القسم',projectTitle:'اسم المشروع',create:'إنشاء مشروع',profile:'الملف الشخصي',name:'الاسم',language:'اللغة',save:'حفظ التفضيلات',accessTitle:'الوصول والاشتراكات',accessDesc:'المدفوعات غير مفعلة. لا يمنح إنشاء مشروع صلاحية استخدام الأدوات المدفوعة.',privacy:'الخصوصية',back:'الموقع الرئيسي',hello:'مرحبًا',empty:'لا توجد مشاريع محفوظة حتى الآن.',noAccess:'لا توجد صلاحيات مدفوعة مسجلة.',remove:'حذف',rename:'تعديل الاسم',confirm:'هل تريد حذف هذا المشروع؟',renamePrompt:'اسم المشروع الجديد',invalidTitle:'أدخل اسمًا من 1 إلى 160 حرفًا.',loginFail:'تعذر تسجيل الدخول. تحقق من بيانات الدخول وتأكيد البريد.',operationFail:'تعذر إكمال العملية. حاول مرة أخرى.',loadFail:'تعذر تحميل البيانات. حاول التحديث.',saved:'تم الحفظ.',deleted:'تم حذف المشروع.',expired:'انتهت الجلسة. سجل الدخول مرة أخرى.',loading:'جارٍ تحميل البيانات…',free:'مجاني',paid:'مدفوع',expiredAccess:'منتهي'},
en:{portal:'Customer portal',dev:'Development',logout:'Sign out',hero:'All your projects.\nOne workspace.',heroDesc:'A central workspace for analytics, business intelligence and engineering, with cloud project records.',feature1:'Data analytics and BI Studio',feature2:'Villa and Container Studio',feature3:'Private projects linked to your account',access:'ORMITA account',signIn:'Sign in',signDesc:'Use an account registered in the development environment.',email:'Email address',password:'Password',limited:'Public registration and password recovery are not enabled yet. This is a test environment.',workspace:'My workspace',refresh:'Refresh',projectCount:'Saved projects',categories:'Product areas',paidAccess:'Paid entitlements',myProjects:'My projects',cloud:'Cloud records',metadata:'Save basic project records here. Integration with tool files and reports is planned.',product:'Product',projectTitle:'Project name',create:'Create project',profile:'Profile',name:'Name',language:'Language',save:'Save preferences',accessTitle:'Access and subscriptions',accessDesc:'Payments are disabled. Creating a project does not grant access to paid tools.',privacy:'Privacy',back:'Main website',hello:'Welcome',empty:'No saved projects yet.',noAccess:'No paid entitlements recorded.',remove:'Delete',rename:'Rename',confirm:'Delete this project?',renamePrompt:'New project name',invalidTitle:'Enter a name of 1–160 characters.',loginFail:'Unable to sign in. Check your credentials and email confirmation.',operationFail:'Could not complete the operation. Try again.',loadFail:'Could not load data. Try refreshing.',saved:'Saved.',deleted:'Project deleted.',expired:'Session expired. Sign in again.',loading:'Loading your data…',free:'Free',paid:'Paid',expiredAccess:'Expired'}};
Object.assign(translations.ar,{signup:'إنشاء حساب',recover:'نسيت كلمة المرور',verifyDesc:'سيتم إرسال رابط تأكيد البريد قبل تسجيل الدخول.',passwordRule:'استخدم 12 حرفًا على الأقل.',recoverDesc:'أرسل رابط استعادة إلى بريدك الإلكتروني.',sendLink:'إرسال الرابط',newPassword:'كلمة مرور جديدة',emailSent:'إذا أمكن تنفيذ الطلب، سيصلك رابط على البريد. استخدم المتصفح نفسه.',emailFail:'تعذّر تنفيذ الطلب. حاول لاحقًا.',passwordSaved:'تم تغيير كلمة المرور. سجل الدخول مجددًا.',limited:'تفعيل البريد قيد الإعداد. هذه النسخة للاختبار فقط.',files:'ملفاتي الخاصة',privateFiles:'تخزين خاص',fileRules:'CSV و TXT و JSON و PDF حتى 5 MB. ارفع ملفات اختبار فقط؛ لا ترفع بيانات حساسة.',chooseFile:'اختر ملفًا',upload:'رفع الملف',download:'تنزيل',noFiles:'لا توجد ملفات محفوظة.',fileFail:'تعذّر الوصول إلى الملفات أو تنفيذ العملية.',badFile:'اختر ملف CSV أو TXT أو JSON أو PDF لا يتجاوز 5 MB.',fileSaved:'تم رفع الملف.',fileDeleted:'تم حذف الملف.',deleteFile:'هل تريد حذف هذا الملف؟',admin:'لوحة الإدارة',adminDesc:'ملخص للقراءة فقط؛ لا يعرض البيانات الشخصية للعملاء.',users:'المستخدمون',profiles:'الملفات الشخصية',projects:'المشاريع',active_paid_entitlements:'الصلاحيات المدفوعة النشطة'});
Object.assign(translations.en,{signup:'Create account',recover:'Forgot password',verifyDesc:'Confirm your email before signing in.',passwordRule:'Use at least 12 characters.',recoverDesc:'Request a password recovery link by email.',sendLink:'Send link',newPassword:'New password',emailSent:'If the request can be processed, a link will arrive by email. Use the same browser.',emailFail:'Could not process the request. Try again later.',passwordSaved:'Password changed. Please sign in again.',limited:'Email activation is pending. This is a test environment.',files:'My private files',privateFiles:'Private storage',fileRules:'CSV, TXT, JSON and PDF up to 5 MB. Test files only; do not upload sensitive data.',chooseFile:'Choose file',upload:'Upload file',download:'Download',noFiles:'No saved files.',fileFail:'Could not access files or complete the operation.',badFile:'Choose a CSV, TXT, JSON or PDF file up to 5 MB.',fileSaved:'File uploaded.',fileDeleted:'File deleted.',deleteFile:'Delete this file?',admin:'Administration',adminDesc:'Read-only overview; no customer personal data is shown.',users:'Users',profiles:'Profiles',projects:'Projects',active_paid_entitlements:'Active paid entitlements'});
Object.assign(translations.ar,{metadata:'احفظ وصف المشروع وحالته وملاحظاته في حسابك. تشغيل الأدوات وتسليم المخرجات المستقلة يأتي لاحقًا.',details:'تفاصيل المشروع',brief:'وصف المشروع',notes:'ملاحظات ومتطلبات',stage:'حالة العمل',draft:'مسودة',inprogress:'قيد العمل',complete:'مكتمل (تحديد شخصي)',cancel:'إلغاء',exportProject:'تصدير JSON',briefFail:'تعذر حفظ تفاصيل المشروع.',invalidBrief:'تجاوز النص الحد المسموح.'});
Object.assign(translations.en,{metadata:'Save the project brief, progress and notes in your account. Individual tool execution and result delivery are not connected yet.',details:'Project details',brief:'Project brief',notes:'Notes and requirements',stage:'Work status',draft:'Draft',inprogress:'In progress',complete:'Complete (self-reported)',cancel:'Cancel',exportProject:'Export JSON',briefFail:'Could not save project details.',invalidBrief:'Text exceeds the allowed length.'});
let editingProject=null;
const stages=['draft','inprogress','complete'];
const products={'analytics':'ORMITA Analytics','bi-studio':'BI Studio','villa-studio':'Villa Studio','container-studio':'Container Studio','tools':'ORMITA Tools'};
let language='ar', user=null, profile=null, projects=[], entitlements=[], generation=0, loaded=false;
const t=k=>translations[language][k]||k;
// Keep session tokens in tab storage; only PKCE code verifier goes to same-origin localStorage for email links opened in a new tab.
const authStorage={getItem:k=>(k.endsWith('-code-verifier')?localStorage:sessionStorage).getItem(k),setItem:(k,v)=>(k.endsWith('-code-verifier')?localStorage:sessionStorage).setItem(k,v),removeItem:k=>(k.endsWith('-code-verifier')?localStorage:sessionStorage).removeItem(k)};
// Fail closed before processing auth tokens or instantiating a client on the wrong deployment.
// Real browsers always expose location.origin. The VM tests use explicit synthetic origins.
if(!Array.isArray(config.allowedOrigins)||!config.allowedOrigins.includes(location.origin)){
 $('auth').hidden=true;$('workspace').hidden=true;
 const n=$('notice');n.hidden=false;n.textContent='هذه البوابة غير مفعلة على هذا النطاق. | This portal is not enabled on this domain.';
 throw new Error('ORMITA deployment origin is not authorized');
}
// Dashboard-issued invitation and password reset links may arrive without a PKCE verifier. Consume only explicit invitation/recovery fragments.
const inviteParams=new URLSearchParams(location.hash.slice(1));
const isInvite=['invite','recovery'].includes(inviteParams.get('type'));
let inviteTokens=isInvite?{access_token:inviteParams.get('access_token'),refresh_token:inviteParams.get('refresh_token')}:null;
if(isInvite)history.replaceState(null,'',location.pathname+location.search);
// Public site key only. Registration cannot be opened by the emailFlows flag alone.
const captchaEnabled=typeof config.hcaptchaSiteKey==='string'&&config.hcaptchaSiteKey.trim().length>0;
const canSignup=config.emailFlows===true&&captchaEnabled;
const client=createClient(config.url,config.key,{auth:{persistSession:true,storage:authStorage,storageKey:config.environment==='production'?'ormita-prod-session':'ormita-dev-session',autoRefreshToken:true,detectSessionInUrl:canSignup,flowType:'pkce'}});
const canRecover=canSignup||config.recoveryRequests===true;
const recoveryClient=config.recoveryRequests===true&&!canSignup?createClient(config.url,config.key,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false,flowType:'implicit',storageKey:config.environment==='production'?'ormita-prod-recovery-request':'ormita-recovery-request'}}):client;
if(config.recoveryRequests===true&&!canSignup){
Object.assign(translations.ar,{limited:'التسجيل العام مغلق. استعادة كلمة المرور متاحة لأعضاء فريق الاختبار المؤهلين فقط.',recoverySent:'إذا كان البريد مؤهلاً، سيصلك رابط استعادة. تحقق من البريد غير المرغوب فيه.'});
Object.assign(translations.en,{limited:'Public signup is closed. Password recovery is available to eligible test team members only.',recoverySent:'If the address is eligible, a recovery link will arrive. Check your spam folder.'});
}else{translations.ar.recoverySent=translations.ar.emailSent;translations.en.recoverySent=translations.en.emailSent;}
if(config.environment==='production'){
 Object.assign(translations.ar,{dev:'إطلاق محدود',signDesc:'سجّل الدخول باستخدام حساب ORMITA المدعو.',limited:'التسجيل العام مغلق. الدخول والاستعادة للحسابات المدعوة فقط.'});
 Object.assign(translations.en,{dev:'Limited release',signDesc:'Sign in with your invited ORMITA account.',limited:'Public signup is closed. Sign-in and recovery are for invited accounts only.'});
}
let recoveryPending=false, files=[], summary=null, filesLoaded=false;
const bucket=client.storage.from('ormita-private-files');
const mimeTypes={csv:'text/csv',txt:'text/plain',json:'application/json',pdf:'application/pdf'};
Object.assign(translations.ar,{captchaNeeded:'أكمل التحقق الأمني قبل المتابعة.',captchaLoadFail:'تعذر تحميل التحقق الأمني. أعد تحميل الصفحة وحاول مرة أخرى.'});
Object.assign(translations.en,{captchaNeeded:'Complete the security check before continuing.',captchaLoadFail:'Could not load the security check. Reload the page and try again.'});
let captchaScript=null,captchaToken='',captchaForm=null,captchaGeneration=0;
const captchaWidgets=new Map();
function loadCaptcha(){
 if(typeof window.hcaptcha?.render==='function')return Promise.resolve(window.hcaptcha);
 if(!captchaScript)captchaScript=new Promise((resolve,reject)=>{
  const script=document.createElement('script');script.src='https://js.hcaptcha.com/1/api.js?render=explicit&onload=ormitaHCaptchaReady';script.async=true;
  const finish=(error)=>{clearTimeout(timer);delete window.ormitaHCaptchaReady;error?reject(error):resolve(window.hcaptcha);};
  const timer=setTimeout(()=>finish(Error('captcha timeout')),12000);
  window.ormitaHCaptchaReady=()=>{if(typeof window.hcaptcha?.render==='function')finish();else finish(Error('captcha unavailable'));};
  script.onerror=()=>finish(Error('captcha unavailable'));document.head.append(script);
 });
 return captchaScript;
}
function resetWidget(mode){
 const widget=captchaWidgets.get(mode);
 if(widget===undefined)return;
 try{window.hcaptcha.reset(widget);}catch{notice('captchaLoadFail',true);}
}
function clearCaptcha(){
 if(!captchaEnabled)return;
 captchaGeneration++;captchaToken='';
 const prior=captchaForm;captchaForm=null;
 if(prior)resetWidget(prior);
}
async function showCaptcha(mode){
 if(!captchaEnabled)return;
 if(captchaForm===mode)return;
 clearCaptcha();
 if(!['login','signup','recover'].includes(mode))return;
 captchaForm=mode;const g=captchaGeneration;
 try{
  const hcaptcha=await loadCaptcha();if(g!==captchaGeneration||captchaForm!==mode)return;
  if(captchaWidgets.has(mode)){resetWidget(mode);return;}
  const active=()=>captchaForm===mode;
  const clear=()=>{if(active())captchaToken='';};
  const widget=hcaptcha.render($(mode+'-captcha'),{sitekey:config.hcaptchaSiteKey,theme:'dark',size:'compact',
   callback:token=>{if(active())captchaToken=typeof token==='string'?token:'';},
   'expired-callback':clear,'chalexpired-callback':clear,'close-callback':clear,
   'error-callback':()=>{if(active()){captchaToken='';notice('captchaLoadFail',true);}}
  });
  captchaWidgets.set(mode,widget);
 }catch{if(g===captchaGeneration)notice('captchaLoadFail',true);}
}
function captchaProof(mode){
 if(!captchaEnabled)return {};
 const widget=captchaWidgets.get(mode);
 let current='';try{if(widget!==undefined)current=window.hcaptcha.getResponse(widget);}catch{}
 if(captchaForm!==mode||!captchaToken||current!==captchaToken){notice('captchaNeeded',true);return null;}
 const proof={captchaToken};captchaToken='';return proof;
}
function resetCaptcha(mode){
 if(captchaEnabled&&captchaForm===mode){captchaToken='';resetWidget(mode);}
}
function authView(mode){for(const id of ['login','signup','recover','new-password'])$(id).hidden=id!==mode;void showCaptcha(mode);}
function notice(key,error=false){const n=$('notice');n.textContent=t(key);n.classList.toggle('error',error);n.hidden=false;}
function clearNotice(){$('notice').hidden=true;}
function setLanguage(l){language=l==='en'?'en':'ar';document.documentElement.lang=language;document.documentElement.dir=language==='ar'?'rtl':'ltr';document.querySelectorAll('[data-t]').forEach(el=>{const val=t(el.dataset.t);el.textContent=val;});$('lang').textContent=language==='ar'?'English':'العربية';$('locale').value=language;if(user){render();renderFiles();renderAdmin();}}
function label(tag,text){const el=document.createElement(tag);el.textContent=text;return el;}
function render(){
 $('greeting').textContent=t('hello')+(profile?.display_name?'، '+profile.display_name:'');
 $('user-email').textContent=user?.email||'';
 $('count').textContent=loaded?String(projects.length):'—';
 $('paid-count').textContent=loaded?String(entitlements.filter(x=>x.access_level==='paid'&&(!x.expires_at||Date.parse(x.expires_at)>Date.now())).length):'—';
 const list=$('project-list');list.replaceChildren();
 if(!loaded){list.append(label('p',t('loading')));return;}
 if(!projects.length)list.append(label('p',t('empty')));
 for(const p of projects){const row=label('div','');row.className='project-row';const info=label('div','');info.append(label('strong',p.title),label('small',(products[p.product]||p.product)+' · '+t(stages.includes(p.settings?.status)?p.settings.status:'draft')));const actions=label('div','');actions.className='actions';for(const [key,fn] of [['details',()=>editProject(p)],['rename',()=>renameProject(p)],['exportProject',()=>exportProject(p)],['remove',()=>deleteProject(p)]]){const b=label('button',t(key));b.type='button';b.className='ghost';b.addEventListener('click',fn);actions.append(b);}row.append(info,actions);list.append(row);}
 const ul=$('entitlements');ul.replaceChildren();if(!entitlements.length)ul.append(label('li',t('noAccess')));for(const e of entitlements){const expired=e.expires_at&&Date.parse(e.expires_at)<=Date.now();ul.append(label('li',(products[e.product]||e.product)+' — '+t(expired?'expiredAccess':e.access_level)));}
}
function resetWorkspace(){closeEditor();generation++;recoveryPending=false;$('password-target').textContent='';files=[];summary=null;filesLoaded=false;$('file-list').replaceChildren();$('admin-panel').hidden=true;$('file-input').value='';$('files-status').textContent='';authView('login');user=null;profile=null;projects=[];entitlements=[];loaded=false;$('workspace').hidden=true;$('logout').hidden=true;$('auth').hidden=false;$('project-list').replaceChildren();$('entitlements').replaceChildren();$('display-name').value='';$('project-title').value='';$('user-email').textContent='';$('greeting').textContent='';}
async function loadWorkspace(adoptLocale=false){const g=++generation;const identity=user?.id;if(!identity)return;loaded=false;render();try{const [a,b,c]=await Promise.all([client.from('ormita_profiles').select('display_name,locale').eq('user_id',identity).maybeSingle(),client.from('ormita_projects').select('id,product,title,created_at,settings').eq('owner_id',identity).order('created_at',{ascending:false}),client.from('ormita_entitlements').select('product,access_level,expires_at').eq('user_id',identity)]);if(g!==generation||user?.id!==identity)return;if(a.error||b.error||c.error)throw Error('load');profile=a.data;projects=b.data||[];entitlements=c.data||[];loaded=true;$('display-name').value=profile?.display_name||'';if(adoptLocale&&profile?.locale)setLanguage(profile.locale);render();}catch{if(g===generation)notice('loadFail',true);}}
async function enter(){const {data,error}=await client.auth.getUser();if(error||!data.user){resetWorkspace();return false;}user=data.user;clearCaptcha();$('auth').hidden=true;$('workspace').hidden=false;$('logout').hidden=false;await Promise.all([loadWorkspace(true),loadExtras()]);return true;}
async function busy(form,fn){if(form.dataset.busy)return;form.dataset.busy='1';const buttons=[...form.querySelectorAll('button')],wasDisabled=buttons.map(x=>x.disabled);buttons.forEach(x=>x.disabled=true);try{await fn();}catch{notice('operationFail',true);}finally{delete form.dataset.busy;buttons.forEach((x,i)=>x.disabled=wasDisabled[i]);}}
$('lang').addEventListener('click',()=>setLanguage(language==='ar'?'en':'ar'));
$('login').addEventListener('submit',e=>{e.preventDefault();busy(e.currentTarget,async()=>{clearNotice();const proof=captchaProof('login');if(!proof)return;try{const {error}=await client.auth.signInWithPassword({email:$('email').value.trim(),password:$('password').value,options:proof});$('password').value='';if(error||!await enter()){notice('loginFail',true);return;}}finally{resetCaptcha('login');}});});
$('logout').addEventListener('click',async()=>{const b=$('logout');b.disabled=true;try{const {error}=await client.auth.signOut({scope:'local'});if(error)throw error;resetWorkspace();clearNotice();}catch{notice('operationFail',true);}finally{b.disabled=false;}});
$('refresh').addEventListener('click',()=>{clearNotice();loadWorkspace();loadExtras();});
$('project-form').addEventListener('submit',e=>{e.preventDefault();busy(e.currentTarget,async()=>{if(!user)return;const title=$('project-title').value.trim(),product=$('product').value;if(!title||title.length>160||!Object.hasOwn(products,product)){notice('invalidTitle',true);return;}const {error}=await client.from('ormita_projects').insert({title,product});if(error)throw error;$('project-title').value='';notice('saved');await loadWorkspace();});});
$('profile-form').addEventListener('submit',e=>{e.preventDefault();busy(e.currentTarget,async()=>{if(!user||!loaded)return;const input={display_name:$('display-name').value.trim(),locale:$('locale').value};const query=client.from('ormita_profiles');const {error}=profile?await query.update(input).eq('user_id',user.id):await query.insert(input);if(error)throw error;setLanguage(input.locale);notice('saved');await loadWorkspace();});});
function closeEditor(){editingProject=null;$('detail-form').hidden=true;$('detail-title').textContent='';$('detail-brief').value='';$('detail-notes').value='';$('detail-stage').value='draft';}
function editProject(p){if(!user||!loaded)return;editingProject=p.id;$('detail-title').textContent=p.title;$('detail-brief').value=typeof p.settings?.brief==='string'?p.settings.brief:'';$('detail-notes').value=typeof p.settings?.notes==='string'?p.settings.notes:'';$('detail-stage').value=stages.includes(p.settings?.status)?p.settings.status:'draft';$('detail-form').hidden=false;$('detail-brief').focus();}
$('detail-cancel').addEventListener('click',closeEditor);
$('detail-form').addEventListener('submit',e=>{e.preventDefault();busy(e.currentTarget,async()=>{const p=projects.find(x=>x.id===editingProject), identity=user?.id;if(!p||!identity)return;const brief=$('detail-brief').value.trim(),notes=$('detail-notes').value.trim(),status=$('detail-stage').value;if(brief.length>2000||notes.length>4000||!stages.includes(status)){notice('invalidBrief',true);return;}const settings={...p.settings,brief,notes,status};const {data,error}=await client.from('ormita_projects').update({settings}).eq('id',p.id).eq('owner_id',identity).select('id');if(error||data?.length!==1){notice('briefFail',true);return;}if(user?.id!==identity)return;closeEditor();notice('saved');await loadWorkspace();});});
function exportProject(p){if(!user)return;const blob=new Blob([JSON.stringify({schema:'ormita-project-record-v1',product:p.product,title:p.title,created_at:p.created_at,settings:p.settings||{}},null,2)],{type:'application/json'});const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='ormita-project-'+p.id+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
async function renameProject(p){if(!user)return;const input=prompt(t('renamePrompt'),p.title);if(input===null)return;const title=input.trim();if(!title||title.length>160){notice('invalidTitle',true);return;}try{const {data,error}=await client.from('ormita_projects').update({title}).eq('id',p.id).eq('owner_id',user.id).select('id');if(error||data?.length!==1)throw Error('update');notice('saved');await loadWorkspace();}catch{notice('operationFail',true);}}
async function deleteProject(p){if(!user||!confirm(t('confirm')))return;try{const {data,error}=await client.from('ormita_projects').delete().eq('id',p.id).eq('owner_id',user.id).select('id');if(error||data?.length!==1)throw Error('delete');if(editingProject===p.id)closeEditor();notice('deleted');await loadWorkspace();}catch{notice('operationFail',true);}}
function renderFiles(){const list=$('file-list');list.replaceChildren();if(!filesLoaded)return;if(!files.length)list.append(label('p',t('noFiles')));for(const f of files){const row=label('div','');row.className='project-row';const name=f.name.replace(/^[0-9a-f-]{36}__/i,'');row.append(label('strong',name));const actions=label('div','');actions.className='actions';for(const [key,fn] of [['download',()=>downloadFile(f)],['remove',()=>removeFile(f)]]){const b=label('button',t(key));b.type='button';b.className='ghost';b.addEventListener('click',fn);actions.append(b);}row.append(actions);list.append(row);}}
function renderAdmin(){const out=$('admin-stats');out.replaceChildren();$('admin-panel').hidden=!summary;if(!summary)return;for(const k of ['users','profiles','projects','active_paid_entitlements','files']){const card=label('div','');card.className='panel';card.append(label('span',t(k)),label('strong',String(summary[k]??0)));out.append(card);}}
async function loadExtras(){const identity=user?.id;if(!identity)return;const [a,b]=await Promise.allSettled([bucket.list(identity,{limit:100,sortBy:{column:'created_at',order:'desc'}}),client.rpc('ormita_admin_summary')]);if(user?.id!==identity)return;if(a.status==='fulfilled'&&!a.value.error){files=(a.value.data||[]).filter(f=>f.id&&typeof f.name==='string'&&!f.name.includes('/'));filesLoaded=true;$('files-status').textContent='';}else{files=[];filesLoaded=false;$('files-status').textContent=t('fileFail');}summary=b.status==='fulfilled'&&!b.value.error?b.value.data:null;renderFiles();renderAdmin();}
$('file-form').addEventListener('submit',e=>{e.preventDefault();busy(e.currentTarget,async()=>{if(!user)return;const f=$('file-input').files[0];const ext=f?.name.split('.').pop().toLowerCase();if(!f||!Object.hasOwn(mimeTypes,ext)||f.size===0||f.size>5242880){notice('badFile',true);return;}const safe=f.name.replace(/[^A-Za-z0-9._-]/g,'_').slice(-100);const path=user.id+'/'+crypto.randomUUID()+'__'+safe;const {error}=await bucket.upload(path,f,{contentType:mimeTypes[ext],upsert:false});if(error){notice('fileFail',true);return;}$('file-input').value='';notice('fileSaved');await loadExtras();});});
async function downloadFile(f){if(!user)return;try{const {data,error}=await bucket.download(user.id+'/'+f.name);if(error||!data)throw Error('download');const url=URL.createObjectURL(data),a=document.createElement('a');a.href=url;a.download=f.name.replace(/^[0-9a-f-]{36}__/i,'');a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}catch{notice('fileFail',true);}}
async function removeFile(f){if(!user||!confirm(t('deleteFile')))return;try{const {data,error}=await bucket.remove([user.id+'/'+f.name]);if(error||!data?.length)throw Error('delete');notice('fileDeleted');await loadExtras();}catch{notice('fileFail',true);}}
$('show-signup').disabled=!canSignup;$('show-recover').disabled=!canRecover;
$('email-gate').hidden=canSignup;
$('show-signup').addEventListener('click',()=>{if(canSignup){clearNotice();authView('signup');}});
$('show-recover').addEventListener('click',()=>{if(canRecover){clearNotice();authView('recover');}});
document.querySelectorAll('.back-login').forEach(b=>b.addEventListener('click',()=>{clearNotice();authView('login');}));
$('signup').addEventListener('submit',e=>{e.preventDefault();busy(e.currentTarget,async()=>{if(!canSignup)return;const proof=captchaProof('signup');if(!proof)return;try{const {data,error}=await client.auth.signUp({email:$('signup-email').value.trim(),password:$('signup-password').value,options:{emailRedirectTo:config.authRedirectUrl,...proof}});$('signup-password').value='';if(error){notice('emailFail',true);return;}if(data.session){await client.auth.signOut({scope:'local'});notice('emailFail',true);return;}authView('login');notice('emailSent');}finally{resetCaptcha('signup');}});});
$('recover').addEventListener('submit',e=>{e.preventDefault();busy(e.currentTarget,async()=>{if(!canRecover)return;const proof=captchaProof('recover');if(!proof)return;try{const {error}=await recoveryClient.auth.resetPasswordForEmail($('recover-email').value.trim(),{redirectTo:config.authRedirectUrl,...proof});if(error){notice('emailFail',true);return;}authView('login');notice('recoverySent');}finally{resetCaptcha('recover');}});});
$('new-password').addEventListener('submit',e=>{e.preventDefault();busy(e.currentTarget,async()=>{if(!recoveryPending)return;const {error}=await client.auth.updateUser({password:$('new-pass').value});$('new-pass').value='';if(error){notice('emailFail',true);return;}const result=await client.auth.signOut({scope:'global'});if(result.error){notice('emailFail',true);return;}resetWorkspace();notice('passwordSaved');});});
client.auth.onAuthStateChange((event)=>{if(event==='PASSWORD_RECOVERY'&&canSignup){recoveryPending=true;$('workspace').hidden=true;$('auth').hidden=false;authView('new-password');}if(event==='SIGNED_OUT'&&(user||recoveryPending)){resetWorkspace();notice('expired',true);}});
setLanguage('ar');
async function startAuth(){
 if(isInvite){
  recoveryPending=true; $('login').hidden=true;
  try{
   if(!inviteTokens?.access_token||!inviteTokens?.refresh_token)throw Error('invite');
   const {data,error}=await client.auth.setSession(inviteTokens);inviteTokens=null;
   if(error||!data.session||!data.user?.email)throw Error('invite');
   $('password-target').textContent=data.user.email;
   authView('new-password');
  }catch{inviteTokens=null;recoveryPending=false;authView('login');notice('emailFail',true);}
  return;
 }
 const {data}=await client.auth.getSession();if(data.session&&!recoveryPending)await enter();else if(!recoveryPending)authView('login');
}
startAuth().catch(()=>notice('loadFail',true));


