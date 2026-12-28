// Texte der 3D-Werkstatt und der Materialausgabe im Einsatz.
const paar=(kurz,kurztext,lang,langtext)=>({
 kurzrahmen:[kurz,kurztext],langrahmen:[lang,langtext]
})
const holz=paar('Kurzer Vorderschaft','Das Holz endet früher unter dem Lauf.','Langer Vorderschaft','Lange Holzauflage mit durchgehender Unterseite.')
const metall=paar('Kurzer Handschutz','Mehr vom Lauf liegt frei.','Lochmantel','Die Hülse reicht weiter nach vorn und hat seitliche Öffnungen.')
const gerippt=paar('Kurzer Handschutz','Der Handschutz endet nahe am Gehäuse.','Rippenhandschutz','Ein längerer Vorderschaft mit seitlicher Rippung.')
const rahmen=paar('Schmaler Rahmen','Schlanke seitliche Flächen am Griffstück.','Breiter Rahmen','Breite Seiten mit eingefrästen Linien.')
const trommel=paar('Glatter Mantel','Glatte Seitenflächen am Lauf.','Kannelierter Mantel','Vertiefungen entlang der Laufachse.')
const bullpup=paar('Schmaler Rahmen','Schmale Verkleidung der vorderen Baugruppe.','Massivrahmen','Breitere Einfassung um das vordere Gehäuse.')
export const weitereRahmen={
 w1887:paar('Kurzholz','Kurzer hölzerner Vorderschaft.','Grosser Bügel','Weiter geschwungener Unterhebel und langer Holzvorderschaft.'),
 hs10:paar('Flaches Oberteil','Flacher Rücken ohne Tragebügel.','Tragebügel','Erhöhter Bügel über dem Gehäuse.'),
 benelli:paar('Kurzer Handschutz','Kurze vordere Grifffläche.','Schienenhandschutz','Längere Auflage mit seitlichen Schienen.'),
 w1897:paar('Kurzes Rillenholz','Kurze Holzauflage mit Griffrillen.','Hitzeschutz','Gelochte Metallabdeckung über dem Lauf.'),
 shockwave:paar('Kurzgriff','Kompakte Grifffläche am Vorderschaft.','Rillengriff','Gerippte Auflage der Stützhand.'),
 striker:metall,six12:metall,
 p08:rahmen,saa:trommel,m1911:rahmen,m92:rahmen,rhino:trommel,p210:rahmen,
 vp9:paar('Schmale Hülse','Schmale glatte Aussenfläche.','Riffelhülse','Deutliche Rillen an der Mantelfläche.'),
 ppsh:metall,thompson:holz,mp40:gerippt,mac10:gerippt,vz61:gerippt,
 garand:holz,fal:gerippt,an94:gerippt,stg44:metall,wa2000:bullpup,mosin:holz,g3:gerippt,sg553:gerippt,
 mg34:metall,m1919:metall,lewis:metall,chauchat:metall,m95:bullpup,
 bren:metall,dp27:metall,m1918:holz,mag58:metall,rpd:metall,
 b93:paar('Freie Front','Kurzer Rahmen mit freier Oberseite.','Keilrahmen','Langes keilförmiges Vorderteil.'),
 pistol:paar('Flachrahmen','Schmale Form ohne Hecküberstand.','Blockrahmen','Eckiger Rahmen mit freiem Griff.'),
 compact:paar('Kurzrahmen','Kurzer bündiger Rahmen.','Tiefrahmen','Breiter Rahmen mit tiefem Vorderteil.'),
 eagle:paar('Kastenrahmen','Kastenförmige Kurzversion.','Massivmantel','Massiver Rahmen mit langem Laufmantel.'),
 c96:paar('Kurzrahmen','Kurzer Vorderbau mit freiem Magazin.','Holzkarabiner','Karabinerform mit durchgehendem Holzvorderschaft.'),
 revolver:paar('Rundrahmen','Kurzer Rahmen mit abgerundeten Kanten.','Langrahmen','Langes Oberteil mit tiefer Laufverkleidung.'),
 sw500:paar('Blockrahmen','Kompakte Front mit breitem Griff.','Schwerer Mantel','Überdimensionierter kantiger Laufmantel.'),
 mp:paar('Flachrahmen','Flaches Heck, kurzer Handschutz.','Brückenrahmen','Offener Rahmen mit hoher Oberkante.'),
 mp5:paar('Kurzhülse','Sehr kurzer runder Vorderbau.','Rohrmantel','Durchgehender zylindrischer Mantel.'),
 uzi:paar('Kurzblock','Bündige Kastenform.','Breitrahmen','Breiter Rahmen um den Griff.'),
 mp9:paar('Kurzfront','Freies Heck mit kurzer Front.','Fensterrahmen','Langes Gehäuse mit durchbrochener Oberseite.'),
 mp7:paar('Flachschale','Kurze, flache Schale.','Karabiner','Karabinerform mit tiefem Vorderschaft.'),
 fmg9:paar('Schmalrahmen','Schmaler Block mit flacher Front.','Offener Obersteg','Offener Rahmen mit langem Obersteg.'),
 vector:paar('Kurzheck','Sehr kurzes Heck.','Tiefrahmen','Überzeichneter, tief ausgeschnittener Unterbau.'),
 bizon:paar('Kurzhülse','Kurze Front über dem Magazin.','Langhülse','Langes Röhrengehäuse.'),
 p90:paar('Kurzheck','Verkürztes Heck am Griffbogen.','Doppelbogen','Langer Körper mit doppeltem Griffbogen.'),
 carbine:paar('Offener Rahmen','Kurzer Rahmen mit flachem Heck.','Bullpup','Magazin hinter dem Griff und flache Oberseite.'),
 sg550:paar('Kurzrahmen','Offener kurzer Vorderschaft.','Bullpup','Bullpup mit langem Visiersteg.'),
 akm:paar('Holzrahmen','Stummelform mit freiem Griff.','Holz-Bullpup','Bullpup mit kräftigem Holzvorderteil.'),
 scar:paar('Kurzblock','Verkürzter Kastenrahmen.','Präzisionsrahmen','Breiter, stark ausgesparter Präzisionsrahmen.'),
 g36c:paar('Flachrahmen','Niedrige Oberkante.','Tragebogen','Hoher durchgehender Tragebogen.'),
 aug:paar('Kurzheck','Kurzes integriertes Heck.','Ovalrahmen','Langes Gehäuse mit ovalen Grifföffnungen.'),
 famas:paar('Kurzheck','Verkürzte Schulterpartie.','Hochbügel','Durchgehender, hochgezogener Oberbügel.'),
 g11:paar('Flachgehäuse','Flacher, kurzer Block.','Keilgehäuse','Extrem schmale lange Keilform.'),
 stgw57:paar('Kurzmantel','Freies Heck mit kurzem Rundmantel.','Rippenrahmen','Breites Gehäuse mit offenen Rippen.'),
 svd:paar('Kurzrahmen','Freier Pistolengriff und kurzes Heck.','Lochrahmen','Durchgehender Lochrahmen.'),
 m14ebr:paar('Kurzchassis','Kurzer Rahmen mit freiem Vorderteil.','Tiefchassis','Tiefer, eckiger Präzisionsrahmen.'),
 g28:paar('Kurzfront','Verkürzte Front und Abschluss am Griff.','Offener Unterbau','Langgezogener, offener Unterbau.'),
 sg550sn:paar('Flachrahmen','Kurzes Heck mit flacher Oberseite.','Bullpup','Bullpup mit geradem Visierträger.'),
 sks:paar('Kurzholz','Kurzer Holzrumpf.','Sportchassis','Moderner Rahmen mit getrenntem Griff.'),
 k31:paar('Jagdrahmen','Kurzer Vorderschaft aus Holz.','Freies Chassis','Freier, kantiger Sportgewehrrahmen.'),
 lever:paar('Kurzrahmen','Kurzer Rahmen über dem Griff.','Grossbügel','Langes Gehäuse mit grossem Griffbogen.'),
 vss:paar('Kurzheck','Kurzes Heck ohne Daumenloch.','Offener Rahmen','Langgezogener, offener Rahmen.'),
 rifle:paar('Kurzes Chassis','Getrennter Griff und kurzer Vorderschaft.','Sportchassis','Breites Chassis mit grossem Ausschnitt.'),
 m82:paar('Kurzblock','Massiver kurzer Block.','Brückenchassis','Langer Rahmen mit freiem Mittelteil.'),
 s18:paar('Kantiger Rahmen','Kurzer kantiger Unterbau.','Offenes Chassis','Langgezogenes offenes Chassis.'),
 pump:paar('Kurzrahmen','Pistolengriff mit kurzer Front.','Bullpup','Die Ladeöffnung liegt hinter dem Griff.'),
 double:paar('Kurzes Holz','Kurzer Holzrahmen.','Sportvorderschaft','Langer einteiliger Sportvorderschaft.'),
 spas:paar('Kurzrippen','Kurzer, gerippter Vorderbau.','Lochmantel','Breiter gelochter Laufmantel.'),
 rotation:paar('Kurzblock','Kurzes Heck und offener Magazinschacht.','Bullpup','Bullpup mit breitem Unterbau.'),
 aa12:paar('Kurzgehäuse','Kurzer rechteckiger Rumpf.','Griffbogen','Durchgehendes Gehäuse mit grosser Grifföffnung.'),
 ksg:paar('Kurzheck','Kurzes integriertes Heck.','Mittelsteg','Geometrischer Vorderbau mit freiem Mittelsteg.'),
 lmg:paar('Kurzfront','Kurzer, kantiger Vorderschaft.','Tiefgriff','Breiter Rahmen mit langem Untergriff.'),
 m60:paar('Kurzrahmen','Kurzer Vorderschaft mit abgesetztem Heck.','Rippenmantel','Massiver gerippter Vorderbau.'),
 mg42:paar('Kurzheck','Kurzes Heck mit freiem Griff.','Ovalmantel','Langer Mantel mit breiten ovalen Ausschnitten.'),
 pkm:paar('Kurzrahmen','Kurzer, breiter Rahmen.','Durchbrochener Rahmen','Schmaler, durchbrochener Mittelteil.'),
 gatling:paar('Kurzmantel','Kurze Frontverkleidung.','Tragerahmen','Breiter Tragerahmen mit tiefen Griffen.'),
 gl:paar('Kurzgriff','Kurzes, kantiges Griffstück.','Ovalbügel','Gehäuse mit grossem ovalem Griffbogen.'),
 sechser:paar('Kurzheck','Kurzes Heck mit freiem Griff.','Trommelrahmen','Breiter Rahmen um die bestehende Trommel.'),
 rocket:paar('Schmalrahmen','Schmaler Griffkörper.','Facettenmantel','Durchgehender, facettierter Rohrmantel.'),
 quad:paar('Bündiger Rahmen','Kurzer, bündiger Rahmen.','Vierfachrahmen','Breiter rechteckiger Vierfachkörper.'),
 bow:paar('Kurzschiene','Kurzer Schienenkörper.','Offener Rahmen','Offener Rahmen mit weit ausgeschnittenem Griff.'),
 harpoon:paar('Kurzgriff','Kurzer Griffkörper.','Doppelsteg','Langer, geteilter Schienenrahmen.'),
 nail:paar('Kompaktgehäuse','Kurzer Werkzeugkörper.','Pressbügel','Bügelgehäuse wie bei einer Druckereimaschine.'),
 rivet:paar('Kurzheck','Kurzes offenes Heck.','Tiefrahmen','Durchgehender Rahmen mit tiefem Vorderschaft.'),
 flamer:paar('Kurzfront','Verkürzte Front.','Rippenrahmen','Langes geripptes Handteil.'),
 taser:paar('Flachgehäuse','Flacher Griffkörper.','Tiefbügel','Breite Form mit tiefem Griffbogen.'),
 flare:paar('Rundrahmen','Abgerundeter Griffkörper.','Trichtergehäuse','Breite trichterförmige Front.'),
}

