import {bau136,schale136} from '../arms-136.js'
import {bake,group,plateLight} from '../arms-mesh.js'
import {gaemse} from './greifhaken.js'

// Das Originalmodell samt Tuschekante, Spule und Klauen, ohne die Arm-
// und Inventarlogik des Hauptspiels. Nur die Spielkamera sieht die Winde.
function seilwerfer(THREE,scene,camera){
 const rig=group(scene),body=group(rig),neu={}
 const modell={id:'gaemse',body,neu,lauf:group(body)}
 schale136(body,modell)
 bau136(modell)
 bake(body)
 body.scale.setScalar(.001)
 body.rotation.set(.095,.17,-.09)
 const kopf=neu.haken
 rig.add(kopf)
 kopf.scale.setScalar(.001)
 const seil=new THREE.Mesh(new THREE.CylinderGeometry(.012,.009,1,7),
   new THREE.MeshBasicMaterial({color:0xd6ac64}))
 const kern=new THREE.Mesh(new THREE.CylinderGeometry(.014,.011,1,7),
   new THREE.MeshBasicMaterial({color:0x231d1c,side:THREE.BackSide}))
 seil.add(kern)
 rig.add(seil)
 camera.layers.enable(3)
 rig.traverse(o=>o.layers.set(3))
 const vorn=new THREE.Vector3(0,0,-1),oben=new THREE.Vector3(0,1,0)
 const von=new THREE.Vector3(),bis=new THREE.Vector3(),zug=new THREE.Vector3(),zurueck=new THREE.Quaternion()
 return f=>{
   rig.visible=!!f&&!f.los
   if(!rig.visible)return
   plateLight(innerWidth,innerHeight,0)
   rig.position.copy(camera.position)
   rig.quaternion.copy(camera.quaternion)
   const aus=f.ab?1:Math.min(1,f.zeit/f.auswurf)
   body.position.set(Math.min(.193,.193*camera.aspect),-.181,-.305+.032*Math.sin(aus*Math.PI))
   neu.spule.rotation.x=f.zeit*(f.ab?-1:1)*gaemse.tempo/.046
   von.set(0,.025,-.348).applyQuaternion(body.quaternion).add(body.position)
   bis.copy(f.haken).sub(camera.position).applyQuaternion(zurueck.copy(rig.quaternion).invert())
   kopf.position.lerpVectors(von,bis,aus)
   zug.subVectors(kopf.position,von)
   const laenge=zug.length()
   seil.visible=laenge>.04
   if(!seil.visible){kopf.quaternion.copy(body.quaternion);return}
   zug.normalize()
   kopf.quaternion.setFromUnitVectors(vorn,zug)
   seil.position.lerpVectors(von,kopf.position,.5)
   seil.quaternion.setFromUnitVectors(oben,zug)
   seil.scale.y=laenge
 }
}

export function hakenbild(THREE,scene,camera,haken,p,einsatz=false){
 const $=id=>document.getElementById(id)
 const feld=$('gaemse'),knopf=$('schuss'),loesen=$('abstieg'),text=$('seiltext')
 const marke=$('anker'),mitte=$('korn'),info=$('seilinfo')
 const v=new THREE.Vector3(),werfer=seilwerfer(THREE,scene,camera)
 let timer,letzteMeldung
 function meldung(s){
   if(einsatz){letzteMeldung=s;return}
   clearTimeout(timer)
   info.textContent=s
   info.hidden=false
   timer=setTimeout(()=>{info.hidden=true},1800)
 }
 function zeichnen(lift){
   const f=haken.fahrt
   werfer(f)
   const aktiv=!lift&&!p.air&&!p.unten&&(!!f||haken.bereit())
   if(einsatz)return aktiv&&!f?haken.ziel():null
   feld.hidden=mitte.hidden=!aktiv
   const t=aktiv&&!f&&haken.ziel()
   marke.hidden=!t
   if(!aktiv){info.hidden=true;return}
   knopf.hidden=!!f
   loesen.hidden=p.dachY===undefined||!!f?.los
   if(!loesen.hidden)loesen.querySelector('span').textContent=f?'Lösen':'Abseilen'
   knopf.classList.toggle('bereit',!!t)
   text.textContent=t?Math.ceil(t.reichweite)+' m':'Gämse'
   if(t){
     camera.updateMatrixWorld()
     v.copy(t.haken).project(camera)
     marke.style.left=(50+50*v.x)+'%'
     marke.style.top=(50-50*v.y)+'%'
   }
 }
 function aktion(ab){
   if(haken.fahrt&&!ab)return
   letzteMeldung=null
   if(!einsatz)info.hidden=true
   if(ab){
     if(!haken.loesen()&&p.dachY!==undefined)meldung('Zum Dachrand gehen')
   }else if(!haken.feuern()){
     meldung(haken.bereit()?'Freie Dachkante anvisieren · '+gaemse.weite+' m':'Im Freien einsetzen')
   }
 }
 return {zeichnen,aktion,get meldung(){return letzteMeldung}}
}
