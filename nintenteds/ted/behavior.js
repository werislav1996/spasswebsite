const clamp=(v,a=0,b=100)=>Math.max(a,Math.min(b,v));
export const levels=['Neugier','Bekanntschaft','Vertrauen','Freundschaft','Lieblingsmensch','Geschäftsleitung'];
export const rank=trust=>[12,30,52,74,94].filter(x=>trust>=x).length;
export const foods=['Nassfutter · Lachs','Pastete · Poulet','Mousse · Forelle','Stückchen in Sauce','Knusperfutter','Leckerli','Frisches Wasser'];
export function advance(s,dt,asleep,moving,playing){
  const n=s.needs;
  const rates={hunger:.052+(moving?.048:0),thirst:.057+(playing?.05:0),energy:asleep?.62:moving?-.106:-.025,
    play:playing?.22:-.053,curiosity:moving?.15:-.041,social:asleep?-.019:-.061,comfort:asleep?.18:-.026};
  for(const k in rates)n[k]=clamp(n[k]+rates[k]*dt);
}
export function remember(s,id,title){
  if(!s.memories.some(m=>m.id===id))s.memories.unshift({id,title,date:Date.now()});
}
export function reward(s,coins,trust,reason){
  const prev=rank(s.trust);s.coins+=coins;s.trust=clamp(s.trust+trust);
  if(reason && !s.achievements.includes(reason))s.achievements.push(reason);
  if(rank(s.trust)!==prev)remember(s,'level'+rank(s.trust),levels[rank(s.trust)]);
}
export function touchPreference(zone,s,velocity,along,seconds,repeats,brush){
  const base=({tail:-.8,frontPaw:.16,hindPaw:.09,thigh:.42,belly:s.trust>=52?.78:.14,back:.86,
    shoulder:.79,ear:.91,cheekL:.98,cheekR:.98,chin:1,forehead:.97,crown:.93,neck:.88,chest:.71})[zone]??.52;
  return clamp(base+.0011*s.needs.comfort+Math.min(.07,seconds*.045)
    -Math.max(0,velocity-(brush?.67:1.04))*.83-(along<-.55?.19:0)-Math.max(0,repeats-12)*.055,0,1);
}
// Events combine an actual destination, pose, sound and context. The next choice excludes recent events.
export const events=[
 ['Fensterpost','window','chatter',6,'chatter'],['Kartoninspektion','box','peek',6,'box'],
 ['Kissenprobe','pillow','cuddle',8],['Sonnenbad','sun','side',11],['Blätterjagd','leaf','bat',4],
 ['Zoomies','grass','wiggle',3,'excited','run'],['Vorhangspion','curtain','peek',5],
 ['Unter dem Tisch','table','creep',4],['Sofalehne','sofa','stretch',6],['Putzen im Bad','mat','wash',7,'groom'],
 ['Paketannahme','carton','sit',6,'box'],['Milchtritt','blanket','knead',9],['Besuch',null,'greet',5,'trill'],
 ['Langes Gähnen',null,'yawn',3,'yawn'],['Bauch nach oben','duvet','backSleep',35,'sleep'],
 ['Was war das?',null,'shake',3,'query'],['Lichtreflex','sun','catch',3],['Teppichrolle','rug','roll',3],
 ['Regenkino','window','look',9],['Wäschekontrolle','laundry','sniff',5,'sniff'],['Vorbestellung','food','beg',7,'hungry'],
 ['Gipfelsitz','summit','sit',8],['Pfotenvertrag',null,'hand',4,'soft'],['Duftprobe','towel','rub',6],
 ['Wassertropfen','sink','paw',5,'drop'],['Schmetterling','butterfly','catch',5,'chirrup'],
 ['Fensterpause','window','nap',26],['Baumpflege','scratch','scratch',6,'tree'],['Gartenwache','bench','tilt',6],
 ['Ohrensache','hammock','earScratch',5,'scratch'],['Morgenwäsche',null,'groom',5,'groom'],
 ['Pfoten vorm Gesicht','bed','cover',40,'sleep'],['Rücken dehnen',null,'arch',4],['Auf die Terrasse','terrace','hindStretch',5],
 ['Katzenhöhle','cave','dream',31,'sleep'],['Seitenwechsel','basket','sideSleep',29,'sleep'],
 ['Lieblingsmaus','rug','sniff',1.3,'mouse'],['Geschenk der Geschäftsleitung','sun','sniff',1.3,'happy'],
 ['Der flüchtige Klingelball',null,'bat',1.45,'bell'],['Putzpause im Sessel','pillow','shoulderGroom',6,'groom'],
 ['Schwanzwäsche','basket','tailGroom',6,'groom'],['Hinterpfote waschen','bed','hindGroom',6,'groom'],
 ['Eine Runde Kuscheln','duvet','curlPaws',7,'soft'],['Bauchwäsche','rug','bellyGroom',6,'groom'],
 ['Aufgeschüttelt','mat','fluff',2,'rustle'],['Die andere Wange',null,'cheek',4,'trill'],
 ['Kleine Siesta','sofa','coil',34,'sleep'],['Ein leises Klopfen',null,'listen',4,'query'],
 ['Spurensuche','rug','track',4],['Noch fünf Minuten','bed','openEyes',4,'sleepy'],
 ['Schon wieder Post?',null,'glance',4],['Kino im Schlaf','duvet','dreamTail',26,'sleep'],
 ['Stippvisite',null,'handSniff',3,'sniff'],['Jetzt bin ich dran',null,'nuzzle',4,'trill'],
 ['Pfotenpolster','blanket','pawPillow',38,'sleep'],['Bauch frei','pillow','bellyUp',8],
 ['Bergwanderung','bench','settle',4,undefined,'stroll'],['Morgenstrecken','basket','rise',4],
 ['Seitenlage','hammock','turnSleep',27,'sleep'],['Mittagspause','sun','fold',11]
];
export function choose(s,ctx,random=Math.random){
  const n=s.needs,night=ctx.hour<6||ctx.hour>=21;
  // A familiar blanket stays attractive, but an unexplored room merits a look.
  const explored=new Set([ctx.room]);
  for(const [key,count] of Object.entries(s.preferences.spots)){
    if(count && ctx.spots[key])explored.add(ctx.spots[key].room);
  }
  const scores=events.map((e,i)=>{
    const [,place,pose]=e;
    if((place&&!ctx.spots[place])||(i===38&&!ctx.spots.sofa))return 0;
    if(ctx.recent.includes(i)|| (i===18&&!['Regen','Gewitter'].includes(ctx.weather)))return 0;
    const sleepy=['sleep','sideSleep','backSleep','dream','nap','cover','coil','turnSleep','pawPillow','dreamTail'].includes(pose);
    let priority=1;
    if(sleepy)priority=night?2.5:.27;
    if(sleepy&&n.energy<30)priority+=19;
    if(i===20)priority+=Math.max(0,(Math.max(n.hunger,n.thirst)-50)*.45);
    if([4,5,16,25].includes(i))priority*=n.energy<22?.02:1+(100-n.play)/38;
    if(i===36||i===37){
      if(s.trust<(i===37?94:52))return 0;
      priority+=2+(s.preferences.toys[4]||0)*.06;
    }
    if(i===12||i===22)priority+=rank(s.trust)*.5+(100-n.social)/13;
    if(i===14||i===11||pose==='bellyUp'||pose==='nuzzle')priority*=s.trust>60?3:.25;
    if(i===18||i===3&&ctx.weather==='Sonne'&&!night)priority*=3;
    if(i===9||i===30)priority+=Math.max(0,(70-n.comfort)/14);
    if(place)priority+=Math.min(1.6,(s.preferences.spots[place]||0)*.14);
    if(!place||ctx.spots[place]?.room===ctx.room)priority*=2+n.curiosity*.018;
    else if(!explored.has(ctx.spots[place]?.room))priority*=1.4+n.curiosity*.039;
    return priority;
  });
  let x=random()*scores.reduce((a,b)=>a+b,0);
  return Math.max(0,scores.findIndex(v=>(x-=v)<0));
}
export function consume(s,index,dt){
  const water=index===6,key=water?'water':'food',need=water?'thirst':'hunger';
  const serving=Math.min(s[key],dt*(index===5?.7:.205));
  s[key]=Math.max(0,s[key]-serving);
  s.needs[need]=clamp(s.needs[need]-serving*(index===5?9:43));
  s.needs.comfort=clamp(s.needs.comfort+serving*6);
  return serving;
}
