// Die tatsächliche Deckfläche gewinnt vor dem Weg. Ein unverkleideter
// Weg trägt seinen eigenen Baustoff über die gesamte Länge, unabhängig vom
// nächsten Navigationspunkt, Nachbarraum oder der Höhe des Stockwerks.
const stoff={
 concrete:[5,0x938d85],asphalt:[4,0x525558],tile:[3,0xbab5a8],wood:[19,0xac7f58],
 metal:[6,0x768183],grate:[7,0x697576],snow:[21,0xe5eef3],earth:[4,0x938364],wet:[4,0x59595d]
}
export function raumbelag(m,r){
 const name=r.name||''
 if(r.stiege)return r.stiege==='Haus'?'concrete':'grate'
 if(r.dorfboden||m.n===9&&/Dorfplatz|Buskehre|Posthalt|Hinterhof|Dachgarten|Flugplatzrand/.test(name))return 'snow'
 if(/^(Waldtor|Waldrand|Rosenbeet|Liegewiese|Rosengarten|Gästeplatz)$/.test(name))return 'earth'
 if(/^(Gangway|Gittersteg|Wartungsbrücke|Hallensteg|Seitensteg|Kabelgang|Kabelzugang|Oststeg|Prüfbühne|Schaltgang)$/.test(name))return 'grate'
 if(/^(Abgang|Kellerflur|Doppelgarage|Vorrat|Keller|Haustechnik|Steinbrücke|Verbindungsgang|Materialgang|Personalgang|Felsgang|Lieferflur|Fahrspur|Prüfspur)$/.test(name))return 'concrete'
 if(/^(Flughalle|Helideck|Technikerbrücke|Fahrzeuglift|Lastenlift|Lift oben|Kranstand|Flugstand|Talperron|Bergperron|Glasbrücke|Rang)$/.test(name))return 'metal'
 if(/küche|Café|^Bad$|Familienbad|Wasch|WC|Bar|Sanität|Schalter|Abflug|Foyer|Empfang|Briefkästen|Windfang|Kantine|Ankunftshalle|Galerie (Nord|Süd)|Einkaufshalle|Pausenraum Crew|Personalkontrolle|Check-in|Liftpassage/i.test(name))return 'tile'
 if(/^(Bootssteg|Anleger|Bootsanleger|Badesteg|Bootshaus|Badehaus|Gartenhaus|Pergola|Wohnzimmer|Schlafraum|Korrekturplatz|Diele|Nachbarwohnung|Bibliothek|Regie|Schnitt|Schnittplatz|Aufnahmeraum|Wintergarten|Bühne|Suite|Dachflur|Gastraum|Gasthaus|Terrasse|Balkon|Loggia|Dachatelier|Zimmerflur|Gästezimmer|Schlaftrakt|Elternzimmer|Esszimmer|Hausgalerie)$/.test(name))return 'wood'
 if(/Strasse|strasse|Werkring|Busbucht|Vorfahrt|Versandhof|Messstrecke|Parkfelder|Service B14|Vorfeld|Startfeld|Rollweg|Werkallee|Landepiste|Fahrweg/.test(name))return 'asphalt'
 if(m.n===9&&!r.inside&&r.mat!=='metal')return 'snow'
 if(r.mat==='wet'||r.mat==='tile'||r.mat==='wood'&&r.inside)return r.mat
 return 'concrete'
}
export function wegbelag(m,e){
 if(e.zuerich)return e.zuerich==='Haus'?'concrete':'grate'
 if(e.meggenKies)return 'earth'
 if(e.kind==='tunnel'||e.kind==='road')return 'asphalt'
 if(e.kind==='piste'||m.n===9&&e.kind==='walk')return 'snow'
 if(e.kind==='bridge')return m.n===4||m.n===5?'wood':m.n===7?'concrete':'metal'
 if(e.kind==='stairs'){
  const bern=m.bernWege?.find(q=>q.e===e)
  if(bern)return bern.name==='Laube'?'wood':['Technik','Drucksaal'].includes(bern.name)?'grate':'concrete'
  const villa=m.meggenStiegen?.find(q=>q.a===e.a&&q.b===e.b)
  if(villa)return villa.innen?'wood':'concrete'
  if(m.n===9&&e.nurWeg)return 'metal'
  return [6,8,11,13].includes(m.n)?'grate':'concrete'
 }
 return 'concrete'
}
export function deckhaut(m,r,farbe){
 if(!r)return [5,farbe]
 if(r.ortsbelag)return [r.stil,r.farbe]
 if([5,12].includes(m.n)&&!r.inside&&r.belag==='concrete')return [22,0xa59a88]
 if(r.belag==='concrete'&&r.inside)return [5,farbe]
 return stoff[r.belag]||[5,farbe]
}
