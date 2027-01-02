import {Renderer,icon,castReady} from './renderer.js'
import {restoreTerrain} from './maps.js'
import {AudioBus} from './audio.js'
import {DT,create,action,launch,tick,choose,decide,endless} from './engine.js'
import {dist,listen,clamp} from './common.js'
import {crew,profile,settle,buy,awards,achievements,unlock,blueprints,applyBlueprints} from './progress.js'
import {read,write,decode,reset} from './storage.js'
import {build,improve,repair,sell,buildingRange,placeReason,power,repairCost,improveCost} from './combat.js'
import {spawn} from './director.js'
import {missingPartners,menu,choice,hud,updateHUD,buildView,eventView,condition,buildingTab,supplyState} from './views.js'
import {controls} from './input.js'

const $=id=>document.getElementById(id)
const field=$('field'), stage=$('stage'), renderer=new Renderer(field), audio=new AudioBus()
const debug=new URLSearchParams(location.search).get('debug')==='1'
let {p,warning}=debug?{p:profile()}:read()
let s=null,opts,entered=0,poster=null,lastDemo=0
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)')
const defaults={master:.66,music:.42,effects:.72,weapons:.72,enemies:.67,characters:.82,ambient:.58,ui:.68,size:1,opacity:.94,
  auto:true,quality:'auto',weather:true,flash:true,shake:true,numbers:true,particles:true,large:false,contrast:false,left:false,captions:true}
