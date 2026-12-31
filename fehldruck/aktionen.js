import {flotte87,folge87} from './werkhof-flotte87.js'
import {ablegenFrei142} from './ablage142.js'
import {zusatzText138,zuender138} from './technik138.js'
import {sdLauf,sdHinweis} from './werkstatt-sd.js'
import {mitLaser,mitLicht,gedaempft} from './werkstatt-teile.js'
import {handtaste} from './arsenal100-mechanik.js'
// Ein Plan für Tasten, Controller, Rad und die Beschriftung der Handgriffe.
// Nur von realen Eingaben ausführen. Die Anzeige selbst schreibt keinen Spielzustand.
import {config,canLaser,waehleTeil,fireModes,groups,hatZoom} from './ausruestung.js'
import {current,variantFor,commitConfig} from './weapons.js'
import {loadTypes} from './munition.js'
import {suchbar} from './arsenal-ladung.js'
import {unterWechsel} from './unterlauf.js'
import {wechsel} from './swiss-bord.js'
import {eigeneFahrt} from './swiss-fuhrpark.js'
import {sperre} from './montage.js'

export const haltMs=300
export const modus={pump:'Pumpe',single:'Einzel',burst:'Salve',auto:'Auto',dualauto:'Doppelauto',both:'Beide'}
const eintrag=(key,icon,text,locked=false)=>({key,icon,text,locked:!!locked})
const bord={
 car:[['mirror','Rückblick'],['front','Vorne']],tank:[['auto','MG'],['cannon','Kanone']],
 ac:{minigun:['auto','Minigun'],spreng:['grenade','Spreng'],schwer:['cannon','Schwer']},heli:[['grenade','Spreng'],['auto','Minigun']]
}
export const amBug=s=>eigeneFahrt(s)?.pave?.station==='bug'
export function waffenAktion(s){
 if(s.huttwil?.fahrt)return s.huttwil.fahrt.alt?eintrag('alt','swap',s.huttwil.fahrt.wechsel):null
 if(s.huttwil?.sprung)return null
 if(s.hof?.luft?.fach){
  const a=s.hof.luft,n=flotte87[a.art].modi[folge87(a)]
  return eintrag('alt',n.dienst?'swap':n.auto?'auto':'grenade',s.hof.bordName?.(n)??n.name)
 }
 if(s.hof?.luft)return s.hof.luft.art==='ac'?eintrag('alt',...bord.ac[wechsel(s.hof.luft)]):
  eintrag('alt','swap',s.hof.luft.flug?'Übersicht':s.hof.luft.wahl?'West':'Ost')
 if(s.sw?.adlerauge?.drohnen.aktiv)return eintrag('alt','swap','Wechsel',s.sw.adlerauge.drohnen.angriff)
 const {w,t}=s,g=current(w),id=g.id,v=eigeneFahrt(s)
 if(v){
  if(v.pave&&v.pave.station!=='tuer'){
   if(v.pave.station!=='bug')return null
   const n=v.pave.raketen[0]+v.pave.raketen[1]
   return eintrag('alt','rocket',v.pave.laden?'Laden':n?'Rakete × '+n:'Raketen leer',
    !!v.pave.laden||!n||v.state!=='fahrt'||v.pave.raketenTakt>0)
  }
  const q=v.kind==='ac'?bord.ac[wechsel(v)]:bord[v.kind]?.[+(v.kind==='car'?v.look:v.secondary)]
  return q?eintrag('alt',...q,!['fahrt','halt'].includes(v.state)):null
 }
 if(s.held||s.transit)return null
 const wait=!!(s.pose||w.mode||w.install||w.reload||w.outgoing||w.switchUnder||w.swing||w.contact||t<w.ready)
 const alt=(icon,text,extra=false)=>eintrag('alt',icon,text,wait||extra)
 if(s.fahrt138)return eintrag('alt','hook','Loslassen')
 if(s.monitor138)return eintrag('alt','lock','Kamera aus')
 if(g.abgestellt138)return alt('shield',s.schild138?.breit142?'Einklappen':'Ausklappen')
 if(w.seil136)return eintrag('alt','hook','Seil lösen')
 if(s.boden138?.dienst==='hand')return eintrag('alt','lock',['Nachtsicht','Wärmebild','Normalbild'][s.boden138.modus]||'Sicht')
 if(s.drohne136)return eintrag('alt','lock','Markieren')
 if(s.kamera136!=null)return eintrag('alt','rocket','Kamera aus')
 if(s.anflug142?.live||s.durchblick142)return eintrag('alt','rocket','Kamera aus')
 if(id==='steinwaechter'&&g.stand142)return eintrag('alt','lock',s.turm142?.fern?'Zurück':'Turm',!s.turm142?.hp)
 if(id==='metalstorm')return alt('burst',(g.salven142===6?1:g.salven142===1?3:6)+' Schuss')
 if(id==='chronos')return alt('lock','Fokus')
 if(id==='gaemse')return alt('hook','Seil lösen',true)
 if(id==='tomahawk')return alt('shove',g.beil136?'Wurf / Parade':'Beil bergen',!g.beil136)
 if(id==='m2')return alt('swap',w.m2Stand136?'Abbauen':'Aufstellen')
 if(id==='javelin'&&s.projectiles?.some(q=>q.item==='javelin'))
  return eintrag('alt','rocket','Flugkamera',s.pose||w.install||w.outgoing)
 if(id==='javelin')return alt('rocket',w.flach136?'Hoch':'Direkt')
 if(id==='billard')return alt('swap',w.direkt136?'Abprall':'Direkt')
 if(id==='intervention')return alt('lock','Nullen')
 if(id==='hornisse')return alt('swap',w.spion136?'Angriff':'Aufklärung')
 if(g.under?.active)return g.support==='flamme'?null:eintrag('wahl','ammo','Munition',wait)
 if(g.akimbo&&handtaste(id))return alt('both',g.handwahl?'Wechsel':'Getrennt')
 if(id==='corner')return alt('swap',['Links','Rechts','Gerade'][w.winkel120||0])
 if(id==='tvrocket')return s.projectiles?.some(q=>q.item==='tvrocket'&&!q.frei)?eintrag('alt','rocket','Kamera aus',false):null
 if(id==='taser'&&s.draht53?.length)return alt('lock','Folgeimpuls')
 if(id==='sticky')return alt('grenade',w.wahl138>0||!w.wahl138&&g.gruppe53?zuender138(s):'Zünden · '+(s.haft120?.length||0),!s.haft120?.length)
 if(id==='saw')return alt('rotor',w.motor120?'Motor aus':'Anlassen')
 if(id==='blade'||id==='throwing')return alt('swap','Hieb')
 if(id==='mortar')return alt('swap',w.salvenziel53?'Folgeschuss abbrechen':w.hoch120?'Flach':'Hoch')
 if(id==='xm25')return alt('swap',g.luft?'Aufschlag':'Luftzündung')
 if(id==='lemat')return alt('swap',g.alt?'Trommel':'Schrotlauf')
 if(id==='neostead')return alt('swap',g.alt?'Eine Sorte':'Sortenwechsel')
 if(id==='ksg')return eintrag('alt','swap',g.ksg.wechsel!=null?'Abbrechen':g.ksg.aktiv?'Röhre A':'Röhre B',s.pose||w.install||w.outgoing||t<w.ready)
 if(id==='quad')return alt('lock',!suchbar(g)?'Nur frei':g.seek?'Frei':'Erfassen',!suchbar(g))
 if(id==='judge')return alt('swap','Kammer',g.mag<2&&(!g.akimbo||g.left<2))
 if(id==='luchs'&&s.linse138&&w.bolzen138===1)return alt('lock','Livebild')
 if(id==='luchs')return alt('swap',g.fireMode==='pump'?'Halbauto':'Handhebel')
 if(id==='sechser')return alt('swap','Kammer',g.mag<2)
 if(id==='harpoon')return alt('hook','Einholen',!s.harpunen?.some(q=>q.bis>t))
 if(id==='spas')return alt('swap',g.fireMode==='pump'?'Halbauto':'Pumpe')
 if(id==='gatling')return alt('rotor',g.motor?'Stopp':'Vorlauf',g.hot||!g.mag)
 if(id==='pump')return alt('shove','Stossen')
 if(id==='revolver'||id==='rsh12')return g.alt?null:alt('cock','Spannen',!(g.mag||g.left))
 const modes=fireModes(id)
 if(modes.length>1){
  const m=modes[(modes.indexOf(g.fireMode)+1)%modes.length]
  if(id==='snake')return alt(m==='dualauto'?'auto':m,{single:'Ein Lauf',both:'Beide',auto:'Wechsel',dualauto:'Doppelauto',burst:'3 × 2'}[m])
  return id==='double'||id==='nitro'?alt(m==='single'?'one':'both',m==='single'?'Ein Lauf':'Beide'):
   alt(m,m==='burst'&&['compact','vector','an94'].includes(id)?'Doppel':modus[m])
 }
 if(id==='pistol')return sdLauf(g.barrel)||variantFor(w,g)==='match'||!['standard','suppressor'].includes(g.muzzle)?null:alt('can',g.silencer?'Abnehmen':'Dämpfen')
 if(id!=='lever'&&!g.akimbo&&hatZoom(g))return alt('zoom',groups(g,variantFor(w,g)).find(q=>q.key==='zoom').options[1-g.zoom].label)
 const options={
  lever:['lever','Schnell','Gezielt'],bar:['bar','Wucht','Querhieb'],shield:['shield','Heben','Senken'],
  nail:['nail','Druck','Leise'],rivet:['rivet','Doppel','Einzel'],flare:['flash','Leuchten','Blenden'],
  flamer:['flame','Fächer','Strahl']
 }[id]
 return options?alt(options[0],options[g.alt?2:1]):null
}
export function laufAktion(s){
 if(s.huttwil?.fahrt||s.huttwil?.sprung)return null
 if(s.monitor138&&s.kameras53?.length)return eintrag('under','swap','Nächste Kamera')
 if(s.hof?.luft||s.sw?.adlerauge?.drohnen.aktiv)return null
 const g=current(s.w)
 if(s.sw?.seat||s.held||s.transit)return null
 if(g.id==='murmeltier'&&s.boden138)return eintrag('under','swap',({hand:'Wache',wache:'Folgen',folge:'Manuell',heim:'Manuell'})[s.boden138.dienst]||'Wache',s.w.outgoing)
 if(g.id==='murmeltier'&&g.geraet142)return eintrag('under','reload','Wartung',s.t<s.w.ready||s.w.reload||s.w.install||s.w.outgoing)
 if(g.id==='hornisse'&&s.drohne136&&!s.drohne136.heim)return eintrag('under','lock',s.drohne136.kreisen142?'Freiflug':'Kreisen')
 if((g.id==='javelin'||g.id==='mortar')&&s.peil142?.bis>s.t&&s.kamera136==null)return eintrag('under','lock',s.peil142.system===g.id?'Lösen':'Übernehmen',s.w.reload||s.w.outgoing)
 if(!g.under){
  const text=zusatzText138(s,g)
  if(!text)return null
  const icon={shield:'shield',luchs:'swap',gaemse:'hook',harpoon:'hook',sticky:'grenade'}[g.id]||'swap'
  return eintrag('under',icon,text,s.pose||s.w.reload||s.w.lauf138||s.w.install||s.w.inspect||s.w.outgoing)
 }
 const werfer=g.support==='werfer',an=g.under.active
 return eintrag('under',an?'upper':werfer?'lower':'scatter',an?'Gewehr':werfer?'Werfer':g.support==='flamme'?'Flamme':'Schrot',s.pose||!unterWechsel(s.w,s.t))
}
const objekt={
 call:['signal','Rufen'],entrance:['door','Öffnen'],newspaper:['paper','Nehmen'],chair:['hand','Greifen'],
 roll:['hand','Lösen'],hook:['hook','Einhängen'],ladder:['ladder','Klettern'],power:['plug','Abschalten'],
 lock:['key','Öffnen'],table:['paper','Prüfen'],plate:['paper','Nehmen'],ted:['signal','Schicken'],
 conveyor:['swap','Verschieben'],stop:['brake','Anhalten'],swap:['swap','Wechseln'],bundle:['hook','Lösen'],
 press:['shove','Stossen'],start:['power','Starten'],grip:['melee','Greifen'],bolt:['pickup','Bergen'],
 crane:['hook','Bedienen'],lift:['lift','Fahren'],tram:['enter','Einsteigen']
}
export function objektAktion(s,q){
 const use=(icon,text)=>eintrag('use',icon,text,!!s.w.install)
 if(s.pose?.id==='plate')return use('cancel','Abbrechen')
 if(s.held&&!q)return use('hand','Ablegen')
 if(!q)return null
 const {key,text=''}=q
 if(s.huttwil&&key!=='ablage142')return use(q.icon||'hand',text)
 if(s.hof)return use(key==='ausstieg'?'exit':key==='pult'?'drone':'hand',text)
 if(key==='drohne')return s.sw.adlerauge.drohnen.aktiv?use('exit','Zurück'):use('drone','Drohne')
 if(key==='tuer'){
  const offen=s.sw.doors[q.extra].ziel===1,leise=s.sw.n===4
  if(leise&&s.sw.griff)return use('quiet',offen?'Leise schliessen':'Leise öffnen')
  if(offen)return {...use('shut','Schliessen'),leise}
  if(leise&&q.pos.storm&&s.p.sprinting)return use('breach','Stürmen')
  return {...use('door','Öffnen'),leise}
 }
 if(key==='fahrt'){
  if(q.aktion==='aus')return use('exit',q.id==='ac'?'Verlassen':'Aussteigen')
  if(q.aktion==='ruf')return use('lift','Rufen')
  if(q.id==='ac')return use('thermal','Wärmebild')
  return q.id==='lift'||q.id==='gondel'?use('lift','Fahren'):use('enter','Einsteigen')
 }
 if(key==='sendung')return s.sw.n===2?use('enter','Übernehmen'):use('plug',s.sw.n===12?(s.sw.connected?'Zuschalten':'Einspeisen'):'Anschliessen')
 if(key==='vorrat')return q.pos.typ==='hp'?use('med','Heilen'):q.pos.typ==='armor'?use('shield','Anlegen'):use('ammo','Nehmen')
 if(key==='ablage142'||key==='loot'||s.items?.[key])return use('pickup',/tausch|abgeben|ersetzen/i.test(text)?'Tauschen':'Nehmen')
 if(objekt[key])return use(...objekt[key])
 if(/^med/.test(key))return use('med','Heilen')
 if(/^ammo/.test(key)||key==='grenades')return use('ammo','Nehmen')
 if(/^extinguisher/.test(key))return use('flash','Löschen')
 if(/öffnen/i.test(text))return use('door','Öffnen')
 if(/anschliessen/i.test(text))return use('plug','Anschliessen')
 if(/(nehmen|greifen|bergen|einstecken)/i.test(text))return use('hand','Nehmen')
 if(/(lesen|ansehen|prüfen|abgleichen|abhören)/i.test(text))return use('paper','Prüfen')
 const verb=text.split(' · ')[0].trim().split(' ').at(-1)
 return use('hand',/^[a-zäöü]{2,10}en$/.test(verb)?verb[0].toUpperCase()+verb.slice(1):'Benutzen')
}
export function radAktionen(s){
 const w=s.w,g=current(w),v=variantFor(w,g),rows=groups(g,v)
 const options=k=>rows.find(q=>q.key===k)?.options
 const frei=!sperre(s),liste=[]
 const a=waffenAktion(s),u=laufAktion(s)
 if(!s.sw?.seat&&!s.hof?.luft)liste.push(eintrag('einsatz53','lock','Feldbefehle'))
 if(a)liste.push(a)
 if(g.akimbo&&!handtaste(g.id)&&!s.sw?.seat&&!s.held&&!s.transit)liste.push(eintrag('optik','both',g.handwahl?'Handwechsel':'Hände getrennt',!frei))
 if(u)liste.push(u)
 if(options('zoom')&&!g.akimbo&&a?.icon!=='zoom'&&!g.under?.active)
  liste.push(eintrag('optik','zoom',options('zoom')[1-g.zoom].label,!frei))
 if(g.magazine==='coupled'&&!g.under?.active)liste.push(eintrag('koppeln','swap','Schwenken',!frei))
 if(loadTypes(g.id,v).length>1)liste.push(eintrag('load','ammo','Hauptmunition',!frei))
 if(g.under&&!g.under.active&&g.support!=='flamme')liste.push(eintrag('underLoad','scatter','Unterlaufmunition',!frei))
 if(options('laser')&&!canLaser(g.id,g.gehaeuse))liste.push(eintrag('laser','laser',mitLicht(g.laser)?'Leuchte abnehmen':'Leuchte montieren',!frei))
 else if(options('laser'))liste.push(eintrag('laser','laser',mitLaser(g.laser)?'Laser abnehmen':'Laser montieren',!frei))
 if(options('muzzle')?.some(o=>o.value==='suppressor'&&!o.disabled)&&a?.icon!=='can')
  liste.push(eintrag('silencer','can',g.silencer?'Abnehmen':g.muzzle==='standard'?'Dämpfen':'Auf Dämpfer wechseln',!frei))
 if(w.slot>0&&!s.sw?.seat&&!s.held&&!s.transit&&!s.duel&&!s.drill)
  liste.push(eintrag('ablegen','hand','Ablegen',!ablegenFrei142(s)))
 liste.push(eintrag('melee','melee','Nahkampf',s.pose||w.install))
 return liste
}
export function radUmbau(s,key,emit){
 const {w,t}=s,g=current(w),c=config(g),grund=sperre(s)
 if(key==='silencer'&&sdLauf(g.barrel)){emit({type:'hint',text:sdHinweis});return true}
 if(key==='laser'&&!canLaser(g.id,g.gehaeuse))Object.assign(c,waehleTeil(g,key,mitLicht(c.laser)?'none':'light'))
 else if(key==='laser')c.laser=mitLicht(c.laser)?(mitLaser(c.laser)?'light':'combo'):(mitLaser(c.laser)?'none':'on')
 else if(key==='silencer'){
  const option=groups(g,variantFor(w,g)).find(r=>r.key==='muzzle')?.options.find(o=>o.value==='suppressor')
  if(!option)return false
  if(option.disabled){emit({type:'hint',text:option.disabled});return true}
  c.muzzle=gedaempft(c.muzzle)?'standard':'suppressor'
 }
 else return false
 if(grund||!commitConfig(w,c,t,emit))emit({type:'hint',text:grund||'Umbau zurzeit gesperrt'})
 return true
}
