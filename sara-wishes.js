import {createHash} from 'node:crypto';

// Independent private records: never enter the public message/reaction history.
const FROM='__sara_wishes_2027__',PAGE=250;
const recipient=i=>`__sara_wishes_2027_page_${Math.floor(i/PAGE)}__`;
const slotId=i=>`sara-wish-2027-slot-${i}`;
const memberKey=name=>createHash('sha256').update(String(name||'').normalize('NFKC').trim().replace(/\s+/g,' ').toLocaleLowerCase('ar')).digest('hex');
const photoId=key=>createHash('sha256').update('sara-wish-2027-image:'+key).digest('hex').slice(0,24);
const beginnings=[
  'عسى الله يجعل 2027 سنة تليق بطيب قلبك، ويكتب لك فيها أجمل البدايات وأحلى الأخبار اللي تنتظرها.',
  'عسى هالسنة تكون سنة جبر خاطر وفرح ما ينتهي، وتلقى فيها من لطف ربك أكثر مما تمنيت.',
  'مع بداية عام جديد، عسى الله يفتح لك أبواب الخير من حيث ما تحتسب، ويبارك لك في كل خطوة تخطيها.',
  'عسى 2027 تحمل لك أيامًا خفيفة على روحك، وتكون بداية لكل حلم تأخر تحقيقه ولكل فرحة تمنيتها.',
  'عسى السنة الجديدة تجيك محملة بالسكينة والسرور، وتترك في قلبك ذكريات حلوة ما تنساها أبد.',
  'يا رب تكون 2027 عام تفرح فيه بقرب أمنياتك، وتشوف ثمار تعبك وصبرك وتفخر بكل خطوة وصلت لها.',
  'عسى الله يجعل كل يوم في هالسنة فرصة جديدة للفرح، ويقرّب منك الأمنيات اللي احتفظت فيها بقلبك.',
  'عسى 2027 تكون صفحة بيضاء مملوءة بالخير والبركة، وتلقى فيها أسبابًا جميلة تخليك تبتسم من قلب.',
  'يا رب تكون السنة القادمة أجمل من كل توقعاتك، وتحمل لك مفاجآت تسعد خاطرك وتريح بالك.',
  'عسى العام الجديد يكون بداية حكاية جميلة، فيها راحة بعد التعب وأمل بعد الانتظار وفرح بعد الصبر.',
  'عسى 2027 تجي ومعها العافية والطمأنينة، وكل لحظة فيها تكون ذكرى جميلة تستاهل الاحتفاظ فيها.',
  'مع كل يوم جديد في 2027، عسى الله يرزقك نصيبًا من الفرح يكفيك ويزيد، ويجعل دربك مليان خير.',
  'عسى هالسنة تحقق لك اللي كنت تدعي فيه بصمت، وتمنحك فرصًا أجمل من اللي كنت تتخيلها.',
  'عسى 2027 تعطيك أوقاتًا حلوة مع الناس اللي تحبهم، وتفتح لك دروبًا فيها النجاح وراحة البال.',
  'يا رب يكون العام الجديد عام بشائر ورضا، وتلقى فيه الخير في الأمور الصغيرة والكبيرة كلها.'
];
const middles=[
  'ربي يرزقك راحة البال، ويقويك على تحقيق أحلامك، ويبعد عنك كل ما يثقل خاطرك.',
  'ربي يكتب لك التوفيق في مساعيك، ويجعل التعب اللي بذلته سببًا لفرحة تستاهلها.',
  'ربي يحفظ لك أحبابك، ويجمعك معهم على المحبة والضحكة الصادقة واللحظات التي تبقى في القلب.',
  'ربي يجعل لك من كل عسر يسر، ومن كل انتظار بشارة، ومن كل خطوة بابًا للخير.',
  'الله يبارك لك في وقتك وصحتك وعافيتك، ويرزقك من الفرح ما يملأ قلبك بالرضا.',
  'ربي يحيطك بالناس الصادقين، ويمنحك الثقة بنفسك والشجاعة لبداية كل شيء جميل.',
  'الله يجعل أيامك مليئة بالتفاصيل الحلوة، والإنجازات اللي تفخر فيها، والأخبار اللي تشرح الصدر.',
  'ربي ييسر لك أمورك، ويفتح لك طرقًا جديدة ما كنت تتوقعها، ويكتب لك الخير في اختياراتك.',
  'الله يرزقك رزقًا طيبًا وبركة تدوم، ويخلي لقلبك مكانًا دائمًا للأمل والابتسامة.',
  'ربي يثبت خطاك، ويمنحك قلبًا مطمئنًا وروحًا مرتاحة، ويجعل اللي جاي أوسع من توقعاتك.',
  'الله يجعل كل لحظة صعبة مرت عليك بابًا لأيام أرحم، وكل تجربة درسًا يقربك من أحلامك.',
  'ربي يكتب لك أيامًا تتوازن فيها راحتك وطموحاتك، وتلقى فيها متعة الطريق قبل الوصول.'
];
const endings=[
  'وعسى نهاية السنة تكون وأنت تقول من قلبك: الحمد لله، جاني أجمل مما تمنيت.',
  'وعسى كل أمنية في بالك تلقى طريقها للواقع، وتبقى ضحكتك منوّرة أيام اللي يحبونك.',
  'وعسى كل يوم يذكرك إن القادم يستاهل الأمل، وإن أجمل لحظاتك ممكن تكون لسه قدامك.',
  'وعسى تجمعك السنة بأحبابك دوم على الخير، وتنسج لكم ذكريات حلوة تعيش معكم سنين.',
  'وعسى كل باب خير ينفتح لك يكون بداية لفرحة أكبر، وكل خطوة تقربك من الحياة اللي تتمناها.',
  'وعسى تلقى في نهاية كل يوم سببًا للامتنان، وفي بداية كل صباح فرصة تستحق الابتسامة.',
  'وعسى ما تمر عليك هالسنة إلا وهي تاركة في قلبك طمأنينة وفي حياتك أثرًا جميلًا.',
  'وعسى ما ينقص من حياتك إلا التعب، وما يزيد فيها إلا الستر والبركة والفرحة.',
  'وعسى لحظات النجاح والسكينة تخليك تتذكر هالسنة بكل ود، وتحمد ربك على جميل عطاياه.',
  'وعسى تحصد من تعبك نتائج تسعدك، ومن علاقاتك حبًا صادقًا، ومن أيامك ذكريات لا تنسى.',
  'وعسى حلمك الكبير يبدأ بخطوة بسيطة اليوم، وتكمل الطريق بقلب مطمئن وأمل ما ينطفي.',
  'وعسى تظل محاطًا بالمحبة، وتكون لك في هالسنة فرحة خاصة تحكي عنها طول العمر.'
];
export const WISH_COUNT=beginnings.length*middles.length*endings.length;
export function wishFor(index){
  // Bijective permutation of the 2160 combinations: no two slots use the same text.
  const n=(index*1031+317)%WISH_COUNT;
  return `${beginnings[n%beginnings.length]} ${middles[Math.floor(n/beginnings.length)%middles.length]} ${endings[Math.floor(n/(beginnings.length*middles.length))]}`;
}

