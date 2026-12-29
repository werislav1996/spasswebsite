// Die Werkbank dreht das Modell, der Vorführraum dagegen die Kamera.
// Ein positiver Modellwinkel zeigt die linke Flanke. Über 90 Grad kommt
// die Mündung ins Bild. Die Neigung trennt nebeneinanderliegende Teile.
const winkel={
 // Mehrere Läufe und Trommeln
 double:[2.29,.27],nitro:[2.27,.26],af2011:[2.35,.26],snake:[2.27,.31],
 cop357:[2.49,.24],tkb059:[2.41,.31],quad:[2.38,.27],gatling:[2.23,.28],
 lemat:[2.14,.22],sechser:[2.12,.29],ksg:[2.15,.25],
 // Seitliche Magazine, Gurte und Tellermagazine
 s18:[2.09,.42],fg42:[2.12,.41],m2:[1.08,.36],m1919:[1.95,.34],
 lewis:[1.77,.51],dp27:[1.84,.53],p90:[1.72,.34],g11:[1.91,.39],
 // Armbrüste, offene Griffe und Spezialgeräte
 bow:[2.20,.63],luchs:[2.22,.61],compound:[1.91,.14],
 tomahawk:[2.13,.18],throwing:[2.11,.34],blade:[1.92,.2],
 gaemse:[1.98,.26],hornisse:[2.37,.49],shield:[1.26,.21],
 b93:[1.94,.42],mp7:[1.93,.17],rocket:[.99,.22],piat:[1.94,.38],
 javelin:[2.09,.32],flamer:[1.07,.31]
}
export function modellwinkel(id){
 const [yaw,pitch]=winkel[id]??[1.31,.165]
 return {yaw,pitch}
}
export function rundumwinkel(id){
 if(!Object.hasOwn(winkel,id))return
 const {yaw,pitch}=modellwinkel(id)
 return {yaw:-yaw,pitch}
}

// Nur das Exemplar auf dem Drehteller umlegen. Im Spiel und bei der
// Aktionsvorschau bleibt die Axt in der linken Hand. Ein langes Magazin
// braucht unter der Pistole mehr Platz als der Serienboden.
export function werkstattlage(modell,id){
 if(id!=='tomahawk')return
 const beil=modell.getObjectByName('Tomahawk links')
 if(!beil)return
 const grenze=new THREE.Box3().setFromObject(modell).min.y
 beil.position.set(-66,grenze-29,-95)
}
