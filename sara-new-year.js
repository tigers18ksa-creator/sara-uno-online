import {createHash} from 'node:crypto';

// Midnight in Makkah / Asia/Riyadh: 2026-12-31 21:00 UTC.
export const SARA_NEW_YEAR_AT = Date.parse('2027-01-01T00:00:00+03:00');
const FROM = '__sara_2027_celebration__';
const SETTINGS = '__sara_2027_settings__';
const SETTING_ID = 'sara-2027-party-setting';
export const newYearMemberKey = name => createHash('sha256').update(String(name||'').normalize('NFKC').trim().replace(/\s+/g,' ').toLocaleLowerCase('ar')).digest('hex');

export function installSaraNewYear({io,store,users,now=Date.now}) {
  const authenticated = new Map();
  const seen = new Set();
  const pending = new Map();
  let enabled=false, ready=false, settingExists=false, loading=null, retryAfter=0, settingQueue=Promise.resolve();
  const error = err => console.warn('New Year celebration unavailable:',String(err?.message||err));
  const member = socket => {
    const token=authenticated.get(socket.id);
    const u=token&&users.get(token);
    return u?.sid===socket.id&&socket.connected ? u : null;
  };
  const state=()=>({enabled:ready&&enabled,ready,at:SARA_NEW_YEAR_AT,now:now()});
  const send=socket=>{if(member(socket)) socket.emit('sara2027State',state())};
  const broadcast=()=>{for(const socket of io.sockets.sockets.values())send(socket)};
  function makeRow(id,to,text){
    return {id,from:FROM,to,name:'Celebration 2027',text,image:'',video:'',color:'#000000',time:now()};
  }
  function load(){
    if(ready)return Promise.resolve(true);
    if(loading)return loading;
    if(now()<retryAfter)return Promise.resolve(false);
    loading=(async()=>{
      try{
        const rows=await store('private',{sender:FROM,other:SETTINGS});
        if(!Array.isArray(rows))throw Error('Invalid setting response');
        const row=rows.find(r=>r.id===SETTING_ID&&r.from===FROM&&r.to===SETTINGS);
        settingExists=!!row;
        enabled=!row||row.text==='enabled';
        ready=true;broadcast();return true;
      }catch(e){error(e);retryAfter=now()+15000;return false}
      finally{loading=null}
    })();
    return loading;
  }
  async function claim(socket){
    const u=member(socket);
    if(!u||!ready||!enabled||now()<SARA_NEW_YEAR_AT)return {ok:false,retry:true};
    const key=newYearMemberKey(u.name);
    if(seen.has(key))return {ok:true,show:false};
    // Serialize claims for the same normalized member name, including other devices.
    if(pending.has(key)){
      await pending.get(key);
      return {ok:seen.has(key),show:false,retry:!seen.has(key)};
    }
    const task=(async()=>{
      const to='__sara_2027_seen_'+key+'__';
      const id='sara-2027-seen-'+key;
      const rows=await store('private',{sender:FROM,other:to});
      if(!Array.isArray(rows))throw Error('Invalid seen response');
      if(rows.some(r=>r.id===id&&r.from===FROM&&r.to===to)){
        seen.add(key);return {ok:true,show:false};
      }
      const current=member(socket);
      if(!current||newYearMemberKey(current.name)!==key||!enabled||!ready||now()<SARA_NEW_YEAR_AT)return {ok:false,retry:true};
      // Save first: a refresh/reconnect never causes a second greeting.
      await store('add',{message:makeRow(id,to,'seen')});
      seen.add(key);
      return {ok:true,show:enabled&&!!member(socket),name:String(current.name).slice(0,24)};
    })().catch(e=>{error(e);return {ok:false,retry:true}}).finally(()=>pending.delete(key));
    pending.set(key,task);
    return task;
  }
  io.on('connection',socket=>{
    socket.on('disconnect',()=>authenticated.delete(socket.id));
    socket.on('sara2027Sync',()=>{if(!member(socket))return;send(socket);void load()});
    socket.on('sara2027Claim',(_payload,ack)=>{
      if(typeof ack!=='function')return;
      void claim(socket).then(ack).catch(e=>{error(e);ack({ok:false,retry:true})});
    });
    socket.on('sara2027Set',(data,ack)=>{
      if(typeof ack!=='function')return;
      const u=member(socket);
      if(!u||!(u.owner||u.primary)||typeof data?.enabled!=='boolean')return ack({ok:false});
      const task=settingQueue.then(async()=>{
        const current=member(socket);
        if(!current||!(current.owner||current.primary)||!await load())return {ok:false};
        const next=data.enabled,text=next?'enabled':'disabled';
        if(settingExists)await store('edit',{id:SETTING_ID,text});
        else {await store('add',{message:makeRow(SETTING_ID,SETTINGS,text)});settingExists=true}
        enabled=next;broadcast();return {ok:true};
      });
      settingQueue=task.catch(error);
      void task.then(ack).catch(e=>{error(e);ack({ok:false})});
    });
  });
  // Independent of the existing login, message and video code paths.
  function entered(socket,u){
    if(!socket.connected||!u||u.sid!==socket.id)return;
    authenticated.set(socket.id,u.id);
    send(socket);void load();
  }
  function midnight(){
    const delay=SARA_NEW_YEAR_AT-now();
    if(delay<=0){broadcast();return}
    const timer=setTimeout(midnight,Math.min(delay,2147483647));
    timer.unref?.();
  }
  midnight();
  void load();
  return {entered};
}