// Die dritte Schale hat je nach Modell eine andere Bauform. Der Schlüssel
// bestimmt auch den Magazinsitz und bleibt beim Speichern eindeutig.
export const dritteRahmen={
 bullpup:['mp mp5 scar g36c aa12 m14ebr g28','Bullpup','Magazin hinter dem Griff. Die Stütze rückt ans neue Heck.'],
 ultrakurz:['carbine sg550 akm vector mp7 uzi mp9 rotation','Ultrakompakt','Kurzer Block mit freier Rohrpartie. Der Standardlauf und der Kurzlauf rücken mit der Front zurück.'],
 karabinerrahmen:['pistol compact eagle b93 g18','Karabinerrahmen','Umlaufende Schale mit Schulteranschluss und kurzem Vordergriff. Der Schaft bleibt separat wählbar.'],
 skelettbau:['rifle fern m82 svd vss sg550sn stgw57 sks k31','Skelettchassis','Freier Lauf zwischen zwei offenen Streben und einer tiefen Handauflage.'],
 laufbruecke:['lmg m60 mg42 pkm','Laufbrücke','Hoher, durchbrochener Steg mit separater Unterkante. Die Gurtführung bleibt frei.'],
 gabel:['nail rivet','Gabelrahmen','Zwei offene Gabeln um die Werkzeugnase. Der Weg zur Nagelrolle bleibt frei.'],
 sehnenrahmen:['bow','Bogenchassis','Geteilte Auflage mit dreieckigen Ausschnitten unter der Sehne.'],
 kiel:['harpoon','Kielrahmen','Tiefer, nach vorn ansteigender Kiel unter der Führung.'],
 lamellen:['flamer','Lamellenmantel','Gestufte Rippen um die lange Front.'],
 stufenrahmen:['xm25','Stufenrahmen','Abgesetzte Front und kurzer Unterzug vor dem hinteren Magazinschacht.'],
 fachwerk:['s18','Fachwerkrahmen','Offene Träger vor dem seitlichen Magazinschacht.']
}

// Einzelanfertigungen mit Beschlägen an den bewegten Teilen des Grundmodells.
export const rahmen29={
 lever:['sattelrahmen','Sattelrahmen','Geteilter Nussbaumvorderschaft, Messingwangen und ein eingefasster Unterhebel.'],
 aug:['gabelrahmen','Gabelchassis','Ein gegabelter Visierträger und zwei offene Streben hinter dem Magazin.'],
 famas:['doppelbogen','Doppelbogenbrücke','Zwei flache Bögen tragen die Visierleiste über dem freien Spannweg.'],
 pump:['schlittenbett','Schlittenbett','Schmale Laufrippe und ein mit dem Holzschlitten laufender Stahlschuh.'],
 sechser:['kranrahmen','Kranrahmen','Eine offene Fachwerkbrücke überspannt die ausschwenkbare Trommel.'],
 spas:['lamellenkaefig','Lamellenkäfig','Schräg gestellte Lamellen lassen den Lauf über dem Handschlitten frei.'],
 fmg9:['gelenkrahmen','Gelenkrahmen','Zweiteilige Schale mit gerippter Nase und verstärktem Faltbügel.']
}
