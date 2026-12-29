import {GUNS} from './weapons.js'
import {platznamen,reihe} from './trageplan.js'
import {fitsSlot,targetSlot} from './ausruestung.js'
import {angebot} from './werkhof-handel.js'
import {credits as cr} from './werkhof-kasse.js'
import {waffenbank} from './werkstatt-bank.js'

const html=`
 <div class="bankPreis"><span></span><strong></strong></div>
 <div class="bankPlätze" role="group" aria-label="Trageplatz"></div>
 <p id="hofPreis"></p>
 <button class="bankAktion" id="hofKauf"></button>
 <div class="bankBefehle">
  <button id="hofPruefen">Details & Platz</button>
  <button id="hofAbbruch" hidden>Zur Auswahl</button>
  <button class="bankZiel">Sparziel</button>
  <button class="bankVerkauf">Verkaufen</button>
 </div>`

export function waffenschrank(box,state,kaufen,schliessen){
 const el=sel=>box.querySelector(sel)
 let platz,wahl,geprüft=false,zurListe,letztesGeld,letzterFund,inventar,frei,teile,verkauf=false
 const preis=id=>angebot(state(),id,platz,id===wahl?teile:null)
 const tausch=q=>!q.besitz&&q.alt!=='frei'
 const gesperrt=s=>s.hof.zeit<s.hof.kasse||!!(s.w.reload||s.w.install||s.pose)
 function prüfung(an){
  geprüft=an;box.classList.toggle('bankPrüfung',an)
  el('#hofPruefen').hidden=an
  el('#hofAbbruch').hidden=!an
 }
 function zurück(){
  if(bank.zurück())return true
  if(!geprüft)return false
  teile=null;verkauf=false
  prüfung(false);bank.aktualisieren();zurListe()
  return true
 }
 function prüfen(c){
  teile=c||null
  prüfung(true);detail(wahl)
  const ziel=el('#hofKauf:enabled')??el('#hofAbbruch')
  ziel.focus()
 }
 function wechsel(){
  platz=undefined;teile=null;verkauf=false
  prüfung(false)
  document.getElementById('quittung').textContent=''
 }
 function detail(id){
  const s=state(),h=s.hof
  let q=preis(id)
  if(!q){teile=null;q=preis(id)}
  wahl=id;platz=q.slot
  const bestand=q.links==null?q.teile+' '+q.mag:'Akimbo L/R '+q.links+' | '+q.mag
  const aktion=q.besitz?'Im Besitz':tausch(q)?'ersetzt '+q.alt:'frei'
  const summe=q.umbau?(q.besitz?'Umbau ':'Modell '+cr(q.grund)+' + Teile ')+cr(q.kosten)+' · ':''
  const hinweis=q.slot===0?'Dienstpistole zurück':'Platz wird frei'
  el('#hofPreis').textContent=verkauf?q.waffe+' · '+hinweis+' · Teile ohne Rückvergütung':
   summe+q.platz+' · '+aktion+' · '+bestand+' · '+q.munition+' '+q.reserve+' / '+q.max
  const rest=h.geld+(verkauf?q.verkauf:-q.preis)
  el('.bankPreis span').textContent=cr(h.geld)+(rest>=0?' → '+cr(rest):'')
  el('.bankPreis strong').textContent=verkauf?'+'+cr(q.verkauf):!q.preis&&q.fund?'Gratis':cr(q.preis)
  for(const [n,j] of reihe.entries()){
   const b=el('.bankPlätze').children[n],g=s.w.slots[j]
   b.disabled=verkauf||!fitsSlot(id,j)||targetSlot(s.w,id,j)!==j
   b.setAttribute('aria-pressed',String(j===q.slot))
   b.querySelector('span').textContent=g?GUNS[g.id].name:'frei'
  }
  const ziel=el('.bankZiel'),aktiv=h.sparziel?.id===id&&h.sparziel.preis===q.preis
  ziel.hidden=verkauf||!q.preis||q.besitz&&!q.umbau
  ziel.setAttribute('aria-pressed',String(aktiv))
  ziel.textContent=aktiv?'Ziel löschen':'Sparziel'
  el('.bankVerkauf').hidden=verkauf||!q.verkauf||q.umbau
  el('.bankVerkauf').textContent='Verkauf · '+cr(q.verkauf)
  el('.bankStudioStart').hidden=verkauf
  const b=el('#hofKauf')
  b.disabled=(verkauf?!q.verkauf:!q.kaufbar)||gesperrt(s)
  b.textContent=verkauf?'Verkauf bestätigen · +'+cr(q.verkauf):q.gesperrt?'Gerät zuerst einholen':
   !q.kaufbar?q.besitz&&!q.umbau&&!q.preis&&!q.fund?'Vorrat voll':'Es fehlen '+cr(q.preis-h.geld):
   tausch(q)&&!geprüft?'Tausch prüfen':q.fund&&!q.preis?'Fund nehmen · gratis':
    (q.besitz?q.umbau?'Umbau bestätigen':'Alle Waffen auffüllen':tausch(q)?'Tausch bestätigen':'Kaufen')+' · '+cr(q.preis)
 }
 const schrank={html,wechsel,detail,zurück,prüfen,prüft:()=>geprüft,zustand:state,entwurf:()=>teile,
  preis:id=>preis(id).preis,
  bezahlbar:id=>preis(id)?.kaufbar,
  etikett(id,feld){
   const q=preis(id),wert=document.createElement('small')
   if(!q)return
   wert.textContent=q.fund?'Fund · gratis':q.besitz&&!q.umbau&&!q.preis&&!q.fund?'Besitz · voll':(q.besitz?'Besitz · ':'')+cr(q.preis)
   if(q.besitz)feld.classList.add('bankBesitz')
   if(q.fund)feld.classList.add('bankGratis')
   if(q.preis>state().hof.geld)wert.classList.add('bankTeuer')
   feld.append(wert)
  },
  init(fokus,auswählen){
   zurListe=fokus
   // Das Startinventar hat nur drei Einträge. Auch vor dem ersten Kauf
   // eines taktischen Geräts muss Platz vier angeboten werden.
   for(const [n,j] of reihe.entries()){
    const b=document.createElement('button')
    b.dataset.platz=j
    b.innerHTML=(n+1)+' · '+platznamen[j]+'<span></span>'
    b.onclick=()=>{platz=j;detail(wahl)}
    el('.bankPlätze').append(b)
   }
   const schnell=document.createElement('button')
   schnell.className='bankSchnell'
   el('.bankGeld').after(schnell)
   schnell.onclick=()=>{
    const q=state().hof.letzterKauf
    if(!q)return
    auswählen(q.id)
    // Im Besitz direkt die Reserve anbieten, sonst den letzten Entwurf.
    if(!preis(q.id).besitz&&angebot(state(),q.id,q.platz,q.teile)){
     platz=q.platz;prüfen(q.teile)
    }
   }
   el('.bankZiel').onclick=()=>{
    const h=state().hof,q=preis(wahl)
    h.sparziel=h.sparziel?.id===wahl&&h.sparziel.preis===q.preis?null:{id:wahl,name:q.waffe,preis:q.preis}
    detail(wahl)
    document.getElementById('quittung').textContent=h.sparziel?'Sparziel · '+q.waffe+' · '+cr(q.preis):'Sparziel gelöscht'
   }
   el('.bankVerkauf').onclick=()=>{verkauf=true;prüfen()}
   el('#hofPruefen').onclick=()=>prüfen()
   el('#hofAbbruch').onclick=zurück
   el('#hofKauf').onclick=()=>{
    const q=preis(wahl)
    if(!q||!(verkauf?q.verkauf:q.kaufbar)||gesperrt(state()))return
    if(tausch(q)&&!geprüft){prüfen();return}
    if(kaufen(wahl,q.slot,verkauf?'verkauf':teile)){
     const text=verkauf?'verkauft · +'+cr(q.verkauf):q.besitz?q.umbau?'umgebaut':'Alle Reserven voll':'ausgegeben'
     wechsel();aktualisieren()
     document.getElementById('quittung').textContent=q.waffe+' · '+text
     zurListe()
    }
   }
  }
 }
 const bank=waffenbank(box,{schrank,schliessen})
 function aktualisieren(){
  const s=state(),h=s.hof
  if(inventar!==s.w||letztesGeld!==h.geld||letzterFund!==h.fund){
   inventar=s.w;letztesGeld=h.geld;letzterFund=h.fund
   bank.aktualisieren()
  }
  const schnell=el('.bankSchnell'),k=h.letzterKauf
  schnell.hidden=!k
  if(k&&schnell.dataset.kauf!==k.id){
   schnell.dataset.kauf=k.id
   schnell.textContent='Schnellkauf'
   schnell.title='Schnellkauf · '+GUNS[k.id].name+' oder Reserve'
  }
  const entsperrt=!gesperrt(s)
  if(frei!==entsperrt&&bank.id())detail(bank.id())
  frei=entsperrt
 }
 return {
  öffnen(){
   const s=state()
   inventar=s.w;letztesGeld=s.hof.geld;letzterFund=s.hof.fund
   bank.öffnen(s.hof.fund&&preis('rocket').fund?'rocket':wahl?'':'mp')
   aktualisieren()
  },
  start(){wahl=null;teile=null},
  zurück,aktualisieren
 }
}
