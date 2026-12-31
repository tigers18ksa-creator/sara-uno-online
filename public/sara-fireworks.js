// Ten-second, self-contained effect. No fetch, storage, or changes to chat/media.
(()=>{
  'use strict';
  const colors=['255,196,75','255,233,158','244,111,168','82,196,255','167,132,255','115,238,185'];
  const events=[[.18,.17,.15,0],[.79,.18,.26,3],[.21,.76,.44,2],[.84,.78,.64,0],[.51,.11,1.45,4],[.06,.48,1.9,1],[.94,.52,2.25,5],[.18,.22,3.2,0],[.77,.17,3.58,2],[.20,.79,4.2,3],[.80,.83,4.57,1],[.48,.15,5.35,0],[.07,.50,5.9,4],[.94,.38,6.2,3],[.2,.21,7.0,2],[.78,.18,7.25,0],[.20,.80,7.48,1],[.81,.82,7.66,3],[.50,.12,7.94,0]];
  window.sara2027GrandCelebration=layer=>{
    let alive=true,raf=0,ac=null,bus=null,soundStarted=false,gesture=null;
    const start=performance.now(),elapsed=()=>Math.max(0,(performance.now()-start)/1000),reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const canvas=document.createElement('canvas');canvas.className='sara2027Fireworks';canvas.setAttribute('aria-hidden','true');let ctx=null;
    if(!reduce){try{ctx=canvas.getContext('2d');if(ctx)layer.prepend(canvas)}catch{}}
    if(ctx){
      const rays=56;
      const fireworks=events.map(([x,y,time,col])=>({x,y,time,col,parts:Array.from({length:rays},(_,i)=>({a:i/rays*Math.PI*2+(Math.random()-.5)*.065,r:(i%4===0?.72:1)*(.76+Math.random()*.28),c:i%5===0?1:col,phase:Math.random()*6.28,life:1.6+Math.random()*.8}))}));
      let last=0;
      function frame(now){
        if(!alive||elapsed()>=10)return;if(now-last<29){raf=requestAnimationFrame(frame);return}last=now;
        const w=layer.clientWidth,h=layer.clientHeight,d=Math.min(window.devicePixelRatio||1,1.5),t=elapsed();
        if(!w||!h){raf=requestAnimationFrame(frame);return}if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){canvas.width=Math.round(w*d);canvas.height=Math.round(h*d)}
        ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h);ctx.globalCompositeOperation='lighter';
        for(const f of fireworks){
          const age=t-f.time,cx=f.x*w,cy=f.y*h,scale=Math.min(w,h)*.26;if(age<-.5||age>2.6)continue;
          if(age<0){const p=1+age/.5,y=h+(cy-h)*p,x=cx+(1-p)*20;ctx.strokeStyle='rgba(255,215,125,.65)';ctx.lineWidth=1.7;ctx.beginPath();ctx.moveTo(x,y+34);ctx.lineTo(x,y);ctx.stroke();ctx.fillStyle='#fff2b5';ctx.beginPath();ctx.arc(x,y,2.2,0,7);ctx.fill();continue}
          const radius=scale*(.5+age*.28),glow=ctx.createRadialGradient(cx,cy,0,cx,cy,radius);glow.addColorStop(0,`rgba(${colors[f.col]},${.23*Math.exp(-age*2.5)})`);glow.addColorStop(.32,`rgba(${colors[f.col]},${.085*Math.exp(-age)})`);glow.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=glow;ctx.fillRect(cx-radius,cy-radius,radius*2,radius*2);
          for(const p of f.parts){if(age>p.life)continue;const alpha=Math.pow(1-age/p.life,.75),r=scale*p.r*(1-Math.exp(-age*2.4)),back=scale*p.r*(1-Math.exp(-Math.max(0,age-.18)*2.4)),px=cx+Math.cos(p.a)*r,py=cy+Math.sin(p.a)*r+17*age*age,tx=cx+Math.cos(p.a)*back,ty=cy+Math.sin(p.a)*back+17*Math.max(0,age-.18)**2;ctx.lineCap='round';ctx.strokeStyle=`rgba(${colors[p.c]},${alpha*.17})`;ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(tx,ty);ctx.lineTo(px,py);ctx.stroke();ctx.strokeStyle=`rgba(${colors[p.c]},${alpha*.85})`;ctx.lineWidth=1.45;ctx.stroke();ctx.fillStyle=`rgba(255,245,208,${alpha*(.65+.35*Math.cos(age*19+p.phase))})`;ctx.beginPath();ctx.arc(px,py,1.2,0,Math.PI*2);ctx.fill()}
        }
        ctx.globalCompositeOperation='source-over';raf=requestAnimationFrame(frame);
      }
      raf=requestAnimationFrame(frame);
    }
    // Never stop, change the level of, or compete with an already playing video/radio.
    const mediaPlaying=()=>[...document.querySelectorAll('audio,video')].some(m=>!m.paused&&!m.ended&&!m.muted&&m.volume>0);
    function playRemaining(){
      if(!alive||soundStarted||elapsed()>8.5||!ac||ac.state!=='running'||mediaPlaying())return;
      soundStarted=true;
      try{
        const noise=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),data=noise.getChannelData(0);for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
        bus=ac.createGain();bus.gain.value=.24;const limiter=ac.createDynamicsCompressor();bus.connect(limiter);limiter.connect(ac.destination);const passed=elapsed(),origin=ac.currentTime+.04-passed;
        function sound(t,duration,type,freq,level){if(t<ac.currentTime)return;const source=ac.createBufferSource();source.buffer=noise;const filter=ac.createBiquadFilter();filter.type=type;filter.frequency.value=freq;filter.Q.value=.6;const env=ac.createGain();env.gain.setValueAtTime(.0001,t);env.gain.exponentialRampToValueAtTime(level,t+.009);env.gain.exponentialRampToValueAtTime(.0001,t+duration);source.connect(filter);filter.connect(env);env.connect(bus);source.start(t,0);source.stop(t+duration+.02)}
        for(const e of events){if(e[2]<passed)continue;const t=origin+e[2],accent=.75+Math.random()*.25;sound(t,.58,'lowpass',185,accent);sound(t,.15,'bandpass',1100,.55);sound(t+.075,.82,'lowpass',470,.18);for(let j=0;j<5;j++)sound(t+.10+j*.11+Math.random()*.07,.075,'highpass',2200,.12+Math.random()*.05)}
      }catch{}
    }
    function trySound(){if(!alive||soundStarted||mediaPlaying())return;try{const Audio=window.AudioContext||window.webkitAudioContext;if(!Audio)return;if(!ac||ac.state==='closed')ac=new Audio();if(ac.state==='running')playRemaining();else void ac.resume().then(playRemaining).catch(()=>{})}catch{}}
    // Browser autoplay restrictions are respected. Try only for this greeting,
    // and allow a subsequent gesture to unlock audio without interrupting media.
    if(!mediaPlaying()){trySound();gesture=()=>trySound();document.addEventListener('pointerdown',gesture,{passive:true});document.addEventListener('keydown',gesture)}
    return ()=>{alive=false;if(raf)cancelAnimationFrame(raf);if(gesture){document.removeEventListener('pointerdown',gesture);document.removeEventListener('keydown',gesture)}if(bus){try{bus.disconnect()}catch{}}if(ac){try{void ac.close().catch(()=>{})}catch{}}canvas.remove()};
  };
})();
