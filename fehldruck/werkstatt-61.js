// Ein Schlüssel pro zusätzlicher Schale, unabhängig von der übrigen
// Ausstattung. Einsteckpunkte und Lauflängen sind in Modellmillimetern.
export const rahmen61={
 rifle:['heck61','Bullpup · Repetierchassis','Schacht und Kammerstängel wandern hinter den Griff. Der Vorderschaft liegt frei unter dem Lauf.'],
 m82:['heck61','Bullpup · Rücklaufbrücke','Breite Heckaufnahme hinter dem Griff und zwei seitliche Holme unter dem beweglichen Lauf.'],
 nail:['karabinerrahmen','Setzkarabiner','Eine geteilte Wiege mit Vordergriff hält die Sicherungsnase und den Wechselweg der Nagelschiene frei.'],
 rivet:['karabinerrahmen','Nietkarabiner','Zwei offene Träger mit tiefem Vordergriff vor der Kassette.'],
 mp7:['karabinerrahmen','Bügelkarabiner','Ein vorderer Griffbogen verbindet die hohe Schiene mit der Laufwiege.'],
 mp9:['karabinerrahmen','Stegkarabiner','Flacher Obersteg mit kurzem Vordergriff und offenem Unterzug.'],
 xm25:['skelett61','Skelettgehäuse · Dreiecksträger','Der hintere Schacht sitzt unter einer tragenden Brücke. Offene Dreiecke fassen das Rohr ein.'],
 striker:['skelett61','Skelettgehäuse · Gabelwiege','Zwei schmale Gabeln führen vom Laufbund zum Vordergriff. Die Trommel dreht zwischen zwei offenen Brücken.'],
 double:['skelett61','Skelettgehäuse · Kippgabel','Der durchbrochene Vorderschaft kippt mit dem Laufpaar. Ladeöffnung und Auszieher bleiben frei.'],
 metalstorm:['skelett61','Skelettgehäuse · Vierholm','Vier Streben verbinden den Kassettenkasten mit dem Rohrblock. Die vier Einzelrohre bleiben sichtbar.']
}
export const heck61={rifle:141,m82:146}
export const griff61={nail:[-49,-234],rivet:[-40,-289],mp7:[-35,-162],mp9:[-31,-147]}
export const kurz61={nail:67,double:164,striker:72,xm25:87,metalstorm:151}
export const schaefte61={
 draht:['nail','rivet','double','metalstorm'],
 telescopic:['striker','double','xm25','rivet'],
 skeleton:['nail']
}
export const magazine61={
 twin:{xm25:12},clear:{nail:15,rivet:4},clearPair:{metalstorm:32},curve:{mp9:42,mp7:48}
}
export const ids61=Object.keys(rahmen61)
