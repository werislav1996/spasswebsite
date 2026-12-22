import {unterTypen,unterName,unterVorrat,unterWahl,moduleNamen} from './unterlauf.js'
import {waffenAktion} from './aktionen.js'
import {zeichen} from './aktionszeichen.js'

const symbol={flash:'flash',gas:'gas',fire:'flame',dragon:'flame',slug:'slug',explosive:'explosive'}
const wirkung={flash:'Blendet bei Sichtkontakt',gas:'Sicht lokal stören',fire:'Kurze Feuerzone',dragon:'Brennender Fächer',slug:'Ein präzises Geschoss',explosive:'Mehrere Sprengpunkte'}

// Die Auswahl hat keine Mechanikzeit. Erst die Bestätigung schreibt die
// vorgemerkte Sorte. Die geladene Kammer ändert sich erst beim Nachladen.
export function unterwahl(state,pause,resume,dialog){
 const box=document.getElementById('unterwahl'),liste=box.querySelector('section')
 const ok=box.querySelector('.red'),ab=box.querySelector('[data-back]')
 let gun,index,sorten
 function anwählen(n){
  index=(n+sorten.length)%sorten.length
  for(const [j,b] of [...liste.children].entries())b.setAttribute('aria-pressed',String(j===index))
  liste.children[index].focus({preventScroll:true})
  box.querySelector('output').textContent='Nächste · '+unterName(gun,sorten[index])
 }
 function end(übernehmen){
  if(!box.open)return
  const {w}=state()
  if(übernehmen&&w.slots[w.slot]===gun)unterWahl(w,sorten[index])
  box.close();gun=null;resume()
 }
 function open(){
  const s=state(),{w}=s,g=w.slots[w.slot],a=waffenAktion(s)
  if(s.mode!=='play'||a?.key!=='wahl'||a.locked||box.open)return false
  pause();dialog(null)
  gun=g;sorten=unterTypen(g)
  box.querySelector('h2').textContent=moduleNamen[g.support]
  box.querySelector('small').textContent='Geladen · '+unterName(g,g.under.rounds[0])
  liste.replaceChildren()
  sorten.forEach((k,n)=>{
   const b=document.createElement('button')
   b.type='button';b.dataset.sorte=k
   const icon=symbol[k]||(g.support==='werfer'?'grenade':'scatter')
   const label=wirkung[k]||(g.support==='werfer'?'Druck am Einschlag':'Garbe auf kurze Distanz')
   b.innerHTML=zeichen(icon)+'<span>'+unterName(g,k)+'<small>'+label+'</small></span><b>'+unterVorrat(w,g,k)+'</b>'
   b.onclick=()=>anwählen(n)
   liste.append(b)
  })
  box.showModal();anwählen(sorten.indexOf(g.under.selected))
  return true
 }
 ok.onclick=()=>end(true);ab.onclick=()=>end(false)
 box.oncancel=e=>{e.preventDefault();end(false)}
 addEventListener('keydown',e=>{
  if(!box.open)return
  const dir=['ArrowUp','ArrowLeft'].includes(e.code)?-1:['ArrowDown','ArrowRight'].includes(e.code)?1:0
  const n=/^Digit[1-4]$/.test(e.code)?+e.code.slice(-1)-1:-1
  if(!dir&&n<0&&!['Escape','Enter','KeyB'].includes(e.code))return
  e.preventDefault();e.stopImmediatePropagation()
  if(e.repeat)return
  if(dir||n>=0)anwählen(n>=0?n:index+dir)
  else end(e.code==='Enter'&&document.activeElement!==ab)
 },true)
 return {open,aktiv:()=>box.open,pad(dir,confirm,back){
  if(back||confirm)end(!back)
  else if(dir)anwählen(index+Math.sign(dir))
 }}
}
