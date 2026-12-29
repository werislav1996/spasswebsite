// Nahaufnahmen aus kurzen Impulsen, Stoffreibung und gefiltertem Rauschen.
// Keine zusätzliche Schleife pro Gegner. Nur die Kontaktflanke löst aus.
export function kontaktbank52(ctx,clips){
 let seed=52027
 const hz=32000
 for(const [art,dauer,hz0,holz,reibung,versatz] of [
  ['hand',.164,192,.66,.19,.037],['moebel',.29,121,.94,.35,.068],
  ['wand',.209,88,.61,.43,.082],['gleiten',.58,115,.09,.98,.17],
  ['teil',.183,105,.785,.18,.071],['hold',.245,149,.09,.7,.108],
  ['crawl',.48,84,.34,.89,.178],['spread',.68,71,.11,1.2,.084],
  ['glas',.172,2167,.5,.17,.023],['stahl',.29,768,.65,.18,.028],
  ['feucht',.196,375,.33,.62,.051]
 ]){
  const buffer=ctx.createBuffer(1,Math.round(hz*dauer),hz),pcm=buffer.getChannelData(0)
  let glatt=0,tief=0,peak=.001
  for(let i=0;i<pcm.length;i++){
   const t=i/hz,f=t/dauer,u=t%versatz
   const n=(seed=Math.imul(seed,1664525)+1013904223>>>0)/2147483648-1
   glatt+=.29*(n-glatt);tief+=.041*(glatt-tief)
   const front=Math.exp(-t*33)+.31*Math.exp(-u*67-t*13)
   const phase=Math.PI*2*hz0*t*(art==='feucht'?1+2.45*f:.997)
   const ton=Math.sin(phase)+.46*Math.sin(1.73*phase)
   const gewebe=art==='spread'?2*tief+.46*n*(n>.88?1:.035):
    (.7*glatt+tief+.064*n)*(.72+.28*Math.cos(t*192+2*Math.sin(69*t)))
   const wert=holz*front*(.45*ton+glatt)+reibung*gewebe*Math.sin(f*Math.PI)**.64
   pcm[i]=wert*Math.min(1,i/35,(pcm.length-1-i)/440)
   peak=Math.max(peak,Math.abs(pcm[i]))
  }
  for(let i=0;i<pcm.length;i++)pcm[i]*=.67/peak
  clips.set('r52'+art,buffer)
 }
}
export function kontakt52(name,d){
 if(name==='hilfe51')return ['hold','crawl','spread'].includes(d.action)?d.action:null
 if(name==='nachstoss'&&(d.abtrennen||d.headBreak))return 'feucht'
 if(name!=='stuetze52')return null
 return ['hand','moebel','wand','gleiten','teil'].includes(d.art)?d.art:'teil'
}
