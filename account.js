(() => {
  const {t,accountMessage}=window.duolearnI18n||{t:s=>s,accountMessage:s=>s};
  const API='https://api.duolearn.org';
  const form=document.getElementById('account-form');
  const status=document.getElementById('account-status');
  const dialog=document.getElementById('auth-dialog');
  const feedback=document.getElementById('auth-feedback');
  const resend=document.getElementById('auth-resend');
  const nav=document.getElementById('bottom-nav');
  const header=document.getElementById('site-header');
  const submit=document.getElementById('auth-submit');
  const passwordInput=document.getElementById('account-password');
  let mode='login';
  function chooseMode(next){
    mode=next==='signup'?'signup':'login';
    const signup=mode==='signup';
    document.getElementById('auth-title').textContent=t(signup?'Create your account':'Welcome back!');
    document.getElementById('auth-intro').textContent=t(signup?'Save your lessons and learn across devices.':'Sign in to pick up where you left off.');
    submit.textContent=t(signup?'Create account':'Log in');
    submit.value=mode;
    passwordInput.autocomplete=signup?'new-password':'current-password';
    passwordInput.minLength=signup?12:1;
    passwordInput.value='';
    document.getElementById('auth-password-hint').hidden=!signup;
    document.getElementById('auth-switch-label').textContent=t(signup?'Already have an account?':'New to DuoLearn?');
    document.getElementById('auth-switch').textContent=t(signup?'Log in':'Sign up');
    feedback.hidden=true;
    feedback.textContent='';
  }
  function openAuth(next){
    if(user||busy)return;
    chooseMode(next);
    if(!dialog.open)dialog.showModal();
    document.getElementById('account-email').focus();
    if(confirmationNotice){feedback.textContent=t(confirmationNotice);feedback.hidden=false;}
  }
  document.querySelectorAll('[data-auth-open]').forEach(button=>button.addEventListener('click',()=>openAuth(button.dataset.authOpen)));
  document.getElementById('auth-close').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('close',()=>{passwordInput.value='';});
  document.getElementById('auth-switch').addEventListener('click',()=>{if(!busy)chooseMode(mode==='signup'?'login':'signup');});
  document.getElementById('header-account').addEventListener('click',()=>nav.querySelector('[data-page="settings"]').click());
  function showHeader(){header.hidden=nav.hidden;}
  new MutationObserver(showHeader).observe(nav,{attributes:true,attributeFilter:['hidden']});
  showHeader();
  const signedIn=document.getElementById('account-signed-in');
  const emailLabel=document.getElementById('account-email-label');
  const importButton=document.getElementById('account-import');
  const retry=document.getElementById('account-retry');
  const logout=document.getElementById('account-logout');
  const buttonList=[...form.querySelectorAll('button'),resend,document.getElementById('auth-switch'),importButton,retry,logout];
  let user=null, lessons=new Set(), pending=new Set(), busy=false, queue=Promise.resolve();
  const valid=n=>Number.isInteger(n)&&n>=1&&n<=10000;
  const tell=(message)=>{status.textContent=t(message);if(dialog.open){feedback.textContent=t(message);feedback.hidden=false;}};
  const pendingKey=()=>user?'duolearn_pending_'+user.id:null;
  function persist(){try{const key=pendingKey();if(key)localStorage.setItem(key,JSON.stringify([...pending]));}catch{}}
  function guestLessons(){const a=[];try{for(let n=1;n<=11;n++)if(localStorage.getItem('duolearn_lesson'+n+'_done')==='true')a.push(n);}catch{}return a;}
  async function request(path,body) {
    const controller=new AbortController();
    const timeout=setTimeout(()=>controller.abort(),10000);
    try{
      const response=await fetch(API+path,{method:body===undefined?'GET':'POST',credentials:'include',cache:'no-store',signal:controller.signal,headers:body===undefined?{}:{'Content-Type':'application/json'},body:body===undefined?undefined:JSON.stringify(body)});
      const data=await response.json();
      if(!response.ok)throw new Error(data.error||'Account service unavailable.');
      return data;
    }finally{clearTimeout(timeout);}
  }
  function display(){
    document.getElementById('header-guest').hidden=!!user;
    document.getElementById('header-account').hidden=!user;
    document.getElementById('settings-guest').hidden=!!user;
    signedIn.hidden=!user;
    emailLabel.textContent=user?.email||'';
    retry.hidden=!user;
    importButton.hidden=!user||guestLessons().length===0;
  }
  async function sync(){
    if(!user)return;
    const id=user.id;
    const sending=[...pending];
    const data=await request('/progress',{userId:id,lessons:sending});
    if(data.user?.id!==id)throw new Error('Your session changed. Reload the page.');
    sending.forEach(n=>pending.delete(n));
    data.lessons.filter(valid).forEach(n=>lessons.add(n));
    persist();
    tell('Progress saved to your account.');
    window.dispatchEvent(new Event('duolearn-progress'));
  }
  function enqueueSync(){
    queue=queue.catch(()=>{}).then(sync).catch(()=>{tell('Progress has not synced yet. Select Retry sync in Settings.');});
    return queue;
  }
  const account={
    get user(){return user;},
    hasLesson:n=>user?lessons.has(n):guestLessons().includes(n),
    complete(n){if(user&&valid(n)){lessons.add(n);pending.add(n);persist();enqueueSync();}else{try{localStorage.setItem('duolearn_lesson'+n+'_done','true');}catch{}}},
    ready:null
  };
  window.duolearnAccount=account;
  // Confirmation links may contain a Supabase session in the URL fragment.
  // Never store or use these tokens; confirmation is followed by explicit login.
  let confirmationNotice='';
  const fragment=new URLSearchParams(location.hash.slice(1));
  const query=new URLSearchParams(location.search);
  const errorCode=fragment.get('error_code')||query.get('error_code');
  if(errorCode||fragment.has('error')||query.has('error')){
    confirmationNotice=errorCode==='otp_expired'?'This verification link has expired or was already used. Try logging in first, or request a new link.':'Email verification could not be completed. Try logging in or request a new link.';
  }else if(fragment.get('type')==='signup'&&fragment.has('access_token')){
    confirmationNotice='Email confirmed! You can now log in.';
  }
  if(confirmationNotice||fragment.has('access_token')||fragment.has('refresh_token')||fragment.has('error_description')){
    for(const key of ['error','error_code','error_description','access_token','refresh_token','token_hash','type'])query.delete(key);
    const remaining=query.toString();
    history.replaceState(null,'',location.pathname+(remaining?'?'+remaining:''));
  }
  async function init(){
    try{
      const data=await request('/auth/session');
      user=data.user;
      if(user){
        lessons=new Set(data.lessons.filter(valid));
        try{pending=new Set(JSON.parse(localStorage.getItem(pendingKey())||'[]').filter(valid));}catch{pending=new Set();}
        pending.forEach(n=>lessons.add(n));
        tell('Signed in. Your completed lessons are synced.');
        if(pending.size)enqueueSync();
      }else tell(confirmationNotice||'Continue as a guest or sign in to sync your lessons.');
    }catch{tell('Account service unavailable. Guest learning is still available.');}
    finally{display();document.getElementById('account-loading').hidden=true;if(confirmationNotice&&!user){const notice=document.getElementById('verification-notice');notice.textContent=t(confirmationNotice);notice.hidden=false;}}
  }
  account.ready=init();
  async function action(fn){
    if(busy)return;busy=true;buttonList.forEach(b=>b.disabled=true);
    try{await fn();}catch(e){tell(accountMessage(e.name==='AbortError'?'Connection timed out. Try again.':e.message||'Something went wrong.'));}
    finally{busy=false;buttonList.forEach(b=>b.disabled=false);}
  }
  form.addEventListener('submit',e=>{
    e.preventDefault();
    const signup=mode==='signup';
    action(async()=>{
      await account.ready;
      if(user)return;
      const email=document.getElementById('account-email').value.trim();
      const pwd=document.getElementById('account-password');
      const password=pwd.value;pwd.value='';
      const data=await request(signup?'/auth/signup':'/auth/login',{email,password});
      if(signup){tell(accountMessage(data.message,'Kontot har skapats. Du kan nu försöka logga in.'));return;}
      location.reload();
    });
  });
  resend.addEventListener('click',()=>action(async()=>{
    await account.ready;if(user)return;
    const emailInput=document.getElementById('account-email');
    if(!emailInput.reportValidity())return;
    const data=await request('/auth/resend',{email:emailInput.value.trim()});
    confirmationNotice='';tell(accountMessage(data.message,'Om adressen är registrerad har ett nytt verifieringsmejl begärts.'));
  }));
  logout.addEventListener('click',()=>action(async()=>{await queue;await request('/auth/logout',{});location.reload();}));
  retry.addEventListener('click',()=>action(async()=>{await enqueueSync();}));
  importButton.addEventListener('click',()=>action(async()=>{guestLessons().forEach(n=>{lessons.add(n);pending.add(n);});persist();window.dispatchEvent(new Event('duolearn-progress'));await enqueueSync();}));
})();