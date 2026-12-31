(()=>{
  'use strict';
  const socket=window.saraBroadcastSocket;
  const chat=document.getElementById('chat'),messages=document.getElementById('messages');
  if(!socket||!chat||!messages)return;
  const date=Date.parse('2027-01-01T00:00:00+03:00');
  let enabled=false,ready=false,serverAt=0,serverPerf=0,timer=0,inflight=false,claimed=false,retryAfter=0,generation=0,closeTimer=0,layer=null,stateRetry=0;
  // Keep the existing pinned bar directly below the radar. The countdown follows it, outside the scrolling message list.
  const banner=document.createElement('section');
  banner.id='sara2027Banner';banner.hidden=true;banner.dir='rtl';
  banner.setAttribute('aria-label','احتفال رأس السنة 2027');
  banner.innerHTML='<div class="sara2027Intro sara2027Current"><small>نودّع عام</small><b>2026</b><em>الآن</em></div><div class="sara2027Clock" dir="ltr" role="timer" aria-label="الوقت المتبقي"><div class="sara2027Unit"><div class="sara2027Pair"><div class="sara2027Digit"><span class="sara2027Old" aria-hidden="true">0</span><span class="sara2027New" aria-hidden="true">0</span></div><div class="sara2027Digit"><span class="sara2027Old" aria-hidden="true">0</span><span class="sara2027New" aria-hidden="true">0</span></div></div><small>ساعة</small></div><span class="sara2027Colon" aria-hidden="true">:</span><div class="sara2027Unit"><div class="sara2027Pair"><div class="sara2027Digit"><span class="sara2027Old" aria-hidden="true">0</span><span class="sara2027New" aria-hidden="true">0</span></div><div class="sara2027Digit"><span class="sara2027Old" aria-hidden="true">0</span><span class="sara2027New" aria-hidden="true">0</span></div></div><small>دقيقة</small></div><span class="sara2027Colon" aria-hidden="true">:</span><div class="sara2027Unit"><div class="sara2027Pair"><div class="sara2027Digit"><span class="sara2027Old" aria-hidden="true">0</span><span class="sara2027New" aria-hidden="true">0</span></div><div class="sara2027Digit"><span class="sara2027Old" aria-hidden="true">0</span><span class="sara2027New" aria-hidden="true">0</span></div></div><small>ثانية</small></div></div><div class="sara2027Intro sara2027Upcoming"><small>نستقبل عام</small><b>2027</b><em>قريباً ✦</em></div>';
  function placeBanner(){if(banner.parentNode!==messages.parentNode||banner.nextElementSibling!==messages)messages.before(banner)}
  placeBanner();
  const clock=banner.querySelector('.sara2027Clock');
  const digitCells=Array.from(banner.querySelectorAll('.sara2027Digit')).map(cell=>({cell,old:cell.querySelector('.sara2027Old'),next:cell.querySelector('.sara2027New')}));
  const reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
  let previousDigits='';
  function paintCountdown(h,m,s,animate){
    const value=h+m+s, changed=[];
    for(let i=0;i<digitCells.length;i++){
      const {cell,old,next}=digitCells[i];
      if(previousDigits[i]===value[i])continue;
      cell.classList.remove('sara2027Rolling');
      old.textContent=previousDigits[i]||value[i];
      next.textContent=value[i];
      if(previousDigits&&animate&&!reduceMotion.matches)changed.push(cell);
    }
    // Restart only the changed digit animations; static DOM, no extra timers or nodes.
    if(changed.length){void banner.offsetWidth;for(const cell of changed)cell.classList.add('sara2027Rolling')}
    previousDigits=value;
    clock.setAttribute('aria-label',h+' ساعة، '+m+' دقيقة، '+s+' ثانية');
  }
  const style=document.createElement('style');
  style.textContent=`
    #sara2027Banner{position:relative;box-sizing:border-box;isolation:isolate;overflow:hidden;display:flex;align-items:center;justify-content:space-between;gap:5px;flex:0 0 auto;width:100%;min-width:0;height:72px;padding:5px 8px;margin:4px 0 1px;border:1px solid #e6bd76;border-radius:12px;background:radial-gradient(ellipse at 3% 25%,#84602b88,transparent 37%),radial-gradient(ellipse at 98% 15%,#4e6b9277,transparent 40%),linear-gradient(110deg,#241d1b,#1b1925 55%,#172336);color:#ffebbd;box-shadow:inset 0 0 12px #ffcf7620,0 0 8px #d4a54c35;pointer-events:none;font-family:Cairo,system-ui,sans-serif;line-height:1;contain:paint}
    #sara2027Banner[hidden],#sara2027Banner [hidden],body:has(#chat[hidden]) #sara2027Banner{display:none!important}
    #sara2027Banner::before{content:"";position:absolute;inset:-20% auto -20% 0;width:38%;z-index:-1;pointer-events:none;opacity:.33;background:linear-gradient(100deg,transparent,#ffe4a366 48%,transparent);transform:translateX(-120%) skewX(-21deg);animation:sara2027Sweep 6s ease-in-out infinite}
    @keyframes sara2027Sweep{0%,13%{transform:translateX(-120%) skewX(-21deg)}52%,100%{transform:translateX(420%) skewX(-21deg)}}
    #sara2027Banner .sara2027Intro{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;flex:0 0 62px;text-align:center;white-space:nowrap;min-width:0}
    #sara2027Banner small{font-size:10px;line-height:1.1;font-weight:800;color:#ffe2a9}
    #sara2027Banner .sara2027Intro em{font-size:9px;font-weight:800;font-style:normal;line-height:1.1}
    #sara2027Banner .sara2027Intro b{font:900 26px/1 Georgia,serif;letter-spacing:.5px}
    #sara2027Banner .sara2027Current b{color:#d6e8ff;text-shadow:0 1px 0 #4e6581,0 0 9px #82b8ff70}
    #sara2027Banner .sara2027Current small,#sara2027Banner .sara2027Current em{color:#b7d7fa}
    #sara2027Banner .sara2027Upcoming small,#sara2027Banner .sara2027Upcoming em{color:#ffdc87}
    #sara2027Banner .sara2027Upcoming b{display:inline-block;transform-origin:center;font-size:30px;color:#ffdb78;text-shadow:0 1px 0 #9c6624,0 0 11px #eac16e9c;animation:sara2027GoldGlow 3s ease-in-out infinite,sara2027GoldWiggle 3.8s ease-in-out .5s infinite}
    @keyframes sara2027GoldWiggle{0%,56%,100%{transform:translateX(0) rotate(0) scale(1)}60%{transform:translateX(-2px) rotate(-3deg) scale(1.06)}64%{transform:translateX(2px) rotate(3deg) scale(1.09)}68%{transform:translateX(-2px) rotate(-2deg) scale(1.07)}72%{transform:translateX(2px) rotate(2deg) scale(1.06)}76%{transform:translateX(0) rotate(0) scale(1.02)}}
    @keyframes sara2027GoldGlow{0%,100%{text-shadow:0 1px 0 #996727,0 0 7px #dfb65477}50%{text-shadow:0 1px 0 #996727,0 0 14px #ffcf71,0 0 22px #c38d3244}}
    #sara2027Banner .sara2027Clock{display:flex;align-items:center;justify-content:center;gap:3px;min-width:0;flex:1 1 auto}
    #sara2027Banner .sara2027Unit{display:grid;gap:4px;justify-items:center;flex:0 1 67px;min-width:0;text-align:center}
    #sara2027Banner .sara2027Pair{display:flex;gap:2px;justify-content:center;min-width:0}
    #sara2027Banner .sara2027Digit{position:relative;box-sizing:border-box;overflow:hidden;height:35px;width:clamp(16px,5.2vw,27px);min-width:0;perspective:100px;border:1px solid #ad8449;border-radius:5px;background:linear-gradient(180deg,#4d3a27,#1b151b 50%,#261d1b 50%,#3a2a21);box-shadow:inset 0 1px 1px #ffecac44,0 2px 3px #0006;font:900 clamp(20px,5.8vw,27px)/1 Arial,sans-serif;font-variant-numeric:tabular-nums;color:#fff0c8;text-shadow:0 0 5px #e4b65855}
    #sara2027Banner .sara2027Digit>span{position:absolute;inset:0;display:grid;place-items:center;backface-visibility:hidden;transform-origin:center bottom}
    #sara2027Banner .sara2027Old{visibility:hidden}
    #sara2027Banner .sara2027Digit::after{content:"";position:absolute;top:50%;left:0;right:0;border-top:1px solid #563f29a0;pointer-events:none}
    #sara2027Banner .sara2027Rolling .sara2027Old{visibility:visible;animation:sara2027DigitOld .48s cubic-bezier(.3,.05,.6,1) both}
    #sara2027Banner .sara2027Rolling .sara2027New{animation:sara2027DigitNew .48s cubic-bezier(.25,.65,.3,1) both}
    @keyframes sara2027DigitOld{from{transform:translateY(0) rotateX(0);opacity:1}to{transform:translateY(105%) rotateX(-35deg);opacity:0}}
    @keyframes sara2027DigitNew{from{transform:translateY(-100%) rotateX(55deg);opacity:.3;text-shadow:0 0 12px #ffe7a0}to{transform:translateY(0) rotateX(0);opacity:1}}
    #sara2027Banner .sara2027Colon{color:#eac67e;font:800 18px/1 Arial,sans-serif;flex:none;margin-top:-12px}
    @media(max-width:360px){#sara2027Banner{gap:3px;padding:4px 5px}#sara2027Banner .sara2027Intro{flex-basis:51px}#sara2027Banner .sara2027Current b{font-size:22px}#sara2027Banner .sara2027Upcoming b{font-size:25px}#sara2027Banner .sara2027Intro small,#sara2027Banner .sara2027Intro em{font-size:9px}#sara2027Banner .sara2027Clock{gap:2px}}
    @media(max-height:480px){#sara2027Banner{height:47px;margin:2px 0 0;padding:2px 7px}#sara2027Banner .sara2027Intro em{display:none}#sara2027Banner .sara2027Intro b{font-size:22px}#sara2027Banner .sara2027Digit{height:28px;font-size:19px}#sara2027Banner .sara2027Unit{gap:2px}}
    @media(prefers-reduced-motion:reduce){#sara2027Banner::before,#sara2027Banner .sara2027Upcoming b,#sara2027Banner .sara2027Digit>span{animation:none!important}#sara2027Banner .sara2027Rolling .sara2027Old{visibility:hidden}}
    #sara2027Layer{position:fixed;inset:0;pointer-events:none;display:grid;place-items:center;overflow:hidden;z-index:2147483000;padding:20px;box-sizing:border-box;isolation:isolate;background:radial-gradient(ellipse at center,#110d1635 0%,#100f2350 70%,#080a1660 100%)}
    #sara2027Layer .sara2027Fireworks{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:0}
    #sara2027Card{z-index:1;position:relative;direction:rtl;max-width:min(320px,100%);width:100%;padding:22px 16px;text-align:center;border:1px solid #ffdfa2;border-radius:23px;background:linear-gradient(155deg,#47311b,#15111d 45%,#2c1e18 80%,#553917);color:#ffe9bd;box-shadow:0 12px 36px #0009,inset 0 0 25px #d7a5441a,0 0 13px #fcd78d88,0 0 38px #e8a54355;font-family:Cairo,system-ui,sans-serif;box-sizing:border-box}
    #sara2027YearWrap{position:relative;display:grid;place-items:center;isolation:isolate;margin:-5px 0 4px;min-height:95px}
    #sara2027YearWrap::before{content:"";position:absolute;inset:1% -5%;z-index:-1;background:radial-gradient(ellipse at center,#ffeaa552 0%,#d8a94430 40%,transparent 73%);animation:saraYearHalo 2.5s ease-in-out 4 both;pointer-events:none}
    #sara2027YearWrap::after{content:"✦";position:absolute;left:1%;top:20%;font:22px/1 Georgia,serif;color:#fff4b3;text-shadow:0 0 11px #ffd06c;animation:saraYearStar 2.5s ease-in-out 4 both;pointer-events:none}
    #sara2027Year{display:inline-block;direction:ltr;position:relative;font:900 clamp(58px,20vw,89px)/1.12 Georgia,serif;letter-spacing:1px;color:#f5d18b;background:linear-gradient(115deg,#cf8a32 4%,#ffe299 23%,#fff5cd 34%,#edb95c 49%,#fffbea 53%,#ffd780 59%,#ab681c 83%,#ffe8a0 95%);background-size:260% 100%;background-position:25% 50%;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;-webkit-text-stroke:2px #3a260f;paint-order:stroke fill;filter:drop-shadow(0 1px 0 #16100d) drop-shadow(0 0 5px #efd394) drop-shadow(0 0 11px #dca14a);transform-origin:50% 65%;animation:saraYearMotion 2.5s ease-in-out 4 both,saraYearSweep 2.5s ease-in-out 4 both,saraYearGlow 2.5s ease-in-out 4 both}
    @keyframes saraYearMotion{0%,100%{transform:none}22%{transform:translateY(-3px) rotate(-2.4deg) scale(1.05)}45%{transform:translateY(-5px) rotate(2.4deg) scale(1.09)}68%{transform:translateY(-1px) rotate(-1.1deg) scale(1.03)}85%{transform:translateY(1px) rotate(.5deg) scale(1)}}
    @keyframes saraYearSweep{0%,100%{background-position:5% 50%}50%{background-position:95% 50%}}
    @keyframes saraYearGlow{0%,100%{filter:drop-shadow(0 1px 0 #16100d) drop-shadow(0 0 4px #ffe7b1) drop-shadow(0 0 9px #e5a03c)}48%{filter:drop-shadow(0 1px 0 #16100d) drop-shadow(0 0 6px #fff0c6) drop-shadow(0 0 15px #efb34e)}}
    @keyframes saraYearHalo{0%,100%{opacity:.6;transform:scale(.9)}48%{opacity:1;transform:scale(1.06)}}
    @keyframes saraYearStar{0%,100%{transform:rotate(0) scale(.72);opacity:.65}45%{transform:rotate(60deg) scale(1.16);opacity:1}}
    #sara2027Heading{font-weight:900;font-size:19px;line-height:1.6;overflow-wrap:anywhere}#sara2027Message{font-size:14px;line-height:1.8;margin:7px 0 16px;color:#f5dcae}
    #sara2027Dismiss{pointer-events:auto;padding:9px 18px;border-radius:12px;background:linear-gradient(#ffe1a2,#c1944f);color:#282016;font-weight:900;border:1px solid #ffebaa}
    #sara2027Layer .sara2027Spark{pointer-events:none;position:absolute;left:var(--x);top:var(--y);width:5px;height:5px;border-radius:50%;background:var(--c);box-shadow:0 0 7px var(--c);animation:sara2027Burst 2.1s var(--d) ease-out both}
    @keyframes sara2027Burst{0%{opacity:0;transform:translate(0,0) scale(.6)}12%{opacity:1;transform:translate(0,0) scale(1.3)}100%{opacity:0;transform:translate(var(--dx),var(--dy)) scale(.25)}}
    @media(prefers-reduced-motion:reduce){#sara2027Layer .sara2027Spark{display:none}#sara2027Year,#sara2027YearWrap::before,#sara2027YearWrap::after{animation:none!important}}
  `;
  document.head.append(style);
  const roomReady=()=>window.saraMainAuthenticated===true&&!chat.hidden;
  const visible=()=>!document.hidden&&!document.fullscreenElement&&!document.webkitFullscreenElement;
  const serverNow=()=>serverAt+Math.max(0,performance.now()-serverPerf);
  let stopCelebration=null;
  function dismiss(){clearTimeout(closeTimer);try{stopCelebration?.()}catch{}stopCelebration=null;layer?.remove();layer=null}
  function greeting(name){
    if(!enabled||!roomReady()||!visible())return;
    dismiss();
    layer=document.createElement('div');layer.id='sara2027Layer';
    if(!window.sara2027GrandCelebration&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
      const colors=['#ffdc89','#ffe9c4','#ff9f86','#c4d8ff'];
      for(let i=0;i<40;i++){
        const spark=document.createElement('i');spark.className='sara2027Spark';spark.setAttribute('aria-hidden','true');
        const side=Math.floor(i/10), angle=(i%10)/10*2*Math.PI,r=45+(i%4)*26;
        spark.style.setProperty('--x',[18,82,27,73][side]+'%');spark.style.setProperty('--y',[22,25,65,66][side]+'%');
        spark.style.setProperty('--dx',Math.round(Math.cos(angle)*r)+'px');spark.style.setProperty('--dy',Math.round(Math.sin(angle)*r)+'px');
        spark.style.setProperty('--c',colors[i%colors.length]);spark.style.setProperty('--d',(side*.55)+'s');
        layer.append(spark);
      }
    }
    const card=document.createElement('div');card.id='sara2027Card';card.setAttribute('role','status');
    const yearWrap=document.createElement('div');yearWrap.id='sara2027YearWrap';const year=document.createElement('div');year.id='sara2027Year';year.textContent='2027';yearWrap.append(year);
    const heading=document.createElement('div');heading.id='sara2027Heading';heading.textContent='كل عام وأنت بخير يا '+String(name||'عضو');
    const message=document.createElement('div');message.id='sara2027Message';message.textContent='كل عام وأنت جزء من حكاية مجلس سارة ❤️';
    const close=document.createElement('button');close.id='sara2027Dismiss';close.type='button';close.textContent='العودة للمجلس';close.onclick=dismiss;
    card.append(yearWrap,heading,message,close);layer.append(card);document.body.append(layer);closeTimer=setTimeout(dismiss,10000);try{if(typeof window.sara2027GrandCelebration==='function')stopCelebration=window.sara2027GrandCelebration(layer)}catch{}
  }
  function restore(){banner.hidden=true}
  function clearTick(){clearTimeout(timer);timer=0}
  function tick(){
    clearTick();
    // The last confirmed setting stays visible during a brief reconnect.
    if(!enabled||!ready||chat.hidden){restore();return}
    const delta=date-serverNow();
    if(delta>0){
      banner.hidden=false;
      const n=Math.ceil(delta/1000),h=String(Math.floor(n/3600)).padStart(2,'0'),m=String(Math.floor(n%3600/60)).padStart(2,'0'),s=String(n%60).padStart(2,'0');
      paintCountdown(h,m,s,visible());
      if(visible())timer=setTimeout(tick,Math.max(100,Math.min(1000,delta)));
      return;
    }
    // Exactly at Makkah midnight remove the entire strip; retain the one-time greeting.
    restore();
    if(claimed||inflight||!roomReady()||!visible()||!socket.connected)return;
    const delay=retryAfter-performance.now();
    if(delay>0){timer=setTimeout(tick,delay);return}
    inflight=true;const g=generation;
    socket.timeout(7000).emit('sara2027Claim',{},(error,result)=>{
      if(g!==generation)return;
      inflight=false;
      if(error||!result?.ok){retryAfter=performance.now()+15000;tick();return}
      claimed=true;
      if(result.show)greeting(result.name);
    });
  }
  const sync=()=>{if(roomReady()&&socket.connected)socket.emit('sara2027Sync')};
  const retrySync=()=>{clearTimeout(stateRetry);stateRetry=setTimeout(sync,16000)};
  socket.on('sara2027State',data=>{
    if(!roomReady()||!Number.isFinite(data?.now)||data.at!==date)return;
    serverAt=data.now;serverPerf=performance.now();
    // A not-yet-loaded server must not overwrite a previously confirmed setting.
    if(data.ready!==true){tick();retrySync();return}
    clearTimeout(stateRetry);ready=true;enabled=data.enabled===true;
    if(!enabled)dismiss();
    tick();
  });
  function transportChanged(){
    generation++;inflight=false;retryAfter=0;clearTimeout(stateRetry);
    tick();
  }
  socket.on('entered',()=>{placeBanner();transportChanged();sync()});
  socket.on('saraPinnedMessage',placeBanner);
  socket.on('disconnect',transportChanged);
  document.addEventListener('visibilitychange',()=>{if(document.hidden){clearTick();dismiss()}else{sync();tick()}});
  document.addEventListener('fullscreenchange',()=>{if(visible()){sync();tick()}else{clearTick();dismiss()}});
  document.addEventListener('webkitfullscreenchange',()=>{if(visible()){sync();tick()}else{clearTick();dismiss()}});
  window.addEventListener('pageshow',()=>{sync();tick()});
  // Only this strip takes space; no media loading, sound, or message-list changes.
  sync();
})();

