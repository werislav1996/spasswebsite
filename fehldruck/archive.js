import {editions} from './extras.js'
import {names} from './mission.js'
import {VARIANTS} from './weapons.js'
import {preferred,prefer,variants,levels,resumeMission,resumeChapter,collected,best,clock,fresh} from './progress.js'

const $=id=>document.getElementById(id)
const node=(tag,text)=>{const b=document.createElement(tag);b.textContent=text;return b}
export function archive(dialog,begin,launch){
 function refresh(){
  const {difficulty:d,variant:v}=preferred(),finds=collected()
  $('difficulty').value=d;$('modeLabel').textContent=levels[d]
  $('variant').replaceChildren(new Option('Standard',''))
  for(const [id,n] of Object.entries(variants)){
   const active=finds.length>=n,option=new Option(VARIANTS[id].name+(active?'':' · ab '+n),id)
   option.disabled=!active;$('variant').add(option)
  }
  $('variant').value=v||''
  $('variantInfo').textContent=v?VARIANTS[v].hint:'Finde Sonderdrucke in den fünf Nebenräumen. Der erste Fund schaltet die Präzisionspistole frei, der dritte die kurze MP.'
  $('finds').textContent=finds.length+' / 5 Sonderdrucke'+finds.map(id=>' · '+editions[id].name).join('')
  $('chapters').replaceChildren();$('records').replaceChildren()
  for(let n=1;n<names.length;n++){
   const b=node('button','0'+n+'  /  '+names[n]),state=resumeChapter(n,d)
   b.disabled=n>1&&!state
   b.onclick=()=>{const s=state||fresh();s.replay=true;begin(s)}
   $('chapters').append(b)
  }
  for(const op of [null,...Object.keys(editions)]){
   const r=best(op,d),row=node('div',op?editions[op].name:'Druckhaus')
   row.append(node('b',r?clock(r.time)+'  ·  '+r.stamps+'/3':'—'))
   $('records').append(row)
  }
 }
 function missions(){
  const d=preferred().difficulty
  $('missions').replaceChildren()
  $('sideInfo').textContent=levels[d]+' · Eigener Spielstand je Einsatz und Stufe'
  for(const [i,[id,m]] of Object.entries(editions).entries()){
   const row=document.createElement('div'),b=document.createElement('button'),saved=resumeMission(id,d)
   row.className='missionRow';b.id=id
   b.append(node('b','0'+(i+1)),m.name+' · '+m.title,node('span',saved?'Von vorn beginnen · '+m.lead:m.lead))
   b.onclick=()=>launch(id)
   row.append(b)
   if(saved){
    const next=node('button','Weiter')
    next.className='carry';next.id='continue-'+id
    next.append(node('span','Teil '+saved.stage+' / 4'))
    next.onclick=()=>begin(saved);row.append(next)
   }
   $('missions').append(row)
  }
  dialog('editions')
 }
 $('difficulty').onchange=$('variant').onchange=()=>{
  $('archiveWarning').textContent=prefer($('difficulty').value,$('variant').value)?'':'Nur in dieser Sitzung gespeichert'
  refresh()
 }
 $('archiveButton').onclick=()=>{refresh();dialog('archive')}
 $('archiveClose').onclick=()=>dialog(null)
 $('special').onclick=missions
 $('modeLabel').textContent=levels[preferred().difficulty]
 return missions
}
