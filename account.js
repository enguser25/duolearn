(() => {
  const API='https://api.duolearn.org';
  const form=document.getElementById('account-form');
  const status=document.getElementById('account-status');
  const signedIn=document.getElementById('account-signed-in');
  const emailLabel=document.getElementById('account-email-label');
  const importButton=document.getElementById('account-import');
  const retry=document.getElementById('account-retry');
  const logout=document.getElementById('account-logout');
  const buttonList=[...form.querySelectorAll('button'),importButton,retry,logout];
  let user=null, lessons=new Set(), pending=new Set(), busy=false, queue=Promise.resolve();
  const valid=n=>Number.isInteger(n)&&n>=1&&n<=10000;
  const tell=(message)=>{status.textContent=message;};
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
    form.hidden=!!user;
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
  let confirmed=false;
  const fragment=new URLSearchParams(location.hash.slice(1));
  if(fragment.has('access_token')||fragment.has('refresh_token')||fragment.has('error_description')){
    confirmed=fragment.get('type')==='signup'&&!fragment.has('error');
    history.replaceState(null,'',location.pathname+location.search);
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
      }else tell(confirmed?'Email confirmed. You can now sign in.':'Continue as a guest or sign in to sync your lessons.');
    }catch{tell('Account service unavailable. Guest learning is still available.');}
    finally{display();document.getElementById('account-loading').hidden=true;}
  }
  account.ready=init();
  async function action(fn){
    if(busy)return;busy=true;buttonList.forEach(b=>b.disabled=true);
    try{await fn();}catch(e){tell(e.name==='AbortError'?'Connection timed out. Try again.':e.message||'Something went wrong.');}
    finally{busy=false;buttonList.forEach(b=>b.disabled=false);}
  }
  form.addEventListener('submit',e=>{
    e.preventDefault();
    const signup=e.submitter?.value==='signup';
    action(async()=>{
      await account.ready;
      if(user)return;
      const email=document.getElementById('account-email').value.trim();
      const pwd=document.getElementById('account-password');
      const password=pwd.value;pwd.value='';
      const data=await request(signup?'/auth/signup':'/auth/login',{email,password});
      if(signup){tell(data.message);return;}
      location.reload();
    });
  });
  logout.addEventListener('click',()=>action(async()=>{await queue;await request('/auth/logout',{});location.reload();}));
  retry.addEventListener('click',()=>action(async()=>{await enqueueSync();}));
  importButton.addEventListener('click',()=>action(async()=>{guestLessons().forEach(n=>{lessons.add(n);pending.add(n);});persist();window.dispatchEvent(new Event('duolearn-progress'));await enqueueSync();}));
})();