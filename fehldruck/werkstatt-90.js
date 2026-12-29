// Die Pistolenrahmen und ihre Schulterstücke lassen sich unabhängig montieren.
export const rahmen90={
 compact:['spant90','Karabiner · Spantenschale','Offene Querspanten verbinden den kurzen Vordergriff mit zwei hohen Seitenwangen. Der Schlitten läuft dazwischen.'],
 sw500:['gabel90','Karabiner · Offene Gabel','Eine gegabelte Laufwiege mit langem Vordergriff. Die linke Flanke bleibt zum Ausschwenken der Trommel offen.'],
 p08:['holz90','Karabiner · Langholz','Ein langes, abgestuftes Holzbett mit Messingbeschlägen lässt das Kniegelenk frei.'],
 p90:['keil90','Kompaktgehäuse · Keilheck','Ein kurzes Keilheck unter dem Längsmagazin und eine bündige Brücke über dem vorderen Griffloch.'],
 aug:['rippen90','Bullpup · Rippenwiege','Schräge Rippen versteifen die offene Wiege über dem hinteren Magazinschacht.'],
 famas:['bogen90','Bullpup · Bogenheck','Ein hochgezogener Tragebügel läuft in zwei Bögen über dem Magazin aus.'],
 ppsh:['heck90','Bullpup · Stegheck','Die Trommel sitzt hinter dem Griff unter einem durchbrochenen Steg. Vorne umschliesst ein geschlitzter Mantel den Lauf.'],
 chauchat:['heck90','Bullpup · Holzrahmen','Ein langes Holzgerüst fasst den weit zurückgesetzten Schacht ein und lässt Platz für den Bogen des Sichelmagazins.']
}
export const heck90={ppsh:164,chauchat:266}
export const schaefte90={draht90:['compact'],joch90:['sw500'],brett90:['p08'],kappe90:['p90'],spange90:['aug'],flach90:['famas']}
export const schulter90={
 draht90:['Drahtdreieck','Zwei abgewinkelte Drahtbügel laufen in eine schmale, geriffelte Stütze.'],
 joch90:['Gabelstütze','Ein offenes Joch mit breiter Schulterauflage und kurzer Wange.'],
 brett90:['Brettschaft','Ein flaches Nussbaumbrett mit Messingfuss und abgesetzter Schaftbacke.'],
 kappe90:['Keilkappe','Eine kurze Kappe mit schräger Ferse schliesst direkt am Heck ab.'],
 spange90:['Bügelstütze','Ein offener Bügel verbindet die obere Auflage mit einer tiefen Schulterkante.'],
 flach90:['Flacher Stummelschaft','Ein kurzer, abgestufter Abschluss mit flachen Längsrillen.']
}
export const magazine90={
 pump:['fenster90',6,'Fensterröhre','Zwei schmale Längsschienen geben den Blick auf sechs Patronen frei.'],
 spas:['rippe90',7,'Rippenröhre','Querrippen teilen das Sichtfenster der verlängerten Röhre in sieben Felder.'],
 benelli:['fenster90',6,'Fensterröhre','Die seitlich offene Röhre zeigt sechs Patronen hinter einer schmalen Einfassung.'],
 w1897:['steg90',6,'Stegröhre','Eine durchbrochene Einfassung mit Messingstegen zeigt den Vorrat von sechs Patronen.'],
 shockwave:['kurz90',4,'Kurze Sichtröhre','Ein kurzer Magazinkörper mit vier sichtbaren Patronen sitzt vor dem Pumpgriff.'],
 w1887:['steg90',6,'Stegröhre','Seitliche Messingstege fassen die sechs sichtbaren Patronen unter dem Lauf ein.']
}
export const ids90=[...Object.keys(rahmen90),...Object.keys(magazine90)]

// Höhe, Fenstermitte und Länge der sichtbaren Röhre vor dem Handschutz.
export const rohrsitz90={
 pump:[-28,-478,120],spas:[-28,-511,96],benelli:[-17,-463,108],
 w1897:[-17,-515,128],shockwave:[-17,-398,60],w1887:[-17,-438,106]
}
