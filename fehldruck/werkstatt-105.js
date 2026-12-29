// Gehäuse und Kamerafahrten in Modellkoordinaten.
export const rahmen105={
 f2000:['delta105','Deltarahmen','Eine offene Dreieckbrücke ersetzt den breiten Griffbogen. Zwei schräge Säulen tragen die Optik.'],
 ash12:['spant105','Spantgehäuse','Ein durchbrochener Vorderbau mit fünf Querspanten und einer tiefen Einfassung des Heckschachts.'],
 fg42:['fachwerk105','Fachwerk','Zwei Reihen offener Dreiecke führen vom seitlichen Magazinschacht zur Laufbuchse.'],
 tkb059:['trias105','Dreikanalchassis','Getrennte Laufkanäle und drei rückwärtige Führungen unter einem gemeinsamen Joch.'],
 gm94:['schlitten105','Schlittenkäfig','Kurzer Kasten mit zwei frei liegenden Führungsstangen und einem beweglichen Pumpenbügel.'],
 neostead:['zwilling105','Gabelwiege','Die beiden oberen Röhren schwenken mitsamt ihrer geteilten Wiege auf.'],
 calico:['spule105','Spulenkern','Kurzes Kerngehäuse mit offenem Magazinbett und einem nach vorn geneigten Visierträger.'],
 gotthard:['bogen105','Bogenchassis','Offene Zugstreben verbinden den kurzen Zellenschacht mit dem langen Beschleuniger.']
}
export const ids105=Object.keys(rahmen105)
const filme={
 f2000:['F2000 · Vom Griffdreieck zur Optik','inspect',[0,-58,-98],[0,59,-119],211,1.83,-.3,-.68],
 ash12:['ASh-12 · Über die Spanten zum Heckschacht','reload',[0,9,-298],[0,-16,111],205,-1.9,.27,.64],
 fg42:['FG 42 · Durch das Fachwerk zur Buchse','inspect',[0,-3,-241],[0,11,-473],153,1.02,.23,.89],
 tkb059:['TKB-059 · Drei Laufkanäle im Rückstoss','shot',[0,19,-188],[0,14,-408],178,-2.34,.42,.61],
 gm94:['GM-94 · Den Schlittenbügel verfolgen','shot',[0,-21,-289],[0,-32,-190],218,1.98,-.51,-.68],
 neostead:['Neostead 2000 · Beide Wiegen aufschwenken','reload',[0,41,-286],[0,65,84],264,-1.14,.64,-.91],
 calico:['Calico M950 · Wendelspeicher aus dem Bett heben','reload',[0,31,57],[0,55,-91],197,1.17,.45,.84],
 gotthard:['Gotthard · Unter dem Spannbogen hindurch','inspect',[0,-26,-136],[0,7,-437],207,1.94,-.39,-.71]
}
export const titel105=id=>filme[id]?.[0]
export function probe105(g){
 const k=rahmen105[g.id]?.[0]
 if(!k||k!==g.gehaeuse||g.akimbo)return
 const [name,art,ort,ziel,hoehe,yaw,pitch,schwenk]=filme[g.id]
 return {name,art,ort,hoehe,yaw,pitch,kamera:'detail',fahrt86:{ziel,schwenk},
  wechsel:art==='shot'?'zeitlupe':art==='reload'?'leer':undefined,tempo:art==='shot'?.28:.65,teil105:k}
}
