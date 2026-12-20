import {profile,research,achievements,crew} from './progress.js'
import {maps} from './maps.js'
import {situations} from './voice.js'
import {passives,weapons} from './arsenal.js'
import {buildings,salvageType,pickupStats} from './fortress.js'

export const key='nassfutter.the-last-can.v2',backup=key+'.backup'
const check=(ok,section='Daten')=>{if(!ok)throw Error('Ungültiger Spielstand · '+section)}
const int=(v,n=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(v)&&v>=0&&v<n
const num=Number.isFinite
const pos=v=>num(v)&&v>=0
const plain=v=>!!v&&typeof v==='object'&&!Array.isArray(v)
const list=(v,n)=>Array.isArray(v)&&v.length<=n
const bool=v=>typeof v==='boolean'
const text=v=>typeof v==='string'
const words=s=>s.split(/\s+/).filter(Boolean)
const source=k=>k==='core'||k==='skill'||text(k)&&/^[wb](?:0|[1-9][0-9]*)$/.test(k)&&
  int(+k.slice(1),k[0]==='w'?weapons.length:buildings.length)
const option=k=>text(k)&&/^(weapon|passive|evo):(0|[1-9][0-9]?)$/.test(k)&&
  +k.split(':')[1]<(k.startsWith('passive:')?passives.length:weapons.length)
function indices(a,n,max=n){
  check(list(a,max)&&a.every(i=>int(i,n))&&new Set(a).size===a.length,'Freischaltungen')
}
function damage(table){
  check(plain(table)&&Object.entries(table).every(([k,v])=>source(k)&&pos(v)),'Schaden')
}

// Erlaubte Zahlenfelder, optionale Zahlen, optionale Schalter und separat
// geprüfte Inhalte. Jede unbekannte Tabelle wird vor der ersten Bildausgabe
// abgewiesen, auch wenn sie tief in einem Projektil oder einer Salve steckt.
function schema(name,required,optional='',flags='',other=''){
  const needs=words(required), numbers=new Set(needs.concat(words(optional)))
  const switches=new Set(words(flags)), rest=new Set(words(other))
  return obj=>{
    check(plain(obj)&&needs.every(k=>num(obj[k])),name)
    for(const [k,v] of Object.entries(obj)){
      check(numbers.has(k)?num(v):switches.has(k)?bool(v):rest.has(k),name+' · '+k)
    }
  }
}
const defaults=profile()
const top=new Set(Object.keys(defaults))
const limits={maps:6,chars:4,weapons:weapons.length,structures:buildings.length,evos:weapons.length,badges:achievements.length,cleared:6,winners:4,difficulties:5,nodes:research.length,bossIds:10}
const switches=words('auto weather flash shake numbers particles large contrast left captions')
const volume=words('master music weapons effects enemies characters ambient ui')
function settings(obj){
  check(plain(obj),'Einstellungen')
  for(const [k,v] of Object.entries(obj)){
    if(switches.includes(k))check(bool(v),'Schalter')
    else if(k==='quality')check(['auto','low','medium','high','ultra'].includes(v),'Grafik')
    else if(k==='size')check(num(v)&&v>=.8&&v<=1.4,'Steuergrösse')
    else if(k==='opacity')check(num(v)&&v>=.3&&v<=1,'Deckkraft')
    else check(volume.includes(k)&&pos(v)&&v<=1,'Lautstärke')
  }
}
const ledger=schema('Buchung','gold kills bosses built scrap seconds','','closed won','id damage')
const stats=schema('Statistik','spent built lost kills bosses earned firstLevel firstEvo','','','damage evolutions bossIds offered baseByWave bossTimes')
function accounting(p){
  const b=p.ledger,s=p.run
  check(plain(b),'Buchung')
  if(!s&&!Object.keys(b).length)return
  ledger(b);damage(b.damage)
  check(text(b.id)&&b.id.length>0&&b.closed===(s===null),'Einsatznummer')
  for(const k of ['gold','kills','bosses','built','scrap','seconds'])check(pos(b[k]),'Buchung')
  if(!s)return
  const a=s.stats
  stats(a);damage(a.damage)
  check(Object.entries(a).every(([,v])=>typeof v!=='number'||pos(v)),'Statistik')
  check(b.id===s.id&&b.gold===s.gold&&b.seconds===s.time&&b.kills===a.kills&&
    b.bosses===a.bosses&&b.built===a.built&&b.scrap===a.earned&&!!b.won===(s.completed>=50),'Doppelbuchung')
  check(Object.keys(b.damage).length===Object.keys(a.damage).length&&
    Object.entries(a.damage).every(([k,v])=>b.damage[k]===v),'Schadensbuchung')
  check(plain(a.offered)&&Object.entries(a.offered).every(([k,v])=>option(k)&&int(v)),'Kartenstatistik')
  indices(a.evolutions,24,6)
  check(list(a.bossIds,100000)&&a.bossIds.every(i=>int(i,10))&&list(a.bossTimes,100000)&&a.bossTimes.every(pos),'Bossstatistik')
  check(list(a.baseByWave,100000)&&a.baseByWave.every(pos),'Kernstatistik')
}

const runFields=schema('Einsatz',
  'seed char map diff time elapsed wave countdown completed uid scrap gold cores level xp power used blackout guard rerolls bans revives event bonus steps slowmo hitAt commentAt previousComment mapPower mapClock mapRevision portal radar',
  'battleBonus dashBuff bossAt bossWave allyAt warningLeft fieldKits nextKit dryOffers','debug silent accounted auto blizzard',
  'id phase resume aim comment threat attacker mapWarning mods hero core enemies buildings shots hazards drops fx weapons passives banned lastOffers stats earnedBadges usedTypes plan cards director props evolution drones radioTurns')
const unit='id x y r hp max shield angle'
const gunFields='ammo burst focus lock spin napalm'
const actor=schema('Figur',unit+' maxShield moveAngle invuln special dash cool dodge priority recoil animTime vx vy slow flash',
  'weapon markTick lastHit dashDir squadCd reloadTime','moving evolved','anim marks')
const fort=schema('Kern',unit+' level priority recoil flash','invested cd lastHit range '+gunFields)
const structure=schema('Gebäude',unit+' type invested level priority cd ready disabled damage range recoil need',
  'lastHit flash service wave deliveries picked pickedScrap pickedXP '+gunFields,'powered')
const weapon=schema('Waffe','type level cd','bonus '+gunFields,'evolved')
const passive=schema('Ausrüstung','type level')
const drone=schema('Drohne','type x y angle','','evolved')
const evolution=schema('Evolution','type time')
const card=schema('Karte','type rarity','','','kind name desc before after hint')
const modKeys=new Set([...research,...passives].map(q=>q.key).concat(crew.flatMap(c=>Object.keys(c.mods))))
function equipment(s){
  check(plain(s.mods)&&Object.entries(s.mods).every(([k,v])=>modKeys.has(k)&&num(v)&&v>=-.25&&v<=(k==='energy'?1000:150)),'Effekte')
  for(const k of ['droneCount','bolts','projectiles','shards','pierce'])check(s.mods[k]===undefined||int(s.mods[k],20),'Anzahl')
  check(list(s.weapons,6)&&s.weapons.length>0&&list(s.passives,6),'Inventar')
  for(const w of s.weapons){
    weapon(w)
    check(int(w.type,24)&&int(w.level,9)&&w.level>0&&bool(w.evolved)&&(!w.evolved||w.level===8),'Waffe')
  }
  for(const a of s.passives){
    passive(a)
    check(int(a.type,passives.length)&&int(a.level,passives[a.type].max+1)&&a.level>0,'Ausrüstung')
  }
  indices(s.weapons.map(w=>w.type),24,6)
  indices(s.passives.map(a=>a.type),passives.length,6)
  indices(s.earnedBadges,achievements.length)
  indices(s.usedTypes,buildings.length)
  indices(s.plan,24,6)
  if(s.evolution!==undefined){evolution(s.evolution);check(int(s.evolution.type,24))}
  if(s.drones!==undefined){
    check(list(s.drones,600))
    for(const a of s.drones){drone(a);check(a.type===18||a.type===19)}
  }
  check(list(s.banned,128)&&s.banned.every(option)&&list(s.cards,4),'Auswahl')
  if(s.lastOffers!==undefined)check(list(s.lastOffers,4)&&s.lastOffers.every(option),'Letzte Auswahl')
  if(s.resume!==undefined)check(['build','fight'].includes(s.resume),'Fortsetzung')
  check(s.phase==='choice'?s.cards.length>0&&!!s.resume:s.cards.length===0,'Auswahl')
  for(const c of s.cards){
    card(c)
    check(int(c.type)&&int(c.rarity,5)&&text(c.kind)&&option(c.kind+':'+c.type)&&
      [c.name,c.desc,c.before,c.after,c.hint].every(text),'Karteninhalt')
  }
}

const flow=schema('Wellenleitung','time budget spent duration total remaining trait nextWeather weatherCount swapAt','','push','modifier boss queue')
const order=schema('Aufmarsch','type lane at','price','elite','boss')
const prop=schema('Gelände','x y r angle scale','hp max','open','kind')
function landscape(s){
  const m=maps[s.map]
  check(int(s.portal,8)&&s.portal>=4&&list(s.props,m.props.length)&&s.props.length===m.props.length,'Karte')
  for(const [i,a] of s.props.entries()){
    prop(a)
    const base=m.props[i]
    check(['kind','x','y','r','scale','angle','max'].every(k=>base[k]===a[k])&&
      (base.max?pos(a.hp)&&a.hp<=base.max:a.hp===undefined),'Kartenobjekt')
  }
  const d=s.director
  if(d===undefined){
    check(s.phase!=='fight'&&!(s.phase==='choice'&&s.resume==='fight'),'Wellenleitung')
    return
  }
  flow(d)
  check(text(d.modifier)&&pos(d.time)&&d.duration>0&&(d.boss===null||int(d.boss,10))&&
    list(d.queue,322)&&d.queue.length===d.total&&int(d.remaining,d.total+1),'Aufmarsch')
  const cursor=d.total-d.remaining
  let last=-1
  for(const [i,q] of d.queue.entries()){
    order(q)
    check(int(q.type,24)&&bool(q.elite)&&int(q.lane,m.spawns.length)&&
      (q.boss===null||int(q.boss,10))&&pos(q.at)&&q.at<=d.duration+1&&q.at>=last,'Aufmarsch')
    check(i<cursor?q.at<=d.time:d.time===0||s.enemies.length>=1200||q.at>d.time,'Wellenstand')
    last=q.at
  }
}

const enemy=schema('Angreifer',unit+' type damage speed range xp scrap age phase flash slow freeze burn poison marked stun dot armor front rear cd windup cycle support buff check stuck detour',
  'bestRadius anchorX anchorY parent offset bounty burnDmg poisonDmg burnOwner poisonOwner lastCycle revealedUntil brood parts turret',
  'elite hidden underground flying summoned jumped overheat','name boss part volley relocate cover burnSource poisonSource')
const volley=schema('Salve','count spread velocity damage dir','','','kind')
const point=schema('Ziel','x y')
const shot=schema('Geschoss','x y angle type damage life maxLife r z next owner',
  'tx ty ox oy speed left target orbit','evolved returning child','kind source hits color')
const warning=schema('Gefahrenzone','x y r time maxTime damage owner','vx vy x2 y2 disable persist tick grid',
  'projectile active channel terrain air','kind cause color')
const drop=schema('Beute','x y value','','pulling extra','kind')
const effect=schema('Effekt','x y life maxLife','r x2 y2 type angle owner burst originX originY','crit evolved hand salvage','boss kind text color source')
const ink=v=>text(v)&&/^#[a-f0-9]{3,8}$/i.test(v)
const location=a=>Math.abs(a.x)<=10000&&Math.abs(a.y)<=10000
const moving=words('bullet rocket arrow plasma boomerang ice')
const arcs=words('vial mortar grenade')
const fields=words('saw gas gravity quake fire mine orbital')
function projectiles(s){
  check(list(s.shots,600)&&list(s.hazards,384)&&list(s.drops,512)&&list(s.fx,280),'Aktive Objekte')
  for(const a of s.shots){
    shot(a)
    check(location(a)&&int(a.type,24)&&source(a.source)&&ink(a.color)&&a.life>0&&a.maxLife>0&&a.r>0,'Geschoss')
    if(a.hits!==undefined)check(list(a.hits,1500)&&a.hits.every(id=>int(id)),'Treffer')
    if(moving.includes(a.kind))check(a.speed>0&&num(a.left)&&Array.isArray(a.hits),'Flugbahn')
    else if(arcs.includes(a.kind))check([a.tx,a.ty,a.ox,a.oy].every(num),'Flugbahn')
    else check(fields.includes(a.kind)&&(a.kind!=='saw'||num(a.orbit)),'Feld')
  }
  for(const h of s.hazards){
    warning(h)
    check(location(h)&&text(h.kind)&&text(h.cause)&&ink(h.color)&&bool(h.active)&&bool(h.projectile)&&
      h.time>0&&h.maxTime>0&&h.r>0&&h.r<=1000,'Gefahrenzone')
    if(h.projectile)check(num(h.vx)&&num(h.vy),'Flugbahn')
    if(h.x2!==undefined||h.y2!==undefined||h.kind==='Ramme'){
      check(num(h.x2)&&num(h.y2)&&Math.abs(h.x2)<5000&&Math.abs(h.y2)<5000,'Angriffslinie')
    }
  }
  for(const a of s.drops){
    drop(a);check(location(a)&&['xp','scrap','gold','crate'].includes(a.kind)&&pos(a.value),'Beute')
  }
  for(const a of s.fx){
    effect(a)
    if(a.source!==undefined)check(source(a.source),'Effektquelle')
    if(a.salvage)check(a.kind==='beam'&&int(a.type,5)&&a.type>0&&num(a.x2)&&num(a.y2),'Bergungsstrahl')
    if(a.kind==='shot'&&a.type!==undefined)check(int(a.type,24),'Mündungsfeuer')
    check(location(a)&&text(a.kind)&&a.life>0&&a.maxLife>0&&(a.text===undefined||text(a.text))&&
      (a.color===undefined||ink(a.color))&&(a.boss==null||int(a.boss,10)),'Effekt')
  }
}
function actors(s){
  actor(s.hero);fort(s.core)
  const h=s.hero
  check(h.id===-1&&s.core.id===0&&h.r===15&&s.core.r===63&&s.core.level>0&&int(s.core.level,6)&&
    text(h.anim)&&bool(h.moving)&&int(h.priority,5)&&(h.weapon===undefined||int(h.weapon,24)),'Figur')
  if(h.marks!==undefined)check(list(h.marks,32)&&h.marks.every(i=>int(i))&&num(h.markTick),'Markierung')
  if(h.dash>0)check(num(h.dashDir),'Ausweichen')
  check(list(s.enemies,1200)&&list(s.buildings,320),'Einheiten')
  const ids=new Set()
  for(const a of [h,s.core,...s.buildings,...s.enemies]){
    check(plain(a)&&location(a)&&a.r>0&&a.r<128&&a.hp>0&&a.max>0&&a.hp<=a.max+.001&&pos(a.shield)&&
      (a===h||int(a.id,s.uid))&&!ids.has(a.id),'Einheit')
    ids.add(a.id)
  }
  for(const b of s.buildings){
    structure(b)
    check(int(b.type,buildings.length)&&int(b.level,5)&&b.level>0&&int(b.priority,5)&&bool(b.powered),'Gebäude')
    if(b.type===salvageType){
      check(int(b.wave)&&b.wave>0&&b.wave<=s.wave&&pos(b.service)&&b.service<=pickupStats(b.level).period+1e-6&&
        int(b.picked)&&int(b.pickedScrap)&&int(b.pickedXP)&&b.picked<=b.pickedScrap+b.pickedXP,'Bergungsstation')
    }
  }
  for(const e of s.enemies){
    enemy(e)
    check(int(e.type,24)&&(e.boss===null||int(e.boss,10))&&text(e.name)&&int(e.phase,4)&&e.phase>0,'Angreifer')
    if(e.part!==undefined)check(['wing','leg'].includes(e.part)&&int(e.parent)&&num(e.offset),'Bossmodul')
    if(e.volley!=null){
      volley(e.volley)
      check(text(e.volley.kind)&&int(e.volley.count,32)&&e.volley.count>0,'Salve')
    }
    if(e.cover!=null)check(int(e.cover,s.props.length),'Deckung')
    if(e.relocate!=null){point(e.relocate);check(location(e.relocate))}
    if(e.burnSource!==undefined)check(source(e.burnSource))
    if(e.poisonSource!==undefined)check(source(e.poisonSource))
  }
}
function validateRun(s){
  runFields(s)
  check(s.debug===false&&s.silent===false&&s.accounted===true,'Testmodus')
  check(int(s.char,4)&&int(s.map,6)&&int(s.diff,5)&&int(s.seed,2**32)&&int(s.wave)&&s.wave>=1,'Einsatz')
  check(['build','fight','choice','event','win'].includes(s.phase)&&
    (s.aim===null||num(s.aim))&&text(s.comment)&&text(s.mapWarning),'Spielphase')
  for(const k of ['threat','attacker'])if(s[k]!==undefined)check(text(s[k]))
  for(const k of ['time','elapsed','countdown'])check(pos(s[k]))
  for(const k of ['scrap','gold','xp','level','uid','completed','cores','rerolls','bans','revives'])check(int(s[k]),k)
  check(s.uid>0&&s.level>0&&int(s.bonus+1,16)&&int(s.event+1,16),'Einsatz')
  for(const k of ['fieldKits','dryOffers'])if(s[k]!==undefined)check(int(s[k],4),k)
  if(s.nextKit!==undefined)check(pos(s.nextKit),'Bergung')
  if(s.radioTurns!==undefined)check(Array.isArray(s.radioTurns)&&s.radioTurns.length===situations.length&&s.radioTurns.every(i=>int(i+1,4)),'Funksprüche')
  if(s.phase==='event')check(int(s.event,15))
  if(s.phase==='win')check(s.wave===50&&s.completed===50)
  landscape(s);equipment(s);actors(s);projectiles(s)
}

export function decode(raw){
  check(text(raw)&&raw.length<=5000000)
  let p=JSON.parse(raw,(k,v)=>{
    check(k.length<=80&&!Object.hasOwn(Object.prototype,k)&&k!=='prototype'&&!/[<>]/.test(k))
    if(text(v))check(v.length<=1024&&!/[<>\u0000-\u001f]/.test(v))
    if(typeof v==='number')check(num(v)&&Math.abs(v)<=Number.MAX_SAFE_INTEGER)
    return v
  })
  check(plain(p)&&[1,2].includes(p.version),'Version')
  // Das ältere Profil enthielt nur Fortschritt. Die beiden alten Feldnamen
  // nicht wieder in den nächsten Export übernehmen.
  if(p.version===1){
    const {cans,research:old,...common}=p
    check(p.run==null&&pos(p.gold??cans),'Migration')
    p={...profile(),...common,gold:p.gold??cans,nodes:p.nodes??old??[],version:2}
  }
  check(Object.keys(p).every(k=>top.has(k)),'Profil')
  for(const [k,n] of Object.entries(limits))indices(p[k],n)
  check(p.chars.includes(0)&&p.maps.includes(0))
  for(const k of ['records','personal'])check(Array.isArray(p[k])&&p[k].length===(k==='records'?6:4)&&p[k].every(i=>int(i)))
  for(const [k,v] of Object.entries(defaults))if(typeof v==='number')check(k==='seconds'?pos(p[k]):int(p[k]),k)
  settings(p.settings);damage(p.damage)
  if(p.run!==null)validateRun(p.run)
  accounting(p)
  return p
}
export function read(store){
  let warning=''
  for(const k of [key,backup]){
    try{
      const raw=(store||localStorage).getItem(k)
      if(raw!==null&&raw!==undefined)return {p:decode(raw),warning:k===backup?'Sicherung geladen.':warning}
    }catch{warning='Speicher nicht lesbar. Sichere deinen Fortschritt über den Export.'}
  }
  return {p:profile(),warning}
}
export function write(p,store){
  try{
    const db=store||localStorage
    const raw=JSON.stringify(p)
    decode(raw)
    const old=db.getItem(key)
    if(old===raw)return true
    if(old)try{decode(old);db.setItem(backup,old)}catch{/* Nur eine gültige ältere Fassung als Reserve verwenden. */}
    db.setItem(key,raw)
    return true
  }catch{return false}
}
export function reset(store){
  const p=profile()
  try{
    const db=store||localStorage
    db.setItem(key,JSON.stringify(p))
    db.removeItem(backup)
  }catch{return null}
  return p
}
