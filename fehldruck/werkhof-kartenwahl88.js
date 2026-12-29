import {stellung88} from './werkhof-gruppen88.js'
import {befehl87} from './werkhof-trupp87.js'
import {ausserhalbHof} from './werkhof-plan.js'

export function kartenwahl88(dialog,state,breite,hoehe,aktualisieren,emit){
 const canvas=dialog.querySelector('canvas'),info=document.createElement('div')
 info.id='hofRoute88';info.hidden=true
 info.innerHTML='<small></small><p></p><button>Übernehmen</button><button>Zurücksetzen</button><button>Abbrechen</button>'
 dialog.querySelector('.hofPlan section').prepend(info)
 const [ok,neu,abbruch]=info.querySelectorAll('button')
 function ende(h){
  delete h.kartenwahl88
  info.hidden=true
  dialog.querySelector('#hofKommando85').click()
 }
 abbruch.onclick=()=>ende(state().hof)
 neu.onclick=()=>{state().hof.kartenwahl88.punkte=[];aktualisieren()}
 function auswahl(h){
  const {punkte:[a,b]}=h.kartenwahl88
  return !a||!b?[]:(h.versorgung.bauten||[]).filter(p=>(p.x-a.x)*(p.x-b.x)<=0&&(p.z-a.z)*(p.z-b.z)<=0)
 }
 ok.onclick=()=>{
  const s=state(),h=s.hof,{trupp,punkte,y}=h.kartenwahl88
  if(!trupp)h.feldwahl88=new Set(auswahl(h))
  else{
   const befehle=trupp.map((e,i)=>punkte.map(q=>stellung88(s,q,y,i)||stellung88(s,q,y)))
   if(!punkte.length||befehle.some(route=>route.some(p=>!p)))return
   trupp.forEach((e,i)=>{
    e.route88=befehle[i]
    if(befehl87(h,e,'weg',0,i?()=>{}:emit))e.signalAt=s.t
   })
  }
  ende(h)
 }
 canvas.addEventListener('click',e=>{
  const s=state(),wahl=s.hof.kartenwahl88
  if(!wahl)return
  e.stopImmediatePropagation()
  const r=canvas.getBoundingClientRect(),f=Math.min(canvas.clientWidth/breite,canvas.clientHeight/hoehe)
  const x=(e.clientX-r.x-r.width/2)/f,z=(e.clientY-r.y-r.height/2)/f
  if(ausserhalbHof(x,z))return
  if(wahl.punkte.length===(wahl.trupp?8:2))wahl.punkte=[]
  const p=wahl.trupp?stellung88(s,{x,z},wahl.y):{x,z}
  if(p)wahl.punkte.push(p)
  wahl.fehler=!p
  aktualisieren()
 },true)
 return h=>{
  const q=h.kartenwahl88
  info.hidden=!q
  dialog.classList.toggle('wahl88',!!q)
  if(!q)return
  const n=q.punkte.length
  info.querySelector('small').textContent=q.trupp?'Marschweg · '+q.trupp.length+' Soldaten':'Posten auswählen'
  info.querySelector('p').textContent=q.fehler?'Keine Stellfläche auf dieser Höhe. Anderen Punkt wählen.':q.trupp?
    'Bis zu 8 Ziele anklicken · '+n+' gesetzt · '+q.y+' m':n===2?auswahl(h).length+' Posten im Rechteck':'Zwei gegenüberliegende Ecken anklicken.'
  ok.disabled=q.trupp?!n:!auswahl(h).length
  info.parentElement.scrollTop=0
  const c=canvas.getContext('2d'),f=canvas.width/breite
  c.save();c.translate(canvas.width/2,canvas.height/2);c.scale(f,f)
  c.strokeStyle='#ffcc68';c.fillStyle='#ffcc6840';c.lineWidth=1.1
  c.beginPath()
  if(q.trupp)for(const p of q.punkte)c.lineTo(p.x,p.z)
  else if(n===2){
   const [a,b]=q.punkte
   c.rect(a.x,a.z,b.x-a.x,b.z-a.z);c.fill()
  }
  c.stroke()
  c.font='bold 6px monospace';c.textAlign='center'
  q.punkte.forEach(({x,z},i)=>{
   c.fillStyle='#ffcc68';c.beginPath();c.arc(x,z,4,0,2*Math.PI);c.fill()
   c.fillStyle='#102129';c.fillText(i+1,x,z+2)
  })
  c.restore()
 }
}
