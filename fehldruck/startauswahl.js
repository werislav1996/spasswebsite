// Modell und Paarwahl gehen über die Kapitelgrenze. Jede neue Ausgabe erhält
// ihre eigene Startmunition, Werkstattvorgaben und Seriennummern der Beute.
import {GUNS,makeGun,applyDefault,planGun,variantFor,weaponSpec} from './weapons.js'
import {book,initialReserve} from './bilanz.js'
import {taktisch53,fitsSlot,canPair,waehleTeil} from './ausruestung.js'
import {reihe,karte,platznamen,klassen} from './trageplan.js'
import {leitstandBestuecken} from './swiss-adlerauge-funde.js'
import {kapitel} from './swiss-reihenfolge.js'
import {spielorte} from './extras.js'

const regulär=['pistol','compact','revolver','eagle','mp','mp5','uzi','carbine','sg550','akm','lever','rifle','pump','double','lmg','rotation']
const adlerVorgabe=(s,j)=>s.op==='swiss13'&&j>0&&j<3
export function sortiment(s,j,alle=book.startwaffen){
 if(j===3)return taktisch53
 if(alle)return klassen.flatMap(([,modelle])=>modelle.filter(id=>fitsSlot(id,j)))
 if(adlerVorgabe(s,j))return [j===1?'sg550':'m82']
 return [...new Set([...regulär,...(s.sw?.mitgebracht??[]),...(!s.sw?s.w.slots.map(g=>g?.id).filter(Boolean):[])])].filter(id=>fitsSlot(id,j))
}
export function vorschlag(s,alle=book.startwaffen){
 const belegt=new Set()
 // Beim Zugschutz SIG SG 550 und Barrett M82A1 auch mit freier Auswahl vorschlagen.
 const wahl=[]
 for(const j of s.op==='swiss13'?[1,2,0]:[0,1,2]){
  const frei=sortiment(s,j,alle),standard=s.w.slots[j]?.id
  const id=[adlerVorgabe(s,j)?standard:s.sw?.mitgebracht?.[j],standard,...frei].find(k=>frei.includes(k)&&!belegt.has(k))
  belegt.add(id);wahl[j]=id
 }
 const geraet=s.sw?.mitgebracht?.[3]??s.w.slots[3]?.id
 if(geraet&&!belegt.has(geraet)&&fitsSlot(geraet,3))wahl[3]=geraet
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
 return auswahlOffen===true&&!s.sw.probe&&s.t===0&&s.stage===1&&Array.isArray(mitgebracht)&&[3,4].includes(mitgebracht.length)&&
  mitgebracht.every((k,j)=>k===null||fitsSlot(k,j)&&mitgebracht.indexOf(k)===j)&&
  (paarwahl===undefined||Array.isArray(paarwahl)&&paarwahl.length===mitgebracht.length&&paarwahl.every((p,j)=>p===false||p===true&&canPair(mitgebracht[j])))
}
export function ausgabeplan(s,ids,paare=[],alle=book.startwaffen){
 if(s.t!==0||!s.op||![3,4].includes(ids.length)||new Set(ids).size!==ids.length||!reihe.every(j=>j===3&&ids[j]==null||sortiment(s,j,alle).includes(ids[j])))return null
 const w={...s.w,slots:[]}
 for(const j of reihe){
  const id=ids[j],alt=s.w.slots[j]
  if(j===3&&!id)continue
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
   const variante=variantFor(w,g)
   const umbau=planGun(g,variante,waehleTeil(g,'akimbo',paar,variante),true,w)
   if(!umbau.ok)return null
   g=umbau.gun
  }
  w.slots[j]=g
 }
 return w
}
export function bestaetigen(s,ids,paare,alle=book.startwaffen){
 const w=ausgabeplan(s,ids,paare,alle)
 if(!w)return false
 s.w=w;s.startSide=ids[0];s.startGuns=ids.slice(1,3)
 if(ids[3])s.startGeraet53=ids[3];else delete s.startGeraet53
 if(s.op==='swiss13')leitstandBestuecken(s)
 if(s.sw){delete s.sw.mitgebracht;delete s.sw.auswahlOffen;delete s.sw.paarwahl}
 return true
}

