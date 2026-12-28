// 2.6 ergänzt genau die Modelle, die in 2.4 und 2.5 noch keine neuen
// Teile erhalten haben. Bestehende Schlüssel und Serienvorgaben bleiben.
const formen={
 bullpup:['mp40 fal an94 stg44 g3 sg553','Bullpup','Der Magazinschacht rückt hinter den Griff. Die Schulterstütze sitzt am neuen Heck.'],
 ultrakurz:['ppsh thompson mac10 vz61','Ultrakompakt','Abgesetzte kurze Front und freies Rohr. Standard- und Kurzlauf rücken zurück.'],
 karabinerrahmen:['p08 m1911 m92 p210','Karabinerrahmen','Holme um den Schlitten und kurzer Vordergriff. Die Schulterstütze ist separat wählbar.'],
 skelettbau:['wa2000 m95 garand mosin m1918','Skelettchassis','Offene Diagonalstreben über einer schmalen Handauflage.'],
 brueckenlauf:['mg34 m1919 mag58 rpd','Gittermantel','Durchbrochener Laufmantel mit versetzten Ringstegen. Die Gurtzuführung bleibt zugänglich.'],
 kielbau:['lewis dp27 bren','Kielchassis','Eine tiefe Längsstrebe lässt den Platz über dem Gehäuse für das Magazin frei.'],
 halbmond:['chauchat','Sichelrahmen','Die geschwungene Unterkante folgt dem Halbmondmagazin.'],
 langbuegel:['w1887 benelli','Bügelchassis','Eine zweiteilige Auflage unter dem Lauf lässt den Ladeweg frei.'],
 pumpsteg:['w1897 shockwave','Pumpenbrücke','Hoher Steg mit offenen Flanken über dem beweglichen Vorderschaft.'],
 kurzheck:['hs10 six12 ksg','Strebenheck','Geteilte Schulterauflage mit offenem Steg über der hinteren Zuführung.'],
 radbogen:['striker','Trommelbogen','Ein kurzer Laufkorb sitzt vor der frei laufenden Trommel.'],
 fensterlauf:['revolver sw500 saa rhino','Fensterlauf','Offene Streben um den Lauf. Der Rahmen lässt den Blick auf die Trommel frei.'],
 ringlauf:['vp9','Ringmantel','Zwei Längsstreben verbinden die Ringe am integrierten Dämpfer.'],
 schulterbogen:['c96','Stegkarabiner','Ein offener Steg überspannt den festen Magazinkasten.'],
 oberkanal:['p90 g11','Kanalchassis','Der offene Unterbau lässt das oben eingesetzte Magazin frei.'],
 schneckenrahmen:['bizon','Schneckenrahmen','Eine offene Gabel umfasst das längs liegende Magazin.'],
 kippsteg:['double gl flare','Kipprahmen','Die offene Auflage schwenkt mit dem Lauf aus dem Gehäuse.'],
 gittertraeger:['gatling rocket quad','Gitterträger','Durchbrochener Träger mit verstärkten Querstreben.'],
 kontur:['taser','Konturrahmen','Eng anliegende Front und ein schmaler, tiefer Griffbogen.']
}
export const rahmen26={}
for(const [key,[ids,titel,hint]] of Object.entries(formen))
 for(const id of ids.split(' '))rahmen26[id]=[key,titel,hint]

export const schaefte26={
 draht:'c96 bizon gl p08 m1911 m92 p210 mp40 thompson mac10 vz61 shockwave sg553',
 stumpf:'double gl bizon w1887 benelli w1897 striker shockwave ppsh thompson mp40 mac10 vz61 fal an94 stg44 g3 sg553 m1918 mg34 mag58 rpd',
 none:'benelli w1897 striker ppsh mp40 fal an94 stg44 g3 sg553 m1918'
}
// Nur austauschbare Magazine. Transparent behält die Serienkapazität.
export const magazine26={
 twin:{ppsh:82,thompson:80,mp40:72,fal:60,an94:80,stg44:75,g3:60,sg553:80,m1918:60},
 curve:{ppsh:45,thompson:40,mp40:44,vz61:30,fal:35,an94:50,stg44:45,g3:35,sg553:40,m1918:35},
 stick:{shield:21,p08:16,m1911:15,m92:30,p210:16,mac10:48,vz61:32,mp40:50,thompson:50},
 clear:Object.fromEntries('ppsh thompson mp40 mac10 vz61 fal an94 stg44 g3 wa2000 m95 m1918'.split(' ').map(id=>[id,null]))
}
