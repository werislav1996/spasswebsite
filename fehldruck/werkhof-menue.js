import {stufen,waffenname} from './werkhof-erfolg.js'
import {bestwelle} from './werkhof.js'
import {credits,gutschriften} from './werkhof-kasse.js'
import {sichern,fortsetzen,rekorde,werten,spielplatz,platzWaehlen} from './werkhof-stand.js'

const $=id=>document.getElementById(id)
const titel={bonus:'Bonus-Credits',abschuss:'Gegner',welle:'Wellenprämien',aufgabe:'Aufträge',verkauf:'Verkäufe',waffe:'Waffenkäufe',
 munition:'Munition',umbau:'Umbauten',reparatur:'Reparaturen',medizin:'Medizin',schutz:'Schutz',sprengmittel:'Sprengmittel',
 abwehr:'Verteidigung',ausbau:'HQ-Ausbau',luft:'Luftunterstützung',technik:'Upgrades'}
const regeln={easy:'Gegner reagieren langsamer und verursachen 35 % weniger Schaden.',
 normal:'Reguläres Angriffstempo und voller Trefferschaden.',
 hard:'Gegner reagieren schneller und verursachen 28 % mehr Schaden.'}
const modus=h=>[stufen[h.stufe],h.modus.tempo&&'Schnell',h.modus.ohneHeilung&&'Ohne Autoheilung'].filter(Boolean).join(' · ')
function zeile(root,name,wert){
 const div=document.createElement('div'),b=document.createElement('b')
 b.textContent=wert;div.append(name,b);root.append(div)
}
export function hofMenue(begin,start){
 const dlg=$('hofPlan80'),tasten=[...$('hofStufen').children]
 let stufe='normal',zuletzt=null
 function wählen(id){
  stufe=id
  for(const taste of tasten)taste.setAttribute('aria-pressed',String(taste.dataset.stufe===id))
  $('hofModus').textContent=regeln[id]
  $('hofBestTitel').textContent='Persönliche Bestwerte · '+stufen[id]
  const root=$('hofBest80'),q=rekorde()[id]
  root.replaceChildren()
  if(q){
   zeile(root,'Wellen überstanden',q.fertig)
   zeile(root,'Abschüsse / Aufträge',q.kills+' / '+q.aufgaben)
   zeile(root,'Einnahmen pro Einsatz',credits(q.verdient))
  }else root.textContent='Noch kein Einsatz auf dieser Stufe.'
 }
 for(const taste of tasten)taste.onclick=()=>wählen(taste.dataset.stufe)
 const platz=$('hofPlatz83'),laden=$('hofLaden83')
 function dateien(){
  const auswahl=spielplatz()
  platz.replaceChildren()
  for(let i=1;i<=3;i++){
   const h=fortsetzen(i)?.hof
   platz.add(new Option(i+' · '+(h?stufen[h.stufe]+' · Welle '+h.welle+' · '+credits(h.geld):'Frei'),i))
  }
  platz.value=String(auswahl);platz.onchange()
 }
 platz.onchange=()=>{laden.disabled=!fortsetzen(+platz.value)}
 laden.onclick=()=>{
  const n=+platz.value,s=fortsetzen(n)
  if(!s)return
  platzWaehlen(n);dlg.close();begin(s)
 }
 $('hofOptionen').onclick=()=>{wählen(stufe);dateien();dlg.showModal();dlg.querySelector('[aria-pressed=true]').focus()}
 $('hofPlanZu').onclick=()=>dlg.close()
 $('hofLos').onclick=()=>{
  dlg.close()
  platzWaehlen(+platz.value)
  start({stufe,tempo:$('hofTempo').checked,ohneHeilung:$('hofOhne').checked})
 }
 function aktuell(){
  const h=fortsetzen()?.hof
  for(const id of ['hofFortsetzen','hofWeiter']){
   const b=$(id)
   b.hidden=!h
   if(h){
    b.textContent='Weiter · Welle '+h.welle
    b.title=modus(h)+' · '+credits(h.geld)+' · HQ '+h.hp+'/'+h.maxHp
   }
  }
 }
 $('hofFortsetzen').onclick=$('hofWeiter').onclick=()=>{
  const s=fortsetzen()
  if(s)begin(s)
  else aktuell()
 }
 aktuell()
 function speichern(s){
  const h=s.hof
  if(h.phase!=='pause')return
  // Auch kostenlose Änderungen am Pult, der Abbau eines Postens und
  // die automatische Reparatur nach Wellenende gehören zum Pausenstand.
  const anzahl=h.versorgung.bauten?.length||0
  if(zuletzt?.h===h&&zuletzt.budget===h.budget85&&zuletzt.nacht===h.nacht85&&zuletzt.quartier===h.quartier84&&zuletzt.reviere===h.reviere84&&
   zuletzt.blick===h.dachblick84&&zuletzt.punkt===h.marke83&&zuletzt.profil===h.profil83&&zuletzt.nr===h.konto.nr&&zuletzt.ziel===h.sparziel&&
   zuletzt.schrott===h.schrott83&&zuletzt.ost===h.kranOst83&&zuletzt.bauNr===h.bauNr&&zuletzt.monitor===h.monitor83&&zuletzt.wieder===h.wieder83&&
   zuletzt.aussen===h.aussen83&&zuletzt.anzahl===anzahl&&zuletzt.hp===h.hp&&zuletzt.schwarz===h.schwarz&&zuletzt.radiusAus===h.radiusAus)return
  zuletzt={h,budget:h.budget85,nacht:h.nacht85,quartier:h.quartier84,reviere:h.reviere84,blick:h.dachblick84,punkt:h.marke83,profil:h.profil83,
   schrott:h.schrott83,ost:h.kranOst83,bauNr:h.bauNr,monitor:h.monitor83,wieder:h.wieder83,aussen:h.aussen83,nr:h.konto.nr,ziel:h.sparziel,anzahl,hp:h.hp,schwarz:h.schwarz,radiusAus:h.radiusAus}
  const v=sichern(s)
  h.standHinweis=!v?'Speichern fehlgeschlagen':v==='nur Sitzung'?'Spielstand nur in dieser Sitzung':''
 }
 function abschluss(s){
  werten(s);speichern(s)
 }
 function bilanz(s){
  werten(s);aktuell()
  const h=s.hof,k=h.konto,b=h.statistik,min=Math.floor(h.zeit/60)
  $('hofEnde').querySelector('p').textContent=[modus(h)+' · '+min+' min '+Math.floor(h.zeit%60)+' s',
   'Überstanden · '+h.fertig+'   /   Erreicht · '+h.welle+'   /   Bestwelle · '+bestwelle(),
   'Abschüsse · '+s.stats.kills+'   /   Aufträge · '+b.aufgaben+'   /   HQ · '+h.hp+' / '+h.maxHp,
   'Verdient · '+credits(h.verdient)+'   /   Ausgaben · '+credits(k.ausgaben)].join('\n')
  const details=$('hofDetails'),root=details.querySelector('div')
  details.open=false;root.replaceChildren()
  zeile(root,'Startguthaben',credits(1000))
  for(const [art,n] of Object.entries(k.summen))if(n)zeile(root,titel[art],(gutschriften.includes(art)?'+':'−')+credits(n))
  zeile(root,'Guthaben',credits(h.geld))
  zeile(root,'Aussenaufträge',h.auftraege83||0)
  zeile(root,'Fahrzeuge / Bosse',b.fahrzeuge+' / '+b.bosse)
  for(const [id,n] of Object.entries(b.waffen).sort((a,b)=>b[1]-a[1]))zeile(root,waffenname(id),String(n))
  zuletzt=null
 }
 return {sichern:speichern,abschluss,aktuell,bilanz}
}
