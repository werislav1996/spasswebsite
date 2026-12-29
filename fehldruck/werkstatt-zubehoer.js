import {zubehoer142} from './werkstatt-142.js'
import {duesen50} from './teile50.js'
import {zubehoer138} from './werkstatt-138.js'
import {zubehoer136} from './werkstatt-136.js'
// Die zwei Fächer werden unabhängig vom Gehäuse und vom alten Ausbau
// gespeichert. Jedes Modell führt nur die zu seinen Bewegungen passenden Teile.
const teile={
 ...Object.fromEntries(Object.entries({...zubehoer136,...zubehoer138,...zubehoer142}).map(([id,wahl])=>[id,wahl.map(([k,name])=>k+' '+name)])),
 luchs:['sehne Verstärkte Sehne','dampfer Sehnendämpfer'],
 nitro:['halter Patronenhalter','mantel Laufmantel'],
 rsh12:['speedloader Schnelllader','etui Patronenetui'],
 judge:['speedloader Schnelllader','etui Patronenetui'],
 alien:['trichter Wettbewerbstrichter','bruecke Visierbrücke'],
 axe:['spin Grosser Drehhebel','halter Patronenhalter'],
 af2011:['trichter Doppeltrichter','doppelpunkt Zweiter Laser'],
 snake:['fenster Magazinfenster','buegel Schutzbügel'],
 corner:['fenster Magazinmonitor','schirm Kamerablende'],
 compound:['stab Stabilisator','ringe Rollenschutz'],
 tvrocket:['warner Startwarnung','schutz Rohrschutz'],
 sticky:['fenster Restladungsfenster','schutz Laufschutz'],
 throwing:['band Griffschlaufe','scheide Klingenhalter'],
 blade:['band Fangschlaufe','manschette Federmanschette'],
 saw:['warner Tankwarnung','bremse Handschutz'],
 mortar:['fenster Ladeanzeige','schutz Mündungsring'],
 pistol:['trichter Magazintrichter','bruecke Flacher Visieradapter'],
 compact:['boden Bündiger Magazinboden','oese Fangriemenöse'],
 eagle:['bruecke Seitlicher Visierbügel','kappe Griffkappe'],
 g18:['auflage Klappbare Handauflage','modus Feuerwahlanzeige'],
 b93:['griff Griffverbreiterung','kappe Stützenpolster'],
 c96:['etui Patronenetui','schaft Anschlagverlängerung'],
 p08:['bruecke Seitliche Sportbrücke','punkt Seitenpunkt'],
 m1911:['trichter Magazintrichter','bruecke Sportbügel'],
 vp9:['kimme Leuchtkimme','huelle Sandfarbene Hülle'],
 m92:['griff Wechselrücken','trichter Magazinführung'],
 p210:['auflage Handballenauflage','kimme Erhöhte Sportkimme'],
 cop357:['kammer Kontrastkammern','leuchte Leuchtmarken'],
 gyrojet:['haube Visierblende','fenster Restladungsfenster'],
 calico:['buegel Tragebügel','punkt Seitliches Visier'],
 revolver:['halter Schnellladerhalter','kimme Kontrastkimme'],
 sw500:['kappe Gepolsterte Griffkappe','haube Visierhaube'],
 saa:['schaft Karabinerschaft','etui Patronenschlaufen'],
 rhino:['kimme Tiefes Leuchtvisier','halter Schnellladerhalter'],
 lemat:['modus Umschalter mit Leuchtpunkt','kammer Getrennte Vorräte'],
 mp:['licht Leuchtenhandschutz','kappe Schulterkappe'],
 mp5:['mantel Geschlossener SD-Handschutz','kimme Kontrastdiopter'],
 uzi:['platte Klappbare Schulterplatte','schlaufe Textilschlaufe'],
 p90:['lupe Visierlupe','buegel Schutzbügel'],
 vector:['wange Schaftbacke','trichter Magazintrichter'],
 mp7:['punkt Leuchtpunkt','haube Schutzrahmen'],
 bizon:['bruecke Seitliche Optikbrücke','marke Schneckenmarkierung'],
 fmg9:['punkt Versenkbares Mikrovisier','kappe Gelenkpolster'],
 mp9:['platte Schulterkappe','schlaufe Handschlaufe'],
 ppsh:['bruecke Optikschiene','wange Holzschaftwange'],
 thompson:['kimme Leuchtring','schaft Leichter Schubschaft'],
 mp40:['bruecke Flachschiene','lupe Klapplupe'],
 mac10:['platte Ausziehbare Schulterplatte','bruecke Flache Zielbrücke'],
 vz61:['wange Aufsteckwange','haube Klapphaube'],
 carbine:['lupe Schwenkvergrösserer','kimme Klappkimme'],
 sg550:['wange Schaftbacke','marke Koppelmarkierung'],
 akm:['punkt Nahvisier auf Seitenschiene','wange Holzschaftwange'],
 lever:['etui Patronenschlaufen','glas Scout-Optik'],
 scar:['lupe Klapplupe','haube Blendschutz'],
 aug:['buegel Wechselbügel','kimme Leuchtkreuz'],
 famas:['lupe Seitenlupe','platte Schulterkappe'],
 g36c:['bruecke Flachbrücke','punkt Aufgesetztes Nahvisier'],
 stgw57:['punkt Seitenpunkt auf Brücke','wange Schaftbacke'],
 g11:['nacht Nachtvorsatz','fenster Salvenfenster'],
 sks:['wange Abnehmbare Wange','etui Streifenhalter'],
 garand:['punkt Versetzte Nahoptik','wange Schaftbacke'],
 fal:['stuetze Klappauflage','wange Wangenstütze'],
 an94:['steg Kurzschiene','modus Impulsanzeige'],
 stg44:['wange Aufsteckwange','lupe Klapplupe'],
 g3:['stuetze Frontauflage','haube Optikhaube'],
 sg553:['licht Leuchtenhandschutz','wange Klappschaftwange'],
 martini:['punkt Seitliche Sportoptik','etui Schaftetui'],
 tkb059:['salve Dreiergruppen','leuchte Salvenleuchte'],
 fg42:['bruecke Versetzter Optikträger','wange Klappwange'],
 ash12:['steg Modulgehäuse','fenster Heckanzeige'],
 f2000:['haube Optikhaube','steg Modulfront'],
 svd:['wange Abnehmbare Wange','muschel Visiermuschel'],
 m14ebr:['steg Modulschiene','wange Feinverstellung'],
 g28:['nacht Nachtvorsatz','haube Visierblende'],
 sg550sn:['deckel Klappdeckel','wange Wangenauflage'],
 rifle:['etui Schaftetui','glas Ballistisches Absehen'],
 fern:['nacht Nachtvorsatz','wange Hohe Schaftauflage'],
 m82:['fuss Heckstütze','platte Stosskappe'],
 vss:['huelle Olivfarbene Hülle','muschel Gummiaugenmuschel'],
 s18:['haube Visierblende','platte Schulterpolster'],
 k31:['wange Sportwange','etui Streifentasche'],
 wa2000:['muschel Visiermuschel','wange Niedrige Wange'],
 mosin:['punkt Nahpunkt auf Seitenbrücke','etui Schaftetui'],
 m95:['fuss Heckauflage','deckel Klappdeckel'],
 pump:['etui Seitlicher Patronenträger','licht Pumpmanschette'],
 double:['bruecke Visierleiste','kimme Leuchtkorn'],
 rotation:['halter Trommelgriff','marke Farbiger Kastenboden'],
 spas:['etui Patronenhalter','modus Modusschalter'],
 aa12:['fenster Trommelfenster','marke Füllmarke'],
 ksg:['rohre Doppelfenster','modus Sortenmarkierung'],
 w1887:['punkt Reflexbügel','etui Patronenschlaufen'],
 hs10:['licht Lampenreflektor','etui Patronenhalter'],
 benelli:['etui Patronenleiste','wange Schubschaftwange'],
 w1897:['kimme Geschütztes Leuchtkorn','etui Patronenhalter'],
 striker:['kammer Restkammeranzeige','haube Sichtblende'],
 shockwave:['schaft Schulterstütze','schlaufe Pumpschlaufe'],
 six12:['marke Sortenring','mantel Kassettenabdeckung'],
 neostead:['deckel Schwenkhaube','rohre Doppelfenster'],
 lmg:['tasche Gewebegurttasche','platte Schulterbügel'],
 lewis:['punkt Seitenvisier','lupe Klapplupe'],
 chauchat:['punkt Seitliche Mikrooptik','platte Verstärkte Schaftkappe'],
 bren:['bruecke Seitliche Visierbrücke','punkt Schnellwechseloptik'],
 dp27:['bruecke Seitenschiene','wange Gepolsterte Wange'],
 m1918:['wange Schaftbacke','glas Zielglas mit Nahpunkt'],
 rpd:['tasche Textilabdeckung','deckel Visierhaube'],
 gatling:['schlaufe Tragegurt','fenster Restgurtanzeige'],
 m60:['tasche Leichte Gurttasche','fenster Restbandfenster'],
 mg42:['punkt Seitenoptik','platte Wechselpolster'],
 pkm:['tasche Gurtbehälter','wange Aufsteckwange'],
 mg34:['bruecke Seitenbrücke','lupe Klappoptik'],
 m1919:['bruecke Visierbrücke','platte Schulterbügel'],
 mag58:['lupe Visierlupe','tasche Gewebehülle'],
 gl:['kimme Leuchtskala','etui Sortenhalter'],
 rocket:['etui Reservehalter','modus Munitionsanzeige'],
 sechser:['marke Farbiger Wechselring','kammer Kammeranzeige'],
 quad:['haube Instrumentenhaube','warner Leeranzeige mit Ton'],
 xm25:['haube Messblende','fenster Restmunition'],
 gm94:['etui Schaftköcher','marke Sortenzeichen'],
 piat:['fenster Ladezeiger','haube Visierblende'],
 taser:['etui Kartuschenetui','leuchte Reservemarke'],
 bow:['etui Sortenköcher','marke Sehnenmarkierung'],
 flare:['haube Getönte Blende','etui Signalhalter'],
 flamer:['steg Schlauchführung','warner Reserveleuchte'],
 harpoon:['mantel Spulenhaube','fenster Spannungsanzeige'],
 nail:['halter Rollenhalter','auflage Gedämpfte Griffauflage'],
 rivet:['mantel Akustikhaube','griff Dämpfender Belag'],
 bar:['kappe Schlagkappe','griff Rutschfestes Band'],
 shield:['blende Blendstreifen','etui Ersatzmagazinetui']
}
export const faecher33=['zubehoer','beschlag']
export const teile33=Object.fromEntries(Object.entries(teile).map(([id,wahl])=>[id,
 Object.fromEntries(wahl.map((s,j)=>{
  const i=s.indexOf(' '),value=s.slice(0,i),label=s.slice(i+1)
  return [faecher33[j],{value,label}]
 }))]))
