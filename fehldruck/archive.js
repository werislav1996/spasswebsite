import {papierStart} from './zielbild.js'
import {attachBench} from './werkstatt.js'
import {book,startwaffenFreigeben} from './bilanz.js'
import {margins} from './revier.js'
import {editions,allEditions} from './extras.js'
import {names} from './mission.js'
import {seite,uebersicht} from './trageplan.js'
import {GUNS,VARIANTS,variantFor} from './weapons.js'
import {limits,plusReady,preferred,prefer,variants,kit,setKit,arms,outfitFor,levels,resumeMission,resumeChapter,collected,best,clock,fresh,schiessstand} from './progress.js'

const $=id=>document.getElementById(id)
const node=(tag,text)=>{const b=document.createElement(tag);b.textContent=text;return b}
export function kapitelwahl(liste,begin,d){
 liste.replaceChildren()
 for(let n=1;n<names.length;n++){
  const b=node('button','0'+n+'  /  '+names[n]),state=resumeChapter(n,d)
  b.disabled=n>1&&!state
  b.onclick=()=>{const s=state||fresh();s.replay=true;begin(s)}
  liste.append(b)
 }
}
export function archive(dialog,begin,launch,refreshIssues,vorschau){
 // Auch vor Einführung der Laufbahn gespeicherte Bestzeiten anerkennen.
 if(!book.startwaffen&&(plusReady()||Object.keys(allEditions).some(id=>
  Object.keys(levels).some(d=>best(id,d)||best(id,d,true)))))startwaffenFreigeben()
 attachBench(workshop,(id,papier,probe,feld,ausArsenal)=>{
  const s=schiessstand(id,probe,feld)
  if(ausArsenal)s.ausArsenal=true
  if(papier)papierStart(s,vorschau.blatt)
  begin(s)
 },vorschau)
 function workshop(){
  const load=kit()
  for(const id of ['primary','secondary','side']){
   const select=$(id)
   select.replaceChildren()
   if(id!=='side')select.add(new Option('Nach Einsatz',''))
   for(const key of id==='side'?seite:arms){
    const option=new Option(GUNS[key].name,key)
    option.disabled=['primary','secondary','side'].some(k=>k!==id&&key===load[k])
    select.add(option)
   }
   select.value=load[id]
  }
  const w=fresh('tower').w
  const belegt=variantFor(w,w.slots[0])==='match'
  $('quietStart').checked=load.quiet&&!belegt
  $('quietStart').disabled=load.side!=='pistol'||belegt
  $('kitInfo').textContent=uebersicht(w,load)+(belegt?' · '+VARIANTS.match.name+' mit festem Kompensator':'')
 }
 for(const id of ['primary','secondary','side','quietStart'])$(id).onchange=()=>{
  const ok=setKit($('primary').value,$('secondary').value,$('quietStart').checked,$('side').value)
  $('archiveWarning').textContent=ok?'':'Ausrüstung nur in dieser Sitzung gespeichert'
  workshop()
 }
 function refresh(){
  workshop()
  $('maxSeen').textContent=limits.seen;$('maxKills').textContent=limits.kills
  const {difficulty:d,variant:v}=preferred(),finds=collected()
  $('difficulty').value=d;$('modeLabel').textContent=levels[d]
  $('variant').replaceChildren(new Option('Standard',''))
  for(const [id,n] of Object.entries(variants)){
   const active=finds.length>=n,option=new Option(VARIANTS[id].name+(active?'':' · ab '+n),id)
   option.disabled=!active;$('variant').add(option)
  }
  for(const [id,found] of Object.entries(book.found)){
   const option=new Option(found?VARIANTS[id].name:'Geheimdruck · '+VARIANTS[id].name,id)
   option.disabled=!found;$('variant').add(option)
  }
  $('variant').value=v||''
  $('variantInfo').textContent=v?VARIANTS[v].hint:'Finde Sonderdrucke in den fünf Nebenräumen. '+Object.entries(variants).map(([id,n])=>n+' · '+VARIANTS[id].name).join(', ')+'.'
  $('finds').textContent=finds.length+' / 5 Sonderdrucke'+finds.map(id=>' · '+editions[id].name).join('')
  const notes=$('clippings').querySelector('div')
  $('clippings').hidden=!finds.length;notes.replaceChildren()
  for(const id of finds){
   const card=document.createElement('article'),[tag,caption]=margins[id]
   card.append(node('b',editions[id].name+' · '+tag),node('p',caption))
   notes.append(card)
  }
  kapitelwahl($('chapters'),begin,d);$('records').replaceChildren()
  for(const op of [null,...Object.keys(allEditions)]){
   const r=best(op,d),assisted=best(op,d,true)
   if(allEditions[op]?.chronik&&!r&&!assisted)continue
   const row=node('div',op?editions[op].name:'Druckhaus')
   row.append(node('b',r?clock(r.time)+'  ·  '+r.stamps+'/3':'—'))
   $('records').append(row)
   if(assisted){
    const extra=node('div',(op?editions[op].name:'Druckhaus')+' · Fokus')
    extra.append(node('b',clock(assisted.time)+'  ·  '+assisted.stamps+'/3'))
    $('records').append(extra)
   }
  }
 }
 function missions(){
  const d=preferred().difficulty
  $('missions').replaceChildren()
  $('sideInfo').textContent=levels[d]+' · Eigener Spielstand je Einsatz und Stufe'+(book.chosen.length?' · '+book.chosen.length+' Zusatzregeln für neue Einsätze':'')
  for(const [i,[id,m]] of Object.entries(editions).entries()){
   const row=document.createElement('div'),b=document.createElement('button'),saved=resumeMission(id,d)
   row.className='missionRow';b.id=id
   b.append(node('b','0'+(i+1)),m.name+' · '+m.title,node('span',saved?'Weiter · '+saved.stage+'/'+m.sections.length+' · '+m.sections[saved.stage-1]:m.lead))
   b.onclick=()=>saved?begin(saved):launch(id,false)
   {
     const w=(saved||fresh(id)).w
     b.append(node('small',uebersicht(w)))
    }
   row.append(b)
   if(saved){

    const next=node('button','Neu starten')
    next.className='carry';next.id='restart-'+id
    next.setAttribute('aria-label',m.name+' neu starten')
    next.onclick=()=>launch(id,true);row.append(next)
   }
   $('missions').append(row)
  }
  dialog('editions');$('missions').querySelector('button')?.focus()
 }
 $('difficulty').onchange=$('variant').onchange=()=>{
  $('archiveWarning').textContent=prefer($('difficulty').value,$('variant').value)?'':'Nur in dieser Sitzung gespeichert'
  refresh()
 }
 $('archiveButton').onclick=()=>{refresh();refreshIssues();dialog('archive');$('archive').scrollTop=0;$('archiveClose').focus()}
 $('archiveClose').onclick=()=>{dialog(null);$('archiveButton').focus()}
 $('special').onclick=missions
 $('modeLabel').textContent=levels[preferred().difficulty]
 return missions
}
