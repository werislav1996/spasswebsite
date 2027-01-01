import {standorte} from './standorte.js'
import {bodenkontakt} from './bodenkontakt.js'
import {galerieziele} from './schlafgalerien.js'
import {etagenname} from './geschosse.js'
import {innenraeume} from './innenraeume.js'
import {hausgarten} from './hausgarten.js'
import {strassenleben} from './strassenleben.js'
import {vorplatzautos} from './vorplatzautos.js'
import {zeichneAutos} from './karosserie.js'
import {grundstuecke} from './grundstuecke.js'
import {strassenrand} from './strassenrand.js'
import {sichtweite, ortsfesteKarte} from './sichtweite.js'
import {flugdetails} from './flugdetails.js'
import {uferleben} from './uferleben.js'
import {hofdetails} from './hofdetails.js'
import {amLift,liftFahrt} from './westlift.js'
import {waterways} from './water.js'
import {athletics} from './sportsground.js'
import {gardenSeats} from './courts.js'
import {streets,streetSigns,streetWalk,homeVisits} from './streets.js'
import {drawGardens,addWalls,prepareGardens} from "./gardens.js"
import {streetLife} from './streetlife.js'
import {shopWalk} from './shopwalk.js'
import {loadTerrain,drawTerrain} from './terrain.js'
import {loadWays,drawWays,sidewalks} from './ways.js'
import {drawMarkings} from './markings.js'
import {loadBuildings} from './buildings.js'
import {drawHouses} from './houses.js'
import {soldatendenkmal} from './soldatendenkmal.js'
import {ground,places} from './ground.js'
import {dachformen} from './dachnetz.js'
import {greifhaken} from './greifhaken.js'
import {hakenbild} from './hakenbild.js'
import {landmarks} from './landmarks.js'
import {spieluhr} from './tageslauf.js'
import {wetterwahl} from './wetterwahl.js'
import {ortston} from './ortston.js'
import {niederschlag} from './niederschlag.js'
import {printWorld} from './ink.js'
import {drawTrees} from './trees.js'
import {createPlan} from './plan.js'

const $=selector=>document.querySelector(selector)
const canvas=$('#world'),atlas=$('#atlas'),menu=$('#options'),klima=$('#klima')
const clamp=(v,l,r)=>Math.max(l,Math.min(r,v))
const nextPaint=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))

