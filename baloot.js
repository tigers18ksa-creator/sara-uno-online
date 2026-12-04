import {randomBytes,randomInt} from 'node:crypto';
const suits=['S','H','D','C'],ranks=['7','8','9','J','Q','K','0','A'],normal=ranks,trump=['7','8','Q','K','0','A','9','J'],values={7:0,8:0,9:0,J:2,Q:3,K:4,0:10,A:11};
const uid=()=>randomBytes(8).toString('hex'), next=i=>(i+1)%4;
const clean=x=>typeof x==='string'?x.trim().slice(0,24):'';
const avatar=x=>typeof x==='string'&&x.length<120000&&(/^(data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+|emoji:.{1,16})$/u.test(x)||/^https:\/\/[^\s<>"']+$/.test(x))?x:'';
function deck(){let d=suits.flatMap(s=>ranks.map(r=>r+s));for(let i=d.length-1;i>0;i--){let j=randomInt(i+1);[d[i],d[j]]=[d[j],d[i]]}return d}
function power(c,t,l){return c[1]===t?20+trump.indexOf(c[0]):c[1]===l?normal.indexOf(c[0]):-1}
function win(a,t){return a.reduce((x,y)=>power(y.card,t,a[0].card[1])>power(x.card,t,a[0].card[1])?y:x)}
function legal(g,i){let h=g.hands[i];if(!g.trick.length)return h;let l=g.trick[0].card[1],t=g.trump,f=h.filter(c=>c[1]===l),w=win(g.trick,t);if(f.length){if(l===t){let z=f.filter(c=>power(c,t,l)>power(w.card,t,l));if(z.length)return z}return f}if(!t||w.seat%2===i%2)return h;let a=h.filter(c=>c[1]===t);if(w.card[1]===t){let z=a.filter(c=>power(c,t,l)>power(w.card,t,l));return z.length?z:h}return a.length?a:h}
function pts(c,t){return c[1]===t&&c[0]==='J'?20:c[1]===t&&c[0]==='9'?14:values[c[0]]}
// Projects use the announcement order, not trick-taking order.
const seq='7890JQKA';
function projects(h,mode,trump){
 const out=[];
 function add(name,cards,weight,rank,points){out.push({id:cards.join('-')+':'+name,name,cards,weight,rank,points})}
 for(const suit of suits){let run=[];const flush=()=>{if(run.length>=3){let n=run.length;add(n>=5?'مية':n===4?'خمسين':'سرا',run,n>=5?4:n===4?2:1,seq.indexOf(run[n-1][0]),(n>=5?10:n===4?5:2)*(mode==='sun'?2:1))}run=[]};for(const r of seq){let c=r+suit;if(h.includes(c))run.push(c);else flush()}flush()}
 for(const r of '0JQKA'){let cards=suits.map(t=>r+t);if(cards.every(c=>h.includes(c)))add(r==='A'&&mode==='sun'?'أربعمية':'مية',cards,r==='A'&&mode==='sun'?5:3,seq.indexOf(r),r==='A'&&mode==='sun'?40:mode==='sun'?20:10)}
 if(mode==='hokm'&&h.includes('K'+trump)&&h.includes('Q'+trump))add('بلوت',['K'+trump,'Q'+trump],0,0,2);
 return out.sort((a,b)=>b.weight-a.weight||b.rank-a.rank);
}
function selectProjects(options,ids){
 if(!Array.isArray(ids)||ids.length>options.length||new Set(ids).size!==ids.length)return null;
 let chosen=ids.map(id=>options.find(p=>p.id===id));if(chosen.some(p=>!p))return null;
 let used=new Set();for(const p of chosen.filter(p=>p.weight)){if(p.cards.some(c=>used.has(c)))return null;p.cards.forEach(c=>used.add(c))}
 if(chosen.some(p=>p.name==='بلوت')&&chosen.some(p=>p.weight===3&&['K','Q'].includes(p.cards[0][0])))return null;
 return chosen;
}
function autoProjects(options){let ids=[];for(const p of options)if(selectProjects(options,[...ids,p.id]))ids.push(p.id);return selectProjects(options,ids)}
function projectResult(g){
 const all=(g.declared||[]).flatMap((ps,seat)=>(ps||[]).filter(p=>p.weight).map(p=>({...p,seat})));
 all.sort((a,b)=>b.weight-a.weight||b.rank-a.rank||((a.seat-g.dealer+3)%4)-((b.seat-g.dealer+3)%4));
 const team=all.length?all[0].seat%2:null,winning=all.filter(p=>p.seat%2===team),bonus=[0,0],baloot=[0,0];
 for(const p of winning)bonus[p.seat%2]+=p.points;
 for(let i=0;i<4;i++){const ps=g.declared?.[i]||[],valid=ps.some(p=>p.name==='بلوت')||winning.some(p=>p.seat===i&&p.cards.includes('K'+g.trump)&&p.cards.includes('Q'+g.trump));if(g.mode==='hokm'&&valid)baloot[i%2]+=2}
 return {winning,bonus,baloot};
}
export function installBaloot(io,gate){
const ns=io.of('/baloot'),rooms=new Map(),RESUME_MS=2*60*60*1000;
const solo=g=>!!g.solo;
const pub=g=>({id:g.id,count:g.players.filter(p=>!p.bot).length,bots:g.players.filter(p=>p.bot).length,host:g.players[0]?.name||'',phase:g.phase,watchers:g.watchers.size,names:g.players.map(p=>p.name)});
const list=()=>ns.emit('rooms',[...rooms.values()].map(pub));
const stop=g=>{clearTimeout(g.timer);g.timer=null};
const delay=(g,fn,ms)=>{stop(g);g.timer=setTimeout(()=>{if(rooms.has(g.id))fn()},ms)};
const get=s=>rooms.get(s.data.room),seat=(g,s)=>g.players.findIndex(p=>p.sid===s.id);
function view(g,i){return {...pub(g),watcherNames:[...g.watchers].map(id=>ns.sockets.get(id)?.data.name||'مشاهد'),players:g.players.map((p,j)=>({name:p.name,avatar:p.avatar,bot:p.bot,connected:!!p.sid||p.bot,count:g.hands?.[j]?.length||0})),you:i,hand:i>=0?(g.hands?.[i]||[]):[],legal:i>=0&&i===g.turn&&g.phase==='play'&&!(g.declared?.[i]===null&&g.projectOptions?.[i]?.length)?legal(g,i):[],turn:g.turn,dealer:g.dealer,up:g.phase==='bid'?g.up:null,bidRound:g.bidRound,buyer:g.buyer,mode:g.mode,trump:g.trump,score:g.score,raw:g.raw,tricks:g.tricks,trick:g.trick,trickWinner:g.trickWinner??null,round:g.round,message:g.message,history:g.history,winner:g.winner,chat:g.chat,deadline:g.deadline||0,projectPending:i>=0&&g.phase==='play'&&i===g.turn&&g.hands[i].length===8&&g.declared?.[i]===null,projectOptions:i>=0&&g.phase==='play'&&i===g.turn&&g.hands[i].length===8&&g.declared?.[i]===null?g.projectOptions[i]:[],declaredProjects:(g.declared||[]).map((ps,j)=>({seat:j,names:(ps||[]).filter(p=>p.weight).map(p=>p.name),belote:(ps||[]).some(p=>p.name==='بلوت')&&g.mode==='hokm'&&g.hands?.[j]?.length<=6})),revealedProjects:g.tricks.reduce((a,b)=>a+b,0)>0?projectResult(g).winning:[]}}
function send(g){g.players.forEach((p,i)=>{if(p.sid)ns.to(p.sid).emit('state',view(g,i))});for(const id of g.watchers)ns.to(id).emit('state',view(g,-1))}
function schedule(g){stop(g);g.deadline=0;if(!['bid','play'].includes(g.phase))return;let p=g.players[g.turn];if(solo(g)&&!p.bot)return;let ms=p.bot?(g.phase==='play'?280+randomInt(160):220+randomInt(140)):30000;g.deadline=Date.now()+ms;delay(g,()=>{if(!gate.enabled){schedule(g);return}let i=g.turn;if(g.phase==='bid'){let h=g.hands[i],t=g.bidRound===1?g.up[1]:suits.filter(s=>s!==g.up[1]).sort((a,b)=>h.filter(c=>c[1]===b).length-h.filter(c=>c[1]===a).length)[0],strong=h.filter(c=>['A','0'].includes(c[0])).length,v=h.filter(c=>c[1]===t).reduce((n,c)=>n+pts(c,t),0);bid(g,i,strong>=3?'sun':v>=25?'hokm':'pass',t)}else{let a=legal(g,i),w=g.trick.length?win(g.trick,g.trump):null,z=w&&w.seat%2!==i%2?a.filter(c=>power(c,g.trump,g.trick[0].card[1])>power(w.card,g.trump,g.trick[0].card[1])):[];play(g,i,(z.length?z:a).slice().sort((a,b)=>pts(a,g.trump)-pts(b,g.trump))[0])}},ms)}
function publish(g){schedule(g);send(g);list()}
function deal(g){stop(g);let d=deck();g.hands=Array.from({length:4},()=>[]);for(let n of [3,2])for(let k=1;k<=4;k++)g.hands[(g.dealer+k)%4].push(...d.splice(0,n));g.up=d.shift();g.deck=d;g.phase='bid';g.bidRound=1;g.passes=0;g.buyer=null;g.mode=null;g.trump=null;g.turn=next(g.dealer);g.trick=[];g.trickWinner=null;g.projectOptions=[];g.declared=[null,null,null,null];g.tricks=[0,0];g.raw=[0,0];g.round++;g.message='الشراء الأول';publish(g)}
function bid(g,i,c,t){if(g.phase!=='bid'||i!==g.turn||!['sun','hokm','pass'].includes(c))return false;if(c==='pass'){g.passes++;if(g.passes===4){if(g.bidRound===1){g.bidRound=2;g.passes=0;g.turn=next(g.dealer);g.message='الشراء الثاني';publish(g)}else{g.phase='between';g.deadline=0;g.message='الكل مرّر • إعادة التوزيع';send(g);delay(g,()=>{g.dealer=next(g.dealer);deal(g)},650)}return true}g.turn=next(i);g.message=g.players[i].name+' قال '+(g.bidRound===1?'بس':'ولا');publish(g);return true}if(c==='hokm'){t=g.bidRound===1?g.up[1]:t;if(!suits.includes(t)||g.bidRound===2&&t===g.up[1])return false}g.buyer=i;g.mode=c;g.trump=c==='hokm'?t:null;for(let k=1;k<=4;k++){let j=(g.dealer+k)%4;g.hands[j].push(...(j===i?[g.up,...g.deck.splice(0,2)]:g.deck.splice(0,3)))}g.projectOptions=g.hands.map(h=>projects(h,g.mode,g.trump));g.declared=g.projectOptions.map(ps=>ps.length?null:[]);g.phase='play';g.turn=next(g.dealer);g.message=g.players[i].name+' اشترى '+(c==='sun'?'صن':'حكم');publish(g);return true}
function finish(g){let b=g.buyer%2,o=1-b,total=g.mode==='sun'?26:16,x=g.raw[o],r=x%10,q=g.mode==='sun'?Math.floor(x/10)*2+(r===5?1:r>5?2:0):Math.floor(x/10)+(r>=6?1:0),gain=[0,0];gain[o]=q;gain[b]=total-q;let {bonus,baloot}=projectResult(g),cap=g.tricks.indexOf(8);if(cap>=0){gain=[0,0];gain[cap]=g.mode==='sun'?44:25}else if(g.raw[b]+(bonus[b]+baloot[b])*(g.mode==='sun'?5:10)<g.raw[o]+(bonus[o]+baloot[o])*(g.mode==='sun'?5:10)){gain[b]=0;gain[o]=total+bonus[0]+bonus[1];bonus=[0,0]}if(cap>=0){gain[cap]+=bonus[0]+bonus[1]}else{gain[0]+=bonus[0];gain[1]+=bonus[1]}gain[0]+=baloot[0];gain[1]+=baloot[1];g.score=g.score.map((n,i)=>n+gain[i]);g.history.push({round:g.round,gain,mode:g.mode});g.history=g.history.slice(-40);g.winner=g.score.some(n=>n>=152)&&g.score[0]!==g.score[1]?(g.score[0]>g.score[1]?0:1):null;g.phase=g.winner===null?'result':'finished';g.deadline=0;g.message=g.winner===null?'انتهت الصكة • '+gain.join(' - '):'🏆 فاز الفريق '+(g.winner+1);send(g);list()}
function play(g,i,c){if(g.phase!=='play'||i!==g.turn||!legal(g,i).includes(c))return false;if(g.declared?.[i]===null)g.declared[i]=g.players[i].bot?autoProjects(g.projectOptions[i]):[];g.hands[i].splice(g.hands[i].indexOf(c),1);g.trick.push({seat:i,card:c});if(g.trick.length<4){g.turn=next(i);g.phase='flight';g.deadline=0;g.message=g.players[i].name+' رمى ورقة';send(g);delay(g,()=>{g.phase='play';publish(g)},280);return true}let w=win(g.trick,g.trump).seat;g.trickWinner=w;g.raw[w%2]+=g.trick.reduce((n,x)=>n+pts(x.card,g.trump),0);g.tricks[w%2]++;let last=g.hands.every(h=>!h.length);if(last)g.raw[w%2]+=10;g.phase='collect';g.deadline=0;g.message='الأكلة لـ '+g.players[w].name;send(g);delay(g,()=>{g.trick=[];g.trickWinner=null;g.turn=w;if(last)finish(g);else{g.phase='play';publish(g)}},1000);return true}
function armExpiry(g){clearTimeout(g.expire);if(!g.players.some(p=>p.sid)&&!g.watchers.size){g.expire=setTimeout(()=>{if(!g.players.some(p=>p.sid)&&!g.watchers.size){stop(g);rooms.delete(g.id);list()}},RESUME_MS);g.expire.unref?.()}}
function leave(s,explicit=true){let g=get(s);if(!g)return;s.data.room=null;g.watchers.delete(s.id);let i=seat(g,s);if(i>=0){let p=g.players[i];if(explicit&&g.phase==='waiting')g.players.splice(i,1);else{p.sid=null;if(explicit){p.bot=true;p.token=null}}}
if(!g.players.length||explicit&&!g.players.some(p=>!p.bot)){stop(g);clearTimeout(g.expire);rooms.delete(g.id);list();return}
armExpiry(g);if(explicit&&i===g.turn&&['bid','play'].includes(g.phase))schedule(g);send(g);list()}
function allowed(s){if(!gate.enabled){s.emit('errorMsg','الألعاب مغلقة حاليًا');return false}if(!s.data.name){s.emit('errorMsg','اكتب اسمك أولًا');return false}return true}
function player(s){let p={sid:s.id,name:s.data.name,avatar:s.data.avatar,token:uid()+uid(),bot:false};s.emit('token',p.token);return p}
function create(s,bot){if(!allowed(s))return;if(rooms.size>=60)return s.emit('errorMsg','الردهة ممتلئة');leave(s);let g={id:uid(),solo:bot,players:[player(s)],watchers:new Set(),phase:'waiting',dealer:randomInt(4),turn:-1,score:[0,0],raw:[0,0],tricks:[0,0],trick:[],round:0,chat:[],history:[],winner:null,message:'بانتظار اكتمال أربعة لاعبين'};rooms.set(g.id,g);s.data.room=g.id;if(bot)for(let i=1;i<=3;i++)g.players.push({name:'كمبيوتر '+i,avatar:'emoji:🤖',bot:true,sid:null});if(bot)deal(g);else{send(g);list()}}
ns.on('connection',s=>{
s.emit('rooms',[...rooms.values()].map(pub));s.emit('gate',!!gate.enabled);
s.on('enter',({name,avatar:a,token}={})=>{s.data.name=clean(name);s.data.avatar=avatar(a);if(!gate.enabled)return s.emit('errorMsg','الألعاب مغلقة حاليًا');if(typeof token==='string'&&token.length===32){for(let g of rooms.values()){let p=g.players.find(x=>x.token===token&&!x.bot);if(p&&!get(s)){let old=ns.sockets.get(p.sid);if(old&&old.id!==s.id){old.data.room=null;old.emit('errorMsg','تم فتح جلستك على جهاز آخر');old.emit('left')}p.sid=s.id;s.data.room=g.id;clearTimeout(g.expire);send(g);list();return}}}if(typeof token==='string'&&token.length===32&&!get(s))s.emit('resumeMissing');s.emit('rooms',[...rooms.values()].map(pub))});
s.on('sync',()=>{let g=get(s);if(g){s.emit('state',view(g,seat(g,s)))}else{s.emit('resumeMissing');s.emit('rooms',[...rooms.values()].map(pub))}});
s.on('create',bot=>create(s,bot===true));
s.on('join',({id,watch}={})=>{if(!allowed(s))return;let g=rooms.get(id);if(!g)return s.emit('errorMsg','الطاولة غير موجودة');if(get(s)===g)return;if(!watch&&(g.phase!=='waiting'||g.players.length>=4))return s.emit('errorMsg','الطاولة مكتملة');leave(s);s.data.room=g.id;if(watch)g.watchers.add(s.id);else g.players.push(player(s));clearTimeout(g.expire);if(g.phase==='waiting'&&g.players.length===4)deal(g);else{send(g);list()}});
s.on('bid',({choice,suit}={})=>{let g=get(s);if(allowed(s)&&g&&!bid(g,seat(g,s),choice,suit))s.emit('errorMsg','الشراء غير متاح الآن')});
s.on('projects',ids=>{let g=get(s),i=g?seat(g,s):-1;if(!allowed(s)||!g||i<0||g.phase!=='play'||g.turn!==i||g.hands[i].length!==8||g.declared[i]!==null)return;let chosen=selectProjects(g.projectOptions[i],ids);if(!chosen)return s.emit('errorMsg','اختر مشاريع صحيحة بدون تكرار الورق');g.declared[i]=chosen;send(g)});
s.on('play',c=>{let g=get(s);if(!allowed(s)||!g)return;let i=seat(g,s);if(i>=0&&g.phase==='play'&&g.turn===i&&g.declared?.[i]===null&&g.projectOptions?.[i]?.length)return s.emit('errorMsg','أعلن مشاريعك أو اختر بدون مشروع أولًا');if(!play(g,i,c))s.emit('errorMsg','اختر ورقة مسموحة في دورك')});
s.on('next',()=>{let g=get(s);if(!allowed(s)||!g||seat(g,s)<0)return;if(g.phase==='result'){g.dealer=next(g.dealer);deal(g)}else if(g.phase==='finished'){g.score=[0,0];g.history=[];g.round=0;g.winner=null;g.dealer=next(g.dealer);deal(g)}});
s.on('chat',m=>{let g=get(s);if(!allowed(s)||!g||typeof m!=='string'||Date.now()-(s.data.last||0)<650)return;m=m.trim().slice(0,300);if(!m)return;s.data.last=Date.now();g.chat.push({name:s.data.name,text:m});g.chat=g.chat.slice(-50);send(g)});
s.on('leave',()=>{leave(s);s.emit('left')});s.on('disconnect',()=>leave(s,false));
});
}
