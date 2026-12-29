// Beträge sind ganze Credits. Bestand und Statistik ändern sich nur gemeinsam.
export const gutschriften=['abschuss','welle','aufgabe','verkauf','bonus']
export const arten=[...gutschriften,'waffe','munition','umbau','reparatur','medizin','schutz','sprengmittel','abwehr','ausbau','luft','technik']
export const credits=n=>n.toLocaleString('de-CH').replaceAll("'",'’')+' Cr'
export const neuesKonto=()=>({nr:0,posten:[],summen:{},ausgaben:0})
export function buche(h,betrag,text,art,id=null,ort=4){
 if(!h||!arten.includes(art)||!Number.isSafeInteger(betrag)||!Number.isSafeInteger(h.geld+betrag)||h.geld+betrag<0||
    betrag!==0&&(betrag>0)!==gutschriften.includes(art))return false
 const k=h.konto??=neuesKonto()
 h.geld+=betrag
 if(betrag>0)h.verdient=(h.verdient||0)+betrag
 else k.ausgaben-=betrag
 k.summen[art]=(k.summen[art]||0)+Math.abs(betrag)
 // Sammelbuchungen werden genau einmal verteilt. Das HQ führt auch
 // die zentrale Kasse für Waffen, Sold und die Wellenprämie.
 const bilanz=h.bilanz87??=Array.from({length:5},()=>({ein:0,aus:0}))
 if(Array.isArray(ort))ort.forEach((n,i)=>{bilanz[i].aus+=n})
 else bilanz[ort??4][betrag>0?'ein':'aus']+=Math.abs(betrag)
 k.posten.push({nr:++k.nr,t:h.zeit,betrag,text,art,id})
 if(k.posten.length>32)k.posten.shift()
 return true
}
