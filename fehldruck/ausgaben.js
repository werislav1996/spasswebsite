import {front} from './paper.js'
import {clipping,fileEdition,levels} from './progress.js'
import {outcome,endings,postscript} from './story.js'
import {lines} from './dialogue.js'

const $=id=>document.getElementById(id)
const el=(tag,text)=>{const e=document.createElement(tag);e.textContent=text;return e}
const entries=Object.keys(endings)
const folio=id=>'0'+(entries.indexOf(id)+1)+' / 04'
export function newsstand(images,photo){
 const reader=$('issueReader'),rack=$('backIssues')
 $('issueClose').onclick=()=>reader.close()
 reader.onclose=()=>{$('issuePaper').replaceChildren();$('saveIssue').onclick=null}
 function open(s){
  const id=outcome(s),news=endings[id],paper=front(images,photo,true,s)
  $('issueLabel').textContent='Nr. '+folio(id)+'   ·   '+levels[s.difficulty??'normal']
  $('issueName').textContent=news.name
  $('issuePaper').replaceChildren(paper)
  $('issueText').textContent=news.time+' Uhr · '+news.place+'. '+news.copy
  $('issueAfter').textContent=postscript(s)
  const [name,words]=lines[news.last].at(-1),portrait=new Image()
  portrait.alt='';portrait.src=images[name.toLowerCase()].src
  $('issueCast').replaceChildren(portrait,el('blockquote','«'+words+'»'),el('strong',name))
  $('saveIssue').onclick=()=>{
   const a=document.createElement('a')
   a.href=paper.toDataURL('image/png');a.download='Morgenrot-05-00-'+id+'.png';a.click()
  }
  reader.showModal()
  reader.scrollTop=0
 }
 function refresh(){
  rack.replaceChildren()
  let total=0
  for(const id of entries){
   const rec=clipping(id),b=el('button','')
   b.disabled=!rec;b.dataset.issue=id
   b.append(el('small','NR. '+folio(id)))
   if(rec){
    total++
    b.append(front(images,photo,true,rec),el('strong',endings[id].name))
    b.onclick=()=>open(rec)
   }else{
    const hints={original:'Regulärer Druck',tour:'Dianas Tour',foto:'Laras Unterschrift',bund:'Beide zusammen'}
    b.append(el('span','?'),el('strong',hints[id]))
   }
   rack.append(b)
  }
  $('boundCount').textContent=total+' / 4'
 }
 function conclude(s){
  const id=outcome(s),news=endings[id],ok=fileEdition(s)
  $('lastLine').textContent='05:00 · Zürich-West · Ausgabe '+folio(id)+(ok?'':' · Nur Sitzung')
  $('endingTitle').textContent=news.name
  $('dawn').textContent=news.time+' Uhr · '+news.copy
  $('openIssue').onclick=()=>open(s)
  $('credits').scrollTop=0
  $('credits').dataset.edition=id
 }
 return {conclude,refresh}
}
