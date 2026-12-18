// Das Muster und die Form werden im Modell aus demselben Eintrag bestimmt
// wie Name, Preis und die für Navigation und Aufstellung benutzten Masse.
const designs = [
  ['nest',1.18,.94,.19,12,'Bett', 'Heidekraut','Mondsee','Haselnuss','Bergwiese','Rosengarten'],
  ['pillow',.92,.87,.17,6,'Kissen','Mohnblüte','Bergsee','Karamell','Salbei','Zwetschge'],
  ['post',.87,.83,.88,22,'Kratzbaum','Rigi','Niesen','Pilatus','Säntis','Titlis'],
  ['box',.94,.95,.04,4,'Karton','Express','Käserei','Poststelle','Markthalle','Konfiserie'],
  ['igloo',1.15,1,.08,16,'Höhle','Fuchsbau','Eisberg','Bienenkorb','Waldhaus','Abendrot'],
  ['rug',1.47,1.03,0,8,'Teppich','Abendsonne','Wellen','Safran','Klee','Pfingstrose'],
  ['fountain',.6,.6,0,14,'Brunnen','Tonkrug','Quelle','Sonnenbad','Lotus','Flieder'],
  ['lamp',.47,.47,0,10,'Lampe','Lampion','Ballon','Schirm','Leselicht','Blüte'],
  ['bench',1.41,.92,.47,20,'Liege','Backstein','Lido','Honig','Waldlichtung','Mauve'],
  ['shelf',1.1,.75,.72,24,'Regal','Atelier','Schiff','Eiche','Gärtnerei','Bibliothek'],
  ['art',1.04,.094,1.16,7,'Wandbild','Alpenglühen','Segeltörn','Nachtschicht','Bergwiese','Fensterplatz'],
  ['bowls',1.18,.46,.12,10,'Napfset','Terrakotta','Brise','Bienenwabe','Alpenklee','Sternennacht'],
  ['sill',1.18,.95,1.055,16,'Fensterliege','Abendrot','Wolke','Weidenkorb','Waldhütte','Blütenmeer']
]
// Nur diese Koordinaten akzeptiert der Import. Die Grundrisse für die frei
// verschiebbaren f01–f50 sowie das Speicherformat bleiben unverändert.
const mounts={
  art:Object.freeze({x:-2.56,z:-2.866,room:0,label:'Über dem Sofa'}),
  bowls:Object.freeze({x:5.69,z:1.43,room:1,label:'Futterplatz in der Küche'}),
  sill:Object.freeze({x:-5.17,z:-2.35,room:2,label:'Schlafzimmerfenster'})
}
const colors=[0xdb806b,0x6f9faf,0xebab54,0x84a88a,0xb989a6]
export const furniture=designs.flatMap(([type,w,d,h,base,label,...names],row)=>names.map((caption,i)=>({
  id:'f'+String(row*5+i+1).padStart(2,'0'),name:label+' '+caption, type, color:colors[i], variant:i,
  w:mounts[type]?w:w+(i-2)*.018,d,h,price:base+i*2,...(mounts[type]?{mount:mounts[type]}:{})
})))
