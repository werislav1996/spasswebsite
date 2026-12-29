import {current,GUNS,maxReserve,variantFor,commitConfig,resetTrigger} from './weapons.js'
import {capacity,config} from './ausruestung.js'
import {loadTypes,loadName,effectOf,addReserve,reserveOf,validAmmo} from './munition.js'
import {buche,credits} from './werkhof-kasse.js'
import {station,grundpreis} from './werkhof-handel.js'
import {hqStufe,stufen83,platzLimit,preisAlle,alleAuffüllen} from './werkhof-basis82.js'
import {posten,ladungen} from './werkhof-schutz.js'

export const bereiche={munition:'Munition',medizin:'Medizin',schutz:'Schutz',sprengmittel:'Sprengmittel',
 abwehr:'Verteidigung',ausbau:'HQ-Ausbau',luft:'Luftunterstützung'}

function patronen(s,artikel){
 const w=s.w,g=current(w)
 if(!g||!grundpreis(g.id))return 'Zuerst eine Waffe ausrüsten.'
 const id=g.id,name=GUNS[id].name,max=maxReserve(id)
 if(!max)return name+' benötigt keine Munition.'
 const v=variantFor(w,g),reserve=reserveOf(g),fehlt=Math.max(0,max-reserve)
 const sorte=g.selected??'normal',pack=Math.min(capacity(g,v),fehlt)
 function paket(key,k,n,bezeichnung,info){
  const wechsel=k!==sorte
  artikel(key,bezeichnung,Math.ceil(grundpreis(id)*.37*n/max),
   n?'+'+n+' Reserve'+(wechsel?' · Sorte wechseln':''):'Reserve voll',info,
   !n?'Reserve voll':g.under?.active?'Erst auf Hauptwaffe wechseln':'',()=>{
    // Die Sorten teilen sich den Vorrat. Erst einen gültigen Umbau mit
    // der normalen Ladeanimation planen, dann die Buchung freigeben.
    const neu=structuredClone(w),gun=current(neu)
    addReserve(gun,k,n)
    if(wechsel&&!commitConfig(neu,config(gun,v),s.t,()=>{},k))return
    if(!validAmmo(gun,v)||reserveOf(gun)>max)return
    resetTrigger(neu)
    return ()=>{s.w=neu}
   },false,id)
 }
 if(capacity(g,v)>1)paket('einzeln',sorte,Math.min(1,fehlt),'Einzeln','Eine Einheit für die aktuelle Sorte. Die geladene Munition bleibt im Lauf.')
 for(const k of loadTypes(id,v))paket(k,k,pack,loadName(id,k),effectOf(id,k))
 return name+' · '+loadName(id,sorte)+' · '+reserve+' / '+max+' Reserve'
}

function status(s){
 const h=s.hof
 if(s.mode!=='play'||h.shop!=='schrank'||h.phase==='niederlage'||s.p.hp<=0||h.hp<=0||h.luft)return 'Schrank geschlossen'
 if(h.zeit<h.kasse)return 'Wird verbucht …'
 if(s.w.reload||s.w.install||s.pose||s.w.outgoing||s.w.switchUnder)return 'Waffe beschäftigt'
 return ''
}

