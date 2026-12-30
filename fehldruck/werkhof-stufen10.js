// Die Geometrie und alte Speicherstände kennen weiterhin 18 Bauabschnitte.
// Im Tablet erwirbt man einen kompletten Abschnitt bis zur nächsten Freigabe.
export const hauptstufen=[
 {name:'Stützpunkt',bis:1,hp:1000,info:'MG, Versorgung und Predator'},
 {name:'Befestigung',bis:3,hp:1700,preis:1800,info:'Mauern, M134D und Little Bird'},
 {name:'Militärbasis',bis:9,hp:10000,preis:7000,info:'Minigun, Radar, Apache und Black Hawk'},
 {name:'Festung',bis:16,hp:100000,preis:28000,info:'Artillerie, Fahrzeuge, A-10 und Reaper'},
 {name:'Kommandozentrum',bis:17,hp:135000,preis:68000,info:'AC-130, Oerlikon und Helikopterlandeplatz'},
 {name:'Zitadelle',bis:18,hp:180000,preis:140000,info:'Alle Systeme, schwere Panzer und Patriot'}
]
export const rang10=h=>Math.max(1,hauptstufen.filter(r=>h.maxHp>=r.hp).length)
export const ab10=art=>hauptstufen.findIndex(r=>r.bis>=(art.ab||1))+1
export const fernflug={predator:1,littlebird:2,apache:3,blackhawk:3,a10:4,reaper:4,ac:5}
export const flugFrei=(h,art)=>!h.fernflug10||rang10(h)>=fernflug[art]
export const bezirksrang=n=>n>=10?3:n>=4?2:1
