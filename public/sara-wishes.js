(()=>{
  'use strict';
  const socket=window.saraBroadcastSocket,chat=document.getElementById('chat'),messages=document.getElementById('messages');
  if(!socket||!chat||!messages||document.getElementById('saraWish2027Gift'))return;
  const style=document.createElement('style');style.textContent=`
    #saraWish2027Gift{box-sizing:border-box;flex:0 0 auto;width:calc(100% - 10px);margin:4px 5px 3px;min-height:57px;max-height:82px;display:flex;align-items:center;gap:10px;border:1px solid #dfb675;border-radius:12px;background:radial-gradient(ellipse at 94% 5%,#8d5e2f65,transparent 55%),linear-gradient(110deg,#241b23,#181a2a);box-shadow:inset 0 0 12px #e4ba6730,0 0 9px #d7a85933;color:#ffe2a9;text-align:right;direction:rtl;font-family:Cairo,system-ui,sans-serif;padding:5px 10px;cursor:pointer}
    #saraWish2027Gift[hidden],#saraWish2027Layer[hidden],#saraWish2027Layer [hidden]{display:none!important}
    #saraWish2027Gift:disabled{opacity:.75;cursor:wait}#saraWish2027Gift .swGiftIcon{width:44px;flex:none;font-size:33px;line-height:1.1;text-align:center;filter:drop-shadow(0 0 5px #f8c35888);animation:swGiftNudge 3s ease-in-out 4 both}
    @keyframes swGiftNudge{0%,100%{transform:none}45%{transform:rotate(-7deg) scale(1.06)}60%{transform:rotate(5deg) scale(1.03)}}
    #saraWish2027Gift .swGiftText{display:flex;flex:1;min-width:0;flex-direction:column;gap:1px;line-height:1.3}#saraWish2027Gift .swGiftText b{font-size:15px;color:#ffdfa3;font-weight:900}#saraWish2027Gift .swGiftText small{font-size:11px;color:#ebd4af;font-weight:600}#saraWish2027Gift .swArrow{font-size:21px;color:#e5c480}
    #saraWish2027Layer{position:fixed;inset:0;z-index:2147482900;display:grid;place-items:center;overflow:auto;padding:12px;box-sizing:border-box;background:#0b0d18ac;direction:rtl;font-family:Cairo,system-ui,sans-serif;overscroll-behavior:contain}
    #saraWish2027Dialog{box-sizing:border-box;max-width:335px;width:100%;display:grid;gap:8px;border:1px solid #d7b474;border-radius:17px;padding:9px;background:linear-gradient(150deg,#33271d,#151626 55%,#2d2118);box-shadow:0 0 28px #fbd68160,0 12px 40px #0009;color:#ffe9bd;position:relative;animation:swReveal .5s ease-out both}
    @keyframes swReveal{from{opacity:0;transform:scale(.88) translateY(13px)}to{opacity:1;transform:none}}
    #saraWish2027Layer .swRead,#saraWish2027Layer .swConfirm{display:grid;gap:8px}#saraWish2027Layer .swImage{display:block;width:100%;max-height:calc(100dvh - 173px);min-height:0;object-fit:contain;border-radius:10px;background:#1b1c2b}
    #saraWish2027Layer button{box-sizing:border-box;min-height:44px;font:800 13px/1.5 Cairo,system-ui,sans-serif;border-radius:10px;padding:7px 6px;text-align:center;cursor:pointer;white-space:normal;overflow-wrap:anywhere;width:100%}
    #saraWish2027Layer button:disabled{opacity:.68;cursor:wait}
    #saraWish2027Layer .swShare{background:linear-gradient(#ffebad,#c7964c);color:#302111;border:1px solid #ffdf93}#saraWish2027Layer .swClose{border:1px solid #8b7450;background:#26212a;color:#f8dfb3}
    #saraWish2027Layer .swConfirm{padding:12px 5px 6px;text-align:center;gap:10px}#saraWish2027Layer .swConfirm .swIcon{font-size:39px;line-height:1.25;filter:drop-shadow(0 0 10px #e5ac4c)}#saraWish2027Layer .swConfirm strong{font-size:19px;color:#ffdc92;font-weight:900}#saraWish2027Layer .swConfirm p{font-size:14px;line-height:1.7;color:#f8e7cd;margin:0}#saraWish2027Layer .swConfirm .swNote{font-size:12px;color:#d7c3a4;margin-bottom:4px}#saraWish2027Layer .swBack{border:0;background:transparent;color:#dcc9a4}
    #saraWish2027Layer .swStatus{font-size:12px;text-align:center;color:#ffe0aa;line-height:1.4;margin:0;padding:0 3px}
    @media(max-height:430px){#saraWish2027Gift{min-height:42px;max-height:42px;padding:2px 8px;margin:2px 5px}#saraWish2027Gift .swGiftIcon{font-size:25px}#saraWish2027Gift .swGiftText small{display:none}#saraWish2027Layer .swImage{max-height:none}}
    @media(prefers-reduced-motion:reduce){#saraWish2027Gift .swGiftIcon,#saraWish2027Dialog{animation:none!important}}
  `;document.head.append(style);
  const gift=document.createElement('button');gift.id='saraWish2027Gift';gift.type='button';gift.hidden=true;
  gift.innerHTML='<span class="swGiftIcon" aria-hidden="true">🎁</span><span class="swGiftText"><b>صندوق أمنيات 2027</b><small>افتح هديتك واكتشف أمنيتك ✨</small></span><span class="swArrow" aria-hidden="true">‹</span>';
  messages.after(gift);
  const layer=document.createElement('div');layer.id='saraWish2027Layer';layer.hidden=true;
  layer.innerHTML='<div id="saraWish2027Dialog" role="dialog" aria-modal="true" aria-label="أمنيتك لعام 2027"><div class="swRead"><img class="swImage" alt=""><button type="button" class="swShare">📤 شارك أمنيتك إلى الأعضاء في المجلس</button><button type="button" class="swClose swAsk">إغلاق</button></div><div class="swConfirm" hidden><div class="swIcon" aria-hidden="true">🎁</div><strong>لحظة قبل ما تودّع أمنيتك ✨</strong><p>هل أنت متأكد إنك تبي تغلق هديتك بدون ما تشارك صورة أمنيتك مع أهل المجلس؟</p><p class="swNote">بعد الإغلاق، راح يختفي صندوق أمنياتك وما يظهر لك مرة ثانية.</p><button type="button" class="swShare">📤 شارك أمنيتك إلى الأعضاء في المجلس</button><button type="button" class="swClose swFinal">إغلاق بدون مشاركة</button><button type="button" class="swBack">الرجوع للأمنية</button></div><p class="swStatus" role="status" hidden></p></div>';
  document.body.append(layer);
  const reading=layer.querySelector('.swRead'),confirm=layer.querySelector('.swConfirm'),image=layer.querySelector('.swImage'),status=layer.querySelector('.swStatus'),buttons=[...layer.querySelectorAll('button')];
  let generation=0,busy=false,currentImage='',available=false,done=false,retry=0;
  const ready=()=>window.saraMainAuthenticated===true&&socket.connected&&!chat.hidden;
  function setStatus(value){status.textContent=value||'';status.hidden=!value}
  function setBusy(value){busy=value;gift.disabled=value;buttons.forEach(b=>b.disabled=value)}
  function setConfirm(on){if(busy)return;reading.hidden=on;confirm.hidden=!on;setStatus('');(on?confirm:reading).querySelector('.swShare').focus({preventScroll:true})}
  function hideModal(){layer.hidden=true;currentImage='';image.removeAttribute('src');image.alt='';setStatus('');setBusy(false)}
  function setGiftVisible(show){if(gift.hidden===!show)return;const near=messages.scrollHeight-messages.scrollTop-messages.clientHeight<60&&!window.saraUserIsScrolling&&!messages.querySelector('video[data-sara-viewing="1"]');gift.hidden=!show;if(near)requestAnimationFrame(()=>{if(!window.saraUserIsScrolling&&!messages.querySelector('video[data-sara-viewing="1"]'))messages.scrollTop=messages.scrollHeight})}
  function finish(){done=true;available=false;setGiftVisible(false);hideModal()}
  function renderGift(){setGiftVisible(ready()&&available&&!done)}
  function reset(){generation++;clearTimeout(retry);retry=0;done=false;available=false;gift.hidden=true;hideModal()}
  function request(event,payload,callback){const g=generation;socket.timeout(22000).emit(event,payload,(err,res)=>{if(g!==generation)return;callback(err,res)})}
  function sync(){
    clearTimeout(retry);retry=0;if(!ready()||done)return;
    request('saraWish2027Sync',{},(err,res)=>{if(err||!res?.ok){if(ready()&&!done)retry=setTimeout(sync,20000);return}if(!res.available){finish();return}available=true;renderGift()});
  }
  function makeWish(name,wish){
    const c=document.createElement('canvas');c.width=750;c.height=880;const g=c.getContext('2d');if(!g)throw Error('Canvas unavailable');
    const bg=g.createLinearGradient(0,0,750,880);bg.addColorStop(0,'#382b24');bg.addColorStop(.43,'#171e32');bg.addColorStop(1,'#121521');g.fillStyle=bg;g.fillRect(0,0,750,880);
    const halo=g.createRadialGradient(375,140,8,375,140,310);halo.addColorStop(0,'#e8b45b40');halo.addColorStop(1,'#e8b45b00');g.fillStyle=halo;g.fillRect(0,0,750,510);g.strokeStyle='#b88c47';g.lineWidth=3;g.strokeRect(25,25,700,830);g.strokeStyle='#f2d79c';g.lineWidth=1;g.strokeRect(36,36,678,808);
    function star(x,y,r){g.beginPath();g.moveTo(x,y-r);g.quadraticCurveTo(x+2,y-2,x+r,y);g.quadraticCurveTo(x+2,y+2,x,y+r);g.quadraticCurveTo(x-2,y+2,x-r,y);g.quadraticCurveTo(x-2,y-2,x,y-r);g.fill()}
    g.fillStyle='#c9a360';[[78,78,13],[670,78,13],[78,802,13],[670,802,13],[110,157,9],[641,188,9],[146,260,6],[612,247,6]].forEach(v=>star(...v));
    g.textAlign='center';g.textBaseline='middle';g.direction='rtl';g.fillStyle='#f7ddb1';g.font='700 28px Tahoma, Arial, sans-serif';g.fillText('صندوق أمنيات مجلس سارة',375,80);
    const gold=g.createLinearGradient(190,100,555,188);gold.addColorStop(0,'#ad6d22');gold.addColorStop(.32,'#fff0bc');gold.addColorStop(.62,'#c89340');gold.addColorStop(1,'#ffde8e');g.font='900 112px Georgia, serif';g.direction='ltr';g.shadowColor='#f4b956';g.shadowBlur=17;g.fillStyle=gold;g.fillText('2027',375,172);g.shadowBlur=0;g.strokeStyle='#583814';g.lineWidth=1.8;g.strokeText('2027',375,172);
    g.fillStyle='#dcb674';g.fillRect(180,243,390,1.5);g.direction='rtl';g.fillStyle='#ffdf99';let nameSize=43;do{g.font=`800 ${nameSize}px Tahoma, Arial, sans-serif`;if(g.measureText('إلى '+name).width<=605||nameSize<=26)break;nameSize-=2}while(true);g.fillText('إلى '+name,375,293,605);
    let font=36,lines=[];const wrap=()=>{lines=[];let line='';for(const word of wish.split(/\s+/)){const next=line?line+' '+word:word;if(g.measureText(next).width>610&&line){lines.push(line);line=word}else line=next}if(line)lines.push(line)};
    do{g.font=`500 ${font}px Tahoma, Arial, sans-serif`;wrap();if((lines.length-1)*font*1.42<=340||font<=25)break;font--}while(true);
    const step=font*1.42;let y=360+(340-(lines.length-1)*step)/2;g.fillStyle='#fff4e2';for(const line of lines){g.fillText(line,375,y,610);y+=step}
    g.fillStyle='#dcb674';g.fillRect(180,745,390,1.4);g.font='700 26px Tahoma, Arial, sans-serif';g.fillStyle='#f6d69b';g.fillText('كل عام وأنت بخير',375,790);g.direction='ltr';g.font='700 22px Arial, sans-serif';g.fillStyle='#c9af84';g.fillText('SARA CHAT',375,825);
    return c.toDataURL('image/jpeg',.88);
  }
  gift.addEventListener('click',()=>{
    if(busy||!ready()||done||!available)return;setBusy(true);
    request('saraWish2027Open',{},(err,res)=>{
      setBusy(false);if(err||!res?.ok){gift.querySelector('small').textContent='تعذر فتح الهدية، اضغط للمحاولة مرة ثانية';return}
      if(!res.available){finish();return}
      try{currentImage=makeWish(res.name,res.wish);if(!/^data:image\/jpeg;base64,/.test(currentImage))throw Error('Invalid card');image.src=currentImage;image.alt='أمنية '+res.name+' لعام 2027: '+res.wish;layer.hidden=false;setConfirm(false)}catch(e){gift.querySelector('small').textContent='تعذر تجهيز الأمنية، اضغط للمحاولة مرة ثانية'}
    });
  });
  function act(event,payload){
    if(busy||layer.hidden||!currentImage||!ready())return;setBusy(true);setStatus('لحظة، جاري '+(event==='saraWish2027Share'?'مشاركة الأمنية…':'إغلاق الهدية…'));
    request(event,payload,(err,res)=>{setBusy(false);if(err||!res?.ok){setStatus(res?.error||'تعذر إتمام الطلب، حاول مرة ثانية.');return}finish()});
  }
  layer.querySelectorAll('.swShare').forEach(button=>button.addEventListener('click',()=>act('saraWish2027Share',{image:currentImage})));
  layer.querySelector('.swAsk').addEventListener('click',()=>setConfirm(true));layer.querySelector('.swBack').addEventListener('click',()=>setConfirm(false));layer.querySelector('.swFinal').addEventListener('click',()=>act('saraWish2027Close',{}));
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!layer.hidden&&!busy){e.preventDefault();e.stopPropagation();setConfirm(!confirm.hidden?false:true)}});
  socket.on('saraWish2027State',res=>{if(!ready()||!res?.ok)return;if(!res.available)finish();else if(!done){available=true;renderGift()}});
  socket.on('entered',()=>{reset();gift.querySelector('small').textContent='افتح هديتك واكتشف أمنيتك ✨';sync()});socket.on('disconnect',reset);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&ready()&&!done&&!available)sync()});window.addEventListener('pageshow',()=>{if(ready()&&!done&&!available)sync()});
  sync();
})();
