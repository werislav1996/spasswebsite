// Gemeinsame Wertung für Kampagne, Werkhof und Huttwil.
export const kopftreffer=(druckzone,options,zone,id)=>
 !druckzone&&!options.thermal&&options.contact?.zone!=='shield'&&!(options.environment&&options.explosive)&&zone==='head'&&!['bar','taser','gl','xm25','gm94','piat','sechser','rocket','werfer'].includes(id)
export const restleben=(hp,amount,head,ko=false,zusatz=0)=>
 ko?0:Math.max(0,hp-amount*(head?2.6:1)-zusatz)
export function spielerschaden(p,amount){
 const armor=Math.min(amount,p.armor||0)
 p.armor=(p.armor||0)-armor
 p.hp=Math.max(0,p.hp-amount+armor)
}
