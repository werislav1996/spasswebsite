// Explicit, permanent Rex IDs. Insertion order is deliberately irrelevant.
(function(root){
'use strict';
const families=['Pistolen','Maschinenpistolen','Sturmgewehre','Schrotflinten','LMGs','Wunderwaffen','Superwaffen','Scharfschützengewehre'];
const stages=['Serie','Goldkopie','Polarlicht','Premiere'];
const upgradePrices=[4000,7500,12000],cycleTime=2.65;
const tierColors=['#cbdce2','#ffd578','#73f7ee','#ef89ff'];

const boxPrice=950,counterPrice=450;
const gear=[];
function register(id,model,row,handling,reloadPhase,upgrades,rules={}){
  if(!Number.isSafeInteger(id)||id<0||gear[id])throw Error('Rex ID '+id);
  const [name,cost,cap,stock,interval,damage,better,color,kind,description,flags={}]=row;
  const [base,move,bump,max,recover,focus,range=34,near=34,pellets=1,load=1.15,burst=0]=handling;
  const wall=!!rules.wall,classic=!!model,wonder=!classic&&kind===5;
  const family=classic?kind:wonder?5:6;
  const source=wall?'wall':'box';
  gear[id]={id,name,model,classic,family,source,wonder,rare:!!flags.rare,starter:!!flags.starter,
    cost:wall?cost:0,refill:wall?cost/2:counterPrice,cap,stock,interval,damage,better,color,description,
    base,move,bump,max,recover,focus,range,near,pellets,load,burst,reloadPhase,upgrades,
    reticle:pellets>1?'ring':id===15||id===17?'halo':'cross',
    speed:classic?[1,1.075,1,.97,.86,1,1,.91][family]:1,...rules};
}
// Model, economy & shot, spread & timing, five-beat pose exponent, press effects.
register(0,null,['REX 1917',0,16,80,.23,39,'Martin & Ted','#efce91',0,'Jeder zweite Treffer schickt einen Funken zum nächsten Gast.'],
  [.014,.032,.021,.108,.17,.51],.91,['Duo · Funken bei jedem Treffer','Funke erreicht drei Gäste','Jeder 3. Treffer verbindet bis zu sechs']);
register(1,null,['Popcorn-Popper',0,9,72,1.10,180,'Karamellsturm','#ffbd4e',3,'Langsame Maiskugel. Platzt beim ersten Kontakt in einer Popcornwolke.'],
  [.018,.04,.033,.13,.32,.55],1.03,['Grössere Popcornwolke','Grössere Wolke · schnellerer Takt','Riesige Popcornwolke']);
register(2,null,['Ticketknipser',0,32,192,.103,26,'Goldabo','#fa7663',1,'Jedes fünfte Ticket verursacht 50 % mehr Schaden.'],
  [.029,.04,.013,.115,.16,.58],.78,['Jedes 5. Ticket zählt doppelt','Doppelwert bei jedem 4. Ticket','Doppelwert bei jedem 3. Ticket']);
register(3,null,['Filmspuler',0,46,230,.119,35,'Rückspule','#d89cff',2,'Filmstreifen treffen zwei Gäste hintereinander.'],
  [.016,.032,.012,.083,.14,.46],1.21,['Lichtbögen hinter der Reihe','Filmstreifen trifft drei Gäste','Filmstreifen trifft vier Gäste']);
register(4,null,['Frostlicht',0,22,154,.17,68,'Gletscherstern','#8ddfff',2,'Bremst die Untoten mit eisigem Licht.'],
  [.009,.033,.015,.07,.22,.45],1.08,['Frost springt über','Vier Sekunden Kälte','Frostwelle um den Treffer']);
register(5,null,['Bassbox',0,10,90,.56,132,'Echo','#ff9b42',3,'Ein tiefer Akkord erfasst mehrere Gäste gleichzeitig.'],
  [.15,.052,.05,.25,.29,.8,16],.91,['Verstärkter Bass','Breiterer Schallkegel','Schallwelle trifft bis zu acht']);
register(6,null,['Minzmond',0,12,72,.42,126,'Doppelmond','#74ffb8',2,'Ein duftender Mond lockt die Untoten an.'],
  [.022,.03,.018,.09,.2,.56],1.18,['Grösserer Lockradius','Lockruf dauert 5,5 Sekunden','Lockruf dauert 7 Sekunden']);
register(7,null,['Projektor 13',0,10,70,.69,187,'Director’s Cut','#f1d8ff',4,'Blendet eine Gruppe in Zeitlupe aus.'],
  [.025,.042,.025,.14,.22,.61],1.28,['Drei Sekunden Zeitlupe','Vier Sekunden Zeitlupe','Sieben Sekunden Zeitlupe']);
register(8,null,['Pfotenblitz',0,18,108,.19,43,'Sternenblitz','#9defff',0,'Ein Funke springt zum nächsten Gast.'],
  [.013,.04,.02,.09,.21,.52],.76,['Funke trifft zwei Nachbarn','Funke trifft drei Nachbarn','Vier Funken mit mehr Reichweite']);
register(9,null,['Schattenkuss',0,8,64,.41,112,'Mitternacht','#f999cb',0,'Ein Schatten wiederholt jeden Treffer kurz darauf.'],
  [.01,.028,.024,.1,.24,.43],1.14,['Schnelleres Schattenecho','Echo nach 0,19 Sekunden','Zweites Schattenecho']);
register(10,null,['Neonfalter',0,38,228,.08,24,'Lichtermeer','#99f42d',1,'Laser-MP · Jeder sechste Impuls weckt einen Lichtschwarm.'],
  [.008,.024,.006,.06,.12,.42],.88,['Roter Laser · stärkerer Schwarm','Schwarm bei jedem 5. Impuls','Schwarm bei jedem 4. Impuls']);
register(11,null,['Blitzbillett',0,24,168,.126,37,'Freifahrt','#ffb641',1,'Blitze springen zwischen dicht stehenden Gästen.'],
  [.017,.038,.013,.1,.18,.47],1.07,['Vier zusätzliche Lichtbögen','Fünf zusätzliche Lichtbögen','Acht zusätzliche Lichtbögen']);
register(12,null,['Nordstern',0,14,112,.32,108,'Sternbild','#769dff',2,'Ein Stern durchquert bis zu vier Gäste in einer Reihe.'],
  [.004,.02,.02,.055,.26,.34],1.25,['Stern trifft fünf Gäste','Schnellere Sternfolge','Stern trifft sechs Gäste']);
register(13,null,['Donnerglocke',0,7,56,.66,201,'Mitternachtschor','#fa954b',4,'Ein Glockenschlag betäubt die erste Reihe.'],
  [.029,.046,.05,.132,.37,.7],1.26,['Grösserer Schallradius','Längere Betäubung','Betäubt für 2,3 Sekunden']);
register(14,null,['Teds Katzenstrahl',0,10,60,.53,85,'Neun Leben','#7affd6',5,'Verwandelt die Untoten kurz in harmlose Katzen.',{rare:true}],
  [.021,.032,.034,.12,.27,.64],1.12,['Bis zu fünf Katzen','Bis zu sechs Katzen','Acht Sekunden Verwandlung']);
register(15,null,['Dianas Mittelfinger',0,8,48,.69,167,'Freie Fahrt','#f7609a',5,'Stösst nahe Gegner mit einer kreisförmigen Druckwelle zurück.',{rare:true}],
  [0,0,0,0,.1,1],.91,['Grössere Druckwelle','Mehr Reichweite und Tempo','Stärkerer Rückstoss der Gäste']);
register(16,null,['Martins Burgerkanone',0,9,54,.72,92,'Doppelburger','#ffc652',5,'Fliegende Burger locken die Horde an und platzen dann.',{rare:true}],
  [.024,.044,.03,.127,.33,.56],1.31,['Köder bleibt länger','Lockradius wächst auf 10 m','Lockradius wächst auf 12 m']);
register(17,null,['Laras Geisterprojektor',0,6,48,.85,116,'Doppelbelichtung','#b58aff',5,'Ruft ein kämpfendes Geisterbild herbei.',{rare:true}],
  [0,0,0,0,.1,1],1.08,['Geist bleibt sechs Sekunden','Zwei Geister gleichzeitig','Geister bleiben elf Sekunden']);
register(18,'M1911',['Colt',0,16,80,.23,39,'Silberstreif','#ead7ac',0,'Letzter Schuss im Magazin ×3. Die Gratispistole regeneriert Reserve.',{starter:true}],
  [.011,.035,.019,.105,.17,.45],.91,['Letzter Schuss ×4','Schnellere Folge · letzter ×4','Ruhiger Auftakt · letzter ×5'],{wall:true});
register(19,'SPAS-12',['Kurzlauf',450,6,48,.55,127,'Abendrot','#e7ac79',3,'Stoppt Gäste aus der Nähe. Bis 12 m, mit breitem Fächer.'],
  [.165,.063,.078,.29,.36,.77,12,4,12,1.58],1.16,['Längerer Stopp im Nahbereich','Schnellere Schrotfolge','Explosivmunition'],{wall:true,shells:true,cycle:[.185,.325]});
register(20,'Desert Eagle',['Loge',650,10,80,.36,76,'Empore','#efe1cb',0,'Ein Schuss pro Tastendruck. Ab Polarlicht automatisch.'],
  [.009,.04,.036,.125,.24,.44,34,34,1,1.29],.95,['Jeder 2. Treffer verstärkt','Automatik','Auto · jeder 4. Treffer explodiert'],{wall:true});
register(21,'MP5K',['Express',450,32,192,.091,24,'Nachtzug','#b1d3d4',1,'Wird mit jedem Schuss in der Serie schneller.'],
  [.03,.05,.016,.15,.15,.53,29,29,1,1.34],.76,['Schneller auf Höchsttempo','25 % schneller','Drei ruhige Schüsse nach dem Laden'],{wall:true});
register(22,'UMP45',['Transit',900,30,180,.097,35,'Durchfahrt','#9bc5ba',1,'Zwei Treffer einer Folge zünden einen Lichtbogen.'],
  [.021,.042,.018,.118,.18,.5,31,31,1,1.42,2],.89,['Längerer Lichtbogen','Zweiter Stromsprung','Kürzere Pause · drei Stromsprünge'],{wall:true});
register(23,'M4A1',['Werk 1',1100,30,210,.123,49,'Meisterstück','#e5c390',2,'Bis zu drei Treffer in Folge verengen das Kreuz. Ein Fehlschuss beendet die Serie.'],
  [.012,.038,.012,.096,.14,.42,34,34,1,1.52],1.12,['Vier Präzisionsstufen','Fünf Präzisionsstufen','Kreuz schliesst schneller'],{wall:true});
register(24,'Vector',['Sprint',1250,24,192,.065,29,'Hundertstel','#e1ae8a',1,'Beim Feuern bewegst du dich 12 % schneller.'],
  [.033,.044,.013,.16,.15,.59,26,26,1,1.21],.89,['16 % mehr Lauftempo','20 % mehr Lauftempo','24 % mehr Lauftempo · höherer Takt'],{wall:true});
register(25,'M16A4',['Takt 3',1100,33,198,.084,51,'Dreiklang','#8fc3ca',2,'Dreierfolge. Jeder dritte Treffer löst einen Druckimpuls aus.'],
  [.014,.033,.01,.09,.16,.46,34,34,1,1.63,3],1.06,['Grösserer Druckimpuls','Stärkerer Druckimpuls','Schnellere Folgen · grosse Welle'],{wall:true});
register(26,'RPD',['Guss',1450,70,280,.147,59,'Eisenwerk','#a9bba3',4,'Glüht bei Dauerfeuer. Volle Glut bringt 15 % mehr Schaden.'],
  [.023,.059,.014,.137,.24,.57,34,34,1,2.18],1.27,['Glut bringt 20 % mehr Schaden','Glut bringt 25 % mehr Schaden','30 % Glutbonus · ruhigere Serie'],{wall:true,lid:true});
register(27,'M1014',['Parkett',1500,8,64,.25,159,'Orchester','#dcc498',3,'Der zweite Fächer schiebt nahe Gäste zurück. Bis 17 m.'],
  [.105,.051,.067,.217,.33,.72,17,6,14,1.86,2],1.31,['Breitere zweite Welle','Stärkerer Schub','Engerer zweiter Fächer · grosse Welle'],{wall:true,shells:true});
register(28,'FAL',['Fokus',1800,24,168,.185,88,'Nahaufnahme','#b8cfda',2,'Kopftreffer geben einen Schuss ins Magazin zurück.'],
  [.005,.029,.014,.07,.145,.32,34,34,1,1.56],1.05,['Kopftreffer gibt auch Reserve','Mehr Reserve pro Kopftreffer','Treffer beruhigt das Kreuz'],{wall:true});
register(29,'M240',['Gipfel',2200,96,384,.115,56,'Viertausender','#dca583',4,'Jeder Abschuss zieht bis zu drei Schüsse aus der Reserve ins Magazin.'],
  [.019,.061,.017,.143,.27,.55,34,34,1,2.46],1.19,['Vier aus der Reserve je Abschuss','Fünf aus der Reserve je Abschuss','Sechs nachfüllen · fünf Reserve dazu'],{wall:true,lid:true});

// The second reel uses the same capacities and counter as other box draws.
function reel(id,name,family,better,color,stats,handling,phase,effects,rules={}){
  register(id,name,[name,0,...stats,better,color,family,effects[0]],handling,phase,effects.slice(1),rules);
}
reel(30,'USP .45',0,'Schalldicht','#89d1ba',[12,108,.205,56],[.008,.025,.023,.098,.16,.42,31,31,1,1.06],.87,
  ['Präzise Einzelaktion. Kopfschuss-Abschüsse geben 5 P extra.','10 P Präzisionsbonus','15 P Präzisionsbonus','20 P und zwei Schuss Reserve pro Kopf-Abschuss'],{semi:true});
reel(31,'M9',0,'Platzanweiser','#ebb371',[15,135,.153,41],[.013,.032,.016,.095,.14,.52,32,32,1,.98],.96,
  ['Flinker Halbautomat. Der erste Schuss nach einer Pause trifft härter.','Auftakt +40 % nach 0,5 s','Auftakt +60 % nach 0,5 s','Doppelter Auftakt durch zwei Gäste'],{semi:true});
reel(32,'Glock 18',0,'Stromausfall','#ceaeef',[18,198,.072,27],[.029,.049,.024,.17,.22,.55,23,23,1,1.16],.79,
  ['Automatik für enge Gänge. Jeder sechste Treffer bremst.','Bremse bei jedem fünften Treffer','Jeder vierte Treffer kühlt ab','Jeder dritte Treffer erzeugt ein Eisfeld']);
reel(33,'P90',1,'Panorama','#b8e878',[50,250,.081,29],[.019,.033,.012,.104,.15,.49,30,30,1,1.81],1.26,
  ['Langes Feuer. Jede zehnte Patrone trifft zwei Gäste.','Durchschlag bei jeder achten Patrone','Jede sechste trifft zwei','Jede fünfte trifft vier']);
reel(34,'Mini-Uzi',1,'Platzregen','#fcc870',[25,200,.061,23],[.036,.05,.018,.173,.19,.64,22,22,1,1.19],.72,
  ['Sehr schnell. Die letzten drei Schüsse sind verstärkt.','Vier Schüsse mit +35 %','Fünf Schüsse mit +45 %','Sechs mit +55 %, Finale mit Druckwelle']);
reel(35,'SCAR-H',2,'Sitzblock','#d7bd87',[20,160,.149,68],[.012,.046,.021,.123,.2,.4,37,37,1,1.79],1.14,
  ['Schwerer Antritt. +10 % gegen Premierenbosse.','+15 % gegen Bosse','+20 % gegen Bosse','+25 % gegen Bosse, jeder dritte Treffer durchschlägt']);
reel(36,'ACR',2,'Bildstabilisator','#adcaba',[30,180,.111,43],[.009,.027,.007,.076,.13,.38,35,35,1,1.44],1.03,
  ['Ruhige Serie. Vier Treffer beruhigen das Visier.','Stabil nach drei Treffern','Stabil nach zwei Treffern','Jeder zweite Treffer setzt einen Lichtbogen frei']);
reel(37,'FAMAS',2,'Kurzfilm','#a6bdf9',[30,210,.069,42],[.017,.044,.012,.095,.17,.48,33,33,1,1.78,3],1.21,
  ['Dreierfolge. Der dritte Schuss trifft 20 % härter.','Dritter Schuss +30 %','Dritter Schuss +40 %','Dritter +50 % und Kältestoss']);
reel(38,'AK-47',2,'Roter Vorhang','#ed9969',[30,180,.134,57],[.024,.048,.023,.144,.25,.46,34,34,1,1.74],1.17,
  ['Kräftiger Rückstoss. Jeder fünfte Treffer springt über.','Sprung nach vier Treffern','Sprung nach drei Treffern','Jeder dritte Treffer zündet drei Bögen']);
reel(39,'TAR-21',2,'Saalwechsel','#88d4c4',[30,210,.098,39],[.02,.026,.015,.104,.165,.45,31,31,1,1.69],.93,
  ['Für Bewegung. +10 % Schaden im Laufen.','Im Laufen +15 %','Im Laufen +20 %','Im Laufen +25 % und jeder vierte Treffer bremst']);
reel(40,'AA-12',3,'Dosenöffner','#cca895',[12,84,.235,113],[.146,.067,.042,.254,.29,.72,13,4,10,2.12],1.32,
  ['Vollautomatischer Fächer. Jeder vierte Treffer erzeugt einen Impuls.','Impuls mit 2,5 m Radius','Impuls bei jedem dritten Treffer','Jeder dritte Treffer löst eine starke Druckwelle aus']);
reel(41,'Winchester 1887',3,'Westvorstellung','#f8b770',[6,54,.635,265],[.098,.054,.071,.231,.39,.68,17,6,16,2.06],1.08,
  ['Unterhebel. +15 % auf weniger als vier Meter.','Nahschaden +25 %','Nahschaden +35 %','Nahschaden +45 % und letzter Fächer trifft zwei Reihen'],{shells:true,cycle:[.235,.405]});
reel(42,'AUG HBAR',4,'Logenlicht','#c2d8a3',[42,252,.112,48],[.011,.041,.014,.103,.18,.36,36,36,1,1.91],1.04,
  ['Leichtes LMG mit Optik. Kopf-Abschuss lädt eine Patrone aus der Reserve.','Zwei aus der Reserve','Drei aus der Reserve','Vier nachladen und Kälte um das Ziel']);
reel(43,'MG4',4,'Endlosrolle','#cdd194',[100,300,.094,41],[.024,.065,.015,.15,.22,.51,34,34,1,2.88],1.41,
  ['Längste Serie. Jede zwölfte Patrone bremst.','Bremse bei jeder zehnten Patrone','Bremse bei jeder achten Patrone','Jede sechste Patrone friert die Gruppe ein'],{lid:true});
reel(44,'Intervention',7,'Schlusslicht','#dce0f2',[5,45,.96,335],[.003,.068,.057,.148,.46,.19,48,48,1,2.19],1.15,
  ['Repetierer. Trifft drei Gäste in einer Linie.','Trifft vier Gäste','Trifft fünf Gäste','Sechs Gäste und Frost um den ersten'],{pierce:[3,4,5,6],cycle:[.295,.515]});
reel(45,'Barrett M82',7,'Donnergrat','#faa07e',[10,50,.63,234],[.006,.074,.069,.162,.51,.23,46,46,1,2.57],1.38,
  ['Schwerer Halbautomat. Trifft zwei Gäste und erzeugt Druck.','Druckwelle mit 2,5 m Radius','Druckwelle mit 3 m Radius','Trifft drei Gäste, Druckwelle mit 3,5 m Radius'],{semi:true,pierce:[2,2,2,3]});
reel(46,'WA2000',7,'Zeitfenster','#bfabf5',[6,60,.47,166],[.004,.045,.036,.109,.31,.24,42,42,1,1.86],1.24,
  ['Kompakter Halbautomat. Trifft zwei und verlangsamt.','1,5 s Kälte','Zwei Sekunden Kälte','Kälte springt über und trifft drei in Reihe'],{semi:true,pierce:[2,2,2,3]});
reel(47,'M21',7,'Nachspiel','#aad5f2',[20,120,.284,105],[.007,.039,.023,.094,.2,.29,39,39,1,1.64],1.11,
  ['Schnelle Einzelschüsse. Kopftreffer lösen ein Echo aus.','Echo nach 0,25 s','Echo nach 0,2 s','Kopfecho und zwei Gäste pro Schuss'],{semi:true,pierce:[1,1,1,2]});

const starter=gear.find(g=>g.starter).id;
const displayName=a=>a.level?gear[a.id].better+' '+['','Ⅰ','Ⅱ','Ⅲ'][a.level]:gear[a.id].name;
const capacities={wall:[[100,100],[125,125],[150,150],[175,200]],box:[[100,100],[110,115],[120,130],[130,150]]};
for(const g of gear){
  g.levels=[];
  for(const [level,[mag,reserve]] of capacities[g.source].entries()){
    const prev=g.levels[level-1],group=g.burst||1;
    const rounded=Math.max(Math.round(g.cap*mag/100),(prev?.cap||0)+1);
    const cap=group*Math.ceil(rounded/group);
    const stock=Math.max(Math.round(g.stock*reserve/100),(prev?.stock||0)+1);
    const single=!!g.semi||g.id===20&&level<2;
    const swarm=g.id===10?[6,6,5,4][level]:0;
    let tempo=level>=2?.85:1;
    if(g.id===0&&level)tempo*=.75;
    if(g.id===21&&level>=2)tempo=.8;
    if(g.id===10)tempo=1;
    if(g.id===24&&level===3)tempo=.74;
    const effect=level?g.upgrades[level-1]:g.description;
    const damage=g.damage*[1,1.85,2.54,3.45][level];
    const reach=g.id===15?6.7+level*.55:g.id===17?10+level:g.range;
    g.levels.push({damage,cap,stock,single,swarm,reach,interval:g.interval*tempo,effect});
  }
}
const profile=a=>gear[a.id].levels[a.level];

root.RexArsenal={gear,starter,displayName,profile,stages,families,upgradePrices,cycleTime,tierColors,boxPrice,counterPrice};
})(typeof window==='undefined'?module.exports:window);
