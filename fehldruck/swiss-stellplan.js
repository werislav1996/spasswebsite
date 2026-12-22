import {wandort} from './swiss-aushang.js'
import {kataster} from './swiss-schichtorte.js'
import {ersatz,bezeichnung} from './swiss-inventar.js'
import {raumplan} from './swiss-raumplan.js'

// Die Kante eines langen Regals kann eine schräge Verbindung schneiden, obwohl
// der nächste Punkt zur Regalmitte frei ist. Das Intervall auf allen drei
// Achsen wird deshalb gegen den gesamten Weg samt Körperbreite geschnitten.
function kreuztWeg({a,b,kind,w},o){
 const p=kind==='road'||kind==='tunnel'?Math.min(4.8,w*.48):kind==='stairs'?Math.max(.71,w*.32):kind==='indoor'?Math.max(.38,Math.min(.77,w*.35)):.77
 let lo=0,hi=1
 for(const k of ['x','z','y']){
  const mitte=o[k]+(k==='y'?-.93:0),r=k==='y'?o.h/2+.88:(k==='x'?o.w:o.d)*.5+p
  const abstand=mitte-a[k],delta=b[k]-a[k]
  if(Math.abs(delta)<1e-6){if(Math.abs(abstand)>=r)return false;continue}
  const u=abstand/delta,v=r/Math.abs(delta)
  lo=Math.max(lo,u-v);hi=Math.min(hi,u+v)
  if(lo>=hi)return false
 }
 return true
}
function reserve(m){
 const daten=Object.values(kataster[m.n]),punkte=[]
 for(const a of daten){
  for(const p of [a.platz,a.gang,a.arbeitAmZiel,...a.via||[]])
   if(Array.isArray(p))punkte.push({x:p[0],z:p[1],y:p[2]})
 }
 // Die Arbeitsstücke werden zwischen diesen Stellen gereicht.
 if(m.n===2)for(const [x,z] of [[18,8.8],[20.3,7.5]])punkte.push({x,z,y:0})
 if(m.n===2)punkte.push({x:-121.9,z:-58.3,y:6})
 if(m.n===4)punkte.push({x:19.5,z:6.3,y:4},{x:15.5,z:6.33,y:4})
 return [m.start,m.exit,...m.points,...m.posts,...punkte]
}
// In engen Nischen ist eine zweite Stellfläche nicht immer sinnvoll. Hier
// passen bestimmte Gegenstände in ein vorhandenes Möbel oder an die Wand.
// Der Bericht enthält Träger und Ausführungsart für jeden dieser Fälle.
const einbauorte={
 '1/Wohnzimmer/regal':['wand','Bücherbrett'],
 '1/Kellerflur/kiste':['rohr','Wartungskasten'],
 '4/Keller/kiste':['regal','Weinkiste'],
 '4/Waschraum/mantel':['wand','Bademantel'],
 '4/Kostüm/schrank':['stange','Kostümschrank'],
 '4/Regie/steuer':['wand','Gegensprechanlage'],
 '4/Aufnahmeraum/kulisse':['wand','Bühnenvorhang']
}
export function stellplan(m,form){
 const punkte=reserve(m),bericht=m.moebelbericht=[]
 const stufen=m.ramps.map(([a,b,c,d,,l,u])=>({x:(a+b)/2,y:(l+u)/2+1,z:(c+d)/2,w:b-a,h:Math.abs(l-u)+2,d:d-c,kind:'Treppe'}))
 // In Kloten sind die offenen Galerietreppen als Wegstrecken modelliert.
 // Das Treppenprofil allein würde niedrige Bänke unter den Stufen erlauben.
 // Der gesamte Grundriss einschliesslich der Austritte bleibt daher frei.
 if(m.n===2)for(const x of [-127,-99])for(const z of [-71.54,-52.46])
  stufen.push({kind:'Treppe',x,z,y:8.54,w:17.15,d:2.88,h:5.4})
 const schnitt=(b,o,f)=>Math.abs(b.x-o.x)<(b.w+o.w)/2+f&&Math.abs(b.z-o.z)<(b.d+o.d)/2+f&&Math.abs(b.y-o.y)<(b.h+o.h)/2-.015
 return function einbauen(r,wand,inseln){
  const plan=raumplan(m.n,r.name)
  const imRaum=({x,z,w=0,d=0},p=1)=>Math.abs(x-r.x)<(r.w+w)*.5+p&&Math.abs(z-r.z)<(r.d+d)*.5+p
  const wege=m.ways.filter(({a,b,w,kind})=>!['air','cable','water'].includes(kind)&&imRaum({x:(a.x+b.x)*.5,z:(a.z+b.z)*.5,w:Math.abs(a.x-b.x),d:Math.abs(a.z-b.z)},w*.5+1))
  const bau=[...m.solids,...stufen].filter(o=>imRaum(o))
  const schwellen=m.doors?.filter(q=>imRaum(q)&&q.y>=r.y&&q.y<r.y+2.1)||[]
  const frei=punkte.filter(q=>q&&imRaum(q)&&(q.y==null||Math.abs(q.y-r.y)<1.77))
  const auftraege=[],rest=[],zusatz=[]
  if(plan)r.ausbau={...plan,plan:[],hinweis:''}
  function blockiert(b){
   if(!imRaum({x:b.x,z:b.z,w:-b.w,d:-b.d},spuele(b.type)?-.082:-.15))return 'Rand'
   for(const o of bau)if(schnitt(b,o,o.kind==='sdoor'?.93:o.kind==='Treppe'?.45:o.kind==='sprop'?.044:.02))return o.kind
   // Das letzte Stück vor der Zarge muss in beiden Richtungen auch
   // mit Körperradius frei bleiben, selbst hinter einer schmalen Schwelle.
   for(const q of schwellen)if(Math.abs(q.x-b.x)<b.w/2+(q.d>q.w?1.08:.33)&&
    Math.abs(q.z-b.z)<b.d/2+(q.w>q.d?1.08:.33))return 'Türschwelle'
   for(const p of frei)if(Math.abs(p.x-b.x)<b.w/2+.71&&Math.abs(p.z-b.z)<b.d/2+.71)return 'Posten'
   for(const weg of wege)if(kreuztWeg(weg,b))return weg.kind
   return ''
  }
  function auftrag(type,e,x,z,anteil,neu=false){
   if(m.n===8&&type==='bett'&&r.name==='Schlaftrakt')type='stockbett'
   const auf={raum:r.name,typ:type,neu,e,x,z,anteil,grund:'',versuche:0}
   bericht.push(auf)
   ;(neu?zusatz:auftraege).push(auf)
  }
  function innen(liste,neu){
   if(!liste)return
   for(const eintrag of liste.split(neu?',':';')){
    const [t,X,Z,s]=eintrag.split(' ')
    auftrag(t,'NESW'.indexOf(s),r.x+r.w*(X/100-.5),r.z+r.d*(Z/100-.5),null,neu)
   }
  }
  innen(inseln,false)
  for(const s of wand?.split(' ').filter(Boolean)||[]){
   const [,typ,seite,anteil]=s.match(/^(\w+)([NESW])(\d+)$/)
   auftrag(typ,'NESW'.indexOf(seite),null,null,Number(anteil)*.01)
  }
  innen(plan?.teile,true)
  // Die Spüle sitzt bündig unter den Zürcher Hängeschränken. Das kurze
  // Kochfeld hält auch die schräge Annäherung an die Balkontür frei.
  const spuele=type=>type==='kueche'&&m.n===1&&r.name==='Küche'
  const masse=type=>spuele(type)?[1.72,.94,.56,'wood']:form[type]
  function stellen(auf,type,e,x,z,weg){
   const [breite,H,tiefe,mat]=masse(type),h=type==='pfeiler'?r.h:H
   const o={kind:'sprop',type,mat,x,y:r.y+h/2,z,w:e%2?tiefe:breite,h,d:e%2?breite:tiefe,angle:-e*Math.PI/2,room:r.name}
   auf.versuche++
   const grund=blockiert(o)
   if(grund){if(!auf.grund)auf.grund=grund;return false}
   auf.ergebnis=type!==auf.typ?'kompakt':e!==auf.e?'gedreht':weg
   auf.modell=type;auf.ort=[x,z]
   if(auf.neu&&r.ausbau)r.ausbau.plan.push(type)
   m.props.push(o);m.solids.push(o);bau.push(o)
   return true
  }
  function wandplatz(auf,type,ausweichen){
   const [breite,,tiefe]=masse(type),k=auf.anteil
   for(const delta of [0,1,-1,2]){
    const e=(auf.e+delta+4)%4,quer=e%2===0
    const entlang=quer?r.w:r.d,tief=quer?r.d:r.w,platz=(entlang-breite)/2-.205
    if(platz<0||tief<tiefe+.55)continue
    const suche=ausweichen?[k-.24,k+.24,.08,.92,.36,.64,.21,.79,.5]:[k,k-.14,k+.14,.17,.83,.5]
    const rand=(tief-tiefe)/2-(spuele(type)?.105:.205)
    for(const q of suche){
     const v=Math.min(platz,Math.max(-platz,(q-.5)*entlang))
     const x=r.x+(quer?v:e===1?rand:-rand),z=r.z+(quer?e===2?rand:-rand:v)
     if(stellen(auf,type,e,x,z,q===k?'vorgesehen':'versetzt'))return true
    }
   }
   return false
  }
  function inselplatz(auf,type,ausweichen){
   const {x,z,e}=auf
   if(!ausweichen)return stellen(auf,type,e,x,z,'vorgesehen')
   // Früh den Platz gegenüber prüfen, bevor eine Insel weit vom Arbeitsort
   // abrückt. Ein gedrehter Sitz bleibt auf der gleichen Seite der Gruppe.
   const max=Math.min(type==='presse'||type==='boot'?7.2:4.5,.31*Math.max(r.w,r.d))
   for(const ab of [0,.36,.72,1.13,1.67,2.22,3.08,4.36,5.8,7.12]){
    if(ab>max)break
    for(const drehe of [0,1,-1]){
     if(!ab&&!drehe)continue
     const winkel=(e+drehe+4)%4
     for(const [a,b] of (ab?richtungen:[[0,0]])){
      if(stellen(auf,type,winkel,x+a*ab,z+b*ab,'versetzt'))return true
     }
    }
   }
   return false
  }
  function sitzplatz(auf){
   if(auf.typ!=='stuhl'||!plan)return false
   const distanz=b=>Math.hypot(b.x-(auf.x??r.x),b.z-(auf.z??r.z))
   const tische=bau.filter(b=>b.room===r.name&&/^(tisch|schreibtisch|werkbank|pult|steuer|mischpult|fern)$/.test(b.type))
   for(const b of tische.sort((a,b)=>distanz(a)-distanz(b))){
    const e=Math.round(-b.angle*2/Math.PI)
    // Am Monitor sitzt man vor dem Bildschirm. Bei freistehenden Ess- und
    // Lesetischen bieten sich auch die beiden schmalen Stirnseiten an.
    for(const seite of b.type==='tisch'?[0,1,-1,2]:[0]){
     const blick=(e+seite+4)%4,quer=blick%2===0
     const ab=(quer?b.d:b.w)/2,breite=quer?b.w:b.d
     for(const tiefe of [.44,.638])for(const versatz of [0,.254,-.254,.36,-.36]){
      const x=b.x+(quer?versatz*breite:blick===1?-ab-tiefe:ab+tiefe)
      const z=b.z+(quer?blick===2?-ab-tiefe:ab+tiefe:versatz*breite)
      if(stellen(auf,'stuhl',(blick+2)%4,x,z,'am Tisch')){
       auf.bezug=[b.x,b.z]
       return true
      }
     }
    }
   }
   return false
  }
  for(const auf of auftraege){
   if(sitzplatz(auf))continue
   const platz=auf.anteil==null?inselplatz:wandplatz
   if(!platz(auf,auf.typ,false))rest.push(auf)
  }
  for(const auf of [...rest,...zusatz]){
   if(sitzplatz(auf))continue
   const platz=auf.anteil==null?inselplatz:wandplatz
   if((auf.neu&&platz(auf,auf.typ,false))||platz(auf,auf.typ,true))continue
   const klein=ersatz[auf.typ]
   if(klein&&(platz(auf,klein,false)||platz(auf,klein,true)))continue
   auf.ergebnis='kein Platz'
  }
  if(plan){
   const q=r.ausbau
   q.anker=wandort(r,bau,plan)
   q.einbauten=[]
   for(const a of auftraege){
    if(a.ergebnis!=='kein Platz')continue
    const ort=einbauorte[m.n+'/'+r.name+'/'+a.typ]
    if(!ort)continue
    const [typ,modell]=ort
    const basis=typ==='wand'?q.anker:bau.find(b=>b.type===typ&&b.room===r.name)
    if(!basis)continue
    basis.einbau=modell
    a.ergebnis='Einbau';a.modell=modell;a.traeger=typ
    q.einbauten.push(modell)
   }
   const teile=[...new Set(q.plan.map(t=>bezeichnung[t]||t)),...q.einbauten]
   q.hinweis='«'+q.titel+'»'+(teile.length?' · '+teile.join(', '):'')
  }
 }
}
const richtungen=[[1,0],[-1,0],[0,1],[0,-1],[.707,.707],[-.707,.707],[.707,-.707],[-.707,-.707]]
