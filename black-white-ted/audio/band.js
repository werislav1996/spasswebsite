// Kanal 13 · eigene Instrumente und Arrangements. Kein Netz, keine Audiodateien.
// Je zwei Takte aus Bassdrum, Snare, Gitarrenakzenten, Schlussfigur und Solomotiv.
// Gitarrensymbole: x gedämpft, X offener Akkord, / Vorschlag, - Pause.
const scores=[
  // Nachtperron: versetzte Schläge, Antwort der Bahnsteigglocke.
  [[0,3,6,10,13,16,19,23,26,30],[4,12,20,28],
    'X--x--x-X-x--x--','x--x-X-x--x-X--/',[0,3,5,-2],[12,15,19,18,15,12,10,7],.116],
  // Giesserei: Gegenakzent der Presse auf der Sieben.
  [[0,2,6,7,10,14,16,19,22,23,26,31],[4,12,20,27],
    'x-x---xxX-x---X-','x--x--xxX-x--x-x',[0,1,-5,-1],[0,12,13,7,6,1,6,7],.012],
  // Autobahn: Wechselanschlag mit offener letzter Achtel.
  [[0,2,5,7,8,10,13,14,16,18,21,23,24,26,29,30],[4,12,20,28],
    'X-xxX-xxX-xxX-x-','X-xxX-xxX-x--X-/',[0,-2,3,5],[12,19,24,22,19,14,15,10],0],
  // Shopping Hell: spätes Backbeat und absichtlich zu freundlicher Ladengong.
  [[0,3,7,9,14,16,19,22,25,27,30],[4,12,20,28,31],
    'X--x---x-X--x-x-','x--X--x--x-X--/-',[0,5,8,3],[12,16,19,23,19,12,14,10],.18],
  // Manege: 3+3+2 gegen den geraden Takt.
  [[0,3,6,8,11,14,16,19,22,24,27,30],[4,10,12,20,26,28],
    'X--x--x-X--x--x-','X--x--x-X--/--X-',[0,1,7,6],[12,13,16,19,18,16,13,12],.048],
  // Block 9: schwere Halftime mit leerem Raum vor dem Gitter.
  [[0,5,7,11,14,16,17,22,27,30],[8,24],
    'X----x-x---X--x-','Xx----x-X--x--/-',[0,-1,0,-5],[0,7,6,3,1,-1,0,12],.092],
  // Dosenwerk: zweistimmiger Galopp mit leerer erster Sechzehntel im Nachsatz.
  [[0,2,3,6,7,8,11,14,15,16,18,19,22,24,26,27,30],[4,12,20,28],
    'X-xx--xxX--x--xx','--xxX-x-X-xx--X-',[0,3,6,5],[0,12,15,17,18,17,15,7],0],
  // Vorstand: verschobene Siebenergruppe, Auftakt zur Schlussabstimmung.
  [[0,3,6,7,10,13,14,16,18,21,24,27,29,31],[4,12,20,28],
    'X--x--xX--x--xX-','x-x--X--x--X-x-/',[0,-1,6,-5],[12,19,24,23,18,15,13,12],.025]
];

const rate=24000,tau=2*Math.PI;
const freq=note=>440*2**((note-69)/12);
function noise(seed){
  let x=seed>>>0;
  return ()=>{x=(Math.imul(1664525,x)+1013904223)>>>0;return x/2147483648-1;};
}

// Karplus-Strong mit gebrochenem Verzögerungsglied. Die Anregung wird an
// der Plektrumposition ausgekämmt. Jede Saite erhält einen eigenen Anschlag.
function string(f,length,seed,mute){
  const random=noise(seed),delay=rate/f-.5,n=Math.floor(delay),frac=delay-n;
  const wire=new Float32Array(n),raw=new Float32Array(n),out=new Float32Array(length);
  const pick=Math.floor(n*(.128+.04*random()));
  let mean=0;
  for(let i=0;i<n;i++){
    const u=i/n;
    raw[i]=random()*.68+.9*Math.sin(tau*u)+.38*Math.sin(2*tau*u);
    mean+=raw[i];
  }
  for(let i=0;i<n;i++)wire[i]=(raw[i]-.48*raw[(i+pick)%n])-.52*mean/n;
  let prev=0,filtered=0,pos=0;
  const loss=mute?.958:.994;
  for(let k=0;k<length;k++){
    const v=wire[pos],avg=.5*(prev+v);
    wire[pos]=loss*(avg+(filtered-avg)*frac);
    out[k]=v;prev=v;filtered=avg;
    if(++pos===n)pos=0;
  }
  return out;
}

