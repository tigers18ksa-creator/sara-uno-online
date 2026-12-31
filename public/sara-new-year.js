(()=>{
  'use strict';
  const socket=window.saraBroadcastSocket;
  const chat=document.getElementById('chat');
  const panel=document.querySelector('.settingsPanel');
  if(!socket||!chat||!panel)return;
  const date=Date.parse('2027-01-01T00:00:00+03:00');
  let enabled=false,ready=false,serverAt=0,serverPerf=0,timer=0,inflight=false,claimed=false,retryAfter=0,generation=0,closeTimer=0,layer=null,stateRetry=0;
  const wrap=document.createElement('div');
  wrap.id='sara2027Settings';wrap.hidden=true;
  const toggle=document.createElement('button');
  toggle.type='button';toggle.id='sara2027Toggle';toggle.textContent='🎉 احتفال 2027';
  const status=document.createElement('small');status.id='sara2027Status';status.setAttribute('role','status');
  wrap.append(toggle,status);
  const anchor=panel.querySelector('#saraWallpaperAdmin');if(anchor)anchor.before(wrap);else panel.append(wrap);
  // Independent, compact strip above the chat, not inside its scrolling content.
  const banner=document.createElement('section');
  banner.id='sara2027Banner';banner.hidden=true;banner.dir='rtl';
  banner.setAttribute('aria-label','احتفال رأس السنة 2027');
  banner.innerHTML='<div class="sara2027Intro"><small>نستقبل عام</small><b>2027</b></div><div class="sara2027Clock" dir="ltr" aria-label="الوقت المتبقي"><div><b id="sara2027Hours">00</b><small>ساعة</small></div><span>:</span><div><b id="sara2027Minutes">00</b><small>دقيقة</small></div><span>:</span><div><b id="sara2027Seconds">00</b><small>ثانية</small></div></div><div class="sara2027Zone"><span aria-hidden="true">✦</span></div><div class="sara2027Welcome" hidden><span aria-hidden="true">✦</span><strong>أهلاً بعام <b>2027</b></strong><span aria-hidden="true">✦</span><small>كل عام ومجلس سارة بخير</small></div>';
  chat.before(banner);
  const intro=banner.querySelector('.sara2027Intro'),clock=banner.querySelector('.sara2027Clock'),zone=banner.querySelector('.sara2027Zone'),welcome=banner.querySelector('.sara2027Welcome');
  const hours=banner.querySelector('#sara2027Hours'),minutes=banner.querySelector('#sara2027Minutes'),seconds=banner.querySelector('#sara2027Seconds');
  const style=document.createElement('style');
  style.textContent=`
    #sara2027Settings{margin:8px 0}#sara2027Toggle{width:100%;padding:10px;border:1px solid #c8a76c;border-radius:10px;color:#ffe7b5;background:#2a2634;font-weight:800}#sara2027Status{display:block;text-align:center;color:#e2c99d;font-size:11px}
    #sara2027Banner{position:relative;box-sizing:border-box;isolation:isolate;overflow:hidden;display:flex;align-items:center;justify-content:space-between;gap:8px;flex:0 0 auto;width:100%;min-width:0;height:58px;padding:4px 10px;margin:4px 0 1px;border:1px solid #e6bd76;border-radius:12px;background:radial-gradient(ellipse at 90% 10%,#6d4c22 0%,transparent 45%),radial-gradient(ellipse at 10% 90%,#503414 0%,transparent 43%),linear-gradient(115deg,#1d1922,#302419 48%,#16151e);color:#ffebbd;box-shadow:inset 0 0 12px #ffcf7620,0 0 8px #d4a54c35;pointer-events:none;font-family:Cairo,system-ui,sans-serif;line-height:1;contain:paint}
    #sara2027Banner[hidden],#sara2027Banner [hidden],body:has(#chat[hidden]) #sara2027Banner{display:none!important}
    #sara2027Banner::before{content:"";position:absolute;inset:-20% auto -20% 0;width:38%;z-index:-1;pointer-events:none;opacity:.33;background:linear-gradient(100deg,transparent,#ffe4a366 48%,transparent);transform:translateX(-120%) skewX(-21deg);animation:sara2027Sweep 6s ease-in-out infinite}
    @keyframes sara2027Sweep{0%,13%{transform:translateX(-120%) skewX(-21deg)}52%,100%{transform:translateX(420%) skewX(-21deg)}}
    #sara2027Banner .sara2027Intro,#sara2027Banner .sara2027Zone{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;flex:0 0 auto;text-align:center;white-space:nowrap}
    #sara2027Banner .sara2027Intro{min-width:66px}#sara2027Banner small{font-size:10px;line-height:1.1;font-weight:800;color:#ffe2a9}
    #sara2027Banner .sara2027Intro b,#sara2027Banner .sara2027Welcome b{font:900 29px/1 Georgia,serif;letter-spacing:.7px;color:#ffdf8e;text-shadow:0 1px 0 #6c491d,0 0 12px #dfae4b55}
    #sara2027Banner .sara2027Clock{display:flex;align-items:center;justify-content:center;gap:3px;min-width:0;flex:1 1 auto}
    #sara2027Banner .sara2027Clock>div{display:flex;flex-direction:column;align-items:center;justify-content:center;flex:0 1 54px;min-width:0;height:43px;padding:3px 4px;gap:3px;border:1px solid #d9ab5b;border-radius:8px;background:linear-gradient(155deg,#4b3823,#17131a 70%);box-shadow:inset 0 1px 0 #fff3,0 2px 4px #0005}
    #sara2027Banner .sara2027Clock b{font:900 clamp(19px,6vw,26px)/1 Cairo,system-ui,sans-serif;font-variant-numeric:tabular-nums;letter-spacing:.3px;color:#fff3ce;text-shadow:0 0 5px #e0b34d55}
    #sara2027Banner .sara2027Clock>span{color:#eac67e;font-size:18px;font-weight:800;flex:none}
    #sara2027Banner .sara2027Zone{min-width:38px}#sara2027Banner .sara2027Zone span{font-size:24px;color:#ffdf91;text-shadow:0 0 8px #dcae50;animation:sara2027SoftGlow 3.5s ease-in-out infinite}
    @keyframes sara2027SoftGlow{0%,100%{opacity:.72;transform:scale(.92)}50%{opacity:1;transform:scale(1.08)}}
    #sara2027Banner .sara2027Welcome{display:grid;grid-template-columns:auto auto auto;align-items:center;justify-content:center;gap:3px 12px;width:100%;text-align:center;color:#fff0c9}
    #sara2027Banner .sara2027Welcome strong{display:flex;gap:7px;align-items:center;font-size:18px;font-weight:900;white-space:nowrap}#sara2027Banner .sara2027Welcome span{font-size:20px;color:#f6ca72}#sara2027Banner .sara2027Welcome small{grid-column:1/-1}
    @media(max-width:360px){#sara2027Banner{gap:5px;padding:4px 6px}#sara2027Banner .sara2027Intro{min-width:57px}#sara2027Banner .sara2027Intro b{font-size:26px}#sara2027Banner .sara2027Zone small{font-size:9px}#sara2027Banner .sara2027Clock>div{padding:3px 2px}}
    @media(max-height:480px){#sara2027Banner{height:43px;margin:2px 0 0;padding:2px 7px}#sara2027Banner .sara2027Clock>div{height:35px;gap:1px}#sara2027Banner .sara2027Clock b{font-size:19px}#sara2027Banner .sara2027Intro b,#sara2027Banner .sara2027Welcome b{font-size:22px}#sara2027Banner .sara2027Zone span{font-size:17px}}
    @media(prefers-reduced-motion:reduce){#sara2027Banner::before,#sara2027Banner .sara2027Zone span{animation:none}}
    #sara2027Layer{position:fixed;inset:0;pointer-events:none;display:grid;place-items:center;overflow:hidden;z-index:2147483000;padding:20px;box-sizing:border-box;isolation:isolate}
    #sara2027Card{position:relative;direction:rtl;max-width:min(320px,100%);width:100%;padding:22px 16px;text-align:center;border:1px solid #eac783;border-radius:23px;background:linear-gradient(145deg,#2f2216,#121019 55%,#3b2d17);color:#ffe9bd;box-shadow:0 10px 35px #0009,0 0 24px #c2924770;font-family:Cairo,system-ui,sans-serif;box-sizing:border-box}
    #sara2027Year{font:900 clamp(52px,17vw,80px)/1.2 Georgia,serif;color:#f5d18b;text-shadow:0 0 15px #cb9c4d99;letter-spacing:4px}
    #sara2027Heading{font-weight:900;font-size:19px;line-height:1.6;overflow-wrap:anywhere}#sara2027Message{font-size:14px;line-height:1.8;margin:7px 0 16px;color:#f5dcae}
    #sara2027Dismiss{pointer-events:auto;padding:9px 18px;border-radius:12px;background:linear-gradient(#ffe1a2,#c1944f);color:#282016;font-weight:900;border:1px solid #ffebaa}
    #sara2027Layer .sara2027Spark{pointer-events:none;position:absolute;left:var(--x);top:var(--y);width:5px;height:5px;border-radius:50%;background:var(--c);box-shadow:0 0 7px var(--c);animation:sara2027Burst 2.1s var(--d) ease-out both}
    @keyframes sara2027Burst{0%{opacity:0;transform:translate(0,0) scale(.6)}12%{opacity:1;transform:translate(0,0) scale(1.3)}100%{opacity:0;transform:translate(var(--dx),var(--dy)) scale(.25)}}
    @media(prefers-reduced-motion:reduce){#sara2027Layer .sara2027Spark{display:none}}
  `;
  document.head.append(style);
  const roomReady=()=>window.saraMainAuthenticated===true&&!chat.hidden;
  const visible=()=>!document.hidden&&!document.fullscreenElement&&!document.webkitFullscreenElement;
  const serverNow=()=>serverAt+Math.max(0,performance.now()-serverPerf);
  function ownerControls(){
    const owner=!chat.hidden&&window.saraBroadcastIsOwner?.()===true;
    wrap.hidden=!owner;
    toggle.disabled=!ready||!roomReady()||!socket.connected;
    toggle.textContent=enabled?'🎉 احتفال 2027: تشغيل':'🎉 احتفال 2027: إيقاف';
    status.textContent=ready?'إعداد الاحتفال محفوظ':'جاري التحقق من إعدادات الاحتفال…';
  }
  function dismiss(){clearTimeout(closeTimer);layer?.remove();layer=null}
  function greeting(name){
    if(!enabled||!roomReady()||!visible())return;
    dismiss();
    layer=document.createElement('div');layer.id='sara2027Layer';
    if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches){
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
    const year=document.createElement('div');year.id='sara2027Year';year.textContent='2027';
    const heading=document.createElement('div');heading.id='sara2027Heading';heading.textContent='كل عام وأنت بخير يا '+String(name||'عضو');
    const message=document.createElement('div');message.id='sara2027Message';message.textContent='كل عام وأنت جزء من حكاية مجلس سارة ❤️';
    const close=document.createElement('button');close.id='sara2027Dismiss';close.type='button';close.textContent='العودة للمجلس';close.onclick=dismiss;
    card.append(year,heading,message,close);layer.append(card);document.body.append(layer);closeTimer=setTimeout(dismiss,10000);
  }
  function restore(){banner.hidden=true}
  function clearTick(){clearTimeout(timer);timer=0}
  function tick(){
    clearTick();
    // The last confirmed setting stays visible during a brief reconnect.
    if(!enabled||!ready||chat.hidden){restore();return}
    banner.hidden=false;
    const delta=date-serverNow();
    if(delta>0){
      const n=Math.ceil(delta/1000),h=String(Math.floor(n/3600)).padStart(2,'0'),m=String(Math.floor(n%3600/60)).padStart(2,'0'),s=String(n%60).padStart(2,'0');
      intro.hidden=clock.hidden=zone.hidden=false;welcome.hidden=true;
      hours.textContent=h;minutes.textContent=m;seconds.textContent=s;
      if(visible())timer=setTimeout(tick,Math.max(100,Math.min(1000,delta)));
      return;
    }
    intro.hidden=clock.hidden=zone.hidden=true;welcome.hidden=false;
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
    if(data.ready!==true){ownerControls();tick();retrySync();return}
    clearTimeout(stateRetry);ready=true;enabled=data.enabled===true;
    if(!enabled)dismiss();
    ownerControls();tick();
  });
  function transportChanged(){
    generation++;inflight=false;retryAfter=0;clearTimeout(stateRetry);
    ownerControls();tick();
  }
  socket.on('entered',()=>{transportChanged();sync()});
  socket.on('disconnect',transportChanged);
  socket.on('roleGranted',()=>{ownerControls();sync()});
  socket.on('roleRevoked',ownerControls);
  toggle.onclick=()=>{
    if(!ready||!roomReady()||window.saraBroadcastIsOwner?.()!==true)return;
    toggle.disabled=true;
    socket.timeout(9000).emit('sara2027Set',{enabled:!enabled},(error,result)=>{
      ownerControls();if(error||!result?.ok)status.textContent='تعذر حفظ الإعداد، حاول مرة أخرى';sync();
    });
  };
  document.addEventListener('visibilitychange',()=>{if(document.hidden){clearTick();dismiss()}else{sync();tick()}});
  document.addEventListener('fullscreenchange',()=>{if(visible()){sync();tick()}else{clearTick();dismiss()}});
  document.addEventListener('webkitfullscreenchange',()=>{if(visible()){sync();tick()}else{clearTick();dismiss()}});
  window.addEventListener('pageshow',()=>{sync();tick()});
  // Only this strip takes space; no media loading, sound, or message-list changes.
  ownerControls();sync();
})();
