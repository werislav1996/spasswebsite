import {modus87} from './werkhof-flotte87.js'
import {bordWinkel} from './swiss-bord.js'
import {getrennt} from './handwahl.js'
import {handtaste} from './arsenal100-mechanik.js'
import {handVorrat} from './arsenal112-mechanik.js'
import {predatorRest} from './swiss-adlerauge-drohnen.js'
import {dachWaffe} from './swiss-dachstation.js'
import {zeichen} from './aktionszeichen.js'
import {waffenAktion,laufAktion,objektAktion} from './aktionen.js'
import {bugTasten} from './swiss-buginstrumente.js'
import {eingabeart} from './eingabeart.js'
import {eigeneFahrt} from './swiss-fuhrpark.js'
import {active} from './combat.js'
import {len,angle,face,eyes,clear} from './space.js'

const $=id=>document.getElementById(id)
const fest={
 aim:'Zielen',fire:'Feuern',reload:'Nachladen',jump:'Springen',crouch:'Ducken',grenade:'Handgranate',
 swap:'Waffe wechseln, für Waffenrad halten',umbau:'Umbauen',melee:'Nahkampf',left:'Links lehnen',right:'Rechts lehnen'
}
const kurz=(a,key)=>a?'<span'+(a.locked?' class="gesperrt"':'')+'>'+zeichen(a.icon)+'<kbd>'+key+'</kbd> · '+a.text+'</span>':''
const anzeige=(b,html)=>{if(b._bild!==html){b.innerHTML=html;b._bild=html}}
function zeichne(b,a,halten='',art=''){
 const text=a.text||fest[a.icon],satz=[a.icon,text,a.locked,halten,art].join('|')
 if(satz===b.dataset.bild)return
 b.dataset.bild=satz
 b.setAttribute('aria-label',text+(halten?' · Halten für '+halten:'')+(a.locked?' · Gesperrt':''))
 b.setAttribute('aria-disabled',String(!!a.locked))
 b.classList.toggle('gesperrt',!!a.locked)
 b.classList.toggle('leer',art==='leer')
 b.classList.toggle('wort',!!a.text)
 b.dataset.icon=a.icon
 const subtitel=halten?'<small>'+zeichen(halten==='Munition'?'ammo':halten==='Feuerwahl'?'burst':'quiet')+'Halten · '+halten+'</small>':''
 anzeige(b,zeichen(a.icon)+(a.text?'<span>'+a.text+'</span>':'')+subtitel+(art==='leer'?'<em>Leer</em>':''))
}
export function vorschau(b){
 const key=b.dataset.key
 if(key==='slowPress')return
 zeichne(b,key==='alt'?{icon:'lower',text:'Werfer'}:key==='use'?{icon:'door',text:'Öffnen'}:{icon:key})
}
function inReichweite(s){
 const p=s.p
 return !s.papier&&!s.pose&&!s.w.install&&s.enemies.some(e=>active(s,e)&&len(p,e)<2.65&&
  Math.abs(angle(face(p,e)-p.yaw))<1.02&&clear(s,eyes(p),eyes(e)))
}
export function tastenbild(s,q,mobile){
 const {p,w}=s,g=w.slots[w.slot],luft=s.hof?.luft,v=luft??eigeneFahrt(s),pad=eingabeart==='pad'
 const u=laufAktion(s),b=waffenAktion(s),f=objektAktion(s,q),kurzinfo=$('kurzbefehle')
 const touch=$('touch'),kompakt=touch.dataset.profil==='kompakt'
 const spiel=s.mode==='play'&&$('weaponWheel').hidden
 const bug=v?.pave?.station==='bug'
 $('game').classList.toggle('bugplatz',bug)
 bugTasten(spiel,bug&&v.pave,mobile)
 touch.classList.toggle('padHinweis',pad)
 const a=g.akimbo&&!handtaste(g.id)&&!v&&!s.held&&!s.transit&&!s.sw?.adlerauge?.drohnen?.aktiv
   ?{icon:'both',text:g.handwahl?'Handwechsel':'Getrennt'}:null
 kurzinfo.hidden=!spiel||mobile&&!pad||!b&&!u&&!a
 if(!kurzinfo.hidden)anzeige(kurzinfo,kurz(b,pad?'RB':s.hof&&!v?'⇧+B':'B')+kurz(u,pad?'RB halten':'T')+kurz(a,pad?'↑ + RB':'M'))
 if(!mobile)return f
 const dach=s.sw?.n===3&&dachWaffe(v),hofDach=!!s.hof?.fernblick86
 const dachwechsel=hofDach&&s.hof.fernblick86.wechsel
 const schuss=dach||v&&['tank','heli','ac'].includes(v.kind),auto=v&&['car','tank'].includes(v.kind)
 const fahrt=v&&['fahrt','halt'].includes(v.state),lift=s.transit?.kind==='lift'
 const lehnen=!kompakt||w.aim>.15&&(Math.abs(w.wallSide||0)>.08||p.lean||w.brace>.12)
 const sprung=!!p.sprinting&&p.speed>=4.6&&p.ground
 const drohne=s.sw?.adlerauge?.drohnen,fern=!!drohne?.aktiv
 const ort=s.huttwil,platz=ort?.fahrt,bord=ort&&luft?.art==='ac'
 const aufFuss=!v&&!lift&&!fern&&!platz&&!ort?.sprung
 const turm=s.turm142?.fern
 const funk=aufFuss&&(turm?s.turm142:s.drohne136||(s.boden138?.dienst==='hand'&&s.boden138))
 const wechsel=v?.pave&&!bug&&v.pave.station!=='tuer'
 touch.classList.toggle('paveBug',bug)
 $('stick').hidden=platz?!platz.fahren:ort?.sprung?ort.sprung==='ride':!!turm||fern||!!v&&!auto&&!bug&&!luft?.fach&&!['gondel','kabine'].includes(v.kind)||!!lift
 const tasten={
  fire:aufFuss||schuss&&fahrt&&!wechsel,aim:aufFuss&&g.id!=='bar'||schuss&&fahrt&&!wechsel,reload:!!luft||!v&&g.id!=='bar'||v?.kind==='tank'&&fahrt,
  jump:aufFuss||auto&&fahrt,crouch:aufFuss,grenade:aufFuss&&!s.papier&&!s.held,
  swap:!v||['ac','tank'].includes(v.kind)&&fahrt,umbau:aufFuss,alt:b||u,use:f,melee:aufFuss&&!f&&!s.papier&&(!kompakt||inReichweite(s)),
  left:aufFuss&&lehnen,right:aufFuss&&lehnen
 }
 // Gleiche Tasten, Profile und Symbole auch beim Wechsel des Sitzes.
 if(platz)Object.assign(tasten,{
  fire:platz.bewaffnet,aim:platz.bewaffnet,alt:b,reload:platz.bewaffnet,
  jump:platz.fahren,crouch:platz.pilot,swap:!platz.konvoi,melee:platz.bewaffnet&&!platz.konvoi
 })
 if(ort?.sprung||bord)tasten.swap=false
 for(const btn of touch.children){
  const key=btn.dataset.key
  if(!key||key==='slowPress')continue
  const wechseln=dachwechsel&&(key==='left'||key==='right')
  const show=platz?!!tasten[key]:ort?.sprung?key==='use'&&!!f:hofDach?wechseln||['aim','fire','reload','use'].includes(key):
   s.hof?.ego83?key==='fire'||key==='reload'||key==='use'&&f:
   funk?['fire','aim','alt','reload'].includes(key)||ort&&key==='use'&&!!f||s.drohne136&&['jump','crouch'].includes(key):luft&&luft.art!=='ac'?['fire','aim','use','alt','reload'].includes(key):fern?(drohne.angriff?['fire','aim','use']:['fire','aim','alt','use']).includes(key):tasten[key]&&(btn.dataset.aus!=='1'||v)
  if(btn.hidden===!!show)btn.hidden=!show
  if(!show)continue
  let a={icon:key},hold='',art=''
  if(platz&&key==='swap')a={icon:'swap',text:'Sitz'}
  else if(platz&&key==='jump')a=platz.pilot?{icon:'jump',text:'Steigen'}:{icon:'brake',text:'Bremsen'}
  else if(platz&&key==='crouch')a={icon:'crouch',text:'Sinken'}
  else if(platz?.panzer&&key==='reload')a={icon:'thermal',text:platz.waerme?'Tag':'Wärme'}
  else if(platz&&key==='melee')a={icon:'zoom',text:platz.panzer?['3×','6×','1×'][platz.stufe]:'Optik'}
  else if(platz&&key==='aim')a={icon:'zoom',text:platz.zoom?'Weit':'Zielen'}
  else if(wechseln)a={icon:key,text:key==='left'?'Voriges':'Nächstes'}
  else if(s.hof?.ego83&&key==='reload')a={icon:key,text:'Drehen'}
  else if(hofDach&&key==='aim')a={icon:'zoom',text:'Zoom'}
  else if(hofDach&&key==='reload')a={icon:'thermal',text:['IR +','IR −','Tag'][s.hof.fernblick86.waerme||0]}
  else if(hofDach&&key==='use')a={icon:'exit',text:'Zurück'}
  else if(luft&&key==='reload')a={icon:'thermal',text:luft.waerme?'Tag':'Wärme'}
  else if(luft?.fach&&key==='aim')a={icon:'zoom',text:luft.zoom?'1×':(luft.fernoptik?.faktor??3)+'×'}
  else if(luft?.fach&&key==='use')a={icon:'exit',text:'Zurück'}
  else if(luft?.fach&&key==='fire')a={icon:'fire',text:modus87(luft).dienst?'Winde':'Feuer'}
  else if(funk&&key==='aim')a={icon:'zoom',text:funk.zoom?'Weit':'Zoom'}
  else if(funk&&key==='fire')a={icon:'fire',text:s.drohne136?s.drohne136.spion?'Markieren':'Auslösen':'Feuer'}
  else if(funk&&key==='jump')a={icon:'jump',text:'Steigen'}
  else if(funk&&key==='crouch')a={icon:'crouch',text:'Sinken'}
  else if(key==='fire'&&w.seil136?.art==='gegner')a={icon:'hook',text:'Ziehen'}
  else if(key==='melee'&&w.nahzug?.bis>s.t)a={icon:'melee',text:'Umwerfen'}
  else if(getrennt(s)&&(key==='aim'||key==='fire')){
   const links=key==='aim'
   a={icon:'fire',text:links?'Links':'Rechts'}
   if(!handVorrat(g,links?'L':'R'))art='leer'
  }else if(dach&&key==='fire')a={icon:'fire',locked:v.look||v.hot||v.dach.blockiert}
  else if(dach&&key==='aim')a={icon:'zoom',text:v.zoom?'Cockpit':'Optik',locked:v.look}
  else if((fern||luft?.art==='predator')&&key==='aim'){
   const sensor=luft||drohne.aktiv
   const faktor=sensor.flug?3:(sensor.fernoptik?.faktor??3)
   a={icon:'zoom',text:sensor.zoom?'1×':faktor+'×'}
  }
  else if(luft?.art==='predator'&&key==='use')a={icon:'exit',text:'Zurück'}
  else if(luft?.art==='predator'&&key==='fire'){
   const q=luft.flug?.ende===null?luft.flug:null,rest=Math.ceil(luft.schuss-s.hof.zeit-1e-8)
   const frei=q?q.losgelassen&&!q.boost:(!!luft.flug||luft.frei===1)&&rest<=0
   a={icon:'fire',text:q?q.boost?'Aktiv':'Boost':frei?'Feuer':rest>0?rest+' s':'Gesperrt',locked:!frei}
  }else if(fern&&key==='fire'){
   const q=drohne.angriff,rest=predatorRest(s),frei=q?q.ende===null&&q.losgelassen&&!q.boost:!rest
   a={icon:'fire',text:q?q.boost?'Aktiv':'Boost':frei?'Feuer':Math.ceil(rest)+' s',locked:!frei}
  }else if((key==='swap'||bord&&key==='aim')&&v?.kind==='ac')a={icon:'zoom',text:bordWinkel(v,(v.stufe+1)%3)+'°'}
  else if(key==='swap'&&v?.kind==='tank')a={icon:'zoom',text:['3×','6×','1×'][v.stufe??0]}
  else if(key==='reload'&&(s.boden138&&g.id==='murmeltier'||s.drohne136))a={icon:'reload',text:s.drohne136?(s.drohne136.spion?'Rückruf':'Abbruch'):s.boden138.heim?'Manuell':'Rückruf'}
  else if(key==='reload'&&v?.kind==='tank')a={icon:'thermal',text:v.waerme?'Tag':'Wärme'}
  else if(key==='alt'){
   a=u||b
   if(u&&b)hold=g.under?(g.under.active?'Munition':'Feuerwahl'):b.text
   if(u&&g.under)btn.setAttribute('aria-pressed',String(g.under.active))
   else btn.removeAttribute('aria-pressed')
  }else if(key==='use'){
   a=f
   const grad=s.sw?.griff?.t
   if(grad!=null)btn.style.setProperty('--leise',Math.min(1,grad/.32)*360+'deg')
   btn.classList.toggle('leise',grad!=null)
  }else if(key==='grenade')a={icon:key,text:String(w.grenades),locked:!w.grenades}
  else if(key==='crouch'&&sprung)a={icon:'slide',text:'Rutschen'}
  else if(key==='crouch'&&p.crouch)a={icon:'jump',text:'Aufstehen'}
  else if(key==='jump'&&auto)a={icon:'brake',text:'Bremsen'}
  else if(key==='aim'&&schuss)a={icon:'zoom',text:(bug?v.pave.bug.zoom>.5:v.zoom)?'Weit':'Zoom'}
  else if(key==='fire'&&g.under?.active&&!v&&!g.under.rounds.length)art='leer'
  zeichne(btn,a,hold,art)
  if(key==='grenade')btn.setAttribute('aria-label','Handgranate · '+w.grenades+' verfügbar')
 }
 return f
}
