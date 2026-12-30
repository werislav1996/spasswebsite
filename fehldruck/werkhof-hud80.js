import {flugliste88,ruf88} from './werkhof-flug88.js'
import {flotte87} from './werkhof-flotte87.js'
import {eingabeart} from './eingabeart.js'
import {bezirke84,imBesitz,ausbau86,restzeit86} from './werkhof-felder85.js'
import {hqStufe} from './werkhof-basis82.js'
import {etagenlage,kurzbericht} from './werkhof-lage83.js'
import {credits} from './werkhof-kasse.js'
import {waffenname} from './werkhof-erfolg.js'
import {karte80,lage,aufgabe80,angriffsseiten} from './werkhof-karte80.js'

// Die letzte zusammenhängende Serie erscheint als eine Meldung. Die
// Einzelbuchungen für Statistik, Shop und Abrechnung bleiben erhalten.
export function meldungen80(h){
 const posten=h.konto?.posten||[],gruppen=[]
 for(let i=posten.length-1;i>=0;i--){
  const p=posten[i]
  if(h.zeit-p.t>2.5)break
  if(!p.betrag)continue
  const g=gruppen.at(-1)
  if(g&&g.art===p.art&&g.id===p.id&&g.text===p.text&&g.von-p.t<=.85){
   g.von=p.t;g.betrag+=p.betrag;g.n++
  }else if(gruppen.length<2)gruppen.push({...p,von:p.t,n:1})
  else break
 }
 return gruppen
}
function buchung(g){
 const kill=g.art==='abschuss'&&!['trupp','aufgabe','ko'].includes(g.id)
 const art=kill?(g.n>1?g.n+' Abschüsse':'Abschuss')+' · ':g.n>1?g.n+' × ':''
 return (g.betrag>0?'+':'−')+credits(Math.abs(g.betrag))+' · '+art+g.text
}
function optik(a,mobil,schwarz){
 const art=a.fach?flotte87[a.art].ruf:a.art==='predator'?'Predator':'AC-130'
 return art+(a.zelle88<100?' '+a.zelle88+'%':'')+(a.auto88?' · AUTO':'')+' · '+(a.waerme?(schwarz?'IR−':'IR+'):'Tag')+(mobil?'':eingabeart==='pad'?' [X]':' [R]')
}
function licht(h,id){
 const a=h.systeme[id],d=(a?.schuss??0)-h.zeit
 const t=d>1e-8?Math.ceil(d)+'s':a?.zelle88<100?a.zelle88+'%':''
 return '<span>'+ruf88(id)+(t?' <b>'+t+'</b>':'')+'</span>'
}
function abschluss(a){
 return 'Welle '+a.welle+' geschafft · +'+credits(a.verdient)+(a.ausgaben?' / −'+credits(a.ausgaben):'')
}
function ziel(h){
 const z=h.sparziel
 return z?z.name+' · '+(z.preis>h.geld?'noch '+credits(z.preis-h.geld):'kaufbereit'):''
}
export function hofAnzeige80(state,controls,emit,wechsel){
 const host=document.getElementById('hofInstrumente')
 if(!host)return {start(){},anzeigen(){},ende(){}}
 host.innerHTML=`
  <button type="button" id="hofKarteTaste" aria-label="Taktische Karte öffnen" aria-haspopup="dialog">
   <canvas aria-hidden="true"></canvas><span></span>
  </button>
  <div class="hofStand">
   <div><small>Welle</small><b id="hofNummer"></b></div>
   <div><small>Gegner</small><b id="hofGegner"></b></div>
   <div class="hofBasis"><small id="hofLevel83">HQ</small><b id="hofHp"></b><i><i id="hofHpBalken"></i></i></div>
   <div class="hofGeld"><small id="hofSaldo84">Guthaben</small><b id="hofGuthaben"></b></div>
  </div>
  <div id="hofSystem"></div>
  <div id="hofBerichte">
   <div id="hofFeld86" hidden><span id="hofKern86"></span>${bezirke84.map(r=>'<span id="hofOrtHud'+r.id+'"></span>').join('')}</div>
   <div id="hofInnen83"></div><div id="hofGefahr"></div><div id="hofSpezial"></div><div id="hofBoss"></div><div id="hofLetzte"></div>
   <div id="hofWellenende"></div>
   <div id="hofBuchungen" role="status"><div></div><div></div></div>
   <div id="hofTreffer"></div>
   <div id="hofAuftrag"></div><div id="hofSparziel"></div>
  </div>`
 const element=Object.fromEntries([...host.querySelectorAll('[id]')].map(e=>[e.id,e]))
 const karte=karte80(state,controls,wechsel,element.hofKarteTaste,emit)
 function zeile(id,v){
  if(element[id].textContent!==v)element[id].textContent=v
 }
 let flotte,alarm=0,tonBis=0,nr,ablauf,geld,kontowelle,sparziel,treffer,treffertext,letzteHp,maxHp
 function konto(h){
  if(h.geld!==geld||kontowelle!==h.welle){
   const saldo=h.beginn?h.verdient-h.beginn.verdient-(h.konto.ausgaben-h.beginn.ausgaben):0
   const bilanz=saldo?'Welle '+(saldo>0?'+':'')+credits(saldo):'Guthaben'
   const knapp=Math.abs(saldo)>=10000
   zeile('hofSaldo84',knapp?'Welle '+(saldo>0?'+':'−')+Math.abs(saldo).toLocaleString('de-CH',{notation:'compact',maximumFractionDigits:1}):bilanz)
   element.hofSaldo84.title=bilanz
   kontowelle=h.welle;geld=h.geld;zeile('hofGuthaben',credits(geld))
  }
  if(nr===h.konto?.nr&&h.zeit<ablauf)return
  nr=h.konto?.nr
  const gruppen=meldungen80(h)
  ablauf=Infinity
  for(const [i,e] of [...element.hofBuchungen.children].entries()){
   const g=gruppen[i]
   if(!g){e.textContent='';delete e.dataset.nr;continue}
   ablauf=Math.min(ablauf,g.t+2.501)
   if(e.dataset.nr===String(g.nr))continue
   e.dataset.nr=g.nr;e.textContent=buchung(g)
   e.className=(g.betrag<0?'ausgabe ':'')+(g.nr%2?'buchungA':'buchungB')
  }
 }
 function anzeigen(s){
  const h=s.hof,a=h.luft,b=h.boss,l=lage(s)
  zeile('hofNummer',String(h.welle))
  zeile('hofGegner',String(l.übrig))
  if(letzteHp!==h.hp||maxHp!==(h.maxHp??1000)){
   zeile('hofLevel83','HQ · '+hqStufe(h))
   letzteHp=h.hp;maxHp=h.maxHp??1000
   zeile('hofHp',Math.ceil(h.hp)+' / '+maxHp)
   element.hofHpBalken.style.width=100*Math.max(0,Math.min(1,h.hp/maxHp))+'%'
   element.hofHpBalken.closest('.hofBasis').classList.toggle('kritisch',h.hp<.35*maxHp)
  }
  const streifen=element.hofFeld86
  streifen.hidden=!!h.feldAus86||!h.reviere84&&!h.besetzt86
  if(!streifen.hidden)zeile('hofKern86','HQ '+Math.ceil(100*h.hp/h.maxHp)+'%')
  if(!streifen.hidden)for(const r of bezirke84){
   const zeit=restzeit86(h,r.id),frei=imBesitz(h,r),id='hofOrtHud'+r.id
   const text=zeit?zeit+'s':frei?ausbau86(h.versorgung,r.id):h.besetzt86&1<<r.id?'×':'–'
   zeile(id,r.k+' '+text)
   const farbe=zeit||text==='×'?'alarm':frei?'aktiv':''
   if(element[id].className!==farbe)element[id].className=farbe
  }
  const seiten=a&&h.phase!=='welle'?'  /  '+angriffsseiten(h.plan,true):''
  if(a){flotte=null;zeile('hofSystem',optik(a,controls.mobile(),h.schwarz)+seiten)}
  else{
   const liste=flugliste88.map(id=>licht(h,id)).join('')
   if(liste!==flotte)element.hofSystem.innerHTML=flotte=liste
  }
  zeile('hofBoss',b?b.name+' · '+Math.ceil(b.hp)+' / '+b.max:'')
  const haus=etagenlage(l.aktiv)
  if(haus.alarm>alarm&&h.zeit>=tonBis){
   emit({type:'sound',name:'hofAlarm'+haus.alarm});tonBis=h.zeit+1.25
  }
  alarm=haus.alarm
  zeile('hofInnen83',kurzbericht(h,haus))
  zeile('hofGefahr',alarm&&l.warnung.startsWith('HQ bedroht')?l.warnung.split(' / ').slice(1).join(' / '):l.warnung)
  const etappe=h.plan.etappen>1?' · '+(h.etappe83||1)+'/'+h.plan.etappen:''
  zeile('hofSpezial',!a&&(h.phase!=='welle'||etappe)?[h.plan.spezial,h.plan.zweite].filter(Boolean).join(' + ')+etappe:'')
  zeile('hofLetzte',l.letzte?'Ziel'+(l.aktiv.length>1?'e':'')+' · '+l.letzte:'')
  zeile('hofAuftrag',h.aufgabe?aufgabe80(h.aufgabe):'')
  if(geld!==h.geld||sparziel!==h.sparziel){
   sparziel=h.sparziel;zeile('hofSparziel',ziel(h))
  }
  const fertig=h.abschluss&&h.zeit-h.abschluss.t<4
  zeile('hofWellenende',fertig?abschluss(h.abschluss):'')
  if(s.hit!==treffer){
   treffer=s.hit
   const getroffen=s.enemies.find(e=>e.hit===treffer)||h.wagen.find(v=>v.hit===treffer)
   const id=getroffen?.hofWaffe||(a?(a.art==='ac'?'ac_'+a.waffe:a.art):s.w.slots[s.w.slot]?.id)
   treffertext='Treffer · '+waffenname(id)
  }
  zeile('hofTreffer',s.t-treffer<.55?treffertext:'')
  konto(h)
  karte.zeichnen(s,l.aktiv)
 }
 function start(s){
  alarm=tonBis=0;nr=geld=letzteHp=undefined;ablauf=-1;treffer=s.hit;treffertext=''
  anzeigen(s)
 }
 return {start,anzeigen,ende:karte.ende,bereich:karte.bereich}
}
