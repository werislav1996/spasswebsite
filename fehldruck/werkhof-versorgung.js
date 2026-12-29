import {bereiche,bedarfAngebote,bedarfKaufen} from './werkhof-bedarf.js'
import {credits} from './werkhof-kasse.js'
import {posten} from './werkhof-schutz.js'
export {versorgungStart,sabotageSchaden} from './werkhof-schutz.js'
export {barriere,versorgungSchritt} from './werkhof-stellungen.js'

const symbole={
 munition:'M4 21V9l3-6 3 6v12H4zm0-4h6m4 4V9l3-6 3 6v12h-6zm0-4h6',
 medizin:'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z',
 schutz:'M12 2l8 3v6q0 7-8 11-8-4-8-11V5zM8 11l3 3 5-5',
 sprengmittel:'M9 6V3h6v3m-9 4 3-4h6l3 4v7l-3 4H9l-3-4zm9-7h4l3 7M6 13h12m-6-7v15',
 abwehr:'M3 6h18v8H3zM6 14v6m12-6v6M5 14l5-8m3 8 5-8',
 ausbau:'M3 20V9l9-6 9 6v11H3zm5 0v-8h8v8M8 16h8',
 luft:'M12 2q2 1 2 4v3l8 4v2l-8-2v5l3 2v2l-5-1-5 1v-2l3-2v-5l-8 2v-2l8-4V6q0-3 2-4z'
}

export function versorgung(box,state,emit){
 let aktiv=false,art='munition',wahl='',stand='',anzeigeBis=0
 box.innerHTML=`
  <nav aria-label="Versorgungsbereiche">${Object.entries(bereiche).map(([key,text])=>`
   <button data-bereich="${key}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${symbole[key]}"/></svg>${text}</button>`).join('')}
  </nav>
  <section>
   <header><strong></strong><label hidden>Eingang
    <select aria-label="HQ-Eingang">${Object.keys(posten).map(k=>'<option>'+k+'</option>').join('')}</select>
   </label></header>
   <div class="bedarfListe" role="group" aria-label="Angebote"></div>
   <footer><div><b></b><p></p><output aria-live="polite"></output></div><button id="bedarfKauf"></button></footer>
  </section>`
 const $=selector=>box.querySelector(selector),taste=$('#bedarfKauf'),ort=$('select'),ausgabe=$('output')
 const liste=$('.bedarfListe'),tabs=[...box.querySelectorAll('nav button')]
 function wählen(key,neu=false){
  wahl=key;stand='';ausgabe.textContent=''
  if(neu)liste.scrollTop=0
  aktualisieren()
 }
 for(const tab of tabs)tab.onclick=()=>{art=tab.dataset.bereich;wählen('',true)}
 ort.onchange=()=>wählen(wahl)
 liste.onclick=e=>{
  const b=e.target.closest('button')
  if(b&&art==='munition'){if(!taste.disabled)taste.click()}
  else if(b&&art==='abwehr'&&b.dataset.bedarf==='alle'){
   wählen('alle')
   if(!taste.disabled)taste.click()
  }
  else if(b)wählen(b.dataset.bedarf)
 }
 taste.onclick=()=>{
  const s=state(),h=s.hof
  if(!aktiv||!h)return
  const a=bedarfAngebote(s,art,ort.value).liste.find(a=>a.key===wahl)
  const ok=a&&!a.sperre&&bedarfKaufen(s,art,wahl,ort.value)
  if(ok&&art==='munition')emit?.({type:'sound',name:'latch'})
  if(!ok)emit?.({type:'sound',name:'click'})
  else if(['ausbau','abwehr','sprengmittel'].includes(art)&&!['stufe','ausbau'].includes(wahl))emit?.({type:'sound',name:'hofAufbau'})
  ausgabe.textContent=ok?a.name+' · −'+credits(a.preis)+' · Bestand '+credits(h.geld):'Kauf nicht möglich'
  anzeigeBis=h.zeit+2.4;stand=''
  aktualisieren()
 }
 function aktualisieren(){
  if(!aktiv)return
  const s=state(),h=s.hof
  if(!h?.versorgung)return
  if(ausgabe.textContent&&h.zeit>=anzeigeBis)ausgabe.textContent=''
  // Der Schrank läuft während der Welle weiter. Nur bei geänderten
  // Beständen aktualisieren und den Fokus auf der gewählten Karte lassen.
  const v=h.versorgung,g=s.w.slots[s.w.slot],post=v.posten[ort.value]
  const neu=[h.phase,h.geld,h.zeit<h.kasse,h.hp,h.maxHp,s.p.hp,s.p.armor,s.w.grenades,v.helm,
   art==='munition'?s.w.slots.map(q=>q?.reserve).join():null,g?.id,g?.selected,g?.reserve,g?.under?.active,!!(s.w.reload||s.w.install||s.w.outgoing||s.w.switchUnder||s.pose),
   h.systeme.ac?.flugschutz?.vorrat,post.schuss,post.geschütz,Math.floor(post.halt),
   v.ladungen.Nord,v.ladungen.Süd,v.posten.Nord.mine,v.posten.West.mine,v.posten.Ost.mine].join('|')
  if(neu===stand)return
  stand=neu
  for(const tab of tabs)tab.setAttribute('aria-pressed',tab.dataset.bereich===art)
  liste.classList.toggle('alle87',art==='munition')
  const daten=bedarfAngebote(s,art,ort.value),angebote=daten.liste
  $('header strong').textContent=daten.text
  $('label').hidden=art!=='abwehr'
  const a=angebote.find(q=>q.key===wahl)||angebote.find(q=>!q.sperre)||angebote[0]
  wahl=a?.key??''
  while(liste.children.length>angebote.length)liste.lastChild.remove()
  angebote.forEach((q,i)=>{
   let b=liste.children[i]
   if(!b){
    b=document.createElement('button')
    b.innerHTML='<span></span><small></small><strong></strong>'
    liste.append(b)
   }
   b.dataset.bedarf=q.key
   b.disabled=art==='munition'&&!!q.sperre
   b.setAttribute('aria-pressed',a===q)
   b.classList.toggle('bedarfFehlt',h.geld<q.preis)
   b.children[0].textContent=art==='munition'?'Alle Reserven auffüllen':q.name
   b.children[1].textContent=q.wert
   b.children[2].textContent=q.preis?credits(q.preis):q.sperre
  })
  $('footer b').textContent=a?a.name+(art==='abwehr'&&a.key!=='alle'?' · '+ort.value:'')+'   /   '+a.wert:''
  $('footer p').textContent=a?.info??'Wechsle zur gewünschten Waffe und öffne den Schrank erneut.'
  taste.disabled=!a||!!a.sperre
  taste.textContent=!a?'Keine Munition':a.sperre||(art==='munition'?'Alle auffüllen · ':'Kaufen · ')+credits(a.preis)
  taste.setAttribute('aria-label',a?a.name+' · '+taste.textContent:taste.textContent)
  if(a&&!a.sperre){
   const rest=document.createElement('small')
   rest.textContent='Danach '+credits(h.geld-a.preis);taste.append(rest)
  }
 }
 return {
  öffnen(){
   aktiv=true;box.hidden=false;art='munition';ort.value='Nord'
   wählen('',true);tabs[0].focus()
  },
  aktualisieren,
  schliessen(){aktiv=false;box.hidden=true}
 }
}
