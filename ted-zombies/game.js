/* Rex am Grat · Shared geometry and simulation. All distances are game metres. */
(function (root) {
'use strict';
const rooms=['Dachkino','Vorführung','Bergstation','Werkstatt','Kinosaal','Maschinenraum','Buffet','Kasse','Perron','Innenhof','Saal II','Toiletten','Personal'];
const costs=[1000,1250,1000,1000,0,1000,750,0,750,0,0,0,0];
const floor=typeof window==='undefined'?require('./grundriss.js').RexFloor:root.RexFloor;
const {edges,center,height,roomAt,sites,windows,props,gates,dist,clamp,cell,gridPos,stride,layerSize,altitude}=floor;
const names=['Martin','Lara','Diana','Ted'];
const families=['Pistolen','Maschinenpistolen','Sturmgewehre','Schrotflinten','LMGs','Wunderwaffen','Superwaffen'];
const stages=['Serie','Goldkopie','Polarlicht','Premiere'];
const upgradePrices=[4000,7500,12000],cycleTime=2.65;
const tierColors=['#cbdce2','#ffd578','#73f7ee','#ef89ff'];
const boxModels=[
  ['REX 1917',0,16,80,.23,39,'Martin & Ted','#efce91',0,'Jeder zweite Treffer schickt einen Funken zum nächsten Gast.'],
  ['Popcorn-Popper',0,9,72,1.10,180,'Karamellsturm','#ffbd4e',3,'Langsame Maiskugel. Platzt beim ersten Kontakt in einer Popcornwolke.'],
  ['Ticketknipser',450,32,192,.103,26,'Goldabo','#fa7663',1,'Jedes fünfte Ticket verursacht 50 % mehr Schaden.'],
  ['Filmspuler',1100,46,230,.093,38,'Rückspule','#d89cff',2,'Filmstreifen treffen zwei Gäste hintereinander.'],
  ['Frostlicht',1100,22,154,.17,68,'Gletscherstern','#8ddfff',2,'Bremst die Untoten mit eisigem Licht.'],
  ['Bassbox',1500,10,90,.48,140,'Echo','#ff9b42',3,'Ein tiefer Akkord erfasst mehrere Gäste gleichzeitig.'],
  ['Minzmond',0,12,72,.38,126,'Doppelmond','#74ffb8',2,'Ein duftender Mond lockt die Untoten an.'],
  ['Projektor 13',0,10,70,.55,215,'Director’s Cut','#f1d8ff',4,'Blendet eine Gruppe in Zeitlupe aus.'],
  ['Pfotenblitz',650,18,108,.19,43,'Sternenblitz','#9defff',0,'Ein Funke springt zum nächsten Gast.'],
  ['Schattenkuss',900,8,64,.41,112,'Mitternacht','#f999cb',0,'Ein Schatten wiederholt jeden Treffer kurz darauf.'],
  ['Neonfalter',0,38,228,.08,24,'Lichtermeer','#99f42d',1,'Laser-MP · Jeder sechste Impuls weckt einen Lichtschwarm.'],
  ['Blitzbillett',1450,24,168,.126,37,'Freifahrt','#ffb641',1,'Blitze springen zwischen dicht stehenden Gästen.'],
  ['Nordstern',1800,14,112,.32,108,'Sternbild','#769dff',2,'Ein Stern durchquert bis zu vier Gäste in einer Reihe.'],
  ['Donnerglocke',2200,7,56,.66,201,'Mitternachtschor','#fa954b',4,'Ein Glockenschlag betäubt die erste Reihe.'],
  ['Teds Katzenstrahl',0,10,60,.53,85,'Neun Leben','#7affd6',5,'Verwandelt die Untoten kurz in harmlose Katzen.',{rare:true}],
  ['Dianas Mittelfinger',0,8,48,.69,167,'Freie Fahrt','#f7609a',5,'Stösst nahe Gegner mit einer kreisförmigen Druckwelle zurück.',{rare:true}],
  ['Martins Burgerkanone',0,9,54,.72,92,'Doppelburger','#ffc652',5,'Fliegende Burger locken die Horde an und platzen dann.',{rare:true}],
  ['Laras Geisterprojektor',0,6,36,.85,116,'Doppelbelichtung','#b58aff',5,'Ruft ein kämpfendes Geisterbild herbei.',{rare:true}],
];
const wallModels=[
  ['Colt',0,16,80,.23,39,'Silberstreif','#ead7ac',0,'Letzter Schuss im Magazin ×3. Die Gratispistole regeneriert Reserve.',{starter:true}],
  ['Kurzlauf',450,6,48,.55,127,'Abendrot','#e7ac79',3,'Stoppt Gäste aus der Nähe. Bis 12 m, mit breitem Fächer.'],
  ['Loge',650,10,80,.36,76,'Empore','#efe1cb',0,'Ein Schuss pro Tastendruck. Ab Polarlicht automatisch.'],
  ['Express',450,32,192,.091,24,'Nachtzug','#b1d3d4',1,'Wird mit jedem Schuss in der Serie schneller.'],
  ['Transit',900,30,180,.097,35,'Durchfahrt','#9bc5ba',1,'Zwei Treffer einer Folge zünden einen Lichtbogen.'],
  ['Werk 1',1100,30,210,.123,49,'Meisterstück','#e5c390',2,'Bis zu drei Treffer in Folge verengen das Kreuz. Ein Fehlschuss beendet die Serie.'],
  ['Sprint',1250,24,192,.065,29,'Hundertstel','#e1ae8a',1,'Beim Feuern bewegst du dich 12 % schneller.'],
  ['Takt 3',1100,33,198,.084,51,'Dreiklang','#8fc3ca',2,'Dreierfolge. Jeder dritte Treffer löst einen Druckimpuls aus.'],
  ['Guss',1450,70,280,.147,59,'Eisenwerk','#a9bba3',4,'Glüht bei Dauerfeuer. Volle Glut bringt 15 % mehr Schaden.'],
  ['Parkett',1500,8,64,.25,159,'Orchester','#dcc498',3,'Der zweite Fächer schiebt nahe Gäste zurück. Bis 17 m.'],
  ['Fokus',1800,24,168,.185,88,'Nahaufnahme','#b8cfda',2,'Kopftreffer geben einen Schuss ins Magazin zurück.'],
  ['Gipfel',2200,96,384,.115,56,'Viertausender','#dca583',4,'Jeder Abschuss zieht bis zu drei Schüsse aus der Reserve ins Magazin.']
];
// The hand pose and the five reload cues use the same non-linear clock.
const reloadPhase=[
  .91,1.03,.78,1.21,1.08,.91,1.18,1.28,.76,1.14,.88,1.07,1.25,1.26,1.12,.91,1.31,1.08,
  .91,1.16,.95,.76,.89,1.12,.89,1.06,1.27,1.31,1.05,1.19
];
const gear=[...boxModels.map(row=>({source:'box',row})),...wallModels.map((row,wallIndex)=>({source:'wall',row,wallIndex}))].map(({row,source,wallIndex},id)=>{
  const [name,cost,cap,stock,interval,damage,better,color,family,description,{starter=false,rare=false}={}]=row;
  const wall=source==='wall',wonder=family===5;
  const [base,move,bump,max,recover,focus,range=34,near=34,pellets=1,load=1.15,burst=0]=[
    [.014,.032,.021,.108,.17,.51],[.018,.04,.033,.13,.32,.55],[.029,.04,.013,.115,.16,.58],
    [.016,.032,.012,.083,.14,.46],[.009,.033,.015,.07,.22,.45],[.15,.052,.05,.25,.29,.8,16],
    [.022,.03,.018,.09,.2,.56],[.025,.042,.025,.14,.22,.61],[.013,.04,.02,.09,.21,.52],
    [.01,.028,.024,.1,.24,.43],[.008,.024,.006,.06,.12,.42],[.017,.038,.013,.1,.18,.47],
    [.004,.02,.02,.055,.26,.34],[.029,.046,.05,.132,.37,.7],[.021,.032,.034,.12,.27,.64],
    [0,0,0,0,.1,1],[.024,.044,.03,.127,.33,.56],[0,0,0,0,.1,1],
    [.011,.035,.019,.105,.17,.45],[.165,.063,.078,.29,.36,.77,12,4,12,1.58],
    [.009,.04,.036,.125,.24,.44,34,34,1,1.29],[.03,.05,.016,.15,.15,.53,29,29,1,1.34],
    [.021,.042,.018,.118,.18,.5,31,31,1,1.42,2],[.012,.038,.012,.096,.14,.42,34,34,1,1.52],
    [.033,.044,.013,.16,.15,.59,26,26,1,1.21],[.014,.033,.01,.09,.16,.46,34,34,1,1.63,3],
    [.023,.059,.014,.137,.24,.57,34,34,1,2.18],[.105,.051,.067,.217,.33,.72,17,6,14,1.86,2],
    [.005,.029,.014,.07,.145,.32,34,34,1,1.56],[.019,.061,.017,.143,.27,.55,34,34,1,2.46]
  ][id];
  return {name,cost:wall?cost:0,cap,stock,interval,damage,better,color,family:wall?family:wonder?5:6,
    description,id,wonder,source,wallIndex,reloadPhase:reloadPhase[id],rare,starter,base,move,bump,max,recover,focus,range,near,pellets,load,burst,
    reticle:pellets>1?'ring':id===15||id===17?'halo':'cross'};
});
const starter=gear.find(g=>g.starter).id;
const displayName=a=>a.level?gear[a.id].better+' '+['','Ⅰ','Ⅱ','Ⅲ'][a.level]:gear[a.id].name;
// Compute the four variants once. The press, inventory and HUD use
// the same numbers, including rounding for small magazines and burst groups.
// The three press cards name the change from the previous level.
// The base behaviour is described by the model itself.
const upgradeEffects=[
  ['Duo · Funken bei jedem Treffer','Funke erreicht drei Gäste','Jeder 3. Treffer verbindet bis zu sechs'],
  ['Grössere Popcornwolke','Grössere Wolke · schnellerer Takt','Riesige Popcornwolke'],
  ['Jedes 5. Ticket zählt doppelt','Doppelwert bei jedem 4. Ticket','Doppelwert bei jedem 3. Ticket'],
  ['Lichtbögen hinter der Reihe','Filmstreifen trifft drei Gäste','Filmstreifen trifft vier Gäste'],
  ['Frost springt über','Vier Sekunden Kälte','Frostwelle um den Treffer'],
  ['Verstärkter Bass','Breiterer Schallkegel','Schallwelle trifft bis zu acht'],
  ['Grösserer Lockradius','Lockruf dauert 5,5 Sekunden','Lockruf dauert 7 Sekunden'],
  ['Drei Sekunden Zeitlupe','Vier Sekunden Zeitlupe','Sieben Sekunden Zeitlupe'],
  ['Funke trifft zwei Nachbarn','Funke trifft drei Nachbarn','Vier Funken mit mehr Reichweite'],
  ['Schnelleres Schattenecho','Echo nach 0,19 Sekunden','Zweites Schattenecho'],
  ['Roter Laser · stärkerer Schwarm','Schwarm bei jedem 5. Impuls','Schwarm bei jedem 4. Impuls'],
  ['Vier zusätzliche Lichtbögen','Fünf zusätzliche Lichtbögen','Acht zusätzliche Lichtbögen'],
  ['Stern trifft fünf Gäste','Schnellere Sternfolge','Stern trifft sechs Gäste'],
  ['Grösserer Schallradius','Längere Betäubung','Betäubt für 2,3 Sekunden'],
  ['Bis zu fünf Katzen','Bis zu sechs Katzen','Acht Sekunden Verwandlung'],
  ['Grössere Druckwelle','Mehr Reichweite und Tempo','Stärkerer Rückstoss der Gäste'],
  ['Köder bleibt länger','Lockradius wächst auf 10 m','Lockradius wächst auf 12 m'],
  ['Geist bleibt sechs Sekunden','Zwei Geister gleichzeitig','Geister bleiben elf Sekunden'],
  ['Letzter Schuss ×4','Schnellere Folge · letzter ×4','Ruhiger Auftakt · letzter ×5'],
  ['Längerer Stopp im Nahbereich','Schnellere Schrotfolge','Explosivmunition'],
  ['Jeder 2. Treffer verstärkt','Automatik','Auto · jeder 4. Treffer explodiert'],
  ['Schneller auf Höchsttempo','25 % schneller','Drei ruhige Schüsse nach dem Laden'],
  ['Längerer Lichtbogen','Zweiter Stromsprung','Kürzere Pause · drei Stromsprünge'],
  ['Vier Präzisionsstufen','Fünf Präzisionsstufen','Kreuz schliesst schneller'],
  ['16 % mehr Lauftempo','20 % mehr Lauftempo','24 % mehr Lauftempo · höherer Takt'],
  ['Grösserer Druckimpuls','Stärkerer Druckimpuls','Schnellere Folgen · grosse Welle'],
  ['Glut bringt 20 % mehr Schaden','Glut bringt 25 % mehr Schaden','30 % Glutbonus · ruhigere Serie'],
  ['Breitere zweite Welle','Stärkerer Schub','Engerer zweiter Fächer · grosse Welle'],
  ['Kopftreffer gibt auch Reserve','Mehr Reserve pro Kopftreffer','Treffer beruhigt das Kreuz'],
  ['Vier aus der Reserve je Abschuss','Fünf aus der Reserve je Abschuss','Sechs nachfüllen · fünf Reserve dazu']
];
const capacities={wall:[[100,100],[125,125],[150,150],[175,200]],box:[[100,100],[110,115],[120,130],[130,150]]};
for(const g of gear){
  g.levels=[];
  for(const [level,[mag,reserve]] of capacities[g.source].entries()){
    const prev=g.levels[level-1],group=g.burst||1;
    const rounded=Math.max(Math.round(g.cap*mag/100),(prev?.cap||0)+1);
    const cap=group*Math.ceil(rounded/group);
    const stock=Math.max(Math.round(g.stock*reserve/100),(prev?.stock||0)+1);
    const single=g.id===20&&level<2;
    const swarm=g.id===10?[6,6,5,4][level]:0;
    let tempo=level>=2?.85:1;
    if(g.id===0&&level)tempo*=.75;
    if(g.id===21&&level>=2)tempo=.8;
    if(g.id===10)tempo=1;
    if(g.id===24&&level===3)tempo=.74;
    const effect=level?upgradeEffects[g.id][level-1]:g.description;
    g.levels.push({cap,stock,single,swarm,interval:g.interval*tempo,effect});
  }
}
const profile=a=>gear[a.id].levels[a.level];
// Short continuous bonuses belong to a slot. A reload or switch interrupts them.
function breakRun(a){
  if(!a)return;
  a.run=0;a.streak=0;a.contact=null;a.firedAt=-Infinity;
}
function meter(a,time){
  const n=a.level,t=time-(a.firedAt??-Infinity);
  switch(a.id){
    case 0:return !n?'Funke '+((a.confirmed||0)%2)+'/2':'';
    case 2:return 'Ticket '+((a.turn||0)%[5,5,4,3][n]+1)+'/'+[5,5,4,3][n];
    case 10:return 'Schwarm '+((a.turn||0)%profile(a).swarm)+'/'+profile(a).swarm;
    case 18:return a.ammo===1?'Finale ×'+[3,4,4,5][n]:'';
    case 20:return n===3?'Impuls '+((a.confirmed||0)%4)+'/4':n<2?'Einzelschuss':'Auto';
    case 21:return t<.24&&a.run?'Tempo +'+4*a.run+' %':'';
    case 23:return t<.85&&a.streak?'Präzision +'+a.streak*10+' %':'';
    case 24:return t<.16?'Lauftempo +'+(12+4*n)+' %':'';
    case 25:return 'Welle '+((a.confirmed||0)%3)+'/3';
    case 26:return a.heat>.02?'Glut '+Math.round(a.heat*100)+' %':'';
    case 28:case 29:return t<.54&&a.returned?'+'+a.returned+' Magazin':'';
    default:return '';
  }
}
const capacityText=s=>s.cap+' / '+s.stock;
function pressPreview(a){
  const current=profile(a),next=gear[a.id].levels[a.level+1];
  if(!next)return 'Maximalstufe · '+current.effect;
  return stages[a.level+1]+' · '+next.effect+'\n'+capacityText(current)+' → '+capacityText(next);
}
const perks=[
  ['Katzenleben',500,'Einmal nach 3 s wieder aufstehen'],
  ['Minz-Cola',1250,'Heilung startet nach 1,8 statt 4 s'],
  ['Sprint-Soda',1750,'Rund doppelt so lange sprinten'],
  ['Plüschweste',2500,'150 statt 100 Lebenspunkte'],
  ['Kino-Fizz',2250,'Schneller nachladen und wechseln']
];
const revivalTime=3;
const traps=[
  {name:'Popcornsturm',room:6,price:600,duration:7,delay:32},
  {name:'Filmstillstand',room:4,price:800,duration:9,delay:40}
];
const drops=['Doppelte Punkte','Voller Vorrat','Neue Bretter','Standbild','Goldrausch','Schutzschild'];
const tau=Math.PI*2;
const phones=sites.filter(s=>s.kind==='phone');
const all=[...sites,...windows,...gates];
const inventory=id=>({
  id,ammo:gear[id].cap,reserve:gear[id].stock,level:0,
  get plus(){return this.level>0},
  get cap(){return profile(this).cap},
  get stock(){return profile(this).stock},
  get full(){return this.ammo>=this.cap&&this.reserve>=this.stock}
});
function falloff(g,d){
  if(d>=g.range)return 0;
  return d<=g.near?1:(g.range-d)/(g.range-g.near);
}
const houndLift=e=>e.stage==='dash'?.47*Math.sin(Math.PI*clamp(e.timer/.56,0,1)):0;
function hitZone(e,side,y,assist,d){
  if(e.type===3)y-=houndLift(e)-(e.stage==='wind'?.15:0);
  const scale=e.boss?1.29:1,low=e.crawl||e.type===3;
  const high=(e.crawl?.94:e.type===3?1.2:2.07)*scale;
  const head=(e.crawl?.49:e.type===3?.63:1.61)*scale;
  const slack=assist?.17:0;
  if(side>(low?.44:.395)*scale+slack||y<-.04-slack||y>high+slack+(e.crawl&&d<2.45?.48:e.type===3?.4:0))return null;
  if(y>head&&y<=high&&side<(low?.33:.25)*scale)return 'head';
  return y<=head+.1*scale||assist||low?'body':null;
}
class Match{
  constructor(random=Math.random){
    this.random=random;this.events=[];this.time=0;this.round=0;this.status='play';
    this.player={x:0,z:24.5,yaw:0,pitch:0,hp:100,stamina:1};
    this.recovery=0;this.spent=0;this.bestChain=0;this.chain=0;this.lastKill=-10;
    this.criticals=0;this.trapKills=0;this.repairsTotal=0;this.traps=traps.map(()=>({left:0,cool:0,pulse:0}));
    this.points=500;this.earned=0;this.kills=0;this.repairs=0;this.hits=0;this.shots=0;
    this.open=new Set([7]);this.power=false;this.version=0;
    this.boards=windows.map(()=>3);this.reels=new Set();this.song=false;
    this.burgers=[];this.ghosts=[];this.echoes=[];this.pack=null;this.slots=[inventory(starter),null];this.slot=0;this.perks=new Set();this.lives=0;
    this.calls=new Set();this.encore='idle';this.encoreLeft=0;this.lineBusy=0;this.ringAt=4;
    this.departure=null;this.weatherAt=13;this.weather=null;this.roundAt=0;
    this.boxRoom=3;this.drawsLeft=5+Math.floor(random()*4);this.pity=0;this.offer=null;
    this.enemies=[];this.pickups=[];this.effects={double:0,freeze:0,snow:0,gold:0};this.snowWait=0;
    this.projectiles=[];this.motion=0;this.aim=0;this.burstLeft=0;this.stride=0;
    this.cool=0;this.reload=0;this.lastHurt=-10;this.safe=0;this.id=0;this.nextSpawn=0;
    this.countdown=3.5;this.remaining=0;this.exfil=0;this.lastCall=0;this.boarding=0;
    this.repair=0;this.regen=0;this.confirm=null;this.hintWait=0;this.navAt=0;
    this.map=new Int16Array(2*layerSize);this.grid=new Uint8Array(2*layerSize);
    this.rebuild();
  }
  get interlude(){return (this.hounds||this.silent)&&!this.countdown}
  get onAir(){return this.encore==='playing'&&!this.interlude}
  get item(){return this.slots[this.slot]}
  get maxHP(){return this.perks.has(3)?150:100}
  get room(){return roomAt(this.player.x,this.player.z)}
  get mission(){
    if(this.boarding>0)return 'Einsteigen · '+Math.ceil(this.boarding-1e-8)+' s';
    if(this.exfil>0)return 'Durchhalten · '+Math.ceil(this.exfil-1e-8)+' s';
    if(this.canCall())return 'Gondel an der Bergstation rufen';
    if(!this.power)return 'Strom  /  Kinosaal';
    if(this.reels.size<3)return 'Filmrollen  '+this.reels.size+' / 3';
    return !this.song?'Zur Vorführung':'Gondel ab Runde '+Math.max(15,5*(Math.floor(this.round/5)+1));
  }
  get count(){return this.remaining+this.enemies.length}
  event(type,data={}){if(this.events.length<200)this.events.push({type,...data})}
  say(text){this.event('say',{text})}
  access(g){
    if(g.lock&&!this.power)return 'Strom im Kinosaal einschalten';
    if(g.lock==='return'&&(!this.open.has(g.to)||!this.open.has(g.r)))return 'Rückweg · Beide Räume öffnen';
    return '';
  }
  pass(g){return this.open.has(g.r)&&this.open.has(g.to)&&(!this.access(g))}
  walk(x,z,r=.32,solid=true,y,upper=false){
    if(upper)return this.open.has(4)&&floor.balcony(x,z,r);
    const n=roomAt(x,z);
    if(n<0||!this.open.has(n))return false;
    const g=floor.passage(x,z,r);
    if(g&&(!this.pass(g)||Math.abs((x-g.x)*g.dz-(z-g.z)*g.dx)>g.width/2-r))return false;
    if(!g&&!floor.contains(n,x,z,r))return false;
    if(n===4){
      if(floor.stair(x,z,r)&&(y===undefined||y<=height(z,x,true)))return false;
      if(y!==undefined&&floor.balcony(x,z,0)&&z>=floor.gallery.front&&
         y>=floor.gallery.rise-.23&&y<=floor.gallery.rise)return false;
      if(y!==undefined){
        const {front,back,outer,inner,rise}=floor.gallery,a=Math.abs(x);
        const guard=Math.abs(z-front)<.1&&a<inner||Math.abs(z-back)<.1&&a<outer||
          Math.abs(a-outer)<.09&&z>=front&&z<=back;
        if(guard&&y>rise&&y<=rise+.91)return false;
        if(z>=floor.gallery.foot&&z<front&&Math.min(Math.abs(a-inner),Math.abs(a-outer))<.073&&
           Math.abs(y-height(z,x,true)-.95)<.09)return false;
      }
    }
    if(y===undefined)return floor.free(n,x,z,r,solid,this.boxRoom);
    const h=height(z,x);
    if(n===11&&Math.abs(x-45)<1.56&&z<16.27&&y-h>1.48&&y-h<2.76)return false;
    if(y<=h||g&&y-h>=3.5||!floor.outdoor(n)&&y>=floor.floors[n]+(n===4?7:5))return false;
    return floor.free(n,x,z,r,solid,this.boxRoom,y-h);
  }
  move(p,x,z){
    if(!x&&!z)return;
    const advance=(dx,dz)=>{
      const X=p.x+dx,Z=p.z+dz,upper=floor.nextLayer(p,X,Z);
      if(!this.walk(X,Z,.32,true,undefined,upper))return false;
      p.x=X;p.z=Z;p.upper=upper;return true;
    };
    if(advance(x,z))return;
    // Slide along the tangent of a sloped perimeter, even for axis-aligned input.
    const walls=floor.walls[roomAt(p.x,p.z)]||[];
    for(const w of walls){
      if(!w.tx||!w.tz)continue;
      const dx=p.x+x-w.x,dz=p.z+z-w.z,t=dx*w.tx+dz*w.tz;
      if(t<0||t>w.len||Math.abs(dx*w.tz-dz*w.tx)>.32)continue;
      const along=x*w.tx+z*w.tz;
      if(advance(along*w.tx,along*w.tz))return;
    }
    if(x)advance(x,0);
    if(z)advance(0,z);
  }
  clear(a,b,solid=false){
    const steps=Math.max(1,Math.ceil(dist(a,b)/.25));
    const sample={z:a.z,upper:!!a.upper};
    for(let i=1;i<=steps;i++){
      const x=a.x+(b.x-a.x)*i/steps,z=a.z+(b.z-a.z)*i/steps;
      sample.upper=floor.nextLayer(sample,x,z);sample.z=z;
      if(i<steps&&!this.walk(x,z,solid?.27:.035,solid,undefined,sample.upper))return false;
    }
    return sample.upper===!!b.upper;
  }
  rebuild(){
    this.version++;this.navAt=0;
    for(let i=0;i<this.grid.length;i++){const p=gridPos(i);this.grid[i]=+this.walk(p.x,p.z,.36,true,undefined,p.upper)}
    this.navigate();
  }
  navigate(){
    const p=this.player,q=[];this.map.fill(-1);
    let start=cell(p.x,p.z,p.upper);
    if(!this.grid[start]){
      for(const d of [1,-1,stride,-stride,stride-1,1-stride,stride+1,-stride-1])if(this.grid[start+d]){start+=d;break}
    }
    this.map[start]=0;q.push(start);
    for(let k=0;k<q.length;k++){
      const i=q[k];
      const node=gridPos(i),adjacent=[i+1,i-1,i+stride,i-stride];
      if(node.z===Math.floor(floor.gallery.foot)&&!node.upper)adjacent.push(i+stride+layerSize);
      if(node.z===Math.ceil(floor.gallery.foot)&&node.upper)adjacent.push(i-stride-layerSize);
      for(const j of adjacent)if(this.grid[j]&&this.map[j]<0){
        this.map[j]=this.map[i]+1;q.push(j);
      }
    }
  }
  goal(e){
    const p=this.player;
    if(dist(e,p)<7&&this.clear(e,p,true))return p;
    const i=cell(e.x,e.z,e.upper);let best=1e6,goal=p;
    const neighbours=[i,i-1,i+1,i+stride,i-stride,i-stride-1,i+stride+1,i+stride-1,i-stride+1];
    if(Math.abs(e.z-floor.gallery.foot)<1.1)neighbours.push(e.upper?i-stride-layerSize:i+stride+layerSize);
    for(const j of neighbours){
      if(this.map[j]<0||!this.grid[j])continue;
      const g=gridPos(j),v=this.map[j]+dist(e,g)*.39;
      if(v<best&&this.clear(e,g,true)){best=v;goal=g}
    }
    return goal;
  }
  closest(){
    if(this.player.upper)return null;
    const p=this.player;let best=3.15,obj=null;
    for(const s of all){
      if(!this.open.has(s.r)||s.kind==='door'&&this.pass(s)||s.kind==='box'&&s.r!==this.boxRoom||
        s.kind==='reel'&&this.reels.has(s.id)||s.kind==='window'&&this.boards[s.id]===3)continue;
      const d=dist(p,s);
      if(d>3.05||s.r!==this.room&&!this.clear(p,s))continue;
      const reach=s.kind==='cable'?1.35:.86;
      if(d>1.3&&!this.clear(p,{x:s.x+Math.sin(s.face)*reach,z:s.z+Math.cos(s.face)*reach}))continue;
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
        if(this.perks.has(id))locked='Schon aktiv';
        else if(id===0&&this.lives>=3)locked='Katzenleben aufgebraucht';
        else if(id&&!this.power)locked='Kein Strom';
        else if(this.perks.size===4)locked='Vier Plätze belegt';break;
      case 'wall':
        if(have){
          title=gear[id].name+' auffüllen';cost=gear[id].cost/2;
          if(have.full)locked='Vorrat voll';
        }else{take=id;title=gear[id].name;cost=gear[id].cost}
        break;
      case 'refill':cost=this.item.id===starter?0:450;title='Vorrat · '+gear[this.item.id].name;
        if(this.item.full)locked='Vorrat voll';break;
      case 'upgrade':{
        const n=this.item.level;
        title=pressPreview(this.item);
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
        else if(this.exfil>0)locked='Gondel kommt in '+Math.ceil(this.exfil-1e-8)+' s';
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
    breakRun(this.item);
    const free=this.slots.indexOf(null);
    if(free>=0)this.slot=free;
    this.blockTrigger=this.heldFire;this.burstLeft=0;this.slots[this.slot]=inventory(id);this.reload=0;this.cool=.18;
  }
  restock(a){
    a.ammo=a.cap;a.reserve=a.stock;
    if(a===this.item)this.reload=0;
  }
  boxPool(){return gear.filter(w=>w.source==='box'&&!this.slots.some(a=>a?.id===w.id))}
  draw(){
    const pool=this.boxPool();
    const rare=pool.filter(w=>w.rare);
    const roll=this.random();
    const options=roll<.16||this.pity>=5?rare:pool.filter(w=>!w.rare);
    const chosen=options[Math.floor(this.random()*options.length)],id=chosen.id;
    this.pity=chosen.rare?0:this.pity+1;this.drawsLeft--;
    this.offer={id,wait:3,ttl:10,pool:pool.map(g=>g.id)};
  }
  closeBox(){
    this.offer=null;this.confirm=null;
    if(this.drawsLeft>0)return;
    const choices=[0,3,5].filter(n=>this.open.has(n)&&n!==this.boxRoom);
    if(choices.length){
      this.departure={room:this.boxRoom,start:this.time};
      this.event('tedBox',{room:this.boxRoom});
      this.boxRoom=choices[Math.floor(this.random()*choices.length)];
      this.rebuild();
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
      case 'power':this.powerAt=this.time;this.power=true;this.rebuild();this.say('Strom an · Mittelportal geöffnet');break;
      case 'wall':this.restock(this.slots.find(w=>w?.id===id));break;
      case 'refill':this.restock(this.item);break;
      case 'box':if(this.offer)this.closeBox();else this.draw();break;
      case 'perk':this.lastDrink={at:this.time,id};this.perks.add(id);if(id===3)this.player.hp=this.maxHP;this.say(perks[id][0]+' aktiv');break;
      case 'upgrade':
        breakRun(this.item);this.burstLeft=this.reload=0;this.inspection=null;this.blockTrigger=true;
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
    breakRun(this.item);this.blockTrigger=this.heldFire;this.slot=i;this.reload=0;this.burstLeft=0;this.cool=(this.perks.has(4)?.1:.24)*(gear[this.item.id].family===4?1.55:1);this.confirm=null;this.event('switch');
  }
  fill(){
    const a=this.item;
    if(this.recovery||this.pack?.item===a||this.reload||!a.reserve||a.ammo>=a.cap)return;
    breakRun(a);this.burstLeft=0;this.reload=this.reloadDuration=this.perks.has(4)?gear[a.id].load*.65/1.15:gear[a.id].load;
    this.reloadEmpty=!a.ammo;this.loadStep=0;
    this.event('reload',{duration:this.reload,id:a.id});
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
    e.variant=(e.id+this.round)%3;e.gait=e.id%3;e.entryStyle=(gate.id+e.id)%3;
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
        this.lives++;breakRun(this.item);this.recovery=revivalTime;this.burstLeft=this.reload=this.repair=0;
        this.confirm=this.inspection=null;this.running=this.focus=false;
        this.event('fallen');
      }else this.finish('lost');
    }
  }
  finish(status){if(this.status==='play'){this.status=status;this.event('end',{status})}}
  // Only a tagged low seat can be crossed. Sample the entire landing lane
  // inside this room, so a door, railing or occupied fixture still blocks it.
  tryVault(e){
    const p=this.player,r=roomAt(e.x,e.z),d=dist(e,p);
    if(e.upper||p.upper||e.crawl||e.boss||e.type===3||d<1.7||d>5.5||
       this.room!==r||e.rest>0||e.stage!=='walk')return false;
    const dx=(p.x-e.x)/d,dz=(p.z-e.z)/d;
    let seat;
    for(let i=1;i<=Math.min(30,Math.floor(d*10));i++){
      const x=e.x+dx*i*.1,z=e.z+dz*i*.1;
      if(!floor.contains(r,x,z,.32)||r===4&&floor.stair(x,z,.32))return false;
      const hit=floor.blocker(r,x,z,.32,true,this.boxRoom);
      if(hit){
        if(hit.kind!=='seats'||(seat&&hit!==seat)||(!seat&&i>6))return false;
        seat=hit;
      }else if(seat){
        if(!this.walk(x,z,.38)||this.enemies.some(q=>q!==e&&dist(q,{x,z})<.67))continue;
        e.angle=Math.atan2(dx,dz);
        e.vault={x:e.x,z:e.z,toX:x,toZ:z,duration:.74,lift:1.22};
        e.stage='vault';e.timer=.74;
        return true;
      }
    }
    return false;
  }
  stepEnemy(e,dt){
    const p=this.player,d=dist(p,e);
    e.hit=Math.max(0,e.hit-dt);e.slow=Math.max(0,e.slow-dt);
    if(this.effects.freeze>0||this.projected(e))return;
    e.timer-=dt;e.rest-=dt;
    if(!e.inside){
      if(e.timer<=0){
        if(this.boards[e.entry.id]){
          // REX_BOARD_FEEDBACK — identify the lost board at impact, before
          // another simulation step can repair or restore the whole window.
          const board=--this.boards[e.entry.id];
          if(!board)this.event('breach',{source:e});
          this.event('knock',{source:e,board});e.timer=.86;
        }else{
          e.inside=true;e.stage='walk';e.timer=0;
          const w=e.entry,x=w.x-w.dx*1.48,z=w.z-w.dz*1.48;
          if(!e.crawl&&this.walk(x,z)&&this.clear(e,{x,z},true)){
            e.stage='vault';e.timer=e.type===3?.44:.59;
            e.vault={x:e.x,z:e.z,toX:x,toZ:z,duration:e.timer,lift:e.type===3?.44:.36};
          }
        }
      }
      return;
    }
    if(e.vault){
      const v=e.vault,u=e.stage==='vault'?1-clamp(e.timer/v.duration,0,1):v.progress||0,travel=u*u*(3-2*u);
      v.progress=u;
      e.x=v.x+(v.toX-v.x)*travel;e.z=v.z+(v.toZ-v.z)*travel;
      e.lift=Math.sin(Math.PI*u)*v.lift;
      if(e.timer<=0||e.stage!=='vault'){
        const land=e.stage==='vault'||travel>.5;
        e.x=land?v.toX:v.x;e.z=land?v.toZ:v.z;
        e.vault=null;e.lift=0;e.rest=1.1;
        if(e.stage==='vault'){e.stage='walk';e.timer=0}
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
      const speed=(e.boss?4:15)*q.ttl/.32*(q.strength||1);
      this.move(e,q.dx*speed*delta,q.dz*speed*delta);
      if(q.ttl<=0)e.push=null;
      return;
    }
    const snack=this.burgers.find(b=>b.age>.32&&dist(b,e)<(b.level===3?12:b.level===2?10:8)&&this.clear(e,b,true));
    const visible=!snack&&d<7&&this.clear(e,p,true);
    if(!visible&&!snack&&this.tryVault(e))return;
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
      if(e.timer<=0){
        e.stage='rest';e.timer=1.25;e.rest=4;
        if(e.type===3)this.event('land',{source:e});
      }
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
      const side={x:p.x+Math.sin(a)*sign*1.5,z:p.z-Math.cos(a)*sign*1.5,upper:p.upper};
      if(this.walk(side.x,side.z,.32,true,undefined,side.upper)&&this.clear(e,side,true))target=side;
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
      if(!!e.upper!==!!other.upper)continue;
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
    if(e.stuck>1){
      const nudge=Math.min(.25,.29/Math.max(.01,dist(e,target)));
      this.move(e,(target.x-e.x)*nudge,(target.z-e.z)*nudge);e.stuck=0;
    }
  }
  magicPoint(target,range){
    const p=this.player;
    if(target)return {x:target.x,z:target.z,upper:target.upper};
    const point={x:p.x,z:p.z,upper:p.upper};
    for(let i=1;i<=range*4;i++){
      const x=p.x+Math.sin(p.yaw)*i/4,z=p.z-Math.cos(p.yaw)*i/4;
      const upper=floor.nextLayer(point,x,z);
      if(!this.walk(x,z,.32,true,undefined,upper))break;
      point.x=x;point.z=z;point.upper=upper;
    }
    return point;
  }
  nearby(origin,radius){
    return this.enemies.filter(e=>e.inside&&dist(e,origin)<radius&&this.clear(origin,e))
      .sort((a,b)=>dist(a,origin)-dist(b,origin));
  }
  // Wonder effects live in the simulation. Pausing also stops their timers.
  cast(id,level,first,damage,shot){
    const origin=this.magicPoint(first,7),p=this.player;
    let affected=false;
    if(id===14){
      for(const e of this.nearby(origin,2.9+level*.56).slice(0,4+level)){
        e.cat=e.boss?1.2:level===3?8:3.5+level*.85;e.stage='walk';e.rest=2;e.timer=0;
        this.damage(e,damage*.45);affected=true;
      }
    }else if(id===15||id===13){
      const at=id===15?p:origin,radius=(id===15?6.7:3.8)+level*.55;
      this.event('pulse',{x:at.x,z:at.z,upper:at.upper,id,level,radius});
      for(const e of this.nearby(at,radius)){
        e.stage='rest';e.timer=e.boss?.34:id===13&&level===3?2.3:.94+level*.17;
        if(id===15){
          const d=Math.max(.01,dist(e,p));
          e.push={dx:(e.x-p.x)/d,dz:(e.z-p.z)/d,ttl:.32,strength:level===3?1.5:1};
        }
        // The bell's direct target already receives its own scored hit below.
        if(id!==13||e!==first){this.damage(e,damage*(id===15?1:.54));affected=true}
      }
    }else if(id===16){
      const b={...origin,fromX:p.x,fromZ:p.z,fromUpper:p.upper,age:0,ttl:3.35+level*.24,damage,level,shot};
      this.burgers.push(b);this.event('snack',{burger:b});
    }else if(id===17){
      const d=Math.sin(p.yaw),c=Math.cos(p.yaw);
      const x=p.x+c*1.25+d*1.5,z=p.z+d*1.25-c*1.5;
      const pos=this.walk(x,z,.32,true,undefined,p.upper)&&this.clear(p,{x,z,upper:p.upper},true)?{x,z,upper:p.upper}:this.magicPoint(null,1);
      if(this.ghosts.length>=(level>=2?2:1))this.ghosts.shift();
      this.ghosts.push({...pos,ttl:level===3?11:5+level,age:0,next:.18,angle:Math.PI-p.yaw,level,damage,shot});
    }
    return affected;
  }
  tickMagic(dt){
    for(const b of this.burgers){
      b.age+=dt;
      if(b.age<b.ttl)continue;
      this.event('pulse',{id:16,level:b.level,x:b.x,z:b.z,upper:b.upper,radius:4.4});
      for(const e of this.nearby(b,4.4)){this.damage(e,b.damage*1.92);this.confirmHit(b.shot)}
    }
    this.burgers=this.burgers.filter(b=>b.age<b.ttl);
    for(const g of this.ghosts){
      g.age+=dt;
      if(g.age>=g.ttl||g.age<g.next)continue;
      const enemy=this.nearby(g,10+g.level)[0];g.next=g.age+(enemy?.71:.16);
      if(!enemy)continue;
      g.angle=Math.atan2(enemy.x-g.x,enemy.z-g.z);
      this.event('arc',{id:17,level:g.level,source:g,target:enemy});
      this.damage(enemy,g.damage*.63);this.confirmHit(g.shot);
    }
    this.ghosts=this.ghosts.filter(g=>g.age<g.ttl);
    for(const mark of this.echoes){
      if((mark.wait-=dt)<=0&&mark.enemy.hp>0&&this.enemies.includes(mark.enemy)){
        this.event('arc',{id:9,level:mark.level,source:mark.origin,target:mark.enemy});
        this.damage(mark.enemy,mark.amount);
      }
    }
    this.echoes=this.echoes.filter(mark=>mark.wait>0);
  }
  get spread(){
    const a=this.item,g=gear[a.id],aim=1-this.aim*(1-g.focus);
    const extra=Math.min(g.max-g.base,g.move*this.motion+(a.bloom||0));
    if(g.reticle==='ring'){
      const follow=a.id===27&&a.level===3&&this.burstLeft;
      return (g.base+extra)*.8*aim*(follow?.65:1);
    }
    const steady=a.id===18&&a.level===3&&this.time-(a.firedAt??-1)>.52;
    const accuracy=a.id===23&&this.time-a.firedAt<.85?1-.1*(a.streak||0):1;
    return (g.base+1.4*extra)*aim*(steady?.57:1)*accuracy;
  }
  // A shot owns the feedback, even when it arrives after switching slots.
  confirmHit(shot,crit=false){
    if(shot.confirmed)return;
    shot.confirmed=true;this.hits++;
    this.event('impact',{id:shot.id,serial:shot.serial,crit});
  }
  surface(x,y,z){
    const r=roomAt(x,z),h=y-height(z,x);
    if(r<0)return null;
    if(floor.passage(x,z,.065))return 'metal';
    if(r===11&&Math.abs(x-45)<1.56&&z<16.31&&h>1.48&&h<2.76)return 'glass';
    const o=floor.blocker(r,x,z,.04,false,this.boxRoom,h);
    if(o){
      if(o.kind==='cabin'&&h>1.15&&h<2.57||o.kind==='kiosk'&&h>1.26&&h<2.1)return 'glass';
      return ['seats','bar','bench','cargo','shelf','box','kiosk'].includes(o.kind)?'wood':'metal';
    }
    if(r===4&&floor.balcony(x,z,.001)&&h>2.2)return y>floor.gallery.rise?'metal':'wood';
    if(windows.some(w=>w.r===r&&Math.hypot(x-w.x,z-w.z)<1.21&&h>.77&&h<2.58))return 'wood';
    if(floor.outdoor(r)&&h>1.28)return null;
    return h<=1.09&&!floor.outdoor(r)?'wood':'plaster';
  }
  trace(origin,yaw,pitch,range,limit,assist){
    const dx=Math.sin(yaw),dz=-Math.cos(yaw),slope=Math.tan(pitch);
    const contacts=[];
    for(const e of this.enemies){
      if(!e.inside&&this.boards[e.entry.id])continue;
      const x=e.x-origin.x,z=e.z-origin.z,d=x*dx+z*dz;
      if(d<.01||x*x+z*z>=range*range)continue;
      const y=origin.y+slope*d-altitude(e),side=Math.abs(x*dz-z*dx);
      const zone=hitZone(e,side,y,assist,d);
      if(zone)contacts.push({e,d,crit:zone==='head'});
    }
    contacts.sort((a,b)=>a.d-b.d);
    const end=contacts[limit-1]?.d??range;
    let travelled=0,surface=null;
    const step=.16/Math.max(1,Math.abs(slope));
    for(let i=1;i<=Math.ceil(end/step);i++){
      const d=Math.min(end,i*step),x=origin.x+dx*d,z=origin.z+dz*d,y=origin.y+slope*d;
      if(!this.walk(x,z,.035,false,y)){
        // Refine only the final step, so marks stay on the surface from either side.
        let hi=d;
        for(let j=0;j<6;j++){
          const mid=(travelled+hi)/2;
          if(this.walk(origin.x+dx*mid,origin.z+dz*mid,.035,false,origin.y+slope*mid))travelled=mid;
          else hi=mid;
        }
        surface=this.surface(origin.x+dx*travelled,origin.y+slope*travelled,origin.z+dz*travelled);
        break;
      }
      travelled=d;
    }
    return {contacts:contacts.slice(0,limit).filter(hit=>hit.d<=travelled),
      end:{x:origin.x+dx*travelled,z:origin.z+dz*travelled,y:origin.y+slope*travelled,surface}};
  }
  tickCorn(dt){
    for(const q of this.projectiles){
      let burst=false;
      const delta=Math.min(dt,(q.range-q.d)/10);
      for(let i=0,n=Math.max(1,Math.ceil(delta*10/.1));i<n;i++){
        q.d+=delta*10/n;
        const x=q.start.x+q.dx*q.d,z=q.start.z+q.dz*q.d,y=q.start.y+q.slope*q.d-.007*q.d*q.d;
        if(!this.walk(x,z,.06,false,y)||y<=height(z,x)+.09){burst=true;break}
        Object.assign(q,{x,z,y,upper:floor.balcony(x,z,0)&&y>height(z,x,true)});
        if(q.d>=q.range-.0001||this.enemies.some(e=>e.inside&&dist(e,q)<.46&&hitZone(e,0,y-altitude(e),false,4))){burst=true;break}
      }
      if(!burst)continue;
      q.done=true;
      const radius=q.level===3?4.8:3+q.level*.3;
      this.event('pulse',{id:1,level:q.level,x:q.x,z:q.z,y:q.y,radius});
      for(const e of this.nearby(q,radius)){
        if(Math.hypot(dist(e,q),q.y-altitude(e)-(e.crawl?.48:1))>radius)continue;
        this.damage(e,q.damage*(1-.52*dist(q,e)/radius));
        this.confirmHit(q.shot);
      }
    }
    this.projectiles=this.projectiles.filter(q=>!q.done);
  }
  fire(assist=false){
    if(this.recovery||this.pack?.item===this.item||this.cool>1e-7||this.reload||this.status!=='play')return;
    const a=this.item,g=gear[a.id],p=this.player;
    if(!a.ammo){
      this.burstLeft=0;
      if(a.reserve)this.fill();
      else if(this.hintWait<=0){this.hintWait=2;this.say('Leer · Wechseln oder an der Kasse auffüllen')}
      return;
    }
    const id=g.id,n=a.level,spread=this.spread;
    const rule=profile(a),since=this.time-(a.firedAt??-Infinity);
    if(g.burst)this.burstLeft=(this.burstLeft||g.burst)-1;
    const beat=g.burst?g.burst-this.burstLeft:1;
    const pause=id===27?2.8:n===3?1.65:2.5;
    if(id===21)a.run=since<.24?Math.min(5,(a.run||0)+(n?2:1)):0;
    if(id===26)a.heat=Math.min(1,(a.heat||0)+.125);
    const tempo=id===21?1+.04*a.run:1;
    this.cool=rule.interval*(g.burst&&!this.burstLeft?pause:1)/tempo;
    a.ammo--;a.turn=(a.turn||0)+1;a.firedAt=this.time;a.returned=0;
    const kick=id===21&&a.steady>0?.35:id===26&&n===3?.48:1;
    if(a.steady>0)a.steady--;
    a.bloom=Math.min(g.max-g.base,(a.bloom||0)+g.bump*kick);
    const shot={id,level:n,serial:++this.shots},origin={x:p.x,y:altitude(p)+1.56,z:p.z};
    const finale=id===18&&a.ammo===0, ticket=id===2&&a.turn%[5,5,4,3][n]===0;
    const accent=id===20&&n>0&&a.confirmed%2===1;
    const bonus=finale?[3,4,4,5][n]:ticket?(n?2:1.5):accent?1.35:
      id===26?1+a.heat*(.15+.05*n):id===5&&n?1.25:1;
    const damage=g.damage*[1,1.85,2.54,3.45][n]*(this.effects.gold>0?8:1)*bonus;
    const ends=[],hits=new Map();
    const limit=id===3?[2,2,3,4][n]:id===12?[4,5,5,6][n]:1;
    let first,nearest=Infinity;
    // Sample the visible cone, keeping pellet coverage even at low frame rates.
    const phase=this.random()*tau;
    for(let j=0;j<g.pellets;j++){
      const angle=phase+j*2.39996323,r=spread*Math.sqrt(g.pellets===1?this.random():j/g.pellets);
      const yaw=p.yaw+Math.atan(r*Math.cos(angle))/Math.max(.45,Math.cos(p.pitch)),pitch=p.pitch+Math.atan(r*Math.sin(angle));
      if(id===1){
        this.projectiles.push({...origin,start:origin,d:0,dx:Math.sin(yaw),dz:-Math.cos(yaw),slope:Math.tan(pitch),range:g.range,damage,level:n,shot});
        break;
      }
      const ray=this.trace(origin,yaw,pitch,g.range,limit,assist);
      if(id===5||id===7){
        for(const e of this.enemies){
          if(!e.inside||!this.clear(p,e))continue;
          const x=e.x-p.x,z=e.z-p.z,d=x*Math.sin(p.yaw)-z*Math.cos(p.yaw);
          const side=Math.abs(x*Math.cos(p.yaw)+z*Math.sin(p.yaw));
          if(d>0&&d<g.range&&side<.42+d*(id===5?[.28,.28,.34,.42][n]:.16)&&!ray.contacts.some(q=>q.e===e))
            ray.contacts.push({e,d,crit:false});
        }
        ray.contacts.sort((a,b)=>a.d-b.d);ray.contacts.length=Math.min(id===5&&n===3?8:5,ray.contacts.length);
      }
      ends.push(ray.end);
      for(const {e,d,crit} of ray.contacts){
        if(d<nearest){first=e;nearest=d}
        const h=hits.get(e)||{amount:0,crit:false};
        h.amount+=damage*falloff(g,dist(p,e))*(crit?1.6:1)/g.pellets;
        h.crit||=crit;hits.set(e,h);
      }
    }
    let affected=(g.wonder||id===13)&&this.cast(id,n,first,damage,shot);
    let critical=false;
    if(!g.wonder)for(const [e,h] of hits){
      if(e.hp<=0||!h.amount)continue;
      if([4,6,7].includes(id))e.slow=id===7&&n===3?7:2+n;
      const amount=id===13&&e===first?h.amount+damage*.54:h.amount;
      this.damage(e,amount,h.crit?'critical':'direct');affected=true;critical||=h.crit;
      if(id===19&&dist(p,e)<g.near&&e.hp>0&&!e.boss){
        e.stage='rest';e.timer=Math.max(e.timer,n?.42:.24);
      }
      if(id===28&&h.crit){
        a.ammo++;a.returned=1;
        a.reserve=Math.min(a.stock,a.reserve+Math.min(2,n));
      }
      if(id===29&&e.hp<=0){
        a.returned=Math.min(3+n,a.cap-a.ammo,a.reserve);
        a.ammo+=a.returned;a.reserve-=a.returned;
        if(n===3)a.reserve=Math.min(a.stock,a.reserve+5);
      }
      if(id===9&&e.hp>0){
        const mark={enemy:e,origin:{x:p.x,z:p.z,upper:p.upper},level:n,amount:damage*.82,wait:[.29,.24,.19,.15][n]};
        this.echoes.push(mark);
        if(n===3)this.echoes.push({...mark,wait:.58,amount:damage*.5});
      }
    }
    if(affected)a.confirmed=(a.confirmed||0)+1;
    if(id===23)a.streak=affected?Math.min(3+Math.min(n,2),1+(since<.85?a.streak||0:0)):0;
    if(id===28&&n===3&&affected)a.bloom=0;
    let linked=false;
    if(id===22){
      if(beat===1)a.contact=affected?first:null;
      else linked=this.connectPair(a,affected?first:null,hits,damage);
    }
    const wave=affected&&(id===25&&a.confirmed%3===0||id===27&&beat===2);
    if(wave)this.wave(a,first,hits,damage);
    const swarm=!!rule.swarm&&a.turn%rule.swarm===0;
    if(first&&affected&&!g.wonder){
      // Extra effects never call fire() or confirm another hit. The whole fan
      // shares one contact and guests already struck are excluded from splash.
      const explosion=n===3&&(id===19||id===20&&a.confirmed%4===0);
      if(explosion||n===3&&id===4){
        const radius=explosion?2.45:3.2;
        this.event('pulse',{id,level:n,x:first.x,z:first.z,upper:first.upper,radius,explosion});
        for(const e of this.nearby(first,radius)){
          if(hits.has(e))continue;
          if(explosion)this.damage(e,damage*.45*(1-.6*dist(e,first)/radius));
          else e.slow=Math.max(e.slow,3);
        }
      }
      if(g.source==='box')this.chainEffect(a,first,hits,damage,swarm);
    }
    const special=finale||ticket||!!(accent&&affected)||wave||linked||swarm||a.returned>0||
      id===0&&affected&&a.confirmed%2===0||id===21&&a.run===5||id===23&&a.streak>=3||id===26&&a.heat===1;
    a.beat=beat;a.special=special;
    this.event('shot',{color:g.color,id,serial:shot.serial,plus:a.plus,level:n,turn:a.turn,beat,swarm,special,
      heat:a.heat||0,ends,target:affected?first:null,crit:critical});
    if(affected)this.confirmHit(shot,critical);
    if(!a.ammo&&a.reserve)this.fill();
  }
  // The first Transit contact can connect only to the second shot of this pair.
  connectPair(a,first,hits,damage){
    const start=a.contact,n=a.level;
    a.contact=null;
    const radius=n?5:3.5;
    if(!start||!first||dist(start,first)>radius||!this.clear(start,first))return false;
    if(dist(start,first)>.05)this.event('arc',{id:a.id,level:n,source:start,target:first});
    const guests=this.nearby(first,radius).filter(e=>e!==start&&!hits.has(e));
    for(const guest of guests.slice(0,Math.max(1,n))){
      this.event('arc',{id:a.id,level:n,source:first,target:guest});
      this.damage(guest,damage*.58);
    }
    // A pair on the same isolated guest still leaves a visible charge.
    if(first===start&&first.hp>0)first.slow=Math.max(first.slow,.5+.2*n);
    return true;
  }
  wave(a,first,hits,damage){
    const {id,level}=a,parkett=id===27;
    const radius=(parkett?2.6:1.85)+level*.38;
    this.event('pulse',{id,level,x:first.x,z:first.z,upper:first.upper,radius});
    for(const e of this.nearby(first,radius)){
      if(parkett){
        const d=Math.max(.01,dist(this.player,e));
        e.push={dx:(e.x-this.player.x)/d,dz:(e.z-this.player.z)/d,ttl:.26,strength:level>=2?.94:.58};
      }else e.slow=Math.max(e.slow,.48+level*.19);
      if(!hits.has(e))this.damage(e,damage*(parkett?.21:level>=2?.64:.42)*(1-.55*dist(first,e)/radius));
    }
  }
  chainEffect(a,first,hits,damage,swarm){
    const {id,level:n}=a;
    let links=0,radius=3.8;
    if(id===0)links=n?(n===3&&a.confirmed%3===0?6:1+n):Number(a.confirmed%2===0);
    if(id===8){links=1+n;if(n===3)radius=6}
    if(id===11)links=3+n+(n===3?2:0);
    if(swarm)links=n?5:4;
    if([6,7].includes(id)||n&&[3,4,5].includes(id))links=4;
    if(id===6){
      if(n)radius=6;
      this.lure={x:first.x,z:first.z,upper:first.upper,ttl:[2.5,4,5.5,7][n]};
    }
    if(!links)return;
    const others=this.nearby(first,radius).filter(e=>!hits.has(e));
    for(const e of others.slice(0,links)){
      if([4,6,7].includes(id))e.slow=id===7&&n===3?7:2+n;
      this.event('arc',{id,level:n,source:first,target:e});
      this.damage(e,damage*.65);
    }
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
    e.hit=.19;e.headHit=cause==='critical';e.flinch=((e.flinch??e.id)+1)%3;e.hp-=n;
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
      this.pickups.push({id:++this.id,x:e.x,z:e.z,upper:e.upper,ttl:22,kind});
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
    // Capture the edge before recovery, loading or cooldown can consume it.
    const held=!!input.fire,pressed=input.pressed??(held&&!this.heldFire);
    this.heldFire=held;
    if(!held||pressed)this.blockTrigger=false;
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
      if(this.item===item&&held)this.blockTrigger=true;
      item.level=next;this.restock(item);
      item.bloom=item.heat=item.turn=item.confirmed=item.steady=0;
      this.say(displayName(item)+' · '+profile(item).effect);
      this.event('packReady',{id:item.id,level:next,slot});
    }
    if(this.projectiles.length)this.tickCorn(dt);
    if(this.burgers.length||this.ghosts.length||this.echoes.length)this.tickMagic(dt);
    // Count the first input at the start of a step. A beat exactly on its
    // right boundary belongs to the next step at all update frequencies.
    const residual=Math.max(0,dt-this.cool);
    for(const k of ['safe','cool','hintWait','snowWait'])this[k]=Math.max(0,this[k]-dt);
    for(const k in this.effects)this.effects[k]=Math.max(0,this.effects[k]-dt);
    if(this.lure&&(this.lure.ttl-=dt)<=0)this.lure=null;
    if(this.offer){
      if(this.offer.wait>0){
        this.offer.wait-=dt;
        if(this.offer.wait<=0){this.say('Box · '+gear[this.offer.id].name);this.event('ding')}
      }else if((this.offer.ttl-=dt)<=0)this.closeBox();
    }
    if(this.reload>0){
      this.reload=Math.max(0,this.reload-dt);
      // Drive sounds from the same clock as the pose. Pauses and interruptions stop both.
      const beats=[.06,.22,.64,.75,.91],progress=(1-this.reload/this.reloadDuration)**gear[this.item.id].reloadPhase;
      while(this.loadStep<beats.length&&beats[this.loadStep]<=progress){
        this.event('loadBeat',{id:this.item.id,level:this.item.level,step:this.loadStep++});
      }
      if(!this.reload){
        const a=this.item,n=Math.min(a.reserve,a.cap-a.ammo);a.ammo+=n;a.reserve-=n;
        if(n&&a.id===21&&a.level===3)a.steady=3;
      }
    }
    this.regen-=dt;
    if(this.regen<=0){
      const w=this.slots.find(g=>g?.id===starter);
      if(w&&w.reserve<w.stock)w.reserve++;
      this.regen=.6;
    }
    const p=this.player;
    if(this.time-this.lastHurt>(this.perks.has(1)?1.8:4))p.hp=Math.min(this.maxHP,p.hp+dt*22);
    const f=input.forward||0,s=input.side||0,len=Math.hypot(f,s),run=this.running=input.run&&!this.focus&&p.stamina>.02&&len>.1;
    p.stamina=clamp(p.stamina+dt*(run?(this.perks.has(2)?-.1:-.21):.19),0,1);
    const fast=this.item.id===24&&this.time-this.item.firedAt<.16;
    const v=(run?6.55:this.focus?2.95:4.15)*(fast?1.12+.04*this.item.level:1)*dt/Math.max(1,len),sn=Math.sin(p.yaw),cs=Math.cos(p.yaw);
    const previousX=p.x,previousZ=p.z;
    this.move(p,(sn*f+cs*s)*v,(-cs*f+sn*s)*v);
    this.stride=(this.stride||0)+Math.hypot(p.x-previousX,p.z-previousZ)*2.25;
    const speed=Math.hypot(p.x-previousX,p.z-previousZ)/Math.max(.001,dt);
    this.motion+=(clamp(speed/5.2,0,1.3)-this.motion)*(1-Math.exp(-dt*12));
    this.aim+=((this.focus&&!this.reload&&this.pack?.item!==this.item?1:0)-this.aim)*(1-Math.exp(-dt*14));
    for(const item of this.slots){
      if(item?.heat&&this.time-item.firedAt>.24)item.heat=Math.max(0,item.heat-dt*.85);
      if(!item?.bloom)continue;
      const speed=item.id===23&&item.level===3?2.3:1;
      item.bloom*=Math.exp(-speed*dt/gear[item.id].recover);
    }
    const trigger=profile(this.item).single?pressed:held||pressed;
    if(((trigger&&!this.blockTrigger)||this.burstLeft)&&residual>1e-7){
      const previous=this.shots;this.fire(input.touch);
      if(previous!==this.shots)this.cool=Math.max(0,this.cool-residual);
    }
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
      const d=this.pickups[i];if(dist(p,d)<1.55&&!!p.upper===!!d.upper)this.collect(i);
      else if((d.ttl-=dt)<=0)this.pickups.splice(i,1);
    }
    if(this.exfil>0){
      if((this.exfil-=dt)<=1e-8){this.exfil=0;this.boarding=15;this.event('boarding');this.say('Die Gondel ist da · Jetzt einsteigen!');this.event('ding')}
    }else if(this.boarding>0){
      if((this.boarding-=dt)<=1e-8){this.boarding=0;this.enemies.length=0;this.event('missed');this.say('Abfahrt verpasst · Nächste Chance in fünf Runden');this.startRound()}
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
root.Rex={Match,profile,meter,pressPreview,capacityText,altitude,starter,falloff,houndLift,hitZone,revivalTime,traps,rankRuns,families,stages,upgradePrices,tierColors,cycleTime,displayName,rooms,costs,edges,gear,names,drops,perks,props,sites,windows,gates,floor,center,height,dist,clamp,roomAt,cell,tau};
})(typeof window==='undefined'?module.exports:window);
