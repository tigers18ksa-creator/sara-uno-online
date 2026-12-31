(()=>{
  'use strict';
  const socket=window.saraBroadcastSocket;
  const brand=document.querySelector('main>header .brand small');
  const chat=document.getElementById('chat');
  const panel=document.querySelector('.settingsPanel');
  if(!socket||!brand||!chat||!panel)return;
  const initial=brand.textContent;
  const date=Date.parse('2027-01-01T00:00:00+03:00');
  let enabled=false,ready=false,serverAt=0,serverPerf=0,timer=0,inflight=false,claimed=false,retryAfter=0,generation=0,closeTimer=0,layer=null;
  const wrap=document.createElement('div');
  wrap.id='sara2027Settings';wrap.hidden=true;
  const toggle=document.createElement('button');
  toggle.type='button';toggle.id='sara2027Toggle';toggle.textContent='🎉 احتفال 2027';
  const status=document.createElement('small');status.id='sara2027Status';status.setAttribute('role','status');
  wrap.append(toggle,status);
  const anchor=panel.querySelector('#saraWallpaperAdmin');if(anchor)anchor.before(wrap);else panel.append(wrap);
  const style=document.createElement('style');
  style.textContent=`
    #sara2027Settings{margin:8px 0}#sara2027Toggle{width:100%;padding:10px;border:1px solid #c8a76c;border-radius:10px;color:#ffe7b5;background:#2a2634;font-weight:800}#sara2027Status{display:block;text-align:center;color:#e2c99d;font-size:11px}
    main>header .brand small.sara2027Countdown{color:#f7d889!important;white-space:nowrap;font-variant-numeric:tabular-nums;font-weight:900;text-shadow:0 0 5px #c4923f77;direction:rtl}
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
    const owner=roomReady()&&window.saraBroadcastIsOwner?.()===true;
    wrap.hidden=!owner;
    toggle.disabled=!ready;
    toggle.textContent=enabled?'🎉 احتفال 2027: تشغيل':'🎉 احتفال 2027: إيقاف';
    status.textContent=ready?'توقيت مكة المكرمة':'جاري التحقق من إعدادات الاحتفال…';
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
  function restore(){if(brand.classList.contains('sara2027Countdown')){brand.classList.remove('sara2027Countdown');brand.textContent=initial}}
  function clearTick(){clearTimeout(timer);timer=0}
  function tick(){
    clearTick();
    if(!enabled||!roomReady()){restore();return}
    brand.classList.add('sara2027Countdown');
    const delta=date-serverNow();
    if(delta>0){
      const n=Math.ceil(delta/1000),h=String(Math.floor(n/3600)).padStart(2,'0'),m=String(Math.floor(n%3600/60)).padStart(2,'0'),s=String(n%60).padStart(2,'0');
      brand.textContent='🎉 2027 • '+h+':'+m+':'+s;
      if(visible())timer=setTimeout(tick,Math.max(100,Math.min(1000,delta)));
      return;
    }
    brand.textContent='🎉 أهلاً بعام 2027';
    if(claimed||inflight||!visible()||!socket.connected)return;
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
  socket.on('sara2027State',data=>{
    if(!roomReady()||!Number.isFinite(data?.now)||data.at!==date)return;
    serverAt=data.now;serverPerf=performance.now();ready=data.ready===true;enabled=data.enabled===true;
    if(!enabled)dismiss();
    ownerControls();tick();
  });
  function reset(){generation++;inflight=false;claimed=false;retryAfter=0;ready=false;enabled=false;clearTick();restore();dismiss();ownerControls()}
  socket.on('entered',()=>{reset();sync()});
  socket.on('disconnect',reset);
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
  // No page-layout updates, media loading, sound, or message-list changes.
  ownerControls();sync();
})();
