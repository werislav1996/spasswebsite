import {rand,clamp,mod,near,dist,fx,sound,animate,indexEnemies,fieldRules} from './common.js'
import {nextLine} from './voice.js'
import {crew,bonuses,reward,profile} from './progress.js'
import {combat,build,offers,take,strike,power,salvageType,pickupStats,resetPickup} from './combat.js'
import {initMap,blocked,terrainBlocked} from './maps.js'
import {director,spawn,startWave} from './director.js'

export const DT=1/30
export const config={startScrap:135,baseLife:850,heroLife:100,speed:190,intermission:6,dropRadius:165,firstXP:22}
export const nextXP=s=>Math.round(config.firstXP+6*(s.level-1)+.065*(s.level-1)**2)
export const speed=s=>config.speed*(1+mod(s,'speed'))
export const maxSlots=6
export function create({char=0,map=0,diff=1,seed=1729,weapon,debug=false,silent=false,id='run-'+seed,plan=[]}={},p=profile()){
  const mods=bonuses(p,char)
  const hp=config.heroLife*(1+(mods.hp||0)),base=config.baseLife*(1+(mods.coreHp||0))
  const first=weapon===2&&mods.shotgun||weapon===10&&mods.tesla?weapon:crew[char].weapon
  const s={id,debug,silent,seed:seed>>>0,char,map,diff,mods,plan,
    time:0,elapsed:0,phase:'build',wave:1,countdown:2.5,completed:0,uid:1,aim:null,
    hero:{id:-1,x:100,y:70,r:15,hp,max:hp,shield:mods.shield||0,maxShield:mods.shield||0,angle:0,moveAngle:0,moving:false,invuln:0,special:0,dash:0,cool:0,dodge:0,priority:0,recoil:0,anim:'idle',animTime:0,vx:0,vy:0,slow:0,flash:0},
    core:{id:0,x:0,y:0,r:63,hp:base,max:base,level:1,shield:0,priority:3,angle:0,recoil:0,flash:0},
    enemies:[],buildings:[],shots:[],hazards:[],drops:[],fx:[],weapons:[{type:first,level:1,evolved:false,cd:0}],passives:[],banned:[],
    scrap:config.startScrap+(mods.startScrap||0),gold:0,cores:mods.startCore||0,level:1,xp:0,power:0,used:0,blackout:0,guard:0,
    stats:{damage:{},spent:0,built:0,lost:0,kills:0,bosses:0,earned:0,evolutions:[],bossIds:[],offered:{},baseByWave:[],bossTimes:[],firstLevel:0,firstEvo:0},
    rerolls:3+(mods.rerolls||0),bans:2+(mods.bans||0),revives:0,earnedBadges:[],usedTypes:[],cards:[],event:-1,bonus:-1,
    steps:0,slowmo:0,hitAt:-10,comment:'start',commentAt:0,previousComment:-10}
  nextLine(s,'start')
  initMap(s)
  if(mods.wall){
    const money=s.scrap
    const b=build(s,0,-128,0)
    if(b){b.ready=0;b.invested=0;s.scrap=money;s.stats.spent=0;s.usedTypes.push(0)}
  }
  power(s)
  return s
}
export function say(s,event,force=false){
  if(!force&&s.time-s.commentAt<(s.comment===event?18:6))return
  nextLine(s,event)
  s.previousComment=s.commentAt
  s.comment=event
  s.commentAt=s.time
}
export function gain(s,n){
  s.scrap+=n
  s.stats.earned+=n
}
function addGold(s,n){s.gold+=Math.max(1,Math.round(n*reward(s.map,s.diff)))}
export function heal(s,n){
  const h=s.hero
  h.hp=Math.min(h.max,h.hp+n*(1+mod(s,'healing')))
  animate(s,'heal')
  fx(s,'heal',h.x,h.y,{r:48,life:.65})
  sound(s,'heal',h)
}
// Jede Entscheidung ist bis zur Annahme Teil des gespeicherten Zustands.
export const events=[
  ['Versorgungslieferung','Eine Kiste mit einem Kern und 100 Schrott landet am Kartenrand. Vor Wellenende abholen.','Kiste anfordern'],
  ['Wandernder Händler','Eine Feldration heilt 60 LP und liefert zwei Neuwürfe.','Ration kaufen',48],
  ['Schrottregen','Fünf Schrottpakete landen im Gelände. Sammle sie vor der nächsten Pause.','Koordinaten laden'],
  ['Defekter Generator','Repariere das Aggregat für dauerhaft 20 % mehr Stromproduktion.','Instand setzen',38],
  ['Verlassene Waffenkiste','Erhalte sofort eine zusätzliche Ausrüstungswahl.','Kiste öffnen',25],
  ['Goldener Gegner','Besiege einen zusätzlichen goldenen Elitejäger für sechs Dosen.','Fährte legen'],
  ['Rettung eines Mechanikers','Schicke Hilfe. Dafür repariert er alle Gebäude und stärkt den Kern um 160 LP.','Rettung bezahlen',54],
  ['Temporärer Stromausfall','Verkaufe den Strom für 100 Schrott. Elektrische Anlagen fallen 12 Sekunden aus.','Einspeisen'],
  ['Verstärkung durch Verbündete','Ein Begleitschiff beschiesst die Gegner der nächsten Welle.','Hilfe rufen',28],
  ['Beschädigter Satellit','Birg einen Evolutionskern aus den Trümmern.','Kern bergen',84],
  ['Seltene Forschungsdaten','Tausche Schrott gegen vier goldene Dosen.','Daten kaufen',40],
  ['Mysteriöse Lieferung','Erhalte entweder einen Kern, 100 Schrott oder eine Vollheilung samt zwei Neuwürfen.','Siegel brechen',24],
  ['Elitejagd','Drei zusätzliche Elitegegner. Für jeden Abschuss gibt es zwei Dosen.','Jagd beginnen'],
  ['Verteidigungsbonus','Alle Gebäude erleiden eine Welle lang 35 % weniger Schaden.','Verstärken',24],
  ['Doppeltes Ressourcenereignis','Verdopple Schrott und Erfahrung aus Beute. Zwei weitere Sprinter greifen an.','Risiko eingehen']
]
export function eventCost(s){return Math.ceil((events[s.event]?.[3]||0)*(1-clamp(mod(s,'discount'),0,.6)))}
function supplies(s,n,value,extra){
  for(let i=0;i<n;i++){
    let a=rand(s)*6.283,x,y
    for(let k=0;k<64;k++,a+=.37){
      const r=extra?440:280
      x=Math.cos(a)*r;y=Math.sin(a)*r
      if(!solid(s,x,y))break
    }
    s.drops.push({kind:'crate',x,y,value,extra})
  }
}
export function decide(s,yes){
  if(s.phase!=='event')return false
  const price=eventCost(s)
  if(yes && s.scrap<price)return false
  s.phase='build'
  if(!yes){gain(s,12);return true}
  s.scrap-=price
  s.bonus=s.event
  switch(s.event){
    case 0:supplies(s,1,100,true);break
    case 1:heal(s,60);s.rerolls+=2;break
    case 2:supplies(s,5,28,false);break
    case 3:s.mods.energy=mod(s,'energy')+.2;power(s);break
    case 4:s.xp+=nextXP(s);levelUp(s);break
    case 6:for(const b of s.buildings)b.hp=b.max
      s.core.hp=Math.min(s.core.max,s.core.hp+160);break
    case 7:gain(s,100);s.blackout=12;power(s);break
    case 9:s.cores++;break
    case 10:addGold(s,4);break
    case 11:{const n=rand(s);if(n<.33)s.cores++;else if(n<.67)gain(s,100);else{heal(s,999);s.rerolls+=2}break}
    case 13:s.guard=.35;break
  }
  return true
}
export function launch(s){
  if(s.phase!=='build')return
  s.phase='fight';s.elapsed=0;s.countdown=0
  s.fieldKits=0;s.nextKit=0
  for(const b of s.buildings)if(b.type===salvageType)resetPickup(b,s.wave)
  startWave(s)
  if(s.wave>1)say(s,'wave')
  sound(s,'wave',s.core)
  if([5,12,14].includes(s.bonus)){
    for(let i=0;i<({5:1,12:3,14:2})[s.bonus];i++){
      const x=s.hero.x>0?-560:560
      const e=spawn(s,s.bonus===5?23:s.bonus===12?3:1,x,180*i-180,s.bonus!==14)
      if(e)e.bounty=s.bonus===5?6:s.bonus===12?2:0
    }
  }
}
function next(s){
  s.wave++
  s.countdown=config.intermission
  s.phase='build'
  s.bonus=-1
  s.guard=s.blackout=0
  s.elapsed=0
  if(s.wave%3===0){
    s.event=(Math.floor(s.wave/3)-1+s.map*3)%events.length
    s.phase='event'
    sound(s,'event',s.core)
  }
}
export function endless(s){if(s.phase==='win')next(s)}
function finish(s){
  s.completed=s.wave
  s.stats.baseByWave.push(Math.round(s.core.hp))
  s.hazards.length=0
  s.shots.length=0
  s.drops.length=0
  gain(s,42+mod(s,'salvage')+Math.min(22,s.wave))
  addGold(s,s.wave%5===0?4:1)
  heal(s,6)
  if(s.wave===50){
    s.phase='win'
    animate(s,'win',4)
    say(s,'win',true)
    sound(s,'win',s.hero)
  }else next(s)
}
function cards(s){
  s.cards=offers(s)
  for(const c of s.cards){
    const k=c.kind+':'+c.type
    s.stats.offered[k]=(s.stats.offered[k]||0)+1
  }
}
export function levelUp(s){
  if(s.xp<nextXP(s)||!['fight','build'].includes(s.phase))return
  s.xp-=nextXP(s)
  s.level++
  s.stats.firstLevel||=s.time
  cards(s)
  if(!s.cards.length){gain(s,30);return}
  s.resume=s.phase
  s.phase='choice'
  animate(s,'level',.7)
  sound(s,'level',s.hero)
  fx(s,'level',s.hero.x,s.hero.y,{r:75,life:.7,color:'#ffd569'})
}
export function choose(s,i,mode='pick'){
  if(s.phase!=='choice')return false
  // Bei älteren Speicherständen ist nur die offene Auswahl hinterlegt.
  s.lastOffers??=s.cards.map(c=>c.kind+':'+c.type)
  const c=s.cards[i]
  if(mode==='roll'&&s.rerolls>0){s.rerolls--;cards(s);return true}
  if(mode==='ban'&&s.bans>0&&c){
    s.bans--
    s.banned.push(c.kind+':'+c.type)
    cards(s)
    if(s.cards.length)return true
  }else if(mode==='skip')gain(s,18)
  else if(mode==='pick'&&c){
    take(s,c)
    if(c.kind==='evo'){
      s.stats.firstEvo||=s.time
      s.evolution={type:c.type,time:s.time}
      say(s,'evo',true)
    }else{
      if(c.kind==='weapon')animate(s,'swap')
      if(c.rarity>=2){say(s,c.rarity===4?'legend':'rare',true);sound(s,c.rarity===4?'legend':'rare',s.hero)}
      else if(c.kind==='weapon')say(s,'weapon')
    }
  }else return false
  s.phase=s.resume
  s.cards=[]
  levelUp(s)
  return true
}
function solid(s,x,y){
  if(x*x+y*y<(s.core.r+14)**2||blocked(s,x,y,14))return true
  for(const b of s.buildings)if(b.hp>0&&b.type!==1&&(b.x-x)**2+(b.y-y)**2<(b.r+15)**2)return true
  return false
}
export function action(s,kind,x=0,y=0){
  const h=s.hero
  if(s.phase!=='fight')return
  const dir=x||y?Math.atan2(y,x):h.angle
  if(kind==='dodge'&&!h.dodge){
    h.dash=.22*(1+mod(s,'dash'));h.dashDir=dir;h.invuln=h.dash+.12
    h.dodge=2.8*Math.max(.35,1-mod(s,'dodge'))
    animate(s,'dodge',h.dash)
    sound(s,'dodge',h)
  }
  if(kind!=='skill'||h.cool)return
  h.cool=[16,17,19,20][s.char]*Math.max(.4,1-mod(s,'skill'))
  h.special=[3,6,2,8][s.char]*(1+mod(s,'duration'))
  animate(s,'skill',.75)
  sound(s,'skill',h,s.char)
  fx(s,'ring',h.x,h.y,{r:90,life:.62,color:'#ffd163'})
  if(s.char===0){h.dash=.4;h.dashDir=dir;h.invuln=.55}
  if(s.char===2){
    h.marks=near(s,h.x,h.y,690).sort((a,b)=>((b.boss!=null)*1e6+b.hp)-((a.boss!=null)*1e6+a.hp)).slice(0,6+Math.round(mod(s,'duration')*8)).map(e=>{e.marked=3;return e.id})
    h.markTick=0
  }
}
function move(s,input,dt){
  const h=s.hero
  for(const k of ['animTime','invuln','cool','special','dodge','dash','slow','flash','recoil'])h[k]=Math.max(0,h[k]-dt)
  s.core.recoil=Math.max(0,s.core.recoil-dt)
  s.core.flash=Math.max(0,s.core.flash-dt)
  if(h.hp<h.max)h.hp=Math.min(h.max,h.hp+dt*mod(s,'regen')*(1+mod(s,'healing')))
  if(h.shield<h.maxShield&&s.time-(h.lastHit||0)>3)h.shield=Math.min(h.maxShield,h.shield+dt*(1+mod(s,'shieldRegen')))
  if(input.skill)action(s,'skill',input.x,input.y)
  if(input.dodge)action(s,'dodge',input.x,input.y)
  const x=input.x||0,y=input.y||0,scale=speed(s)*(h.slow>0?.53:1)/Math.max(1,Math.hypot(x,y))
  const alpha=Math.min(1,dt*17*(1+mod(s,'acceleration')))
  h.vx+=(x*scale-h.vx)*alpha;h.vy+=(y*scale-h.vy)*alpha
  const dx=h.dash?Math.cos(h.dashDir)*620:h.vx,dy=h.dash?Math.sin(h.dashDir)*620:h.vy
  h.moving=Math.abs(dx)+Math.abs(dy)>6
  if(h.moving){
    const ox=h.x,oy=h.y
    const nx=clamp(ox+dx*dt,-970,970),ny=clamp(oy+dy*dt,-970,970)
    if(nx!==ox&&!solid(s,nx,oy))h.x=nx
    else h.vx=0
    if(ny!==oy&&!solid(s,h.x,ny))h.y=ny
    else h.vy=0
    h.moving=Math.abs(h.x-ox)+Math.abs(h.y-oy)>6*dt
    if(h.moving){
      h.moveAngle=Math.atan2(h.y-oy,h.x-ox)
      s.steps-=dt
      if(s.steps<=0){sound(s,'step',h,s.map);s.steps=.31}
    }
  }
  if(!h.animTime)h.anim=h.moving?Math.hypot(dx,dy)>150?'run':'walk':'idle'
  if(s.char===0&&h.dash&&h.special)for(const e of near(s,h.x,h.y,75)){
    if(e.boss==null){
      const nx=clamp(e.x+Math.cos(h.dashDir)*14,-970,970),ny=clamp(e.y+Math.sin(h.dashDir)*14,-970,970)
      if(e.flying||e.underground||!terrainBlocked(s.map,nx,ny,e.r)){e.x=nx;e.y=ny}
    }
    strike(s,e,12+s.wave*1.5,'skill',h)
  }
  if(h.marks?.length && (h.markTick-=dt)<=0){
    h.markTick=.14
    const e=s.enemies.find(e=>e.id===h.marks[0]);h.marks.shift()
    if(e){
      strike(s,e,105+9*s.wave,'skill',h)
      fx(s,'beam',h.x,h.y,{x2:e.x,y2:e.y,life:.18,color:'#ffe888'})
      sound(s,'weapon',h,4)
    }
  }
}
function pickup(s,d,autoCollect){
  if(d.kind==='xp')s.xp+=d.value
  else if(d.kind==='gold')addGold(s,d.value)
  else{
    gain(s,d.value)
    if(d.extra)s.cores++
    const chance=mod(s,'scrapChance')
    if(!autoCollect&&d.kind==='scrap'&&d.value>0&&chance>0&&rand(s)<chance){
      gain(s,1)
      fx(s,'text',s.hero.x,s.hero.y-52,{color:'#ffac4f',text:'Nachlese +1 S',life:.8})
    }
  }
  // Nur im Feld gesammelter Schrott heilt. Am Wellenende eingesammelte
  // Reste, Einkauf, Gebäudeproduktion und Kisten lösen keine Heilung aus.
  const h=s.hero,rule=fieldRules
  if(!autoCollect&&d.kind==='scrap'&&d.value>0&&h.hp<h.max&&
    (s.fieldKits||0)<rule.max&&s.time>=(s.nextKit||0)&&dist(h,s.core)>=rule.lootRadius){
    s.fieldKits=(s.fieldKits||0)+1
    s.nextKit=s.time+rule.delay
    const before=h.hp
    heal(s,rule.heal)
    fx(s,'text',h.x,h.y-30,{color:'#90f7b5',text:'Bergung +'+Math.ceil(h.hp-before),life:1})
  }
  sound(s,d.kind,d)
  if(!s.hero.animTime)animate(s,'collect',.16)
}
// Zuerst haben die Spielfigur und ihr Magnet Zugriff. Jede Station entnimmt
// ihre Pakete sofort, damit überlappende Radien denselben Fund nie verdoppeln.
function collectNearby(s,dt){
  for(const b of s.buildings){
    if(b.type!==salvageType||!b.powered||b.disabled>0||b.hp<=0||b.ready>0)continue
    if(b.wave!==s.wave)resetPickup(b,s.wave)
    b.service-=dt
    if(b.service>1e-9)continue
    const {period,capacity}=pickupStats(b.level)
    b.service=Math.min(period,b.service+period)
    if(!s.drops.length)continue
    const rr=b.range*b.range,within=d=>(d.x-b.x)**2+(d.y-b.y)**2
    const found=s.drops.filter(d=>!d.pulling&&d.value>0&&
      (d.kind==='scrap'||d.kind==='xp')&&within(d)<=rr)
    if(!found.length)continue
    found.sort((a,c)=>Number(c.kind==='scrap')-Number(a.kind==='scrap')||c.value-a.value||within(a)-within(c))
    let scrap=0,xp=0
    for(const d of found.slice(0,capacity)){
      s.drops.splice(s.drops.indexOf(d),1)
      if(d.kind==='scrap')scrap+=d.value
      else xp+=d.value
      b.picked++
      fx(s,'beam',d.x,d.y,{x2:b.x,y2:b.y,r:2,life:.32,salvage:true,type:b.level,
        color:d.kind==='scrap'?'#ffac4f':'#55c7ff'})
    }
    gain(s,scrap);s.xp+=xp
    b.pickedScrap+=scrap;b.pickedXP+=xp;b.recoil=.32
    const text=[scrap&&'+'+scrap+' S',xp&&'+'+xp+' EP'].filter(Boolean).join(' · ')
    fx(s,'text',b.x,b.y-54,{text,life:.9,color:scrap?'#ffac4f':'#55c7ff'})
    sound(s,scrap?'scrap':'xp',b)
  }
}
function drop(s,e,kind,value){
  if(!value)return
  const old=s.drops.length>60?s.drops.find(d=>d.kind===kind&&(s.drops.length>130||dist(e,d)<95)):null
  if(old)old.value+=value
  else s.drops.push({x:e.x+(kind==='xp'?-8:8),y:e.y,kind,value})
}
function reap(s){
  for(let i=s.enemies.length-1;i>=0;i--){
    const e=s.enemies[i]
    if(e.hp>0)continue
    s.enemies.splice(i,1)
    fx(s,'death',e.x,e.y,{type:e.type,boss:e.boss,r:e.r,life:.53})
    sound(s,'death',e,e.type)
    if(e.part||e.summoned)continue
    s.stats.kills++
    if(e.bounty)addGold(s,e.bounty)
    const mult=(s.diff===0?1.3:1)*(s.bonus===14?2:1)
    drop(s,e,'xp',Math.ceil(e.xp*(1+mod(s,'xp'))*mult))
    drop(s,e,'scrap',Math.round(e.scrap*(1+mod(s,'scrap'))*mult))
    if(e.elite&&rand(s)<.18)drop(s,e,'gold',1)
    if(e.boss!=null){
      s.stats.bosses++
      s.stats.bossIds.push(e.boss)
      s.stats.bossTimes.push(s.elapsed-(s.bossAt||0))
      s.cores++
      addGold(s,4+mod(s,'dividend'))
      s.slowmo=.55
      sound(s,'victory',e)
      say(s,'bossDown',true)
      fx(s,'blast',e.x,e.y,{r:165,life:1.1,color:'#ffc14d'})
    }
  }
  for(let i=s.buildings.length-1;i>=0;i--){
    const b=s.buildings[i]
    if(b.hp>0)continue
    s.stats.lost++;s.buildings.splice(i,1)
    fx(s,'blast',b.x,b.y,{r:55,life:.65});sound(s,'destroy',b);say(s,'destroy')
    power(s)
  }
}
export function tick(s,input={},dt=DT){
  if(s.phase!=='fight'&&s.phase!=='build')return
  s.time+=dt
  s.slowmo=Math.max(0,s.slowmo-dt)
  for(let i=s.fx.length-1;i>=0;i--)if((s.fx[i].life-=dt)<=0)s.fx.splice(i,1)
  indexEnemies(s)
  move(s,input,dt)
  if(s.phase==='build'){
    combat(s,dt)
    if((s.countdown-=dt)<=0||input.skip)launch(s)
    return
  }
  s.elapsed+=dt;s.blackout=Math.max(0,s.blackout-dt)
  combat(s,dt)
  if(s.bonus===8&&s.enemies.length&&s.time>=(s.allyAt||0)){
    const e=s.enemies.find(a=>a.hp>0&&!a.hidden&&!a.underground)
    if(e){
    strike(s,e,50+s.wave*2,'skill',s.core)
    fx(s,'beam',e.x-170,e.y-280,{x2:e.x,y2:e.y,color:'#88ffe4'})
    s.allyAt=s.time+.6
    }
  }
  const clear=director(s,dt)
  if(s.phase==='loss'){say(s,'loss',true);sound(s,'loss',s.hero);return}
  if(s.wave%10===0&&s.bossWave!==s.wave&&s.enemies.some(e=>e.boss!=null)){
    s.bossWave=s.wave;s.bossAt=s.elapsed;say(s,'boss',true)
  }
  reap(s)
  if(s.core.hp<s.core.max*.35)say(s,'core')
  else if(s.hero.hp<s.hero.max*.3)say(s,'low')
  const r=config.dropRadius*(1+mod(s,'magnet')),pull=650*(1+mod(s,'pullSpeed'))
  for(let i=s.drops.length-1;i>=0;i--){
    const d=s.drops[i],l=dist(s.hero,d)
    if(l<22||clear&&d.kind!=='crate'){pickup(s,d,clear);s.drops.splice(i,1)}
    else if(l<(d.kind==='crate'?75:r)||d.pulling){
      d.pulling=true
      const f=Math.min(1,dt*pull/l)
      d.x+=(s.hero.x-d.x)*f;d.y+=(s.hero.y-d.y)*f
    }
  }
  if(!clear)collectNearby(s,dt)
  levelUp(s)
  if(clear&&s.phase==='fight')finish(s)
}