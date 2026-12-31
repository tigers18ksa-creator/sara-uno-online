import {createHash} from 'node:crypto';

// Midnight in Makkah / Asia/Riyadh: 2026-12-31 21:00 UTC.
export const SARA_NEW_YEAR_AT = Date.parse('2027-01-01T00:00:00+03:00');
const FROM = '__sara_2027_celebration__';
export const newYearMemberKey = name => createHash('sha256').update(String(name||'').normalize('NFKC').trim().replace(/\s+/g,' ').toLocaleLowerCase('ar')).digest('hex');

export function installSaraNewYear({io,store,users,now=Date.now}) {
  const authenticated = new Map();
  const seen = new Set();
  const pending = new Map();
  const error = err => console.warn('New Year celebration unavailable:',String(err?.message||err));
  const member = socket => {
    const token=authenticated.get(socket.id);
    const u=token&&users.get(token);
    return u?.sid===socket.id&&socket.connected ? u : null;
  };
  // The celebration is automatic; it cannot be disabled by an old client.
  const state=()=>({enabled:true,ready:true,at:SARA_NEW_YEAR_AT,now:now()});
  const send=socket=>{if(member(socket)) socket.emit('sara2027State',state())};
  const broadcast=()=>{for(const socket of io.sockets.sockets.values())send(socket)};
  function makeRow(id,to,text){
    return {id,from:FROM,to,name:'Celebration 2027',text,image:'',video:'',color:'#000000',time:now()};
  }
  async function claim(socket){
    const u=member(socket);
    if(!u||now()<SARA_NEW_YEAR_AT)return {ok:false,retry:true};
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
      if(!current||newYearMemberKey(current.name)!==key||now()<SARA_NEW_YEAR_AT)return {ok:false,retry:true};
      // Save first: a refresh/reconnect never causes a second greeting.
      await store('add',{message:makeRow(id,to,'seen')});
      seen.add(key);
      return {ok:true,show:!!member(socket),name:String(current.name).slice(0,24)};
    })().catch(e=>{error(e);return {ok:false,retry:true}}).finally(()=>pending.delete(key));
    pending.set(key,task);
    return task;
  }
  io.on('connection',socket=>{
    socket.on('disconnect',()=>authenticated.delete(socket.id));
    socket.on('sara2027Sync',()=>send(socket));
    socket.on('sara2027Claim',(_payload,ack)=>{
      if(typeof ack!=='function')return;
      void claim(socket).then(ack).catch(e=>{error(e);ack({ok:false,retry:true})});
    });
    // Respond to a previously cached owner control without letting it hide the celebration.
    socket.on('sara2027Set',(_data,ack)=>{
      if(typeof ack==='function')ack({ok:false,automatic:true});
      send(socket);
    });
  });
  // Independent of the existing login, message and video code paths.
  function entered(socket,u){
    if(!socket.connected||!u||u.sid!==socket.id)return;
    authenticated.set(socket.id,u.id);
    send(socket);
  }
  function midnight(){
    const delay=SARA_NEW_YEAR_AT-now();
    if(delay<=0){broadcast();return}
    const timer=setTimeout(midnight,Math.min(delay,2147483647));
    timer.unref?.();
  }
  midnight();
  return {entered};
}
