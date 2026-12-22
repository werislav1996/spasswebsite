import {wiederantritt} from './wiederantritt.mjs'
// Kampagne ausschliesslich mit Spielereingaben, einschliesslich Abbrechen und Wiederholen.
// Start: node fehldruck/tests/route.mjs [leise|direkt|erkunden|einsatz] [--plus|--friedlich]
import {difficulty,unsteady,delay,drift,measure} from './stufen.mjs'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {newGame,step,focus,objective} from '../mission.js'
import {desks,outcome,offered,endings} from '../story.js'
import {documents,found} from '../spuren.js'
import {spots} from '../layout.js'
import {dist,face,point,angle,clear,eyes,clamp,smokeFree} from '../space.js'
import {active} from '../combat.js'
import {current,makeGun} from '../weapons.js'
import {fitsSlot} from '../ausruestung.js'
import {rounds,compatible} from '../beute.js'
import {save as storeCheckpoint,load,restore} from '../save.js'

const inspect=process.env.POSTENPROBE?(await import('./anwesenheit.mjs')).beobachter:null
const plus=process.argv.includes('--plus'),friedlich=process.argv.includes('--friedlich')
assert(!plus||!friedlich)
function checkpoint(s){
 if(!plus){storeCheckpoint(s);return load()}
 // Den regulären Speicherplatz beim Prüfen der Neuen Ausgabe nie berühren.
 const restored=restore(JSON.stringify(s))
 assert(restored?.plus,'Neue Ausgabe+ am Kontrollpunkt '+s.checkpoint)
 assert.deepEqual(restored.startGuns,['mp','lever'])
 assert.deepEqual(restored.rules,['veteran'])
 return restored
}
const editionIndex=process.argv.indexOf('--edition')
const issue=editionIndex<0?null:process.argv[editionIndex+1]
if(editionIndex>=0)assert(['original','tour','foto','bund','ted'].includes(issue))
const outputIndex=process.argv.indexOf('--out')
const output=outputIndex<0?null:process.argv[outputIndex+1]
if(outputIndex>=0)assert(output&&['leise','direkt','erkunden','einsatz'].includes(process.argv[2]),'route.mjs direkt|leise|erkunden|einsatz --out datei.json')
const dt=1/120
const trace=(...args)=>{if(process.env.TRACE)console.log(...args)}
function play(quiet,explore=false,field=false){
  let lastTarget=-1,reactAt=0
  const recording={dt,difficulty,unsteady,route:field?'einsatz':explore?'erkunden':quiet?'leise':'direkt',inputs:[],events:[],points:[],decisions:[],issue}
  const posten=inspect?.('story',recording.route)
  let s=newGame(),ticks=0,checkpoints=[],ended=false,waitingForPress=false,used=[]
  if(plus){
    Object.assign(s,{plus:true,rules:['veteran'],startGuns:['mp','lever']})
    s.w.slots=[s.w.slots[0],...s.startGuns.map(makeGun)]
    recording.plus=true
  }
  if(friedlich)s.rules=['friedlich']
  s.difficulty=difficulty
  const combat={hostile:0,damage:0,bossShots:0,stamps:0,missed:0,broken:null}
  const where=q=>[q.x,q.y,q.z].map(n=>n.toFixed(2)).join('/')
  const note=()=>[s.t.toFixed(2),where(s.p),s.p.hp,objective(s)[0],s.mode,'#'+s.checkpoint].join(' · ')
  function fail(msg){
    console.error(note(),msg)
    console.error(s.enemies.filter(e=>active(s,e)).map(e=>[e.kind,e.hp,where(e),e.state,e.shield,e.goal&&where(e.goal)]))
    throw Error(msg)
  }
  function advance(input={}){
    let save=false
    posten?.start(s)
    const health=s.p.hp+s.p.armor
    if(output)recording.inputs.push(input)
    step(s,input,dt,e=>{
      if(e.type==='save')save=true
      if(output&&e.type==='hostile'&&e.attacker===24)recording.events.push({tick:ticks,type:'rifle'})
      if(e.type==='hostile'&&e.attacker!==undefined){
        combat.hostile++;if(e.attacker===24)combat.bossShots++
        trace(note(),'Gegenfeuer',e.attacker)
      }
      if(e.type==='sound'&&['alarm','radio','hurt'].includes(e.name))trace(note(),e.name,e.pos?.id,combat.damage)
      if(e.type==='say'&&e.key==='shield')combat.broken=+(s.t-s.bossAt).toFixed(2)
      if(e.type==='sound'&&['stamp','stampMiss','stampTable'].includes(e.name)&&
        (e.pos?.id===24||s.enemies.at(-1).slam===s.t)){combat.stamps++;if(e.name!=='stamp')combat.missed++}
      if(output&&['save','say','chapter','ending','kill','dead','hint','shot'].includes(e.type))
        recording.events.push({tick:ticks,type:e.type,id:e.id,key:e.key,target:e.target,boss:e.boss,head:e.head,press:e.press,special:e.special})
      if(e.type==='ending')ended=true
      if(e.type==='kill'||e.type==='hint'||e.type==='chapter')trace(note(),e.type,e.target??e.text??e.id)
    })
    posten?.end(s)
    combat.damage+=Math.max(0,health-s.p.hp-s.p.armor)
    if(output&&(ticks%30===0||save||input.use||ended)){
      const {x,y,z,yaw,pitch}=s.p
      recording.points.push({tick:ticks,x,y,z,yaw,pitch,stage:s.stage,mode:s.mode,focus:focus(s)?.key})
    }
    if(ticks++===0||save){
      const loaded=checkpoint(s)
      assert.equal(loaded?.checkpoint,s.checkpoint,'Kontrollpunkt '+s.checkpoint)
      assert.equal(loaded.t,s.t)
      wiederantritt(loaded)
      assert.deepEqual(loaded.w.slots,s.w.slots)
      assert.deepEqual(loaded.stats,s.stats)
      assert.deepEqual(loaded.flags,s.flags)
      assert.deepEqual(loaded.damage,s.damage);assert.deepEqual(loaded.marks,s.marks)
      assert.equal(loaded.dispatchLift,s.dispatchLift)
      assert.equal(loaded.enemies.length,25)
      assert(loaded.w.slots.every((g,j)=>!g||fitsSlot(g.id,j)))
      checkpoints.push(loaded.checkpoint)
      s=loaded
    }
    if(s.flags.swap&&!s.flags.bossDead&&ticks%36===0&&process.env.TRACE){
      const b=s.enemies.at(-1)
      trace(note(),'Boss',where(b),b.hp,b.yaw.toFixed(2),b.shield,b.visible,(b.wind-s.t).toFixed(2),b.state)
    }
    if(s.mode==='dead')fail('Gestorben')
    if(s.t>900)fail('Zeitlimit der Testfahrt')
  }
  function aim(target){
    const eye=eyes(s.p)
    return {dx:angle(face(eye,target)-s.p.yaw),dy:Math.atan2(target.y-eye.y,dist(eye,target))-s.p.pitch}
  }
  function enemy(){
    if(!s.flags.shot||s.flags.bossDead||s.transit||s.pose)return null
    let best=Infinity,q=null,index=-1
    for(const e of s.enemies)if(active(s,e)){
      const d=dist(s.p,e),boss=e.kind==='boss'
      if(boss&&waitingForPress&&e.hp<=115)continue
      // Auf Erkundung beim ersten Besuch des Hofs eine Meldung
      // und den angekündigten Schuss der Nachtwache ausspielen.
      if(explore&&!combat.hostile&&e.id===0&&s.t<6.5)continue
      // Nur diese Fahrt testet beide angekündigten Angriffe bis zum Kontakt.
      // Die drei übrigen dürfen jeden Treffer sofort ausnutzen.
      if(field&&boss&&(e.shield?(!combat.bossShots||!clear(s,eyes(s.p),eyes(e))||e.wind):!combat.stamps&&(e.wind||e.hp<=115)))continue
      if(d>32||d<.4)continue
      // Der hörbare Alarm hat auf dem leisen Weg Vorrang vor der nächsten Wache.
      const score=d+(boss?5:0)-(e.wind?6:0)-(quiet&&e.state==='report'?12:0)
      if(score>=best)continue
      const target={x:e.x,y:e.y+(e.shield?1.29:field?1.26:1.695),z:e.z}
      if(e.shield){
        const side=(e.shield[0]?-1:1)*(boss?.527:.46),ahead=boss?.7:.613
        target.x+=Math.cos(e.yaw)*side+Math.sin(e.yaw)*ahead
        target.z+=Math.sin(e.yaw)*side-Math.cos(e.yaw)*ahead
        target.y=e.y+(boss?1.472:1.275)
      }
      if(!clear(s,eyes(s.p),target)||!smokeFree(s,eyes(s.p),target))continue
      best=score;q=target;index=e.id
    }
    if((field||unsteady)&&index!==lastTarget){lastTarget=index;reactAt=s.t+(field?.33:0)+delay(s.t)}
    return q
  }
  function drive(dest,stealth=quiet&&s.stage<5){
    let walkTo=dest
    const p=s.p,g=current(s.w)
    const target=enemy()
    const i={crouch:p.crouch!==stealth}
    if(target){
      const a=aim(target),{dx,dy}=drift(a.dx,a.dy,s.t)
      i.dx=clamp(dx,-.074,.074);i.dy=clamp(dy,-.064,.064)
      i.aim=true
      if(s.t>reactAt&&s.t>1.89&&!s.w.reload&&s.t>=g.fireAt&&s.w.aim>.84&&Math.abs(dx)<.08&&Math.abs(dy)<.07)
        i.fire=i.pressed=true
    }else if(waitingForPress&&!dest&&!s.flags.bossDead){
      // Beim Locken verfolgen wir den Stempelträger mit dem Blick bis er an der Presse ist.
      const boss=s.enemies.at(-1)
      const {dx,dy}=aim({...boss,y:boss.y+1.22})
      i.dx=clamp(dx,-.074,.074);i.dy=clamp(dy,-.064,.064)
    }else if(dest){
      i.dx=clamp(angle(face(p,dest)-p.yaw),-.061,.061)
      i.dy=clamp(-p.pitch,-.046,.046)
      i.sprint=!quiet&&!explore
    }
    if((g.mag===0||!target&&g.mag<7)&&!s.w.reload&&!s.pose)i.reload=true
    if(dest){
      const a=face(p,dest)-p.yaw-(i.dx||0)
      i.z=Math.cos(a);i.x=Math.sin(a)
    }
    // Im Einsatz verlässt Martin die rote Linie, bevor er das Visier wieder anlegt.
    const b=s.enemies.at(-1)
    if(field&&b.shield&&b.wind&&!target){
      const r=aim(eyes(b))
      i.dx=clamp(r.dx,-.074,.074);i.dy=clamp(r.dy,-.064,.064)
    }
    if(field&&b.shield&&b.wind&&s.t-b.raise>.14){
      walkTo={x:b.aim.x-1.76,z:b.aim.z+.2}
      const a=face(p,walkTo)-p.yaw-(i.dx||0)
      i.z=Math.cos(a);i.x=Math.sin(a);i.aim=i.sprint=false
    }
    // Auf Schwer nimmt auch das präzise Profil den ersten Stempel an.
    // Danach den angekündigten Folgeschlag mit demselben Seitenschritt
    // wie beim unruhigen Visier umgehen. Die Schadensprobe bleibt Pflicht.
    const evade=unsteady||difficulty==='hard'&&combat.stamps>0
    if(field&&evade&&combat.damage>0&&!dest&&!b.shield&&b.wind&&s.t-b.raise>.14){
      const a=face(p,{x:b.aim.x+.32,z:b.aim.z+(b.aim.z>45.7?-2.38:2.38)})-p.yaw-(i.dx||0)
      i.z=Math.cos(a);i.x=Math.sin(a);i.aim=i.fire=i.pressed=false;i.sprint=true
    }
    advance(i)
    return walkTo
  }
  function go(x,z){
    const target={x,z}
    let limit=120*38,stuck=0
    while(dist(s.p,target)>.104){
      // Während der angekündigten Schusslinie läuft die Testperson
      // bewusst vom Wegpunkt weg. Auch dabei muss sie vorankommen.
      const before={x:s.p.x,z:s.p.z},walkTo=drive(target)
      stuck=dist(s.p,walkTo)>=dist(before,walkTo)-.0001?stuck+1:0
      if(--limit<=0||stuck>=80)fail('Weg versperrt nach '+x+'/'+z)
    }
    trace(note(),'Wegpunkt',x,z)
  }
  function via(...route){for(const [x,z] of route)go(x,z)}
  function wait(seconds,shoot=true){
    const until=s.t+seconds
    while(s.t<until)shoot?drive():advance()
  }
  function use(key){
    while(s.pose)advance()
    const target=point(desks[key]?.pos||documents[key]?.pos||spots[key])
    advance(aim(target))
    if(focus(s)?.key!==key)fail('Erwartet '+key+', im Fokus '+focus(s)?.key)
    trace(note(),'F',key);used.push(key)
    if(output)recording.events.push({tick:ticks,type:'use',key})
    advance({use:true})
  }
  function choose(key,choice){
    assert(offered(s,key),key+' fehlt')
    const flag=desks[key].flag
    use(key)
    const open=ticks
    assert.equal(s.conversation,key)
    const freeze=structuredClone({p:s.p,projectiles:s.projectiles,t:s.t})
    for(let j=0;j<17;j++)advance()
    advance({cancel:true})
    assert.equal(s.mode,'play');assert.equal(s.flags[flag+'Decided'],undefined)
    assert.deepEqual({p:s.p,projectiles:s.projectiles,t:s.t},freeze)
    use(key)
    const reopen=ticks,reopenedAt=s.t
    // Die falsche Ziffer, Links/Rechts und Eingaben beim Loslassen bleiben prüfbar.
    advance({choose:2});assert.equal(s.conversation,key)
    advance({row:-1});assert.equal(s.reply,1)
    if(!choice)advance({row:1})
    assert.equal(s.reply,choice)
    const reply=ticks
    advance({use:true})
    assert.equal(s.mode,'play');assert.equal(s.flags[flag],!choice)
    assert(!offered(s,key));assert.equal(s.conversation,undefined)
    assert.equal(s.t,reopenedAt)
    const back=checkpoint(s)
    assert(back&&back.t===s.t&&back.flags[flag]===!choice,key+' lässt sich nicht laden')
    s=back
    recording.decisions.push({key,open,reopen,reply,choice,end:ticks})
  }
  function puzzle(key){
    use(key)
    assert.equal(s.mode,key)
    for(let k=0;k<45;k++)advance({x:1})
    advance({cancel:true})
    assert.equal(s.mode,'play')
    assert.ok(!s.flags[key==='table'?'proof':'lock'])
    use(key)
    for(let j=0;j<320&&s.mode!== 'play';j++)advance({hold:true})
    assert.equal(s.mode,'play')
    assert.ok(s.flags[key==='table'?'proof':'lock'])
  }
  function read(key){
    use(key);assert.equal(s.reading,key);assert.equal(s.mode,'table')
    advance({cancel:true});assert.equal(s.mode,'play');assert(s.flags[key]);assert(!s.reading)
  }
  function examine(key){
    const b=point(spots[key])
    const r=aim(b),ticks=Math.ceil(Math.max(Math.abs(r.dx),Math.abs(r.dy))/.019)
    for(let n=0;n<ticks;n++)advance({dx:r.dx/ticks,dy:r.dy/ticks})
    const vorher=current(s.w),item=s.items[key],id=item?.id,mine=item&&compatible(s.w,item)
    const amount=mine?rounds(s.w,item):0,expected=mine?mine.reserve+amount:0
    use(key)
    if(mine){
      assert.equal(mine.reserve,expected)
      assert.equal(current(s.w),vorher)
    }else if(id){
      assert.equal(current(s.w).id,id)
      // Der Revolver belegt denselben Seitenplatz. Für den Rücktausch
      // erneut genau das Exemplar am Tisch greifen, kein virtuelles Holster.
      if(s.items[key]===vorher){
        const zurück=structuredClone(vorher)
        use(key)
        assert.deepEqual(current(s.w),zurück)
        assert.equal(s.items[key],item)
      }else advance({slot:0})
      assert.equal(current(s.w),vorher)
    }
  }
  const rundgang=process.argv.includes('--anlieferung')
  if(rundgang){
    via([18.45,80.55],[26,81.9],[26,89.85],[18.94,89.85],[15.6,89.85],
     [9.95,90.6],[9.95,94.06],[9.95,90.6],[5.98,89.12],[5.98,83.2],
     [8,80.21],[17.58,80.21],[17.58,73.5])
    assert.equal(s.stage,1)
  }
  if(quiet){wait(1.94,false);advance({alt:true});wait(.63,false);assert(current(s.w).alt)}
  // Mit schwankendem Visier rechts an der Säule vorbeischauen.
  // Von hier ist der Funker durch die Öffnung der Loge zu erreichen.
  if(quiet&&unsteady)go(18.65,70.25)
  go(16.1,65.2);use('call')
  go(16.5,61)
  if(explore||issue&&issue!=='ted')go(9.5,60)
  if(explore){via([9.5,57.7],[7.6,57.66]);examine('dual');go(9.5,57.7)}
  if(issue&&issue!=='ted'){
    via([9.5,55],[8.74,54.94]);choose('list',issue==='original'?1:0);go(9.5,55)
  }
  if(explore||issue&&issue!=='ted')via([9.5,52],[10,52])
  if(quiet)advance({order:'getCard'})
  via([16.9,52],[18.1,46],[18,38],[20.7,34]);if(!quiet)use('entrance')
  else assert(s.flags.remoteEntry&&!s.flags.entry)
  go(22.3,30)
  if(explore){
    go(18.2,29.55);examine('mp');go(16.9,29.55);examine('ammo1')
    via([24,29.5],[28,29.45],[30,29.45]);examine('bow')
    via([25,29.5],[22.3,30],[21,24.3],[14.5,23.6]);examine('roll');go(18,24.5)
  }
  if(quiet){
    via([25,28],[28.2,27]);use('hook')
    while(s.transit)advance()
    assert.equal(s.p.y,5)
  }else{
    via([19.9,25],[12.1,24],[11.2,16.5],[11.2,8],[25,8],[31,8],[31,18])
    assert.equal(s.p.y,5)
  }
  via([39,17.8],[50,17.8]);if(explore)examine('carbine')
  go(65.5,17.8)
  if(explore){go(66.1,15.1);examine('rifle');go(66.1,17.7);go(72.9,16.9);examine('revolver');go(74.6,15.35);read('abzug');go(77.25,18.9);read('nachtrag');go(74.7,17.6)}
  go(70.4,17.6)
  if(quiet||explore){
    go(70.6,13.7);use('power')
    via([70.7,10],[71,7],[76,7],[81.6,7.62],[82,14])
    go(87.7,13.45);puzzle('lock')
    via([89.4,13.5],[89.4,9.7]);if(explore){go(88,8.7);read('archiv');go(89.4,9.7);assert.equal(found(s),3)}go(89.4,14.4)
  }else go(84,17.6)
  if(rundgang){
    via([89,16],[97,16],[103,16],[103,20],[103,23.86],
      [107.98,23.86],[110.84,23.86],[110.84,19.5],[110.84,23.86],
      [108.29,24.73],[108.29,29.75],[103.51,29.75],[103.51,26.96],
      [97,26.96],[93,26.96],[92.9,22.3],[90,21.3],[90,18])
    assert(!s.flags.plate&&!s.flags.side&&s.stage===3)
  }
  via([89,18],[89,23.3],[85,24.2]);puzzle('table')
  if(explore){use('table');assert.equal(s.mode,'table');advance({cancel:true});assert.equal(s.mode,'play')}
  if(issue){
    go(86.23,24.09)
    while(s.t-s.proofAt<1.08)drive()
    choose('byline',['original','tour'].includes(issue)?1:0)
  }
  via([88.3,24.3],[88.8,27.55]);while(s.t-s.proofAt<1.05)drive();use('plate')
  if(explore){
    assert(s.flags.caseClosed&&s.flags.service)
    via([88.85,24],[89,18.7],[79.65,18.7],[79.65,29.6],[76,30],[76,34.7])
    assert(s.flags.escorted)
  }else via([87,27.6],[87,31],[88,34.7])
  if(explore){
    via([79,35],[78,39.5]);examine('shotgun');via([78,35],[88,35])
  }
  if(quiet){
    via([79,35],[68,35],[67,40.5],[65.8,42]);use('ted')
    go(66.2,38.2);while(!s.flags.ted)drive()
    via([62,38.1],[49,38],[36.4,38],[36.4,42.2],[42,42.2],[50,42.1],[53,45.7],[55.2,46.5])
    assert.equal(s.p.y,0)
    assert(!s.flags.jam)
  }else{
    via([94,35],[94,44],[94,59],[90,58.7])
    // Vor dem bewusst ausgespielten Schlusskampf die Weste beim Verbandskasten auffüllen.
    if(field&&unsteady){via([85,58.7],[83,58.7]);use('med3');go(89,58.7)}
    if(explore){go(85,58.7);examine('grenades');go(89,58.7)}
    if(rundgang){
     via([94,58.7],[97.73,58.7],[97.73,52.87],[102,52.87],[102,48],[102,43],
       [107,43],[109.75,43],[109.75,41.22],[109.75,39.23],[107.1,39.23],
       [107.1,35.41],[102.05,35.41],[102.05,43],[102.05,47.79],
       [98,47.79],[98,58.7],[94,58.7],[90,58.7])
     assert(!s.flags.swap&&!s.flags.side&&s.stage===4)
    }
    via([88.6,54.1],[71,54])
    if(explore){go(72.3,52.6);examine('conveyor');go(71,54)}
    via([64,54],[62,51.7],[60,51])
    assert.equal(s.p.y,0)
    assert(!s.flags.jam)
    via([52,52],[51,46])
  }
  via([50.3,44],[49.9,40.9],[46,40.9],[46,35.3],[43,35]);use('stop')
  go(51,35.4);use('swap');wait(.89,false);advance({cancel:true});assert(!s.flags.swap);assert.equal(s.dispatchLift,undefined)
  use('swap');wait(2.72,false)
  assert.equal(s.stage,5)
  waitingForPress=quiet
  via([51,40.65],[52.5,43.5],[51.3,46.7])
  if(quiet){
    via([49,47],[41,47.5],[39.2,52.5],[38.6,55])
    const b=s.enemies.at(-1)
    for(let j=0;j<120*18&&!(b.hp<=115&&dist(b,point(spots.press))<4.55);j++)drive()
    if(b.hp>115||dist(b,point(spots.press))>=4.55)fail('Korrektor nicht an der Presse')
    use('press')
    assert.equal(s.flags.crushed,!friedlich)
    if(friedlich)assert(b.ko)
    via([39.5,58.5],[48.8,58.2])
  }else {
    for(let j=0;j<120*15&&!s.flags.bossDead;j++)drive()
    if(!s.flags.bossDead)fail('Korrektor im Schussfeld nicht bezwungen')
    assert.equal(s.flags.crushed,false)
    go(50.8,57.4)
  }
  assert.equal(s.flags.bossDead,true)
  if(friedlich){assert.equal(s.stats.kills,0);assert(s.stats.ko>0);assert.equal(s.energy,200);assert(!s.focusUsed)}
  assert(combat.broken>0)
  // Eine saubere Linie kann vor dem ersten Gegenschuss enden. Die Einsatzfahrt
  // wartet explizit auf den Gegenangriff und prüft dessen Wirkung.
  if(!combat.hostile)assert(!combat.damage&&s.stats.hits>0&&!field)
  if(field)assert(combat.bossShots&&combat.stamps&&combat.damage>0,'Aktiver Endkampf')
  if(issue&&issue!=='original'){
    if(issue==='ted')assert(s.flags.postTed&&!s.flags.list)
    via([50.6,56.3],[54.93,56.43])
    choose('dispatch',issue==='foto'?1:0)
    go(50.6,56.3)
  }
  go(50.5,58.95);use('start')
  via([53.1,61.4],[53.1,68],[36,68.55],[25,68.7],[17.5,73.9]);use('newspaper')
  assert(ended);assert.equal(s.mode,'ending');assert.deepEqual(checkpoints,[1,2,3,4,5,6])
  assert.equal(s.w.slots.filter(Boolean).length,explore||plus?3:1)
  if(explore)assert.equal(found(s),3)
  if(issue||plus){
    const name=issue==='ted'?'bund':issue||outcome(s)
    assert.equal(outcome(s),name)
    assert(!offered(s,'dispatch'))
    const cues=[]
    const until=s.t+15.34
    while(s.t<until)step(s,{},dt,e=>{if(e.type==='say')cues.push(e.key)})
    assert.deepEqual(cues,[endings[name].last,'credit_'+name])
    console.log('Ausgabe',name,'über',used.join(' → '))
  }
  if(output)writeFileSync(output,JSON.stringify(recording))
  const restart=newGame()
  assert.equal(restart.checkpoint,1);assert.equal(restart.stats.shots,0);assert(!restart.flags.started)
  posten?.fertig()
  measure(s,recording.route)
  console.log(plus?'Neue Ausgabe+':field?'Einsatz':explore?'Erkundung':quiet?'Leise':'Direkt',JSON.stringify({difficulty,unsteady,detections:s.stats.detections||0,elapsed:+s.elapsed.toFixed(2),active:+s.t.toFixed(2),sections:s.stats.seconds.map(n=>+n.toFixed(2)),
    combat,bossDuration:+(s.victoryAt-s.bossAt).toFixed(2),checkpoints,used,health:s.p.hp,shots:s.stats.shots,kills:s.stats.kills,alarms:s.stats.alarms,press:s.flags.crushed}))
}
if(process.argv[2]==='einsatz')play(false,false,true)
else if(process.argv[2]==='erkunden')play(false,true)
else{
  if(process.argv[2]!=='leise')play(false)
  if(process.argv[2]!=='direkt')play(true)
}
