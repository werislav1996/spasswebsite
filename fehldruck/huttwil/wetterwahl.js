import {ziffern,himmel,ortszeit} from './tageslauf.js'

export function wetterwahl(dialog,uhr,ton){
 const $=id=>document.getElementById(id)
 const modus=$('zeitart'),stunde=$('stunde'),h=$('wetterart'),tonknopf=$('ortston')
 let klang=false,datum,auswahl
 for(const [key,name] of Object.entries(himmel))h.add(new Option(name,key))
 function zeitfeld(){
   const schweiz=modus.value==='ch'
   stunde.disabled=schweiz
   if(schweiz)stunde.value=Math.floor(ortszeit(Date.now()).stunde*60)
   $('uhrwert').value=ziffern(Number(stunde.value)/60)
   $('uhrwert').textContent=$('uhrwert').value
   stunde.setAttribute('aria-valuetext',$('uhrwert').value+' Uhr')
 }
 function setze(t){
   stunde.value=t
   modus.value='fest'
   zeitfeld()
 }
 stunde.oninput=()=>setze(stunde.value)
 modus.onchange=zeitfeld
 for(const b of dialog.querySelectorAll('[data-minute]'))b.onclick=()=>setze(b.dataset.minute)
 $('uebernehmen').onclick=()=>{
   const m=Number(stunde.value)
   const wert=m===Math.floor(datum*60)&&modus.value!=='fest'?datum:m/60
   uhr.stellen(modus.value,wert,h.value,matchMedia('(prefers-reduced-motion:reduce)').matches)
   dialog.close()
 }
 $('wetterZurueck').onclick=()=>dialog.close()
 tonknopf.onclick=async()=>{
   const ein=!klang
   tonknopf.disabled=true
   klang=await ton.schalten(ein)
   tonknopf.disabled=false
   tonknopf.setAttribute('aria-pressed',String(klang))
   tonknopf.textContent=klang?'Ton an':ein?'Ton nicht verfügbar':'Ton aus'
 }
 function oeffnen(s){
   datum=s.stunde
   modus.value=s.modus
   stunde.value=Math.floor(s.stunde*60)
   h.value=s.wetter
   zeitfeld()
   dialog.showModal()
   dialog.scrollTop=0
 }
 function anzeige(s){
   const nacht=s.nacht>.67
   const name=s.name==='klar'&&nacht?'Klar':himmel[s.name]
   const zeit=ziffern(s.stunde)
   if(auswahl===zeit+name)return
   auswahl=zeit+name
   $('takt').textContent=zeit
   $('lage').textContent=name
   $('wetter').setAttribute('aria-label','Zeit und Wetter, '+zeit+' Uhr, '+name)
 }
 return {oeffnen,anzeige}
}