// Aufträge werden auch beim Bestätigen frisch erzeugt. Im laufenden
// Gefecht können sich Welle, Inventar, Kasse und Zielposition ändern.
function sortiment(s,art,seite){
 const h=s.hof,p=s.p,v=h.versorgung,w=s.w,liste=[],blockiert=status(s)
 let text=''
 function artikel(key,name,preis,wert,info,grund,plan,pause=false,id=null){
  const sperre=grund||pause&&h.phase==='welle'&&'Nur in der Pause'||
   h.geld<preis&&'Es fehlen '+credits(preis-h.geld)||blockiert
  liste.push({key,name,preis,wert,info,sperre,plan,id})
 }
 const q=Object.hasOwn(posten,seite)?v.posten[seite]:null
 if(art==='munition')text=patronen(s,artikel)
 if(art==='medizin'){
  text='Gesundheit · '+p.hp+' / 100'
  for(const [key,name,wert,preis] of [['verband','Verband',20,40],['koffer','Sanitätskoffer',100,235]]){
   const n=Math.min(wert,100-p.hp)
   artikel(key,name,Math.ceil(preis*n/wert),'+'+n+' Gesundheit','Heilt sofort um bis zu '+wert+' Punkte. Berechnet wird nur der fehlende Anteil.',
    n<=0&&'Gesundheit voll',()=>()=>{p.hp+=n})
  }
 }
 if(art==='schutz'){
  const max=v.weste?60:30,n=Math.min(30,max-p.armor),helm=25-v.helm
  text='Panzerung · '+p.armor+' / '+max+'   ·   Helm '+v.helm+' / 25'
  artikel('weste','Schutzweste',320,'+30 Panzerung','Erhöht das Maximum für diesen Einsatz auf 60 und enthält eine Platte.',
   v.weste&&'Angelegt',()=>()=>{v.weste=true;p.armor+=30})
  artikel('platte','Panzerplatte',4*n,'+'+n+' Panzerung','Füllt bis zu 30 Schutzpunkte auf. Nur der fehlende Anteil wird berechnet.',
   n<=0&&'Panzerung voll',()=>()=>{p.armor+=n})
  artikel('helm','Ballistikhelm',6*helm,'+'+helm+' Helmschutz','Fängt vor der Weste ein Drittel jedes gegnerischen Gewehr- und Pistolentreffers ab.',
   !helm&&'Helm intakt',()=>()=>{v.helm=25})
 }
 if(art==='sprengmittel'){
  text='Handgranaten · '+w.grenades+' / 4'
  artikel('granate','Handgranate',85,'+1 Granate','Direkt ins Gepäck. Beim Zielen kurz werfen.',
   w.grenades>=4&&'Gepäck voll',()=>()=>{w.grenades++})
  for(const ort of Object.keys(posten)){
   const stelle=v.posten[ort]
   artikel('mine'+ort,'Mine · '+ort,155,'HQ-Eingang','Löst einmalig aus, wenn ein Gegner vor der Tür steht. Wirkung bis 4 m, eigene Kräfte bleiben verschont.',
    stelle.mine&&'Verlegt',()=>()=>{stelle.mine=true},true)
  }
  for(const ort of Object.keys(ladungen))
   artikel('ladung'+ort,'Sprengladung · '+ort,250,'Fahrzeugzufahrt','Trifft das erste Fahrzeug auf der '+ort+'route vor dem Ausstieg. Schwer gepanzerte Ziele können weiterfahren.',
    v.ladungen[ort]&&'Verlegt',()=>()=>{v.ladungen[ort]=true},true)
 }
 if(art==='abwehr'&&q){
  const fehlt=60-q.schuss,halt=Math.floor(q.halt)
  text='L · Bauen   /   Sperre '+halt+' / 120 · MG '+q.schuss+' / 60'
  artikel('sperre',halt?'Sperre reparieren':'Barrikade',Math.ceil((120-q.halt)*1.5),'+'+(120-halt)+' Halt',
   'Stoppt Fusstrupps an der Tür. Für einen Angreifer hält die Sperre fünf Sekunden. Du kannst passieren.',
   q.halt===120&&'Sperre intakt',()=>()=>{q.halt=120},true)
  artikel('geschütz','Steinwächter',790,'Geschütz · 60 Schuss','Fest über dem Eingang. Erfasst Gegner vor der Tür bis 22 m, mit freier Sicht.',
   q.geschütz&&'Installiert',()=>()=>{q.geschütz=true;q.schuss=60},true)
  artikel('gurt','Geschützgurt',4*fehlt,'+'+fehlt+' Schuss','Füllt den Steinwächter am gewählten Eingang auf.',
   !q.geschütz?'Kein Geschütz':!fehlt?'Gurt voll':'',()=>()=>{q.schuss=60},true)
  const service=preisAlle(v,h)
  artikel('alle','Alle Posten versorgen',service,'Alle Etagen','Versorgt alle aktiven Posten und Türgeschütze. Repariert auch zerstörte mobile Deckungen.',
   !service&&'Alle versorgt',()=>()=>alleAuffüllen(h),true)
 }
 if(art==='ausbau'){
  const stufe=hqStufe(h)
  text='Stufe '+stufe+' · '+stufen83[stufe-1].name+' · '+h.hp+' / '+h.maxHp+' HQ'
  const nächste=stufen83[stufe]
  if(nächste){
   const plus=nächste.hp-h.maxHp,preis=nächste.preis-(h.maxHp===1150?500:0)
   const ab=[0,0,0,0,0,10,15,20,30,40,50,65][stufe]
   artikel('stufe','Stufe '+(stufe+1)+' · '+nächste.name,preis,'+'+plus+' HQ · '+platzLimit({maxHp:nächste.hp})+' Posten',
    nächste.info+' Das Maximum steigt auf '+nächste.hp+' HQ.',h.fertig<ab&&'Nach Welle '+ab+' verfügbar',()=>()=>{h.maxHp=nächste.hp;h.hp+=plus},true)
  }
  artikel('wartung','Reparaturautomat',720,'+60 HQ pro Welle','Stellt zu Beginn jeder neuen Baupause bis zu 60 Punkte am HQ-Kern wieder her.',
   v.wartung!==undefined&&'Installiert',()=>()=>{v.wartung=h.fertig},true)
  artikel('gehäuse','Verstärktes Gehäuse',620,'−30 Schaden','Senkt den Schaden pro gegnerischer Sabotage von 85 auf 55.',
   v.panzer&&'Installiert',()=>()=>{v.panzer=true},true)
  if(stufe===1)artikel('ausbau','Zusatzrahmen',500,'+150 HQ','Teilzahlung für Stufe 2. Zwei Zusatzrahmen ergeben den gesicherten Stützpunkt.',
   false,()=>()=>{h.maxHp+=150;h.hp+=150},true)
 }
 if(art==='luft'){
  const f=h.systeme.ac?.flugschutz,n=8-(f?.vorrat??8)
  text='AC-130 · '+(8-n)+' / 8 Flares · Beide Systeme unbegrenzt verfügbar'
  artikel('flares','Flares',45*n,'+'+n+' Täuschkörper','Füllt die Täuschkörper der AC-130 auf. Ein Flugwechsel setzt den Vorrat nicht zurück.',
   !n&&'Vorrat voll',()=>()=>{f.vorrat=8})
  artikel('kühler','Flare-Kühlung',390,'+50 % Kühlleistung','Die Flares der AC-130 sind nach rund 3,7 Sekunden wieder einsetzbar.',
   v.kühler&&'Installiert',()=>()=>{v.kühler=true},true)
  artikel('funk','Datenlink',540,'−50 % Störzeit','Halbiert die Stördauer der Flugabwehr bei Predator und AC-130. Predator lädt weiter in zwei Sekunden nach.',
   v.funk&&'Installiert',()=>()=>{v.funk=true},true)
 }
 return {text,liste}
}

export function bedarfAngebote(s,art,seite='Nord'){
 const {text,liste}=sortiment(s,art,seite)
 return {text,liste:liste.map(({plan,...daten})=>daten)}
}

export function bedarfKaufen(s,art,key,seite='Nord'){
 const h=s.hof
 if(!h?.versorgung||status(s)||station(s)?.key!=='schrank')return false
 const a=sortiment(s,art,seite).liste.find(e=>e.key===key)
 if(!a||a.sperre||!(a.preis>0))return false
 const abschliessen=a.plan()
 if(!abschliessen||!buche(h,-a.preis,a.name+(art==='abwehr'&&key!=='alle'?' · '+seite:''),art,a.id))return false
 abschliessen()
 h.kasse=h.zeit+.42
 return true
}