function amp(data,side,kind){
  const bass=kind==='bass',solo=kind==='lead',palm=kind==='palm';
  const root=bass?33:solo?64:45;
  const random=noise(4317+side*131+root);
  const tuning=(side?1.0027:.9978);
  const sequence=bass||solo?[0]:[0,7,12];
  for(let s=0;s<sequence.length;s++){
    const f=freq(root+sequence[s])*tuning*(1+random()*.0016);
    const delay=Math.round(rate*((side?.006:0)+s*.0042));
    const voice=string(f,data.length,6137+181*side+357*s+root,palm);
    for(let j=delay;j<data.length;j++)data[j]+=voice[j-delay]*[1,.68,.4][s];
  }
  let dc=0,cab=0,cap=0,bottom=0,phase=0;
  const f=freq(root),gain=palm?4.7:bass?1.52:solo?3.65:3.1;
  for(let i=0;i<data.length;i++){
    const t=i/rate;
    dc+=(data[i]-dc)*(bass?.006:.022);
    const pre=data[i]-dc+random()*.12*Math.exp(-t*240);
    const drive=Math.tanh(pre*gain+.14)-.139;
    // Hochmitten des Lautsprechers, Hochtonabfall, geschlossene Rückwand.
    cab+=(drive-cab)*(bass?.235:.56);
    cap+=(cab-cap)*(bass?.25:.63);
    bottom+=(cap-bottom)*.157;
    phase+=tau*f/rate;
    const sub=bass?.72*Math.sin(phase)+.14*Math.sin(phase*2):0;
    const body=cap+bottom*(bass?.22:.35)+sub;
    data[i]=Math.tanh(body*.95)*Math.exp(-t*(palm?8.8:bass?1.32:solo?1.4:2.2));
  }
}

// Eigenes Schlagzeug aus abklingenden Membranmoden, Snareteppich, Anschlag
// und inharmonischen Metallmoden. Die Klänge werden im Speicher einmal gedruckt.
function drum(data,kind){
  const rand=noise(9331+kind.charCodeAt(0)*23+kind.length);
  const metal=['hat','open','crash','rail','bell'].includes(kind);
  const cymbal=['hat','open','crash'].includes(kind);
  const base=cymbal?5120:kind==='rail'?674:kind==='bell'?432:kind==='snare'?183:kind==='tom'?123:50;
  const modes=cymbal?[1,1.13,1.39,1.51,1.74,1.927]:metal?[1,1.435,2.718,3.143,5.74]:[1,1.59,2.14];
  const phases=modes.map(()=>rand()*.22);
  const decay={kick:11,snare:14,tom:10,hat:54,open:11,crash:3.9,rail:15,bell:4}[kind];
  let last=0,filter=0;
  for(let i=0;i<data.length;i++){
    const t=i/rate,white=rand(),hiss=white-last;
    filter+=.45*(hiss-filter);last=white;
    const noiseTop=hiss-filter;
    let sum=0;
    const bend=metal?1:kind==='kick'?1+2.6*Math.exp(-t*44):1+.32*Math.exp(-t*65);
    for(let j=0;j<modes.length;j++){
      phases[j]+=tau*base*modes[j]*bend/rate;
      sum+=Math.sin(phases[j])*(cymbal?.095:1/(1+1.8*j));
    }
    const body=sum*Math.exp(-t*decay);
    const transient=(filter+.4*noiseTop)*Math.exp(-t*314);
    const value=kind==='kick'?body+.41*transient:
      kind==='snare'?.48*body+1.16*(filter+noiseTop*.53)*Math.exp(-t*17)+.39*transient:
      cymbal?.79*body+(noiseTop+filter*.33)*Math.exp(-t*decay)+.22*transient:
      body+transient*.535;
    data[i]=Math.tanh(value*(kind==='kick'?1.7:1.18));
  }
}

const lengths={kick:.49,snare:.36,tom:.48,hat:.102,open:.47,crash:1.34,rail:.33,bell:1.1,palm:.38,chord:1.12,bass:.95,lead:1.18};
const roots={bass:33,palm:45,chord:45,lead:64};

