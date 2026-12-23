// Modell und Paarwahl gehen über die Kapitelgrenze. Jede neue Ausgabe erhält
// ihre eigene Startmunition, Werkstattvorgaben und Seriennummern der Beute.
import {GUNS,makeGun,applyDefault,planGun,variantFor,weaponSpec} from './weapons.js'
import {initialReserve} from './bilanz.js'
import {fitsSlot,canPair,config} from './ausruestung.js'
import {reihe,karte,platznamen} from './trageplan.js'
import {kapitel} from './swiss-reihenfolge.js'
import {spielorte} from './extras.js'

const regulär=['pistol','compact','revolver','eagle','mp','mp5','uzi','carbine','sg550','akm','lever','rifle','pump','double','lmg','rotation']
const fest=(s,j)=>s.op==='swiss13'&&j>0
export function sortiment(s,j){
 if(fest(s,j))return [j===1?'sg550':'m82']
 return [...new Set([...regulär,...(s.sw?.mitgebracht??[]),...(!s.sw?s.w.slots.map(g=>g?.id).filter(Boolean):[])])].filter(id=>fitsSlot(id,j))
}
export function vorschlag(s){
 const belegt=new Set()
 // Erst die verbindlichen Plätze reservieren, dann die übrigen befüllen.
 const wahl=[]
 for(const j of s.op==='swiss13'?[1,2,0]:[0,1,2]){
  const frei=sortiment(s,j),id=[s.sw?.mitgebracht?.[j],s.w.slots[j]?.id,...frei].find(k=>frei.includes(k)&&!belegt.has(k))
  belegt.add(id);wahl[j]=id
 }
 return wahl
}
export function uebergang(s,alt){
 const modelle=alt.w.slots.map((g,j)=>g&&!(alt.op==='swiss13'&&g.id==='m82')&&fitsSlot(g.id,j)?g.id:null)
 s.sw.mitgebracht=modelle
 s.sw.paarwahl=modelle.map((k,j)=>!!(k&&canPair(k)&&alt.w.slots[j].akimbo))
 s.sw.auswahlOffen=true
 return s
}
export function planGueltig(s){
 const {auswahlOffen,mitgebracht,paarwahl}=s.sw
 if(auswahlOffen===undefined&&mitgebracht===undefined&&paarwahl===undefined)return true
 return auswahlOffen===true&&!s.sw.probe&&s.t===0&&s.stage===1&&Array.isArray(mitgebracht)&&mitgebracht.length===3&&
  mitgebracht.every((k,j)=>k===null||fitsSlot(k,j)&&mitgebracht.indexOf(k)===j)&&
  (paarwahl===undefined||Array.isArray(paarwahl)&&paarwahl.length===3&&paarwahl.every((p,j)=>p===false||p===true&&canPair(mitgebracht[j])))
}
export function ausgabeplan(s,ids,paare=[]){
 if(s.t!==0||!s.op||ids.length!==3||new Set(ids).size!==3||!reihe.every(j=>sortiment(s,j).includes(ids[j])))return null
 const w={...s.w,slots:[]}
 for(const j of reihe){
  const id=ids[j],alt=s.w.slots[j]
  let g
  if(id===alt?.id)g=structuredClone(alt)
  else{
   g=applyDefault(w,makeGun(id))
   g.reserve=initialReserve(s,g)
  }
  const bisher=s.sw?.mitgebracht?.indexOf(id)??-1
  const paar=paare[j]??(canPair(id)&&bisher>=0?s.sw.paarwahl?.[bisher]:undefined)
  if(paar!=null&&paar!==g.akimbo){
   if(!canPair(id))return null
   const umbau=planGun(g,variantFor(w,g),{...config(g),akimbo:paar},true,w)
   if(!umbau.ok)return null
   g=umbau.gun
  }
  w.slots[j]=g
 }
 return w
}
export function bestaetigen(s,ids,paare){
 const w=ausgabeplan(s,ids,paare)
 if(!w)return false
 s.w=w;s.startSide=ids[0];s.startGuns=ids.slice(1)
 if(s.sw){delete s.sw.mitgebracht;delete s.sw.auswahlOffen;delete s.sw.paarwahl}
 return true
}

export function startauswahl(s,begin){
 const feld=document.getElementById('ausgabeplan'),m=spielorte[s.op]
 const ids=vorschlag(s),paare=[],zeilen=[]
 const liste=feld.querySelector('section'),info=feld.querySelector('p')
 feld.querySelector('h2').textContent=s.sw?kapitel(m):m.title
 info.textContent=s.op==='swiss01'?'Die Waffen liegen nach dem Intro im Koffer im Schlafzimmer.':
  s.op==='swiss13'?'Für den Zugschutz sind SG 550 und M82 mit Zielfernrohr reserviert.':
  s.sw?.mitgebracht?'Mitgeführte Modelle sind vorgemerkt. Die Ausgabe füllt die Startmunition auf.':
  s.sw?'Weitere Waffen findest du im Einsatz. Achte auf die beleuchteten Spinde.':'Deine Auswahl gilt für diesen Einsatz.'
 liste.replaceChildren()
 function aktualisieren(){
  const w=ausgabeplan(s,ids,paare)
  feld.querySelector('.red').disabled=!w
  for(const j of reihe){
   const {auswahl,führung,knopf,stand,details}=zeilen[j]
   for(const o of auswahl.options)o.disabled=o.value!==ids[j]&&ids.includes(o.value)
   auswahl.value=ids[j]
   führung.hidden=!canPair(ids[j])
   if(!w){stand.textContent='Diese Kombination ist nicht verfügbar.';continue}
   const g=w.slots[j],k=karte(w,j)
   knopf.checked=g.akimbo
   stand.textContent=k.stand?(g.akimbo?'L | R  ':'')+k.stand:'Ohne Magazin'
   const tipp=weaponSpec(w,g).hint
   details.textContent=[tipp?.startsWith(k.info)?'':k.info,tipp].filter(Boolean).join(' · ')
  }
 }
 for(const j of reihe){
  const row=document.createElement('div')
  row.className='ausgabeZeile'
  row.innerHTML='<b></b><div><label><small></small><select></select></label><span></span></div><div><output></output><label><input type="checkbox"> Waffenpaar</label></div>'
  const auswahl=row.querySelector('select'),knopf=row.querySelector('input')
  row.querySelector('b').textContent='0'+(reihe.indexOf(j)+1)
  row.querySelector('small').textContent=platznamen[j]+(fest(s,j)?' · fest':'')
  for(const id of sortiment(s,j)){
   const o=new Option(GUNS[id].name+(regulär.includes(id)||fest(s,j)?'':' · mitgeführt'),id)
   auswahl.add(o)
  }
  auswahl.disabled=fest(s,j)
  auswahl.onchange=()=>{ids[j]=auswahl.value;paare[j]=undefined;aktualisieren()}
  knopf.onchange=()=>{paare[j]=knopf.checked;aktualisieren()}
  zeilen[j]={auswahl,knopf,führung:knopf.parentNode,stand:row.querySelector('output'),details:row.querySelector('span')}
  liste.append(row)
 }
 aktualisieren()
 feld.querySelector('.red').onclick=()=>{
  if(!bestaetigen(s,ids,paare))return
  feld.close();begin(s)
 }
 feld.querySelector('[data-back]').onclick=()=>feld.close()
 feld.showModal()
 feld.scrollTop=0
}
