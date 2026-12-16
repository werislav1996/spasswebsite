/* Rex am Grat · Shared geometry and simulation. All distances are game metres. */
(function (root) {
'use strict';
const rooms=['Dachkino','Vorführung','Bergstation','Werkstatt','Kinosaal','Maschinenraum','Buffet','Kasse','Perron'];
const costs=[1000,1250,1000,1000,0,1000,750,0,750];
const edges=[[7,6],[6,3],[3,4],[7,8],[8,5],[5,4],[7,4],[4,1],[1,0],[1,2],[0,3],[2,5]];
const names=['Martin','Lara','Diana','Ted'];
const families=['Pistolen','Maschinenpistolen','Gewehre','Schrotflinten','Schwere Modelle','Wunderwaffen'];
const stages=['Serie','Goldkopie','Polarlicht','Premiere'];
const upgradePrices=[4000,7500,12000],cycleTime=2.65;
const tierColors=['#cbdce2','#ffd578','#73f7ee','#ef89ff'];
const gear=[
  ['REX 1917',0,16,80,.23,39,'Martin & Ted','#efce91',0,'Zwei abwechselnde Lichtblitze nach der ersten Aufwertung.'],
  ['Popcorn-Popper',450,9,72,.49,86,'Karamellsturm','#ffbd4e',3,'Breiter Popcornfächer. Karamell bremst ganze Gruppen.'],
  ['Ticketknipser',450,32,192,.103,26,'Goldabo','#fa7663',1,'Schneller Takt. Mit Goldabo leuchtet jedes fünfte Ticket doppelt.'],
  ['Filmspuler',1100,46,230,.093,38,'Rückspule','#d89cff',2,'Filmstreifen treffen zwei Gäste hintereinander.'],
  ['Frostlicht',1100,22,154,.17,68,'Gletscherstern','#8ddfff',2,'Bremst die Untoten mit eisigem Licht.'],
  ['Bassbox',1500,10,90,.48,140,'Echo','#ff9b42',3,'Ein tiefer Akkord erfasst mehrere Gäste gleichzeitig.'],
  ['Minzmond',0,12,72,.38,126,'Doppelmond','#74ffb8',2,'Ein duftender Mond lockt die Untoten an.'],
  ['Projektor 13',0,10,70,.55,215,'Director’s Cut','#f1d8ff',4,'Blendet eine Gruppe in Zeitlupe aus.'],
  ['Pfotenblitz',650,18,108,.19,43,'Sternenblitz','#9defff',0,'Ein Funke springt zum nächsten Gast.'],
  ['Schattenkuss',900,8,64,.41,112,'Mitternacht','#f999cb',0,'Ein Schatten wiederholt jeden Treffer kurz darauf.'],
  ['Neonfalter',1250,38,228,.087,24,'Lichtermeer','#99f42d',1,'Jeder sechste Impuls weckt einen Lichtschwarm.'],
  ['Blitzbillett',1450,24,168,.126,37,'Freifahrt','#ffb641',1,'Blitze springen zwischen dicht stehenden Gästen.'],
  ['Nordstern',1800,14,112,.32,108,'Sternbild','#769dff',2,'Ein Stern durchquert eine ganze Reihe.'],
  ['Donnerglocke',2200,7,56,.66,201,'Mitternachtschor','#fa954b',4,'Ein Glockenschlag betäubt die erste Reihe.'],
  ['Teds Katzenstrahl',0,10,60,.53,85,'Neun Leben','#7affd6',5,'Verwandelt die Untoten kurz in harmlose Katzen.'],
  ['Dianas Mittelfinger',0,8,48,.69,167,'Freie Fahrt','#f7609a',5,'Stösst nahe Gegner mit einer kreisförmigen Druckwelle zurück.'],
  ['Martins Burgerkanone',0,9,54,.72,92,'Doppelburger','#ffc652',5,'Fliegende Burger locken die Horde an und platzen dann.'],
  ['Laras Geisterprojektor',0,6,36,.85,116,'Doppelbelichtung','#b58aff',5,'Ruft ein kämpfendes Geisterbild herbei.']
].map(([name,cost,cap,stock,interval,damage,better,color,family,description],id)=>
  ({name,cost,cap,stock,interval,damage,better,color,family,description,id,wonder:family===5}));
const displayName=a=>a.level?gear[a.id].better+' '+['','Ⅰ','Ⅱ','Ⅲ'][a.level]:gear[a.id].name;
const perks=[['Katzenleben',500,'Einmal wieder aufstehen'],['Minz-Cola',1250,'Schnellere Erholung'],['Sprint-Soda',1750,'Mehr Ausdauer'],['Plüschweste',2500,'150 Lebenspunkte'],['Kino-Fizz',2250,'Schneller wechseln und nachfüllen']];
const revivalTime=3;
const traps=[
  {name:'Popcornsturm',room:6,price:600,duration:7,delay:32},
  {name:'Filmstillstand',room:4,price:800,duration:9,delay:40}
];
const drops=['Doppelte Punkte','Voller Vorrat','Neue Bretter','Standbild','Goldrausch','Schutzschild'];
const tau=Math.PI*2, clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const center=r=>({x:(r%3-1)*20,z:(Math.floor(r/3)-1)*20});
// The stalls stay at ground level. Both rear boxes rise by eight shallow
// steps, accessible along either the central aisle or the outer walls.
function height(z,x=0){
  if(z>=1.55&&z<=8&&Math.abs(x)<=8)return clamp(Math.min(Math.abs(x)-2.15,z-1.55)*.48,0,1.2);
  return clamp((-z-8)*.6,0,2.4);
}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const roomAt=(x,z)=>clamp(Math.round(z/20)+1,0,2)*3+clamp(Math.round(x/20)+1,0,2);
const sides=[[0,-1],[1,0],[0,1],[-1,0]];
const props=[],sites=[],gates=[],windows=[];
function prop(r,x,z,w,d,kind,h=1){
  const c=center(r);props.push({r,x:c.x+x,z:c.z+z,w,d,kind,h});
}
function site(r,kind,x,z,id=0,face=0){
  const c=center(r);sites.push({r,kind,x:c.x+x,z:c.z+z,id,face});
}
edges.forEach(([a,b],i)=>{
  for(const [r,to] of [[a,b],[b,a]]){
    const c=center(r),t=center(to),dx=(t.x-c.x)/20,dz=(t.z-c.z)/20;
    gates.push({r,to,i,kind:'door',x:c.x+dx*8,z:c.z+dz*8,dx,dz,face:Math.atan2(-dx,-dz)});
  }
});
// Furnishings, collisions and the navigation field share one floor plan.
for(const x of [-3.6,3.6]){
  prop(7,x,.3,2.7,2.4,'kiosk',2.65);
  for(const z of [-3.7,-1.8,1])prop(4,x,z,3.65,1.05,'seats',1.05);
  prop(3,x,x<0?1.8:-1.45,2.15,x<0?4.6:3.25,'bench');
  prop(5,x,x>0?1.85:-1.72,x>0?2.4:2.75,3.65,'motor',2.3);
  prop(8,x,x<0?-1.8:1.8,1.25,4.5,'seats',1.05);
  prop(1,x,0,2,2.6,'projector',2.25);
  prop(0,x,-.5,2.8,1.25,'seats',1.05);
  prop(2,x,1.8,2.55,1.5,'cargo',1.35);
}
// L-shaped aisles, fallen scenery and staggered partitions.
prop(3,2.15,-2.51,2.9,1.12,'shelf',2.72);
prop(3,-1.95,3.75,3.25,1.1,'shelf',2.72);
prop(8,-1.88,3.8,3.5,1.12,'cargo',1.35);
prop(8,1.98,-3.81,3.52,1.25,'shelf',2.72);
prop(5,1.41,3.21,2.5,1,'pipe',2.32);
prop(5,-1.51,-3.21,2.4,1,'pipe',2.32);
prop(1,1.75,-3.12,3.55,.8,'shelf',2.72);
prop(1,-1.75,3.21,3.5,.8,'shelf',2.72);
prop(2,4.4,-2.6,3.5,1.45,'cargo',1.35);
prop(0,1.55,3.24,3.25,1.15,'seats',1.05);
prop(6,-2,0,2,7,'bar');prop(6,.05,3,2.2,1,'bar');prop(6,3,-2.6,2.2,1.1,'bar');
const N=0,S=Math.PI,W=Math.PI/2,E=-W;
site(7,'wall',-4.65,-7.74,0,N);site(7,'perk',4.55,-7.3,0,N);site(7,'refill',4,7.55,0,S);
site(6,'wall',-7.72,3.9,1,W);site(6,'perk',-4.4,-7.3,1,N);
site(8,'wall',7.72,3.9,2,E);site(8,'perk',4.35,-7.3,2,N);
site(3,'wall',-7.72,-4,3,W);site(3,'reel',4.3,-7.45,0,N);
site(5,'wall',7.72,-4.3,4,E);site(5,'reel',-4.35,7.5,2,S);
site(4,'power',-4.7,-7.4,0,N);site(4,'perk',4.7,-7.3,3,N);site(4,'wall',-4.5,7.72,5,S);
site(0,'reel',-7.42,-3.8,1,W);site(0,'perk',-4.45,7.27,4,S);site(0,'snow',4.3,7.5,0,S);
site(1,'upgrade',-3.6,-7.37,0,N);site(1,'music',3.6,-7.37,0,N);
site(2,'cable',0,-6.65,0,N);
site(6,'wall',4.3,-7.74,8,N);site(8,'wall',-4.35,-7.74,9,N);
site(3,'wall',4.45,7.74,10,S);site(5,'wall',4.45,7.74,11,S);
site(1,'wall',7.74,4.37,12,E);site(2,'wall',-7.74,4.35,13,W);
for(const r of [3,5,0])site(r,'box',r===5?4.4:-4.2,r===0?-7.1:7.1,0,r===0?N:S);
for(const [r,side,offset] of [[7,3,4.45],[7,1,4.45],[7,3,-4.45],[7,1,-4.45],[6,2,0],[6,3,-3.7],[8,2,0],[8,1,-3.8],[3,3,0],[3,1,4.1],[5,1,0],[5,3,-4],[4,3,-4.6],[4,3,4.6],[4,1,-4.6],[4,1,4.6],[0,0,2],[0,3,3],[1,3,4],[1,1,-4],[2,1,0],[2,2,4.6]]){
  const c=center(r),[dx,dz]=sides[side];
  windows.push({r,kind:'window',side,id:windows.length,x:c.x+dx*7.9+Math.abs(dz)*offset,z:c.z+dz*7.9+Math.abs(dx)*offset,dx,dz,face:Math.atan2(-dx,-dz)});
}
// The three extension phones form a side story independent of the film reels.
site(7,'phone',-4,7.7,0,S);
site(6,'phone',4.55,7.7,1,S);
site(8,'phone',-4.55,7.7,2,S);
site(6,'trap',-4.55,7.49,0,S);site(4,'trap',4.55,7.49,1,S);
const phones=sites.filter(s=>s.kind==='phone');
const all=[...sites,...windows,...gates];
const cabinets=sites.filter(s=>['perk','upgrade','power','cable','refill','box','music','snow','trap'].includes(s.kind));
const corridors=gates.filter((_,i)=>i%2===0);
const inventory=id=>({id,ammo:gear[id].cap,reserve:gear[id].stock,level:0,get plus(){return this.level>0}});
const gridSize=61, cell=(x,z)=>(Math.round(z)+30)*gridSize+Math.round(x)+30;
function gridPos(i){return{x:i%gridSize-30,z:Math.floor(i/gridSize)-30};}
class Match{
  constructor(random=Math.random){
    this.random=random;this.events=[];this.time=0;this.round=0;this.status='play';
    this.player={x:0,z:24.5,yaw:0,pitch:0,hp:100,stamina:1};
    this.recovery=0;this.spent=0;this.bestChain=0;this.chain=0;this.lastKill=-10;
    this.criticals=0;this.trapKills=0;this.repairsTotal=0;this.traps=traps.map(()=>({left:0,cool:0,pulse:0}));
    this.points=500;this.earned=0;this.kills=0;this.repairs=0;this.hits=0;this.shots=0;
    this.open=new Set([7]);this.power=false;this.version=0;
    this.boards=windows.map(()=>3);this.reels=new Set();this.song=false;
    this.burgers=[];this.ghosts=[];this.echoes=[];this.pack=null;this.slots=[inventory(0),null];this.slot=0;this.perks=new Set();this.lives=0;
    this.calls=new Set();this.encore='idle';this.encoreLeft=0;this.lineBusy=0;this.ringAt=4;
    this.departure=null;this.weatherAt=13;this.weather=null;this.roundAt=0;
    this.boxRoom=3;this.drawsLeft=5+Math.floor(random()*4);this.pity=0;this.offer=null;
    this.enemies=[];this.pickups=[];this.effects={double:0,freeze:0,snow:0,gold:0};this.snowWait=0;
    this.cool=0;this.reload=0;this.lastHurt=-10;this.safe=0;this.id=0;this.nextSpawn=0;
    this.countdown=3.5;this.remaining=0;this.exfil=0;this.lastCall=0;this.boarding=0;
    this.repair=0;this.regen=0;this.confirm=null;this.hintWait=0;this.navAt=0;
    this.map=new Int16Array(gridSize**2);this.grid=new Uint8Array(gridSize**2);
    this.rebuild();
  }
  get interlude(){return (this.hounds||this.silent)&&!this.countdown}
  get onAir(){return this.encore==='playing'&&!this.interlude}
  get item(){return this.slots[this.slot]}
  get maxHP(){return this.perks.has(3)?150:100}
  get room(){return roomAt(this.player.x,this.player.z)}
  get count(){return this.remaining+this.enemies.length}
  event(type,data={}){if(this.events.length<200)this.events.push({type,...data})}
  say(text){this.event('say',{text})}
  access(g){
    if(g.i>=6&&!this.power)return 'Strom im Kinosaal einschalten';
    if(g.i>=10&&(!this.open.has(g.to)||!this.open.has(g.r)))return 'Rückweg · Beide Räume öffnen';
    return '';
  }
  pass(g){return this.open.has(g.r)&&this.open.has(g.to)&&(!this.access(g))}
  walk(x,z,r=.32,solid=true){
    const n=roomAt(x,z),c=center(n),a=Math.abs(x-c.x),b=Math.abs(z-c.z);
    if(!this.open.has(n))return false;
    if(a>8-r||b>8-r){
      let found=false;
      for(const g of corridors){
        if(g.dx?Math.abs(z-g.z)<=2-r&&Math.abs(x-g.x-g.dx*2)<=2+r+.001:
          Math.abs(x-g.x)<=2-r&&Math.abs(z-g.z-g.dz*2)<=2+r+.001){
          if(this.pass(g)){found=true;break}
        }
      }
      if(!found)return false;
    }
    for(const s of cabinets){
      if(s.r!==n||s.kind==='box'&&s.r!==this.boxRoom)continue;
      const width=s.kind==='upgrade'?1.84:s.kind==='box'?1.33:.84;
      if(Math.abs(x-s.x)<width+r&&Math.abs(z-s.z)<.61+r)return false;
    }
    for(const o of props)if(o.r===n&&(solid||o.h>1.28)&&Math.abs(x-o.x)<o.w/2+r&&Math.abs(z-o.z)<o.d/2+r)return false;
    return true;
  }
  move(p,x,z){
    if(this.walk(p.x+x,p.z))p.x+=x;
    if(this.walk(p.x,p.z+z))p.z+=z;
  }
  clear(a,b,solid=false){
    const steps=Math.ceil(dist(a,b)/.32);
    for(let i=1;i<steps;i++)if(!this.walk(a.x+(b.x-a.x)*i/steps,a.z+(b.z-a.z)*i/steps,solid?.27:.035,solid))return false;
    return true;
  }
  rebuild(){
    this.version++;this.navAt=0;
    for(let i=0;i<this.grid.length;i++){const p=gridPos(i);this.grid[i]=+this.walk(p.x,p.z,.36)}
    this.navigate();
  }
  navigate(){
    const p=this.player,q=[];this.map.fill(-1);
    let start=cell(p.x,p.z);
    if(!this.grid[start]){
      for(const d of [1,-1,61,-61,60,-60,62,-62])if(this.grid[start+d]){start+=d;break}
    }
    this.map[start]=0;q.push(start);
    for(let k=0;k<q.length;k++){
      const i=q[k];
      for(const j of [i+1,i-1,i+61,i-61])if(this.grid[j]&&this.map[j]<0){
        this.map[j]=this.map[i]+1;q.push(j);
      }
    }
  }
  goal(e){
    const p=this.player;
    if(dist(e,p)<7&&this.clear(e,p,true))return p;
    const i=cell(e.x,e.z);let best=1e6,goal=p;
    for(const j of [i,i-1,i+1,i+61,i-61,i-62,i+62,i+60,i-60]){
      if(this.map[j]<0||!this.grid[j])continue;
      const g=gridPos(j),v=this.map[j]+dist(e,g)*.39;
      if(v<best&&this.clear(e,g,true)){best=v;goal=g}
    }
    return goal;
  }
  closest(){
    const p=this.player;let best=3.15,obj=null;
    for(const s of all){
      if(!this.open.has(s.r)||s.kind==='door'&&this.pass(s)||s.kind==='box'&&s.r!==this.boxRoom||
        s.kind==='reel'&&this.reels.has(s.id)||s.kind==='window'&&this.boards[s.id]===3)continue;
      const d=dist(p,s);
      if(d>3.05)continue;
      const dot=((s.x-p.x)*Math.sin(p.yaw)-(s.z-p.z)*Math.cos(p.yaw))/Math.max(.01,d);
      if(dot<.35&&d>1.25)continue;
      const score=d-dot*.85;
      if(score<best){best=score;obj=s}
    }
    return obj;
  }
  describe(s){
    if(!s)return null;
    const {id,kind}=s,have=this.slots.find(g=>g?.id===id);
    let cost=0,title='',locked='',take=null,swap=false;
    const busy=this.pack?.item===this.item;
    switch(kind){
      case 'door':title=rooms[s.to]+' öffnen';cost=costs[s.to];locked=this.access(s);break;
      case 'power':title='Strom einschalten';if(this.power)locked='Strom ist an';break;
      case 'window':title='Bretter anbringen · halten';break;
      case 'perk':title=perks[id][0]+' · '+perks[id][2];cost=perks[id][1];
        if(this.perks.has(id))locked=perks[id][0]+' aktiv';
        else if(id===0&&this.lives>=3)locked='Katzenleben aufgebraucht';
        else if(id&&!this.power)locked='Strom im Kinosaal einschalten';
        else if(this.perks.size===4)locked='Vier Vorteile aktiv';break;
      case 'wall':
        if(have){
          title=gear[id].name+' auffüllen';cost=gear[id].cost/2;
          if(have.reserve>=gear[id].stock&&have.ammo===gear[id].cap)locked='Vorrat voll';
        }else{take=id;title=gear[id].name;cost=gear[id].cost}
        break;
      case 'refill':cost=this.item.id===0?0:450;title='Vorrat · '+gear[this.item.id].name;
        if(this.item.reserve===gear[this.item.id].stock&&this.item.ammo===gear[this.item.id].cap)locked='Vorrat voll';break;
      case 'upgrade':{
        const n=this.item.level;
        title='Pack-a-Punch · '+gear[this.item.id].better+' · '+(stages[n+1]||stages[3]);
        cost=upgradePrices[n]||0;
        if(!this.power)locked='Strom im Kinosaal einschalten';
        else if(this.pack)locked='Pack-a-Punch läuft · '+Math.ceil(this.pack.left)+' s';
        else if(n>=upgradePrices.length)locked='Maximalstufe · '+displayName(this.item);
        break;
      }
      case 'box':
        if(this.offer){
          if(this.offer.wait>0)locked='Die Filmrolle läuft …';
          else{take=this.offer.id;title=gear[take].name+' nehmen · '+Math.ceil(this.offer.ttl)+' s'}
        }else{cost=950;title='Waffenbox öffnen'}break;
      case 'phone':
        title='Hörer abnehmen · Apparat 0'+(id+1);
        if(this.calls.has(id))locked=this.lineBusy>0?'Am Apparat …':'Leitung tot';
        else if(this.lineBusy>0)locked='Leitung besetzt';
        break;
      case 'reel':title='Filmrolle einsammeln';break;
      case 'music':title='Geheimvorstellung starten';
        if(this.song)locked='Vorstellung läuft bereits';
        else if(this.reels.size<3)locked='Filmrollen · '+this.reels.size+' / 3';break;
      case 'trap':{
        const a=this.traps[id],spec=traps[id];
        title=spec.name+' · '+spec.duration+' s';cost=spec.price;
        if(!this.power)locked='Strom im Kinosaal einschalten';
        else if(a.left>0)locked=spec.name+' aktiv · '+Math.ceil(a.left)+' s';
        else if(a.cool>0)locked=spec.name+' lädt · '+Math.ceil(a.cool)+' s';
        break;
      }
      case 'snow':title='Schneemaschine';cost=500;if(this.snowWait>0)locked='Lädt · '+Math.ceil(this.snowWait)+' s';break;
      case 'cable':title='Letzte Gondel rufen';
        if(this.boarding>0)title='Einsteigen und entkommen';
        else if(this.exfil>0)locked='Gondel kommt in '+Math.ceil(this.exfil)+' s';
        else if(!this.canCall())locked='Abfahrt nach Runde '+Math.max(15,(Math.floor(this.round/5)+1)*5);
        break;
    }
    if(take!==null&&!this.slots.some(a=>a?.id===take)&&this.slots.every(Boolean)){
      swap=true;title=(this.confirm?.target===s&&this.confirm.until>this.time?'Bestätigen · ':'Tauschen · ')+gear[this.item.id].name+' → '+gear[take].name;
    }
    if((busy&&(swap||kind==='refill'))||(kind==='wall'&&have&&this.pack?.item===have))locked='Platz im Automaten · bitte warten';
    return {title,cost,locked,take,swap};
  }
  canCall(){return this.round>=15&&this.round%5===0&&this.countdown>0&&this.lastCall!==this.round}
  give(id){
    const free=this.slots.indexOf(null);
    if(free>=0)this.slot=free;
    this.slots[this.slot]=inventory(id);this.reload=0;this.cool=.18;
  }
  restock(g){g.ammo=gear[g.id].cap;g.reserve=gear[g.id].stock;this.reload=0}
  draw(){
    const pool=gear.slice(1).filter(w=>!this.slots.some(a=>a?.id===w.id));
    const rare=pool.filter(w=>w.wonder);
    const roll=this.random();
    const options=roll<.16||this.pity>=5?rare:pool.filter(w=>!w.wonder);
    const chosen=options[Math.floor(this.random()*options.length)],id=chosen.id;
    this.pity=chosen.wonder?0:this.pity+1;this.drawsLeft--;
    this.offer={id,wait:3,ttl:10};
  }
  closeBox(){
    this.offer=null;this.confirm=null;
    if(this.drawsLeft>0)return;
    const choices=[0,3,5].filter(n=>this.open.has(n)&&n!==this.boxRoom);
    if(choices.length){
      this.departure={room:this.boxRoom,start:this.time};
      this.event('tedBox',{room:this.boxRoom});
      this.boxRoom=choices[Math.floor(this.random()*choices.length)];
      this.version++;
    }
    this.drawsLeft=5+Math.floor(this.random()*4);
  }
  use(){
    if(this.recovery||this.status!=='play')return;
    const s=this.closest();if(!s){this.say('Näher herangehen und ansehen');return}
    const d=this.describe(s);
    if(d.locked){this.say(d.locked);return}
    if(this.points<d.cost){this.say('Es fehlen '+(d.cost-this.points)+' Punkte');return}
    if(s.kind==='window')return;
    if(d.swap&&(this.confirm?.target!==s||this.confirm.until<this.time)){
      this.confirm={target:s,until:this.time+3};this.say('Noch einmal drücken zum Tauschen');return;
    }
    this.confirm=null;this.points-=d.cost;this.spent+=d.cost;
    if(d.cost)this.event('score',{value:-d.cost,label:''});
    if(d.take!==null){
      const owned=this.slots.find(a=>a?.id===d.take);
      if(owned)this.restock(owned);else this.give(d.take);
    }
    const {id,kind}=s;
    switch(kind){
      case 'door':this.open.add(s.to);this.rebuild();this.say(rooms[s.to]+' geöffnet');break;
      case 'power':this.power=true;this.rebuild();this.say('Strom an · Mittelportal geöffnet');break;
      case 'wall':this.restock(this.slots.find(w=>w?.id===id));break;
      case 'refill':this.restock(this.item);break;
      case 'box':if(this.offer)this.closeBox();else this.draw();break;
      case 'perk':this.lastDrink={at:this.time,id};this.perks.add(id);if(id===3)this.player.hp=this.maxHP;this.say(perks[id][0]+' aktiv');break;
      case 'upgrade':
        this.reload=0;this.inspection=null;
        this.pack={item:this.item,left:cycleTime,slot:this.slot,next:this.item.level+1};
        break;
      case 'phone':
        this.calls.add(id);this.lineBusy=7;
        this.say('Nebenstelle 0'+(id+1)+' · Verbunden');
        if(this.calls.size===3)this.encore='pending';
        break;
      case 'reel':this.reels.add(id);this.version++;this.say(this.reels.size===3?'Alle Rollen · Zur Vorführung!':'Filmrolle gefunden · '+this.reels.size+' / 3');break;
      case 'music':this.song=true;this.say('Die geheime Vorstellung beginnt');break;
      case 'trap':{
        const {duration,delay}=traps[id];
        this.traps[id]={left:duration,cool:duration+delay,pulse:0};
        break;
      }
      case 'snow':this.effects.snow=8;this.snowWait=45;break;
      case 'cable':
        if(this.boarding>0){this.finish('escaped');return}
        this.lastCall=this.round;this.exfil=45;this.countdown=0;this.nextSpawn=.5;this.say('Durchhalten! Noch 45 Sekunden');break;
    }
    this.event('buy',{kind,id,source:s,received:d.take!==null});
  }
  pointsFor(n,label=''){
    const score=n*(this.effects.double>0?2:1);
    this.points+=score;this.earned+=score;
    this.event('score',{value:score,label});return score;
  }
  change(i=1-this.slot){
    if(this.recovery||!this.slots[i]||i===this.slot)return;
    this.slot=i;this.reload=0;this.cool=this.perks.has(4)?.1:.24;this.confirm=null;this.event('switch');
  }
  fill(){
    const a=this.item;
    if(this.recovery||this.pack?.item===a||this.reload||!a.reserve||a.ammo===gear[a.id].cap)return;
    this.reload=this.reloadDuration=this.perks.has(4)?.65:1.15;this.event('reload',{duration:this.reload,id:a.id});
  }
  startRound(){
    this.roundAt=this.time;this.round++;this.repairs=0;this.countdown=0;this.remaining=Math.min(72,3*this.round+3);
    this.nextSpawn=.2;this.premiere=this.round%10===0;this.hounds=!this.premiere&&this.round%5===0;
    this.silent=!this.premiere&&!this.hounds&&this.round%6===0;
    if(this.hounds){
      this.remaining=Math.min(28,5+this.round);
      this.weather={start:this.time,storm:true};this.weatherAt=this.time+5;
      this.event('storm');
    }
    this.event('round',{n:this.round});
  }
  spawn(){
    const p=this.player;
    let choices=windows.filter(s=>this.open.has(s.r)&&dist(s,p)>5&&!this.enemies.some(e=>e.entry===s&&e.inside===false));
    if(!choices.length)return false;
    choices.sort((a,b)=>dist(p,a)-dist(p,b));
    const gate=choices[Math.floor(this.random()*Math.min(choices.length,5))];
    const boss=this.premiere&&this.remaining===Math.min(72,3*this.round+3)&&!this.exfil&&!this.boarding;
    const v=this.random(),type=this.hounds?3:boss?(this.round/10-1)%3:this.round>=5&&v<.2?2:this.round>=3&&v<.53?1:0;
    const hp=(45+this.round*7+Math.min(15,this.round)*2)*(boss?4:1)*(type===2?.83:1);
    const e={id:++this.id,type,boss,hp,max:hp,x:gate.x-gate.dx*.54,z:gate.z-gate.dz*.54,entry:gate,
      angle:gate.face,inside:false,stage:'entry',timer:1.05,hit:0,slow:0,charge:0,rest:2+this.random()*2,
      speed:([1.03,1.42,1.62,2.45][type]+Math.min(1.33,this.round*.066))*(boss?.88:1),walk:0,stuck:0};
    // Use the existing spawn sequence so the variant never changes draw odds.
    e.crawl=!boss&&type<2&&this.round>=3&&e.id%7===0;
    e.gait=e.id%3;e.entryStyle=(gate.id+e.id)%3;
    e.speed*=.93+((e.id*37)%15)*.01;
    if(e.crawl)e.speed*=.72;
    this.enemies.push(e);
    if(this.remaining>0)this.remaining--;
    this.event('arrive',{typeId:type,boss,source:e});
    return true;
  }
  hurt(){
    if(this.recovery||this.safe>0||this.status!=='play')return;
    this.lastHurt=this.time;this.safe=.8;this.player.hp=Math.max(0,this.player.hp-25);this.event('hurt');
    if(!this.player.hp){
      if(this.perks.delete(0)){
        this.lives++;this.recovery=revivalTime;this.reload=this.repair=0;
        this.confirm=this.inspection=null;this.running=this.focus=false;
        this.event('fallen');
      }else this.finish('lost');
    }
  }
  finish(status){if(this.status==='play'){this.status=status;this.event('end',{status})}}
  stepEnemy(e,dt){
    const p=this.player,d=dist(p,e);
    e.hit=Math.max(0,e.hit-dt);e.slow=Math.max(0,e.slow-dt);
    if(this.effects.freeze>0||this.projected(e))return;
    e.timer-=dt;e.rest-=dt;
    if(!e.inside){
      if(e.timer<=0){
        if(this.boards[e.entry.id]){
          this.boards[e.entry.id]--;if(!this.boards[e.entry.id])this.event('breach',{source:e});this.event('knock',{source:e});e.timer=.86;
        }else{e.inside=true;e.stage='walk';e.timer=0;e.crossedAt=this.time}
      }
      return;
    }
    if(e.cat>0){
      e.cat=Math.max(0,e.cat-dt);e.timer=0;e.rest=1;
      const a=this.time*1.6+e.id*3.2;
      this.move(e,Math.sin(a)*dt*.82,Math.cos(a)*dt*.82);e.angle=a;e.walk+=dt*4;return;
    }
    if(e.push){
      const q=e.push,delta=Math.min(dt,q.ttl);q.ttl-=delta;
      const speed=(e.boss?4:15)*q.ttl/.32;
      this.move(e,q.dx*speed*delta,q.dz*speed*delta);
      if(q.ttl<=0)e.push=null;
      return;
    }
    const snack=this.burgers.find(b=>b.age>.32&&dist(b,e)<8&&this.clear(e,b,true));
    const visible=!snack&&d<7&&this.clear(e,p,true);
    if(e.stage==='wind'){
      if(e.timer>0)return;
      if(e.type>=2){e.stage='dash';e.timer=.56}
      else{if(d<2&&visible)this.hurt();e.stage='rest';e.timer=.72}
      return;
    }
    if(e.stage==='rest'){if(e.timer>0)return;e.stage='walk'}
    if(e.stage==='dash'){
      this.move(e,Math.sin(e.angle)*dt*7,Math.cos(e.angle)*dt*7);
      if(d<1.35&&visible){this.hurt();e.timer=0}
      if(e.timer<=0){e.stage='rest';e.timer=1.25;e.rest=4}
      return;
    }
    if(visible&&(d<1.38||e.type>=2&&e.rest<0&&this.enemies.filter(x=>x.type>=2&&['dash','wind'].includes(x.stage)).length<2)){
      e.angle=Math.atan2(p.x-e.x,p.z-e.z);e.stage='wind';e.timer=(e.type>=2?.85:.45)+(e.boss?.27:0);
      if(e.type>=2)this.event('sprint',{source:e});return;
    }
    let target=this.goal(e);
    if(this.lure&&dist(this.lure,e)<6&&this.clear(e,this.lure,true))target=this.lure;
    if(snack){
      target=snack;
      if(dist(e,snack)<.7){e.angle=Math.atan2(snack.x-e.x,snack.z-e.z);return}
    }
    if(e.type===1&&visible&&d>2.6){
      const a=Math.atan2(p.z-e.z,p.x-e.x),sign=e.id%2?1:-1;
      const side={x:p.x+Math.sin(a)*sign*1.5,z:p.z-Math.cos(a)*sign*1.5};
      if(this.walk(side.x,side.z)&&this.clear(e,side,true))target=side;
    }
    const a=Math.atan2(target.x-e.x,target.z-e.z);
    let vx=Math.sin(a),vz=Math.cos(a);
    // Blend headings a little in open space. Use the navigation field at
    // doorways so a neighbour behind a wall never pulls a guest sideways.
    const flock=visible&&d>2.3&&!snack;
    let nx=0,nz=0,peers=0;
    for(const other of this.enemies){
      if(e===other)continue;
      const gap=dist(other,e);
      if(gap>.01&&gap<.93){
        const push=(.93-gap)*1.53/gap;vx+=(e.x-other.x)*push;vz+=(e.z-other.z)*push;
      }else if(flock&&gap<2.1&&other.inside&&other.stage==='walk'&&this.clear(e,other,true)){
        nx+=Math.sin(other.angle);nz+=Math.cos(other.angle);peers++;
      }
    }
    if(peers){vx+=nx*.12/peers;vz+=nz*.12/peers}
    const heading=Math.atan2(vx,vz)-e.angle;
    e.angle+=Math.atan2(Math.sin(heading),Math.cos(heading))*(1-Math.exp(-dt*10));
    const stride=e.crawl?1+.33*Math.sin(e.walk*1.7):e.type===3?1:1+[.045,.18,.105][e.gait]*Math.sin(e.walk+e.id);
    const step=dt*e.speed*stride*(e.slow>0||this.effects.snow>0?.32:1);
    const x=e.x,z=e.z;this.move(e,vx*step,vz*step);e.walk+=Math.hypot(e.x-x,e.z-z)*3.8;
    e.stuck=Math.hypot(e.x-x,e.z-z)<step*.12?e.stuck+dt:0;
    if(e.stuck>1){this.move(e,(target.x-e.x)*.25,(target.z-e.z)*.25);e.stuck=0}
  }
  magicPoint(target,range){
    const p=this.player;
    if(target)return {x:target.x,z:target.z};
    const point={x:p.x,z:p.z};
    for(let i=1;i<=range*4;i++){
      const x=p.x+Math.sin(p.yaw)*i/4,z=p.z-Math.cos(p.yaw)*i/4;
      if(!this.walk(x,z))break;
      point.x=x;point.z=z;
    }
    return point;
  }
  nearby(origin,radius){
    return this.enemies.filter(e=>e.inside&&dist(e,origin)<radius&&this.clear(origin,e))
      .sort((a,b)=>dist(a,origin)-dist(b,origin));
  }
  // Wonder effects live in the simulation. Pausing also stops their timers.
  cast(id,level,first,damage){
    const origin=this.magicPoint(first,7),p=this.player;
    let affected=false;
    if(id===14){
      for(const e of this.nearby(origin,2.9+level*.56).slice(0,4+level)){
        e.cat=e.boss?1.2:3.5+level*.85;e.stage='walk';e.rest=2;e.timer=0;
        this.damage(e,damage*.45);affected=true;
      }
    }else if(id===15||id===13){
      const at=id===15?p:origin,radius=(id===15?6.7:3.8)+level*.55;
      this.event('pulse',{x:at.x,z:at.z,id,radius});
      for(const e of this.nearby(at,radius)){
        e.stage='rest';e.timer=e.boss?.34:.94+level*.17;
        if(id===15){
          const d=Math.max(.01,dist(e,p));
          e.push={dx:(e.x-p.x)/d,dz:(e.z-p.z)/d,ttl:.32};
        }
        this.damage(e,damage*(id===15?1:.54));affected=true;
      }
    }else if(id===16){
      const b={...origin,fromX:p.x,fromZ:p.z,age:0,ttl:3.35+level*.24,damage,level};
      this.burgers.push(b);this.event('snack',{burger:b});affected=!!first;
    }else if(id===17){
      const d=Math.sin(p.yaw),c=Math.cos(p.yaw);
      const x=p.x+c*1.25+d*1.5,z=p.z+d*1.25-c*1.5;
      const pos=this.walk(x,z)&&this.clear(p,{x,z},true)?{x,z}:this.magicPoint(null,1);
      if(this.ghosts.length>=(level>=2?2:1))this.ghosts.shift();
      this.ghosts.push({...pos,ttl:5+level,age:0,next:.18,angle:Math.PI-p.yaw,level,damage});
      affected=!!first;
    }
    return affected;
  }
  tickMagic(dt){
    for(const b of this.burgers){
      b.age+=dt;
      if(b.age<b.ttl)continue;
      this.event('pulse',{id:16,x:b.x,z:b.z,radius:4.4});
      for(const e of this.nearby(b,4.4))this.damage(e,b.damage*1.92);
    }
    this.burgers=this.burgers.filter(b=>b.age<b.ttl);
    for(const g of this.ghosts){
      g.age+=dt;
      if(g.age>=g.ttl||g.age<g.next)continue;
      const enemy=this.nearby(g,10+g.level)[0];g.next=g.age+(enemy?.71:.16);
      if(!enemy)continue;
      g.angle=Math.atan2(enemy.x-g.x,enemy.z-g.z);
      this.event('arc',{id:17,source:g,target:enemy});
      this.damage(enemy,g.damage*.63);
    }
    this.ghosts=this.ghosts.filter(g=>g.age<g.ttl);
    for(const mark of this.echoes){
      if((mark.wait-=dt)<=0&&mark.enemy.hp>0&&this.enemies.includes(mark.enemy)){
        this.event('arc',{id:9,source:mark.origin,target:mark.enemy});
        this.damage(mark.enemy,mark.amount);
      }
    }
    this.echoes=this.echoes.filter(mark=>mark.wait>0);
  }
  fire(assist=false){
    if(this.recovery||this.pack?.item===this.item||this.cool>0||this.reload||this.status!=='play')return;
    const a=this.item,g=gear[a.id],p=this.player;
    if(!a.ammo){
      if(a.reserve)this.fill();
      else if(this.hintWait<=0){this.hintWait=2;this.say('Leer · Wechseln oder an der Kasse auffüllen')}
      return;
    }
    this.cool=g.interval*(a.level>=2?.85:1)*(a.id===0&&a.plus?.75:1);a.ammo--;this.shots++;
    a.turn=(a.turn||0)+1;
    const targets=[];
    for(const e of this.enemies){
      if(!e.inside&&this.boards[e.entry.id])continue;
      const x=e.x-p.x,z=e.z-p.z,dx=Math.sin(p.yaw),dz=-Math.cos(p.yaw),range=x*dx+z*dz;
      if(range<.04||range>34)continue;
      const spread=[1,5].includes(a.id)?.24:(assist?.09:.032);
      const off=Math.abs(x*dz-z*dx);
      if(off>.48+range*spread||!this.clear(p,e))continue;
      const y=height(p.z,p.x)+1.56+Math.tan(p.pitch)*range-height(e.z,e.x);
      const high=(e.crawl?.94:e.type===3?1.2:2.07)*(e.boss?1.29:1);
      const slack=assist?.65:.22;
      if(y<-.12-slack||y>high+slack+(e.crawl&&range<2.45?.5:e.type===3?.38:0))continue;
      targets.push({e,range,crit:y>high*.72&&y<=high+.13});
    }
    targets.sort((u,v)=>u.range-v.range);
    const n=a.level,id=a.id,first=targets[0]?.e;
    const damage=g.damage*[1,1.85,2.54,3.45][n]*(this.effects.gold>0?8:1)*
      (id===2&&a.plus&&a.turn%5===0?2:1)*(id===5&&a.plus?1.25:1);
    const count=g.family===3?5:id===3?2:id===12?4:1;
    const special=g.wonder||id===13?this.cast(id,n,first,damage):false;
    if(id<14||id===17||id===16)for(const {e,crit} of targets.slice(0,count)){
      if(id===4||id===1&&a.plus||id===7||id===6)e.slow=2+n;
      this.damage(e,damage*(crit?1.6:1)*(id===16?.34:1),crit?'critical':'direct');
      if(id===9&&e.hp>0)this.echoes.push({enemy:e,origin:{x:p.x,z:p.z},amount:damage*.82,wait:.29});
    }
    const links=id===11?3+n:id===8?1+n:id===10&&a.turn%6===0?4:
      [6,7].includes(id)||a.plus&&[0,3,4,5].includes(id)||n===3? (id===0?1+n:4):0;
    if(first&&links&&!g.wonder){
      const others=this.nearby(first,id===6&&a.plus?6:3.8).filter(e=>e!==first);
      for(const e of others.slice(0,links)){
        if([4,6,7].includes(id))e.slow=2+n;
        this.event('arc',{id,source:first,target:e});
        this.damage(e,damage*.65);
      }
      if(id===6)this.lure={x:first.x,z:first.z,ttl:a.plus?4:2.5};
    }
    if(first||special)this.hits++;
    this.event('shot',{color:g.color,id,plus:a.plus,level:n,turn:a.turn,target:first,crit:targets[0]?.crit});
    if(!a.ammo&&a.reserve)this.fill();
  }
  projected(e){
    return this.traps[1].left>0&&e.inside&&roomAt(e.x,e.z)===traps[1].room;
  }
  runTraps(dt){
    for(const [id,a] of this.traps.entries()){
      if(a.cool<=0)continue;
      a.cool=Math.max(0,a.cool-dt);
      if(a.left<=0)continue;
      a.left=Math.max(0,a.left-dt);
      if(id===0&&(a.pulse-=dt)<=0){
        a.pulse+=.8;
        for(const e of [...this.enemies]){
          if(!e.inside||roomAt(e.x,e.z)!==traps[0].room)continue;
          e.slow=1;this.damage(e,32+this.round*2,'trap');
        }
        this.event('popcorn');
      }
    }
  }
  damage(e,n,cause='effect'){
    if(e.hp<=0)return;
    e.hit=.19;e.flinch=((e.flinch??e.id)+1)%3;e.hp-=n;
    if(e.hp>0){
      if((cause==='critical'||cause==='direct')&&(e.paidHits||0)<3){
        e.paidHits=(e.paidHits||0)+1;this.pointsFor(10,'Treffer');
      }
      return;
    }
    this.enemies.splice(this.enemies.indexOf(e),1);
    this.kills++;
    const trap=cause==='trap',crit=cause==='critical';
    if(crit)this.criticals++;
    if(trap)this.trapKills++;
    else{
      this.chain=this.time-this.lastKill<=2.25?this.chain+1:1;this.lastKill=this.time;
      this.bestChain=Math.max(this.bestChain,this.chain);
    }
    const bonus=Math.min(3,Math.max(0,this.chain-1))*10;
    const value=trap?50:(e.boss?450:e.type===3?100:85)+(crit?25:0)+bonus;
    const score=this.pointsFor(value,trap?'Popcorn':this.chain>1?this.chain+'er-Serie':crit?'Volltreffer':'');
    this.event('down',{enemy:e,score});
    const supply=(this.silent||this.hounds)&&this.count===0;
    if(supply||e.boss||this.kills%7===4){
      const kind=supply?1:Math.floor(this.random()*drops.length);
      this.pickups.push({id:++this.id,x:e.x,z:e.z,ttl:22,kind});
    }
  }
  collect(i){
    const {kind}=this.pickups.splice(i,1)[0];
    if(kind===0)this.effects.double=20;
    if(kind===1)for(const w of this.slots)if(w)this.restock(w);
    if(kind===2)this.boards.fill(3);
    if(kind===3)this.effects.freeze=10;
    if(kind===4)this.effects.gold=15;
    if(kind===5){this.player.hp=this.maxHP;this.safe=5}
    this.event('drop',{kind});this.say(drops[kind]);
  }
  skip(){
    if(!this.recovery&&this.countdown>0&&this.status==='play')this.startRound();
  }
  scenery(dt){
    if(this.departure&&this.time-this.departure.start>=2.5){
      this.departure=null;this.say('Ted hat die Box versteckt · '+rooms[this.boxRoom]);
    }
    this.lineBusy=Math.max(0,this.lineBusy-dt);
    if(this.lineBusy===0&&this.encore==='pending'&&!this.interlude){
      this.encore='playing';this.encoreLeft=19.2;
      this.say('Radio Rex · Walzer um Mitternacht');this.event('encore');
    }else if(this.encore==='playing'){
      if(this.onAir&&(this.encoreLeft-=dt)<=0){this.encore='done';this.encoreLeft=0}
    }else if(!this.lineBusy&&this.calls.size<3&&this.time>=this.ringAt){
      const phone=phones.find(s=>s.r===this.room&&!this.calls.has(s.id));
      this.ringAt=this.time+(phone?19:2);
      if(phone)this.event('ring',{source:phone});
    }
    if(this.time>=this.weatherAt){
      const storm=this.hounds&&!this.countdown;
      this.weatherAt=this.time+(storm?5.8:17)+Math.abs(Math.sin(this.id+this.time))*6;
      if(!this.countdown&&!this.silent){
        this.weather={start:this.time,storm};
        this.event(storm?'storm':'outage');
      }
    }
  }
  tick(dt,input={}){
    if(this.status!=='play')return;
    // Keep the whole simulation clock still during the solo rescue, including
    // the cable car, pending offers and timed effects.
    if(this.recovery>0){
      this.recovery=Math.max(0,this.recovery-dt);
      if(!this.recovery){
        this.player.hp=this.maxHP;this.safe=2.65;this.lastHurt=-10;
        this.event('revive');this.say('Katzenleben · Wieder auf den Beinen');
      }
      return;
    }
    this.time+=dt;this.scenery(dt);this.runTraps(dt);
    if(this.pack&&(this.pack.left-=dt)<=0){
      const {item,next,slot}=this.pack;this.pack=null;
      item.level=next;item.ammo=gear[item.id].cap;item.reserve=gear[item.id].stock;
      this.say(displayName(item)+' · '+stages[next]);
      this.event('packReady',{id:item.id,level:next,slot});
    }
    if(this.burgers.length||this.ghosts.length||this.echoes.length)this.tickMagic(dt);
    for(const k of ['safe','cool','hintWait','snowWait'])this[k]=Math.max(0,this[k]-dt);
    for(const k in this.effects)this.effects[k]=Math.max(0,this.effects[k]-dt);
    if(this.lure&&(this.lure.ttl-=dt)<=0)this.lure=null;
    if(this.offer){
      if(this.offer.wait>0){
        this.offer.wait-=dt;
        if(this.offer.wait<=0){this.say('Box · '+gear[this.offer.id].name);this.event('ding')}
      }else if((this.offer.ttl-=dt)<=0)this.closeBox();
    }
    if(this.reload>0&&(this.reload=Math.max(0,this.reload-dt))===0){
      const a=this.item,n=Math.min(a.reserve,gear[a.id].cap-a.ammo);a.ammo+=n;a.reserve-=n;
    }
    this.regen-=dt;
    if(this.regen<=0){
      const w=this.slots.find(g=>g?.id===0);
      if(w&&w.reserve<gear[0].stock)w.reserve++;
      this.regen=.6;
    }
    const p=this.player;
    if(this.time-this.lastHurt>(this.perks.has(1)?1.8:4))p.hp=Math.min(this.maxHP,p.hp+dt*22);
    const f=input.forward||0,s=input.side||0,len=Math.hypot(f,s),run=this.running=input.run&&!this.focus&&p.stamina>.02&&len>.1;
    p.stamina=clamp(p.stamina+dt*(run?(this.perks.has(2)?-.1:-.21):.19),0,1);
    const v=(run?6.55:this.focus?2.95:4.15)*dt/Math.max(1,len),sn=Math.sin(p.yaw),cs=Math.cos(p.yaw);
    const previousX=p.x,previousZ=p.z;
    this.move(p,(sn*f+cs*s)*v,(-cs*f+sn*s)*v);
    this.stride=(this.stride||0)+Math.hypot(p.x-previousX,p.z-previousZ)*2.25;
    if(input.fire)this.fire(input.touch);
    const obj=input.use&&this.closest();
    if(obj&&obj.kind==='window'){
      if(this.repairId!==obj.id){this.repair=0;this.repairId=obj.id}
      this.repair+=dt;
      if(this.repair>=1){
        this.boards[obj.id]++;this.repair=0;this.event('knock');
        this.repairsTotal++;if(++this.repairs<=6)this.pointsFor(10,'Reparatur')
      }
    }else this.repair=0;
    if(this.time>=this.navAt){this.navigate();this.navAt=this.time+.24}
    for(const e of this.enemies){
      this.stepEnemy(e,dt);
      if(this.recovery||this.status!=='play')return;
    }
    for(let i=this.pickups.length-1;i>=0;i--){
      const d=this.pickups[i];if(dist(p,d)<1.55)this.collect(i);
      else if((d.ttl-=dt)<=0)this.pickups.splice(i,1);
    }
    if(this.exfil>0){
      if((this.exfil-=dt)<=0){this.exfil=0;this.boarding=15;this.event('boarding');this.say('Die Gondel ist da · Jetzt einsteigen!');this.event('ding')}
    }else if(this.boarding>0){
      if((this.boarding-=dt)<=0){this.boarding=0;this.enemies.length=0;this.event('missed');this.say('Abfahrt verpasst · Nächste Chance in fünf Runden');this.startRound()}
      return;
    }
    if(this.countdown>0){
      if((this.countdown-=dt)<=0)this.startRound();
      return;
    }
    const limit=this.round<2?4:this.round<3?6:this.round<5?8:this.round<7?10:this.round<10?12:this.round<21?14:16;
    if((this.remaining>0||this.exfil>0)&&this.enemies.length<limit&&(this.nextSpawn-=dt)<=0){
      this.spawn();this.nextSpawn=Math.max(.6,1.55-this.round*.072);
    }
    if(!this.count&&!this.exfil&&!this.boarding){
      this.pointsFor(100+Math.min(200,(this.round-1)*10),'Rundenbonus');this.countdown=this.round>=15&&this.round%5===0?40:12;
      this.event('clear');this.say(this.canCall()?'Bergstation · Ruf die Gondel oder spiel weiter':'Runde geschafft');
    }
  }
}
// Scores belong to this browser only. Keep the earliest run on exact ties.
function rankRuns(list,run){
  const rows=(Array.isArray(list)?list:[]).filter(r=>r&&[r.round,r.earned,r.kills,r.hero,r.date].every(Number.isSafeInteger)&&
    r.hero>=0&&r.hero<3&&r.round>=0&&r.date>0&&r.date<8640000000000000);
  if(run)rows.push(run);
  return rows.sort((a,b)=>b.round-a.round||b.earned-a.earned||b.kills-a.kills||a.date-b.date).slice(0,10);
}
root.Rex={Match,revivalTime,traps,rankRuns,families,stages,upgradePrices,tierColors,cycleTime,displayName,rooms,costs,edges,gear,names,drops,perks,props,sites,windows,gates,sides,center,height,dist,clamp,roomAt,cell,tau};
})(typeof window==='undefined'?module.exports:window);