export function installSaraWishes({io,store,users,postImage,now=Date.now}){
  let records=null,nextIndex=0,queue=Promise.resolve();
  const member=s=>{const u=users.get(s.data?.token);return s.connected&&u?.sid===s.id?u:null};
  const keyFor=s=>{const u=member(s);return u?memberKey(u.name):null};
  const enqueue=fn=>{const p=queue.then(fn);queue=p.catch(()=>{});return p};
  const duplicate=e=>/23505|duplicate key|already exists|unique constraint/i.test(String(e?.message||e));
  async function readAll(){
    const all=new Map();let max=-1;
    for(let page=0;page<Math.ceil(WISH_COUNT/PAGE);page++){
      const to=recipient(page*PAGE),rows=await store('private',{sender:FROM,other:to});
      if(!Array.isArray(rows))throw Error('Invalid wish records');
      let count=0;
      for(const row of rows){
        if(row.from!==FROM||row.to!==to)continue;
        const rec=JSON.parse(row.text||'{}');
        if(!Number.isInteger(rec.index)||rec.index<0||rec.index>=WISH_COUNT||recipient(rec.index)!==to||slotId(rec.index)!==row.id||!/^[a-f0-9]{64}$/.test(rec.key)||!['opened','closed','shared'].includes(rec.status)||typeof rec.wish!=='string')throw Error('Invalid wish row');
        count++;max=Math.max(max,rec.index);
        if(!all.has(rec.key)||rec.status!=='opened')all.set(rec.key,rec);
      }
      if(count<PAGE)break;
    }
    records=all;nextIndex=max+1;
  }
  async function ready(){if(!records)await readAll()}
  const final=rec=>rec&&rec.status!=='opened';
  function stateFor(key){const rec=records?.get(key);return {ok:true,available:!final(rec),opened:!!rec&&!final(rec)}}
  function notify(key,except){for(const s of io.sockets.sockets.values()){if(s!==except&&keyFor(s)===key)s.emit('saraWish2027State',stateFor(key))}}
  async function getOrCreate(key){
    await ready();if(records.has(key))return records.get(key);
    // Re-read before allocating a new slot, including after any storage conflict.
    for(let retry=0;retry<5;retry++){
      await readAll();if(records.has(key))return records.get(key);
      if(nextIndex>=WISH_COUNT)throw Error('Wish pool exhausted');
      const index=nextIndex,rec={key,index,status:'opened',wish:wishFor(index)};
      try{await store('add',{message:{id:slotId(index),from:FROM,to:recipient(index),name:'Wish 2027',text:JSON.stringify(rec),image:'',video:'',color:'#000000',time:now()}});records.set(key,rec);nextIndex=index+1;return rec}catch(e){if(!duplicate(e))throw e;records=null}
    }
    throw Error('Wish allocation busy');
  }
  async function saveFinal(rec,status){const next={...rec,status};await store('edit',{id:slotId(rec.index),text:JSON.stringify(next)});records.set(rec.key,next)}
  async function run(s,event,payload){
    const key=keyFor(s);if(!key)return {ok:false,error:'سجّل الدخول أولاً'};
    await ready();if(keyFor(s)!==key)return {ok:false,error:'تم تحديث الاتصال، حاول مرة ثانية'};
    if(event==='state')return stateFor(key);
    if(event==='open'){
      const rec=await getOrCreate(key);if(keyFor(s)!==key)return {ok:false,error:'تم تحديث الاتصال، حاول مرة ثانية'};
      if(final(rec))return {ok:true,available:false};
      return {ok:true,available:true,name:String(member(s).name).slice(0,24),wish:rec.wish};
    }
    const rec=records.get(key);if(!rec)return {ok:false,error:'افتح صندوق أمنياتك أولاً'};
    if(final(rec))return {ok:true,available:false,shared:rec.status==='shared'};
    if(event==='close'){await saveFinal(rec,'closed');notify(key,s);return {ok:true,available:false}}
    if(event==='share'){
      const image=payload?.image;
      if(typeof image!=='string'||image.length>650000||!/^data:image\/(jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(image))return {ok:false,error:'تعذر تجهيز صورة الأمنية، حاول مرة ثانية'};
      if(keyFor(s)!==key)return {ok:false,error:'تم تحديث الاتصال، حاول مرة ثانية'};
      // A deterministic public image ID makes retries idempotent, even across restarts.
      await postImage(member(s),image,photoId(key));
      try{await saveFinal(rec,'shared')}catch(e){records.set(key,{...rec,status:'shared'});console.warn('Wish shared; status retry needed');}
      notify(key,s);return {ok:true,available:false,shared:true};
    }
    return {ok:false,error:'الطلب غير معروف'};
  }
  io.on('connection',s=>{
    const events={saraWish2027Sync:'state',saraWish2027Open:'open',saraWish2027Close:'close',saraWish2027Share:'share'};
    for(const [name,event] of Object.entries(events))s.on(name,(payload,ack)=>{
      if(typeof ack!=='function'||!member(s))return;
      void enqueue(()=>run(s,event,payload)).then(ack).catch(()=>ack({ok:false,error:'تعذر إتمام الطلب، حاول مرة ثانية'}));
    });
  });
}
