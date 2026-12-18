'use strict';
// Ortsgeräusche aus kurzen, deterministischen Monoaufnahmen. Die einzelnen
// Schläge und Reflexe teilen sich einen Kanal samt Entfernung und Wandfilter.
// Derselbe Puffer kann bei einer Pause oder einem Kapitelwechsel weiterleben.
((L)=>{
  const rate=18000,cache=new Map();
  function render(ctx,key){
    if(cache.has(key))return cache.get(key);
    const recipe=clips[key];
    if(!recipe)return null;
    const clip=ctx.createBuffer(1,Math.ceil(recipe[0]*rate),rate),wave=clip.getChannelData(0);
    let seed=2811;
    const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    // Ausschwingender Resonanzkörper oder anhaltender Motor mit Drehzahlwechsel.
    function ring(at,len,hz,amp,to=hz,attack=.003,hold=0){
      const first=Math.floor(at*rate),n=Math.ceil(len*rate),end=Math.min(n,wave.length-first);
      let phase=0;
      for(let i=0;i<end;i++){
        const t=i/n,tail=Math.min(1,(1-t)/(1-hold));
        phase+=2*Math.PI/rate*(hz+(to-hz)*t);
        wave[first+i]+=amp*Math.sin(phase)*Math.min(1,i/(attack*rate))*tail*tail;
      }
    }
    // Rauschen zwischen zwei Grenzfrequenzen, z.B. Reibung und Druckluft.
    function hiss(at,len,low,high,amp,attack=.005,hold=0){
      const first=Math.floor(at*rate),n=Math.ceil(len*rate),end=Math.min(n,wave.length-first);
      const a=1-Math.exp(-2*Math.PI*high/rate),b=1-Math.exp(-2*Math.PI*low/rate);
      let lo=0,hi=0;
      for(let i=0;i<end;i++){
        const v=random()*2-1;
        hi+=a*(v-hi);lo+=b*(v-lo);
        wave[first+i]+=amp*(hi-lo)*Math.min(1,i/(attack*rate),(1-i/n)/(1-hold));
      }
    }
    function hit(at,hz,power,bright=false){
      ring(at,bright?.32:.15,hz,power,hz*(bright?.997:.71));
      ring(at+.005,bright?.44:.071,hz*(bright?2.63:1.8),power*.37);
      hiss(at,.09,bright?1300:90,bright?6700:1150,power*1.86);
    }
    function roll(at,step,count,pitch,power){
      for(let i=0;i<count;i++){
        hit(at,pitch*(.94+random()*.12),power*(i%2?.72:1));
        at+=step*(.95+random()*.12);step*=1.05;
      }
    }
    function shear(at,count,pitch,power){
      for(let i=0;i<count;i++){
        const t=at+.064*i,base=pitch*(1+.28*random());
        hit(t,base,power*(.65+.52*random()),true);
        ring(t+.018,.097,base*.74,.11*power,base*1.27);
      }
    }
    recipe[1]({ring,hiss,hit,roll,shear,random});
    let peak=.001;
    for(const v of wave)peak=Math.max(peak,Math.abs(v));
    for(let i=0;i<wave.length;i++)wave[i]*=.89/peak*Math.min(1,(wave.length-1-i)/190);
    cache.set(key,clip);
    return clip;
  }
  const clips={
    // Sonnenhof: Blinker, Spannungsrisse in der Verglasung, Bruch und
    // klemmende Zweiklanghupe. Keine Sirene der Alarmanlage.
    indicator:[1.78,({hit})=>{
      for(const t of [0,.85]){hit(t,563,.62);hit(t+.41,818,.39);}
    }],
    'glass.warning':[1.84,({hit,hiss,shear})=>{
      hit(0,192,.52);hit(.079,313,.33);hiss(.02,1.6,740,4100,.19,.23);
      shear(.38,3,1720,.25);shear(1.04,4,2470,.32);
    }],
    'glass.active':[5,({hit,hiss,ring,random})=>{
      hit(0,230,.9);hiss(.01,.84,750,7200,1.08);
      for(let i=0;i<54;i++){
        const pitch=1390+random()*3500,t=random()**2*.92;
        ring(t,.04+random()*.27,pitch,.11+random()*.13);
        hiss(t,.04,1400,7200,.33);
      }
      for(const f of [371,458])for(let n=1;n<=4;n++){
        ring(.44,4.53,f*n,.125/n,(f-12)*n,.058,.81);
      }
    }],
    // Atrium: Leerlauf des Kassenbands und danach die bremsende Lamellenrolle.
    checkout:[2.57,({ring,hiss,roll})=>{
      ring(0,2.54,117,.08,114,.31,.73);hiss(0,2.54,60,710,.19,.23,.7);
      roll(.15,.36,6,288,.085);
    }],
    'grille.warning':[1.79,({shear,ring,hit})=>{
      hit(0,235,1);shear(.13,5,452,.48);shear(.89,6,661,.5);
      ring(.2,1.28,221,.16,305,.23,.63);
    }],
    'grille.active':[1.7,({ring,hiss,shear,hit})=>{
      ring(.01,1.4,145,.26,93,.22,.73);hiss(0,1.44,170,2010,.49,.11,.71);
      shear(0,20,367,.43);hit(1.37,115,1);hit(1.44,238,.43,true);
    }],
    // Sägewerk: Antriebsrollen, gespannte Glieder und mehrere getrennte
    // Holzanschläge. Nur das kurze Kettenende klingt metallisch.
    conveyor:[2.2,({ring,roll,hiss})=>{
      ring(0,2.13,82,.09,87,.24,.68);hiss(.1,1.94,85,1100,.32,.22,.64);
      roll(.15,.17,9,143,.21);
    }],
    'logs.warning':[2.11,({hit,shear,ring})=>{
      shear(0,3,750,.46);ring(.12,1.08,310,.19,513,.24,.52);
      hit(1.21,664,.98,true);shear(1.37,4,947,.3);
    }],
    'logs.active':[3.04,({shear,hiss,roll,hit,ring})=>{
      shear(0,7,1020,.42);hiss(.1,2.09,32,460,.76,.27,.64);
      roll(.1,.11,12,127,.28);
      for(const [t,f] of [[.94,158],[1.65,131],[2.23,117],[2.56,144]]){
        hit(t,f,.89);ring(t,.47,f*.62,.62,f*.41);
      }
    }],
    // Altstadt. Ungleich lange Schläge mit inharmonischen Teiltönen,
    // zwischen dem zweiten und dritten Schlag heben die Tauben ab.
    'bell.warning':[1.91,({hit,ring,hiss})=>{
      hit(.03,253,.52);ring(.18,1.6,213,.24,231,.35);
      hiss(.08,1.51,185,978,.31,.32);hit(1.2,253,.63);
    }],
    'bell.active':[4.99,({hit,ring,hiss})=>{
      for(const t of [0,1.24,2.87]){
        hit(t,221,.45);
        for(const [f,v] of [[127,.31],[254,.5],[298,.24],[381,.19],[516,.32],[684,.14],[858,.11]]){
          ring(t,Math.min(4.99-t,2.97),f,v,f-.62,.014);
        }
      }
      for(let i=0;i<8;i++)hiss(1.42+i*.121,.119,410,3400,.34,.031);
    }],
    // Gleis sieben und Rangierfeld. Zwei Achsen pro Drehgestell und ein
    // auslaufendes Quietschen, einzelne Schläge beim Kuppeln.
    'train.warning':[2.36,({hiss,ring,hit})=>{
      hiss(0,2.28,39,577,.8,1.56,.79);ring(.1,2.15,77,.2,115,1.4,.8);
      for(const t of [.61,.74,1.56,1.67])hit(t,239,.37);
    }],
    'train.active':[3.6,({hit,ring,hiss})=>{
      hiss(0,3.52,113,1870,.74,.4,.58);ring(0,3.46,159,.27,84,.31,.58);
      ring(.09,3.31,875,.077,620,.73,.48);
      for(let i=0;i<6;i++){
        hit(.068+i*.56,182-i*7,.59);hit(.157+i*.56,237-i*6,.44);
      }
    }],
    'wagon.warning':[2.44,({hit,hiss,shear})=>{
      hit(.03,84,.9);hit(.17,163,.67,true);shear(.28,4,468,.26);
      hiss(.86,1.21,218,2320,.51,.13);hit(1.9,132,.78,true);
    }],
    'wagon.active':[2.8,({roll,hiss,ring,hit})=>{
      roll(0,.16,11,143,.39);hiss(.054,2.25,70,1080,.53,.31,.6);
      ring(.72,1.67,1031,.098,789,.23,.57);hit(2.31,76,.95);hit(2.44,218,.61,true);
    }],
    petrol:[1.89,({ring,hiss})=>{
      for(const t of [.03,.61,1.3]){
        ring(t,.066,441,.24,973);hiss(t,.161,501,4130,.23);
      }
    }],
    'bus.warning':[2.49,({hit,hiss,ring})=>{
      hit(0,363,.41);hiss(.044,1.43,475,5190,.84,.039,.19);
      hiss(1.28,.96,308,4261,.55);ring(1.46,.78,137,.21,78);hit(2.03,119,.66);
    }],
    'bus.active':[3.2,({hiss,ring,roll,hit})=>{
      hiss(0,2.96,61,614,.73,.51,.79);roll(.04,.12,15,97,.21);
      ring(.1,2.72,97,.19,61,.26,.73);ring(1.86,.98,592,.09,764,.25);
      hit(2.7,83,.79);hiss(2.79,.39,453,2190,.42);
    }],
    'bed.warning':[2.26,({hit,hiss,ring})=>{
      hit(.025,684,.28,true);hiss(.09,1.92,1040,6840,.76,.11,.37);
      ring(.24,1.74,1336,.061,704,.27,.3);hit(1.82,172,.43);
    }],
    'bed.active':[2.57,({roll,hit,ring,hiss})=>{
      roll(0,.104,15,295,.41);hiss(0,2.15,217,1560,.32,.24,.67);
      for(const t of [.17,.59,1.11,1.69])ring(t,.16,1661,.089,1282,.017);
      hit(2.14,209,.69);hit(2.21,381,.52,true);
    }],
    'vent.warning':[2.36,({hiss,hit})=>{
      hiss(0,2.28,67,648,.85,.78,.63);hiss(.51,1.29,933,2710,.45,.39);
      hit(1.48,149,.48);hit(1.93,403,.44,true);
    }],
    'vent.active':[3.85,({hiss,hit,shear})=>{
      hiss(.01,3.75,103,1430,.64,.47,.34);
      for(const t of [.19,1.44,2.12]){hit(t,112,.92);shear(t+.06,3,550,.51);}
    }],
    'snow.warning':[2.36,({hit,hiss,ring})=>{
      hiss(.02,2.29,640,5250,.39,.77,.59);
      ring(0,1.73,198,.16,164,.32);
      for(const t of [.12,.26,1.07,1.66])hit(t,156,.41);
    }],
    'snow.active':[3.38,({hiss,ring,hit})=>{
      hiss(.01,2.22,148,4200,.7,.48,.46);
      hiss(.51,1.78,38,406,1.1,.19);hit(.81,78,.39);
      for(const t of [1.29,1.94,2.54,3.01])ring(t,.29,618,.065,595);
    }],
    'smoke.warning':[2.27,({hiss,hit,random})=>{
      hiss(0,2.19,88,711,.74,.26,.43);
      for(let i=0;i<15;i++)hit(random()*1.87,326+random()*616,.14+random()*.21);
    }],
    'smoke.active':[4.97,({hiss,ring,random})=>{
      hiss(0,4.93,63,930,.83,.69,.51);ring(.073,4.71,68,.136,91,.86,.69);
      for(let i=0;i<51;i++)hiss(random()*4.86,.063,901,5700,random()*.53);
    }],
    'cabin.warning':[2.41,({roll,hiss,ring})=>{
      ring(0,2.32,85,.32,126,.62,.77);hiss(.1,2.23,193,936,.48,.55,.71);
      roll(.31,.18,9,214,.47);
    }],
    'cabin.active':[3.97,({ring,roll,shear,hiss,hit})=>{
      ring(0,2.73,179,.25,79,.28,.51);hiss(.027,2.69,120,1000,.39,.43,.66);
      roll(.08,.16,11,212,.29);hit(2.36,96,.76);
      shear(2.69,3,674,.34);hiss(2.95,.81,384,1830,.44);hit(3.63,368,.32);
    }],
    // Hintergrund aus sichtbaren oder entfernten Räumen, ohne Kampfruf.
    radio:[1.75,({hiss,ring,hit})=>{
      hit(0,603,.28);hiss(0,1.54,550,3260,.48,.018,.69);
      for(const t of [.19,.37,.72,.95]){
        ring(t,.14,841,.061,907,.022);hiss(t,.18,570,1350,.34,.018);
      }
      hit(1.47,470,.25);
    }],
    speaker:[2.22,({hiss,ring,hit})=>{
      hit(0,506,.52);ring(.027,.67,633,.082);ring(.39,.65,503,.11);
      for(const t of [.8,.97,1.28,1.52,1.69]){
        hiss(t,.16,315,1680,.48,.021);ring(t,.15,518,.062,432,.061);
      }
      hiss(1.9,.32,520,3950,.39);
    }],
    trolley:[2.17,({roll,ring,hiss})=>{
      roll(.053,.12,12,246,.35);ring(.23,.53,1900,.037,1470,.21);
      hiss(0,2,160,1470,.21,.28,.67);
    }],
    timber:[2,({ring,hit,hiss})=>{
      hit(0,177,.35);hiss(.21,1.6,90,1570,.2,.45);
      for(const f of [143,345,487])ring(.13,.81,f,.117,f*.68,.16,.34);
      hit(1.09,216,.49);hit(1.17,168,.26);
    }],
    cable:[2.34,({roll,ring,hiss})=>{
      ring(.06,2.25,117,.098,151,.34,.61);hiss(.1,2,210,880,.29,.39,.75);
      roll(.27,.23,7,254,.19);ring(1.16,.91,1247,.023,1200,.21);
    }],
    // Die Körpergeräusche laufen durch den Infizierten-Regler. Kein Leerlaufruf
    // in derselben Bewegung, keine zweite Schrittuhr und keine neuen Spezialrufe.
    knock:[.72,({hit,hiss})=>{
      hit(0,117,.68);hit(.179,153,.58);hit(.46,136,.74);
      hiss(.05,.48,75,412,.32);
    }],
    lean:[.58,({hiss,hit})=>{hit(0,127,.32);hiss(.04,.49,215,890,.58,.073);}],
    sit:[.54,({hiss,hit})=>{hiss(0,.37,270,1340,.31,.07);hit(.24,106,.27);}],
    search:[.71,({hiss,hit})=>{
      hiss(0,.52,213,2490,.43,.11);hit(.12,277,.16);hit(.43,339,.24);
    }],
    rise:[.66,({hiss,ring})=>{
      hiss(0,.55,260,1840,.38,.09);
      for(const n of [1,2,4,5])ring(.08,.46,97*n,.12/n,159*n,.075,.28);
    }],
    vault:[.61,({hiss,hit})=>{
      hit(.03,211,.58);hiss(.12,.39,415,2650,.48,.022);hit(.41,133,.35);
    }],
    crawl:[.68,({hiss,hit})=>{
      for(const t of [0,.29]){hit(t,83,.16);hiss(t,.35,245,1690,.5,.045);}
    }],
    drop:[.56,({hiss,hit})=>{
      hiss(.005,.42,91,1630,.38);hit(0,108,.56);hit(.09,121,.44);
    }]
  };
  const signs={glass:'indicator',bus:'petrol',grille:'checkout',logs:'conveyor'};
  const far=[['radio','radio'],['speaker','trolley'],['timber','cable']];
  const habits={knock:.29,lean:.12,sit:.12,search:.16,rise:.17,vault:.22,crawl:.16,drop:.28};

  L.sceneAudio=function sceneAudio(ctx,{playClip,slowDown,groups}){
    let near,back,action,period=-1,nextHint=0,nextHabit=0;
    const source={x:0,y:0,z:0,eye:1},edge={...source};
    function play(key,pos,tag,priority,gain,offset=0,id=null,rate=1){
      const clip=render(ctx,key);
      if(!clip||offset>=clip.duration)return;
      return playClip(pos,clip,{id,priority,tag,gain,offset,rate,portal:pos===source?edge:null});
    }
    function habit(e,event,time){
      const gain=habits[event.cue];
      if(!gain||time<nextHabit)return false;
      const g=play(event.cue,e,'infected:habit',1.47,gain,
        Math.max(0,time-event.time),e.id,.95+.022*(e.id%6));
      if(!g)return false;
      nextHabit=time+.32;
      return true;
    }
    // Eine bewegte Deckung darf den eigenen Klang nicht wie eine Wand
    // abdunkeln. Zur Sichtprüfung dient ihre zugewandte Aussenkante.
    function move(s,p,map){
      const a=s.scene,m=map.scene;
      if(!a||!m)return;
      const t=a.progress||0,k=t*t*(3-2*t);
      const x=m.x+k*(a.kind==='logs'?-2.65:m.dx||0),z=m.z+k*(m.dz||0);
      const u=p.x-x,v=p.z-z;
      const f=m.w&&m.d?Math.min(1,(m.w*.5+.06)/Math.abs(u),(m.d*.5+.06)/Math.abs(v)):0;
      source.x=x;source.z=z;
      source.y=edge.y=m.y;
      edge.x=x+u*f;edge.z=z+v*f;
    }
    function tick(s,p,map,events,volume,busy){
      const a=s.scene,m=map.scene;
      if(!a||!m||!volume||s.rescue?.phase==='depart'){
        for(const g of [near,back,action])slowDown(g,.049);
        near=back=action=null;
        return;
      }
      const active=a.phase==='active'||a.phase==='warning';
      const quiet=!active&&!s.alarm&&!s.defend&&!s.boss&&!s.warning&&
        !(s.incident?.until>s.time)&&s.intensity<.3;
      const d=Math.hypot(p.x-a.x,p.z-a.z);
      if(action&&(!groups.has(action)||!active||action.phase!==a.phase)){
        slowDown(action,.065);action=null;
      }
      if(near&&(!groups.has(near)||!quiet||a.phase!=='armed'||d>31)){
        slowDown(near,.11);near=null;
      }
      if(back&&(!groups.has(back)||!quiet)){
        slowDown(back,.17);back=null;
      }
      // Nur frische Serverereignisse starten Einzelgeräusche. Ein Snapshot
      // verschiebt die Quelle, spielt aber keinen vergangenen Bruch nach.
      if(active&&!action&&events.some(e=>e.kind==='scene'&&e.sceneKind===a.kind&&e.cue===a.phase)){
        const key=a.kind+'.'+a.phase;
        action=play(key,source,'scene:'+key,4.7,
          a.phase==='warning'?.57:.76,Math.max(0,s.time-a.at));
        if(action)action.phase=a.phase;
      }
      const sign=signs[a.kind];
      if(sign&&quiet&&a.phase==='armed'&&d<28&&!near&&!busy&&s.time>=nextHint){
        nextHint=s.time+4.8;
        near=play(sign,source,'near:'+sign,1.1,.14);
      }
      // Eine verpasste Gelegenheit bleibt stumm. Die Uhr läuft auch während
      // eines Gefechts weiter und holt beim Wiedereinstieg nichts nach.
      const slot=Math.floor(s.time/14);
      if(slot===period)return;
      const previous=period;period=slot;
      if(previous<0||s.time-slot*14>.45||!quiet||busy||near||back)return;
      const side=(slot+s.level)%2?-1:1;
      const key=far[s.level>>2]?.[slot%2];
      if(key)back=play(key,{x:p.x+19*side,z:p.z-14,y:p.y+3},'far:'+key,.54,.17);
    }
    return {move,tick,habit};
  };
})(globalThis.L4=globalThis.L4||{});
