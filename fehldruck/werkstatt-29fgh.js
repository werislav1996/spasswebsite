import {details32} from './werkstatt-32a.js'
// Zwei Ausbaustufen pro bestehender Modellnummer. Optionales Zubehör bleibt
// separat wählbar. Unterlaufwaffen der sechs Seriengewehre bleiben frei.
function paar(name,text,modern,taktik){
 function stufe(gehaeuse,{load,...teile}){
  return {name,text,teile:{gehaeuse,grip:'struktur',...teile},load}
 }
 return {kitmodern:stufe('kitmodern',modern),kittaktik:stufe('kittaktik',taktik)}
}
function licht(name,text,a,b){
 return paar(name,text,{laser:'light',...a},{laser:'combo',...b})
}
const f={
 svd:licht('Birkensteg','Vom Holzschaft mit Zweibein zum offenen Chassis mit Handstopp. Beide Entwürfe wählen Matchmunition.',
  {optic:'dot',vorderschaft:'holz',support:'bipod',load:'match'},
  {optic:'hybrid',vorderschaft:'steg',support:'angled',schaft:'skeleton',magazine:'clear',barrel:'precision',load:'match'}),
 m14ebr:licht('Fernwechsel','Die Stütze wechselt von der beweglichen Ausführung zur Präzisionsauflage. Das Hybridvisier bietet zwei Ansichten.',
  {optic:'dot',vorderschaft:'rippen',support:'kurz',magazine:'long'},
  {optic:'hybrid',vorderschaft:'sport',schaft:'precision',support:'bipod',barrel:'precision',muzzle:'suppressor',load:'match'}),
 gl:licht('Kipplampe','Die Leuchte folgt dem kippenden Vorderteil. Im zweiten Aufbau ergänzt ein Kombimodul den Klappschaft.',
  {optic:'reflex',extra:'holder',grip:'wood',load:'signal'},
  {optic:'holo',schaft:'fold',extra:'holder',load:'smoke'}),
 sechser:licht('Sechserblick','Der Wechselring bleibt beim Öffnen an der Trommel. Im zweiten Entwurf wechselt die Hand an einen Handstopp.',
  {optic:'dot',extra:'spare',support:'vertical',load:'flash'},
  {optic:'holo',extra:'spare',support:'angled',schaft:'skeleton',load:'smoke'}),
 akm:licht('Holz und Stahl','Der Holzvorderschaft weicht einem offenen Steg mit Wärmebildoptik. Griff und Waffenmodul teilen sich den Platz.',
  {optic:'hybrid',vorderschaft:'holz',grip:'wood',magazine:'curve',support:'angled'},
  {optic:'thermal',vorderschaft:'steg',schaft:'skeleton',support:'werfer',magazine:'clear',muzzle:'suppressor'}),
 sg550:licht('Stand und Nacht','Die Sportausführung steht auf einem Zweibein. Die Nachtausführung trägt das Schrotmodul und eine beleuchtete Seitenplatte.',
  {optic:'reflex',vorderschaft:'sport',support:'bipod',barrel:'precision',magazine:'clear',load:'match'},
  {optic:'thermal',vorderschaft:'steg',support:'repetier',schaft:'fold',magazine:'coupled',muzzle:'suppressor'}),
 mag58:licht('Gurtsteg','Der erste Entwurf kombiniert Zweibein und Lochmantel. Die zweite Schale trägt einen Kurzgriff und die grosse Gurttasche.',
  {optic:'reflex',vorderschaft:'loch',magazine:'light',schaft:'wood',load:'tracer'},
  {optic:'hybrid',vorderschaft:'rippen',magazine:'long',support:'kurz',muzzle:'suppressor',load:'tracer'}),
 m60:licht('M60E4 / E6','Zwei Spielvarianten nach M60E4 und M60E6. Gurtdeckel und Tasche bewegen sich beim Laden mit.',
  {optic:'holo',support:'vertical',vorderschaft:'rippen',magazine:'long',load:'tracer'},
  {optic:'hybrid',support:'kurz',vorderschaft:'steg',schaft:'skeleton',magazine:'drum',load:'tracer'}),
 lmg:licht('Minimi Para','Eine kurze Para-Schale mit Einschubschaft und ein schwerer Aufbau mit Hybridvisier und Zweibein.',
  {optic:'reflex',schaft:'telescopic',barrel:'short',support:'vertical',vorderschaft:'loch'},
  {optic:'hybrid',vorderschaft:'steg',support:'bipod',magazine:'long',barrel:'heavy',load:'tracer'}),
 mp5:licht('A3 / SD','Der kurze A3-Aufbau erhält eine Reflexoptik. Die SD-Variante umhüllt den Dämpfer und hat ein eigenes Klangprofil.',
  {optic:'reflex',vorderschaft:'rippen',schaft:'telescopic',support:'kurz',barrel:'short'},
  {optic:'prism',vorderschaft:'steg',schaft:'telescopic',support:'angled',magazine:'clear',muzzle:'suppressor',load:'subsonic'}),
 uzi:licht('Doppelglas','Die durchsichtigen Magazine zeigen je Hand den eigenen Vorrat. Die Optik ist bei Akimbo inaktiv.',
  {optic:'reflex',magazine:'clear',support:'angled',vorderschaft:'rippen'},
  {optic:'prism',magazine:'clear',akimbo:true,barrel:'short',muzzle:'suppressor',schaft:'none'}),
 bizon:licht('Schneckenbügel','Eine seitliche Handauflage lässt das Schneckenmagazin frei. Die zweite Ausführung bekommt ein Hybridvisier.',
  {optic:'reflex',support:'angled',vorderschaft:'holz'},
  {optic:'hybrid',support:'angled',vorderschaft:'loch',magazine:'long',schaft:'skeleton',muzzle:'suppressor'}),
 ksg:licht('Röhrenwahl','Der Kurzgriff bewegt sich mit dem Schlitten. Die Vorwahl während der Pumpbewegung rastet erst am Ende ein.',
  {optic:'reflex',support:'kurz',vorderschaft:'holz',load:'bird'},
  {optic:'hybrid',support:'kurz',vorderschaft:'rippen',schaft:'pad',muzzle:'suppressor',load:'slug'}),
 six12:licht('Kassettenblick','Die Wechselkassette bleibt wahlweise geschlossen oder erhält eine transparente Hülle mit Blick auf die Belegung.',
  {optic:'reflex',vorderschaft:'rippen',load:'bird'},
  {optic:'hybrid',extra:'clear',vorderschaft:'rippen',schaft:'pad',muzzle:'suppressor',load:'slug'}),
 rotation:licht('Kastenwechsel','Durchsichtiger Achterkasten oder grosse Trommel. Das Hybridvisier sitzt über der zweiten Schale.',
  {optic:'reflex',vorderschaft:'rippen',magazine:'clear',support:'kurz',load:'bird'},
  {optic:'hybrid',vorderschaft:'steg',magazine:'long',support:'vertical',schaft:'fold',muzzle:'suppressor',load:'slug'}),
 aa12:licht('Klappwange','Die neue Schulterstütze lässt sich einklappen. Der Handstopp hält den Bereich vor dem Magazin frei.',
  {optic:'reflex',schaft:'fold',support:'angled',magazine:'clear',vorderschaft:'rippen'},
  {optic:'hybrid',schaft:'fold',support:'angled',magazine:'twin',vorderschaft:'steg',muzzle:'suppressor',load:'slug'})
}
const g={
 pistol:licht('Sportbrücke','Die P226 erhält Matchmunition und einen eigenen Rahmen für die Optik. Der Schlitten bewegt sich darunter.',
  {optic:'reflex',slide:'match',load:'match'},
  {optic:'holo',slide:'tactical',magazine:'long',muzzle:'suppressor',load:'subsonic'}),
 compact:licht('Flachfenster','Ein flacher Visierrahmen und eine kompakte Leuchtenfassung halten die Oberseite der P229 frei.',
  {optic:'reflex',slide:'light',barrel:'short'},
  {optic:'holo',slide:'stainless',magazine:'long',muzzle:'suppressor',load:'subsonic'}),
 eagle:licht('Stahlkante','Die breite Oberseite wechselt von gebürstetem Dunkelstahl zu einem hellen satinierten Abschluss.',
  {optic:'reflex',slide:'heavy',grip:'chrome'},
  {optic:'holo',slide:'stainless',barrel:'heavy',magazine:'long',muzzle:'brake'}),
 g18:licht('Schalterfenster','Die erste Schale zeigt den Modus der Glock 18. Im zweiten Entwurf lässt sich die kleine Schulterstütze wegklappen.',
  {optic:'reflex',slide:'match',fireMode:'single'},
  {optic:'holo',slide:'tactical',fireMode:'auto',magazine:'extra',schaft:'fold',muzzle:'suppressor'}),
 b93:licht('Dreierstütze','Die gepolsterte Drahtstütze ergänzt den Klappgriff. Die Schale lässt den Blick auf den Wahlschalter frei.',
  {optic:'reflex',support:'fold',slide:'match'},
  {optic:'holo',support:'fold',slide:'stainless',fireMode:'burst',schaft:'wire',magazine:'long'}),
 m92:licht('Sport / M9A3','Der offene Sportschlitten und die sandfarbene Ausführung nach dem Vorbild der M9A3 teilen sich die Griffaufnahme.',
  {optic:'panorama',slide:'match',load:'match'},
  {optic:'holo',slide:'tactical',magazine:'long',muzzle:'suppressor',load:'subsonic'}),
 rhino:licht('Tiefrahmen','Zwei unterschiedlich lange Verkleidungen folgen der tiefen Laufachse. Die Trommel kann seitlich ausschwenken.',
  {optic:'panorama',grip:'target',load:'match'},
  {optic:'holo',extra:'speedloader',grip:'struktur',load:'match'}),
 mp:licht('Leiser Wechsel','Das erste Gehäuse hat einen offenen Visierrahmen. Die zweite Ausführung kombiniert Hybridoptik und Unterschall.',
  {optic:'reflex',support:'vertical',magazine:'long',vorderschaft:'rippen'},
  {optic:'hybrid',vorderschaft:'steg',support:'kurz',magazine:'clear',muzzle:'suppressor',load:'subsonic'}),
 p90:licht('P90 TR','Der neue Visierträger lässt den oberen Magazinschacht frei. Die Schutzblende begleitet den Wechsel.',
  {optic:'prism',vorderschaft:'rippen',magazine:'clear'},
  {optic:'hybrid',vorderschaft:'steg',magazine:'clear',schaft:'pad',muzzle:'suppressor'}),
 vector:licht('Impulswange','Zwei Seitenplatten umgeben die bewegliche Masse. Der zweite Entwurf nutzt Doppelschuss und Hybridoptik.',
  {optic:'reflex',vorderschaft:'rippen',support:'angled',magazine:'long'},
  {optic:'hybrid',vorderschaft:'steg',support:'kurz',magazine:'clear',fireMode:'burst',muzzle:'suppressor'}),
 mp7:licht('Wechselfront','Neben dem Klappgriff steht ein kurzer Stützgriff zur Wahl. Beim Wechsel zum Paar bleibt die Front frei.',
  {optic:'reflex',support:'fold',magazine:'long'},
  {optic:'hybrid',support:'kurz',magazine:'extra',muzzle:'suppressor',vorderschaft:'steg'}),
 fmg9:licht('Faltfenster','Das Visierfenster der Faltschale bewegt sich beim Prüfen mit dem Gehäuse.',
  {optic:'reflex',schaft:'fold',magazine:'long'},
  {optic:'holo',schaft:'fold',muzzle:'suppressor',magazine:'stick'}),
 mp9:licht('MP9-N','Ein schmaler Bügel und zwei unterschiedliche Frontgriffe ergänzen die kompakte Klappstütze.',
  {optic:'reflex',support:'angled',magazine:'long'},
  {optic:'hybrid',support:'kurz',vorderschaft:'steg',muzzle:'suppressor',magazine:'stick'}),
 carbine:licht('Wechsellänge','Ein kurzer Sporthandschutz mit Zweibein und ein langer Gitteraufbau mit Automatikschrot nutzen die vorhandene Schiene.',
  {optic:'reflex',vorderschaft:'sport',support:'bipod',barrel:'precision',magazine:'clear'},
  {optic:'hybrid',vorderschaft:'steg',support:'automatik',magazine:'long',muzzle:'suppressor'}),
 scar:licht('Kurz / SCAR 20','Zwei unterschiedliche Schaftauflagen für den kurzen Aufbau und den langen Präzisionsentwurf mit Matchmunition.',
  {optic:'reflex',barrel:'short',schaft:'fold',support:'kurz'},
  {optic:'variable',barrel:'precision',schaft:'precision',support:'bipod',vorderschaft:'sport',magazine:'clear',load:'match'}),
 g36c:licht('Brückenschutz','Eine erhöhte Brücke schützt das Prisma. Im zweiten Aufbau trägt sie die Wärmebildoptik.',
  {optic:'prism',support:'angled',vorderschaft:'rippen',magazine:'coupled'},
  {optic:'thermal',support:'werfer',vorderschaft:'steg',magazine:'clear',muzzle:'suppressor'}),
 sg553:licht('Seitenschwenk','Die kurze Schweizer Ausführung bekommt ein seitliches Mikrovisier. Die Schulterstütze bleibt beweglich.',
  {optic:'reflex',vorderschaft:'sport',schaft:'telescopic',support:'kurz'},
  {optic:'side',vorderschaft:'steg',schaft:'fold',support:'flamme',magazine:'clear',load:'tracer'}),
 g28:licht('Patrouille','Der schlanke Aufbau trägt ein Hybridvisier. Die Sportvariante erhält eine erhöhte Auflage und eine seitliche Optik.',
  {optic:'hybrid',support:'kurz',schaft:'telescopic',magazine:'clear'},
  {optic:'side',support:'bipod',schaft:'precision',barrel:'precision',vorderschaft:'sport',load:'match'})
}
const h={
 bow:paar('Sehnenlicht','Ein beleuchtetes Sichtfenster und die Arbeitsleuchte ergänzen den Köcher. Die zweite Variante zeigt die Kassette beim Spannen.',
  {optic:'reflex',laser:'light',extra:'quiver',load:'marker'},
  {optic:'scope',laser:'light',magazine:'cassette',load:'fire'}),
 taser:paar('Trainingslicht','Zwei Trainingsschalen verbinden die Kartuschenprüfung mit einem beleuchteten Bedienfeld.',
  {optic:'twin',laser:'light',extra:'holder'},
  {optic:'twin',laser:'light',extra:'charge',grip:'insulated'}),
 gatling:paar('Rotorpult','Die Konsole zeigt beim Hochlaufen und Auslaufen den Zustand des Rotors. Zum zweiten Gestell gehört der Rucksack.',
  {optic:'dot',extra:'cooling',grip:'wide'},
  {optic:'reflex',extra:'frame',magazine:'pack'}),
 rocket:paar('Rohrblende','Die Holzverkleidung und die dunkle Schutzblende lassen den Ladezustand des Werfers erkennen.',
  {optic:'ladder',extra:'holder',schaft:'factory',load:'smoke'},
  {optic:'scope',schaft:'pad',support:'vertical',load:'armor'}),
 flare:paar('Rettungslicht','Die Arbeitsleuchte ergänzt die Signalmarken. In der Rettungsausführung trägt der Griff ein Leuchtband.',
  {optic:'ladder',laser:'light',extra:'holder',load:'smoke'},
  {optic:'dot',laser:'light',extra:'glow',load:'signal'}),
 quad:paar('Vier Fahnen','Die Prüfklappe gibt den Blick auf die vier Rohrmarken frei. Die Anzeige folgt den belegten Rohren.',
  {optic:'frame',extra:'gauge',schaft:'pad',load:'smoke'},
  {optic:'thermal',extra:'gauge',grip:'carry',load:'emp'}),
 xm25:paar('Messlicht','Eine Arbeitsleuchte und eine kontrastreiche Anzeige ergänzen die beiden vorhandenen Optiken.',
  {optic:'scope',laser:'light',vorderschaft:'rippen',magazine:'long',load:'smoke'},
  {optic:'thermal',laser:'light',vorderschaft:'steg',schaft:'pad',load:'flash'}),
 nail:licht('Kassettenlicht','Die separate Leuchte lässt sich mit der Klarsichtkassette kombinieren. Beim Prüfen ist die Nagelschiene sichtbar.',
  {optic:'dot',support:'guard',extra:'clear',load:'marker'},
  {optic:'panorama',support:'guard',extra:'clear',magazine:'long',load:'impulse'}),
 rivet:paar('Arbeitsfenster','Das Arbeitslicht bleibt bei Druckprüfung und Haubenwechsel montiert. Die zweite Haube lässt die Bewegung erkennen.',
  {optic:'dot',laser:'light',extra:'gauge',support:'vertical',load:'signal'},
  {optic:'prism',laser:'light',extra:'cover',support:'bipod',magazine:'extra',load:'heavy'}),
 flamer:paar('Tankwache','Eine geschützte Füllskala und eine Bereitschaftsanzeige begleiten den Tankwechsel.',
  {optic:'screen',extra:'insulation',magazine:'light'},
  {optic:'screen',extra:'frame',magazine:'long',support:'vertical'}),
 bar:paar('Bauhof','Die Schlaufe begleitet den Griffwechsel. Im zweiten Profil trägt das Ende eine Schutzkappe.',
  {grip:'leather',extra:'guard'},
  {grip:'doublegrip',extra:'glow'}),
 shield:paar('Sichtschutz','Die Leuchte sitzt am Schild und kann gleichzeitig mit dem breiten Fenster genutzt werden. Die Pistole bleibt separat wählbar.',
  {laser:'light',extra:'guard',slide:'light'},
  {laser:'light',extra:'window',carrier:'strap',optic:'dot',magazine:'long',slide:'tactical'}),
 harpoon:paar('Bojenlicht','Die beleuchtete Rolle bewegt sich mit dem Seil. Der zweite Entwurf ergänzt eine seitliche Führung.',
  {optic:'ring',laser:'light',support:'loop',extra:'spare',load:'buoy'},
  {optic:'panorama',laser:'light',support:'reel',extra:'cable',load:'reel'})
}
export const ids29f=Object.keys(f),ids29g=Object.keys(g),ids29h=Object.keys(h)
export const kits29fgh={...f,...g,...h}
for(const [id,detail] of Object.entries(details32)){
 const kit=kits29fgh[id].kittaktik
 kit.teile.detail='plus'
 kit.text+=' '+detail.options.at(-1).hint
}
export const arbeitslicht=id=>['bow','taser','flare','xm25','rivet','shield','harpoon'].includes(id)
const front={svd:'angled',m14ebr:'kurz',sechser:'angled',sg550:'bipod',mag58:'kurz',m60:'kurz',bizon:'angled',ksg:'kurz',aa12:'angled',mp7:'kurz',mp9:'angled kurz',carbine:'bipod'}
const schulter={aa12:'fold',lmg:'telescopic',g18:'fold'}
const ergaenze=(basis,weiter)=>weiter?[...new Set([...basis,...weiter.split(' ')])]:basis
export const schaefte29fgh=(id,basis)=>ergaenze(basis,schulter[id])
export function teile29fgh(id,fach,basis,stufe){
 const kit=kits29fgh[id]
 if(!stufe||!kit)return basis
 switch(fach){
  case 'optic':return [...new Set([...basis,kit.kitmodern.teile.optic,stufe===2&&kit.kittaktik.teile.optic].filter(Boolean))]
  case 'support':return ergaenze(basis,front[id])
  case 'schaft':return schaefte29fgh(id,basis)
  default:return basis
 }
}
