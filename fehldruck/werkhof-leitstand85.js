import {preisAlle,serviceKosten87,alleAuffüllen} from './werkhof-basis82.js'
import {buche} from './werkhof-kasse.js'
import {installVerwaltung86} from './werkhof-verwaltung86.js'
import {installFest87} from './werkhof-festpult87.js'
import {konvoiText87} from './werkhof-nachschub87.js'
import {installHQ86} from './werkhof-pult86.js'
import {nutzen86,status86,namen86,ausbau86,kosten86,ertrag86,bezirke84,zentrum85,anzahl85,kapazitaet85,plaetze86,imBesitz} from './werkhof-felder85.js'
import {erweitern85,bauzeit85,budgets85,entwurf85,vorlage85,moment85} from './werkhof-logistik85.js'
import {leitstelle85,reparatur85} from './werkhof-zitadelle84.js'
import {platzLimit,hqStufe,bauPause,stufen83} from './werkhof-basis82.js'
import {sperren84} from './werkhof-hqbau84.js'
import {credits} from './werkhof-kasse.js'

export function install85(dialog,state,emit,aktualisieren,bau,schliessen,gesamt){
 const p=document.createElement('section')
 p.id='hofPult85';p.setAttribute('aria-label','Leitstelle')
 const felder=[zentrum85,...bezirke84]
 const taste=dialog.querySelector('#hofKommando85')
 const el=id=>p.querySelector('#'+id)
 p.innerHTML=`
  <div class="status85"><strong id="hofSaldo85"></strong><output id="hofAntwort85" aria-live="polite"></output></div>
  <div class="konto88" id="hofKonto88"></div>
  <div class="pulte85">
   <div>
    <small>01 / Hauptquartier</small>
    <h3 id="hofBasis85"></h3><meter id="hofHalt85" aria-label="Halt des HQ"></meter>
    <p id="hofDaten85"></p><button id="hofAlles88"></button>
    <fieldset id="hofFunk85">
     <button data-befehl="zu">Alle verriegeln</button><button data-befehl="auf">Alle öffnen</button>
     <select id="hofTor85" aria-label="Tor wählen">${sperren84.map(t=>'<option value="'+t.id+'">'+t.name+'</option>').join('')}</select>
     <button id="hofRiegel85">Schalten</button>
     <button data-befehl="netz" id="hofNetz85"></button><button data-befehl="drohne">Scan am Ziel</button>
     <button data-befehl="reparatur" id="hofReparatur85"></button>
    </fieldset>
    <p id="hofLeitung85"></p>
   </div>
   <div><small>02 / Aussenposten</small>
   ${bezirke84.map(r=>`<div class="sektor85" id="hofSektor${r.id}">
    <h3>${r.k} · ${r.name}</h3><p></p>
    <div><button data-ort="${r.id}">Ansehen</button><button data-kamera="${r.id}">Kamera</button><button data-ausbau="${r.id}">+4 Plätze</button></div>
   </div>`).join('')}
   </div>
   <div><small>03 / Versorgung</small>
    <h3 id="hofPraemie85"></h3><p id="hofExtra85"></p>
    <label>Nachschub pro Welle<select id="hofLimit85">${budgets85.map(b=>'<option value="'+b+'">'+(b?'Bis '+credits(b):'Aus')+'</option>').join('')}</select></label>
    <p>Gilt für alle Standorte zusammen. Lokale Limits und Vorrang unter Versorgung wählen.</p>
    <button id="hofZeit85">+30 s Bauzeit · 250 Cr</button>
    <small>04 / Baupläne</small>
    <select id="hofVorlage85" aria-label="Baugebiet">${felder.map(r=>'<option value="'+(r.id??'')+'">'+r.name+'</option>').join('')}</select>
    <div class="befehle85"><select id="hofPlanfach86" aria-label="Bauplanplatz"></select>
     <input id="hofPlanname86" maxlength="24" placeholder="Name" aria-label="Name des Bauplans" autocomplete="off"></div>
    <div class="befehle85"><button id="hofSichern85">Speichern</button><button id="hofAnwenden85">Im Baumenü</button></div>
    <p id="hofKosten85"></p>
    <div class="befehle85"><button id="hofNacht85" aria-pressed="false"></button><button id="hofStreifen86" aria-pressed="true"></button></div>
   </div>
  </div>`
 dialog.append(p)
 const feld=el('hofVorlage85'),budget=el('hofLimit85'),ausgabe=el('hofAntwort85')
 const id=()=>feld.value===''?undefined:Number(feld.value)
 const fach=el('hofPlanfach86'),name=el('hofPlanname86')
 const key=(i=+fach.value)=>'nassfutter.fehldruck.werkhof.bau85.'+feld.value+(i?'.'+i:'')
 function lesen(i){
  try{
   const q=JSON.parse(localStorage.getItem(key(i)))
   if(Array.isArray(q))return {daten:q,name:''}
   if(q&&Array.isArray(q.daten)&&typeof q.name==='string')return q
  }catch{}
  return {daten:null,name:''}
 }
 function plaene(){
  const wert=+fach.value
  fach.options.length=0
  for(let i=0;i<3;i++){
   const q=lesen(i)
   fach.add(new Option((i+1)+' · '+(q.name||(!q.daten?'Frei':'Bauplan')),i))
  }
  fach.value=wert;name.value=lesen(wert).name
 }
 plaene()
 function zeigen(an){
  dialog.classList.toggle('leitung85',an)
  taste.setAttribute('aria-pressed',an)
  taste.textContent=an?'Zur Karte':'Leitstelle'
  p.scrollTop=0
 }
 function antwort(text){
  ausgabe.textContent=text
  aktualisieren()
 }
 function gesamtpreis(s){
  const h=s.hof
  return (hqStufe(h)>=9?reparatur85(s):(h.maxHp-h.hp)*2)+preisAlle(h.versorgung,h)
 }
 el('hofAlles88').onclick=()=>{
  const s=state(),h=s.hof,preis=gesamtpreis(s)
  if(!bauPause(s)||!preis||preis>h.geld)return
  if(hqStufe(h)>=9&&reparatur85(s)){
   const q=leitstelle85(s,'reparatur',emit)
   if(!q.ok)return antwort(q.text)
  }else if(h.hp<h.maxHp&&buche(h,-2*(h.maxHp-h.hp),'HQ instand setzen','reparatur'))h.hp=h.maxHp
  const kosten=preisAlle(h.versorgung,h)
  if(kosten&&buche(h,-kosten,'Alle Posten versorgen','abwehr',null,serviceKosten87(h.versorgung,h)))alleAuffüllen(h)
  h.bauNr=(h.bauNr||0)+1;antwort('HQ und Posten versorgt · −'+credits(preis))
 }
 const verwaltung=installVerwaltung86(p,state,emit,antwort,schliessen,()=>{gesamt();zeigen(false);aktualisieren()})
 const refreshFest=installFest87(p,state,emit,antwort,schliessen)
 const refreshHQ=installHQ86(p,state,emit,antwort)
 taste.onclick=()=>{delete state().hof.kartenwahl88;zeigen(!dialog.classList.contains('leitung85'));aktualisieren()}
 budget.onchange=()=>{
  state().hof.budget85=Number(budget.value)
  antwort('Nachschub · '+budget.selectedOptions[0].textContent)
 }
 feld.onchange=fach.onchange=()=>{plaene();aktualisieren()}
 el('hofTor85').onchange=aktualisieren
 el('hofSichern85').onclick=()=>{
  const daten=vorlage85(state().hof,id())
  if(!daten.length)return antwort('Keine Posten im Gebiet')
  try{localStorage.setItem(key(),JSON.stringify({daten,name:name.value.trim()}));plaene()}
  catch{return antwort('Kein Speicherplatz für den Bauplan')}
  antwort('Bauplan gespeichert · '+daten.length+' Posten')
 }
 el('hofAnwenden85').onclick=()=>{
  const plan=entwurf85(state(),id(),lesen().daten)
  if(plan.ok)bau.öffnen('Bauplan',plan.arten)
  else antwort(plan.text)
 }
 el('hofZeit85').onclick=()=>antwort(bauzeit85(state(),emit)?'Baupause um 30 s verlängert':'Keine Verlängerung verfügbar')
 el('hofStreifen86').onclick=()=>{
  const h=state().hof
  h.feldAus86=!h.feldAus86;h.bauNr=(h.bauNr||0)+1;aktualisieren()
 }
 el('hofNacht85').onclick=()=>{
  const h=state().hof
  h.nacht85=!h.nacht85;aktualisieren()
 }
 el('hofRiegel85').onclick=()=>antwort(leitstelle85(state(),el('hofTor85').value,emit).text)
 for(const b of p.querySelectorAll('[data-befehl]'))b.onclick=()=>antwort(leitstelle85(state(),b.dataset.befehl,emit).text)
 for(const r of bezirke84){
  const [bauen,kamera,ausbau]=el('hofSektor'+r.id).querySelectorAll('button')
  bauen.onclick=()=>{zeigen(false);bau.auswählen(r.id);dialog.querySelector('#hofGebiet85').focus()}
  kamera.onclick=()=>{
   const h=state().hof
   if(h.dachblick84===5+r.id&&h.monitor83){
    h.dachblick84=0;h.monitor83=false
    return antwort('Livebild aus')
   }
   h.dachblick84=5+r.id;h.monitor83=true;h.kamera83=0
   antwort('Livebild · '+r.name+' · sichtbar nach der Pause')
  }
  ausbau.onclick=()=>antwort(erweitern85(state(),r.id,emit)?r.name+' · '+kapazitaet85(state().hof.versorgung,r.id)+' Plätze':'Ausbau nicht verfügbar')
 }
 function refresh(s){
  if(!dialog.classList.contains('leitung85'))return
  const h=s.hof,v=h.versorgung,n=hqStufe(h),q=h.quartier84
  refreshHQ(s);refreshFest(s);verwaltung.refresh(s)
  const saldo=h.verdient-h.beginn.verdient-(h.konto.ausgaben-h.beginn.ausgaben)
  const geld=document.createElement('span'),welle=document.createElement('span')
  geld.textContent=credits(h.geld);welle.textContent='Welle '+h.welle+' · Bilanz '+(saldo>0?'+':'')+credits(saldo)
  el('hofSaldo85').replaceChildren(geld,welle)
  const alles=el('hofAlles88'),preis=gesamtpreis(s)
  alles.textContent=preis?'HQ und alle Posten versorgen · '+credits(preis):'HQ und Posten versorgt'
  alles.disabled=!bauPause(s)||!preis||preis>h.geld
  const konto=el('hofKonto88'),letzte=h.abschluss
  const felder=[['Einnahmen',h.verdient-h.beginn.verdient],['Ausgaben',h.konto.ausgaben-h.beginn.ausgaben],
   ['Davon Reparatur',(h.konto.summen.reparatur||0)-(h.beginn.reparatur||0)],['Baureserve',h.baureserve88||0],
   ['Letzter Nachschub',letzte?.service86||0],['Netto W'+(letzte?.welle||h.welle),letzte?letzte.verdient-letzte.ausgaben:saldo]]
  konto.replaceChildren(...felder.map(([name,n])=>{
   const box=document.createElement('div'),wert=document.createElement('b')
   if(n<0)box.className='negativ'
   wert.textContent=credits(n);box.append(name,wert);return box
  }))
  el('hofBasis85').textContent='HQ '+n+' · '+stufen83[n-1].name
  el('hofHalt85').max=h.maxHp;el('hofHalt85').value=h.hp
  el('hofDaten85').textContent=h.hp+' / '+h.maxHp+' Halt · '+anzahl85(v)+' / '+platzLimit(h)+' Plätze'
  el('hofFunk85').disabled=n<9
  el('hofNetz85').textContent='Diesel · '+(h.generatorDefekt85?'defekt':q?.generator85?'Dauer':'Auto')
  for(const [i,b] of [...el('hofTor85').options].entries()){
   b.textContent=sperren84[i].name+(q?.tore?.[b.value]===-1?' · defekt':q?.tore?.[b.value]>0?' · zu':' · offen')
  }
  el('hofRiegel85').textContent=q?.tore?.[el('hofTor85').value]===-1?'Reparieren · 120 Cr':'Schalten'
  el('hofReparatur85').textContent='Gesamtreparatur · '+credits(n<9?0:reparatur85(s))
  el('hofLeitung85').textContent=h.luftalarm85?h.luftalarm85:n<9?'Fernsteuerung ab HQ 9':(h.dunkel83?'Stromausfall':h.notbetrieb85?'Notstrom':'Netz stabil')+' · '+(h.marke83?'Ziel markiert':'Für die Drohne ein Ziel markieren')
  for(const r of bezirke84){
   const block=el('hofSektor'+r.id),besitz=imBesitz(h,r),max=kapazitaet85(v,r.id)
   const druck=h.druck84?.[r.id]||0,st=ausbau86(v,r.id),preis=kosten86[st]
   const [b,k,a]=block.querySelectorAll('button')
   block.classList.toggle('alarm',druck>0||!!(h.besetzt86&1<<r.id))
   block.querySelector('p').textContent=namen86[st]+' · '+status86(h,r)+' · '+anzahl85(v,r.id)+' / '+max+' Plätze'
   block.querySelector('p').append(document.createElement('br'),nutzen86(h,r)+konvoiText87(h,r.id))
   b.disabled=!besitz;k.disabled=!besitz&&h.dachblick84!==5+r.id
   k.textContent=h.dachblick84===5+r.id&&h.monitor83?'Bild aus':'Kamera'
   a.textContent=preis?('+'+(plaetze86[st+1]-max)+' · ')+credits(preis):'Ausgebaut'
   a.disabled=b.disabled||!bauPause(s)||!preis||h.geld<preis
  }
  el('hofPraemie85').textContent='Wellenprämie · '+credits(200+25*h.welle)
  el('hofExtra85').textContent='Hafen +'+credits(ertrag86(h))+' · Letzter Hafenbonus '+credits(h.abschluss?.hafen85||0)
  budget.value=h.budget85||0
  el('hofZeit85').disabled=!moment85(h)||h.bauzeit85===h.welle||h.geld<250
  const plan=entwurf85(s,id(),lesen().daten)
  el('hofKosten85').textContent=plan.text
  el('hofSichern85').disabled=!anzahl85(v,id())
  el('hofAnwenden85').disabled=!plan.ok
  el('hofStreifen86').setAttribute('aria-pressed',!h.feldAus86)
  el('hofStreifen86').textContent='Sektoren · '+(h.feldAus86?'Aus':'An')
  el('hofNacht85').setAttribute('aria-pressed',!!h.nacht85)
  el('hofNacht85').textContent='Nachtsicht · '+(h.nacht85?'An':'Aus')
 }
 return {refresh,technik(id){zeigen(true);verwaltung.technik(id);aktualisieren()},reset(){zeigen(false);ausgabe.textContent='';feld.value='';fach.value='0';plaene();verwaltung.reset()}}
}
