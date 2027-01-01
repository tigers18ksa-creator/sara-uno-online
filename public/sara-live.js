(()=>{const s=window.saraBroadcastSocket;if(!s)return;let live={active:false},stream=null,broadcasting=false,micEnabled=true,watching=false,peers=new Map(),viewerPeer=null,tick=null;const css=document.createElement('style');css.textContent=`#saraLiveBtn{font-size:11px!important;padding:5px 7px!important;white-space:nowrap!important;flex:none!important;border-radius:0!important;background:#083eae!important;color:#fff!important;border:0!important;box-shadow:none!important;font-weight:900!important;clip-path:polygon(0% 30%,5% 19%,12% 16%,18% 7%,29% 10%,40% 2%,49% 7%,61% 1%,73% 7%,84% 4%,96% 12%,91% 22%,100% 32%,96% 46%,100% 56%,94% 68%,97% 81%,84% 88%,72% 90%,60% 96%,48% 92%,36% 100%,24% 93%,14% 97%,9% 85%,0% 80%,5% 66%,0% 55%,4% 42%)!important}#saraLiveBtn.on{background:#e20b18!important;border:0!important;box-shadow:none!important}#saraLiveModal{position:fixed!important;inset:0!important;z-index:999999!important;background:#000d!important;display:flex;align-items:center;justify-content:center;padding:0!important}#saraLiveModal[hidden]{display:none!important}#saraLivePanel{width:100%!important;max-width:none!important;height:100dvh!important;max-height:none!important;background:#17111e;border:1px solid #ae8a61;border-radius:17px;overflow:hidden;display:flex;flex-direction:column;color:white;direction:rtl}#saraLiveHead{display:flex;align-items:center;gap:8px;padding:10px;background:#22192b;font-size:13px}#saraLiveHead b{color:#ff4d65}#saraLiveVideoBox{position:relative;flex:1;min-height:0;background:#07070b}#saraLiveVideo{width:100%!important;height:100%!important;object-fit:cover!important;background:#000!important}#saraLiveOverlay{position:absolute;bottom:5px;right:5px;left:5px;max-height:42%;overflow:auto;pointer-events:none;text-shadow:0 1px 4px #000;background:linear-gradient(transparent,#0006)}.saraLiveLine{padding:4px 6px;font-size:14px;font-weight:500;color:white}.saraLiveLine strong{font-weight:800}.saraLiveJoin{font-size:12px;text-align:center;color:#f6d18a}#saraLiveComposer{display:flex;gap:6px;padding:10px;background:#241c2b}#saraLiveInput{flex:1;min-width:0;background:#fff;color:#111;border:0;border-radius:20px;padding:9px}#saraLiveComposer button,#saraLiveHead button{border:0;border-radius:12px;padding:7px 10px;background:#67425d;color:#fff}#saraLiveControls{display:flex;gap:7px;justify-content:center;padding:6px;background:#211725}#saraLiveControls button{background:#6c3347;color:white;border:0;border-radius:10px;padding:7px}#saraLiveControls[hidden]{display:none!important}`;document.head.append(css);const modal=document.createElement('div');modal.id='saraLiveModal';modal.hidden=true;modal.innerHTML='<section id="saraLivePanel"><div id="saraLiveHead"><b>🔴 LIVE</b><span id="saraLiveTimer">00:00</span><span id="saraLiveCount">👁 0</span><button id="saraLiveClose" style="margin-right:auto">✕</button></div><div id="saraLiveVideoBox"><video id="saraLiveVideo" autoplay playsinline muted></video><div id="saraLiveOverlay"></div></div><div id="saraLiveControls" hidden><button id="saraLiveStart" style="background:#b31935">🔴 بدء البث</button><button id="saraLiveMute">🎤 كتم</button><button id="saraLiveClear">🗑 مسح التعليقات</button><button id="saraLiveEnd">إنهاء البث</button></div><form id="saraLiveComposer"><input id="saraLiveInput" maxlength="250" placeholder="اكتب تعليقاً..." autocomplete="off"><button type="submit">إرسال</button><button type="button" id="saraLiveHeart">❤️</button></form></section>';document.body.append(modal);const $=id=>document.getElementById(id);const btn=document.createElement('button');btn.id='saraLiveBtn';btn.type='button';btn.textContent='◉ LIVE';const place=()=>{const avatar=$('saraTopAvatar');if(avatar?.parentElement&&!btn.isConnected)avatar.before(btn)};new MutationObserver(place).observe(document.body,{childList:true,subtree:true});place();btn.disabled=true;btn.style.opacity='0.5';const owner=()=>!!window.saraBroadcastIsOwner?.();const video=$('saraLiveVideo');const config={iceServers:[{urls:'stun:stun.l.google.com:19302'},{urls:'stun:stun1.l.google.com:19302'}]};const closePeers=()=>{for(const pc of peers.values()){pc.onconnectionstatechange=null;pc.close()}peers.clear();if(viewerPeer){viewerPeer.onconnectionstatechange=null;viewerPeer.close();viewerPeer=null}};let cameraStream=null,filterFrame=0,filterFrameType='',filterCanvas=null,filterSource=null,filterChoice='none',zoomLevel=1,cameraZoom=null,focusTimer=0,zoomTimer=0,focusRestoreTimer=0;
let cameraGeneration=0,cameraPrepare=null,starting=false,processingPromise=null,filteredTrack=null;
const releaseProcessing=()=>{
 if(filterFrame){if(filterFrameType==='video')filterSource?.cancelVideoFrameCallback?.(filterFrame);else cancelAnimationFrame(filterFrame);}
 filterFrame=0;filterFrameType='';
 if(filterSource){filterSource.pause();filterSource.srcObject=null;filterSource.remove();}
 filterSource=null;
 filteredTrack?.stop();filteredTrack=null;
 if(filterCanvas){filterCanvas.width=0;filterCanvas.height=0;filterCanvas=null;}
};
const stopLocal=()=>{
 cameraGeneration++;cameraPrepare=null;processingPromise=null;starting=false;
 clearTimeout(focusTimer);clearTimeout(zoomTimer);clearTimeout(focusRestoreTimer);
 cameraZoom=null;clearTimeout(qualityTimer);releaseProcessing();
 cameraStream?.getTracks().forEach(t=>t.stop());cameraStream=null;
 stream?.getTracks().forEach(t=>t.stop());stream=null;
 video.pause();video.srcObject=null;broadcasting=false;
 $('saraLiveStart').disabled=false;setLiveZoom(1);$('saraLiveZoom').hidden=true;
};const close=()=>{if(broadcasting&&owner())return alert('أنهِ البث أولاً قبل إغلاق النافذة');if((stream||cameraStream||cameraPrepare||starting)&&!broadcasting){stopLocal();video.srcObject=null}modal.hidden=true;if(watching){s.emit('saraLiveWatch',{watching:false});watching=false}if(!owner()||!stream){viewerPeer?.close();viewerPeer=null;video.srcObject=null}};const liveNameColors=['#ffb8c8','#86c7ff','#d8adff','#80e0b0','#ffd279','#ff9d8b','#8ee3e7','#c5e68b'];const colorForLiveName=name=>{let h=2166136261;for(const ch of String(name||'')){h=Math.imul(h^ch.codePointAt(0),16777619)}return liveNameColors[(h>>>0)%liveNameColors.length]};const comment=item=>{const el=document.createElement('div');el.className='saraLiveLine';if(item.join)el.classList.add('saraLiveJoin');const name=document.createElement('strong');name.textContent=item.name+': ';if(!item.join)name.style.color=colorForLiveName(item.name);el.append(name,document.createTextNode(item.text));$('saraLiveOverlay').append(el);if(item.join)setTimeout(()=>el.remove(),4000);while($('saraLiveOverlay').children.length>45)$('saraLiveOverlay').firstChild.remove();$('saraLiveOverlay').scrollTop=$('saraLiveOverlay').scrollHeight};const extraCss=document.createElement('style');extraCss.textContent=`#saraLiveCount{cursor:pointer;border:1px solid #ef6489;border-radius:14px;padding:5px 9px}#saraLiveViewerPanel{position:absolute;top:48px;right:12px;z-index:8;max-height:45vh;overflow:auto;background:#241627;border:1px solid #e75a82;border-radius:14px;padding:12px;box-shadow:0 6px 24px #0009;min-width:185px}#saraLiveViewerPanel[hidden],#saraLiveEndedScreen[hidden]{display:none!important}.saraLiveJoin{background:#64263caa;border:1px solid #fa7caa;border-radius:18px;text-align:center;margin:4px 0;color:#fff}#saraLiveHearts{position:absolute;left:14px;bottom:12px;pointer-events:none;z-index:6}.saraFloatingHeart{position:absolute;bottom:0;left:0;font-size:27px;animation:saraHeartRise 1.8s ease-out forwards}@keyframes saraHeartRise{to{transform:translateY(-180px) translateX(30px) scale(1.5);opacity:0}}#saraLiveEndedScreen{position:absolute;inset:0;background:linear-gradient(#140e1bd9,#160e1bf0);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;z-index:7;text-align:center;padding:20px}#saraLiveEndedScreen strong{font-size:26px}#saraLiveEndedScreen button{background:#83223d;color:white;border:1px solid #ff709a;border-radius:14px;padding:13px 24px;font-weight:bold}#saraLiveHeart{font-size:23px;touch-action:manipulation}`;document.head.append(extraCss);$('saraLiveHead').insertAdjacentHTML('beforeend','<div id="saraLiveViewerPanel" hidden></div>');$('saraLiveVideoBox').insertAdjacentHTML('beforeend','<div id="saraLiveHearts"></div><div id="saraLiveEndedScreen" hidden><span style="font-size:65px">📹</span><strong>انتهى البث المباشر</strong><span>👑 تم إغلاق البث من قبل صاحب البث 👑</span><button id="saraLiveReturn">↩ العودة إلى المجلس</button></div>');const showEnded=()=>{$('saraLiveZoom').hidden=true;modal.hidden=false;$('saraLiveEndedScreen').hidden=false;$('saraLiveControls').hidden=true;$('saraLiveComposer').style.display='none';$('saraLiveViewerPanel').hidden=true};$('saraLiveReturn').onclick=()=>{modal.hidden=true;$('saraLiveEndedScreen').hidden=true;$('saraLiveComposer').style.display='flex';video.srcObject=null};const floatHeart=()=>{if(modal.hidden||!live.active||$('saraLiveHearts').childElementCount>=18)return;const el=document.createElement('span');el.className='saraFloatingHeart';el.textContent='❤️';el.style.left=Math.round(Math.random()*40)+'px';$('saraLiveHearts').append(el);setTimeout(()=>el.remove(),1850)};$('saraLiveCount').onclick=()=>{if(!live.active)return;const p=$('saraLiveViewerPanel');p.hidden=!p.hidden;if(!p.hidden)s.emit('saraLiveViewerList')};s.on('saraLiveViewerList',({names=[]}={})=>{const p=$('saraLiveViewerPanel');p.replaceChildren();const h=document.createElement('strong');h.textContent='👁 المشاهدون الآن ('+names.length+')';p.append(h);names.forEach(n=>{const d=document.createElement('div');d.textContent='🟢 '+n;d.style.padding='7px 0';p.append(d)})});s.on('saraLiveHeart',floatHeart);const tuneLiveVideoSender=async sender=>{try{
 const settings=sender.track?.getSettings?.()||{};
 const longEdge=Math.max(settings.width||0,settings.height||0);
 const params=sender.getParameters();if(!params.encodings?.length)return;
 const count=peers.size,limit=count>=5?1280:count>=3?1920:2560;
 const target=Math.min(longEdge||limit,limit);
 params.degradationPreference='balanced';
 params.encodings[0].scaleResolutionDownBy=Math.max(1,longEdge/limit);
 params.encodings[0].maxFramerate=count>=5?20:25;
 params.encodings[0].maxBitrate=target>1920?3500000:target>=1920?2500000:1500000;
 await sender.setParameters(params);
}catch(e){console.debug('Adaptive live quality remains enabled',e)}};
let qualityTimer=0;
const rebalanceLiveQuality=()=>{clearTimeout(qualityTimer);qualityTimer=setTimeout(()=>{
 for(const pc of peers.values())for(const sender of pc.getSenders())if(sender.track?.kind==='video')void tuneLiveVideoSender(sender);
},300)};const makePeer=async id=>{
 if(!stream||!broadcasting)return;
 const session=stream;
 // A viewer may request a fresh offer more than once. Never leave its old encoder running.
 const old=peers.get(id);if(old){peers.delete(id);old.onconnectionstatechange=null;old.close();}
 const pc=new RTCPeerConnection(config);peers.set(id,pc);
 const current=()=>stream===session&&peers.get(id)===pc;
 try{
  for(const track of session.getTracks())pc.addTrack(track,session);
  pc.onicecandidate=e=>{if(current()&&e.candidate)s.emit('saraLiveSignal',{to:id,data:{candidate:e.candidate}})};
  pc.onconnectionstatechange=()=>{if(['failed','closed','disconnected'].includes(pc.connectionState)){if(current()){peers.delete(id);rebalanceLiveQuality();}pc.onconnectionstatechange=null;pc.close()}};
  const offer=await pc.createOffer();if(!current())return;
  await pc.setLocalDescription(offer);if(!current())return;
  s.emit('saraLiveSignal',{to:id,data:{description:pc.localDescription}});
  rebalanceLiveQuality();
 }catch(e){if(current())peers.delete(id);pc.onconnectionstatechange=null;pc.close();throw e;}
};const filterPresets=[['أصلي','none'],['طبيعي','brightness(1.06) contrast(1.05) saturate(1.07)'],['دافئ','brightness(1.07) sepia(.22) saturate(1.2)'],['مشرق','brightness(1.2) contrast(1.06) saturate(1.12)'],['سينمائي','contrast(1.22) saturate(.84) brightness(.94)'],['بارد','hue-rotate(12deg) saturate(.9) brightness(1.08)'],['ناعم','brightness(1.12) contrast(.92) saturate(1.05)'],['أبيض وأسود','grayscale(1) contrast(1.12)']];const filterStyle=document.createElement('style');filterStyle.textContent='#saraLiveFilters{position:absolute;bottom:8px;left:5px;right:5px;z-index:12;background:#191321ee;border:1px solid #9c688d;border-radius:15px;padding:12px;color:#fff}#saraLiveFilters[hidden]{display:none!important}#saraLiveFilterOptions{display:flex;overflow-x:auto;gap:8px;padding-top:10px}#saraLiveFilterOptions button{min-width:82px;padding:12px 7px;border-radius:12px;border:1px solid #79647a;background:#34283c;color:white;font-size:12px}#saraLiveFilterOptions button.active{border:2px solid #e58bff;background:#673b78}#saraLiveFilterToggle{background:#6c3347;color:#fff;border:0;border-radius:10px;padding:7px}';document.head.append(filterStyle);$('saraLiveControls').insertAdjacentHTML('beforeend','<button id="saraLiveFilterToggle" type="button">✨ فلاتر</button>');$('saraLiveVideoBox').insertAdjacentHTML('beforeend','<div id="saraLiveFilters" hidden><div style="display:flex;justify-content:space-between;align-items:center"><strong>✨ فلاتر جاهزة</strong><button id="saraLiveFilterClose" type="button" style="background:none;color:white;border:0;font-size:20px">✕</button></div><div id="saraLiveFilterOptions"></div></div>');const filterOptions=$('saraLiveFilterOptions');filterPresets.forEach(([name,value])=>{const b=document.createElement('button');b.type='button';b.textContent=name;b.onclick=()=>{filterChoice=value;filterOptions.querySelectorAll('button').forEach(x=>x.classList.toggle('active',x===b));if(stream)void ensureProcessingIfNeeded();};if(value==='none')b.classList.add('active');filterOptions.append(b)});$('saraLiveFilterToggle').onclick=()=>{$('saraLiveFilters').hidden=!$('saraLiveFilters').hidden};$('saraLiveFilterClose').onclick=()=>{$('saraLiveFilters').hidden=true};
const zoomStyle=document.createElement('style');
zoomStyle.textContent='#saraLiveZoom{display:flex;align-items:center;gap:10px;padding:7px 12px;background:#211725;color:#fff;flex:none}#saraLiveZoom[hidden]{display:none!important}#saraLiveZoom label{font-size:13px;font-weight:bold;white-space:nowrap}#saraLiveZoomRange{flex:1;min-width:0;width:100%;direction:ltr;accent-color:#e58bff;touch-action:pan-y;margin:0;height:32px}#saraLiveZoomReset{background:#6c3347;color:#fff;border:0;border-radius:10px;min-width:49px;min-height:36px;font-weight:bold;padding:6px 9px}#saraLiveZoomValue{direction:ltr;min-width:40px;text-align:center;font-variant-numeric:tabular-nums;font-size:13px;font-weight:bold}';
document.head.append(zoomStyle);
$('saraLiveControls').insertAdjacentHTML('afterend','<div id="saraLiveZoom" hidden><label for="saraLiveZoomRange">🔍 زوم</label><input id="saraLiveZoomRange" type="range" min="1" max="4" step="0.1" value="1" dir="ltr" aria-label="تقريب وتبعيد الكاميرا"><output id="saraLiveZoomValue" for="saraLiveZoomRange" dir="ltr">1×</output><button type="button" id="saraLiveZoomReset" aria-label="إعادة الزوم إلى الحجم الطبيعي">1×</button></div>');
// Serialize all camera constraints, so autofocus and zoom cannot reset one another.
const cameraConstraintQueues=new WeakMap();
const cameraCapabilities=track=>{try{return track?.getCapabilities?.()||{}}catch{return {}}};
const applyCameraSettings=(track,settings)=>{
 const previous=cameraConstraintQueues.get(track)||Promise.resolve();
 const next=previous.catch(()=>{}).then(async()=>{
  if(cameraStream?.getVideoTracks()[0]!==track||track.readyState!=='live')return false;
  const constraints={...(track.getConstraints?.()||{})};
  const keys=Object.keys(settings);
  if(typeof constraints.zoom==='boolean')delete constraints.zoom;
  keys.forEach(key=>delete constraints[key]);
  constraints.advanced=(constraints.advanced||[]).map(item=>{
   const copy={...item};keys.forEach(key=>delete copy[key]);return copy;
  }).filter(item=>Object.keys(item).length);
  try{
   await track.applyConstraints({...constraints,advanced:[...constraints.advanced,settings]});
   return cameraStream?.getVideoTracks()[0]===track;
  }catch(e){console.debug('Optional camera setting not available',e);return false;}
 });
 cameraConstraintQueues.set(track,next);
 return next;
};
const configureCameraDetail=async track=>{
 const cap=cameraCapabilities(track);
 const modes=cap.focusMode||[];
 if(modes.includes('continuous'))await applyCameraSettings(track,{focusMode:'continuous'});
 else if(modes.includes('single-shot'))await applyCameraSettings(track,{focusMode:'single-shot'});
 // Only a modest hardware sharpness increase; never fake optical focus with a heavy filter.
 const range=cap.sharpness,current=track.getSettings?.().sharpness;
 if(range&&Number.isFinite(current)&&Number.isFinite(range.min)&&Number.isFinite(range.max)&&range.max>range.min){
  const desired=range.min+0.6*(range.max-range.min);
  const target=range.step>0?range.min+Math.floor((desired-range.min)/range.step)*range.step:desired;
  if(target>current)await applyCameraSettings(track,{sharpness:target});
 }
};
const refocusSingleShot=()=>{
 const track=cameraStream?.getVideoTracks()[0];
 const modes=cameraCapabilities(track).focusMode||[];
 if(track&&modes.includes('single-shot')&&!modes.includes('continuous'))void applyCameraSettings(track,{focusMode:'single-shot'});
};
const scheduleSingleShot=()=>{
 clearTimeout(focusTimer);
 focusTimer=setTimeout(refocusSingleShot,250);
};
// Prefer the camera's own zoom over resampling pixels. A per-camera state
// serializes slider changes and prevents stale requests from affecting a new live.
const initCameraZoom=track=>{
 const cap=cameraCapabilities(track).zoom;
 const initial=Number(track.getSettings?.().zoom);
 if(!cap||!Number.isFinite(cap.min)||!Number.isFinite(cap.max)||cap.max<=cap.min||!Number.isFinite(initial)||initial<=0)return null;
 return {track,cap,base:initial,applied:initial,busy:false,attempted:null};
};
const getNativeZoomTarget=state=>{
 const {min,max,step}=state.cap;
 const wanted=Math.min(max,Math.max(min,state.base*zoomLevel));
 if(zoomLevel===1)return state.base;
 if(!Number.isFinite(step)||step<=0)return wanted;
 return Math.max(state.base,Math.min(max,Number((min+Math.floor((wanted-min)/step+1e-6)*step).toFixed(6))));
};
const applyCameraZoom=async state=>{
 if(!state||state.busy||cameraZoom!==state)return;
 state.busy=true;
 try{
  while(cameraZoom===state&&state.track.readyState==='live'){
   const target=getNativeZoomTarget(state);
   if(Math.abs(target-state.applied)<0.0001||target===state.attempted)break;
   state.attempted=target;
   await applyCameraSettings(state.track,{zoom:target});
   if(cameraZoom!==state)break;
   const actual=Number(state.track.getSettings?.().zoom);
   if(Number.isFinite(actual)&&actual>0)state.applied=actual;
  }
 }finally{state.busy=false;if(cameraZoom===state){scheduleSingleShot();void ensureProcessingIfNeeded();}}
};
const setLiveZoom=value=>{
 const n=Number(value);
 zoomLevel=Number.isFinite(n)?Math.max(1,Math.min(4,n)):1;
 $('saraLiveZoomRange').value=String(zoomLevel);
 const label=zoomLevel.toFixed(1).replace(/\.0$/,'')+'×';
 $('saraLiveZoomValue').textContent=label;
 $('saraLiveZoomRange').setAttribute('aria-valuetext',label);
 if(cameraZoom){clearTimeout(zoomTimer);zoomTimer=setTimeout(()=>{if(cameraZoom){cameraZoom.attempted=null;void applyCameraZoom(cameraZoom)}},100);}else if(stream)void ensureProcessingIfNeeded();
};
$('saraLiveZoomRange').oninput=e=>{if(owner()&&stream)setLiveZoom(e.target.value)};
$('saraLiveZoomRange').onchange=()=>{if(owner()&&stream){if(cameraZoom){clearTimeout(zoomTimer);cameraZoom.attempted=null;void applyCameraZoom(cameraZoom)}scheduleSingleShot()}};
$('saraLiveZoomReset').onclick=()=>{if(owner()&&stream){setLiveZoom(1);scheduleSingleShot()}};
// Tap-to-focus uses the camera API, not a display-only sharpening effect.
// Translate the visible cover/crop position back into camera coordinates.
const tapFocusPoint=(clientX,clientY,rect,width,height,crop)=>{
 const fit=Math.max(rect.width/width,rect.height/height);
 const clamp=n=>Math.min(1,Math.max(0,n));
 const u=(clientX-rect.left+(width*fit-rect.width)/2)/(width*fit);
 const v=(clientY-rect.top+(height*fit-rect.height)/2)/(height*fit);
 return {x:clamp(.5+(u-.5)/crop),y:clamp(.5+(v-.5)/crop)};
};
video.addEventListener('click',async e=>{
 if(!owner()||!stream||!cameraStream||modal.hidden)return;
 const track=cameraStream.getVideoTracks()[0];
 const modes=cameraCapabilities(track).focusMode||[];
 const pointSupported=!!navigator.mediaDevices.getSupportedConstraints?.().pointsOfInterest;
 const mode=modes.includes('continuous')?'continuous':modes.includes('single-shot')?'single-shot':null;
 if(!mode||(!pointSupported&&mode==='continuous'&&!modes.includes('single-shot')))return;
 const rect=video.getBoundingClientRect();
 if(!rect.width||!rect.height)return;
 const ratio=cameraZoom?cameraZoom.applied/cameraZoom.base:1;
 const width=video.videoWidth||track.getSettings?.().width||0,height=video.videoHeight||track.getSettings?.().height||0;if(!width||!height)return;
 const point=tapFocusPoint(e.clientX,e.clientY,rect,width,height,filteredTrack?Math.max(1,zoomLevel/ratio):1);
 if(pointSupported){
  await applyCameraSettings(track,{focusMode:mode,pointsOfInterest:[point]});
 }else if(modes.includes('single-shot')){
  await applyCameraSettings(track,{focusMode:'single-shot'});
  if(mode==='continuous'){clearTimeout(focusRestoreTimer);focusRestoreTimer=setTimeout(()=>{if(cameraStream?.getVideoTracks()[0]===track)void applyCameraSettings(track,{focusMode:'continuous'})},900);}
 }else return;
});
// Preserve the published HD ceiling without decoding a 4K camera into a 1440p canvas.
// Prefer the direct camera track; software zoom/filters use one capped processing pipeline.
const openLiveCamera=async()=>{
 const devices=navigator.mediaDevices;
 const facingMode={exact:'environment'};
 const detailed={facingMode,width:{ideal:2560,max:2560},height:{ideal:1440,max:2560},frameRate:{ideal:25,max:25}};
 if(devices.getSupportedConstraints?.().focusMode)detailed.focusMode={ideal:'continuous'};
 if(devices.getSupportedConstraints?.().zoom){
  try{return await devices.getUserMedia({video:{...detailed,zoom:true},audio:false});}
  catch(e){if(['NotFoundError','SecurityError','NotAllowedError'].includes(e.name))throw e;}
 }
 try{return await devices.getUserMedia({video:detailed,audio:false});}
 catch(e){
  if(!['OverconstrainedError','NotReadableError','AbortError','TypeError'].includes(e.name))throw e;
  return devices.getUserMedia({video:{facingMode,width:{ideal:1920,max:1920},height:{ideal:1080,max:1920},frameRate:{ideal:24,max:25}},audio:false});
 }
};
const nativeCrop=()=>Math.max(1,zoomLevel/(cameraZoom?cameraZoom.applied/cameraZoom.base:1));
const needsProcessing=()=>filterChoice!=='none'||nativeCrop()>1.015;
const ensureProcessingIfNeeded=async()=>{
 if(!stream||!cameraStream||filteredTrack||!needsProcessing())return processingPromise;
 if(processingPromise)return processingPromise;
 const generation=cameraGeneration,session=stream,raw=cameraStream.getVideoTracks()[0];
 const job=(async()=>{
  const source=document.createElement('video');source.muted=true;source.playsInline=true;
  filterSource=source;source.srcObject=cameraStream;
  await source.play();
  if(generation!==cameraGeneration||stream!==session)return;
  const sw=source.videoWidth||raw.getSettings?.().width||1280,sh=source.videoHeight||raw.getSettings?.().height||720;
  const scale=Math.min(1,1920/Math.max(sw,sh));
  const canvas=document.createElement('canvas');filterCanvas=canvas;
  canvas.width=Math.max(2,Math.round(sw*scale/2)*2);canvas.height=Math.max(2,Math.round(sh*scale/2)*2);
  const ctx=canvas.getContext('2d',{alpha:false});
  if(!ctx||!canvas.captureStream)throw new Error('معالجة الفيديو غير مدعومة');
  ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='medium';
  let lastDraw=-Infinity,lastMedia=-1,lastFilter=null;
  const schedule=()=>{
   if(typeof source.requestVideoFrameCallback==='function'){filterFrameType='video';filterFrame=source.requestVideoFrameCallback(draw);}
   else{filterFrameType='raf';filterFrame=requestAnimationFrame(draw);}
  };
  const draw=(now=performance.now(),meta)=>{
   if(generation!==cameraGeneration||filterSource!==source)return;
   const width=source.videoWidth,height=source.videoHeight,media=meta?.mediaTime??source.currentTime;
   if(width&&height&&media!==lastMedia&&now-lastDraw>=1000/25-2){
    lastDraw=now;lastMedia=media;
    if(lastFilter!==filterChoice){ctx.filter=filterChoice;lastFilter=filterChoice;}
    const crop=nativeCrop(),cw=width/crop,ch=height/crop;
    ctx.drawImage(source,(width-cw)/2,(height-ch)/2,cw,ch,0,0,canvas.width,canvas.height);
   }
   schedule();
  };
  draw();
  const processed=canvas.captureStream(25).getVideoTracks()[0];
  if(!processed)throw new Error('تعذر تجهيز معالجة الفيديو');
  filteredTrack=processed; // Keep a single pipeline for the session, avoiding repeated encoder reallocations.
  session.removeTrack(raw);session.addTrack(processed);
  video.srcObject=session;void video.play().catch(()=>{});
  const existing=[...peers.entries()];
  await Promise.all(existing.map(async([id,pc])=>{
   const sender=pc.getSenders().find(x=>x.track?.kind==='video');
   if(!sender||peers.get(id)!==pc)return;
   try{await sender.replaceTrack(processed);if(peers.get(id)===pc)rebalanceLiveQuality();}
   catch(e){if(peers.get(id)===pc&&generation===cameraGeneration)void makePeer(id).catch(console.warn);}
  }));
 })().catch(e=>{
  if(generation!==cameraGeneration)return;
  // Keep the original capture running if software effects are unavailable.
  if(filteredTrack&&session.getVideoTracks().includes(filteredTrack)){session.removeTrack(filteredTrack);session.addTrack(raw);video.srcObject=session;}
  releaseProcessing();
  console.warn('Live software effects unavailable',e);
  alert('تعذر تشغيل الفلتر أو الزوم الرقمي، يستمر البث بالكاميرا الأصلية.');
 }).finally(()=>{if(generation===cameraGeneration)processingPromise=null;});
 processingPromise=job;return job;
};
const prepareFilteredStream=()=>{
 if(stream)return Promise.resolve(stream);
 if(cameraPrepare)return cameraPrepare;
 const generation=cameraGeneration;
 const job=(async()=>{
  const source=await openLiveCamera();
  if(generation!==cameraGeneration||modal.hidden){source.getTracks().forEach(t=>t.stop());return null;}
  cameraStream=source;
  const track=source.getVideoTracks()[0];if(!track)throw new Error('الكاميرا غير متاحة');
  await configureCameraDetail(track);
  if(generation!==cameraGeneration||cameraStream!==source)return null;
  cameraZoom=initCameraZoom(track);
  if('contentHint' in track)track.contentHint='detail';
  stream=new MediaStream([track]);
  video.srcObject=stream;video.muted=true;setLiveZoom(1);
  $('saraLiveZoom').hidden=!owner();
  track.addEventListener('ended',()=>{
   if(generation!==cameraGeneration||cameraStream!==source)return;
   if(broadcasting){s.emit('saraLiveStop');closePeers();}
   stopLocal();$('saraLiveStart').hidden=false;
   alert('توقفت الكاميرا من الجهاز. اضغط بدء البث لإعادة تشغيلها.');
  },{once:true});
  if(filterChoice!=='none')await ensureProcessingIfNeeded();
  return generation===cameraGeneration?stream:null;
 })().catch(e=>{if(generation===cameraGeneration)stopLocal();throw e;}).finally(()=>{if(cameraPrepare===job)cameraPrepare=null;});
 cameraPrepare=job;return job;
};
const begin=async()=>{
 $('saraLiveEndedScreen').hidden=true;$('saraLiveComposer').style.display='flex';modal.hidden=false;
 $('saraLiveControls').hidden=false;$('saraLiveStart').hidden=false;video.muted=true;
 if(stream){video.srcObject=stream;return;}
 try{const ready=await prepareFilteredStream();if(ready&&stream===ready)await video.play().catch(()=>{});}
 catch(e){if(!modal.hidden)alert('تعذر معاينة الكاميرا الخلفية: '+e.message);}
};
const startBroadcast=async()=>{
 if(broadcasting||starting)return;
 starting=true;$('saraLiveStart').disabled=true;
 const generation=cameraGeneration;
 let mic=null;
 try{
  const ready=await prepareFilteredStream();
  if(!ready||generation!==cameraGeneration||stream!==ready||modal.hidden)return;
  mic=await navigator.mediaDevices.getUserMedia({audio:true});
  if(generation!==cameraGeneration||stream!==ready||modal.hidden){mic.getTracks().forEach(t=>t.stop());return;}
  for(const track of mic.getAudioTracks()){track.enabled=micEnabled;ready.addTrack(track);}
  video.srcObject=ready;video.muted=true;await video.play().catch(()=>{});
  if(generation!==cameraGeneration||stream!==ready)return;
  broadcasting=true;$('saraLiveStart').hidden=true;s.emit('saraLiveStart');
 }catch(e){if(mic&&(!broadcasting||generation!==cameraGeneration))mic.getTracks().forEach(t=>{stream?.removeTrack(t);t.stop()});if(generation===cameraGeneration)alert('تعذر بدء البث أو فتح الميكروفون: '+e.message);}
 finally{if(generation===cameraGeneration){starting=false;$('saraLiveStart').disabled=false;}}
};
const resumeAudio=()=>{if(!watching||!live.active||modal.hidden)return;video.muted=false;video.volume=1;video.play().then(()=>{const b=document.getElementById('saraLiveResumeAudio');if(b)b.hidden=true}).catch(()=>{const b=document.getElementById('saraLiveResumeAudio');if(b)b.hidden=false})};
const audioButton=document.createElement('button');audioButton.id='saraLiveResumeAudio';audioButton.type='button';audioButton.textContent='🔊 اضغط لاستئناف الصوت';audioButton.hidden=true;audioButton.style.cssText='position:absolute;z-index:20;bottom:90px;left:50%;transform:translateX(-50%);padding:12px 18px;background:#a91c40;color:white;border:1px solid #fff;border-radius:14px;font-weight:bold';$('saraLiveVideoBox').append(audioButton);audioButton.onclick=resumeAudio;
const reconnectViewer=()=>{if(!watching||!live.active||modal.hidden)return;if(viewerPeer){viewerPeer.close();viewerPeer=null}video.srcObject=null;s.emit('saraLiveWatch',{watching:false});s.emit('saraLiveWatch',{watching:true});audioButton.hidden=false};
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&watching&&live.active&&!modal.hidden){resumeAudio();if(!viewerPeer||['failed','disconnected','closed'].includes(viewerPeer.connectionState))reconnectViewer()}});
window.addEventListener('pageshow',()=>{if(watching&&live.active&&!modal.hidden){reconnectViewer();resumeAudio()}});
window.addEventListener('focus',()=>{if(watching&&live.active&&!modal.hidden)resumeAudio()});
window.addEventListener('pagehide',()=>{if(broadcasting||stream||cameraStream||cameraPrepare){if(broadcasting)s.emit('saraLiveStop');closePeers();stopLocal();}else if(watching){closePeers();video.srcObject=null;}});
const watch=()=>{$('saraLiveZoom').hidden=true;$('saraLiveEndedScreen').hidden=true;$('saraLiveComposer').style.display='flex';modal.hidden=false;$('saraLiveControls').hidden=true;video.muted=false;video.srcObject=null;watching=true;s.emit('saraLiveWatch',{watching:true});s.emit('saraLiveSync')};btn.onclick=()=>{if(owner()){if(live.active){modal.hidden=false;$('saraLiveControls').hidden=false;$('saraLiveStart').hidden=true;if(!stream){s.emit('saraLiveStop');begin()}}else begin()}else if(live.active)watch()};$('saraLiveClose').onclick=close;$('saraLiveEnd').onclick=()=>{s.emit('saraLiveStop');stopLocal();closePeers();video.srcObject=null;showEnded()};$('saraLiveMute').onclick=()=>{micEnabled=!micEnabled;for(const t of stream?.getAudioTracks()||[])t.enabled=micEnabled;$('saraLiveMute').textContent=micEnabled?'🎤 كتم':'🔇 الصوت مكتوم'};$('saraLiveStart').onclick=startBroadcast;$('saraLiveClear').onclick=()=>{if(!owner())return;if(confirm('مسح جميع تعليقات البث عند الكل؟'))s.emit('saraLiveClearComments')};$('saraLiveComposer').onsubmit=e=>{e.preventDefault();const input=$('saraLiveInput');if(input.value.trim()){if(!live.active){input.value='';input.placeholder='ابدأ البث أولاً للتعليق';return}s.emit('saraLiveComment',{text:input.value.trim()});input.value=''}};$('saraLiveHeart').onclick=()=>{if(live.active){s.emit('saraLiveHeart');floatHeart()}};s.on('saraLiveState',state=>{live=state;btn.classList.toggle('on',!!state.active);btn.textContent='◉ LIVE';btn.disabled=!state.active&&!owner();btn.style.opacity=btn.disabled?'0.5':'1';btn.style.cursor=btn.disabled?'not-allowed':'pointer';$('saraLiveCount').textContent='👁 '+(state.viewers||0);if(!state.active&&(watching||broadcasting)){stopLocal();closePeers();watching=false;showEnded()}if(state.active&&owner()&&!stream&& !modal.hidden){$('saraLiveStart').hidden=false;$('saraLiveStart').textContent='إعادة تشغيل الكاميرا'}const n=state.active?Math.max(0,Math.floor((Date.now()-state.startedAt)/1000)):0;$('saraLiveTimer').textContent=String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')});setInterval(()=>{if(!live.active)return;const n=Math.max(0,Math.floor((Date.now()-live.startedAt)/1000));$('saraLiveTimer').textContent=String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')},1000);s.on('saraLiveViewerJoined',({id})=>makePeer(id).catch(console.warn));s.on('saraLiveViewerLeft',({id})=>{const pc=peers.get(id);peers.delete(id);if(pc){pc.onconnectionstatechange=null;pc.close()}rebalanceLiveQuality();});s.on('saraLiveSignal',async({from,data})=>{try{if(stream){const pc=peers.get(from);if(!pc)return;if(data.description)await pc.setRemoteDescription(data.description);if(data.candidate)await pc.addIceCandidate(data.candidate)}else if(watching){if(!viewerPeer){viewerPeer=new RTCPeerConnection(config);viewerPeer.ontrack=e=>{video.srcObject=e.streams[0];resumeAudio()};viewerPeer.onicecandidate=e=>{if(e.candidate)s.emit('saraLiveSignal',{to:from,data:{candidate:e.candidate}})};viewerPeer.onconnectionstatechange=()=>{if(watching&&live.active&&!modal.hidden&&['failed','disconnected'].includes(viewerPeer?.connectionState))reconnectViewer()}}if(data.description){await viewerPeer.setRemoteDescription(data.description);const answer=await viewerPeer.createAnswer();await viewerPeer.setLocalDescription(answer);s.emit('saraLiveSignal',{to:from,data:{description:viewerPeer.localDescription}})}if(data.candidate)await viewerPeer.addIceCandidate(data.candidate)}}catch(e){console.warn('Live connection',e)}});s.on('saraLiveComment',comment);s.on('saraLiveCommentsCleared',()=>{$('saraLiveOverlay').replaceChildren()});s.on('saraLiveHistory',items=>{$('saraLiveOverlay').replaceChildren();items.forEach(comment)});s.on('saraLiveEnded',()=>{if(!modal.hidden){closePeers();stopLocal();watching=false;showEnded()}});s.on('entered',()=>{s.emit('saraLiveSync');setTimeout(()=>{btn.disabled=!live.active&&!owner();btn.style.opacity=btn.disabled?'0.5':'1'},0)});s.on('roleGranted',()=>{btn.disabled=!live.active&&!owner();btn.style.opacity=btn.disabled?'0.5':'1'});s.on('connect',()=>s.emit('saraLiveSync'));
// Live invitation inside the public chat, kept in sync after message re-renders.
const inviteStyle=document.createElement('style');
inviteStyle.textContent='#saraChatLiveInvite{margin:10px 6px;padding:14px;border:1px solid #e05b78;border-radius:16px;background:linear-gradient(135deg,#291525,#4c1d36);color:#fff;text-align:center;box-shadow:0 3px 12px #0003}#saraChatLiveInvite .saraInviteBadge{display:inline-block;background:#cf173b;color:#fff;border-radius:20px;padding:3px 12px;font-weight:bold}#saraChatLiveInvite button{display:block;width:100%;margin-top:12px;padding:11px;border:0;border-radius:12px;background:#c51c40;color:white;font-weight:bold;font-size:14px}#saraChatLiveInvite button:disabled{background:#555;color:#ddd}';
document.head.append(inviteStyle);
let inviteSeenStart=0;
const syncLiveInvite=()=>{
 const chat=document.getElementById('messages');if(!chat)return;
 let card=document.getElementById('saraChatLiveInvite');
 if(!live.active&&!inviteSeenStart){if(card)card.remove();return}
 if(!card){card=document.createElement('div');card.id='saraChatLiveInvite';chat.append(card)}
 const active=!!live.active,stamp=Number(live.startedAt)||0;
 const key=(active?'on':'off')+':'+stamp;
 if(card.dataset.state===key)return;
 card.dataset.state=key;card.replaceChildren();
 const badge=document.createElement('span');badge.className='saraInviteBadge';badge.textContent=active?'🔴 LIVE · مباشر':'انتهى البث';
 const heading=document.createElement('div');heading.style.cssText='font-weight:bold;font-size:16px;margin-top:10px';heading.textContent=active?'🎥 تايقر بدأ بث مباشر':'تم إنهاء البث المباشر';
 const desc=document.createElement('div');desc.style.cssText='margin-top:7px;font-size:13px';desc.textContent=active?'اضغط للدخول والمشاهدة والتعليق':'البث غير متاح حاليًا';
 const enter=document.createElement('button');enter.type='button';enter.textContent=active?'▶ دخول البث المباشر':'انتهى البث';enter.disabled=!active;enter.onclick=()=>{if(live.active)btn.click()};
 card.append(badge,heading,desc,enter)
};
const chatTarget=document.getElementById('messages');
if(chatTarget)new MutationObserver(()=>{if((live.active||inviteSeenStart)&&!document.getElementById('saraChatLiveInvite'))syncLiveInvite()}).observe(chatTarget,{childList:true});
s.on('saraLiveState',state=>{if(state.active)inviteSeenStart=Number(state.startedAt)||Date.now();syncLiveInvite()});
})();