// Während das Titelblatt sichtbar ist, nach und nach je ein Instrument
// vorbereiten. Browser ohne Leerlauf-API erzeugen es beim ersten Anschlag.
const prepared=new Map(),attempted=new Set();
function renderVoice(name){
  const channels=['palm','chord','lead'].includes(name)?2:1;
  return Array.from({length:channels},(_,side)=>{
    const data=new Float32Array(Math.ceil(lengths[name]*rate));
    if(name in roots)amp(data,side,name);else drum(data,name);
    const tail=Math.floor(.017*rate);
    for(let i=0;i<tail;i++)data[data.length-1-i]*=i/tail;
    return data;
  });
}
if(typeof requestIdleCallback==='function'){
  const todo=['chord','bass','crash','kick','hat','snare','palm','lead','rail','bell','tom','open'];
  function warm(){
    const name=todo.shift();
    if(!attempted.has(name))prepared.set(name,renderVoice(name));
    if(todo.length)requestIdleCallback(warm,{timeout:400});
  }
  requestIdleCallback(warm,{timeout:450});
}
const fold=(note,lo)=>lo+((note-lo)%12+12)%12;
export class Band{
  constructor(ctx,musicBus){
    this.ctx=ctx;this.bus=musicBus;this.bank=new Map();this.block=0;this.level=-1;
    this.active=new Set();
  }
  sample(name){
    if(this.bank.has(name))return this.bank.get(name);
    const channels=prepared.get(name)||renderVoice(name);
    const buffer=this.ctx.createBuffer(channels.length,channels[0].length,rate);
    channels.forEach((data,side)=>buffer.getChannelData(side).set(data));
    prepared.delete(name);attempted.add(name);
    this.bank.set(name,buffer);
    return buffer;
  }
  play(name,when,level,rateChange=1,gate=Infinity,bend=1){
    const c=this.ctx,buffer=this.sample(name);
    const from=Math.max(c.currentTime,when);
    const length=Math.min(gate,buffer.duration/rateChange);
    if(length<.009||level<=0)return;
    // Leise Ausklänge im Hintergrund begrenzen. Ausgeplante Stimmen zählen erst ab Start.
    for(const a of this.active)if(a.until<=from)this.active.delete(a);
    if(this.active.size>=40)return;
    const src=c.createBufferSource(),env=c.createGain();
    src.buffer=buffer;src.playbackRate.setValueAtTime(rateChange,from);
    if(bend!==1)src.playbackRate.exponentialRampToValueAtTime(rateChange*bend,from+length*.67);
    const to=from+length;
    env.gain.setValueAtTime(0,from);
    env.gain.linearRampToValueAtTime(level,from+.002);
    env.gain.setValueAtTime(level,Math.max(from+.002,to-Math.min(.042,length*.26)));
    env.gain.linearRampToValueAtTime(0,to);
    src.connect(env);env.connect(this.bus);
    const token={until:to};this.active.add(token);
    src.onended=()=>{src.disconnect();env.disconnect();this.active.delete(token);};
    src.start(from);src.stop(to+.002);
  }
  step(level,tier,i,speed,delay,key,riff){
    const [kick,snare,left,right,changes,solo,swing]=scores[level];
    if(this.level!==level){this.level=level;this.block=0;}
    else if(i===0)this.block=(this.block+1)%4;
    const step=i%16,second=i>=16,tension=tier>=4,full=tier>=2;
    const t=this.ctx.currentTime+Math.max(0,delay)+(i%2?swing*speed:0);
    const ending=this.block===3&&second&&step>=12;
    const drift=changes[this.block]+(tension?-5:0);
    const accent=(second?right:left)[step],tap=accent!=='-';
    const offset=riff[step>>1];
    const note=key+drift+(i%8===0?0:offset)+(second&&step>11?5:0);
    const volume=.59*(tier===0?.58:tier>=4?1:.91);
    const hit=(name,v,ratio=1,span=Infinity,bend=1,offset=0)=>
      this.play(name,t+offset,v*volume,ratio,span,bend);
    const strings=(name,n,v,steps,bend=1,offset=0)=>
      hit(name,v,2**((n-roots[name])/12),steps*speed,bend,offset);
    if(kick.includes(i)||tier===5&&[1,9,17,25].includes(i)){
      hit('kick',step===0?.56:.455,1+level*.009);
    }
    if(snare.includes(i)){
      hit('snare',.43,1+(level%4-1)*.032);
      if(tension)hit('rail',.096,.82,Infinity,1,.009);
    }else if(full&&[3,11,22,30].includes(i))hit('snare',.098,1.12);
    if(ending)hit('tom',.235,1.24-.123*(step-12));
    const offBeat=i%4===2;
    if(i===0&&(this.block%2===0||tension))hit('crash',.102,.91+level*.025);
    if(i%(full?1:tier?2:4)===0){
      const open=(i===14||i===30||tier===3&&offBeat);
      hit(open?'open':'hat',open?.109:offBeat?.102:i%2?.047:.076,1+((i+level*3)%5)*.019);
    }
    if(i%4===0||tap&&tier>0){
      const bassNote=fold(note,29);
      strings('bass',bassNote,accent==='X'?.273:.23,tier&&tap?1.91:3.65);
    }
    if(tap&&(tier>0||accent==='X')){
      const palm=accent==='x';
      const root=fold(note,40)+(accent==='/'?5:0);
      strings(palm?'palm':'chord',root,palm?.19:.201,palm?1.35:accent==='/'?.88:3.8,accent==='/'?1.14:1);
    }
    // Helle Signatur je Bezirk. Viertelpausen lassen dem Kommentar Raum.
    const pulse=[6,7,2,11,3,14,6,13][level];
    if(step===pulse||tier===3&&step===pulse-2){
      hit([0,3,4].includes(level)?'bell':'rail',.108,2**((solo[second?3:0]-12)/12));
    }
    if((full||this.block===2)&&(i%4===1||tier===5&&i%4===3)){
      const degree=solo[(i>>2)%8];
      const pitch=key+drift+17+degree;
      const bend=tension&&i%8===5?1.12:1;
      const v=tier===5?.153:tension?.139:.105;
      strings('lead',pitch,v,tension?2.94:2.18,bend);
      if(i%8===1)strings('lead',pitch-12,v*.34,2.08,1,3*speed);
    }
  }
}
