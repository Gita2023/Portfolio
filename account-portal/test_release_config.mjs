import assert from 'node:assert/strict';
import {productionConfig} from './release-config.mjs';
import {config as dev} from './config.js';
const e={CONTEXT:'production',ORMITA_RELEASE_READY:'yes',ORMITA_PROD_SUPABASE_URL:'https://bgfbwkusgbxuokogggsx.supabase.co',ORMITA_PROD_PUBLISHABLE_KEY:'sb_publishable_bcFOYZnsyb9WLfPKP234MQ_i9QsgV0X',ORMITA_PROD_HCAPTCHA_SITEKEY:'4c4a1dfe-204e-4922-9b72-c44669de1d66'};
for(const changes of [{CONTEXT:'deploy-preview'},{ORMITA_RELEASE_READY:'no'},{ORMITA_PROD_SUPABASE_URL:dev.url},{ORMITA_PROD_PUBLISHABLE_KEY:dev.key},{ORMITA_PROD_PUBLISHABLE_KEY:'sb_secret_invalid'},{ORMITA_PROD_HCAPTCHA_SITEKEY:'0d23a3d1-3dca-4e1e-9f46-5fe523bdd000'},{ORMITA_PROD_HCAPTCHA_SITEKEY:dev.hcaptchaSiteKey},{ORMITA_PROD_HCAPTCHA_SITEKEY:''},{ORMITA_PROD_HCAPTCHA_SITEKEY:'10000000-ffff-ffff-ffff-000000000001'}])assert.throws(()=>productionConfig({...e,...changes}));
const c=productionConfig(e);assert.deepEqual(c.allowedOrigins,['https://ormita.netlify.app']);assert.equal(c.hcaptchaSiteKey,e.ORMITA_PROD_HCAPTCHA_SITEKEY);assert.equal(c.emailFlows,false);assert.equal(c.recoveryRequests,true);assert.notEqual(c.key,dev.key);assert.notEqual(c.url,dev.url);
console.log('PASS: release gate, exact production project and key, separate CAPTCHA, invite-only production policy.');
