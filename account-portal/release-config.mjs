// Public client configuration only. Server-side secrets must never be passed here.
// This module does not publish or activate a production deployment.
import {config as development} from './config.js';
const PROD_URL='https://bgfbwkusgbxuokogggsx.supabase.co';
const PROD_ORIGIN='https://ormita.netlify.app';
const PROD_PUBLIC_KEY='sb_publishable_bcFOYZnsyb9WLfPKP234MQ_i9QsgV0X';
export function productionConfig(env){
 if(env.CONTEXT!=='production')throw Error('Production context required');
 if(env.ORMITA_RELEASE_READY!=='yes')throw Error('Release gate closed');
 if(env.ORMITA_PROD_SUPABASE_URL!==PROD_URL)throw Error('Wrong production database');
 if(env.ORMITA_PROD_PUBLISHABLE_KEY!==PROD_PUBLIC_KEY)throw Error('Wrong production publishable key');
 const hcaptchaSiteKey=env.ORMITA_PROD_HCAPTCHA_SITEKEY||'';
 if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(hcaptchaSiteKey)||hcaptchaSiteKey===development.hcaptchaSiteKey||hcaptchaSiteKey==='10000000-ffff-ffff-ffff-000000000001')throw Error('A separate production hCaptcha sitekey is required');
 // Invite-only first release. Public signup remains disabled until a separate reviewed release.
 return Object.freeze({environment:'production',url:PROD_URL,key:PROD_PUBLIC_KEY,hcaptchaSiteKey,allowedOrigins:[PROD_ORIGIN],emailFlows:false,recoveryRequests:true,authRedirectUrl:PROD_ORIGIN+'/account-portal/'});
}
