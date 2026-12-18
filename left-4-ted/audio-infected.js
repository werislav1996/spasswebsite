'use strict';
// Eigene Stimmsynthese für LEFT 4 TED. Die Tonerzeugung verwendet ausschliesslich
// ihre lokalen Zufallsfolgen. Weder Wahrnehmung noch KI erhalten Rückmeldungen.
((L)=>{
  const rate=24000,pi=Math.PI,tau=pi*2;
  const clamp=x=>Math.min(1,Math.max(0,x));
  const kinds=['common','springer','faenger','blaeh','koloss','trauernde','shield','rammer','acid'];
  const role=e=>e.kind==='common'&&e.gear==='shield'&&e.shield>0?'shield':e.kind;
  const attacks={common:'melee',springer:'leap',faenger:'pull',blaeh:'spray',koloss:'rock',trauernde:'lunge',
    shield:'melee',rammer:'charge',acid:'lob'};
  const counts={melee:.265,smash:.55,leap:.46,pull:.67,spray:.48,rock:.89,lunge:.48,rise:.23,
    charge:.95,lob:1.1,...L.attackTimes};
  const seedOf=id=>((Math.imul((id||0)+17,2654435761)>>>0)/4294967296);
  // Grundfrequenz, drei Resonanzräume und Anteil unregelmässiger Stimmritzenpulse.
  const profiles=[
    [81,458,1110,2150,.59], [146,623,1620,2750,.39],
    [106,711,1230,2310,.66], [185,520,1820,3070,.28],
    [239,936,1940,3460,.45],[121,413,1420,2490,.64],
    [67,348,791,1710,.79],[52,429,1010,2110,.86],[274,673,1530,2980,.22],
    [117,497,1267,2514,.68],[74,376,920,1846,.94],[163,747,1589,2930,.58]
  ];
  // Nur tatsächlich angeforderte Laute erzeugen. Dieselben Mono-Puffer dürfen
  // in verschiedenen Kontexten und beim Wechsel zwischen Spiel und Hilfe laufen.
  const cache=new Map();
  // Die häufigsten Erstaufrufe vor dem ersten Gedränge über mehrere freie
  // Browser-Zeitfenster verteilen. Jeder Eintrag enthält nur Synthesedaten.
  // Kein Audioknoten und keine zeitgesteuerte Wiedergabe entstehen dabei.
  const pending=[];
  for(const cue of ['pool','land','launch'])pending.push(['acid',cue,0,0]);
  for(const cue of ['wind','alert','call','breath']){
    for(let profile=0;profile<4;profile++){
      for(let v=0;v<2;v++)pending.push(['common',cue,v,profile]);
    }
    if(cue==='alert'||cue==='breath')continue;
    for(const kind of kinds.slice(1)){
      for(let v=0;v<2;v++)pending.push([kind,kind==='koloss'&&cue==='wind'?'rock':cue,v,0]);
    }
  }
  function sound(ctx,kind,cue,variant,profile,stress=0){
    const k=kinds.indexOf(kind);
    const slot=k<1?profile:k+3;
    const key=slot+'/'+cue+'/'+variant+'/'+stress;
    if(cache.has(key))return cache.get(key);
    let seed=3281;
    for(let i=0;i<key.length;i++)seed=Math.imul(seed^key.charCodeAt(i),16777619);
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const wave=new Float32Array(rate*(cue==='pool'?3.5:2)),[base,f1,f2,f3,rough]=profiles[slot];
    const v=variant,root=base*(1+(v-.5)*.088);
    let end=0,level=.75;
    // Zwei gedämpfte Resonatoren folgen dem Anregungssignal der Kehle oder
    // dem Reibungsrauschen. Die Bandbreite bestimmt die Länge des Nachklangs.
    function chamber(hz,width){
      const theta=hz*tau/rate,r=Math.exp(-pi*width/rate);
      const a=2*r*Math.cos(theta),b=r*r,g=(1-r)*Math.sin(theta);
      let m=0,n=0;
      return x=>{const y=g*x+a*m-b*n;n=m;m=y;return y;};
    }
    function layer(at,len,amp,rise,fall,make){
      const first=Math.floor(at*rate),n=Math.min(wave.length-first,Math.max(1,Math.floor(len*rate)));
      end=Math.max(end,first+n);
      for(let i=0;i<n;i++){
        const u=i/n;
        const env=Math.min(1,u/rise,(1-u)/fall);
        wave[first+i]+=amp*env*(1.6-.6*env)*make(u,i/rate);
      }
    }
    // Geöffnete, dann abrupt schliessende Stimmlippen. Jede Schwingung hat
    // eigenen Druck und eigene Dauer. Doppelperioden lassen die Stimme kippen.
    function throat(at,len,from,to,amp,form=1,shape=.43,breath=.12){
      const a=chamber(f1*form,98+rough*113),b=chamber(f2*form,172+rough*148),c=chamber(f3*form,287);
      let phase=rand(),cycle=0,weight=1,jitter=1,fry=0;
      const vibrato=4.5+rand()*2.3,offset=rand()*tau,grain=17+rand()*17;
      layer(at,len,amp,Math.min(.27,.017/len),shape,(u,t)=>{
        const bend=1+.052*Math.sin(tau*vibrato*t+offset)+.057*Math.sin(pi*u);
        phase+=(from+(to-from)*u)*jitter*bend/rate;
        if(phase>=1){
          phase-=1;cycle++;
          jitter=1+(rand()-.5)*rough*.32;
          weight=(1-.25*rand())*(cycle%2?1:1-rough*.69);
        }
        const opening=phase<.39?Math.sin(phase*8.055):phase<.57?-2.12*Math.sin((phase-.39)*17.453):0;
        const noise=(rand()-.5)*2;
        fry=fry*.86+noise*.14;
        const excitation=weight*opening+noise*(breath+rough*.21)*(phase<.5?1:.25);
        const pulse=.86+rough*(.18*Math.sin(grain*t*tau+offset)+.33*fry);
        return pulse*(a(excitation)*2.66+b(excitation)*1.53+c(excitation)*.84+.11*excitation+.18*fry);
      });
    }
    function air(at,len,from,to,amp,rise=.14,fall=.63,flutter=0){
      const a=chamber(from,from*.64),b=chamber(to,to*.53);
      let variation=0;
      layer(at,len,amp,rise,fall,(u,t)=>{
        const n=rand()*2-1;variation=variation*.972+n*.028;
        return (a(n)*(1-u)+b(n)*u)*(.88+variation+Math.sin(tau*t*flutter)*.23);
      });
    }
    // Der Druck einer Blase steigt kurz an, die Membran der Brust oder der
    // Aufprall auf dem Boden verliert dagegen rasch Spannung.
    function resonant(at,len,from,to,amp,fall=.86,rise=.047){
      let angle=0;
      layer(at,len,amp,rise,fall,(u,t)=>{
        angle+=tau/rate*(from+(to-from)*(2*u-u*u))*(1+.013*Math.sin(85*t));
        return Math.sin(angle)+.17*Math.sin(2.02*angle);
      });
    }
    function spit(at,len,amount,size=1){
      for(let i=0;i<amount;i++){
        const t=at+len*rand(),hz=(165+rand()*570)/size,d=.022+rand()*.058;
        resonant(t,d,hz,hz*(1.19+rand()*.86),.035+rand()*.092);
        air(t,d*.61,480+rand()*1260,3120,.31,.035);
      }
    }
    function gravel(at,len,amount,pitch=1){
      for(let i=0;i<amount;i++){
        const d=.025+rand()*.093,hz=(540+rand()*1920)*pitch,t=at+len*rand();
        air(t,d,hz,hz*.4,.27+rand()*.41,.03,.89,48);
        resonant(t,d*.71,hz*.35,hz*.22,.032+rand()*.048);
      }
    }
    function breath(at,len,strength=1){
      air(at,len,1490,430,.68*strength,.19,.55,19);
      throat(at+len*.12,len*.8,root,root*.71,.32*strength,.82,.69,.4);
    }
    function gulps(at,n){
      for(let i=0;i<n;i++){
        const a=at+i*(.17+.033*v)+rand()*.049;
        throat(a,.155,root*1.49,root*.67,.69,.79,.49,.19);
        resonant(a,.126,139+i*34,65,.126);
        spit(a+.045,.077,3,1.35);
      }
    }
    // Das dünne, verbogene Schild hat keine harmonische Obertonreihe.
    // Ein gelöster Rand klingelt am Boden länger als ein Treffer auf der Fläche.
    function panel(at,scale,amount,muted=false){
      const tail=muted?.093:.32;
      for(const [hz,g,d] of [[217,.23,.78],[533,.17,1],[1237,.117,.83],[2348,.085,.66],[3631,.042,.5]]){
        resonant(at,tail*d,hz*scale,hz*scale*.981,g*amount,.994,.007);
      }
      air(at,.078,muted?1710:5100,483,amount,.014,.95);
    }
    function scrape(at,len,power){
      air(at,len,3380,742,power,.084,.43,65);
      for(let i=0;i<8;i++){
        const h=1450+395*rand(),t=at+i*len/9;
        resonant(t,len*.17,h,h*1.16,.072*power);
      }
    }
    function stamp(at,power){
      resonant(at,.242,127,39,.45*power,.93,.017);
      resonant(at+.017,.159,205,86,.145*power);
      air(at,.21,1040,135,1.52*power,.024,.78);
      gravel(at+.048,.085,5,.49);
    }
    // Ventilklappern und die schmale Resonanz des undichten Schlauchs
    // bleiben vom breitbandigen Würgen des Aufgeblähten unterscheidbar.
    function valve(at,n,speed=1){
      for(let i=0;i<n;i++){
        const t=at+(i*.058+rand()*.013)*speed;
        resonant(t,.035,1940,1560,.14,.95,.04);
        resonant(t+.022,.045,884,783,.091,.98);
        air(t,.043,5390,1406,.87,.044,.78);
      }
    }
    function calls(alarm){
      switch(kind){
        case 'shield':
          panel(0,1+.035*v,.96);
          panel(.234+.038*v,.81,1.08);
          scrape(.395,.557+.087*v,.81);
          throat(.435,.38,root*1.32,root*.67,alarm?.85:.49,.9,.62,.27);
          break;
        case 'rammer':
          stamp(0,.79);stamp(.394+.049*v,.97);
          air(.543,.49,381,1845,1.14,.19,.61,27);
          throat(.55,.47,root*1.67,root*.74,alarm?1.25:.88,.86,.59,.46);
          break;
        case 'acid':
          valve(.004,4+v);
          air(.166,.67,5018,2695,.69,.13,.59,49);
          throat(.236,.42,root,root*1.14,.42,1.24,.55,.32);
          valve(.65,2,1.56);
          if(alarm)air(.68,.27,3791,2228,1.06);
          break;
        case 'common':{
          const d=[.45,.34,.52,.28][profile]+v*.062;
          if(alarm){
            throat(0,d,root*1.08,root*(v?1.28:.77),.91,1.17,.54,.22);
            air(.03,d,2330,791,.62,.047,.71,28);
            if(profile%2===0)throat(d*.82,d*.56,root*.85,root*.58,.58,.89);
          }else{
            breath(0,d,.95);
            const t=d+.041+v*.089;
            air(t,.086,1930,337,.59,.06,.83);
            throat(t+.034,.137,root*.83,root*1.21,.48,.79);
            if(v||profile>1)breath(t+.25,d*.64,.68);
          }
          break;
        }
        case 'springer':{
          const gap=v?.347:.266;
          for(const t of [0,gap]){
            air(t,.177,3400,1360,.73,.061,.49,54);
            gravel(t,.108,6,1.39);
            throat(t+.027,.129,root*.79,root*(alarm?1.38:1.05),.38,1.1,.58,.26);
          }
          air(gap+.15,.3,915,2130,.42,.29,.32);
          break;
        }
        case 'faenger':
          for(let i=0;i<6+v*3;i++){
            const t=i*.044;
            air(t,.044,1720,488,.68,.08,.78);
            resonant(t,.036,351+rand()*73,240,.07);
          }
          air(.16,.82+v*.16,443,1920,.94,.5,.32,29);
          throat(.21,.67,root*.68,root*1.53,.44,.82,.32,.33);
          if(alarm)throat(.82,.23,181,107,.5,.89);
          break;
        case 'blaeh':
          gulps(.028,2+v);
          air(.42,.64+v*.15,470,943,1.12,.27,.62,16);
          throat(.43,.52,root*.91,root*1.29,.78,.96,.69,.39);
          spit(.55,.51,8,1.72);break;
        case 'koloss':
          throat(0,.85+v*.17,root*1.45,root*.74,1,.82,.53,.28);
          throat(.12,.61,142,93,.52,1.32,.71,.16);
          resonant(.02,.75,75,41,.16,.59,.12);
          air(.19,.81,641,141,.61,.21,.55,24);
          if(alarm)throat(.73,.46,119,52,.85,.86);break;
        case 'trauernde':{
          const r=stress/3,pause=.34-.25*r+v*.071,span=.43-.11*r;
          const at=span+pause;
          throat(.019,span,root*(1+.11*r),root*.73,.58,1.03,.42,.14);
          air(0,span*.77,2270,1060,.4,.27,.35,11);
          air(at-.095,.22,776,2403,.62,.53,.16);
          throat(at,.16,root*.83,root*(1.27+.13*r),.74,1.16,.39,.13);
          throat(at+.193,.31,root*1.17,root*.65,.57,.88,.69,.19);
          air(at+.27,.37,1650,650,.64,.16,.89);
          break;
        }
      }
    }
    switch(cue){
      case 'call':case 'alert':calls(cue==='alert');break;
      case 'breath':breath(0,.24+v*.098);air(.28,.079,830,208,.41);break;
      case 'wind':
        if(kind==='shield'){
          panel(0,1.22,.72,true);
          scrape(.021,.202,1.08);
          throat(0,.246,153,83,.83,.87,.69,.32);
        }else if(kind==='rammer'){
          stamp(0,1.08);stamp(.343,1.23);
          throat(.064,.337,82,57,.58,.79,.65,.24);
          air(.432,.492,391,2230,1.41,.22,.16,24);
          throat(.477,.468,132,58,1.23,.92,.31,.5);
          resonant(.579,.36,102,79,.17,.41,.31);
        }else if(kind==='acid'){
          valve(0,4);valve(.72,3,.75);
          air(.058,1.03,919,7725,1.36,.87,.081,33);
          resonant(.126,.96,984,1894,.086,.12,.84);
          throat(.204,.805,97,179,.38,1.31,.39,.43);
          air(.986,.111,5712,342,.89,.046,.78);
        }else if(kind==='springer'){
          for(const [t,h,d] of [[0,694,.174],[.188,904,.269]]){
            throat(t,d,h,h*.51,.91,1.18,.6,.19);
            air(t,d,4990,1360,.9,.06,.66,40);
            resonant(t,d,h*1.35,h*.53,.075);
          }
        }else if(kind==='faenger'){
          air(0,.56,380,2870,.84,.29,.19,47);
          throat(0,.51,137,511,.49,1.06,.41,.25);
          resonant(.056,.614,359,1450,.17,.29,.22);
          resonant(.145,.48,584,1690,.065,.27,.36);
        }else if(kind==='blaeh'){
          gulps(0,2);
          throat(.095,.379,82,217,.97,1.32,.21,.2);
          air(.094,.382,373,1730,.92,.45,.17,21);
          spit(.291,.1,6,1.6);
        }else if(kind==='koloss'){
          air(0,.33,480,1670,.94,.47,.17,19);
          throat(.148,.387,119,39,1.17,1.19,.49,.21);
          resonant(.174,.376,107,43,.19);
        }else if(kind==='trauernde'){
          air(0,.16,708,4094,.92,.45,.13);
          throat(.089,.264,458,176,.89,1.04,.26,.25);
          air(.145,.205,3500,1000,.57,.19,.32);
        }else{
          const x=[1.23,1.38,1.64,1.13][profile];
          air(0,.259,2340,363,.98,.034,.79,18+profile*5);
          throat(.005,.245,root*x,root*(.69+.18*v),.86,1.11,.79,.41);
        }break;
      case 'melee':
        air(0,.251,2870,567,.91,.047,.76,37);
        throat(.028,.222,root*1.54,root*.85,.81,1.16,.73,.32);break;
      case 'rock':
        air(0,.187,1530,364,1.07,.042,.68,48);
        resonant(.007,.116,237,107,.138);
        gravel(0,.68,21,.98);air(.06,.73,510,1570,.89,.39,.25,33);
        throat(.07,.77,57,117,.87,.94,.26,.28);
        resonant(.11,.57,68,44,.13);
        break;
      case 'rage':
        air(0,.148,510,3120,.87,.53,.15);
        throat(.167,.171,271,686,.93,1.12,.13,.16);
        throat(.304,.59,675,287,1.04,1.19,.54,.18);
        throat(.29,.48,337,166,.35,.78,.54,.22);
        air(.175,.76,4050,1440,.89,.18,.53,23);break;
      case 'block':
        panel(0,.87+.035*v,1.1,true);resonant(.005,.163,148,82,.32);
        air(.012,.14,810,170,1.21,.016,.92);break;
      case 'open':
        panel(0,.68,.91,true);scrape(.052,.41,1.04);
        throat(.027,.24,136,76,.64,.88);break;
      case 'break':
        panel(0,.82,1.1);gravel(.017,.293,17,1.21);
        scrape(.106,.32,.98);panel(.359,.71,1.04);panel(.524,1.05,.52);
        panel(.655,1.17,.26,true);break;
      case 'rush':
        throat(0,.962,88,139,1.01,.97,.37,.33);
        air(.01,.98,258,1570,1.18,.31,.24,16);
        resonant(.019,.9,84,51,.16,.53,.31);
        break;
      case 'crash':
        stamp(0,1.17);gravel(.022,.381,25,.72);
        air(0,.242,2964,248,1.66,.012,.89);
        throat(.14,.473,117,48,1.01,.81,.58,.36);
        breath(.65,.379);break;
      case 'brake':
        scrape(.007,.213,.56);air(0,.306,475,92,1.34,.061,.9);
        throat(.026,.362,99,63,.83,.76,.67,.41);break;
      case 'launch':
        valve(0,2,.61);
        air(.01,.357,4190,460,1.52,.061,.84,23);
        resonant(.013,.159,692,107,.24);throat(.06,.316,156,118,.54);break;
      case 'land':
        resonant(0,.171,577,258,.27,.98,.03);valve(.002,3,.67);
        air(.061,.55,1264,6160,1.17,.14,.36,29);
        spit(.11,.484,27,.68);break;
      case 'pool':
        air(.001,3.49,5060,2650,.69,.014,.146,18);
        air(.002,3.48,1170,2730,.46,.053,.238,9);
        spit(.003,3.18,117,.69);
        // Kleine, immer weiter auseinanderliegende Blasen beim Versiegen.
        for(const at of [3.07,3.194,3.375])resonant(at,.084,425,986,.117);
        break;
      case 'vent':
        valve(0,1);air(.01,.42,3930,536,1.02,.045,.89);
        resonant(.027,.281,906,173,.097,.96);break;
      case 'flight':
        air(0,.58,3880,810,1.18,.22,.43,14);
        throat(.076,.38,274,143,.26,.73,.57,.48);break;
      case 'bind':
        air(0,.34,2350,613,.86,.07,.62,32);resonant(0,.32,196,71,.24);
        throat(.055,.31,root*1.21,root*.74,.69,1.19);
        if(kind==='faenger')resonant(.19,.52,211,477,.089,.33,.31);break;
      case 'pull':
        for(let i=0;i<4;i++){
          const t=.093*i;
          air(t,.097,799,1830,.43,.17,.74);
          throat(t,.099,root*(1.35+i*.23),root*1.67,.48,1.1);
        }
        resonant(.08,.38,253,392,.087,.44,.13);break;
      case 'snap':
        air(0,.176,3870,624,.94,.018,.78);
        resonant(.012,.137,641,137,.26);gravel(.026,.1,4,1.3);break;
      case 'spray':
        throat(0,.431,186,61,.74,.94,.39,.26);
        air(0,.65,830,3830,1.01,.057,.53,33);
        air(.049,.47,1840,389,.83,.085,.68,23);
        spit(.022,.557,38,1.13);break;
      case 'after':
        breath(.034,.61,1.28);gulps(.29,1);air(.58,.26,1920,590,.59);break;
      case 'burst':
        resonant(0,.49,126,31,.49,.93,.017);
        air(0,.36,1420,136,1.6,.012,.86);
        air(.009,.18,6590,1137,.89,.02,.9);
        throat(.025,.243,154,33,.86,.78,.8,.33);
        spit(.049,.61,36,1.35);break;
      case 'splash':spit(.01,.403,18,1.27);air(.018,.18,2100,920,.46);break;
      case 'throw':
        throat(0,.4,118,61,.92,1,.76,.25);gravel(0,.36,9,.7);
        air(.056,.42,1720,380,.89,.14,.79);break;
      case 'hit':
        resonant(0,.231,kind==='koloss'?82:159,41,.36);
        air(0,.178,2497,351,.89,.041,.75);
        throat(.017,.226,root*1.34,root*.61,.7,.79,.69,.26);
        if(kind==='koloss')gravel(.02,.31,9,.59);
        if(kind==='blaeh')spit(.017,.26,9);
        if(kind==='springer')gravel(.016,.136,4,1.38);
        break;
      case 'miss':
        air(0,.247,3180,351,1.12,.087,.71);
        throat(.056,.258,root*(v?1.27:1),root*.65,.59,.92,.71,.31);
        if(kind==='faenger')resonant(0,.22,708,127,.097);
        if(kind==='springer'||kind==='koloss')gravel(.122,.12,7,.63);
        if(kind==='trauernde')air(.215,.27,1530,2820,.53);
        break;
      case 'cancel':
        throat(0,.113,root*1.82,root*.73,.78,.83,.51,.25);
        air(.037,.146,1183,280,.74,.032,.76,31);
        if(kind==='blaeh')spit(.03,.096,4,1.91);
        if(kind==='acid'){valve(.01,2);air(.033,.33,4365,463,1.18,.036,.92);}
        if(kind==='rammer')air(.025,.34,604,243,1.31,.047,.91);
        if(kind==='shield')panel(.021,.79,.75,true);break;
      case 'hurt':
        throat(0,.121,root*1.32,root*1.71,.58,1.14,.57,.27);
        air(.013,.115,1873,640,.59);break;
      case 'death':
        throat(0,.48+v*.15,root*(1.16+.13*v),root*.39,.82,.8,.69,.39);
        air(.093,.54,1365,265,.69,.13,.71,17);
        resonant(.169,.187,138,42,.079);break;
    }
    const n=Math.max(1,Math.min(wave.length,end));
    let peak=0,previous=0,high=0;
    for(let i=0;i<n;i++){
      const x=wave[i];high=.991*high+x-previous;previous=x;
      wave[i]=Math.tanh(high*1.26);
      peak=Math.max(peak,Math.abs(wave[i]));
    }
    const clip=ctx.createBuffer(1,n,rate),data=clip.getChannelData(0);
    level/=Math.max(.34,peak);
    for(let i=0;i<n;i++)data[i]=wave[i]*level;
    if(cache.size>=136)cache.delete(cache.keys().next().value);
    cache.set(key,clip);
    return clip;
  }

  const resting=['call','group','alert','breath'];
  const levels={call:.65,alert:.81,breath:.51,wind:1.24,rock:1.19,melee:1,
    rage:1.12,flight:.83,bind:.37,pull:.54,snap:.91,spray:1.19,after:.68,burst:1.17,
    splash:.81,throw:1,hit:.89,miss:.78,cancel:.66,hurt:.53,death:.71,
    block:1.06,open:.95,break:1.06,rush:1.15,crash:1.13,brake:.84,
    launch:1.12,land:1.08,pool:.68,vent:.84};
  // Die Umgebung hält ausschliesslich lokale Hörzustände. Auch auf einem
  // Koop-Client bleiben Körper und Spielereignisse unverändert.
  L.infected=function infected(ctx,bus){
    const heads=new Map();
    let acidFloor=null;
    let now=0,previous=0;
    let warmup=null;
    function prime(){
      if(warmup!==null||!pending.length||!globalThis.requestIdleCallback||ctx.startRendering)return;
      warmup=requestIdleCallback(deadline=>{
        warmup=null;
        if(deadline.timeRemaining()>=7&&pending.length&&ctx.state==='running'){
          sound(ctx,...pending.shift());
        }
      });
    }
    function clear(){
      if(warmup!==null)cancelIdleCallback(warmup);
      warmup=null;previous=0;heads.clear();acidFloor=null;
    }
    const head=e=>({id:e.id,kind:role(e),profile:((e.variant??e.id)&3),
      seq:Object.create(null),until:0,next:now+.37+seedOf(e.id)*1.47,
      soundAt:-5,hurtAt:-5,steps:0,stride:0,groupAt:0,lastRage:0});
    function tell(h,e,cue,priority,options={}){
      if(!kinds.includes(h.kind))return false;
      const n=h.seq[cue]||0,variant=(h.id+n)&1;
      const sob=h.kind==='trauernde'&&(cue==='call'||cue==='alert');
      const stress=sob?Math.round(3*clamp(e.rage||0)):0;
      const clip=sound(ctx,h.kind,cue,variant,h.profile,stress);
      const speed=options.duration?clip.duration/options.duration:1;
      const offset=clamp(options.progress||0)*clip.duration;
      if(offset>=clip.duration-.006)return false;
      const gain=levels[cue]*(options.level??1)*(sob?.53+.17*stress:1);
      const tag=options.tag||cue;
      if(!bus.emit(e,clip,{id:options.free?null:h.id,priority,tag,gain,rate:speed,portal:options.portal,
          delay:options.delay||0,offset}))return false;
      h.seq[cue]=n+1;
      h.until=Math.max(h.until,now+(clip.duration-offset)/speed+(options.delay||0)+.16);
      return true;
    }
    function prepare(h,e,kind,duration,progress,delay=0){
      const attack=kind||attacks[h.kind];
      const cue=attack==='rock'?'rock':attack==='melee'&&attacks[h.kind]!=='melee'&&h.kind!=='koloss'?'melee':'wind';
      const span=duration||(h.kind==='koloss'&&attack==='melee'?counts.smash:counts[attack]);
      bus.fade(h.id,resting);
      tell(h,e,cue,h.kind==='common'?6:8,{tag:'wind',duration:span,progress,delay});
      return span;
    }
    function preview(enemy,cue='call',attackKind,duration,sample=0){
      if(!kinds.includes(enemy))return;
      const e={kind:enemy,id:sample,x:0,y:0,z:0},h=head(e);
      if(cue==='wind'){
        // Das Feldhandbuch führt genau einen ungestörten Angriff vor. Nur
        // hier steht sein Ausgang fest. Im Spiel entscheidet die Simulation.
        const attack=attackKind||attacks[enemy];
        const delay=prepare(h,e,attack,duration,0);
        if(attack==='leap'){
          tell(h,e,'flight',5,{delay});
          tell(h,e,'bind',7,{delay:delay+.55});
        }else if(attack==='pull'){
          tell(h,e,'bind',7,{delay});
          tell(h,e,'pull',5,{delay:delay+.62});
        }else if(attack==='spray'){
          tell(h,e,'spray',7,{delay});
          tell(h,e,'after',3,{delay:delay+.58});
        }else if(attack==='charge'){
          tell(h,e,'rush',7,{delay});
          tell(h,e,'crash',6,{delay:delay+1});
        }else if(attack==='lob'){
          tell(h,e,'launch',6,{delay});
          tell(h,e,'land',6,{delay:delay+.63,duration:.7});
          tell(h,e,'pool',5,{delay:delay+1.33});
        }else tell(h,e,attack==='rock'?'throw':'hit',6,{delay});
      }else if(cue==='rage'&&enemy==='trauernde'){
        tell(h,e,'rage',8);
        const delay=.54;
        const span=prepare(h,e,'lunge',counts.lunge,0,delay);
        tell(h,e,'hit',5,{delay:delay+span});
      }else if(cue==='call'||cue==='alert')tell(h,e,cue,4);
    }
    function splash(h,e,radius){
      bus.fade(h.id);
      tell(h,e,'burst',7);
      const r=(radius||4.3)*.39,a=tau*seedOf(h.id);
      for(const sign of [-1,1]){
        const point={x:e.x+sign*r*Math.sin(a),y:e.y,z:e.z+sign*r*Math.cos(a)};
        tell(h,point,'splash',3,{free:true,portal:e,delay:sign===1?.144:.059});
      }
    }
    function breathe(h,e,cue,delay=0,group=false){
      if(now<h.until||now-h.soundAt<.55)return;
      const ordinary=h.kind==='common';
      // Der Spezialruf senkt Maschinen und Umgebungsgeräusche wie ein
      // Angriffsansatz ab, die gewöhnliche Gruppenstimme bleibt darunter.
      if(tell(h,e,cue,group?1.65:ordinary?2.8:cue==='breath'?4:6,{tag:group?'group':cue,
          level:group?.63:ordinary?.9:1,delay}))h.soundAt=now;
      h.next=now+(h.kind==='trauernde'?4.05-clamp(e.rage||0)*2.69:
        ordinary?3.38:3.9)+seedOf(h.id+11*h.seq[cue])*(h.kind==='trauernde'?.68:2.47);
    }
    // Die Bedrohung wird zuerst räumlich, dann nach ID sortiert. Auf einem
    // anderen Client kann dieselbe Gruppe eine völlig andere Reihenfolge haben.
    function weigh(e,p){
      const dx=e.x-p.x,dz=e.z-p.z,dy=(e.y||0)-(p.y||0);
      const d=Math.max(.01,Math.hypot(dx,dz,dy));
      const f=(dx*Math.sin(p.yaw||0)-dz*Math.cos(p.yaw||0))/d;
      const moving=e.speed>=.34&&!(e.leap>0||e.climb>0||e.victim!=null);
      const threat=e.wind>0||e.victim!=null||e.leap>0||e.charge>0;
      const flank=f<.36&&moving&&d<15;
      const score=d-(threat?15:0)-(flank?4-f*2:0)-(moving?1.4:0);
      return {e,d,moving,flank,score,angle:Math.atan2(dx,-dz)};
    }
    const order=(a,b)=>a.score-b.score||a.d-b.d||a.e.id-b.e.id;
    // Neben der nächsten Gefahr wird ein Platz für einen Angreifer von
    // hinten oder seitlich freigehalten. Eine entfernte Gruppe hat mindestens
    // zwei Mitglieder. Ihr Sprecher steht am echten Zugang, nie in der Mitte.
    function select(ranked){
      const list=ranked.filter(a=>role(a.e)==='common'&&a.d<31);
      const closest=list.reduce((first,a)=>!first||a.d<first.d?a:first,null);
      const keep=new Set([list[0],closest,list.find(a=>a.flank)].filter(Boolean));
      for(const a of list){if(keep.size>=3)break;keep.add(a);}
      const rest=list.filter(a=>!keep.has(a)&&(a.moving||a.e.action==='hunt'||a.e.wind>0));
      const clusters=[];
      for(const a of rest){
        const b=clusters.find(b=>Math.cos(b.angle-a.angle)>.53);
        if(b)b.members.push(a);
        else clusters.push({angle:a.angle,members:[a]});
      }
      return {keep,clusters:clusters.filter(b=>b.members.length>1).slice(0,2)};
    }
    // Der Behälter kann seinen Werfer überleben. Das Zischen bleibt am
    // Boden. Ein Wiedereinstieg setzt mitten im jeweiligen Puffer ein.
    function caustic(projectiles){
      const a=projectiles?.find(q=>q.kind==='acid'&&q.life>0);
      const phase=a&&(a.warn>0?'land':'pool');
      if(acidFloor){
        if(phase===acidFloor.phase&&a.id===acidFloor.id)return;
        bus.fade(acidFloor.key,['land','pool']);
        acidFloor=null;
      }
      if(!phase)return;
      const key='acid:'+a.id,span=phase==='land'?.7:3.5;
      const progress=1-(phase==='land'?a.warn:a.life)/span;
      if(tell(head({kind:'acid',id:key}),a,phase,phase==='land'?7:5,{duration:span,progress})){
        acidFloor={id:a.id,key,phase};
      }
    }
    function tick(s,p,map,events){
      prime();
      now=s.time;
      const dt=Math.max(0,Math.min(.18,now-previous));
      previous=now;
      const ranked=[],byId=new Map(),changes=new Map();
      let horde=false;
      for(const e of s.enemies||[]){
        byId.set(e.id,e);
        if(!e.dead)ranked.push(weigh(e,p));
        if(!heads.has(e.id))heads.set(e.id,head(e));
        const h=heads.get(e.id),kind=role(e);
        if(h.kind!==kind){
          bus.fade(h.id,resting);
          h.kind=kind;h.next=now+1;
        }
      }
      for(const [id,h] of heads){
        const e=byId.get(id);
        if(!e){bus.fade(id);heads.delete(id);continue;}
        if(e.dead&&!h.dead){
          bus.fade(id);
          if(h.live&&h.solo&&e.kind!=='blaeh'&&(!e.death||e.death<.31)){
            if(h.bound&&e.kind==='faenger')tell(h,e,'snap',6);
            tell(h,e,'death',e.kind==='common'?2.6:4);
          }
          h.dead=true;
        }
      }
      caustic(s.projectiles);
      for(const ev of events){
        if(ev.kind==='horde'){horde=true;continue;}
        if(ev.kind==='shield'){
          const h=heads.get(ev.who)||head({kind:'shield',id:ev.who});
          // Schrot malt mehrere Einschläge, die Platte klingt nur einmal.
          if(ev.cue==='hit'&&now-(h.blockAt??-1)<.054)continue;
          h.blockAt=now;
          const cue=ev.cue==='hit'?'block':ev.cue;
          if(cue==='break')bus.fade(ev.who,['block','open']);
          if(['block','open','break'].includes(cue)){
            tell(h,ev,cue,cue==='block'?4.9:6,{free:cue==='break'});
          }
          continue;
        }
        if(ev.kind==='acid'||ev.kind==='charge'){
          const h=heads.get(ev.who)||head({kind:ev.kind==='acid'?'acid':'rammer',id:ev.who});
          if(ev.kind==='acid'){
            if(ev.cue==='throw')tell(h,ev,'launch',6,{free:true});
            if(ev.cue==='fizzle')tell(h,ev,'vent',5,{free:true});
          }else{
            if(ev.cue==='wall'){tell(h,ev,'crash',7,{free:true});h.crashAt=now;}
            if(ev.cue==='hit')tell(h,ev,'hit',6,{free:true});
          }
          if(!changes.has(ev.who))changes.set(ev.who,{});
          changes.get(ev.who)[ev.kind]=ev;
          continue;
        }
        if(!['warn','strike','grab','blood','burst','throw','habit'].includes(ev.kind)||
          ev.kind==='throw'&&ev.weapon!=='rock')continue;
        const id=ev.kind==='blood'?ev.target:ev.who;
        const e=byId.get(id);
        if(ev.kind==='burst'&&(ev.mode==='death'||(!ev.mode&&e?.dead))){
          splash(heads.get(id)||head({kind:'blaeh',id}),ev,ev.radius);
          continue;
        }
        if(e?.dead)continue;
        if(!e){
          // Ältere Aufnahmen können noch ausschliesslich Ereignisse enthalten.
          const kind=ev.enemy||(ev.kind==='burst'?'blaeh':ev.kind==='throw'?'koloss':null);
          if(!kind)continue;
          const h=head({kind,id});
          if(ev.kind==='warn'){
            const cue=ev.cue||(kind==='trauernde'?'rage':'wind');
            if(cue==='wind')prepare(h,ev,ev.attackKind,ev.duration,0);
            else tell(h,ev,cue,cue==='rage'?8:4);
          }else if(ev.kind==='burst'){
            tell(h,ev,'spray',7);tell(h,ev,'after',3,{delay:.58});
          }else tell(h,ev,ev.kind==='strike'?(ev.landed?'hit':'miss'):ev.kind==='grab'?'bind':'throw',5);
          continue;
        }
        if(!changes.has(id))changes.set(id,{});
        const c=changes.get(id);
        if(ev.kind==='warn')c[ev.cue||'wind']=ev;
        else c[ev.kind]=ev;
      }
      ranked.sort(order);
      const {keep,clusters}=select(ranked);
      let budget=4;
      for(const a of ranked){
        const {e,d,moving}=a,h=heads.get(e.id),c=changes.get(e.id)||{};
        const special=h.kind!=='common',solo=special||keep.has(a);
        const bound=e.victim!=null,leap=e.leap>0;
        const rushing=e.action==='charge'&&e.charge>0;
        const wound=e.wind>0&&e.action!=='stun'&&e.attackKind;
        const close=d<(special?40:24);
        if(!solo&&h.solo)bus.fade(e.id,resting);
        h.solo=solo;
        if(d>60){h.live=true;h.wind=null;h.bound=false;h.leap=false;continue;}
        if(e.kind==='trauernde'){
          const rage=e.rage||0;
          if(h.lastRage<1&&(c.rage||rage>=1&&e.rageAt!=null&&now-e.rageAt<.92)){
            bus.fade(h.id,resting);
            tell(h,e,'rage',8,{progress:clamp((now-(e.rageAt??now))/.936)});
          }else if(rage<1&&h.lastRage>=1)bus.fade(e.id,['rage']);
          if(rage<1&&Math.abs(h.lastRage-rage)>.25)h.next=Math.min(h.next,now+.28);
          if(rage<1&&rage>h.lastRage)h.next-=2.69*(rage-h.lastRage);
          h.lastRage=rage;
        }
        // Bei einem Netzwiedereinstieg nur den noch offenen Teil des Rufs
        // spielen. Treffer, Würfe und Ausstoss kommen nie von einer Uhr.
        if(wound&&(!h.wind||h.wind!==e.attackKind||h.windAt!==e.windAt)){
          if(h.wind)bus.fade(h.id,['wind']);
          const duration=e.windDuration||c.wind?.duration||counts[e.attackKind];
          prepare(h,e,e.attackKind,duration,1-e.wind/duration);
          h.windAt=e.windAt;
        }else if(c.wind&&!wound&&e.attackKind===undefined&&e.action!=='stun'){
          prepare(h,e,c.wind.attackKind,c.wind.duration,0);
        }
        if(h.wind&&!wound&&!c.strike&&!c.grab&&!c.burst&&!c.throw&&!leap&&!c.acid&&!c.charge&&!rushing){
          if(!e.attackKind||e.action==='stun'){
            bus.fade(e.id,['wind','rage']);tell(h,e,'cancel',5);
          }else if(h.wind==='pull'&&!bound)tell(h,e,'miss',5);
        }
        h.wind=wound;
        if(rushing&&!h.rushing)tell(h,e,'rush',7,{duration:1,progress:1-e.charge});
        if(!rushing&&h.rushing){
          bus.fade(h.id,['rush']);
          if(h.crashAt!==now)tell(h,e,'brake',5);
        }
        h.rushing=rushing;
        if(c.strike)tell(h,e,c.strike.landed?'hit':'miss',5);
        if(c.throw)tell(h,e,'throw',6);
        if(c.burst){
          tell(h,e,'spray',7);
          tell(h,e,'after',3,{delay:.58});
        }
        if(leap&&!h.leap)tell(h,e,'flight',5,{progress:e.leap});
        if(h.leap&&!leap){
          bus.fade(e.id,['flight']);
          if(!bound&&!c.grab)tell(h,e,e.action==='stun'?'cancel':'miss',5);
        }
        if(c.grab){tell(h,e,'bind',7);h.pull=now+.62;}
        if(h.bound&&!bound){
          bus.fade(e.id,['pull','bind']);
          if(e.kind==='faenger')tell(h,e,'snap',6);
        }
        if(bound&&e.kind==='faenger'&&now>=(h.pull||0)){
          tell(h,e,'pull',5);h.pull=now+.65;
        }
        h.leap=leap;h.bound=bound;h.live=true;
        if(c.blood&&solo&&!wound&&now-h.hurtAt>.44){
          tell(h,e,'hurt',3);h.hurtAt=now;
        }
        const quiet=!wound&&!leap&&!bound&&!rushing&&!(e.attack>0)&&e.action!=='stun';
        const habit=c.habit&&!special&&quiet&&d<19&&!c.alert&&!c.call&&!c.blood&&
          bus.habit?.(e,c.habit,now);
        if(habit){
          h.soundAt=now;h.next=Math.max(h.next,now+.84);
        }else if(solo&&quiet&&close){
          if(c.alert||c.call)breathe(h,e,c.alert?'alert':'call');
          else if(!moving&&!e.habit&&now>=h.next&&(e.kind!=='trauernde'||e.rage<1))breathe(h,e,'call');
        }
        if(moving&&!habit&&d<23){
          const heavy=e.kind==='koloss',rammer=e.kind==='rammer';
          const length=heavy?2.29:rammer?(rushing?1.81:1.37):Math.min(1.45,.72+.097*e.speed);
          if(!h.stride)h.stride=(.09+seedOf(e.id))*length;
          h.stride-=dt*e.speed;
          if(h.stride<=0){
            h.stride=length*(.9+seedOf(e.id+h.steps)*.21);
            h.steps++;
            if(budget>0){
              bus.step(e,map.surface?.(e.x,e.z),e.speed,heavy?3.3:rammer?3.1:solo?1.42:.61,h.steps);
              budget--;
              if(solo&&quiet&&e.speed>1.3&&h.steps%(2+(h.id&1))===0&&now>=h.next){
                breathe(h,e,'breath',.043);
                h.next=now+.56+seedOf(e.id+h.steps)*.59;
              }
            }
          }
        }else h.stride=0;
      }
      for(const {members} of clusters){
        if(!horde&&members.some(a=>heads.get(a.e.id).groupAt>now))continue;
        const a=members.find(a=>!a.e.wind&&now>=heads.get(a.e.id).until);
        if(!a)continue;
        const h=heads.get(a.e.id);
        breathe(h,a.e,horde||h.steps%3===0?'alert':'call',.025+seedOf(h.id)*.2,true);
        for(const member of members)heads.get(member.e.id).groupAt=now+1.16+.59*seedOf(h.id+h.steps);
      }
    }
    return {tick,preview,clear};
  };
})(globalThis.L4=globalThis.L4||{});