// Der Rundgang besitzt seine Kamera selbst. Im Einsatz lädt FEHLDRUCK nur
// die Karte nach und behält Renderer, Kamera, Eingabe und Bildschleife.
export async function start(host=null){
 const einsatz=!!host
 const canvas=host?.renderer.domElement??$('#world')
 const status=host?$('#loading span'):$('#status')
 const THREE=globalThis.THREE
 const scene=new THREE.Scene(),root=new THREE.Group(),detail=new THREE.Group()
 // Parallel zur Karte laden. Im Rundgang bleiben Kampfmodule und GLBs unberührt.
 const modul=einsatz?import('./einsatz/spiel.js').catch(error=>({error})):null
 const renderer=host?.renderer??new THREE.WebGLRenderer({canvas,antialias:!einsatz&&innerWidth>=860,powerPreference:'high-performance'})
 const camera=host?.camera??new THREE.PerspectiveCamera(68,1,.07,1750)
 camera.near=.07;camera.far=1750
 camera.layers.enable(1)
 scene.add(root,detail)
 const fall=niederschlag(THREE,renderer,scene)
 const {material,kit,shade}=printWorld(renderer,scene,detail,fall)
 const done=v=>{if(!host)$('#progress').value++;return v}
 const [buildings,{height:terrain},ways,trees]=await Promise.all([
   loadBuildings(),loadTerrain(),loadWays(),
   fetch(new URL('./data/trees.json',import.meta.url)).then(r=>{if(!r.ok)throw Error('Baumdaten fehlen');return r.json()})
 ].map(p=>p.then(done)))
 status.textContent='Häuser und Strassen aufbauen …'
 await nextPaint()
 const paths=sidewalks(ways,terrain),height=paths.height
 const floor=ground(buildings,height,paths.passable)
 const kontakt=bodenkontakt(THREE,buildings,floor)
 const model={THREE,root,kit,material,buildings,ways,trees,height,ground:floor,kontakt,dachformen:dachformen()}
 const monument=soldatendenkmal(model)
 const updateWays=drawWays({...model,height:paths.base})
 const updatePaths=paths.draw(model)
 const updateTerrain=drawTerrain({...model,height:paths.base,surface:updateWays.surface})
 const water=waterways(model)
 fall.strassen(ways,buildings)
 const ton=ortston(model,water),uhr=spieluhr()
 const wetter=einsatz?null:wetterwahl(klima,uhr,ton)
 let zuletzt=null,zustand=uhr.tick()
 uferleben(model)
 const updateHouses=drawHouses(model)
 drawMarkings(model)
 landmarks(model)
 streetLife(model)
 athletics(model)
 addWalls(model)
 gardenSeats(model)
 prepareGardens(model)
 hofdetails(model)
 const guide=streets(ways,floor,height)
 streetSigns(model,guide.list)
 strassenrand(model)
 grundstuecke(model)
 const homes=homeVisits(model)
 vorplatzautos(model,homes)
 strassenleben(model,guide,homes)
 hausgarten(model,guide,homes)
 const updateAutos=zeichneAutos(model)
 const updateGardens=drawGardens(model)
 const updateTrees=drawTrees(model)
 if(einsatz)model.baumsicht=updateTrees.baumsicht
 kit.finish()
 detail.traverse(o=>o.layers.enable(2))
 const updateDetails=sichtweite(detail,THREE,einsatz)
 if(einsatz)ortsfesteKarte(scene,root,detail)
 const innen=innenraeume(model,scene)
 const ziele=[...places,...innen.raeume.map(r=>r.ziel)]
 const player=Object.assign(host?.state.p??{},places[0],{air:false})
 const haken=greifhaken(model,player)
 const dachnamen=new Map(innen.raeume.map(r=>[r.id,r.name]))
 dachnamen.set(191613311,'Bahnhof')
 dachnamen.set(-9842944,'Gleis 3')
 const seil=hakenbild(THREE,scene,camera,haken,player,einsatz)
 // Gleicher Kartenaufbau, getrennte Eingaben, Simulation und Spielstände.
 const luft=flugdetails()
 function umgebung(x,z,station,ctx){
   monument.update(x,z,performance.now()*.001)
   // Auch nach «Zum Heli» sowie während des Absprungs verläuft die
   // Kartenarbeit weiter in kleinen Schritten. Erst nach dem Abarbeiten
   // der Bodendetails übernimmt wieder die normale Nahbereichslogik.
   const phase=ctx?.phase
   // Auch vor dem Abheben und knapp über Grund bleiben die vielen
   // Geländekacheln im Arbeitsbudget der Landung. Die Bodenstufe selbst
   // ist identisch mit der des Fussgängers.
   const flug=station||phase==='ride'||phase==='fall'||phase==='chute'||
     phase==='vehicle'&&(ctx.vehicles.imHeli||camera.position.y-height(x,z)>32)
   if(flug||luft.aktiv){
     const landung=!station&&(!flug||camera.position.y-height(x,z)<48)
     kontakt.update(camera.position.x,camera.position.z)
     if(luft.planen(station,camera,x,z,landung)){
       updateTerrain(x,z,luft)
       updateTrees(x,z,luft)
       updateAutos(x,z,luft)
       updateGardens(x,z,luft)
       updateWays(x,z,luft)
       updatePaths(x,z,luft)
       updateHouses(x,z)
       updateDetails(x,z,!landung,luft.stufe===0?0:110)
     }
     if(luft.weiter(ctx?.options?.low)&&!flug)luft.verlassen()
     return
   }
   kontakt.update(x,z)
   updateTerrain(x,z)
   updateWays(x,z)
   updatePaths(x,z)
   updateHouses(x,z)
   updateTrees(x,z)
   updateGardens(x,z)
   updateAutos(x,z)
   updateDetails(x,z)
 }
 if(einsatz){
   status.textContent='Einsatz und Ausrüstung vorbereiten …'
   done()
   const {startEinsatz,error}=await modul
   if(error)throw error
   return startEinsatz({...host,model,monument,scene,camera,renderer,canvas,player,floor,innen,haken,netz:haken.netz,
     seil,uhr,fall,shade,ton,umgebung,height,einsammeln:updateDetails.einsammeln})
 }
 let selectedTarget=null,ride=null
 let lastTime=0,frame=0,dirty=true
 let eyeBase=floor.stand(player)
 const held=new Set(),axis={x:0,y:0}
 function resize(){
   const w=innerWidth,h=innerHeight
   renderer.setPixelRatio(Math.min(devicePixelRatio,1.5,Math.sqrt(2200000/(w*h))))
   renderer.setSize(w,h,false)
   camera.fov=w<h?83:68
   camera.aspect=w/h
   camera.updateProjectionMatrix()
   if(atlas.open)plan.open(player)
   refresh()
 }
 function refresh(){
   dirty=true
   if(!frame)frame=requestAnimationFrame(draw)
 }
 function render(){
   const {x,z,yaw,pitch,air}=player,y=floor.stand(player)
   umgebung(x,z)
   camera.position.set(x,air?y+108:eyeBase+1.68,z)
   camera.rotation.set(pitch,-yaw,0,'YXZ')
   const haus=innen.update(player)
   const jetzt=performance.now()
   zustand=uhr.tick(zuletzt===null?0:Math.max(0,jetzt-zuletzt)/1000,Date.now(),reduceMotion.matches)
   zuletzt=jetzt
   shade(x,y,z,zustand)
   const dach=fall.update(camera,zustand,player)
   ton.update(player,zustand,!!haus,dach)
   wetter.anzeige(zustand)
   seil.zeichnen(!!ride)
   renderer.render(scene,camera)
   $('#north').style.transform='rotate('+(-yaw)+'rad)'
   const lift=$('#lift')
   lift.hidden=!!ride||player.dachY!==undefined||!amLift(player)
   if(!lift.hidden)lift.querySelector('span').textContent=player.unten?'Lift zu Gleis 1':'Lift zur PU West'
   const near=places.reduce((p,q)=>Math.hypot(x-p.x,z-p.z)<Math.hypot(x-q.x,z-q.z)?p:q)
   const distance=Math.hypot(x-near.x,z-near.z)
   if(selectedTarget&&Math.hypot(x-selectedTarget.x,z-selectedTarget.z)>4)selectedTarget=null
   const district=haus??dachnamen.get(haken.dachId())??(ride?'Lift':player.unten?'PU West':selectedTarget?.label??(distance<17?near.name:guide.nearest(x,z)||(distance<76?near.name:'Oberaargau')))
   const region=haken.fahrt?'Seil':player.dachY!==undefined?'Dach':haus?'Innen':'BE'
   if($('.district small').textContent!==region)$('.district small').textContent=region
   if($('#location').textContent!==district)$('#location').textContent=district
 }
 const reduceMotion=matchMedia('(prefers-reduced-motion:reduce)')
 let rippleTimer=0
 const suspended=()=>menu.open||atlas.open||klima.open||document.hidden
 function ruhe(){
   zuletzt=null
   clearTimeout(rippleTimer)
   ton.pause(true)
 }
 function weiter(){
   if(suspended())return
   zuletzt=null
   ton.pause(false)
   focusWorld()
 }
 function draw(t){
   frame=0
   if(suspended())return
   const dt=Math.max(0,Math.min((t-lastTime)/1000,ride?.32:.08))
   lastTime=t
   if(ride){
     ride.t+=reduceMotion.matches?6.42:dt
     const shot=liftFahrt(ride.start,ride.t)
     for(const key of ['x','z','yaw','pitch','unten'])player[key]=shot[key]
     eyeBase=shot.y
     model.westLift(shot.y,shot.low,shot.high)
     if(shot.fertig)ride=null
     render()
     if(ride)frame=requestAnimationFrame(draw)
     return
   }
   const down=k=>+held.has(k)
   const u=down('KeyD')-down('KeyA')+axis.x,v=down('KeyW')-down('KeyS')-axis.y
   const turn=down('ArrowRight')-down('ArrowLeft'),tilt=down('ArrowUp')-down('ArrowDown')
   const zug=!!haken.fahrt
   const moving=!!(u||v||turn||tilt||zug)
   if(moving){
     player.yaw+=turn*dt*1.88
     player.pitch=clamp(player.pitch+tilt*dt*1.32,-1.54,1.52)
     const s=Math.sin(player.yaw),c=Math.cos(player.yaw)
     const fast=held.has('ShiftLeft')||held.has('ShiftRight')
     const step=(player.air?(fast?70:31):(fast?6.2:2.65))*dt/Math.max(1,Math.hypot(u,v))
     const dx=(c*u+s*v)*step,dz=(s*u-c*v)*step
     if(zug)haken.schritt(dt)
     else if(player.air){
        if(floor.inside(player.x+dx,player.z+dz)){player.x+=dx;player.z+=dz}
     }else if(player.dachY!==undefined)haken.gehen(player,dx,dz)
     else floor.walk(player,dx,dz)
   }
   // Kurze Federung über die gemessene Laufhöhe. Nach einem Bordstein
   // oder Tritt bleibt der Blick auch beim Loslassen der Taste in Bewegung.
   const floorY=floor.stand(player),delta=floorY-eyeBase
   const settle=Math.abs(delta)>.001
   if(zug||player.dachY!==undefined||!settle||player.air||Math.abs(delta)>.52)eyeBase=floorY
   else eyeBase+=delta*(1-Math.exp(-dt*19))
   const start=performance.now()
   if(dirty||moving||settle)render()
   dirty=false
   clearTimeout(rippleTimer)
   if((moving||settle)&&!frame)frame=requestAnimationFrame(draw)
   else{
     // Im Stand für den Niederschlag öfter zeichnen. Auch bei ruhigem
     // Bild laufen die Spieluhr und die Geräuschkulisse weiter.
     const aktiv=zustand.regen+zustand.schnee>.01||zustand.sturm>.2||zustand.wechsel
     const ms=reduceMotion.matches?1000:aktiv?44:!player.air&&water.near(player.x,player.z)?68:102
     rippleTimer=setTimeout(refresh,Math.max(ms,performance.now()-start))
   }
 }
 function focusWorld(){canvas.focus({preventScroll:true});lastTime=performance.now();refresh()}
 const stick=$('#stick'),knob=$('#stick i')
 let touch,drag,prior
 function release(){
   held.clear();axis.x=axis.y=0
   knob.style.transform=''
   drag=touch=null
 }
 function unlock(){
   release()
   if(document.pointerLockElement===canvas)document.exitPointerLock()
 }
 function lift(){
   if(ride||player.dachY!==undefined||suspended()||!amLift(player))return
   release()
   selectedTarget=null
   ride={start:{...player},t:0}
   focusWorld()
 }
 $('#lift').onclick=lift
 function seilaktion(ab=false){
   if(suspended()||ride||player.air||player.unten)return
   seil.aktion(ab)
   focusWorld()
 }
 $('#schuss').onclick=()=>seilaktion()
 $('#abstieg').onclick=()=>seilaktion(true)
 function openPlan(){
   if(ride)return
   if(atlas.open)return
   unlock()
   if(menu.open)menu.close()
   ruhe()
   atlas.showModal()
   planTip()
   plan.open(player)
 }
 function pause(){
   unlock()
   ruhe()
   menu.showModal()
 }
 function zeigeWetter(){
   if(ride||klima.open)return
   unlock()
   ruhe()
   if(menu.open)menu.close()
   wetter.oeffnen(zustand)
 }
 function aerial(on){
   if(ride||haken.fahrt)return
   if(on){
     prior={x:player.x,z:player.z,unten:player.unten,ebene:player.ebene,dachY:player.dachY}
     haken.reset()
     player.ebene=undefined
     player.unten=false
     selectedTarget=null
   }
   else if(!floor.valid(player.x,player.z)||((prior.unten||prior.ebene!==undefined||prior.dachY!==undefined)&&Math.hypot(player.x-prior.x,player.z-prior.z)<.01))Object.assign(player,prior)
   player.air=on
   eyeBase=floor.stand(player)
   player.pitch=on?-1.12:0
   $('#air').setAttribute('aria-pressed',String(on))
   $('#air span').textContent=on?'Zu Fuss':'Vogelblick'
   focusWorld()
 }
 function move(x,z,view,label){
   const place=ziele.find(p=>p.x===x&&p.z===z)
   const unten=!!(view??place)?.unten
   if(!floor.valid(x,z,unten,view?.ebene)){
     $('#tip').textContent='Dieser Punkt ist versperrt. Wähle eine Strasse oder einen freien Platz.'
     return
   }
   if(atlas.open)atlas.close()
   if(menu.open)menu.close()
   if(player.air)aerial(false)
   haken.reset()
   selectedTarget=label||place?.raum?{x,z,label:label??place.name}:null
   player.unten=unten
   player.ebene=view?.ebene
   Object.assign(player,view??{x,z,yaw:place?.yaw??player.yaw,pitch:place?.pitch??.058})
   eyeBase=floor.stand(player)
   focusWorld()
 }
 const plan=createPlan($('#paper'),{ways,buildings,places:ziele,move,valid:floor.valid})
 function planTip(){
   $('#tip').textContent=atlas.classList.contains('innen')
     ?'Der Name führt vor die Tür. Im Treppenhaus links hinauf und rechts hinunter.'
     :atlas.classList.contains('bahn')
     ?'Tippe auf die blaue Linie zwischen Bahnhof und Ribimatte oder wähle einen Einstieg.'
     :atlas.classList.contains('wege')
       ?'Tippe auf eine gestrichelte Linie oder wähle einen der acht Einstiege.'
       :'Tippe auf eine freie Stelle im Plan oder wähle einen Ort.'
 }
 const routen=[['#fusswege','wege','trail'],['#puost','bahn','passage'],['#raeume','innen','raum']]
 for(const [id,gruppe,filter] of routen)$(id).onclick=()=>{
   const on=!atlas.classList.contains(gruppe)
   for(const [btn,klasse] of routen){
     const aktiv=on&&btn===id
     atlas.classList.toggle(klasse,aktiv)
     $(btn).setAttribute('aria-pressed',String(aktiv))
   }
   planTip()
   plan.footways(on?filter:null)
   $('#places').scrollTop=0
 }
 shopWalk($('#shopwalk'),floor,move,plan.showFront)
 // Nur für tatsächlich besuchte Strassen und erst nach Aufbau aller Hindernisse.
 const ausblicke=new Map()
 function punkte(strasse){
   if(!ausblicke.has(strasse))ausblicke.set(strasse,standorte(model,guide,strasse))
   return ausblicke.get(strasse)
 }
 const stepStreet=streetWalk($('#streetwalk'),guide.list,plan,move,homes,punkte)
 $('#plan').onclick=$('#showMap').onclick=openPlan
 $('#pause').onclick=pause
 $('#wetter').onclick=$('#zumWetter').onclick=zeigeWetter
 klima.onclose=weiter
 $('#air').onclick=()=>aerial(!player.air)
 $('#reset').onclick=()=>move(places[0].x,places[0].z)
 $('#plus').onclick=()=>plan.zoom(1.6)
 $('#minus').onclick=()=>plan.zoom(1/1.6)
 $('#center').onclick=plan.center
 for(const p of places){
   const b=document.createElement('button')
   b.textContent=p.label??p.name
   if(p.trail)b.dataset.trail=""
   if(p.passage)b.dataset.passage=""
   if(p.target)b.title=p.target
   b.onclick=()=>move(p.x,p.z)
   $('#places').append(b)
 }
 const stockwahl=$('#stock'),blicke=[]
 function stockziel(titel,blick){
   stockwahl.add(new Option(titel,String(blicke.length)))
   blicke.push(blick)
 }
 for(const r of innen.raeume){
   const pair=document.createElement('div')
   const front=document.createElement('button'),inside=document.createElement('button')
   front.textContent=r.name
   front.title=r.name+' · Zum Eingang'
   front.onclick=()=>move(r.ziel.x,r.ziel.z)
   const text=document.createElement('span')
   text.textContent='Drinnen'
   inside.append(text)
   inside.setAttribute('aria-label',r.name+' · Drinnen starten')
   const blick=r.sicht(...r.start)
   inside.onclick=()=>move(blick.x,blick.z,blick)
   pair.append(front,inside)
   $('#raumwahl').append(pair)
   for(const og of r.etagen)
     stockziel(r.name+' · '+etagenname(og.nr)+' · '+og.titel,r.sicht(...og.start,og.nr))
   for(const {name,blick} of galerieziele(r))
     stockziel(r.name+' · Schlafgalerie · '+name,blick)
   if(r.galerie)stockziel(r.name+' · Galerie',r.sicht(...r.galerie))
 }
 $('#zurEtage').onclick=()=>{
   const blick=blicke[stockwahl.selectedIndex]
   move(blick.x,blick.z,blick)
 }
 for(const d of [atlas,menu]){
   d.querySelector('[data-close]').onclick=()=>d.close()
   d.onclose=()=>{if(d===atlas)plan.close();weiter()}
 }
 addEventListener('resize',resize)
 addEventListener('blur',release)
 document.addEventListener('visibilitychange',()=>{release();if(document.hidden)ruhe();else weiter()})
 addEventListener('keydown',e=>{
   if(e.ctrlKey||e.metaKey||e.altKey)return
   if(klima.open)return
   if(atlas.open||menu.open){
     if(atlas.open&&e.code==='KeyM'&&!e.repeat&&e.target.tagName!=='SELECT')atlas.close()
     return
   }
   if(e.code==='Escape'&&!e.repeat){e.preventDefault();pause();return}
   if(ride)return
   if(e.code==='KeyT'&&!e.repeat){e.preventDefault();zeigeWetter();return}
   if(e.code==='KeyG'||e.code==='KeyB'){
     e.preventDefault()
     if(!e.repeat)seilaktion(e.code==='KeyB')
     return
   }
   if(e.code==='KeyE'&&!e.repeat){lift();return}
   if(e.code==='KeyM'&&!e.repeat){openPlan();return}
   if(e.code==='KeyR'&&!e.repeat){e.preventDefault();stepStreet(0);return}
   if((e.code==='KeyN'||e.code==='KeyP')&&!e.repeat){
     e.preventDefault()
     stepStreet(e.code==='KeyN'?1:-1)
     return
   }
   if(e.code==='KeyF'&&!e.repeat){aerial(!player.air);return}
   if(!/^(Key[WASD]|ShiftLeft|ShiftRight|Arrow(Left|Right|Up|Down))$/.test(e.code))return
   e.preventDefault()
   held.add(e.code)
   refresh()
 })
 addEventListener('keyup',e=>held.delete(e.code))
 canvas.oncontextmenu=e=>e.preventDefault()
 canvas.onpointerdown=e=>{
   if(e.button===2){e.preventDefault();seilaktion();return}
   if(drag||ride||suspended())return
   drag={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false}
   if(document.pointerLockElement!==canvas)canvas.setPointerCapture(e.pointerId)
 }
 canvas.onpointermove=e=>{
   if(ride||suspended())return
   let x=e.movementX,y=e.movementY
   if(document.pointerLockElement!==canvas){
      if(drag?.id!==e.pointerId)return
      x=e.clientX-drag.x;y=e.clientY-drag.y
      drag.x=e.clientX;drag.y=e.clientY
      if(Math.abs(x)+Math.abs(y)>1)drag.moved=true
   }
   const mult=e.pointerType==='touch' ? .0052 : .0035
   player.yaw+=x*mult
   player.pitch=clamp(player.pitch-y*mult,-1.54,1.52)
   refresh()
 }
 canvas.onpointerup=e=>{
   if(e.button===2)return
   if(e.pointerType==='mouse'&&e.button===0&&drag&&!drag.moved&&!document.pointerLockElement)
     canvas.requestPointerLock?.()?.catch?.(()=>{})
   drag=null
 }
 canvas.onpointercancel=()=>{drag=null}
 document.onpointerlockchange=()=>{drag=null}
 function steer(e){
   if(ride)return
   const r=stick.getBoundingClientRect(),dx=e.clientX-r.left-r.width/2,dy=e.clientY-r.top-r.height/2
   const m=Math.max(32,Math.hypot(dx,dy))
   axis.x=dx/m;axis.y=dy/m
   knob.style.transform='translate('+axis.x*32+'px,'+axis.y*32+'px)'
   refresh()
 }
 stick.onpointerdown=e=>{touch=e.pointerId;stick.setPointerCapture(touch);steer(e)}
 stick.onpointermove=e=>{if(e.pointerId===touch)steer(e)}
 stick.onlostpointercapture=()=>{axis.x=axis.y=0;touch=null;knob.style.transform=''}
 $('#status').textContent='Bahnhofplatz vorbereiten …'
 done()
 await nextPaint()
 resize()
 render()
 dirty=false
 done()
 $('#load').hidden=true
 $('main').hidden=false
 canvas.focus()
 setTimeout(()=>{$('#hints').style.opacity='0'},8000)
}
function fail(e){
 console.error(e)
 $('#load').hidden=false
 $('main').hidden=true
 $('#progress').hidden=true
 $('#status').textContent='Karte konnte nicht geladen werden. '+e.message
 const retry=document.createElement('button')
 retry.textContent='Erneut laden'
 retry.onclick=()=>location.reload()
 $('#load').append(retry)
}
if(canvas){
 if(new URLSearchParams(location.search).get('einsatz')==='1'){
   // Alte Lesezeichen öffnen denselben Modus im Hauptspiel.
   location.replace('../?einsatz=1')
 }else{
   canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fail(Error('Die Grafikkarte wurde zurückgesetzt.'))})
   start().catch(fail)
 }
}
