const ORIGIN = 'https://duolearn.org';
const COOKIE = '__Host-duolearn-access';
const REFRESH = '__Host-duolearn-refresh';
const attrs = '; Path=/; Secure; HttpOnly; SameSite=Strict';
function cookies(req) {
  return Object.fromEntries((req.headers.get('Cookie') || '').split(';').map(s=>s.trim().split(/=(.*)/s).slice(0,2)).filter(a=>a.length===2));
}
function setSession(h,s) {
  if (!s.access_token || !s.refresh_token) throw new Error('Missing session');
  h.append('Set-Cookie', COOKIE+'='+s.access_token+attrs+'; Max-Age='+Math.min(Number(s.expires_in)||3600,3600));
  h.append('Set-Cookie', REFRESH+'='+s.refresh_token+attrs+'; Max-Age=2592000');
}
function clearSession(h) {
  for (const n of [COOKIE,REFRESH]) h.append('Set-Cookie',n+'='+attrs+'; Max-Age=0');
}
async function upstream(env,path,{method='GET',token,body,prefer}={}) {
  const headers = {'apikey':env.SUPABASE_PUBLISHABLE_KEY,'Accept':'application/json'};
  if(token) headers.Authorization='Bearer '+token;
  if(body!==undefined) headers['Content-Type']='application/json';
  if(prefer) headers.Prefer=prefer;
  const r=await fetch(env.SUPABASE_URL+path,{method,headers,body:body===undefined?undefined:JSON.stringify(body),redirect:'manual'});
  const data=await r.json().catch(()=>null);
  return {ok:r.ok,status:r.status,data};
}
function userView(u) {return {id:u.id,email:u.email};}
async function current(req,env,h) {
  const c=cookies(req);
  let token=c[COOKIE];
  if(token) {
    const u=await upstream(env,'/auth/v1/user',{token});
    if(u.ok && u.data?.id) return {token,user:u.data};
    if(u.status!==401 && u.status!==403) throw new Error('Auth unavailable');
  }
  if(!c[REFRESH]) return null;
  const r=await upstream(env,'/auth/v1/token?grant_type=refresh_token',{method:'POST',body:{refresh_token:c[REFRESH]}});
  if(!r.ok) {
    if(r.status===400||r.status===401||r.status===403){clearSession(h);return null;}
    throw new Error('Session refresh unavailable');
  }
  if(!r.data?.user?.id) throw new Error('Invalid session');
  setSession(h,r.data);
  return {token:r.data.access_token,user:r.data.user};
}
async function progress(env,session) {
  const r=await upstream(env,'/rest/v1/lesson_progress?select=lesson_id&order=lesson_id.asc',{token:session.token});
  if(!r.ok||!Array.isArray(r.data)) throw new Error('Progress unavailable');
  return r.data.map(row=>row.lesson_id);
}
async function readBody(req) {
  if(!req.headers.get('Content-Type')?.toLowerCase().startsWith('application/json')) throw new Error('bad_request');
  const reader=req.body?.getReader();
  if(!reader) throw new Error('bad_request');
  const chunks=[];let size=0;
  while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>4096){await reader.cancel();throw new Error('bad_request');}chunks.push(value);}
  const bytes=new Uint8Array(size);let offset=0;for(const c of chunks){bytes.set(c,offset);offset+=c.byteLength;}
  try{return JSON.parse(new TextDecoder().decode(bytes));}catch{throw new Error('bad_request');}
}
export default {async fetch(req,env) {
  const path=new URL(req.url).pathname;
  const h=new Headers({'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Vary':'Origin'});
  const origin=req.headers.get('Origin');
  if(origin===ORIGIN) {h.set('Access-Control-Allow-Origin',ORIGIN);h.set('Access-Control-Allow-Credentials','true');}
  const out=(status,data)=>new Response(JSON.stringify(data),{status,headers:h});
  try {
    if(path==='/health' && req.method==='GET'){
      const r=await upstream(env,'/auth/v1/settings');
      return out(r.ok?200:503,{ok:r.ok,service:'duolearn-api',supabase:r.ok});
    }
    if(origin!==ORIGIN)return out(403,{error:'Origin not allowed'});
    if(req.method==='OPTIONS'){
      h.set('Access-Control-Allow-Methods','GET, POST, OPTIONS');
      h.set('Access-Control-Allow-Headers','Content-Type');
      h.set('Access-Control-Max-Age','600');
      return new Response(null,{status:204,headers:h});
    }
    if(path==='/auth/resend'){
      if(req.method!=='POST')return out(405,{error:'Method not allowed'});
      const b=await readBody(req);
      const email=typeof b?.email==='string'?b.email.trim():'';
      if(email.length>254||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))return out(400,{error:'Enter a valid email address.'});
      const r=await upstream(env,'/auth/v1/resend?redirect_to='+encodeURIComponent(ORIGIN+'/'),{method:'POST',body:{type:'signup',email}});
      if(r.status===429)return out(429,{error:'Please wait before requesting another verification email.'});
      if(r.status>=500)return out(503,{error:'Email service temporarily unavailable. Try again later.'});
      // Do not leak whether an account exists or is already confirmed.
      return out(200,{message:'If your account still needs verification, check your inbox for a new link. If you have already verified your email, try logging in.'});
    }
    if(path==='/auth/login' || path==='/auth/signup'){
      if(req.method!=='POST')return out(405,{error:'Method not allowed'});
      const b=await readBody(req);
      const email=typeof b?.email==='string'?b.email.trim():'';
      const password=typeof b?.password==='string'?b.password:'';
      if(email.length>254||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||password.length<1||password.length>128)return out(400,{error:'Enter a valid email and password.'});
      const signup=path.endsWith('signup');
      if(signup&&password.length<12)return out(400,{error:'Choose a password with at least 12 characters.'});
      const r=await upstream(env,signup?'/auth/v1/signup?redirect_to='+encodeURIComponent(ORIGIN+'/'):'/auth/v1/token?grant_type=password',{method:'POST',body:{email,password}});
      if(!r.ok){
        if(r.status===429)return out(429,{error:'Too many attempts. Try again later.'});
        if(r.status>=500)return out(503,{error:'Authentication temporarily unavailable.'});
        return out(400,{error:signup?'Registration unavailable. Check your email address and try again later.':'Incorrect email/password or email not confirmed.'});
      }
      if(signup)return out(200,{message:'If registration succeeded, check your email to confirm your account, then sign in.'});
      if(!r.data?.user?.email_confirmed_at)return out(403,{error:'Confirm your email before signing in.'});
      setSession(h,r.data);
      return out(200,{user:userView(r.data.user),lessons:[]});
    }
    if(path==='/auth/logout'&&req.method==='POST'){
      const s=await current(req,env,h);
      if(s){const r=await upstream(env,'/auth/v1/logout?scope=local',{method:'POST',token:s.token});if(!r.ok&&r.status!==401&&r.status!==403)throw new Error('Logout unavailable');}
      clearSession(h);return out(200,{ok:true});
    }
    if(path==='/auth/session'&&req.method==='GET'){
      const s=await current(req,env,h);
      if(!s)return out(200,{user:null,lessons:[]});
      if(!s.user.email_confirmed_at){clearSession(h);return out(200,{user:null,lessons:[]});}
      return out(200,{user:userView(s.user),lessons:await progress(env,s)});
    }
    if(path==='/progress'&&(req.method==='GET'||req.method==='POST')){
      const s=await current(req,env,h);
      if(!s||!s.user.email_confirmed_at)return out(401,{error:'Sign in first.'});
      if(req.method==='POST'){
        const b=await readBody(req);
        if(b?.userId!==s.user.id)return out(409,{error:'Your session changed. Reload the page.'});
        if(!Array.isArray(b?.lessons)||b.lessons.length>100||b.lessons.some(n=>!Number.isInteger(n)||n<1||n>10000))return out(400,{error:'Invalid lesson progress.'});
        if(b.lessons.length){
          const rows=[...new Set(b.lessons)].map(lesson_id=>({user_id:s.user.id,lesson_id}));
          const r=await upstream(env,'/rest/v1/lesson_progress?on_conflict=user_id,lesson_id',{method:'POST',token:s.token,body:rows,prefer:'resolution=ignore-duplicates,return=minimal'});
          if(!r.ok)throw new Error('Progress save failed');
        }
      }
      return out(200,{user:userView(s.user),lessons:await progress(env,s)});
    }
    return out(404,{error:'Not found'});
  } catch(e) {
    if(e.message==='bad_request')return out(400,{error:'Invalid request'});
    return out(503,{error:'Service temporarily unavailable. Please try again.'});
  }
}};