// Zeiten in Sechzehnteln, Tonhöhen in Halbtönen ab D.
// Pro Takt wechseln Grundton und Antwort. Die rechte Hand geht im nächsten
// Abschnitt eine Stufe weiter, die Bassfigur bleibt an den Takt gebunden.
export const scores={
 bahnhof:{
  title:'Umsteigen in Zürich',bpm:116,meter:16,lead:'marimba',reply:'celesta',
  roots:[0,0,-3,-5,2,-1,-5,-2],bass:[0,3,10,14],back:[4,12],kick:[0,3,6,10,14],
  question:[[1,7],[3,12],[6,10],[8,7],[13,5]],answer:[[1,2],[5,10],[7,7],[12,3]],coda:[7,12,10,5]
 },
 hotel:{
  title:'Walzer ohne Gäste',bpm:77,meter:12,lead:'piano',reply:'reed',
  roots:[3,0,-4,-2,-5,-2,0,2],bass:[0,6,8],back:[4,8],kick:[0,5,8],
  question:[[0,12],[4,15],[6,14],[8,10],[10,7]],answer:[[0,5],[3,7],[7,3],[10,2]],coda:[12,10,3,7]
 },
 server:{
  title:'Kalte Reserve',bpm:107,meter:14,lead:'celesta',reply:'stab',
  roots:[-5,-2,-1,2,-5,-5,-2,0],bass:[0,3,8,11],back:[3,10],kick:[0,5,8,12],
  question:[[0,0],[2,12],[5,1],[7,13],[11,0]],answer:[[1,3],[4,1],[9,5],[12,6]],coda:[1,8,3,0]
 },
 zug:{
  title:'Vierzig Achsen',bpm:138,meter:16,lead:'cello',reply:'marimba',
  roots:[-2,-5,0,-2,2,-5,3,0],bass:[0,2,6,8,10,14],back:[4,12],kick:[0,2,6,8,11,14],
  question:[[0,5],[2,7],[6,10],[8,12],[10,10],[14,7]],answer:[[0,7],[3,12],[8,5],[11,2]],coda:[12,7,5,2]
 },
 sturm:{
  title:'Fallender Druck',bpm:96,meter:20,lead:'reed',reply:'cello',
  roots:[-5,-2,0,2,5,3,0,-2],bass:[0,6,8,14,18],back:[5,13,17],kick:[0,3,8,11,16],
  question:[[0,12],[3,7],[8,10],[11,6],[16,3]],answer:[[2,0],[7,-2],[10,3],[14,1],[19,0]],coda:[14,8,5,0]
 },
 villa:{
  title:'Dianas Handschrift',bpm:89,meter:12,lead:'piano',reply:'cello',
  roots:[0,3,7,5,0,-2,-5,0],bass:[0,4,9],back:[4,10],kick:[0,6,9],
  question:[[0,7],[2,12],[5,10],[7,7],[9,5],[11,3]],answer:[[0,0],[4,3],[7,7],[9,12]],coda:[7,10,14,12]
 },
 tower:{
  title:'Aufzug nach oben',bpm:103,meter:16,lead:'celesta',reply:'piano',
  roots:[0,-2,-5,-2,3,0,-2,-1],bass:[0,7,10],back:[5,13],kick:[0,6,9,14],
  question:[[0,0],[3,7],[6,12],[10,10],[13,14]],
  answer:[[1,15],[4,14],[6,10],[11,7]],coda:[7,12,14,19]
 },
 depot:{
  title:'Rangiergang',bpm:122,meter:16,lead:'marimba',reply:'stab',
  roots:[-2,-2,1,-2,-7,-2,3,2],bass:[0,3,8,11],back:[4,12],kick:[0,3,7,10,14],
  question:[[2,7],[4,10],[5,12],[9,7],[12,3],[15,2]],
  answer:[[0,0],[3,3],[7,7],[8,8],[11,7],[14,3]],coda:[10,7,3,0]
 },
 port:{
  title:'Halbe Fahrt',bpm:90,meter:12,lead:'reed',reply:'cello',
  roots:[0,-5,-2,-7,0,3,-2,-5],bass:[0,6,10],back:[3,9],kick:[0,5,6,10],
  question:[[0,7],[5,5],[6,3],[9,5]],
  answer:[[0,10],[4,7],[8,5],[10,3]],coda:[0,5,7,12]
 },
 tunnel:{
  title:'Unter der Sihl',bpm:113,meter:14,lead:'cello',reply:'marimba',
  roots:[2,2,-1,-5,0,-1,2,-5],bass:[0,4,8,12],back:[3,7,11],kick:[0,4,6,8,11],
  question:[[0,0],[4,1],[8,7],[11,5]],
  answer:[[0,3],[5,1],[7,3],[10,0]],coda:[0,1,5,7]
 },
 vault:{
  title:'Gegenbuchung',bpm:84,meter:20,lead:'piano',reply:'celesta',
  roots:[3,0,-5,-2,3,5,0,-4],bass:[0,8,12,18],back:[4,10,16],kick:[0,6,8,12,15,18],
  question:[[0,0],[3,7],[6,10],[8,14],[12,12],[16,7]],
  answer:[[1,3],[5,7],[8,8],[12,10],[15,7],[18,5]],coda:[0,4,7,12]
 }
}
// R17 bleibt als Tonfolge im Ohr, im Gebirge und bei den Fahrten wechseln
// Puls, Begleitfigur und Instrumentierung. Kein Eintrag in der alten Einsatzliste.
const alpenrot=[
 [91,'piano','cello'],[113,'marimba','mute'],[126,'cello','reed'],[72,'piano','celesta'],
 [111,'cello','brass'],[107,'reed','piano'],[118,'mute','cello'],[89,'stab','celesta'],
 [95,'celesta','piano'],[99,'cello','mute'],[115,'brass','cello'],[108,'piano','brass'],
 [104,'cello','marimba']
].map(([bpm,lead,reply],i)=>({
 bpm,lead,reply,meter:16,roots:i===11?[0,3,5,7,0,5,7,0]:[0,-3,0,2,-5,-2,-5,-3],
 bass:i===3?[0,10]:[0,3,8,14],back:[4,12],kick:[0,3,6,8,10,14],
 question:[[0,7],[3,10],[6,5],[10,7],[13,12]],answer:[[0,10],[5,7],[8,5],[13,3]],coda:[7,10,5,0]
}))
const noten=s=>s.sw?alpenrot[s.sw.n-1]:scores[s.op]
export function scoreStep(s){
 return s.mode==='finale'?.125:15/noten(s).bpm
}
export function playScore(n,s,level,play){
 if(!level)return
 const q=noten(s)
 const note=(key,vol,pitch,pan)=>play(key,level*vol,pitch,pan)
 if(s.mode==='finale'){
  // Die Radiosätze bleiben vorne. In den letzten zwei Sekunden lösen
  // die Instrumente die zum Schauplatz gehörige Phrase gemeinsam auf.
  if(n===0)note('bass',.19,q.roots[0],-.05)
  if(n===24)note(q.reply,.113,q.roots[0],-.26)
  if(n===32||n===35||n===38||n===41){
   const i=(n-32)/3
   note(q.lead,.184,q.roots[0]+q.coda[i],.22)
   if(i===3)note('bass',.21,q.roots[0],-.07)
  }
  return
 }
 const bar=Math.floor(n/q.meter)%8,k=n%q.meter,root=q.roots[bar]
 const fighting=s.alert===2,open=!!s.alert||s.stage>=3
 // Funkruf und niedrige Gesundheit haben kurze, taktgebundene Antworten.
 // Sie greifen in das Arrangement ein, ohne den Transport neu zu starten.
 const critical=s.p?.hp>0&&s.p.hp<=25,stealth=s.p?.crouch&&s.alert===0
 if(s.reporting){
  if(k%4===0)note('stab',.184,root+(k%8?10:7),-.31)
  if(k%4===2)note('rim',.136,2,.26)
 }else if(critical&&(k%8===0||k%8===2))note('drumA',k%8===0?.202:.128,root-5,-.07)
 if(stealth){
  if(k===0)note('bass',.152,root,0)
  if(k===q.back[0])note(q.reply,.094,root+(bar%2?3:7),-.245)
  if(k===q.meter-3&&bar%2)note(q.lead,.085,root+12,.217)
  return
 }
 const pattern=bar%2?q.answer:q.question
 const breathe=(bar===3||bar===7)&&k>q.meter-5&&!fighting
 if(breathe)return
 if(q.bass.includes(k)){
  const step=q.bass.indexOf(k),jump=step===0?0:step%2===0?12:7
  note(k===0?'bass':'mute',.19,root+jump,-.065)
 }
 if(bar%2===0||open||s.stage>=2)for(const [place,pitch] of pattern){
  if(k===place&&!s.reporting)note(q.lead,q.lead==='cello'?.174:.143,pitch+root,.23)
  if(open&&k===place+2&&place%2===0)note(q.reply,.092,root+pitch-5,-.29)
 }
 if(q.back.includes(k))note(s.op==='port'||s.op==='vault'?'brush':'rim',.097,bar%2?-2:1,-.33)
 if(!open)return
 if(k===0||k===q.back[1])note('drumB',.122,root,-.24)
 if(!fighting)return
 if(q.kick.includes(k))note('kick',.232,0,0)
 if(q.back.includes(k))note('snare',.167,bar%2?-1:2,-.17)
 if(k%2===0||k===q.meter-1)note('hat',k%4?.067:.099,k%2?3:-2,.37)
}
