// Bruchteile erst bei der Entnahme in Patronen der konkreten Waffe umrechnen.
const stufen=Object.freeze({
 easy:Object.freeze({orte:1.25,beute:2,mg:60,klein:1.5,mittel:3,gross:4,verband:25,set:50,koffer:80,station:100,platte:12,ersatz:24,weste:30,hp:80,armor:20,reserve:2,suche:6}),
 normal:Object.freeze({orte:1,beute:1,mg:40,klein:1,mittel:2,gross:3,verband:20,set:40,koffer:70,station:100,platte:10,ersatz:20,weste:30,hp:60,armor:10,reserve:1,suche:10}),
 hard:Object.freeze({orte:.8,beute:1,mg:20,klein:.75,mittel:1.5,gross:2,verband:15,set:30,koffer:50,station:100,platte:8,ersatz:15,weste:30,hp:40,armor:5,reserve:.5,suche:15})
})
export function profil(s){return stufen[s.difficulty]||stufen.normal}
