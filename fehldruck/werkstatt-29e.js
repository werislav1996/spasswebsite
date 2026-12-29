// Jede Stufe erweitert die Teileliste derselben Grundwaffe. Die Entwürfe
// bestimmen nur die Vorauswahl beim Klick auf Modernisiert oder Taktisch.
const paar=(name,text,modern,taktik,ladung={})=>({
 kitmodern:{name,text,teile:{gehaeuse:'kitmodern',laser:'light',grip:'struktur',...modern},load:ladung.modern},
 kittaktik:{name,text,teile:{gehaeuse:'kittaktik',laser:'combo',grip:'steep',...taktik},load:ladung.taktik}
})
export const kits29e={
 rifle:paar('Bergsport','Die Holzauflage wechselt zum offenen Chassis. Beim Prüfen gleitet der Daumen zum seitlichen Schieber.',
  {optic:'reflex',vorderschaft:'holz',schaft:'precision',support:'bipod',barrel:'precision'},
  {optic:'hybrid',vorderschaft:'sport',schaft:'skeleton',support:'kurz',magazine:'clear',muzzle:'suppressor'},{modern:'match'}),
 fern:paar('Polarlicht','Ein heller Ring am Nachtgehäuse zeigt den Zustand der Leuchte. Beim Auflegen bewegen sich die beiden Füsse.',
  {optic:'holo',vorderschaft:'steg',schaft:'precision',support:'bipod',laser:'on'},
  {optic:'thermal',vorderschaft:'rippen',schaft:'skeleton',support:'bipod',barrel:'heavy',muzzle:'suppressor'},{taktik:'match'}),
 m82:paar('Langfenster','Die Farbmarke am Magazinschacht kennzeichnet die gewählte Sorte. Im taktischen Entwurf ist Matchmunition geladen.',
  {optic:'holo',support:'bipod',vorderschaft:'loch',schaft:'heavy',magazine:'long'},
  {optic:'side',support:'bipod',vorderschaft:'steg',schaft:'precision',barrel:'precision',magazine:'clear'},{taktik:'match'}),
 m95:paar('Heckschloss','Der Ladegriff läuft hinter dem Hauptgriff. Wechselbare Vorderschäfte und die seitliche Leuchte ergänzen die feste Mündungsbremse.',
  {optic:'prism',schaft:'pad',vorderschaft:'rippen',laser:'on'},
  {optic:'side',vorderschaft:'steg',magazine:'clear',barrel:'precision',support:'bipod'},{taktik:'match'}),
 vss:paar('Leise Reihe','Die Dämpfung bleibt integriert. Die blaue Marke am Kasten steht für Unterschall. Vergleiche den Klang am Schiessstand.',
  {optic:'reflex',vorderschaft:'holz',schaft:'thumb',magazine:'long',laser:'on'},
  {optic:'hybrid',vorderschaft:'steg',schaft:'precision',magazine:'clear',support:'kurz'},{modern:'normal',taktik:'subsonic'}),
 wa2000:paar('Nachtfenster','Die zweite Schale ergänzt das Wärmebild. Beim Prüfen laufen die Kontrollleuchten an der Seitenplatte nacheinander auf.',
  {optic:'prism',schaft:'pad',vorderschaft:'holz',laser:'on'},
  {optic:'thermal',magazine:'clear',support:'bipod',barrel:'precision',muzzle:'suppressor'},{taktik:'match'}),
 sg550sn:paar('Alpenblick','Das seitliche Reservevisier ergänzt das lange Glas. Beim Prüfen dreht sich die Brücke zur zweiten Visierlinie.',
  {optic:'holo',vorderschaft:'sport',schaft:'pad',support:'bipod'},
  {optic:'side',vorderschaft:'steg',schaft:'precision',support:'bipod',magazine:'clear',muzzle:'suppressor'},{taktik:'match'}),
 s18:paar('Lastbügel','Die schwere Schale trägt eine verstellbare Rückenauflage. Beim Auflegen schwenken die beiden Stützen nach unten.',
  {optic:'variable',schaft:'pad',vorderschaft:'loch',laser:'on',support:'bipod'},
  {optic:'side',schaft:'precision',vorderschaft:'rippen',support:'bipod',barrel:'heavy',magazine:'long'}),
 aug:paar('Alpenbogen','Der Klappgriff bleibt einzeln wählbar. Im taktischen Gehäuse kann an seine Stelle eines der vier Waffenmodule treten.',
  {optic:'reflex',vorderschaft:'rippen',support:'fold',magazine:'clear'},
  {optic:'hybrid',vorderschaft:'steg',support:'werfer',magazine:'long',muzzle:'suppressor',schaft:'pad'}),
 famas:paar('Bügelwechsel','Die hohe Visierlinie bleibt erhalten. Das Zweibein gibt bei der zweiten Vorlage den Platz für das Schrotmodul frei.',
  {optic:'holo',vorderschaft:'rippen',support:'bipod',magazine:'clear'},
  {optic:'hybrid',vorderschaft:'steg',support:'repetier',magazine:'long',schaft:'brace'}),
 an94:paar('Impulsschiene','Zwei Marken begleiten die kurze Salve. Vor dem offenen Rücklauffenster sitzen wahlweise Handstopp oder Kurzgriff.',
  {optic:'reflex',support:'angled',magazine:'curve',vorderschaft:'rippen',laser:'on'},
  {optic:'hybrid',support:'kurz',magazine:'clear',fireMode:'burst',muzzle:'suppressor'}),
 g11:paar('Dreiklang','Drei Segmente am Oberkanal begleiten die Salve. Zwei getrennte Kontrollpunkte zeigen Licht und Laser an.',
  {optic:'dot',vorderschaft:'rippen',magazine:'clear',laser:'on'},
  {optic:'holo',vorderschaft:'steg',support:'kurz',fireMode:'burst',magazine:'clear',schaft:'pad'}),
 benelli:paar('Wellenprofil','Die Stützhand wechselt von der flachen Auflage an den kurzen Griff. Das lange Rohr bleibt separat wählbar.',
  {optic:'reflex',support:'angled',vorderschaft:'sport',schaft:'telescopic'},
  {optic:'hybrid',support:'kurz',vorderschaft:'rippen',magazine:'long',muzzle:'suppressor'},{taktik:'slug'}),
 spas:paar('Doppelweg','Der Handstopp folgt im Pumpmodus dem beweglichen Schlitten. Im Selbstlademodus bleibt der Kurzgriff vorn.',
  {optic:'reflex',support:'angled',vorderschaft:'holz',fireMode:'pump'},
  {optic:'holo',support:'kurz',vorderschaft:'rippen',magazine:'long',muzzle:'suppressor',schaft:'fold'},{modern:'bird'}),
 striker:paar('Kammerring','Eine offene Rippenhaube lässt die rotierende Trommel sichtbar. Die zweite Variante erhält ein breites Visier.',
  {optic:'dot',schaft:'fold',laser:'on'},
  {optic:'panorama',support:'kurz',barrel:'long',muzzle:'suppressor'},{taktik:'slug'}),
 shockwave:paar('Zugschlaufe','Beim Repetieren schwingt die Schlaufe am Pumpgriff nach. Alternativ lässt sich ein fester Handstopp auswählen.',
  {optic:'reflex',support:'loop',vorderschaft:'holz'},
  {optic:'hybrid',support:'angled',vorderschaft:'rippen',schaft:'draht',muzzle:'suppressor'},{modern:'bird'}),
 sw500:paar('Fünfstern','Fünf farbige Markierungen laufen mit der Trommel. Bei der Inspektion schwenkt die linke Seite ins Blickfeld.',
  {optic:'reflex',grip:'wood',barrel:'long',laser:'on'},
  {optic:'holo',grip:'target',barrel:'heavy',extra:'speedloader',muzzle:'brake'}),
 vp9:paar('Flüsterstück','Die schmale Leuchte sitzt unter der Hülse. Der manuelle Verschluss und die integrierte Dämpfung bleiben erhalten.',
  {optic:'dot',grip:'rubber'},
  {optic:'panorama',grip:'target'},{taktik:'subsonic'})
}
export const ids29e=Object.keys(kits29e)
export const traeger29e=id=>id==='aug'||id==='famas'
const front={
 rifle:'kurz angled',fern:'angled',m82:'kurz',m95:'angled',vss:'kurz angled',sg550sn:'kurz',
 an94:'kurz angled',g11:'kurz angled',benelli:'kurz angled',spas:'kurz angled',striker:'kurz',shockwave:'loop angled'
}
const schulter={rifle:'skeleton',s18:'precision'}
const erweitern=(basis,extra)=>extra?[...new Set([...basis,...extra.split(' ')])]:basis
export const schaefte29e=(id,basis)=>erweitern(basis,schulter[id])
export function teile29e(id,fach,basis,stufe){
 const kit=kits29e[id]
 if(!stufe||!kit)return basis
 switch(fach){
  case 'optic':return erweitern(basis,kit.kitmodern.teile.optic+(stufe===2?' '+(id==='fern'?'hybrid':kit.kittaktik.teile.optic):''))
  case 'support':return erweitern(basis,traeger29e(id)?'kurz angled vertical'+(stufe===2?' werfer repetier automatik flamme':''):front[id])
  case 'grip':return erweitern(basis,['sw500','vp9'].includes(id)?'target skeleton':'steep contour')
  case 'schaft':return schaefte29e(id,basis)
  default:return basis
 }
}
