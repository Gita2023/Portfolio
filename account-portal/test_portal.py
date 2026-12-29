import os
from playwright.sync_api import sync_playwright, expect
import json, base64, time
from urllib.parse import urlparse, unquote
def token():
    enc=lambda x:base64.urlsafe_b64encode(json.dumps(x).encode()).decode().rstrip('=')
    return enc({'alg':'HS256','typ':'JWT'})+'.'+enc({'sub':'a0000000-0000-4000-8000-000000000001','role':'authenticated','exp':int(time.time())+3600})+'.mock'
user={'id':'a0000000-0000-4000-8000-000000000001','email':'demo@example.invalid','aud':'authenticated','role':'authenticated','app_metadata':{},'user_metadata':{},'created_at':'2026-12-28T00:00:00Z'}
projects=[]; profile=[]; errors=[]; files=[]; admin=[False]
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'),headless=True,args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':1365,'height':900})
    # Synthetic proofs and API responses are local mocks only; never reach the real provider.
    page.add_init_script("window.hcaptcha={render(el,opts){const id=el.id;this.widgets[id]=opts;this.values[id]='mock-browser-proof';queueMicrotask(()=>opts.callback(this.values[id]));return id;},widgets:{},values:{},getResponse(id){return this.values[id]||'';},reset(id){this.values[id]='mock-browser-proof';queueMicrotask(()=>this.widgets[id].callback(this.values[id]));}};")

    page.on('pageerror',lambda e:errors.append(str(e)))
    def route(r):
        req=r.request; url=req.url; m=req.method
        headers={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*','content-type':'application/json'}
        if m=='OPTIONS': return r.fulfill(status=204,headers=headers)
        if '/auth/v1/token' in url: body={'access_token':token(),'token_type':'bearer','expires_in':3600,'refresh_token':'mock-refresh','user':user}
        elif '/auth/v1/user' in url: body=user
        elif '/auth/v1/logout' in url: return r.fulfill(status=204,headers=headers)
        elif 'ormita_profiles' in url:
            if m=='POST': profile[:]=[dict(req.post_data_json)];body=[]
            elif m=='PATCH': profile[0].update(req.post_data_json);body=[]
            else: body=profile
        elif 'ormita_projects' in url:
            if m=='POST': projects.append(dict(req.post_data_json,id='b0000000-0000-4000-8000-000000000001',created_at='2026-12-28T00:00:00Z'));body=[]
            elif m=='PATCH': projects[0].update(req.post_data_json);body=[{'id':projects[0]['id']}]
            elif m=='DELETE': body=[{'id':projects[0]['id']}];projects.clear()
            else: body=projects
        elif 'ormita_entitlements' in url: body=[]
        elif '/rest/v1/rpc/ormita_admin_summary' in url: body={'users':2,'profiles':1,'projects':1,'active_paid_entitlements':0,'files':len(files)} if admin[0] else None
        elif '/storage/v1/object/list/' in url: body=files
        elif '/storage/v1/object/' in url and m=='POST':
            name=unquote(urlparse(url).path.split('/')[-1]); files.append({'name':name,'id':'file-mock','created_at':'2026-12-28T00:00:00Z','metadata':{'size':10}});body={'Key':name,'Id':'file-mock'}
        elif '/storage/v1/object/' in url and m=='DELETE':
            body=list(files);files.clear()
        elif '/storage/v1/object/' in url and m=='GET':
            return r.fulfill(status=200,headers={**headers,'content-type':'text/plain'},body='test file')
        else: return r.fulfill(status=404,headers=headers,body='{}')
        return r.fulfill(status=200,headers=headers,body=json.dumps(body))
    page.route('https://*.supabase.co/**',route)
    page.goto('http://127.0.0.1:8765/')
    expect(page.locator('#login')).to_be_visible();expect(page.locator('#show-signup')).to_be_disabled();expect(page.locator('#show-recover')).to_be_enabled()
    page.locator('#lang').click(); expect(page.locator('html')).to_have_attribute('dir','ltr')
    page.locator('#email').fill(user['email']);page.locator('#password').fill('example-password');page.locator('#login .primary').click()
    expect(page.locator('#workspace')).to_be_visible();expect(page.locator('#count')).to_have_text('0')
    page.locator('#project-title').fill('Test dashboard');page.locator('#project-form button').click()
    expect(page.locator('#count')).to_have_text('1');expect(page.get_by_text('Test dashboard')).to_be_visible()
    page.once('dialog',lambda d:d.accept('Renamed dashboard'));page.get_by_role('button',name='Rename').click();expect(page.get_by_text('Renamed dashboard')).to_be_visible()
    page.get_by_role('button',name='Project details').click();page.locator('#detail-brief').fill('Dashboard scope');page.locator('#detail-notes').fill('Private requirements');page.locator('#detail-stage').select_option('inprogress');page.locator('#detail-form .primary').click();expect(page.locator('#detail-form')).to_be_hidden();expect(page.get_by_text('BI Studio · In progress',exact=True)).to_be_visible() if projects[0]['product']=='bi-studio' else expect(page.get_by_text('ORMITA Analytics · In progress',exact=True)).to_be_visible()
    page.locator('#refresh').click();page.get_by_role('button',name='Project details').click();expect(page.locator('#detail-brief')).to_have_value('Dashboard scope');expect(page.locator('#detail-notes')).to_have_value('Private requirements');page.locator('#detail-cancel').click()
    with page.expect_download() as exported:
        page.get_by_role('button',name='Export JSON').click()
    with open(exported.value.path()) as f:
        assert json.load(f)['settings']['notes']=='Private requirements'
    page.locator('#display-name').fill('Test customer');page.locator('#locale').select_option('ar');page.locator('#profile-form button').click();expect(page.locator('html')).to_have_attribute('dir','rtl');expect(page.locator('#greeting')).to_contain_text('Test customer')
    expect(page.locator('#admin-panel')).to_be_hidden()
    page.locator('#file-input').set_input_files({'name':'sample.txt','mimeType':'text/plain','buffer':b'test file'});page.locator('#file-form button').click()
    expect(page.get_by_text('sample.txt',exact=True)).to_be_visible()
    with page.expect_download() as download:
        page.get_by_role('button',name='تنزيل',exact=True).click()
    assert download.value.suggested_filename=='sample.txt'
    page.once('dialog',lambda d:d.accept());page.locator('#file-list').get_by_role('button',name='حذف',exact=True).click();expect(page.get_by_text('لا توجد ملفات محفوظة.')).to_be_visible()
    admin[0]=True;page.locator('#refresh').click();expect(page.locator('#admin-panel')).to_be_visible()
    page.set_viewport_size({'width':390,'height':844});assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    page.screenshot(path='portal-mobile-test.png',full_page=True)
    page.once('dialog',lambda d:d.accept());page.locator('#project-list').get_by_role('button',name='حذف',exact=True).click();expect(page.locator('#count')).to_have_text('0')
    page.locator('#logout').click();expect(page.locator('#login')).to_be_visible();expect(page.locator('#workspace')).to_be_hidden()
    assert not errors, errors
    browser.close()
print('PASS: login, bilingual RTL/LTR, project create/rename/delete, profile save, files upload/download/remove, admin visibility, mobile viewport, sign-out (mocked API)')

