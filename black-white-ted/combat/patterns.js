// Ausweichrichtung und Trefferraum sind an dasselbe angekündigte Muster gebunden.
const lists=[
  ['stamp','roll','bell'], ['magnet','scrap','crane'], ['lane','tyres','brake'],
  ['parcel','queue','discount'], ['spring','confetti','carousel'], ['scan','baton','gate'],
  ['opener','vacuum','stack'], ['broadcast','dividend','agenda'],
  ['blackout','fanvote','cut'], ['finalVote','live','rerun']
];
// Befehl, Warntext, Distanz, Vorlauf, Grundschaden, Sonderaktion, Streuung, Anzahl Geschosse
export const patterns=Object.fromEntries([
  ['stamp','Stempel · Seite wechseln',3.35,.85,18,'close'],
  ['roll','Rollplattform · ausweichen',7.5,.85,18,'charge'],
  ['bell','Glocke · springen',5.1,.85,18,'ring'],
  ['magnet','Magnet · zurückrollen',6.8,.89,14,'pull'],
  ['scrap','Schrottsalve · Deckung',10,.94,12,'shot',.19,3],
  ['crane','Kranschlag · springen',4.5,1.07,23,'ring'],
  ['lane','Überholspur · ausweichen',8,.8,17,'charge'],
  ['tyres','Reifenregen · zur Seite',11,.86,12,'shot',.36,3],
  ['brake','Vollbremsung · springen',4.1,.78,20,'ring'],
  ['parcel','Expresslieferung · wegrollen',9,.72,12,'shot',.14,3],
  ['queue','Einkaufsstau · ausweichen',6.7,.91,16,'charge'],
  ['discount','Räumungsverkauf · Abstand',4.8,.95,20,'ring'],
  ['spring','Zirkussprung · zur Seite',5.8,.81,17,'leap'],
  ['confetti','Konfetti · durch die Lücke',10,1.1,10,'shot',.35,5],
  ['carousel','Karussell · springen',5.35,.92,19,'ring'],
  ['scan','Scheinwerfer · ausweichen',12,.71,15,'shot',0,1],
  ['baton','Schlagstock · blocken',3.52,.81,19,'close'],
  ['gate','Fallgitter · wegrollen',5,.94,21,'ring'],
  ['opener','Deckel ab · ausweichen',3.7,.72,22,'close'],
  ['vacuum','Ansaugung · Abstand',7.5,.85,15,'pull'],
  ['stack','Dosensturz · zur Seite',9,.88,13,'shot',.22,4],
  ['broadcast','Sendestart · ausweichen',11,.94,11,'shot',.28,3],
  ['dividend','Dividende · blocken',3.53,.73,19,'close'],
  ['agenda','Traktanden · springen',4.42,.94,18,'ring'],
  ['blackout','Sendepause · ausweichen',7,.91,19,'charge'],
  ['fanvote','Publikumswahl · springen',5.05,.94,21,'ring'],
  ['cut','Schnitt · zur Seite',10,.8,12,'shot',.25,5],
  ['finalVote','Abstimmung · zurückrollen',7,.94,16,'pull'],
  ['live','Live-Schaltung · wegrollen',5.3,.87,22,'leap'],
  ['rerun','Wiederholung · springen',5.85,1,24,'ring']
].map(([id,cue,reach,tell,damage,tech,spread=0,count=1])=>[id,{id,cue,reach,tell,damage,tech,spread,count}]));

// Ein neues Eröffnungsmuster nach der Halbzeit. Das bisherige Gegenmittel
// reicht beim erneuten Angriff nicht mehr, die Warnung benennt das neue.
const encore=[
  {...patterns.stamp,id:'ticketBurst',cue:'Billettsalve · seitlich rollen',tech:'shot',reach:9,count:3,spread:.21},
  {...patterns.crane,id:'craneHook',cue:'Kranhaken · zurückrollen',tech:'pull',reach:7.8},
  {...patterns.lane,id:'bridgeLeap',cue:'Brückensprung · zur Seite',tech:'leap',reach:6.25},
  {...patterns.queue,id:'tillPull',cue:'Kassenband · Abstand',tech:'pull',reach:7.75},
  {...patterns.spring,id:'jumpWave',cue:'Trampolinwelle · springen',tech:'ring',reach:5.45},
  {...patterns.baton,id:'clearance',cue:'Räumkommando · zur Seite',tech:'charge',reach:7.1},
  {...patterns.opener,id:'spinBlade',cue:'Drehmesser · springen',tech:'ring',reach:5}
];
export function bossPattern(g,e) {
  if(g.level<7&&e.phase===2){
    const step=(e.attacks-(e.secondStart??e.attacks))%4;
    if(step===0)return encore[g.level];
    return patterns[lists[g.level][3-step]];
  }
  const set=g.level===7?6+e.phase:g.level;
  return patterns[lists[set][e.attacks%3]];
}
export function nextPhase(g,e) {
  const x=e.hp/e.maxHp;
  return g.level===7?(x<=.33?3:x<=.67?2:1):x<=.5?2:1;
}