const v={page:'start',char:0,weapon:0,map:0,diff:1,debug,group:0,type:null,ghost:null,selected:null,ban:false,fast:1,pace:1}
const player=controls({field,renderer,view:v,state:()=>s,settings:()=>opts,dispatch,locate})
const demo=create({silent:true,debug:true})
demo.core.level=5;demo.scrap=3000
for(const [type,x,y] of [[2,-128,-64],[5,128,-64],[0,-64,128],[1,0,128],[0,64,128],[12,0,-128],[7,192,64],[13,-128,64],[17,128,-192]]){
  const b=build(demo,type,x,y)
  if(b){b.ready=0;b.level=4}
}
power(demo)
for(let i=0;i<26;i++)spawn(demo,i%24,Math.cos(i*2.4)*(240+i*4),Math.sin(i*2.4)*(263+i*5))
let toastTimer,icons=[],last=0,acc=0,stamp=0,paintAt=0,frames=0,lastFps=0,dev=null,buildAt=0
function toast(t,ms=2600){
  clearTimeout(toastTimer);$('toast').textContent=t
  toastTimer=setTimeout(()=>$('toast').textContent='',ms)
}
listen((...args)=>audio.play(...args))
function applySettings(){
  opts={...defaults}
  for(const [k,val] of Object.entries(p.settings)){
    if(typeof val!==typeof defaults[k])continue
    if(k==='quality'&&!['auto','low','medium','high','ultra'].includes(val))continue
    opts[k]=typeof val==='number'?clamp(val,k==='size'?.8:k==='opacity'?.3:0,k==='size'?1.4:1):val
  }
  const style=document.documentElement.style
  style.setProperty('--zoom',opts.large?1.14:1)
  style.setProperty('--control',opts.size)
  style.setProperty('--opacity',opts.opacity)
  style.setProperty('--hp',opts.contrast?'#47edff':'#9fde83')
  style.setProperty('--gold',opts.contrast?'#ffe966':'#ffc04f')
  field.style.filter=opts.contrast?'saturate(.82) contrast(1.14)':''
  if(s)s.auto=opts.auto
  audio.mix(opts)
}
function save(close=false){
  if(debug)return
  let earned
  if(s)earned=settle(p,s,close||s.phase==='loss')
  else earned=awards(p)
  if(earned.length)toast('Erfolg · '+earned.map(i=>achievements[i].name+' +'+achievements[i].prize).join(' · '))
  if(!write(p))toast('Speichern fehlgeschlagen. Bitte JSON in den Einstellungen exportieren.',5500)
}
function drawIcons(t=0,all=false){
  for(const el of icons){
    const {kind,id,level,evo,anim}=el.dataset
    if(!all&&kind!=='hero'&&v.page!=='choice')continue
    const greet=kind==='hero'&&v.page==='crew'&&Number(id)===v.char&&t-v.greet<1.4
    icon(el,kind,+id,{t:greet?t-v.greet:t,level:+level||1,evolved:!!evo,anim:anim||(greet?'greet':s&&kind==='hero'?s.hero.anim:'idle')})
  }
}
function show(page){
  const prev=v.page
  if(prev!==page)player.reset()
  entered=performance.now()
  v.page=page
  document.body.dataset.page=page
  const oldTree=$('tree'),scroll=stage.querySelector('.scroll')
  const y=prev===page?scroll?.scrollTop:0,left=prev===page?oldTree?.scrollLeft:0,top=prev===page?oldTree?.scrollTop:0
  stage.innerHTML=page==='game'?hud(s,opts,v.pace):page==='choice'?choice(s,v.ban):page==='event'?eventView(s):page==='build'?buildView(s,v,p):menu(v,p,s,opts)
  poster=page==='start'?stage.querySelector('.cover'):null
  if(y)stage.querySelector('.scroll').scrollTop=y
  if($('tree')){
    const tree=$('tree')
    tree.scrollLeft=left||0;tree.scrollTop=top||0
    let drag
    tree.onpointerdown=e=>{
      if(e.pointerType==='mouse')drag=[e.clientX,e.clientY,tree.scrollLeft,tree.scrollTop]
    }
    tree.onpointermove=e=>{
      if(!drag||!e.buttons)return
      const x=drag[0]-e.clientX,dy=drag[1]-e.clientY
      if(Math.abs(x)+Math.abs(dy)>5){tree.setPointerCapture(e.pointerId);tree.scrollLeft=drag[2]+x;tree.scrollTop=drag[3]+dy}
    }
    tree.onpointerup=()=>drag=null
  }
  icons=[...stage.querySelectorAll('canvas.pic')]
  drawIcons(performance.now()/1000,true)
  if(page==='build')updateBudget()
  if(page==='game')updateHUD(s,opts)
  if(page==='pause')audio.suspend()
  else if(prev==='pause'||prev==='settings')audio.resume()
  if(page!=='game'&&page!=='build')acc=0
}
function sync(){
  if(!s)return
  v.ban=false
  const page=['loss','win'].includes(s.phase)?'result':['event','choice'].includes(s.phase)?s.phase:'game'
  save();show(page)
}
function start(plan=[]){
  if(p.run&&s!==p.run&&!confirm('Der gespeicherte Einsatz wird ersetzt. Neues Spiel starten?'))return
  if(s&&!debug)save(true)
  const seed=crypto.getRandomValues(new Uint32Array(1))[0]
  v.group=0
  s=create({...v,plan,seed,id:Date.now()+'-'+seed},p)
  s.hero.weapon=s.weapons[0].type
  s.auto=opts.auto
  sync()
}
function returnHome(page='home'){
  if(s)save()
  s=null;show(page)
}
function goBack(){
  switch(v.page){
    case 'game':dispatch('pause');break
    case 'build':dispatch(v.selected||v.type!=null?'unselect':'done');break
    case 'pause':dispatch('resume');break
    case 'maps':show('crew');break
    case 'settings':show(s?'pause':'home');break
    case 'choice':if(v.ban){v.ban=false;show('choice')}break
    case 'event':break
    case 'home':show('start');break
    default:returnHome()
  }
}
function ghost(x,y){
  if(v.type==null)return
  const type=v.type,reason=placeReason(s,type,x,y)
  v.ghost={x,y,type,range:buildingRange(s,type),valid:!reason,reason}
}
function locate(pos){
  const b=[s.core,...s.buildings].find(b=>dist(pos,b)<b.r+8)
  if(b&&v.type==null){
    v.selected=b;v.ghost=null
    if(b!==s.core)v.group=buildingTab(b.type)
  }else if(v.type!=null){
    if(!v.ghost){toast('Schalte zuerst den Bauplan frei.');return}
    ghost(Math.round(pos.x/64)*64,Math.round(pos.y/64)*64)
  }else{v.selected=null;toast('Wähle unten einen Bauplan oder tippe eine Anlage an.')}
  show('build')
}
function updateBudget(){
  if(!$('build-scrap'))return
  $('build-scrap').textContent=s.scrap
  $('build-power').textContent=s.used+'/'+s.power
  $('build-power').classList.toggle('caution',s.used>s.power)
  $('build-gold').textContent=p.gold
  for(const el of stage.querySelectorAll('[data-price]'))el.classList.toggle('poor',+el.dataset.price>s.scrap)
}
function selectPlan(i,returnTo=null){
  const group=buildingTab(i)
  if(group<0)return
  Object.assign(v,{type:i,selected:null,ghost:null,group,returnTo})
  const n=blueprints.get(i)
  if(n&&!s.mods[n.key])return
  // Nach dem Verschieben der Karte soll auch der Vorschlag im Sichtbereich liegen.
  const x=Math.round((renderer.offsetX||0)/64)*64,y=Math.round((renderer.offsetY||0)/64)*64
  const options=[[128,-64],[-128,0],[0,-128],[0,128],[192,0],[-64,-128]]
  if(x||y)options.unshift([x,y],[x+64,y],[x-64,y],[x,y-64],[x,y+64])
  for(const [a,b] of options){
    ghost(a,b)
    if(!v.ghost.reason||v.ghost.reason==='Zu wenig Schrott')return
  }
}
function dispatch(cmd){
  const [op,arg]=cmd.split(':'),i=Number(arg)
  if(op==='back'){goBack();return}
  if(op==='settings'||op==='home'){show(op);return}
  if(['research','weapons','buildings','enemies','passives','bosses','stats','badges','crew','maps'].includes(op)){
    if(s)returnHome(op)
    else show(op)
    return
  }
  if(op==='continue'&&p.run){
    s=p.run;applyBlueprints(p,s);restoreTerrain(s);s.auto=opts.auto;Object.assign(v,{map:s.map,char:s.char,diff:s.diff,weapon:s.weapons[0].type})
    sync();return
  }
  if(op==='char'){v.char=i;v.weapon=crew[i].weapon;v.greet=performance.now()/1000;show('crew');return}
  if(op==='map'){v.map=i;show('maps');return}
  if(op==='unlockChar'||op==='unlockMap'){
    const ch=op==='unlockChar'
    if(unlock(p,ch?'chars':'maps',ch?v.char:v.map)){save();show(v.page)}
    return
  }
  if(op==='buy'){if(buy(p,i)){audio.play(null,'rare');save();show('research')}return}
  if(op==='launch'||op==='again'||op==='plan'){start(op==='plan'?s.weapons.map(w=>w.type):[]);return}
  if(op==='leave'){returnHome();return}
  if(op==='fullscreen'){
    if(document.fullscreenElement)document.exitFullscreen()
    else document.documentElement.requestFullscreen().catch(()=>toast('Vollbild ist hier gesperrt.'))
    return
  }
  if(op==='export'){
    save()
    const link=document.createElement('a')
    link.download='the-last-can.json';link.href=URL.createObjectURL(new Blob([JSON.stringify(p)],{type:'application/json'}))
    link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1500)
    return
  }
  if(op==='import'){$('import').click();return}
  if(op==='reset'&&confirm('Alle Spielstände und Forschung von THE LAST CAN unwiderruflich zurücksetzen?')){
    const fresh=debug?profile():reset()
    if(!fresh){toast('Kein Speicherzugriff.');return}
    p=fresh;applySettings();Object.assign(v,{char:0,map:0,weapon:0,diff:1});show('start')
    return
  }
  if(!s)return
  if(op==='resume'){sync();return}
  if(op==='pause'&&['game','build'].includes(v.page)){save();show('pause');return}
  if(op==='endless'){endless(s);sync();return}
  if(op==='yes'||op==='no'){if(decide(s,op==='yes'))sync();return}
  if(op==='ban'){v.ban=!v.ban;show('choice');return}
  if(['pick','skip','roll'].includes(op)){
    if(op==='pick'&&!v.ban&&s.cards[i]){
      const missing=missingPartners(s,s.cards[i])
      if(missing.length&&!confirm('Letzter Passivplatz! Mit '+s.cards[i].name+' fehlen diese Partner für die Evolution:\n'+missing.join('\n')+'\nTrotzdem wählen?'))return
    }
    if(choose(s,i,v.ban&&op==='pick'?'ban':op))sync()
    return
  }
  if(op==='pace'&&s.phase==='build'){
    v.pace=v.pace===1?2:1
    stage.querySelector('[data-do=pace]').textContent=v.pace+'×'
    return
  }
  if(op==='advance'){launch(s);sync();return}
  if(op==='dodge'||op==='skill'){
    if(v.page==='game'){const a=player.read();action(s,op,a.x,a.y)}
    return
  }
  if(op==='priority'){
    const a=v.page==='build'?v.selected:s.hero
    a.priority=(a.priority+1)%5;save();show(v.page);return
  }
  if(op==='done'||op==='build'&&v.page==='build'){sync();return}
  if(op==='build'&&v.page==='game'){
    save()
    Object.assign(v,{ghost:null,selected:null,type:null,returnTo:null})
    show('build');return
  }
  if(v.page!=='build')return
  const b=v.selected
  if(op==='group'||op==='unselect'||op==='core'){
    if(op==='group')v.group=i
    v.type=v.ghost=v.returnTo=null;v.selected=op==='core'?s.core:null
  }
  if(op==='type')selectPlan(i)
  if(op==='plant'&&v.type!=null)selectPlan(12,v.type)
  if(op==='blueprint'){
    const n=blueprints.get(i)
    if(v.type!==i||!n||s.mods[n.key]||!buy(p,n.id))return
    applyBlueprints(p,s)
    save();audio.play(s,'rare');selectPlan(i)
    toast(n.name+' erforscht · Bauplatz wählen')
  }
  if(op==='place'&&v.ghost){
    const {x,y}=v.ghost
    const made=build(s,v.type,x,y)
    if(made){
      if(!s.usedTypes.includes(v.type))s.usedTypes.push(v.type)
      if(v.returnTo!=null)selectPlan(v.returnTo)
      else{v.selected=made;v.type=v.ghost=null}
    }else ghost(x,y)
  }
  if(op==='sell'&&b&&sell(s,b))v.selected=null
  if(op==='improve'&&b)improve(s,b)
  if(op==='repair'&&b)repair(s,b)
  if(['place','sell','improve','repair'].includes(op))save()
  show('build')
}
// Sekundäre Berührungen erzeugen keinen zuverlässigen synthetischen Klick.
// Aktionen direkt beim Aufsetzen auslösen, die Bewegung am ersten Finger bleibt aktiv.
const touchAction=new WeakSet()
stage.addEventListener('pointerdown',e=>{
  const b=e.target.closest('.controls button')
  // Bau ersetzt die Steuerung. Der Primärklick darf keinen Bauplan dahinter treffen.
  if(!b||e.pointerType!=='touch'||(b.dataset.do==='build'&&e.isPrimary))return
  e.preventDefault();touchAction.add(b)
  audio.unlock(opts);dispatch(b.dataset.do)
})
stage.addEventListener('click',e=>{
  const button=e.target.closest('button[data-do]')
  if(!button||button.disabled)return
  if(touchAction.has(button)&&e.pointerType==='touch'){touchAction.delete(button);return}
  audio.unlock(opts);audio.play(s,'ui')
  dispatch(button.dataset.do)
})
stage.addEventListener('change',e=>{
  if(e.target.id==='difficulty'){v.diff=+e.target.value;show('maps')}
  if(e.target.id==='loadout'){v.weapon=+e.target.value;show('crew')}
  if(e.target.dataset.opt)save()
})
stage.addEventListener('input',e=>{
  const a=e.target,k=a.dataset.opt
  if(!k)return
  p.settings[k]=a.type==='checkbox'?a.checked:a.type==='range'?+a.value:a.value
  applySettings()
})
$('import').onchange=async e=>{
  const file=e.target.files[0];e.target.value=''
  if(!file)return
  try{
    if(file.size>5000000)throw Error()
    const incoming=decode(await file.text())
    if(!confirm('Den aktuellen Spielstand mit diesem Import ersetzen?'))return
    if(!debug&&!write(incoming))throw Error()
    p=incoming;Object.assign(v,{char:0,map:0,weapon:0});applySettings();show('home');toast('Spielstand geladen')
  }catch{toast('Import nicht möglich. Prüfe Datei und Speicherplatz.')}
}
function background(){
  player.reset()
  if(s){
    save()
    if(['game','build'].includes(v.page))show('pause')
  }
  audio.suspend()
}
addEventListener('blur',background)
addEventListener('pagehide',background)
document.addEventListener('visibilitychange',()=>{if(document.hidden)background()})
function music(){
  if(!s)return ['research','crew'].includes(v.page)?v.page:'menu'
  if(v.page==='pause')return 'pause'
  if(s.phase!=='fight')return s.phase==='event'?'build':s.phase
  if(s.enemies.some(e=>e.boss!=null))return s.wave===50?'final':'boss'
  if(s.enemies.some(e=>e.elite))return 'elite'
  return s.wave<16?'early':s.wave<35?'mid':'late'
}
function frame(now){
  const dt=Math.min(.12,(now-last)/1000);last=now
  if(s&&(v.page==='game'||v.page==='build'&&s.phase==='fight')){
    const slow=v.page==='build'?.12:s.phase==='build'?v.pace:s.slowmo>0?.32:1
    acc+=dt*slow*v.fast
    const keys=player.read()
    let n=0
    while(acc>=DT&&n++<90){
      acc-=DT
      const phase=s.phase
      tick(s,keys)
      if(s.phase!==phase){
        if(s.phase==='fight'&&phase==='build'){save();continue}
        sync();break
      }
    }
    if(v.page==='build'&&now-buildAt>240){
      buildAt=now
      if(v.selected&&!s.buildings.includes(v.selected)&&v.selected!==s.core){v.selected=null;show('build')}
      if(v.selected&&$('condition')){
        $('condition').textContent=condition(s,v.selected)
        const fix=repairCost(s,v.selected),bill=improveCost(s,v.selected)
        const repair=stage.querySelector('[data-do=repair]')
        repair.textContent='Reparatur '+fix;repair.disabled=!fix||s.scrap<fix
        stage.querySelector('[data-do=improve]').disabled=!bill||s.scrap<bill
      }
      if(!debug&&s.gold>(p.ledger.gold||0)){save();show('build')}
      if(v.ghost){
        const prev=v.ghost.reason
        ghost(v.ghost.x,v.ghost.y)
        if(prev!==v.ghost.reason||supplyState(s,v.type)!==stage.querySelector('.work')?.dataset.supply||
           prev==='Zu wenig Schrott'&&$('build-scrap').textContent!==String(s.scrap))show('build')
      }
      updateBudget()
    }
  }
  if(poster){
    // Nach dem Titelbild erscheint die animierte Festung. Die Schaltflächen bleiben stehen.
    const age=(now-entered)%24000
    const live=age>8800&&age<22400&&!reduceMotion.matches
    const paint=!reduceMotion.matches&&age>8600
    if(paint&&now-lastDemo>32){
      renderer.draw(demo,opts,{menu:true,title:true,t:now/1000})
      lastDemo=now
    }
    if(poster.classList.contains('live')!==live)poster.classList.toggle('live',live)
  }
  if(v.page==='home')renderer.draw(demo,opts,{menu:true,t:now/1000})
  if(s&&['game','choice','event','pause','build','result'].includes(v.page)){
    const edit=v.page==='build'
    let scene=s
    if(v.page==='result'){
      // Die letzten Trümmer ausblenden, ohne die abgeschlossene Simulation weiterzuschreiben.
      const elapsed=(now-entered)/1000,age=s.phase==='win'?elapsed*.48:elapsed
      const fx=age<2?s.fx.filter(f=>f.life>age).map(f=>({...f,life:f.life-age})):[]
      scene={...s,time:s.time+age,fx}
    }
    renderer.draw(scene,opts,{build:edit,ghost:edit?v.ghost:null,selected:edit?v.selected:null,overview:v.page==='result',t:now/1000})
  }
  if(now-paintAt>90){
    if(v.page==='game')updateHUD(s,opts)
    drawIcons(now/1000)
    audio.scene(music(),s?.map||0)
    audio.update(v.page==='game'||v.page==='build'&&s?.phase==='fight'?s:null,opts)
    paintAt=now
  }
  if(dev){
    frames++
    if(now-stamp>=1000){lastFps=Math.round(frames*1000/(now-stamp));frames=0;stamp=now;dev.fps(lastFps)}
  }
  requestAnimationFrame(frame)
}
applySettings()
show('start')
if(warning)toast(warning,6000)
castReady.then(()=>drawIcons(performance.now()/1000,true))
requestAnimationFrame(frame)
if(debug){
  import('./tools/debug.js').then(({install})=>{
    dev=install({renderer,view:v,opts,audio,get:()=>s,set:value=>{s=value;sync()},sync,show,toast})
  })
}