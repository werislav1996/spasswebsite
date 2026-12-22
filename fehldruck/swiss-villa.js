import {park,parkAnschluesse,parkBild} from './swiss-meggen-park.js'
import {stiegen,stiegenBild} from './swiss-meggen-stiegen.js'
import {wohnen,wohnbild} from './swiss-meggen-wohnen.js'
import {fassade,hausbild} from './swiss-meggen-haus.js'

// Die beiden Flächen gehören zu den bereits genutzten Gärten. Windschutz,
// Kücheninsel und Schallabsorber geben dem Dienstweg auf Augenhöhe Deckung.
export function villa(m,b){
 const {P,W,L,N,solid}=b
 const wind=P('Raucherplatz',52.2,-17.4,0,1)
 W('Gästeplatz',wind,2.1)
 W(wind,'Pförtnerloge',2.1)
 solid('swall',50.23,.94,-19.7,.19,1.88,5.6,'wood')
 solid('swall',52.38,.94,-22.43,4.36,1.88,.19,'wood')
 const pforte=P('Gartenpforte',-11.5,40,4,6)
 L(['Pergola',pforte,'Poolrand'],3.2,'walk')
 // Vom Wintergarten zwischen Arbeitsfläche und Kochinsel ins Treppenhaus.
 // Beide Türen sind dieselben wie bei einem offenen Gang durch die Küche.
 const tor=nummer=>m.points.find(q=>q.door===nummer)
 const süd=tor(m.doors.find(q=>q.phase===3&&q.from==='Wohnküche'&&q.to==='Wintergarten').id)
 const nord=tor(m.doors.find(q=>q.phase===3&&q.to==='Wohnküche'&&q.from.includes('Diensttreppe')).id)
 const gang=[P('Kräuterbank',18.02,10.23,4,3),P('Spülplatz',21.8,9.81,4,3),P('Anrichte',21.8,6.16,4,3)]
 L([süd,...gang,nord],1.28,'indoor')
 const küche=N.Wohnküche
 for(const [a,z] of [[nord,küche],[küche,nord]])m.links[a.i]=m.links[a.i].filter(([i])=>i!==z.i)
 W(gang[1],küche,1.35,'indoor')
 solid('swall',20.54,4.64,7.33,.65,1.28,3.44,'wood')
 solid('swall',20.54,5.515,7.33,.19,.47,3.26,'wood')
 // Ein gefalteter Paravent zwischen Tonregie und dem Weg hinter dem Pult.
 solid('swall',8.99,12.91,10.18,.19,1.82,3.25,'wood')
 solid('swall',8.24,12.91,8.62,1.64,1.82,.19,'wood')
 // Der westliche Laden am Bootshaus ist vor das Fenster geklappt. Die
 // zweite Hälfte bleibt offen und bietet Sicht auf die Anlegestelle.
 const haus=N.Bootshaus
 solid('swall',haus.x-haus.w*.25,haus.y+1.69,haus.z-haus.d*.5-.15,haus.w*.5,1.61,.12,'wood')
 const alt=m.guides[1]
 alt.splice(alt.indexOf(N.Wintergarten)+1,0,...gang)
 stiegen(m,b)
 park(m,b)
 wohnen(m,b)
 // An dieser Stelle existieren die Raumkanten, aber noch keine Wände.
 // Der zweite Schritt folgt den Wandöffnungen und der geteilten Galeriedecke.
 m.villenausbau=()=>{
  parkAnschluesse(m)
  fassade(m,b)
  delete m.villenausbau
 }
}

export function villaBild(k,m){
 parkBild(k,m)
 stiegenBild(k,m)
 hausbild(k,m)
 wohnbild(k,m)
}
