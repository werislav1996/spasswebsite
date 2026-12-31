import {handVorrat} from './arsenal112-mechanik.js'
import {speicher50} from './teile50.js'
import {objektiv52} from './spritzer52.js'
import {seiten128,kammern128} from './mechanik128.js'
import {anzeige142} from './anzeige142.js'
import {zeigeFeld53} from './anzeige-feld53.js'
import {anzeige138} from './anzeige138.js'
import {anzeige136} from './anzeige136.js'
import {m2Pause} from './weapons.js'
import {fernbild} from './fernbild.js'
import {sensor,anzeige120} from './spezial120.js'
import {villaHinweis} from './swiss-villa-wache.js'
import {fundHinweis} from './swiss-planmarke.js'
import {r17Lesen,r17Text} from './swiss-zuerich-r17.js'
import {auftragszeile,raute} from './swiss-auftrag-bild.js'
import {flugwarnung} from './swiss-flugabwehr.js'
import {verladeHinweis} from './swiss-kloten-verladung.js'
import {toranzeige} from './swiss-kloten-torbild.js'
import {amPult} from './swiss-adlerauge-drohnen.js'
import {adlerAnzeige} from './swiss-adlerauge-anzeige.js'
import {gescheitert} from './swiss-adlerauge-schutz.js'
import {unbewaffnet} from './swiss-auftakt.js'
import {fundorte,vorhanden,fundziel} from './swiss-versorgung.js'
import {tastenbild} from './tastenbild.js'
import {zeichen} from './aktionszeichen.js'
import {modus} from './aktionen.js'
import {eingabeart} from './eingabeart.js'
import {unterName,unterVorrat,unterStatus} from './unterlauf.js'
import {zielhand,fadenkreuz,vergleich} from './zielbild.js'
import {book,mastered} from './bilanz.js'
import {fireModes,istTrommel,slotNumber,trommelName} from './ausruestung.js'
import {karte,reihe,ladestand} from './trageplan.js'
import {ausgaben,ausgabeort,displayPoint,rounds,compatible,receipt} from './beute.js'
import {desks,optionsAt,offered} from './story.js'
import {noiseCue,floorGain} from './soundscape.js'
import {fittings,darkAt} from './revier.js'
import {spielorte as editions} from './extras.js'
import {deployed} from './dienst.js'
import {trainingsplatz} from './trainingsart.js'
import {FOKUS,focusLeft,focusAllowed,focusReady,focusGain} from './fokus.js'
import {assignmentPoint,fahrAnzeige,pending} from './assignments.js'
import {documents} from './spuren.js'
import {focus,objective,available,names,itemPosition} from './mission.js'
import {spots} from './layout.js'
import {gasClear} from './wirkung.js'
import {point,eyes,dist,len,angle,face,clear,clamp,smokeFree} from './space.js'
import {GUNS,muzzle,heatAt,reserveOf,loadName,current,weaponView,weaponSpec,loads,cartridge,takesLoad} from './weapons.js'
import {lines,spokenLines} from './dialogue.js'
const $=id=>document.getElementById(id),T=globalThis.THREE
const white='#fbf7e7',ink='#101114',red='#cc2927',mint='#86f5e7'
const handstand=(gun,schrot=false)=>(gun.akimbo?'<em>L</em> '+handVorrat(gun,'L',schrot)+' | <em>R</em> ':'')+handVorrat(gun,'R',schrot)
import {hofFlugwarnung} from './werkhof-abwehr.js'
import {flugAlarm} from './swiss-auftrag-bild.js'
import {hofZeichen} from './werkhof-anzeige.js'
export function createHUD(camera,audio,images,pages,photo,papers){
 const canvas=$('overlay'),c=canvas.getContext('2d'),puzzle=document.createElement('canvas')
 puzzle.width=1200;puzzle.height=640;$('negative').append(puzzle)
 const label=(e,v)=>{if(e.textContent!==v)e.textContent=v}
 const projected=new T.Vector3(),markup=new Map()
 function update(id,html){
  if(markup.get(id)===html)return
  markup.set(id,html);$(id).innerHTML=html
 }
 const zeile=auftragszeile()
 let slips=[],paperDown=false,ammoUntil=0,dialog=[],until=0,hintAt=0,wegtext=null,words=[],pageAt=-1
 function reset(){zeile.reset();slips=[];paperDown=false;$('cyclePrompt').hidden=true;ammoUntil=0;$('salvage').hidden=true;dialog=[];until=hintAt=0;wegtext=null;words=[];pageAt=-1;for(const id of ['prompt','hint','bubble','puzzle','death'])$(id).hidden=true}
 function event(s,e){
  const now=s.uiTime??s.t
  function meldung(text,dauer){
   hintAt=now+dauer
   if(s.sw?.n===2)wegtext=text
   $('hint').textContent=text
  }
  if(e.type==='unlock'){
   slips=[];ammoUntil=s.t+5.5;$('salvage').textContent='★   '+e.text
  }
  if(e.type==='salvage'||e.type==='versorgung'||e.type==='auffuellung'){
   ammoUntil=s.t+1.76
   const name=e.typ?({hp:'Gesundheit',armor:'Rüstung',ammo:'Schuss'})[e.typ]:weaponSpec(s.w,s.w.slots.find(g=>g?.id===e.id)||s.w.slots[0]).name
   slips=receipt(slips,s.t,e.typ||e.id,e.amount,name)
   $('salvage').textContent=slips.map(q=>'+'+q.amount+'  ·  '+q.name).join('\n')
  }
  if(e.type==='watch'&&['elite','phase'].includes(e.action)&&now>=hintAt){
   meldung((e.name||'Werksschutz')+(e.action==='phase'?' · Geht in die Flanke':' · Schwere Weste'),2.1)
  }
  if(e.type==='speechEnd'){
   dialog=[];until=0;$('bubble').hidden=true;audio.endSpeech?.()
  }
  if(e.type==='say'&&e.key==='boss')hintAt=0
  if(e.auftrag){zeile.abrufen(s.sw?null:e.text);return}
  if(e.type==='hint'){
   if(e.kloten){wegtext=null;hintAt=0}
   else meldung(e.text,e.duration??2.42)
  }
  if(e.type==='word'&&words.length<6)words.push({...e,born:s.t})
  if(e.type==='chapter')meldung('0'+e.id+'    /    '+names[e.id],2.18)
  if(e.type==='say'){
   if(e.ambient&&((s.uiTime??s.t)<until||dialog.length||audio.speaking?.()))return
   if(e.interrupt||['end','boss','win','blind','office','run','tower3','afterPaper'].includes(e.key)||e.key?.endsWith('Final')){dialog=[];until=0}
   for(const [i,[name,text]] of (e.text?[[e.speaker||'Martin',e.text]]:spokenLines(e)).entries()){
    const actor=e.key==='crossfire'&&i===1?e.partner??-1:e.ambient?e.actor:null
    dialog.push({name,text,pos:e.pos,actor,ambient:e.ambient})
   }
  }
 }
 function bubble(s,mobile){
  const b=$('bubble')
  if(unbewaffnet(s)&&s.sw.auftakt.tv&&!s.sw.auftakt.nei){
   b.hidden=false;b.classList.remove('ruf')
   const img=b.querySelector('img')
   img.hidden=!images.martin
   if(images.martin)img.src=images.martin.src
   b.querySelector('b').textContent='Martin'
   b.querySelector('span').textContent='NEI!'
   return
  }
  if((s.uiTime??s.t)<until)return
  // Bei verzögerter Audioausgabe kann die Spieluhr der Frage vorauseilen.
  // Die Antwort bleibt mit ihrem Untertitel bis zum Tonende vorgemerkt.
  if(dialog[0]?.ambient&&audio.speaking?.())return
  // Wenn der deckende Posten inzwischen gefallen ist, entfällt seine
  // Antwort. Ansonsten kommt sie von seinem aktuellen Standort.
  while(dialog[0]?.actor!=null&&!(s.enemies[dialog[0].actor]?.hp>0))dialog.shift()
  if(!dialog.length){b.hidden=true;return}
  const turn=dialog.shift(),{name,text}=turn,img=b.querySelector('img')
  const actor=turn.actor!=null?s.enemies[turn.actor]:null
  const pos=actor?{x:actor.x,y:actor.y+1.54,z:actor.z}:turn.pos
  const face=images[name.toLowerCase()]
  img.hidden=!face;if(face)img.src=face.src
  const bearing=pos?angle(Math.atan2(pos.x-s.p.x,s.p.z-pos.z)-s.p.yaw):0
  const direction=!pos?'':Math.abs(bearing)>2.44?'↓ Hinten · ':bearing<-.52?'◀ Links · ':bearing>.52?'Rechts ▶ · ':'↑ Vorne · '
  const call=mobile&&!!pos&&(!!actor||name==='Wache')
  b.classList.toggle('ruf',call)
  b.querySelector('b').textContent=call&&direction?direction.replace(' · ',''):direction+name
  b.querySelector('span').textContent=text;b.hidden=false
  until=(s.uiTime??s.t)+Math.max(1.4,text.length*.043,name?audio.voice(name,pos,text,turn.ambient?actor:null)+.18:2.1)
 }
 function interview(s){
  const box=$('decision'),key=s.conversation,q=desks[key]
  if(box.dataset.desk!==key){
   box.dataset.desk=key
   $('folio').textContent=q.folio
   $('speaker').textContent=q.speaker;$('caller').src=images[q.speaker.toLowerCase()].src
   $('question').textContent=q.title
   $('quote').textContent='«'+lines[q.prefix+'Ask'].map(([,t])=>t).join(' ')+'»'
   $('receipt').textContent=q.detail
   for(const [i,b] of [...$('responses').children].entries()){
    b.querySelector('strong').textContent=q.options[i][0]
    b.querySelector('span').textContent=q.options[i][1]
   }
  }
  for(const [i,b] of [...$('responses').children].entries())b.classList.toggle('selected',s.reply===i)
 }
 function evidence(s){
  const g=puzzle.getContext('2d'),table=s.mode==='table'
  $('puzzle').hidden=false
  $('decision').hidden=!s.conversation
  document.querySelector('.puzzleLine').hidden=!!s.conversation
  if(s.conversation){
   $('negative').hidden=true
   interview(s);return
  }
  $('negative').hidden=false
  document.querySelector('.puzzleLine span').textContent=table?'Maske nach rechts ziehen · D / →':'Bis zur roten Marke drehen · D / →'
  $('cancel').textContent=table&&s.flags.proof?'Zurück':'Abbrechen'
  $('hold').hidden=table&&!!s.flags.proof
  if(s.reading){
   $('cancel').textContent='Zurück';$('hold').hidden=true
   document.querySelector('.puzzleLine span').textContent=s.reading==='archiv'?
    'Korrektor auf Band · «'+lines.tape[0][1]+'»':'F / Esc · Schliessen'
   g.drawImage(papers[s.reading],0,0)
  }else if(table){
   if(s.flags.proof)document.querySelector('.puzzleLine span').textContent='Originalbeleg · F / Esc schliesst die Ansicht'
   const x=741+459*s.mask
   g.drawImage(photo,0,0);g.fillStyle='#101112f7';g.fillRect(x,0,1200-x,640)
   g.fillStyle=red;g.fillRect(x-5,0,8,640)
   g.fillStyle=white;g.font='39px Block';g.fillText('RAND  09     →',x+21,330)
   g.font='24px monospace';g.fillText('MORGENROT    /    NEG. 09',x+21,600)
  }else{
   g.fillStyle=ink;g.fillRect(0,0,1200,640);g.save();g.translate(600,331)
   for(let i=0;i<60;i++){g.fillStyle=i===16?red:white;g.fillRect(-4,-235,8,i%5?16:38);g.rotate(Math.PI/30)}
   g.rotate(s.dial*Math.PI*16/30);g.fillStyle=white;g.beginPath();g.arc(0,0,175,0,Math.PI*2);g.fill()
   g.fillStyle=red;g.fillRect(-12,-186,24,65);g.fillStyle=ink;g.fillRect(-18,-56,36,118);g.restore()
   g.fillStyle=red;g.font='38px Block';g.fillText('◀  OFFEN',850,377)
  }
 }
 const reserve=$('reserve'),timeKey=$('timeKey'),dots=$('screenDots')
 function gauge(s,opt,mobile){
  const show=opt.bulletTime!==false&&!s.huttwil?.fahrt&&!s.huttwil?.sprung&&focusAllowed(s)&&s.mode==='play'&&!s.hof?.luft&&!amPult(s)
  const left=focusLeft(s),running=show&&left>0
  reserve.hidden=!show||!!s.sw?.seat;timeKey.hidden=!show||!mobile||timeKey.dataset.aus==='1'||!!s.sw?.seat
  dots.hidden=!running||opt.motion
  if(!show)return
  const gain=focusGain(s)
  const ready=focusReady(s)&&$('weaponWheel').hidden
  const remaining=left.toFixed(1).replace('.',',')+' s'
  label(reserve.firstElementChild,running?remaining:mobile?'Fokus':eingabeart==='pad'?'→ · Fokus':'Z · Fokus')
  reserve.setAttribute('aria-pressed',String(running))
  label(reserve.lastElementChild,gain?'+'+gain:'')
  label(timeKey.firstElementChild,running?remaining:'Fokus')
  timeKey.setAttribute('aria-pressed',String(running))
  for(const el of [reserve,timeKey]){
   el.classList.toggle('activeTime',running)
   el.classList.toggle('lockedTime',!ready)
   if(el.dataset.energy===String(s.energy))continue
   el.dataset.energy=String(s.energy)
   el.querySelectorAll('i').forEach((part,j)=>part.style.setProperty('--fill',clamp(s.energy/FOKUS.cost-j)*100+'%'))
  }
 }
 function draw(s,opt,mobile,welt){
  gauge(s,opt,mobile)
  const w=innerWidth,h=innerHeight,mid=w/2,cy=h/2,dpi=Math.min(2,devicePixelRatio)
  if(canvas.width!==Math.round(w*dpi)||canvas.height!==Math.round(h*dpi)){canvas.width=Math.round(w*dpi);canvas.height=Math.round(h*dpi)}
  c.setTransform(dpi,0,0,dpi,0,0);c.clearRect(0,0,w,h)
  objektiv52(c,s,opt,w,h)
  const {p,t,flags:f}=s,gun=current(s.w),auftrag=objective(s),[goal,target]=auftrag,a=eyes(p)
  // Der Nebel folgt der tatsächlichen Exposition. Bei reduzierten Blitzen
  // dämpft ein dunkler Schleier die Sicht, ohne einen weissen Blitz.
  if(!s.papier&&(p.flashUntil>t||p.gasUntil>t)){
   const blinded=p.flashUntil>t
   c.save()
   c.fillStyle=blinded?(opt.flash?'#242830':'#fff6db'):'#8d9b46'
   c.globalAlpha=blinded?clamp((p.flashUntil-t)*.89)*.88:clamp((p.gasUntil-t)*2.9)*.44
   c.fillRect(0,0,w,h)
   c.restore()
  }
  const project=b=>{const v=projected.set(b.x,b.y,b.z).project(camera);return {x:(v.x+1)*mid,y:(1-v.y)*cy,visible:v.z<=1&&v.z>=-1&&Math.abs(v.x)<1&&Math.abs(v.y)<1}}
  function text(str,x,y,size,col=white,rot=0,maxWidth=w){
   c.save();c.translate(x,y);c.rotate(rot);c.font=size+'px Block';c.textAlign='center';c.lineJoin='round';c.strokeStyle=ink;c.fillStyle=col;c.lineWidth=4;c.strokeText(str,0,0,maxWidth);c.fillText(str,0,0,maxWidth);c.restore()
  }
  function marker(b,main,label='',abstand=0){
   const q=project(b),size=main?9:5
   q.y-=Math.max(0,Math.min(abstand,q.y-75))
   c.save()
   if(!q.visible){
    if(!main){c.restore();return}
    const d=angle(face(p,b)-p.yaw)
    const xx=mid+Math.sign(d)*w*.425
    text(d>0?'▶':'◀',xx,cy,23,mint)
    text(label,xx,cy+21,16);c.restore();return
   }
   c.translate(q.x,q.y);c.rotate(.7854);c.lineWidth=5;c.strokeStyle=ink;c.strokeRect(-size,-size,2*size,2*size)
   c.strokeStyle=mint;c.lineWidth=2;c.strokeRect(-size,-size,2*size,2*size);c.restore()
   if(label)text(label,q.x,q.y-17,16,mint)
  }
  $('death').hidden=s.mode!=='dead'
  if(s.mode==='dead')$('death').querySelector('span').textContent=s.sw?.n===13?
   s.sw.adlerauge.zug.verloren?gescheitert:'Martin getroffen · Zurück zu '+s.sw.rows[s.checkpoint-1].name:
   'Der letzte Kontrollpunkt wird geladen.'
  $('puzzle').hidden=true
  if(['lock','table'].includes(s.mode))evidence(s)
  const map=editions[s.op],einsatz=!(s.hof||s.practice||s.duel)
  $('game').classList.toggle('einsatz',einsatz)
  if(!einsatz)label($('goal').firstElementChild,s.hof?'WERKHOF WEST':s.probe53?'TREFFERLABOR · '+s.probe53.tempo*100+' %':trainingsplatz(s)?s.papier?'PAPIERPROBE':'FREIES GEFECHT':s.practice?'ÜBEN':'DUELL')
  const papier=s.practice&&!s.drill&&!s.probe53
  $('game').classList.toggle('papierProbe',!!s.papier)
  $('game').classList.toggle('zeitpruefung',!!s.drill)
  const compare=!s.papier?'Auf Papier vergleichen':!s.papier.vorher&&s.papier.serie.length?'A behalten · B starten':'Papier weglegen'
  const tip=!s.papier?'Papier antippen':!s.papier.vorher&&s.papier.serie.length?'Blatt B starten':'Papier weglegen'
  $('game').classList.toggle('swissTouch',einsatz&&mobile)
  if(!einsatz){
   label($('goal').lastElementChild,s.probe53?'Pause → Wiederholung':!papier?goal:mobile?tip:'O · '+compare)
   $('goal').title=papier?compare:'Weghinweis abrufen'
   $('goal').removeAttribute('aria-label')
  }
  $('game').classList.toggle('ohneWaffen',unbewaffnet(s))
  const kameraFunk=s.mode==='play'&&!s.pose&&!s.sw?.seat&&sensor(s)
  const funkbild=['turm','kette','fpv'].includes(kameraFunk?.art)
  $('game').classList.toggle('funkbild',funkbild)
  const fern=s.sw?.seat==='ac'&&s.mode!=='dead'
  $('game').classList.toggle('fernstation',fern)
  $('game').classList.toggle('paveFlug',s.sw?.seat==='heli'&&s.sw.ride.paveVersion===3)
  $('game').classList.toggle('dachstation',s.sw?.n===3&&!!s.sw.seat)
  $('game').classList.toggle('predator',amPult(s))
  update('health','<b>+</b> '+(s.huttwil?Math.ceil(p.hp):p.hp)+' <span>⬡ '+p.armor+(s.hof?.versorgung?.helm?' · Helm '+s.hof.versorgung.helm:'')+'</span>')
  $('salvage').hidden=ammoUntil<=t||s.mode!=='play'||!!s.w.inspect
  const info=karte(s.w,s.w.slot)
  const nummer=s.practice?'':reihe.map(j=>'<i class="'+(j===s.w.slot?'aktiv':s.w.slots[j]?'':'leer')+'">'+slotNumber(j)+'</i>').join('')+' '
  const nextLoad=cartridge(s.w,gun,gun.akimbo?zielhand(s)?.hand:undefined),remaining=reserveOf(gun,gun.selected??'normal')
  const art=gun.id==='xm25'?' · '+(gun.luft?'Luft':'Aufschlag')+' · '+loadName(gun.id,nextLoad):gun.id==='quad'?' · '+loadName(gun.id,nextLoad)+(gun.seek?' · Zielsuche':' · Frei'):
   ['mg42','pkm'].includes(gun.id)?' · Hitze '+Math.round(heatAt(gun,t)*100)+' % · '+loadName(gun.id,nextLoad):
   gun.id==='spas'?' · '+(gun.fireMode==='pump'?'Pumpe':'Halbauto')+' · '+loadName(gun.id,nextLoad):gun.id==='gatling'?(gun.hot?' · Kühlpause':gun.motor?' · Vorlauf':' · '+loadName(gun.id,nextLoad)):gun.id==='flamer'?(gun.alt?' · Fächer':' · Strahl'):takesLoad(gun.id)?' · '+loadName(gun.id,nextLoad):''
  const feuerwahl=gun.akimbo&&fireModes(gun.id).length>1
  const kammer=gun.id==='nitro'?' · '+(gun.fireMode==='both'?'Beide':'Ein Lauf')+' '+(gun.mag>1?'●':'○')+(gun.mag?'●':'○'):
   gun.id==='luchs'?' · '+(gun.fireMode==='pump'?'Hebel':'Selbstspanner'):gun.id==='rsh12'&&gun.alt?' · Gespannt':
   gun.id==='tkb059'?' · '+Math.floor(gun.mag/3)+' Salven':gun.id==='neostead'?(gun.alt?' · R im Wechsel':' · R sortenrein'):gun.akimbo?(gun.handwahl?' · L/R':' · Wechsel'):['sechser','sw500'].includes(gun.id)?' · K'+(gun.chamber+1):''
  const u=gun.under,an=u?.active,leere=an&&!u.rounds.length
  $('ammo').classList.toggle('modul',!!an)
  if(gun.id==='snake'&&!an){
   const [links,rechts]=seiten128(gun)
   const folge={single:'Ein Lauf',both:'Beide',auto:'Wechsel',dualauto:'Doppelauto',burst:'3 × 2'}
   const sorte=a=>loadName(gun.id,a.load)
   update('ammo','<small>'+nummer+'Snake · '+folge[gun.fireMode]+'</small>'+
    '<em>L</em> '+links.n+' | <em>R</em> '+rechts.n+' <span>/ '+remaining+'</span><small>'+sorte(links)+(links.load===rechts.load?'':' · '+sorte(rechts))+'</small>')
  }else if(gun.id==='judge'){
   const reihe=left=>{
    const kuerzel={normal:'N',hard:'H',buck:'G',bird:'F',slug:'S',dragon:'D',explosive:'E',fire:'B'}
    const i=(left?gun.chamberLeft128:gun.chamber128)||0
    return kammern128(gun,left).map((k,j)=>j===i?'<b>['+(kuerzel[k]||'–')+']</b>':kuerzel[k]||'·').join(' ')
   }
   update('ammo','<small>'+nummer+'Judge'+art+kammer+'</small>'+
    handstand(gun)+' <span>/ '+reserveOf(gun,nextLoad)+'</span>'+
    '<small>'+(gun.akimbo?'L '+reihe(true)+'　 R ':'')+reihe(false)+'</small>')
  }else if(gun.id==='lemat'){
   const mitte=gun.alt
   const aktiv=handstand(gun,mitte),reserve=remaining
   const andere=mitte?'Trommel '+ladestand(gun):'Schrotlauf '+ladestand(gun,true)
   update('ammo','<small>'+nummer+'LeMat · '+(mitte?'Schrotlauf':'Trommel'+art)+kammer+'</small>'+
    aktiv+' <span>/ '+reserve+'</span><small>'+andere+'</small>')
  }else if(gun.ksg){
   const {aktiv,rohre,zu,wechsel}=gun.ksg
   const anzeige=rohre.map((r,i)=>(aktiv===i?'<b>▸ ':'<span>')+(i?'B ':'A ')+r.length+(aktiv===i?'</b>':'</span>')).join(' · ')
   const weiter=zu==null&&!gun.mag?'Leer':loadName(gun.id,nextLoad)
   update('ammo','<small>KSG · '+weiter+(wechsel!=null?' → '+(wechsel?'B':'A'):'')+'</small>'+anzeige+
    '<small>R · '+loadName(gun.id,gun.selected)+' / '+remaining+'</small>')
  }else if(an){
   const vorgemerkt=u.rounds.length&&u.rounds[0]!==u.selected
   const status=s.w.reload?.kind==='under'?'Laden · '+unterName(gun,u.selected):
    leere?unterVorrat(s.w,gun)?'Leer · Nachladen':'Kein Vorrat':
    vorgemerkt?'Nächste · '+unterName(gun,u.selected)+' · '+unterVorrat(s.w,gun):''
   update('ammo','<b>'+unterStatus(s.w,gun).replace(/ (\d+) \/ (\d+)$/,' <strong>$1 / $2</strong>')+'</b>'+(status?'<small>'+status+'</small>':''))
  }else update('ammo','<small>'+nummer+info.name+(u||feuerwahl?' · '+modus[gun.fireMode]:'')+(s.w.brace>.65?' · AUFGELEGT':'')+art+kammer+(mobile?'':'　 '+(eingabeart==='pad'?'↓':'G')+' '+s.w.grenades)+'</small>'+
   (gun.id==='bar'?(gun.alt?'Wucht':'Griff'):handstand(gun)+(gun.zweitMag!=null?' <em>↔</em> '+gun.zweitMag:'')+(gun.id==='flamer'?' T':'')+' <span>/ '+remaining+'</span>')+
   (info.info?'<small class="zubehoer">'+info.info+'</small>':''))
  label($('alarm'),s.huttwil?.alarm?'ALARM '+s.huttwil.alarm+' / 5':s.reporting?'FUNK '+Math.max(0,s.reporting.until-t).toFixed(1):s.alert===2?'ALARM':s.alert?'VERDACHT':p.crouch?'GEDUCKT':'VERDECKT')
  $('alarm').classList.toggle('danger',!!s.reporting||s.alert===2)
  const currentFocus=focus(s),aktion=tastenbild(s,currentFocus,mobile),pad=eingabeart==='pad'
  const verladung=verladeHinweis(s)
  const tausch=s.sw?.n===2&&s.sw.abfahrt!=null&&s.sw.fluchtweg<.4&&currentFocus?.key==='loot'
  $('choices').classList.toggle('klotenBeute',tausch)
  $('choices').classList.toggle('kanzel',currentFocus?.key==='crane')
  const picker=$('cyclePrompt')
  picker.hidden=!(currentFocus?.count>1&&s.mode==='play'&&!s.pose&&$('weaponWheel').hidden)
  if(!picker.hidden)label(picker, (mobile?'↻  ':pad?'←   ':'X   ')+currentFocus.index+' / '+currentFocus.count)
  $('prompt').hidden=mobile&&!!s.sw?.seat||!currentFocus&&!s.held&&!(s.pose?.id==='plate')
  if(aktion&&s.pose?.id!=='plate'){
   const q=currentFocus
   let text=q?.text||aktion.text
   if(q?.key==='tuer'){
    if(aktion.leise){
     const sturm=q.pos.storm&&aktion.icon==='door'
     const sprint=mobile?'im Sprint':pad?'LS + A':'Shift + F'
     text=aktion.text+' · halten für leise'+(sturm?' · '+sprint+' stürmen':'')
    }else if(mobile||aktion.icon==='quiet'||aktion.icon==='breach')text=aktion.text
   }
   if(tausch)text='Waffe tauschen'
   const el=$('prompt'),titel=(mobile?'':(pad?'A':'F')+' · ')+text
   if(el.dataset.aktion!==titel||!el.querySelector('svg')){
    el.dataset.aktion=titel;el.innerHTML=zeichen(aktion.icon);el.append(document.createTextNode(titel))
   }
  }
  if(s.pose?.id==='plate')$('prompt').textContent=['Greifen','Entriegeln','Ausheben','Einschieben','Verriegeln','Geschlossen'][s.plateStep]
  // An einer gesperrten Station keine F-Aktion anbieten. Der Hinweis
  // benutzt dasselbe aktuelle Ziel wie die Raute, auch bei einer Umkehr.
  if(map&&!s.sw&&!s.duel&&s.mode==='play'&&!s.pose&&!s.transit&&$('prompt').hidden&&s.w.aim<.4){
   for(const key of Object.keys(map.tasks)){
    if(f[key])continue
    const b=point(assignmentPoint(s,key))
    if(len(a,b)>2.68||!project(b).visible||pending(s).includes(key)||!clear(s,a,b,.63))continue
    const el=$('prompt')
    el.hidden=false
    label(el,goal.startsWith('Gesperrt · ')?goal:'Gesperrt · '+goal)
    break
   }
  }
  // Ein während der Abfahrt angeforderter Weghinweis behält seinen
  // eigenen Text und Ablaufzeitpunkt, auch wenn die Anzeige belegt ist.
  if(!verladung&&wegtext!=null){label($('hint'),wegtext);wegtext=null}
  if(verladung){
   label($('hint'),verladung)
   $('hint').hidden=false
  }else if(r17Lesen(s)&&!s.papier){
   if($('hint').textContent!==r17Text){$('hint').textContent=r17Text;hintAt=0}
   $('hint').hidden=false
  }else $('hint').hidden=!!s.papier||!!an&&leere&&['Leer · Nachladen','Kein Vorrat'].includes($('hint').textContent)||(s.uiTime??t)>=hintAt||!!s.w.inspect||s.pose?.id==='plate'
  $('salvage').classList.toggle('klotenFund',s.sw?.n===2&&mobile&&!$('hint').hidden)
  bubble(s,mobile)
  const warnung=s.hof?hofFlugwarnung(s):s.sw&&flugwarnung(s)
  let alarm=false
  if(s.hof){
   flugAlarm(s.mode==='play'&&warnung,mobile,pad)
   alarm=s.mode==='play'&&warnung&&(warnung.lock||warnung.anflug)
  }
  if(einsatz){
   const text=$('hint')
   if(!text.hidden&&text.textContent.startsWith('Kontrollpunkt · '))text.hidden=true
   const blockiert=!text.hidden||!$('bubble').hidden||s.w.aim>.35||!!s.w.inspect||amPult(s)||!$('weaponWheel').hidden
   // Die Fahrzeit und die Uhr im Druckhaus ändern sich unabhängig vom Ziel.
   let zeilenAuftrag=auftrag
   if(!s.sw&&!s.huttwil){
    const clock=f.started?'05:00':f.bossDead?'04:59':['','04:47','04:49','04:51','04:54','04:57'][s.stage]
    const status=map?fahrAnzeige(s)??map.sections[s.stage-1]:(s.plus?'NG+  ':'')+'0'+s.checkpoint+' / '+clock
    zeilenAuftrag=[goal,target,goal,(s.op||'druckhaus')+'/'+s.checkpoint+'/'+goal,status]
   }
   alarm=zeile.zeige(s,zeilenAuftrag,warnung,mobile,pad,blockiert)
  }
  if(alarm)for(const b of warnung.ziele){
    const q=project(b),rot=b.art==='rakete',farbe=rot?'#ff8461':'#ffdc88'
    const x=b.x-camera.position.x,y=b.y-camera.position.y,z=b.z-camera.position.z,m=camera.matrixWorld.elements
    const richtung=Math.atan2(-(x*m[4]+y*m[5]+z*m[6]),x*m[0]+y*m[1]+z*m[2])
    if(!q.visible||Math.hypot(q.x-mid,q.y-cy)<52){
     const r=Math.min(w,h)*.32
     textPfeil(mid+r*Math.cos(richtung),cy+r*Math.sin(richtung),richtung)
    }else textPfeil(q.x,q.y-19,Math.PI/2)
    function textPfeil(x,y,winkel){
     c.save();c.translate(x,y);c.rotate(winkel);c.strokeStyle=farbe;c.lineWidth=3
     c.shadowColor='#110b06';c.shadowBlur=4
     for(let j=0;j<(rot?2:1);j++){c.beginPath();c.moveTo(-7,-7);c.lineTo(1,0);c.lineTo(-7,7);c.stroke();c.translate(-7,0)}
     c.restore()
    }
  }
  if(mobile){
   const touch=$('touch')
   touch.classList.toggle('tempo',!!p.sprinting&&p.speed>=4.6&&p.ground)
   touch.classList.toggle('hechten',opt.dive!=='off'&&!!p.sprinting&&p.ground)
  }
  const bomb=s.projectiles.find(q=>q.item==='guardGrenade'&&Math.abs(q.y-p.y)<3.4&&dist(p,q)<6.7)
  if(bomb&&s.mode==='play'){
   const a=angle(face(p,bomb)-p.yaw)
   text((Math.abs(a)>2.44?'↓':a<-.52?'◀':a>.52?'▶':'↑')+' GRANATE',mid,cy+Math.min(82,h*.158),mobile?15:20,'#ffcb6d')
  }
  if(s.conversation)$('bubble').hidden=true
  const cinema=s.mode==='ending'||s.mode==='finale'||s.mode==='crane'
  $('game').classList.toggle('ending',cinema);$('skip').hidden=!cinema
  if(s.mode!=='play'||fern)return
  if(welt){
   welt.instrumente(c,w,h,project,text)
   if(s.hof?.luft||s.huttwil.fahrt||s.huttwil.sprung)return
  }
  if(funkbild){
   fernbild(s,gun,kameraFunk,c,w,h,project,text,mobile)
   return
  }
  if(s.hof){
   hofZeichen(s,c,w,h,project,text,marker,mobile,opt)
   if(s.hof.luft||s.hof.mg83||s.hof.ego83)return
  }
  if(amPult(s)){adlerAnzeige(c,s,w,h,project,mobile,pad,opt);return}
  if(currentFocus?.key==='call'||f.call)paperDown=true
  if(!s.hof&&!s.op&&!s.practice&&!paperDown&&t<2.72){
   const n=clamp((t-2.25)/.47),height=Math.min(.8*h,w*1.02),width=height*800/1024
   c.save();c.translate(mid,h*(.53+n));c.rotate(-.046+n*.32);c.drawImage(f.shot?pages[2]:pages[0],-width/2,-height/2,width,height);c.restore()
   if(f.shot&&t<2.22)text('PAK',mid+width*.29,h*.32,44,red,-.2)
   return
  }
  const view=weaponView(s.w)
  if(s.crew?.clueUntil>t&&view.aim<.75)marker(s.crew.clue,true,'TED · '+Math.round(dist(s.crew.clue,p))+' m')
  if(s.crew?.scoutUntil>t)for(const e of s.enemies){
   if(e.hp<=0||e.drillAbsent||e.onCall||e.resigned||e.escaped||!deployed(s,e)||dist(e,p)>24)continue
   const spot={x:e.x,y:e.y+1.86,z:e.z}
   if(project(spot).visible)marker(spot,false,'+'+Math.round(dist(e,p))+' m')
  }
  if(s.sw?.n===2){
   toranzeige(c,s)
   if(tausch&&view.aim<.4)marker(currentFocus.pos,false,'Beute')
  }
  if(s.sw&&!unbewaffnet(s)&&!s.sw.seat&&view.aim<.4&&!s.w.inspect)fundHinweis(c,s,project,w,h,text)
  if(!picker.hidden)marker(currentFocus.pos,false,'▼')
  if(target){
   const b=point(typeof target==='string'?spots[target]:target),d=dist(p,b)
   const einstieg=s.sw?.n===2&&s.sw.abfahrt!=null&&b.x===map.exit.x&&b.z===map.exit.z
   // Auf der Achse der Verladung liegen R17 und später die Rücklichter
   // direkt hinter der Raute. Beim Herangehen sinkt sie zum Einstieg ab.
   const frei=s.sw?.n===2&&(einstieg||s.stage===5)?Math.min(1,Math.max(0,(d-3.25)/6))*Math.max(42,h*.085):0
   if(view.aim<.4&&!s.w.inspect&&!(f.swap&&!f.bossDead))raute(c,camera,b,project(b),w,h,frei,text,s,currentFocus)
  }
  if(!s.huttwil&&!s.hof&&!s.practice&&s.w.aim<.5)for(const [key,pos] of Object.entries(map?.spots||spots)){
   if(key===target||map?.tasks[key]||!available(s,key))continue
   const b=itemPosition(s,key,pos)
   if(dist(b,p)<6.8&&clear(s,a,b,.61)&&Math.abs(p.y+1-b.y)<2.8)marker(b,false)
  }
  if(map&&!s.sw&&view.aim<.5)for(const [key,q] of fittings(s,map)){
   const b=point(q)
   if(currentFocus?.key!==key&&dist(p,b)<5.8&&Math.abs(b.y-a.y)<2.4&&clear(s,a,b,.22))marker(b,false,key==='cart'?'Wagen':key==='steam'?'Dampf':'Strom')
  }
  if(map?.secret&&!f.secret&&view.aim<.5){
   const q=point(map.secret)
   if(dist(p,q)<4&&clear(s,a,q,.18))marker(q,false,'Sonderdruck')
  }
  if(map&&view.aim<.5)for(const id of Object.keys(ausgaben[s.op]||{})){
   const b=ausgabeort(s,id)
   if(s.items[id]&&dist(p,b)<7&&clear(s,a,b,.1))marker(b,false,weaponSpec(s.w,s.items[id]).name)
  }
  if(s.sw&&!unbewaffnet(s)&&!s.sw.seat&&view.aim<.5)for(const f of fundorte(s)){
   if(Math.abs(f.y-p.y)>1.35||dist(f,p)>6.5||!vorhanden(s,f)||currentFocus?.extra===f.id)continue
   const b=fundziel(f)
   if(clear(s,a,b,.04))marker(b,false,f.typ==='hp'?'+':f.typ==='armor'?'⬡':'▥')
  }
  if(map&&s.items.bonus5&&view.aim<.5){
   const b=displayPoint(s)
   if(dist(p,b)<7&&clear(s,a,b,.24))marker(b,false,weaponSpec(s.w,s.items.bonus5).name)
  }
  for(const e of s.enemies)for(const q of [e.drop,e.sideDrop])if(q&&dist(p,q)<2.46&&view.aim<.5&&Math.abs(q.y-p.y)<.84&&clear(s,a,q,.06)){
   const g=q.gun,n=rounds(s.w,g)
   if(n||!compatible(s.w,g))marker(q,false,n?'+'+n:weaponSpec(s.w,g).name)
  }
  if(!s.huttwil&&!s.hof&&!map&&!s.practice&&view.aim<.5)for(const key of optionsAt){
   if(!offered(s,key)||currentFocus?.key===key)continue
   const q=desks[key],b=point(q.pos)
   if(dist(p,b)<12&&Math.abs(p.y+1-b.y)<2.6&&clear(s,a,b,.37))marker(b,false,q.tag)
  }
  if(!s.op&&s.stage===3&&view.aim<.5)for(const [key,q] of Object.entries(documents)){
   const b=point(q.pos)
   if(!f[key]&&dist(b,p)<8.4&&clear(s,a,b,.18))marker(b,false,'Indiz')
  }
  for(const e of s.enemies){
   if(f.bossDead&&t-s.victoryAt>=5||!e.hp||e.drillAbsent||e.onCall||e.resigned||e.escaped||!deployed(s,e))continue
   if((s.drill?.id==='folge'&&s.drill.target===e.id||e.markUntil>t)&&clear(s,a,eyes(e))&&smokeFree(s,a,eyes(e))&&gasClear(s,a,eyes(e))){
    const q=project({...e,y:e.y+2.04})
    if(q.visible)text(s.drill?'▼  '+(e.id+1):'◆  '+Math.ceil(e.markUntil-t),q.x,q.y,21,mint)
   }
   if(e.shield&&e.kind==='boss'&&view.aim>.22&&t-(e.deployAt??0)>.44){
    for(const [i,intact] of e.shield.entries())if(intact){
     const side=i?.527:-.527,co=Math.cos(e.yaw),si=Math.sin(e.yaw)
     const h={x:e.x+co*side+si*.704,y:e.y+1.472,z:e.z+si*side-co*.704},r=project(h)
     if(!r.visible||!clear(s,a,h)||Math.abs(angle(face(e,p)-e.yaw))>1.27)continue
     const radius=clamp(cy*.119/(Math.tan(camera.fov*Math.PI/360)*Math.hypot(h.x-a.x,h.y-a.y,h.z-a.z)),7,24)
     c.save();c.translate(r.x,r.y);c.strokeStyle='#ffed9d';c.lineWidth=1.8
     for(let n=0;n<4;n++){c.beginPath();c.arc(0,0,radius,n*1.57+.32,n*1.57+1.07);c.stroke()}
     c.restore()
    }
   }
   if(s.sw?.adlerauge?.warnung?.id===e.id||!e.wind&&e.state!=='report')continue
   const b=eyes(e),q=project({...b,y:e.y+2.23})
   if(q.visible&&clear(s,a,b)){
    if(s.sw?.n===7&&e.kind==='sniper'&&e.wind&&smokeFree(s,a,b)){
     const glas=project(b),r=opt.flash?4:5+7*Math.sin(Math.PI*clamp((t-e.raise)/.46))
     c.save();c.translate(glas.x,glas.y)
     c.fillStyle='#ffe2a3';c.beginPath()
     for(let j=0;j<8;j++){
      const a=j*Math.PI/4,l=j%2?r*.21:r
      c.lineTo(l*Math.cos(a),l*Math.sin(a))
     }
     c.fill();c.restore()
    }
    text(e.state==='report'?'FUNK !':e.kind==='boss'?e.shield?'ZIELLINIE':'AUSWEICHEN':'!',q.x,q.y,23,'#ff534b',-.05)
    if(e.wind){
     const width=e.kind==='boss'?66:23
     c.fillStyle=ink;c.fillRect(q.x-width/2-1,q.y+6,width+2,5)
     c.fillStyle='#ffdf70';c.fillRect(q.x-width/2,q.y+7,width*clamp((t-e.raise)/(e.wind-e.raise)),3)
    }
   }
  }
  words=words.filter(q=>t-q.born<.68)
  for(const u of words){const q=project(u.pos);if(q.visible)text(u.word,q.x,q.y-24*(t-u.born),19,white,-.18)}
  if(gun.id==='quad'&&!s.w.inspect&&!s.papier&&!s.w.reload&&!s.w.outgoing){
   const y=cy+Math.min(78,h*.153)
   const lock=s.w.lockOn,verlust=gun.seek&&(lock?.blind||s.t-(s.w.lostAt??-2)<.22)
   const fest=lock?.elapsed===.6&&!verlust
   const farbe=!gun.mag||verlust?'#ff795f':fest?mint:gun.seek?'#ffd16d':white
   const name=!gun.mag?'LEER':!gun.seek?'FREI':verlust?'VERLOREN':fest?'ERFASST':lock?'ERFASSE':'SUCHE'
   c.save()
   c.fillStyle=ink;c.fillRect(mid-56,y-16,112,27)
   gun.tubes.forEach((b,j)=>{
    const x=mid-50+j%2*11,top=y-11+Math.floor(j/2)*10
    c.fillStyle=b?farbe:'#535457';c.fillRect(x,top,8,7)
    if(j===gun.tube&&b){c.strokeStyle=white;c.lineWidth=1;c.strokeRect(x-1.5,top-1.5,11,10)}
   })
   text(name,mid+12,y+3,14,farbe)
   text((nextLoad==='normal'?'● ':'')+loadName('quad',nextLoad),mid,y+28,14,farbe)
   const center=lock&&!verlust&&project(lock.p)
   if(center?.visible&&!s.rules?.includes('visier')){
    const r=fest?18:30-10*lock.elapsed/.6
    c.translate(center.x,center.y)
    for(let j=0;j<4;j++){
     c.rotate(Math.PI/2);c.beginPath();c.moveTo(-r,-r+10);c.lineTo(-r,-r);c.lineTo(-r+10,-r)
     c.strokeStyle=ink;c.lineWidth=4;c.stroke();c.strokeStyle=farbe;c.lineWidth=2;c.stroke()
    }
    c.fillStyle=ink;c.fillRect(-21,r+5,42,5);c.fillStyle=farbe;c.fillRect(-20,r+6,40*lock.elapsed/.6,3)
   }
   c.restore()
  }
  c.save();c.translate(mid,cy)
  if(t-p.hurt<.67){c.save();c.rotate(p.from-p.yaw);c.fillStyle=red;c.beginPath();c.moveTo(0,-76);c.lineTo(-16,-56);c.lineTo(16,-56);c.fill();c.restore()}
  const reticle=!s.w.inspect&&!s.rules?.includes('visier')&&!s.papier
  if(reticle&&!unbewaffnet(s)&&!s.sw?.seat){
   if(!s.turm142?.fern&&s.boden138?.dienst!=='hand'&&!s.monitor138&&!s.drohne136&&s.kamera136==null)fadenkreuz(c,s,camera,h,view.aim)
   if(view.aim>.8&&!gun.akimbo&&!gun.under?.active&&(gun.beschlag==='glas'||gun.zubehoer==='glas')){
    c.fillStyle=mint
    for(let i=1;i<=4;i++){
     const d=i*h*.017
     c.fillRect(-2-i,d,4+2*i,1.5)
     c.fillRect(d,-2,1.5,4);c.fillRect(-d,-2,1.5,4)
    }
   }
  }
  if(reticle&&t-s.hit<.175){
   c.save();c.rotate(Math.PI/4)
   for(let i=0;i<4;i++){
    c.fillStyle=ink;c.fillRect(-2,8,4,8);c.fillStyle='#ff4135';c.fillRect(-1,9,2,6);c.rotate(Math.PI/2)
   }
   c.restore()
  }
  if(s.w.reload){c.strokeStyle=mint;c.lineWidth=3;c.beginPath();c.arc(0,0,24,-1.57,-1.57+6.28*clamp((t-s.w.reload.start)/s.w.reload.duration));c.stroke()}
  c.restore()
  if(reticle&&!s.sw?.seat&&!unbewaffnet(s))anzeige120(s,gun,c,w,h,project,text,muzzle)
  if(reticle&&!s.sw?.seat&&!unbewaffnet(s))anzeige136(s,gun,c,w,h,project,text,muzzle,mobile,heatAt(gun,t),m2Pause(gun,t))
  if(reticle&&!s.sw?.seat&&!unbewaffnet(s))anzeige142(s,gun,c,w,h,project,text,mobile)
  if(reticle&&!s.sw?.seat&&!unbewaffnet(s))anzeige138(s,gun,c,w,h,project,text,mobile)
  if(reticle&&!s.sw?.seat&&!unbewaffnet(s))zeigeFeld53(s,gun,c,w,h,project,text,mobile)
  if(s.sw?.n===4)villaHinweis(c,s,w,h,text)
  if(s.sw?.n===13)adlerAnzeige(c,s,w,h,project,mobile,pad,opt)
  if(s.w.inspect){
   const u=(s.t-s.w.inspect.start)/s.w.inspect.duration
   if(u>.18&&u<.83){
    const cap=weaponSpec(s.w,gun).cap
    const count=ladestand(gun)+(gun.akimbo?'':' / '+cap)+(gun.id==='lemat'?' · Schrot '+ladestand(gun,true):'')
    const stamp=mastered(book,gun.id),title=gun.id==='bar'?GUNS.bar.name.toUpperCase():(speicher50[gun.id]?speicher50[gun.id][gun.magazine].toUpperCase():istTrommel(gun.magazine)?trommelName(gun.id,gun.magazine).toUpperCase():gun.id==='quad'?'ROHRE':gun.id==='gatling'?'GURTKASTEN':gun.id==='compound'?'PFEIL':gun.id==='saw'?'TANK':['throwing','blade'].includes(gun.id)?'KLINGE':gun.id==='bow'?'BOLZEN':gun.id==='flamer'?'TANK':['revolver','sechser','lemat','sw500','rhino'].includes(gun.id)?'TROMMEL':gun.id==='cop357'?'KAMMERN':gun.id==='neostead'?'RÖHREN':cap===1?'KAMMER':'MAGAZIN')+'  '+count
    text((stamp?'★  ':'')+title,mid,h*.272,Math.min(24,w*.046),stamp?'#ffdc7e':mint)
    // Das Patronenfenster bildet beide Magazine und jede einzelne Gurtposition ab.
    if(gun.id!=='bar'){
     const rows=gun.akimbo?[gun.left,gun.mag]:gun.zweitMag!=null?[gun.mag,gun.zweitMag]:[gun.mag],load=nextLoad
     const cells=Math.min(cap,20),bands=Math.ceil(cap/cells),pitch=Math.min(12,w*.52/cells)
     const farben={match:'#5ff0be',subsonic:'#8497ff',tracer:'#fa6044',bird:'#ffe092',armor:'#ff9869',smoke:'#91c6d4',emp:'#5ef0ff',signal:'#fb70cc',buoy:'#ffe892',reel:'#b6dfef',marker:'#01dcbc',impulse:'#bf91ff',heavy:'#ff9342',soft:'#b99aff',hard:'#6e7197',fire:'#ff663c',dragon:'#ff924c',explosive:'#ff5757',gas:'#a4de67',flash:white,slug:'#a1d7fc'}
     const bw=cells*pitch,by=h*.272+8
     c.fillStyle=ink;c.fillRect(mid-bw/2-6,by-3,bw+12,bands*rows.length*9+5)
     rows.forEach((used,i)=>{
      const links=gun.akimbo&&!i,kammern=links?gun.leftChambers:gun.chambers
      const magazin=links?gun.leftRounds:i&&gun.zweitMag!=null?gun.zweitRounds:gun.rounds
      const ladungen=links?gun.leftChamberLoads:gun.chamberLoads
      for(let j=0;j<cap;j++){
       const x=mid-bw/2+(j%cells)*pitch,y=by+9*(Math.floor(j/cells)+i*bands)
       const sorte=gun.id==='quad'?nextLoad:ladungen?.[j]??magazin?.[j]??'normal'
       c.fillStyle=(gun.id==='quad'?gun.tubes[j]:kammern?kammern[j]==='live':j<used)?(farben[sorte]??'#ffce71'):'#504f4e'
       c.fillRect(x,y,pitch-2,6)
       if(kammern&&(links?gun.leftChamber:gun.chamber)===j){c.fillStyle=white;c.fillRect(x,y-3,pitch-2,2)}
      }
     })
     if(takesLoad(gun.id))text(loadName(gun.id,load).toUpperCase(),mid,by+bands*rows.length*9+16,15,white)
    }
   }
  }else if(map&&!s.sw?.seat&&!currentFocus&&$('hint').hidden&&!s.reporting&&s.alert<2){
   const cue=noiseCue(s,p)||(darkAt(s,p)?'IM SCHATTEN':floorGain(s,p)>1.1&&p.speed>.5?'MARMOR · SCHRITTE HALLEN':'')
   if(cue)text(cue,mid,$('game').classList.contains('bugplatz')?Math.max(71,h*.156):Math.max(36,h*.114),Math.min(18,w*.035),mint)
  }
  if(s.papier&&!s.w.inspect&&$('weaponWheel').hidden)vergleich(c,s,w,h,mobile,opt.leftHanded)
  else if(s.practice&&!s.drill&&!s.w.inspect&&$('weaponWheel').hidden&&$('hint').hidden)text((weaponSpec(s.w,gun).hint||'').replace(/^B · /,mobile?'':pad?'RB · ':'B · '),mid,mobile&&w>h?36:h*.27,mobile?15:Math.min(21,w*.037),white,0,mobile?w*.42:w)
  if(f.crushed&&t-s.victoryAt<1.42){
   const d=t-s.victoryAt
   const u=clamp((d-.085)/.49),leave=clamp((d-1.06)/.36)
   const scale=Math.min(w/710,h/640)*(opt.motion?1:.8+u*.2)
   c.save();c.translate(mid+(opt.motion?0:u*w*.19),cy+(opt.motion?0:Math.sin(d*6)*h*.044+leave*h*.68));c.scale(scale,scale);c.rotate(opt.motion?0:-.11+.24*leave)
   c.globalAlpha=clamp(d*10)*(1-leave)
   const fold=opt.motion?0:Math.max(.016,1-u*1.7)
   for(const side of [-1,1]){
    c.save();c.scale(side*fold,1)
    c.fillStyle=side<0?'#c6c0ac':white;c.fillRect(0,-211,178,422)
    c.fillStyle=ink
    for(let n=0;n<42;n++)c.fillRect(13,-185+n*9,n%8===0?145:137,3)
    c.restore()
   }
   if(u>.39||opt.motion){
    const slide=opt.motion?1:clamp((u-.39)/.61)
    c.scale(.14+slide*.86,1)
    c.fillStyle=ink;c.fillRect(-166,-199,342,418)
    c.fillStyle=opt.gore==='off'?white:'#d53030';c.fillRect(-170,-208,340,416)
    text('MORGENROT',0,-146,63,white)
    c.fillStyle=ink;c.fillRect(-153,-130,306,6);c.fillRect(-153,143,306,6)
    c.beginPath();c.ellipse(-3,-23,99,85,.09,0,Math.PI*2);c.fill()
    c.fillRect(-105,-81,201,37)
    c.fillStyle=white
    for(const j of [-1,1]){c.save();c.translate(j*42,-17);c.rotate(-j*.23);c.fillRect(-26,-6,52,12);c.restore()}
    c.fillStyle=ink;c.fillRect(-142,42,284,82);c.rotate(-.064)
    text('ABGELEHNT',0,105,55,white)
    text('SONDERAUSGABE  /  01',0,181,25,white)
   }
   c.restore()
  }
 }
 return {draw,event,reset}
}
