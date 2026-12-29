import {GUNS} from './weapons.js'
import {platznamen,reihe} from './trageplan.js'
import {fitsSlot,targetSlot} from './ausruestung.js'
import {angebot} from './werkhof-handel.js'
import {waffenbank} from './werkstatt-bank.js'

const cr=wert=>wert.toLocaleString('de-CH')+' Cr'
const html=`
 <div class="bankPreis"><span></span><strong></strong></div>
 <div class="bankPlätze" role="group" aria-label="Trageplatz"></div>
 <p id="hofPreis"></p>
 <button class="bankAktion" id="hofKauf"></button>
 <button id="hofPruefen">Details und Platzwahl</button>
 <button id="hofAbbruch" hidden>Zur Auswahl</button>`

export function waffenschrank(box,state,kaufen,schliessen){
 const el=sel=>box.querySelector(sel)
 let platz,wahl,geprüft=false,zurListe,letztesGeld,letzterFund,inventar,frei
 const preis=id=>angebot(state(),id,platz)
 const tausch=q=>!q.besitz&&q.alt!=='frei'
 const gesperrt=s=>s.hof.zeit<s.hof.kasse||!!(s.w.reload||s.w.install||s.pose)
 function prüfung(an){
  geprüft=an;box.classList.toggle('bankPrüfung',an)
  el('#hofPruefen').hidden=an
  el('#hofAbbruch').hidden=!an
 }
 function zurück(){
  if(!geprüft)return false
  prüfung(false);detail(wahl);zurListe()
  return true
 }
 function prüfen(){
  prüfung(true);detail(wahl)
  const ziel=el('#hofKauf:enabled')??el('#hofAbbruch')
  ziel.focus()
 }
 function wechsel(){
  platz=undefined
  prüfung(false)
  document.getElementById('quittung').textContent=''
 }
 function detail(id){
  const s=state(),q=preis(id)
  wahl=id;platz=q.slot
  const bestand=q.links==null?q.teile+' '+q.mag:'Akimbo L/R '+q.links+' | '+q.mag
  const aktion=q.besitz?'ausgerüstet':tausch(q)?'ersetzt '+q.alt:'frei'
  el('#hofPreis').textContent=q.platz+' · '+aktion+' · '+bestand+' · '+q.munition+' '+q.reserve+' / '+q.max
  el('.bankPreis span').textContent='Guthaben · '+cr(s.hof.geld)
  el('.bankPreis strong').textContent=q.fund?'Gratis':cr(q.preis)
  for(const [n,j] of reihe.entries()){
   const b=el('.bankPlätze').children[n],g=s.w.slots[j]
   b.disabled=!fitsSlot(id,j)||targetSlot(s.w,id,j)!==j
   b.setAttribute('aria-pressed',String(j===q.slot))
   b.querySelector('span').textContent=g?GUNS[g.id].name:'frei'
  }
  const b=el('#hofKauf')
  b.disabled=!q.kaufbar||gesperrt(s)
  b.textContent=!q.kaufbar?q.besitz&&q.reserve>=q.max?'Vorrat voll':'Es fehlen '+cr(q.preis-s.hof.geld):
   tausch(q)&&!geprüft?'Tausch prüfen':q.fund?'Fund nehmen · gratis':
    (q.besitz?'Reserve auffüllen':tausch(q)?'Tausch bestätigen':'Kaufen')+' · '+cr(q.preis)
 }
 const schrank={html,wechsel,detail,zurück,prüfen,prüft:()=>geprüft,
  bezahlbar:id=>preis(id).preis<=state().hof.geld,
  etikett(id,feld){
   const q=preis(id),wert=document.createElement('small')
   wert.textContent=q.fund?'Fund · gratis':q.besitz&&q.reserve>=q.max?'Vorrat voll':(q.besitz?'Reserve · ':'')+cr(q.preis)
   if(q.fund)feld.classList.add('bankGratis')
   if(q.preis>state().hof.geld)wert.classList.add('bankTeuer')
   feld.append(wert)
  },
  init(fokus){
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
   el('#hofPruefen').onclick=prüfen
   el('#hofAbbruch').onclick=zurück
   el('#hofKauf').onclick=()=>{
    const q=preis(wahl)
    if(!q?.kaufbar||gesperrt(state()))return
    if(tausch(q)&&!geprüft){prüfen();return}
    if(kaufen(wahl,q.slot)){
     prüfung(false);aktualisieren()
     // Bei aktivem Preisfilter kann der Kauf die Auswahl verschieben.
     document.getElementById('quittung').textContent=q.waffe+(q.besitz?' · Reserve aufgefüllt':' · ausgegeben')
     zurListe()
    }
   }
  }
 }
 const bank=waffenbank(box,{schrank,schliessen})
 function aktualisieren(){
  const s=state(),h=s.hof
  // Die Welle läuft während der Auswahl weiter. Keine Liste je Bild
  // neu erzeugen, Änderungen am Konto aber sofort berücksichtigen.
  if(inventar!==s.w||letztesGeld!==h.geld||letzterFund!==h.fund){
   inventar=s.w;letztesGeld=h.geld;letzterFund=h.fund
   bank.aktualisieren()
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
  start(){wahl=null},
  zurück,aktualisieren
 }
}