export function startauswahl(s,begin,alle=book.startwaffen){
 const feld=document.getElementById('ausgabeplan'),m=spielorte[s.op]
 const ids=vorschlag(s,alle),paare=[],zeilen=[]
 const liste=feld.querySelector('section'),info=feld.querySelector('p')
 feld.querySelector('header small').textContent=alle?'Materialausgabe   /   Alle Waffen freigeschaltet':'Materialausgabe   /   Ausrüstung'
 feld.querySelector('h2').textContent=s.sw?kapitel(m):m.title
 info.textContent=s.op==='swiss01'?'Die Waffen liegen nach dem Intro im Koffer im Schlafzimmer.':
  s.op==='swiss13'&&alle?'Für den Zugschutz empfehlen wir die M82. Wählst du sie ab, liegt sie im Leitstand links am mittleren Fenster.':
  s.op==='swiss13'?'Für den Zugschutz sind SIG SG 550 und Barrett M82A1 mit Zielfernrohr reserviert.':
  s.sw?.mitgebracht?'Mitgeführte Modelle sind vorgemerkt. Die Ausgabe füllt die Startmunition auf.':
  alle?'Zwei Hauptwaffen, eine Seitenwaffe und bei Bedarf ein taktisches Gerät wählen.':
  s.sw?'Weitere Waffen findest du im Einsatz. Achte auf die beleuchteten Spinde.':'Deine Auswahl gilt für diesen Einsatz.'
 if(!alle)info.textContent+=' Schliesse eine Mission ab, um alle Startwaffen freizuschalten.'
 liste.replaceChildren()
 function aktualisieren(){
  const w=ausgabeplan(s,ids,paare,alle)
  feld.querySelector('.red').disabled=!w
  for(const j of reihe){
   const {auswahl,führung,knopf,stand,details}=zeilen[j]
   for(const o of auswahl.options)o.disabled=o.value!==ids[j]&&ids.includes(o.value)
   auswahl.value=ids[j]??''
   führung.hidden=!canPair(ids[j])
   if(!w){stand.textContent='Diese Kombination ist nicht verfügbar.';continue}
   const g=w.slots[j],k=karte(w,j)
   if(!g){stand.textContent='Frei';details.textContent='Für einen Fund im Einsatz frei halten';continue}
   knopf.checked=g.akimbo
   stand.textContent=k.stand?(g.akimbo?'L | R  ':'')+k.stand:'Ohne Magazin'
   const tipp=weaponSpec(w,g).hint
   const kurz=g.akimbo&&(g.id==='double'?'Kurze Läufe ohne Schaft':g.id==='shockwave'?'Ohne Schulterstütze':'')
   details.textContent=[kurz,tipp?.startsWith(k.info)?'':k.info,tipp].filter(Boolean).join(' · ')
  }
 }
 for(const j of reihe){
  const row=document.createElement('div')
  row.className='ausgabeZeile'
  row.innerHTML='<b></b><div><label><small></small><select></select></label><span></span></div><div><output></output><label><input type="checkbox"> Waffenpaar</label></div>'
  const auswahl=row.querySelector('select'),knopf=row.querySelector('input')
  row.querySelector('b').textContent='0'+(reihe.indexOf(j)+1)
  const fest=!alle&&adlerVorgabe(s,j),frei=sortiment(s,j,alle)
  row.querySelector('small').textContent=platznamen[j]+(fest?' · fest':'')
  if(j===3)auswahl.add(new Option('Kein Gerät',''))
  if(alle){
   for(const [titel,modelle] of klassen){
    const gruppe=document.createElement('optgroup')
    gruppe.label=titel
    for(const id of modelle)if(frei.includes(id))gruppe.append(new Option(GUNS[id].name,id))
    if(gruppe.childElementCount)auswahl.append(gruppe)
   }
  }else for(const id of frei){
   const zusatz=j===3||regulär.includes(id)||fest?'':s.sw?' · mitgeführt':' · Werkstatt'
   auswahl.add(new Option(GUNS[id].name+zusatz,id))
  }
  auswahl.disabled=fest
  auswahl.onchange=()=>{ids[j]=auswahl.value||null;paare[j]=undefined;aktualisieren()}
  knopf.onchange=()=>{paare[j]=knopf.checked;aktualisieren()}
  zeilen[j]={auswahl,knopf,führung:knopf.parentNode,stand:row.querySelector('output'),details:row.querySelector('span')}
  liste.append(row)
 }
 aktualisieren()
 feld.querySelector('.red').onclick=()=>{
  if(!bestaetigen(s,ids,paare,alle))return
  feld.close();begin(s)
 }
 feld.querySelector('[data-back]').onclick=()=>feld.close()
 feld.showModal()
 feld.scrollTop=0
}