export const passt33=(id,c)=>faecher33.every(key=>c[key]==='none'||c[key]===teile33[id]?.[key].value||
 id==='gletscher'&&key==='zubehoer'&&Object.hasOwn(duesen50,c[key])||
 c[key]==='hoch'&&teile33[id]?.[key].value==='wange')
export const einzeln33=(id,k)=>k==='schlaufe'&&['uzi','mp9'].includes(id)||k==='auflage'&&id==='g18'
export const lupe33=g=>(g.zubehoer==='lupe'||g.beschlag==='lupe')&&['iron','holo','reflex','dot','panorama'].includes(g.optic)
export function hinweis33(k,id){
 if(id==='snake'&&k==='fenster')return 'Jedes Fenster zeigt die Füllung seines Magazins. Ein rotes Kreuz markiert einen leeren Schacht.'
 const teil=(zubehoer142[id]??zubehoer138[id]??zubehoer136[id])?.find(([key])=>key===k)
 if(teil)return teil[2]
 if(id==='spas'&&k==='modus')return 'Der Riegel wechselt mit B zwischen Doppelpfeil für Pumpe und Patrone für Halbautomatik.'
 if(id==='an94'&&k==='modus')return 'Ein Strich für Einzel, zwei für Zweiersalve, drei für Automatik. Der Bolzen folgt den Schüssen des Hauptlaufs.'
 if(id==='aa12'&&k==='marke')return 'Der Schieber zeigt den Füllstand jedes Magazins, auch beim Wechsel. Ein rotes Kreuz bedeutet leer.'
 if(id==='aa12'&&k==='fenster')return 'Der Zeiger zeigt die Füllung im Schacht. Ohne eingesetztes Magazin steht er auf Rot.'
 if(id==='ksg'&&k==='rohre')return 'Sieben Plätze je Röhre. Die Farbe jeder Patrone folgt ihrer Sorte.'
 if(id==='ksg'&&k==='modus')return 'Oben Röhre B, unten A. Silber zeigt die Wahl, Messing die bereits zugeführte Patrone.'
 if(id==='six12'&&k==='marke')return 'Farbe und Symbol zeigen die Sorte jeder belegten Kammer. Der Ring dreht mit der Kassette.'
 if(id==='gm94'&&k==='marke')return 'Ein Sortenzeichen je geladener Patrone. Der Messingstrich markiert die nächste.'
 if(id==='rocket'&&k==='modus')return 'Im Ring steht die geladene Sorte. Das kleine Fenster zeigt die gewählte Reserve, solange sie reicht.'
 switch(k){
  case 'speedloader':return 'Schneller Trommelwechsel. Die Belegung folgt der gespeicherten Wahl.'
  case 'sehne':return 'Straffere Sehne für den Bolzenabwurf.'
  case 'dampfer':return 'Dämpft den Sehnenschlag.'
  case 'spin':return 'Der breite Bügel erlaubt eine Drehbewegung beim Repetieren.'
  case 'doppelpunkt':return 'Zweiter Emitter. Für den Strahl Laser oder Kombimodul einschalten.'
  case 'lupe':return 'Mit offener Visierung, Rotpunkt, Reflex, Panorama oder Holo zwischen Nahsicht und 2,5× wechseln.'
  case 'wange':return 'Höhe der Wange separat wählen. Beim Einklappen folgt sie dem Schaft.'
  case 'fenster':case 'salve':case 'rohre':case 'kammer':return 'Die Anzeige folgt der aktuellen Ladung.'
  case 'modus':return 'Zeigt die gewählte Betriebsart bei der Sichtprüfung.'
  case 'licht':return 'Für den Lichtkegel zusätzlich '+(id==='hs10'?'Integrierte Leuchte':'Taschenlampe')+' oder Kombimodul wählen.'
  case 'nacht':return 'Grüne Nachtsicht im Anschlag. Wärmebild behält seinen eigenen Sensor.'
  case 'stuetze':case 'fuss':return 'Ruhiger beim Zielen, langsamer im Anschlag.'
  case 'glas':return 'Absehen mit zusätzlichen Haltemarken im Anschlag.'
  default:return 'Einzeln abnehmbar. Bleibt beim Wechsel des Gehäuses erhalten.'
 }
}
