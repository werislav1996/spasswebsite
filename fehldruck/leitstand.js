import {getrennt} from './handwahl.js'
import {commands,blocked,command} from './nachtfunk.js'
import {amBug,haltMs,waffenAktion,laufAktion} from './aktionen.js'
import {benutzt} from './eingabeart.js'
import {nextWeapon} from './controls.js'
import {hatZoom} from './ausruestung.js'
import {current,zoom} from './weapons.js'
const $=id=>document.getElementById(id)
const playing=s=>['play','table','lock','crane'].includes(s.mode)
const padAxis=n=>Math.abs(n||0)<.17?0:Math.sign(n)*Math.pow((Math.min(1,Math.abs(n))-.17)/.83,1.45)
function visibleButtons(){
 const root=document.querySelector('dialog[open]')||document.querySelector('#opModal:not([hidden])')||(!$('modal').hidden?$('modal'):!$('credits').hidden?$('credits'):$('menu'))
 return [...root.querySelectorAll('button,a[href],input,select,summary,[tabindex="0"]')].filter(el=>!el.disabled&&el.getClientRects().length&&getComputedStyle(el).visibility!=='hidden')
}
function navigate(dir,interact,back){
 const list=visibleButtons(),el=document.activeElement,k=list.indexOf(el)
 if(back){
  const dlg=el.closest('dialog[open]')||document.querySelector('dialog[open]')
  if(dlg){
   if(dlg.dispatchEvent(new Event('cancel',{cancelable:true})))dlg.close()
  }else if(!$('credits').hidden)$('creditsHome').click()
  else dispatchEvent(new KeyboardEvent('keydown',{code:'Escape',cancelable:true}))
  return
 }
 if((dir===1||dir===-1)&&k>=0&&(el.tagName==='SELECT'||el.type==='range')){
  if(el.type==='range')dir>0?el.stepUp():el.stepDown()
  else{
   let n=el.selectedIndex+dir
   while(el.options[n]?.disabled)n+=dir
   if(!el.options[n])return
   el.selectedIndex=n
  }
  for(const t of ['input','change'])el.dispatchEvent(new Event(t,{bubbles:true}))
  return
 }
 if(k>=0&&interact){el.click();return}
 if(k>=0&&el.id==='benchCanvas'&&Math.abs(dir)===1){
  el.dispatchEvent(new KeyboardEvent('keydown',{key:dir>0?'ArrowRight':'ArrowLeft',cancelable:true}))
  return
 }
 if(!list.length)return
 const next=list[k<0?0:(k+list.length+Math.sign(dir))%list.length]
 next.focus({preventScroll:true});next.scrollIntoView({block:'nearest'})
}
export function leitstand(state,pause,resume,dialog,emit,options,montage,wahl){
 const radio=$('funk'),plate=$('rufkreis'),info=$('funkspruch'),send=$('senden'),choices=[]
 let index=0,origin=null
 function highlight(n){
  index=(n+commands.length)%commands.length
  const [id,label,help,who]=commands[index],reason=blocked(state(),id)
  $('funkruf').textContent=who+'  /  '+label
  info.textContent=reason?help+' · '+reason:help
  send.disabled=!!reason
  choices.forEach((el,j)=>el.setAttribute('aria-pressed',String(j===index)))
 }
 function close(use=false){
  if(!radio.open)return
  const id=commands[index][0]
  if(use&&blocked(state(),id))return
  radio.close();resume()
  if(use)command(state(),id,emit)
 }
 function open(){
  const s=state()
  if(s.huttwil&&s.mode==='play'){$('tabletTaste10')?.click();return}
  if(s.hof&&s.mode==='play'&&!s.hof.shop&&!document.querySelector('dialog[open]')){$('hofKarteTaste')?.click();return}
  if(s.hof||s.mode!=='play'||s.practice||s.duel||s.sw||radio.open||document.querySelector('dialog[open]'))return
  pause();dialog(null)
  choices.forEach((el,j)=>el.classList.toggle('gesperrt',!!blocked(s,commands[j][0])))
  const next=commands.findIndex(([id])=>!blocked(s,id))
  radio.showModal();highlight(next<0?0:next);choices[index].focus()
 }
 // Die Schaltflächen sind breiter als hoch. Die drei oberen und die zwei
 // unteren Plätze brauchen mehr Abstand, besonders im Hochformat.
 const seats=[[50,11],[81,21],[84,43],[81,66],[66,87],[34,87],[19,66],[16,43],[19,21]]
 commands.forEach(([id,label,,who],j)=>{
  const button=document.createElement('button'),[x,y]=seats[j]
  button.dataset.ruf=id;button.type='button'
  button.style.setProperty('--bx',x+'%')
  button.style.setProperty('--by',y+'%')
  const small=document.createElement('small')
  small.textContent=(j+1)+' · '+who
  button.append(small,document.createTextNode(label))
  button.onfocus=button.onpointerenter=()=>highlight(j)
  button.onclick=()=>{highlight(j);close(true)}
  plate.append(button);choices.push(button)
 })
 $('radio7').onclick=open;$('funkZu').onclick=()=>close();send.onclick=()=>close(true)
 radio.oncancel=e=>{e.preventDefault();close()}
 addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||e.isComposing)return
  if(!radio.open){
   if(e.code==='KeyL'&&!e.repeat&&!state().huttwil&&state().mode==='play'){e.preventDefault();open()}
   return
  }
  const n=/^Digit[1-9]$/.test(e.code)?+e.code.slice(-1)-1:null
  if(n===null&&!['KeyL','KeyF','ArrowDown','ArrowRight','ArrowUp','ArrowLeft','Escape'].includes(e.code))return
  e.preventDefault();e.stopImmediatePropagation()
  if(e.repeat)return
  if(n!==null){highlight(n);close(true)}
  else if(e.code==='Escape'||e.code==='KeyL')close()
  else if(e.code==='KeyF')close(true)
  else{highlight(index+(['ArrowDown','ArrowRight'].includes(e.code)?1:-1));choices[index].focus()}
 },true)
 // Flanken bleiben bis zum nächsten 120-Hz-Schritt erhalten. Bereits
 // beim Menüwechsel gehaltene Tasten lösen im Spiel keinen Schuss aus.
 let upSince=null,rb=null,axesLocked=false,getrennteTasten=false
 let prior=[],pressed=new Set(),held=[],blockedKeys=new Set(),axes=[],mode,menuAt=0
 function freeze(){
  upSince=rb=null;pressed.clear()
  // Nach der Vorschau erst erneut lenken, wenn beide Sticks wieder mittig sind.
  axesLocked=axesLocked||axes.some(Boolean);axes=[]
  held.forEach((v,n)=>{if(v)blockedKeys.add(n)})
  held=[]
 }
 function poll(now){
  let pad
  try{
   const pads=[...(navigator.getGamepads?.()||[])].filter(q=>q&&q.connected!==false&&q.buttons.length>=12)
   pad=pads.find(q=>q.index===origin)||pads[0]
  }catch{return}
  const s=state()
  if(origin!==null&&pad?.index!==origin){
   prior=[];pressed.clear();held=[];axes=[];axesLocked=true;blockedKeys.clear();origin=null
   if(s.mode==='montage')montage.command('back',true)
   if(playing(s))pause()
  }
  if(!pad)return
  const connected=origin===null
  origin=pad.index
  const buttons=Array.from(pad.buttons,b=>!!b.pressed||b.value>.43)
  const manuell=getrennt(s)
  if(connected)for(const n of (amBug(s)?[2,3,5,6,7]:manuell?[5,6,7]:[5,7]))if(buttons[n])blockedKeys.add(n)
  if(manuell!==getrennteTasten){
   getrennteTasten=manuell
   for(const n of [6,7])if(buttons[n]&&prior[n])blockedKeys.add(n)
  }
  if(mode!==s.mode){freeze();mode=s.mode}
  axes=Array.from(pad.axes,padAxis)
  if(axesLocked){axesLocked=axes.some(Boolean);axes=[]}
  buttons.forEach((v,n)=>{if(!v)blockedKeys.delete(n)})
  held=buttons.map((v,n)=>v&&!blockedKeys.has(n))
  const edge=n=>held[n]&&!prior[n]
  if(buttons.some((v,n)=>v&&!prior[n])||axes.some(v=>Math.abs(v)>.17))benutzt('pad')
  const up=edge(12),down=edge(13),left=edge(14),right=edge(15)
  let dir=up?-2:down?2:left?-1:right?1:0
  if(!dir&&now>menuAt)dir=Math.abs(axes[1])>.55?Math.sign(axes[1])*2:Math.abs(axes[0])>.55?Math.sign(axes[0]):0
  if(dir)menuAt=now+204
  const bank=document.querySelector('dialog.waffenbank[open]')
  if($('hofKarte80')?.open){
   if(edge(8)||edge(9)||edge(1))$('hofKarteZu').click()
   else if(dir||edge(0))navigate(dir,edge(0),false)
  }else if(bank?.open){
   const fach=edge(5)?1:edge(4)?-1:0
   if(dir||fach||edge(0)||edge(1))bank.dispatchEvent(new CustomEvent('werkbank',{
    detail:{dir,fach,ok:edge(0),zurueck:edge(1)}
   }))
  }else if(s.huttwil&&$('hofShop').open){
   if(dir||edge(0)||edge(1)||edge(8))navigate(dir,edge(0),edge(1)||edge(8))
  }else if(s.hof?.shop&&$('hofShop').open){
   if(dir||edge(0)||edge(1))navigate(dir,edge(0),edge(1))
  }else if(wahl?.aktiv()){
   wahl.pad(dir,edge(0),edge(1)||edge(9))
  }else if(s.mode==='montage'){
   if(edge(0))montage.command('ok')
   else if(edge(1)||edge(9))montage.command('back')
   else if(dir)montage.command(dir)
  }else if(radio.open){
   if(Math.hypot(axes[2],axes[3])>.6)highlight(Math.round(Math.atan2(axes[2],-axes[3])*commands.length/(Math.PI*2)))
   else if(dir)highlight(index+Math.sign(dir))
   if(edge(0))close(true)
   else if(edge(1)||edge(8)||edge(9))close()
  }else if(playing(s)){
   if(edge(9))pause()
   else if(edge(8)&&s.mode==='play')open()
   else{
    // Nur die vorhandene Optik bzw. das Koppelmagazin belegt eine
    // Kombination. Das Loslassen von ↑ darf dann keine Inspektion starten.
    let koppelTaste=false
    if(s.mode==='play'){
     const g=current(s.w)
     const zusatz=held[12]&&(up||upSince!=null)&&!held[6]&&!s.sw?.seat&&!g.under?.active
     const kippen=zusatz&&edge(5)&&(g.akimbo||hatZoom(g))
     koppelTaste=zusatz&&edge(2)&&!kippen&&g.magazine==='coupled'
     if(kippen||koppelTaste){
      pressed.add(kippen?'optik':'koppeln')
      upSince=rb=null
     }else if(edge(5)){
      const u=laufAktion(s),a=waffenAktion(s)
      if(u)rb={gun:current(s.w),active:current(s.w).under.active,start:now,locked:u.locked}
      else if(a&&!a.locked)pressed.add(a.key)
     }
     if(rb){
      if(rb.gun!==current(s.w)||rb.active!==rb.gun.under?.active||s.sw?.seat)rb=null
      else if(!held[5]||now-rb.start>=haltMs){
       const a=now-rb.start>=haltMs?laufAktion(s):waffenAktion(s)
       if(!rb.locked&&a&&!a.locked)pressed.add(a.key)
       rb=null
      }
     }
     if(up&&!kippen&&!koppelTaste){
      if(held[6]&&!getrennt(s))pressed.add('guide')
      else upSince=now
     }
     if(upSince!=null){
      if(!held[12]){pressed.add('inspect');upSince=null}
      else if(now-upSince>=380){pressed.add('umbau');upSince=null}
     }
    }
    buttons.forEach((_,n)=>{if(edge(n)&&!(koppelTaste&&n===2)&&(![5,12].includes(n)||s.mode!=='play'))pressed.add(n)})
   }
  }else if(['ending','finale'].includes(s.mode)){
   if(edge(0)||edge(9))$('skip').click()
  }else if(s.mode!=='dead'&&(dir||edge(0)||edge(1)||edge(9))){
   if(edge(9)&&s.mode==='paused'&&!$('escape').hidden&&!$('einsatzplan')?.open)resume()
   else navigate(dir,edge(0),edge(1))
  }
  prior=buttons
 }
 function merge(i,s,dt){
  if(origin===null)return i
  if(i.inputLocked){freeze();return i}
  // Ein Menü kann unmittelbar in poll geschlossen werden. Schon vor dem
  // ersten Simulationsschritt muss der zuvor gehaltene Abzug gesperrt sein.
  if(mode!==s.mode){freeze();mode=s.mode}
  const once=n=>pressed.has(n),v=held,x=axes[0]||0,y=axes[1]||0
  i.x=(i.x||0)+x
  if(s.mode!=='play'){
   if(once(1))i.cancel=true
   if(once(0)||once(2))i.use=true
   if(v[0]||v[2])i.hold=true
   if(once(12)||once(14))i.row=-1
   if(once(13)||once(15))i.row=1
   if(v[14]||v[15])i.x+=v[14]?-1:1
   pressed.clear();return i
  }
  const optik=s.huttwil?.fahrt||s.huttwil?.sprung||s.hof?.luft||s.sw?.adlerauge?.drohnen.aktiv||s.sw?.n===3&&s.sw.seat?1:Math.sqrt(zoom(s.w))
  const manuell=getrennt(s)
  const turn=3.34*dt*((i.aim||v[6]&&!manuell)?options.aimSensitivity??options.sensitivity:options.sensitivity)/optik
  const dx=i.inputLocked?0:(axes[2]||0)*turn,dy=i.inputLocked?0:(axes[3]||0)*turn*(options.invert?.76:-.76)
  if(i.diagnose){i.padX=dx;i.padY=dy}
  i.z=(i.z||0)-y;i.dx=(i.dx||0)+dx
  i.dy=(i.dy||0)+dy
  const bug=amBug(s)
  for(const [button,name] of [[0,'use'],[1,'crouch'],[2,bug?'paveLaden':'reload'],[4,'jump'],[7,'pressed'],[11,'melee'],[13,['heli','ac'].includes(s.sw?.seat)?'flare':'grenade']])if(once(button))i[name]=true
  for(const k of ['guide','inspect','umbau','under','alt','wahl','optik','koppeln'])if(once(k))i[k]=true
  if(manuell){
   if(once(6))i.linksDruck=i.pressed=true
   if(once(7))i.rechtsDruck=true
   if(v[6])i.links=i.fire=true
   if(v[7])i.rechts=true
  }else if(v[6]){i.aim=true;i.assist=options.assist}
  if(v[5]&&(s.sw?.seat==='heli'||current(s.w).id==='tomahawk'))i.altHeld=true
  if(v[7])i.fire=true
  if(v[0])i.hold=true
  if(v[10])i.sprint=true
  if(!manuell&&v[6]&&(v[14]||v[15]))i.lean=v[14]?-1:1
  else if(once(14)||once(15)){
   if(once(14))i.cycleFocus=true
   else i.slowPress=true
  }
  if(s.huttwil){
   i.steigen ||= !!v[4];i.sinken ||= !!v[1]
   if(s.hof?.luft?.art==='ac'&&i.grenade){i.flare=true;delete i.grenade}
   if(s.huttwil.fahrt&&i.melee)i.optik=true
  }
  if(s.hof?.luft&&once(1))i.cancel=true
  if(once(3)){
   if(s.huttwil?.fahrt)i.sitz=true
   else if(bug)i.paveModus=true
   else if(s.sw?.seat==='ac'||s.sw?.seat==='tank'||s.hof?.luft?.art==='ac')i.zoomCycle=true
   else if(!(s.sw?.n===3&&s.sw.seat))i.slot=nextWeapon(s,1)
  }
  pressed.clear();return i
 }
 return {poll,merge,freeze}
}
