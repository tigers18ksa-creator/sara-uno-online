import {randomBytes,randomInt} from 'node:crypto';
export const ladders={3:22,15:36,30:51,41:81,65:84,66:95};
export const snakes={37:4,34:7,49:12,64:44,79:42,93:73,98:78};
export const specials={5:'jump',10:'shield',19:'trap',24:'extra',31:'swap',38:'freeze',46:'shield',53:'jump',58:'trap',68:'extra',75:'swap',85:'freeze',90:'shield',96:'jump'};
const events=[{type:'ladder',from:21,to:39,label:'🪜 انفتح طريق سري'},{type:'snake',from:67,to:47,label:'🐍 ظهر ثعبان غاضب'},{type:'ladder',from:54,to:74,label:'✨ سلم مفاجئ'},{type:'snake',from:89,to:69,label:'⚠️ فخ الثعبان'}];
const id=()=>randomBytes(16).toString('hex'),name=x=>typeof x==='string'?x.trim().slice(0,24):'',avatar=x=>typeof x==='string'&&x.length<160000&&(/^(data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/=]+|emoji:.{1,16})$/u.test(x)||/^https:\/\/[^\s<>"']+$/.test(x))?x:'';
export function installSnakesPro(io,gate){
const ns=io.of('/snakes-pro'),rooms=new Map(),TTL=7200000;
const active=g=>g.players.some(p=>p.sid)||g.watchers.size;
const pub=g=>({id:g.id,host:g.players[0]?.name||'',count:g.players.length,target:g.target,phase:g.phase,viewers:g.watchers.size,solo:g.solo});
function list(s){(s||ns).emit('rooms',[...rooms.values()].filter(active).map(pub))}
function view(g,i){return {...pub(g),you:i,players:g.players.map(p=>({name:p.name,avatar:p.avatar,bot:p.bot,pos:p.pos,shield:p.shield,frozen:p.frozen,connected:!!p.sid||p.bot})),turn:g.turn,last:g.last,event:g.event,seq:g.seq,deadline:g.deadline||0,winner:g.winner,chat:g.chat,watchNames:[...g.watchers].map(s=>ns.sockets.get(s)?.data.name||'مشاهد')}}
function send(g){g.players.forEach((p,i)=>{if(p.sid)ns.to(p.sid).emit('state',view(g,i))});for(const s of g.watchers)ns.to(s).emit('state',view(g,-1));list()}
function stop(g){clearTimeout(g.timer);g.timer=null;g.deadline=0}
function later(g,fn,ms){stop(g);g.deadline=Date.now()+ms;g.timer=setTimeout(()=>{if(rooms.has(g.id))fn()},ms)}
function expire(g){clearTimeout(g.expire);if(!active(g)){g.expire=setTimeout(()=>{if(!active(g)){stop(g);rooms.delete(g.id);list()}},TTL);g.expire.unref?.()}}
const get=s=>rooms.get(s.data.room),seat=(g,s)=>g.players.findIndex(p=>p.sid===s.id);
function check(s){if(!gate.enabled){s.emit('err','الألعاب مغلقة حاليًا');return false}if(!s.data.name){s.emit('err','اكتب اسمك أولًا');return false}return true}
function player(s){let p={sid:s.id,token:id(),name:s.data.name,avatar:s.data.avatar,bot:false,pos:0,shield:false,frozen:0};s.emit('token',p.token);return p}
function bot(i){return {sid:null,token:null,name:'الكمبيوتر '+i,avatar:'emoji:🤖',bot:true,pos:0,shield:false,frozen:0}}
function prepare(g){stop(g);g.players.forEach(p=>{p.pos=0;p.shield=false;p.frozen=0});g.turn=0;g.last=null;g.event=null;g.winner=null;g.moves=0;g.seq++;g.phase='play';schedule(g);send(g)}
function schedule(g){stop(g);if(g.phase!=='play')return;let p=g.players[g.turn];if(!p)return;if(!g.players.some(q=>q.sid&&!q.bot))return;if(g.solo&&!p.bot)return;later(g,()=>{if(!gate.enabled){schedule(g);return}roll(g,g.turn)},p.bot?950:30000)}
function advance(g,extra){if(!extra)g.turn=(g.turn+1)%g.players.length;let n=0;while(g.players[g.turn].frozen&&n<g.players.length){g.players[g.turn].frozen--;g.turn=(g.turn+1)%g.players.length;n++}g.phase='play';schedule(g);send(g)}
function roll(g,i){if(g.phase!=='play'||g.turn!==i)return;stop(g);let p=g.players[i],dice=randomInt(1,7),from=p.pos,landing=from+dice<=100?from+dice:from,to=landing,kind='normal',label='🎲 '+p.name+' رمى '+dice,other=null,extra=false;g.moves++;
if(g.event&&g.event.until<g.moves)g.event=null;
if(g.moves%5===0){const e=events[randomInt(events.length)];g.event={...e,until:g.moves+4}}
if(landing!==from){const ev=g.event?.from===landing?g.event:null;const up=ev?.type==='ladder'?ev.to:ladders[landing],down=ev?.type==='snake'?ev.to:snakes[landing];if(up){to=up;kind='ladder';label='🪜 '+p.name+' صعد إلى '+to}else if(down){if(p.shield){p.shield=false;kind='shield';label='🛡 الدرع حماك من الثعبان'}else{to=down;kind='snake';label='🐍 '+p.name+' نزل إلى '+to}}else switch(specials[landing]){case 'jump':to=Math.min(100,landing+4);kind='jump';label='🚀 قفزة أربع خانات';break;case 'trap':to=Math.max(1,landing-4);kind='trap';label='💥 فخ! رجوع أربع خانات';break;case 'shield':p.shield=true;kind='shield';label='🛡 درع يحميك من ثعبان واحد';break;case 'extra':extra=true;kind='extra';label='🎲 رمية إضافية!';break;case 'swap':{let j=g.players.map((q,j)=>({q,j})).filter(x=>x.j!==i).sort((a,b)=>b.q.pos-a.q.pos)[0]?.j;if(j!==undefined){other={seat:j,from:g.players[j].pos,to:landing};to=other.from;g.players[j].pos=landing;kind='swap';label='🔄 تبديل مع '+g.players[j].name}break}case 'freeze':{let j=(i+1)%g.players.length;g.players[j].frozen=1;kind='freeze';label='❄️ '+g.players[j].name+' يفوّت دورًا';break}}}else label='🎲 تحتاج رقمًا مناسبًا للوصول إلى 100';
p.pos=to;g.seq++;g.last={seq:g.seq,seat:i,dice,from,landing,to,kind,label,other};g.phase='moving';let won=to===100;
const ms=1250+Math.abs(landing-from)*245+(kind==='normal'||kind==='ladder'?0:1500)+(kind==='trap'?Math.abs(landing-to)*420+480:kind==='ladder'?3700:kind==='snake'?2500:kind==='jump'?1950:to!==landing?1100:kind!=='normal'?700:0)+500;
later(g,()=>{if(won){g.winner=p.name;g.phase='finished';stop(g);send(g)}else advance(g,extra)},ms);send(g)}
function leave(s,explicit){let g=get(s);if(!g)return;let i=seat(g,s);s.data.room=null;g.watchers.delete(s.id);if(i>=0){let p=g.players[i];if(explicit&&g.phase==='waiting')g.players.splice(i,1);else{p.sid=null;if(explicit){p.bot=true;p.token=null}}}
if(!g.players.some(p=>!p.bot)){stop(g);clearTimeout(g.expire);rooms.delete(g.id);list();return}expire(g);if(g.phase==='play'&&(!g.players.some(q=>q.sid&&!q.bot)||explicit&&i===g.turn))schedule(g);send(g)}
function create(s,target,solo){if(!check(s))return;if(rooms.size>=60)return s.emit('err','الردهة ممتلئة');leave(s,true);let g={id:id().slice(0,10),target,solo,players:[player(s)],watchers:new Set(),turn:0,phase:'waiting',last:null,event:null,seq:0,chat:[],winner:null};rooms.set(g.id,g);s.data.room=g.id;if(solo){for(let j=1;j<target;j++)g.players.push(bot(j));prepare(g)}else send(g)}
ns.on('connection',s=>{
list(s);s.on('enter',({name:n,avatar:a,token:t}={})=>{s.data.name=name(n);s.data.avatar=avatar(a);if(!check(s))return;if(typeof t==='string'&&t.length===32){for(let g of rooms.values()){let p=g.players.find(p=>p.token===t&&!p.bot);if(p){if(get(s)&&get(s)!==g)leave(s,false);let old=ns.sockets.get(p.sid);if(old&&old!==s){old.data.room=null;old.emit('sessionMoved')}p.sid=s.id;s.data.room=g.id;clearTimeout(g.expire);if(g.phase==='play'&&!g.timer)schedule(g);send(g);return}}s.emit('missing')}list(s)});
s.on('create',({target,solo}={})=>create(s,[2,3,4].includes(Number(target))?Number(target):2,solo===true));
s.on('join',({id:rid,watch}={})=>{if(!check(s))return;let g=rooms.get(rid);if(!g)return s.emit('err','الطاولة غير موجودة');if(get(s)===g)return;if(!watch&&(g.phase!=='waiting'||g.players.length>=g.target))return s.emit('err','الطاولة مكتملة');leave(s,true);s.data.room=g.id;clearTimeout(g.expire);if(watch)g.watchers.add(s.id);else g.players.push(player(s));if(g.phase==='waiting'&&g.players.length===g.target)prepare(g);else send(g)});
s.on('sync',()=>{let g=get(s);if(g)s.emit('state',view(g,seat(g,s)));else s.emit('missing')});
s.on('roll',()=>{let g=get(s);if(check(s)&&g&&seat(g,s)===g.turn)roll(g,g.turn)});
s.on('restart',()=>{let g=get(s);if(check(s)&&g&&seat(g,s)>=0&&g.phase==='finished')prepare(g)});
s.on('chat',m=>{let g=get(s);if(!check(s)||!g||typeof m!=='string'||Date.now()-(s.data.last||0)<650)return;m=m.trim().slice(0,250);if(!m)return;s.data.last=Date.now();g.chat.push({name:s.data.name,text:m});g.chat=g.chat.slice(-40);send(g)});
s.on('leave',()=>{leave(s,true);s.emit('left')});s.on('disconnect',()=>leave(s,false));
});
}
