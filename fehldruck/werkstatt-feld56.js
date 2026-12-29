// Ein Exemplar pro Auswahl, getrennt von Profilen und Kontrollpunkten.
// Die Menüpunkte und das Munitionsbudget stammen aus dem normalen Feldmenü.
import {befehle,befehl,seitlich53,uebertrageFeld53,zweibein58} from './umbau53.js'
const schalter={bauMess:'mess',bauHybrid:'waerme',bauStativ:'stativ',bauGurt:'gurt',bauImpuls:'impuls'}
export function feldprobe(el,refresh){
 const auswahl=new Map(),fach=el('Feld'),liste=el('FeldWahl'),info=el('FeldInfo')
 const loesche=id=>auswahl.delete(id)
 function zeige(grund){
  const {id}=grund,plan=auswahl.get(id)
  if(!plan&&!befehle(null,grund).length){
   fach.hidden=true
   liste.replaceChildren()
   return grund
  }
  const g=structuredClone(grund)
  const s={t:0,w:{slot:0,slots:[g]}}
  info.textContent=''
  if(!uebertrageFeld53(g,plan)){
   loesche(id)
   info.textContent='Die gewählte Kassette reicht für diese Belegung nicht aus. Die Hauptladung ist wieder eingesetzt.'
  }else if(plan){
   const b={...g.bau53}
   if(g.optic==='side'&&plan.seite!=null)b.seite=!!g.zoom
   if(Object.keys(b).length)auswahl.set(id,b)
   else loesche(id)
  }
  const optionen=befehle(s,g)
  fach.hidden=!optionen.length
  liste.replaceChildren()
  if(fach.hidden)return grund
  function taste(key,text,gedrueckt){
   const knopf=document.createElement('button')
   knopf.dataset.feld=key
   knopf.textContent=text
   if(gedrueckt!=null)knopf.setAttribute('aria-pressed',String(gedrueckt))
   knopf.onclick=()=>{
    if(key==='reset')loesche(id)
    else{
     // Ein Klick verändert nie das von der laufenden Animation verwendete Exemplar.
     const kopie=structuredClone(s),neu=kopie.w.slots[0]
     if(!befehl(kopie,neu,key,e=>{if(e.type==='hint')info.textContent=e.text}))return
     const b={...neu.bau53}
     if(neu.optic==='side')b.seite=!!neu.zoom
     auswahl.set(id,b)
    }
    refresh()
    const ziel=liste.querySelector('[data-feld="'+key+'"]')??liste.firstElementChild
    ziel?.focus({preventScroll:true})
   }
   liste.append(knopf)
  }
  for(const [k,text] of optionen){
   const an=k==='bauSeite'?seitlich53(g):schalter[k]?!!g.bau53?.[schalter[k]]:null
   taste(k,k==='bauStativ'&&zweibein58(g)?text.replace('Kantenstütze','Zweibein auflegen'):text,an)
  }
  if(auswahl.has(id))taste('reset','Feldteile zurücksetzen')
  return g
 }
 return {zeige,loesche,wahl:id=>auswahl.get(id),leeren(){auswahl.clear();fach.open=false}}
}
