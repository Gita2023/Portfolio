# Run against a disposable local build with config.emailFlows = true and hcaptchaSiteKey = "mock-widget-sitekey". All auth calls mocked.
from playwright.sync_api import sync_playwright, expect
import os,json,base64,time
from urllib.parse import urlparse,parse_qs
def token():
    enc=lambda x:base64.urlsafe_b64encode(json.dumps(x).encode()).decode().rstrip('=')
    return enc({'alg':'HS256','typ':'JWT'})+'.'+enc({'sub':'a0000000-0000-4000-8000-000000000001','role':'authenticated','exp':int(time.time())+3600})+'.mock'
user={'id':'a0000000-0000-4000-8000-000000000001','email':'demo@example.invalid','aud':'authenticated','role':'authenticated','app_metadata':{},'user_metadata':{},'created_at':'2026-12-28T00:00:00Z'}
calls=[]
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'),headless=True,args=['--no-sandbox'])
    page=browser.new_page()
    # Local mock only. Never used against a real provider.
    page.add_init_script("window.hcaptcha={render(el,opts){const id=el.id;this.widgets[id]=opts;this.values[id]='mock-browser-proof';queueMicrotask(()=>opts.callback(this.values[id]));return id;},widgets:{},values:{},getResponse(id){return this.values[id]||'';},reset(id){this.values[id]='mock-browser-proof';queueMicrotask(()=>this.widgets[id].callback(this.values[id]));}};")
    def route(r):
        req=r.request;url=req.url;method=req.method
        headers={'access-control-allow-origin':'*','access-control-allow-headers':'*','access-control-allow-methods':'*','content-type':'application/json'}
        if method=='OPTIONS':return r.fulfill(status=204,headers=headers)
        calls.append((method,url))
        if '/auth/v1/signup' in url:
            assert req.post_data_json.get('gotrue_meta_security',{}).get('captcha_token')=='mock-browser-proof';body=user
        elif '/auth/v1/recover' in url:
            assert req.post_data_json.get('gotrue_meta_security',{}).get('captcha_token')=='mock-browser-proof';body={}
        elif '/auth/v1/token' in url:body={'access_token':token(),'token_type':'bearer','expires_in':3600,'refresh_token':'mock-refresh','user':user}
        elif '/auth/v1/user' in url:body=user
        elif '/auth/v1/logout' in url:return r.fulfill(status=204,headers=headers)
        elif '/rest/v1/' in url or '/storage/v1/' in url:body=[]
        else:return r.fulfill(status=404,headers=headers,body='{}')
        return r.fulfill(status=200,headers=headers,body=json.dumps(body))
    page.route('https://*.supabase.co/**',route)
    page.goto('http://127.0.0.1:8766/')
    page.locator('#lang').click()
    page.locator('#show-signup').click();page.locator('#signup-email').fill(user['email']);page.locator('#signup-password').fill('test-password-123');page.locator('#signup .primary').click()
    expect(page.locator('#login')).to_be_visible();expect(page.locator('#notice')).to_have_text('If the request can be processed, a link will arrive by email. Use the same browser.')
    page.locator('#show-recover').click();page.locator('#recover-email').fill(user['email']);page.locator('#recover .primary').click();expect(page.locator('#login')).to_be_visible()
    page.goto('http://127.0.0.1:8766/?code=mock-recovery-code')
    expect(page.locator('#new-password')).to_be_visible(timeout=10000)
    page.locator('#new-pass').fill('new-password-123');page.locator('#new-password .primary').click()
    expect(page.locator('#login')).to_be_visible();assert any(m=='PUT' and '/auth/v1/user' in u for m,u in calls);assert any('/auth/v1/logout' in u for m,u in calls)
    browser.close()
print('PASS: mocked email signup, recovery request, PKCE callback, password update and logout')

