import {aktion142,erfassen142} from './feld142.js'
import {werte41} from './teile41.js';
import {salve53} from './salve53.js';
import {weite50} from './teile50.js';
import {handgriff136,abbruch136,beilEingabe136,chronos136,haken136,einklappen136} from './mechanik136.js';
import {stufe53,seitlich53,verstelle53,stuetzSchritt53,ladeMix53,gurtFolge53} from './umbau53.js';
import {handgriff138,aufladen138,impuls138} from './technik138.js';
import {zusatz136,schussbereit136,moerser142,peilziel142} from './spezial136.js';
import {doppel128} from './arms-128-daten.js';
import {reserve128,zwilling128,schnell128,abwerfen128,belegungGeaendert128,kammern128,drehen128,kuerzen128,entnehmen128,laeufe128,abzug128,wechseln128,laden128,bestuecken128,ladeplan128} from './mechanik128.js';
import {lupe33} from './werkstatt-zubehoer.js';
import {sdProfile,sdLauf,sdHinweis} from './werkstatt-sd.js';
import {ecke,spannung,zusatz,wurf,rakete} from './spezial120.js'
import {lautlos120,werfer120} from './arsenal120.js'
import {festeSalve,sammeltHuelsen,trommelFelder,linkeTrommel,weiterschalten,trommelPaar,festeLadung,seitenfolge} from './paar-mechanik.js';
import {handVorrat,zentral,zentralProfil,zentralPlan,wechselrohre,rohrfolge,salvoLeer,laufversatz} from './arsenal112-mechanik.js';
import {arsenal63,feld63,pruefung63,streifen,wechsel63} from './arsenal63-profile.js';
import {doppelrohr,kopie,naechste,umstellen,rohrSchuss,pumpEnde,streifenPlan,trommelPlan} from './arsenal63-mechanik.js';
import {art100,handtaste,einzeln100,huelsen100,handgriff100,einzelPlan,zyklus100} from './arsenal100-mechanik.js';
import {abzug,resetHaende,vorgemerkt} from './handwahl.js';
const kammern=id=>id==='sw500'||id==='sechser';
import {gedaempft,schaefte,schlittenFaktoren,festerLauf,festeMündung,mitLaser} from './werkstatt-teile.js';
import {takesLoad,loadTypes,validLoad,loadSpec,stockFor,neueSorte33,neueSorte29fg,zusatzSorte,reserveOf,addReserve,bank,initialAmmo,roundsOf,setRounds,storeAmmo,limit,validAmmo,loadName} from './munition.js';
export {loads,takesLoad,validLoad,loadTypes,loadName,reserveOf} from './munition.js';
import {suchbar,sicherung,kassette,verriegle,werkzeugSchaden,einholen} from './arsenal-ladung.js';
import {suche,bestätigt,rotor,naechstesRohr} from './schwer.js';
import {mengeFür} from './ladungsprofile.js';
import {schussbild} from './streuung.js';
import {wall,eyes,vec,clear,len} from './space.js';
import {ausgabe,modul,unterPlan,unterTypen,unterMechanik,unterPause,schalte,übungsVorrat} from './unterlauf.js';
import {mp43Abstand,laserOffset,laufDelta,aufsatzLaenge,suppressorSize,unterlaufPunkt} from './arms-punkte.js';
import {hatZoom,usasTrommel,istTrommel,capacity,config,setConfig,validConfig,fireModes,burstSize,targetSlot,canPair,paarConfig,wirksamerSchaft,trommelName} from './ausruestung.js';
export {capacity} from './ausruestung.js';
// Zeitbasis ist die Simulationsuhr, auch für Auswurf, Verschluss und Nachladen.
// Im Inventar liegt die *wirkliche* Waffe. Ein Tausch verändert ihren Ladestand nicht.
const weapon=(name,cap,rate,ads,kick,settle,tactical,empty,damage,spread,reach,hint,pellets=1)=>({
  name,cap,rate,ads,kick,settle,tactical,empty,damage,spread,reach,hint,pellets,range:pellets>1?25:90
});
export const ignitionDelay=.075;
export function flamePressure(w,t){
  const v=Math.max(0,Math.min(1,(t-w.ignite)/ignitionDelay));
  return Number.isFinite(v)?v*v*(3-2*v):0;
}
export const GUNS=Object.freeze({
  g18:weapon('Glock 18',17,.073,.117,2.65,.135,1.19,1.52,26,.016,.59,'Einzel oder Automatik · Paarbetrieb'),
  b93:weapon('Beretta 93R',15,.183,.139,2.55,.14,1.28,1.63,29,.014,.68,'Einzel oder Dreiersalve aus einer Hand'),
  p90:weapon('FN P90',50,.069,.158,1.82,.102,1.91,2.26,21,.013,.69,'Obenliegendes Magazin · Einzel oder Auto'),
  vector:weapon('KRISS Vector',19,.059,.137,1.68,.116,1.36,1.69,24,.015,.65,'Einzel, Zweiersalve oder Automatik'),
  mp7:weapon('HK MP7A1',20,.066,.127,1.92,.123,1.29,1.55,21,.015,.64,'Ausziehbare Stütze · auch als Paar'),
  bizon:weapon('PP-19 Bizon',48,.082,.172,2.21,.13,1.91,2.21,24,.016,.76,'Schneckenmagazin · Einzel oder Auto'),
  scar:weapon('FN SCAR-H',20,.123,.24,5.47,.216,1.96,2.43,60,.009,.92,'Schweres Gewehr mit wechselbarem Unterlauf'),
  aug:weapon('Steyr AUG A1',30,.089,.177,2.96,.153,1.84,2.29,38,.011,.78,'Kurzes Gehäuse · Magazin an der Schulter'),
  famas:weapon('FAMAS F1',25,.073,.182,3.41,.14,1.87,2.18,34,.012,.81,'Schnelle Dreiersalve · Einzel oder Auto'),
  g36c:weapon('HK G36C',30,.086,.177,3.14,.145,1.62,2.04,36,.011,.77,'Koppelmagazin · R schwenkt, leer aus Reserve laden'),
  vss:{...weapon('VSS Vintorez',10,.144,.225,3.1,.192,1.67,2.05,69,.005,.92,'Fest gedämpft · Glas 2–5× oder Automatik'),range:114},
  spas:weapon('Franchi SPAS-12',6,.79,.222,11,.36,3.39,3.39,19,.065,.964,'B schaltet zwischen Pumpe und Halbautomatik',9),
  aa12:weapon('AA-12',8,.239,.249,6.05,.217,2.27,2.67,13,.074,.935,'Einzel oder Automatik · Kasten oder Trommel',9),
  m60:weapon('M60',60,.117,.278,5.58,.224,3.63,4.02,54,.014,1.019,'Schwere kurze Folgen · auflegen für mehr Ruhe'),
  mg42:weapon('MG 42',50,.051,.282,3.87,.187,3.47,3.92,32,.019,1.077,'Sofortiges Dauerfeuer · Hitze beachten'),
  harpoon:{...weapon('Pneumatisches Harpunengewehr',1,.81,.251,5.8,.36,1.69,2.02,188,.006,.91,'Einzelschuss · B holt eine freie Harpune ein'),range:55},
  pistol:weapon('SIG Sauer P226',capacity({id:'pistol'}),.20,.14,4,.17,1.12,1.42,37,.012,.66,'Schalldämpfer auf- und abschrauben'),
  mp:weapon('HK UMP45',capacity({id:'mp'}),.078,.16,2,.11,1.38,1.67,23,.016,.70,'Dauerfeuer oder Dreiersalve'),
  bow:weapon('Compoundarmbrust',capacity({id:'bow'}),1.22,.23,1.5,.23,1.22,1.22,140,.004,.84,'Zwei Zoomstufen · Bolzen aus Holz bergen'),
  revolver:weapon('Smith & Wesson Model 29',capacity({id:'revolver'}),.44,.21,10,.35,1.86,2.08,82,.015,.71,'Hahn für Präzisionsschuss spannen'),
  rifle:weapon('Remington 700',capacity({id:'rifle'}),1.08,.34,7,.51,1.96,2.35,144,.008,.97,'Atem halten und stärker vergrössern'),
  pump:weapon('Remington 870',capacity({id:'pump'}),.82,.26,12,.41,2.95,2.95,19,.071,.93,'Zurückstossen · einzeln nachladen',10),
  carbine:weapon('Colt M4A1',capacity({id:'carbine'}),.126,.20,3.5,.19,1.52,1.86,43,.009,.87,'Einzelfeuer oder Automatik'),
  dual:weapon('SIG Sauer P226 Akimbo',capacity({id:'dual'}),.111,.14,5,.19,1.92,2.28,37,.032,.66,'Loge · Reserve für die SIG Sauer P226'),
  double:weapon('Baikal MP-43',capacity({id:'double'}),.225,.22,11,.35,1.51,1.86,16,.063,.86,'Einzeln oder beide Läufe auf einmal',9),
  lmg:weapon('FN Minimi',capacity({id:'lmg'}),.094,.31,4.6,.18,2.67,3.08,32,.024,.99,'Dauerfeuer oder Fünfersalve · geduckt abstützen'),
  lever:weapon('Winchester 1894',capacity({id:'lever'}),.68,.19,6.6,.35,3.25,3.25,81,.011,.92,'Gezielt oder schnell aus der Hüfte repetieren'),
  compact:weapon('SIG Sauer P229',capacity({id:'compact'}),.175,.097,3.1,.135,1.01,1.26,31,.017,.49,'Einzelfeuer oder Doppelschuss'),
  nail:{...weapon('Druckluft-Nagelpistole',capacity({id:'nail'}),.155,.17,2.1,.14,1.48,1.73,68,.009,.68,'Leise nageln oder Hochdruck · kostet zwei Nägel'),range:38},
  bar:{...weapon('Brechstange',capacity({id:'bar'}),.41,.15,0,.16,0,0,67,0,.73,'Querhieb oder schwerer Schlag von oben'),range:2.1},
  flare:{...weapon('Signalpistole',capacity({id:'flare'}),1.08,.187,8,.36,1.24,1.48,28,.016,.57,'Blendblitz oder Leuchtsatz für die Umgebung'),range:38},
  rivet:{...weapon('Schweres Nagelgewehr',capacity({id:'rivet'}),.676,.246,6.8,.4,1.71,2.07,125,.008,.87,'Einzelbolzen oder zwei Bolzen mit Durchschlag'),range:56},
  shield:{...weapon('Ballistikschild',capacity({id:'shield'}),.27,.192,5.1,.22,1.77,2.02,32,.019,.63,'Schild heben oder senken · beim Schuss kurz offen'),range:49},
  mp5:weapon('HK MP5A3',capacity({id:'mp5'}),.081,.149,1.95,.097,1.34,1.76,25,.013,.71,'Dauerfeuer, Dreiersalve oder Einzelfeuer'),
  uzi:weapon('IMI Mini Uzi',capacity({id:'uzi'}),.053,.113,3.2,.158,1.09,1.35,18,.021,.555,'Dauerfeuer oder Einzelfeuer'),
  sg550:weapon('SIG SG 550',capacity({id:'sg550'}),.097,.242,3.3,.172,1.59,1.97,42,.008,.93,'Dauerfeuer, Dreiersalve oder Einzelfeuer'),
  akm:weapon('AKM',capacity({id:'akm'}),.112,.235,5.3,.245,1.71,2.04,53,.013,.907,'Dauerfeuer oder Einzelfeuer'),
  fern:{...weapon('Accuracy International AWM',5,1.46,.43,10,.59,2.21,2.65,168,.0015,1.045,'Glas 5–10× · langer Verschlusshub'),range:152},
  flamer:{...weapon('Flammenwerfer',80,.1,.29,.56,.119,2.39,2.71,12,0,.735,'2,4 s Nachbrand · Fächer mit doppeltem Verbrauch'),range:7.8},
  m82:{...weapon('Barrett M82A1',capacity({id:'m82'}),.74,.48,16,.62,2.48,2.92,228,.008,1.12,'Optik 4–8× · ruhig auflegen'),range:145},
  gl:{...weapon('M79 Thumper',capacity({id:'gl'}),.68,.26,8,.33,1.97,1.97,135,.009,.81,'Einzellader · Flugbahn mit Bogen'),range:65},
  rocket:{...weapon('RPG-7',capacity({id:'rocket'}),.97,.38,9,.42,2.72,2.72,190,.006,.945,'Schulterwerfer · Sicherheitsabstand halten'),range:110},
  eagle:weapon('Desert Eagle .50 AE',capacity({id:'eagle'}),.31,.19,11.3,.46,1.39,1.77,69,.009,.708,'Einzelschuss · vor dem nächsten Treffer beruhigen lassen'),
  rotation:weapon('USAS-12',capacity({id:'rotation'}),.184,.31,8,.32,2.18,2.62,13,.087,.92,'Einzel- oder Dauerfeuer · breite Schrotladung',9),
  sechser:{...weapon('Milkor MGL',capacity({id:'sechser'}),.73,.37,10,.48,2.52,4.2,135,.009,.86,'Sechs Kammern · einzeln nachladen'),range:65},
  taser:{...weapon('TASER X26',capacity({id:'taser'}),.44,.16,2,.16,1.17,1.17,0,.006,.53,'Zwei Kartuschen · Kontakt halten · B für Folgeimpuls bis 11 m'),range:11},
  quad:{...weapon('M202 FLASH',4,.275,.39,6,.27,3.25,3.25,88,.003,.96,'B · Zielsuche nur bei Standard, Panzer und EMP'),range:100},
  gatling:weapon('M134 Minigun',120,.05,.41,1.68,.17,4.1,4.1,21,.022,1.02,'B · Vorrotation · Auf Hitze achten'),
  ...feld63('gun')
});
// Keine eigenen Trageplätze, Weltwaffen oder zusätzlichen Meisterschaften.
export const MODULE=Object.freeze({
  flamme:{...weapon('Unterlauf-Flammenwerfer',24,.102,.236,.46,.111,1.69,1.91,8,.006,.75,'Gebündelter Strahl · 1,5 s Nachbrand · 24 Einheiten'),range:8},
  werfer:{...weapon('Werfer',1,.34,.29,8,.34,1.78,1.78,98,.009,.76,'Einzellader · Bogenmarke'),range:65},
  repetier:weapon('Repetierer',3,.52,.23,9,.33,1.98,2.13,15,.065,.77,'Ein Impuls je Patrone · einzeln laden',7),
  automatik:weapon('Automatikschrot',4,.25,.26,7,.29,1.46,1.65,13,.082,.75,'Für mehrere Garben halten',6)
});
// Die Seriennummer, das Magazin und der Platz im Inventar bleiben beim
// Umbau erhalten. Auch beim Wegstecken gilt die jeweils sichtbare Waffe.
export const VARIANTS=Object.freeze({
  prisma:{...GUNS.rifle,id:'rifle',name:'Remington 700 Prisma',damage:193,rate:1.32,kick:10,spread:.0018,reach:1.018,
    hint:'Prismenoptik · 3–6-fach, Hartkern, schwerer Verschluss'},
  kurier:{...GUNS.mp,id:'mp',name:'HK UMP45 SD',damage:20,rate:.071,kick:1.48,spread:.012,reach:.81,
    hint:'Integrierter Dämpfer · leise Salven, weniger Einzelschaden'},
  match:{...GUNS.pistol,id:'pistol',name:'SIG Sauer P226 Match',kick:2.45,spread:.0065,rate:.235,reach:.695,
    hint:'Kompensator · weniger Rückstoss und Streuung, langsamere Schussfolge'},
  kurz:{...GUNS.mp,id:'mp',name:'HK UMP45 CQB',ads:.105,reach:.641,spread:.022,
    hint:'Kurzlauf · schneller im Anschlag, mehr Streuung'},
  sturm:{...GUNS.carbine,id:'carbine',name:'Colt M4A1 Assault',ads:.265,kick:2.1,spread:.0062,reach:.926,
    hint:'Mündungsbremse und Schulterpolster · ruhige Salven, langsamer im Anschlag'},
  sehne:{...GUNS.bow,id:'bow',name:'Compoundarmbrust Schnellzug',rate:.90,empty:.90,tactical:.90,damage:102,
    hint:'Hebelspanner mit Umlenkrollen · schneller gespannt, weniger Schaden'}
});
export function loadedSpec(id,v,k){
  const b=VARIANTS[v]||GUNS[id]||MODULE[id];
  return v==='prisma'&&k==='hard'?b:loadSpec(b,k,id);
}
export function variantFor(w,g=current(w)){
  const id=w.mods?.[g.id]?.variant??w.variant;
  return VARIANTS[id]?.id===g.id?id:null;
}
const vorhandeneWaffen=(w,welt)=>new Set([...w.slots,w.outgoing?.gun,...Object.values(w.rack||{}),...Object.values(welt?.items||{}),
  ...(welt?.enemies||[]).flatMap(e=>[e.rearm?.gun,e.drop?.gun,e.sideDrop?.gun])]);
// Bei einer Entdeckung wird die Variante immer freigeschaltet. Einen
// unpassenden eigenen Ausbau nur durch ausdrückliche Auswahl ersetzen.
export function fundKonflikt(w,id,welt){
  const model=VARIANTS[id]?.id;
  if(!model)return '';
  const fest=festeMündung(model,id),lauf=festerLauf(model,id);
  if(!fest&&!lauf)return '';
  const teile=[...vorhandeneWaffen(w,welt)].filter(g=>g?.id===model);
  if(w.install?.id===model)teile.push(w.install.before,w.install.after);
  if(w.mods?.[model]?.config)teile.push(w.mods[model].config);
  if(fest&&teile.some(c=>sdLauf(c.barrel)))return sdHinweis;
  if(lauf&&teile.some(c=>c.barrel!=='standard'))return 'Zuerst im Archiv den Serienlauf wählen';
  if(fest&&teile.some(c=>c.muzzle!=='standard'&&c.muzzle!==fest))return 'Zuerst im Archiv die Mündung auf Serie stellen';
  return '';
}
export function fitVariant(w,id,welt){
  if(!Object.hasOwn(VARIANTS,id))return false;
  const previous=VARIANTS[w.variant]?.id,weapon=VARIANTS[id].id;
  const alle=vorhandeneWaffen(w,welt);
  const gewehre=id==='prisma'?[...alle].filter(q=>q?.id==='rifle'&&
      (!validLoad('rifle','prisma',q.selected)||roundsOf(q).some(k=>!validLoad('rifle','prisma',k)))):[];
  // Erst die gesamte Ausgabe prüfen, dann alle Exemplare gemeinsam umstellen.
  for(const q of gewehre){
    const probe={...q,stock:{...q.stock}};
    for(const k of roundsOf(q))addReserve(probe,k,1);
    if(overflow(probe,q))return false;
  }
  w.mods??={};
  if(previous&&previous!==weapon&&w.mods[previous]?.variant===undefined){
    const q=w.mods[previous]={...w.mods[previous],variant:w.variant};
    if(q.config)q.config=config({id:previous,...q.config},w.variant);
  }
  w.mods[weapon]={...w.mods[weapon],variant:id};
  w.variant=id;
  if(id==='prisma'){
    delete w.mods.rifle.load;
    for(const q of gewehre){
      // Der Variantenkoffer liefert einen eigenen Verschluss. Die alte
      // Ladung bleibt als Reserve erhalten, die neue wird regulär zugeführt.
      for(const k of roundsOf(q))addReserve(q,k,1);
      setRounds(q,[]);q.selected='hard';
      if(current(w)===q){cancelReload(w);delete w.install;w.queuedReload=true;}
    }
  }
  // Ein Variantenkoffer gilt für das Inventar und die bereits abgelegten
  // Exemplare. Schüsse im Flug behalten ihre ursprüngliche Konfiguration.
  const fest=c=>config({id:weapon,...c},id);
  for(const g of alle)if(g?.id===weapon)setConfig(g,fest(g));
  if(w.install?.id===weapon)for(const k of ['before','after'])w.install[k]=fest(w.install[k]);
  const mod=w.mods[weapon];
  if(mod.config)mod.config=fest(mod.config);
  return true;
}
// Frühere Ausgaben hatten für die SIG Sauer P226 Akimbo eigene Griff- und Ladungswerte.
// Die gemeinsame Vorgabe gilt, sobald das betreffende Feld neu eingestellt wird.
export function profilwert(w,g,key){
  if(key==='grip')return g.grip??w.mods?.[g.id]?.config?.grip??'factory';
  if(g.id==='pistol'&&g.akimbo&&w.mods?.dual?.[key]!=null)return w.mods.dual[key];
  return w.mods?.[g.id]?.[key];
}
export function preference(w,g){
  const v=variantFor(w,g),k=profilwert(w,g,'load')||w.load;
  return validLoad(g.id,v,k)?k:loadTypes(g.id,v)[0];
}
export function cartridge(w,g=current(w),hand){
  return g.under?.active?(g.under.rounds[0]??g.under.selected):hauptPatrone(w,g,hand);
}
export function hauptPatrone(w,g=current(w),hand){
  if(zentral(g)||!takesLoad(g.id))return 'normal';

  const left=(hand??(g.akimbo&&(g.turn==='L'&&g.left||!g.mag)?'L':'R'))==='L';
  if(g.id==='snake')return laeufe128(g)[0]?.load??g.selected;
  if(g.ksg)return naechste(g)??g.selected;
  const k=kammern(g.id)?(left?g.leftChamberLoads?.[g.leftChamber]:g.chamberLoads?.[g.chamber]):left?g.leftRounds?.[0]:g.rounds?.[0];
  if(variantFor(w,g)==='prisma'&&!k)return validLoad('rifle','prisma',g.selected)?g.selected:'hard';
  return k??((left?g.left:g.mag)&&g.selected?'normal':g.selected??preference(w,g));
}
// Handgelenk, Schulter und schwere Gurtwaffen kehren getrennt in den Anschlag zurück.
const zeiten={g18:.09,b93:.106,p90:.125,mp7:.094,vector:.109,bizon:.144,scar:.197,aug:.164,famas:.179,g36c:.156,vss:.186,spas:.205,aa12:.22,m60:.276,mg42:.287,harpoon:.194,eagle:.129,sechser:.244,rotation:.205,pistol:.1,compact:.092,revolver:.125,mp:.12,dual:.137,flare:.115,
  pump:.18,lever:.175,double:.165,rifle:.2,lmg:.217,shield:.21,bar:.14,fern:.258,flamer:.226,
  mp5:.114,uzi:.083,sg550:.181,akm:.178,m82:.289,gl:.207,rocket:.263,quad:.34,gatling:.39,taser:.108};
export function anschlag(w){
  const id=current(w).id,grip=profilwert(w,current(w),'grip');
  const g=current(w),schaft=wirksamerSchaft(g);
  const tempo=(g.support==='kurz'&&!g.akimbo?.81:1)*(['light','folded','skeleton'].includes(schaft)?.89:1);
  return ((zeiten[id]??(arsenal63[id]?.gun.ads*.79||.173))+(grip==='weight'?.007:grip==='rush'?-.006:0))*Math.max(.78,tempo);
}
export function weaponSpec(w,g=current(w),hand){
  if(!g.under?.active)return hauptSpec(w,g,hand);
  const a=loadedSpec(g.support,null,cartridge(w,g,hand));
  const b=VARIANTS[variantFor(w,g)]||GUNS[g.id];
  return {...a,reach:b.reach-unterlaufPunkt(g).back,ads:a.ads*(istTrommel(g.magazine)?1.16:g.magazine==='long'?1.075:1)};
}
const laufwerte={...sdProfile,compact61:{ads:.84,range:.83,kick:1.09},short:{ads:.92,range:.92},long:{ads:1.08,range:1.1},sleeve:{ads:1.07,kick:.9},heavy:{ads:1.11},precision:{ads:1.09}};
// Dieselbe Grenze gilt für die Simulation und für gespeicherte Geschosse.
export function reichweite(serie,c){
  return serie*(laufwerte[c?.barrel]?.range??1)*(schlittenFaktoren[c?.slide]?.range??1);
}
// Bei abwechselnden Händen ist die Folge schneller. Innerhalb einer
// 93R- oder Vector-Salve bleibt dieselbe Hand am Abzug.
const paarTakt=g=>g.fireMode==='auto'?.69:.56;
// Abstand der ersten beiden Schüsse bei voller Ladung. Bei einer Salve
// zählt der Takt innerhalb der Salve, nicht die Pause vor dem nächsten Abzug.
export function werkstattTakt(g,spec){
  if(g.id==='metalstorm')return g.salven142===1?(g.beschlag==='kuehler'?.23:.35):(g.zubehoer==='takt'?.036:.053);
  if(g.id==='bar')return kontaktDauer(g);
  const salve=g.fireMode==='burst';
  const intervall=schussIntervall(g,spec,salve?burstSize(g.id):0);
  return g.akimbo&&!g.handwahl&&!(festeSalve(g.id)&&salve)?intervall*paarTakt(g):intervall;
}
export function werkstattWerte(w,g=current(w)){
  const a=hauptSpec(w,g);
  const p={yaw:0,pitch:0,speed:0,ground:true};
  const probe={...w,slots:[g],slot:0,aim:0,pulses:[],brace:0,focus:0,impulse:0};
  const hip=schussbild({p,w:probe,t:0},g,a).spread;
  const reload=ladezeit(w,g)||a.tactical*(g.akimbo?1.64:1);
  return {spread:a.spread,hip,rate:werkstattTakt(g,a),
    kick:a.kick,reload,range:a.range,ads:a.ads};
}
export function hauptSpec(w,g=current(w),hand,ladung){
  const variant=variantFor(w,g),b=VARIANTS[variant]||GUNS[g.id],load=ladung??hauptPatrone(w,g,hand);
  const tune=profilwert(w,g,'grip'),stütze=g.akimbo?'none':g.support;
  let a=loadedSpec(g.id,variant,load);
  if(zentral(g))a={...a,...zentralProfil};
  if(g.extra!=='none'||g.id==='tomahawk')a=werte41(g,a,!!w.m2Stand136);
  if(g.id==='m2'){
    const fest=!!w.m2Stand136;
    a={...a,kick:a.kick*(fest?.42:1),spread:a.spread*(fest?.28:1)*(g.zubehoer==='schiene'?.85:1),settle:a.settle*(fest?.67:1)};
  }
  if(g.id==='billard'&&g.beschlag==='polster'||g.id==='chronos'&&g.beschlag==='bruecke')
    a={...a,kick:a.kick*.84,settle:a.settle*.9};
  if(g.id==='tomahawk'&&g.beschlag==='trichter')a={...a,tactical:a.tactical*.9,empty:a.empty*.9};
  if(g.id==='luchs'){
    const hebel=g.fireMode==='pump';
    a={...a,rate:(hebel?.71:1)*a.rate*(g.zubehoer==='sehne'?1.09:1),
      spread:a.spread*(hebel?1.37:1)*(g.barrel==='heavy'?.8:g.barrel==='short'?1.13:1)};
  }
  if(g.id==='rsh12'&&g.alt)a={...a,spread:a.spread*.31};
  if(g.id==='axe'&&g.zubehoer==='spin')a={...a,rate:a.rate*.87};
  if(g.id==='nitro'&&g.fireMode==='both'&&g.mag===2)a={...a,kick:a.kick*1.6,settle:a.settle*1.25};
  if(g.id==='snake'&&['both','dualauto','burst'].includes(g.fireMode)){
    a={...a,kick:a.kick*1.58,rate:a.rate*1.18,spread:a.spread*1.15};
  }
  if(g.id==='fg42'&&g.fireMode==='auto')a={...a,kick:a.kick*1.21,spread:a.spread*1.48};
  if(g.id==='spas'&&g.fireMode==='single')a={...a,rate:.307,kick:a.kick*.86,settle:.24};
  if(g.id==='flamer'&&g.alt)a={...a,range:5.9};
  if(g.id==='g36c'&&g.magazine!=='coupled')
    a={...a,hint:(istTrommel(g.magazine)?trommelName(g.id,g.magazine):'Kasten')+' · '+capacity(g)+' Patronen in einem Magazin'};
  const delta=laufDelta(g,variant)+aufsatzLaenge(g,variant);
  if(delta)a={...a,reach:a.reach+delta/1000};
  if(g.akimbo)a={...a,name:g.id==='pistol'&&!variant?'SIG Sauer P226 Akimbo':a.name+' · Akimbo',
    ads:a.ads*1.15,settle:a.settle*1.33};
  if(g.id==='bar'&&(tune==='weight'||tune==='rush')){
    const k=tune==='weight'?1.14:.89;
    a={...a,damage:Math.round(a.damage*k),range:a.range*(tune==='weight'?.93:1.09)};
  }
  if(tune==='weight')a={...a,kick:a.kick*.78,ads:a.ads*1.17,reach:a.reach+.025};
  if(tune==='rush')a={...a,ads:a.ads*.79,kick:a.kick*1.17,reach:a.reach-.019};
  if(tune==='rubber')a={...a,ads:a.ads*1.035,kick:a.kick*.89,settle:a.settle*.86};
  if(tune==='steep')a={...a,ads:a.ads*.875,settle:a.settle*1.05};
  if(tune==='skeleton')a={...a,ads:a.ads*.91,kick:a.kick*1.1,settle:a.settle*.91};
  if(tune==='target')a={...a,ads:a.ads*1.12,kick:a.kick*.86,settle:a.settle*.82};
  if(tune==='funnel')a={...a,ads:a.ads*1.04,tactical:a.tactical*.91,empty:a.empty*.91};
  if(stütze==='bridge')a={...a,ads:a.ads*1.045,settle:a.settle*.84};
  if(modul(g))a={...a,ads:a.ads*(g.support==='automatik'?1.1:1.078)};
  if(stütze==='kurz')a={...a,kick:a.kick*.966};
  if(stütze==='schraeg')a={...a,ads:a.ads*.86};
  if(stütze==='vertical')a={...a,ads:a.ads*1.067,kick:a.kick*.91};
  const schaft=wirksamerSchaft(g);
  if(['contour','recess','tape','wet','leather','wood','insulated','wide'].includes(tune))
    a={...a,settle:a.settle*(tune==='wide'?.89:.945),ads:a.ads*(tune==='tape'?.965:1)};
  if(['fold','loop'].includes(stütze))a={...a,settle:a.settle*.93};
  if(['pad','heavy','brace','precision'].includes(schaft)){
    const faktor={pad:.79,heavy:.815,brace:.88,precision:.89}[schaft];
    a={...a,ads:a.ads*(schaft==='pad'?1.046:1.035),kick:Math.max(b.kick*.65,a.kick*faktor)};
  }
  // Kurze Stützen sind bei Pistolen ein zusätzlicher Halt. Bei Langwaffen
  // liegt das Schussverhalten zwischen voller und entfernter Schulterstütze.
  if(schaft==='stumpf')a={...a,ads:a.ads*.91,kick:a.kick*1.065};
  else if(schaft==='draht')a={...a,ads:a.ads*.96,kick:a.kick*(schaefte[g.id][0]==='none'?.9:1.035)};
  else if(schaft==='folded'&&schaefte[g.id]?.[0]==='none')a={...a,ads:a.ads*1.02,kick:a.kick*.945};
  else if(['wire','light'].includes(schaft)&&schaefte[g.id]?.[0]==='none')a={...a,ads:a.ads*1.04,kick:a.kick*.89};
  else if(schaft==='light'||schaft==='folded')a={...a,ads:Math.max(b.ads*.72,a.ads*.84),kick:a.kick*1.12};
  else if(schaft==='none'&&schaefte[g.id]?.[0]!=='none')a={...a,ads:a.ads*.79,kick:a.kick*1.19};
  else if(schaft==='wood'&&(g.id==='revolver'||g.id==='c96'))a={...a,ads:a.ads*1.05,kick:a.kick*.88};
  if(g.extra==='frame')a={...a,ads:a.ads*.89};
  if(g.magazine==='cassette'){
    a={...a,ads:a.ads*1.09,tactical:a.tactical*1.35,empty:a.empty*1.5,
      hint:'Vier Bolzen · die Stützhand spannt nach jedem Schuss. R wechselt die Kassette.'};
  }
  const gross=['long','extra','pack','clearPair','coupled','stick','curve'].includes(g.magazine),leicht=g.magazine==='light'||g.id==='rotation'&&!usasTrommel(g.magazine);
  if(istTrommel(g.magazine)){
    const kurz=['compact','eagle','pistol','g18','b93','shield'].includes(g.id),mp=['mp','mp5','uzi','mp7','mp9','fmg9'].includes(g.id);
    const zusatz=g.magazine==='twin'?.085:g.magazine==='compactDrum'?-.052:g.magazine==='beltDrum'?-.04:0;
    const faktor=(kurz?1.25:mp?1.27:1.30)+zusatz;
    a={...a,ads:a.ads*((kurz?1.12:mp?1.14:1.16)+zusatz),empty:a.empty*faktor,tactical:a.tactical*faktor};
  }
  if(gross||leicht){
    const trommel=g.id==='rotation',ads=leicht?.91:trommel?1.13:1.075;
    const zeit=leicht?.86:trommel?1.18:1.115;
    a={...a,cap:capacity(g,variant),ads:a.ads*ads,tactical:a.tactical*zeit,empty:a.empty*zeit};
  }
  if(g.zubehoer==='stuetze'||g.zubehoer==='fuss')
    a={...a,ads:a.ads*1.07,kick:a.kick*.95,settle:a.settle*.92};
  if((g.id==='alien'||g.id==='af2011')&&g.zubehoer==='trichter'||
     g.id==='nitro'&&g.zubehoer==='halter'||g.id==='axe'&&g.beschlag==='halter')
    a={...a,tactical:a.tactical*.92,empty:a.empty*.92};
  if(g.extra==='lever')a={...a,rate:a.rate*.864};
  const schneller=g.extra==='speedloader'||g.extra==='quiver'||(g.extra==='holder'&&g.reserve>0);
  if(schneller)a={...a,empty:a.empty*.81,tactical:a.tactical*.81};
  const lauf=laufwerte[g.barrel],schlitten=schlittenFaktoren[g.slide]??{};
  const bremse=g.muzzle==='brake'&&variant!=='sturm';
  const linear=g.muzzle==='linear';
  if(lauf||bremse||linear||g.slide&&g.slide!=='standard'){
    a={...a,ads:a.ads*(lauf?.ads??1)*(linear?1.04:1),settle:a.settle*(linear?.86:1),range:reichweite(a.range,g),
      kick:a.kick*(lauf?.kick??1)*(bremse?.81:1)*(schlitten.kick??1),spread:a.spread*(schlitten.spread??1),
      rate:a.rate*(schlitten.rate??1),tactical:a.tactical*(schlitten.reload??1),empty:a.empty*(schlitten.reload??1)};
  }
  if(g.id==='gletscher')a={...a,range:weite50(g)};
  return capacity(g,variant)===a.cap?a:{...a,cap:capacity(g,variant)};
}
export function kontaktDauer(g,alt=g.alt){
  const basis=alt?.71:.41;
  return basis*(g.grip==='rush'?.85:g.grip==='weight'?1.14:1);
}
const clamp=x=>Math.max(0,Math.min(1,x));
const eps=1e-7;
export function baureihe(id){
  return neueSorte33(id)?7:neueSorte29fg(id)?6:zusatzSorte(id)?5:art100(id)?4:arsenal63[id]?3:undefined;
}
export function makeGun(id) {
  const reihe=baureihe(id);
  const cap=GUNS[id].cap,initial={harpoon:7,quad:4,gatling:240,bar:0,fern:10,flamer:120,bow:9,double:16,dual:0,m82:8,gl:3,rocket:2,sechser:6,taser:5};
  const drum=id==='tomahawk'?{beil136:true}:id==='judge'?{live128:31,liveLeft128:0,chamber128:0,chamberLeft128:0}:
    id==='snake'?{links128:cap/2,next128:0}:id==='lemat'?{schrot:1,schrotReserve:4}:id==='f2000'?{kanal:0}:id==='ksg'?{ksg:doppelrohr()}:id==='xm25'?{luft:false}:id==='quad'?{tubes:Array(4).fill(true),tube:0,seek:false}:
    id==='gatling'?{spin:0,phase:0,rotorIndex:0,temp:0,hot:false,motor:false,thermalAt:0}:
    kammern(id)?{chamber:0,chambers:Array(cap).fill('live'),chamberLoads:Array(cap).fill('normal')}:{};
  return {id,...(reihe?{baureihe:reihe}:{}),...drum,...(takesLoad(id)?{selected:'normal',stock:stockFor(id)}:{}),mag:id==='dual'?0:cap,left:id==='dual'?12:0,reserve:arsenal63[id]?.reserve??initial[id]??cap*3,
    spent:0,leftSpent:0,leftLoaded:id==='dual',alt:false,turn:'R',fireAt:0,leftFireAt:0,nextAt:0,
    count:0,...config({id}),silencer:gedaempft(config({id}).muzzle)};
}
export function createWeapons(){
  return {slots:[makeGun('pistol'),null,null],slot:0,grenades:0,underStock:ausgabe(),
    aim:0,near:0,sprint:0,reload:null,serial:0,events:[],pulses:[],mode:null,draw:-1,ready:0,
    burst:0,held:false,buffer:-1,dry:false,chain:0,last:-5,queuedReload:false};
}
export const current=w=>w.slots[w.slot];
// Bruchteile der Handbewegung, gemeinsam mit den Kontaktposen in arms.js.
// Die Inspektion hat keinen eigenen Feuer- oder Munitionszustand.
const checks={
  ...pruefung63,
  g18:[1.88,[.15,'grip'],[.42,'click'],[.65,'slide']],
  b93:[2.13,[.15,'grip'],[.43,'tick'],[.71,'spring']],
  p90:[2.28,[.16,'grip'],[.39,'unlatch'],[.67,'lock']],
  vector:[1.97,[.14,'grip'],[.42,'click'],[.64,'spring']],
  mp7:[1.81,[.12,'grip'],[.34,'tick'],[.72,'lock']],
  bizon:[2.35,[.15,'grip'],[.43,'unlatch'],[.65,'lock']],
  scar:[2.5,[.14,'grip'],[.47,'boltBack'],[.62,'boltForward']],
  aug:[2.28,[.16,'grip'],[.46,'unlatch'],[.72,'lock']],
  famas:[2.25,[.11,'grip'],[.37,'click'],[.73,'spring']],
  g36c:[2.23,[.15,'grip'],[.39,'unlatch'],[.61,'lock']],
  vss:[2.61,[.14,'grip'],[.43,'boltBack'],[.66,'boltForward']],
  spas:[2.55,[.11,'grip'],[.42,'lever'],[.62,'spring']],
  aa12:[2.31,[.13,'grip'],[.36,'unlatch'],[.69,'lock']],
  m60:[2.97,[.16,'grip'],[.35,'lid'],[.59,'belt'],[.78,'latch']],
  mg42:[2.68,[.13,'grip'],[.31,'lid'],[.54,'belt'],[.79,'latch']],
  harpoon:[2.4,[.17,'grip'],[.39,'string'],[.73,'lock']],
  quad:[2.46,[.14,'grip'],[.36,'click'],[.67,'latch']],
  gatling:[2.69,[.14,'grip'],[.35,'lid'],[.62,'belt'],[.78,'latch']],
  eagle:[2.27,[.14,'grip'],[.43,'click'],[.61,'spring']],
  rotation:[2.48,[.13,'grip'],[.34,'unlatch'],[.57,'lock'],[.72,'tick']],
  sechser:[2.62,[.13,'grip'],[.33,'open'],[.51,'index'],[.74,'latch']],
  pistol:[2.12,[.12,'grip'],[.44,'click'],[.55,'spring']],
  mp:[2.26,[.18,'grip'],[.43,'unlatch'],[.55,'lock']],
  bow:[2.56,[.15,'grip'],[.52,'string'],[.75,'grip']],
  revolver:[2.47,[.16,'grip'],[.32,'open'],[.52,'tick'],[.71,'latch']],
  rifle:[2.78,[.16,'grip'],[.42,'tick'],[.56,'tick'],[.75,'grip']],
  pump:[2.38,[.13,'grip'],[.43,'lever'],[.6,'spring']],
  carbine:[2.31,[.17,'grip'],[.38,'click'],[.67,'latch']],
  dual:[2.64,[.13,'grip','R'],[.45,'grip','L'],[.72,'grip','R']],
  double:[2.41,[.11,'grip'],[.32,'open'],[.59,'tick'],[.73,'latch']],
  lmg:[2.85,[.14,'grip'],[.32,'lid'],[.49,'belt'],[.72,'lock']],
  lever:[2.46,[.16,'grip'],[.4,'lever'],[.53,'spring'],[.72,'grip']],
  compact:[1.91,[.16,'grip'],[.35,'click'],[.63,'lock']],
  nail:[2.24,[.15,'grip'],[.36,'valve'],[.58,'spring'],[.73,'grip']],
  bar:[2.17,[.12,'grip'],[.46,'tick'],[.76,'grip']],
  flare:[2.06,[.12,'grip'],[.31,'open'],[.68,'latch']],
  rivet:[2.57,[.09,'grip'],[.35,'boltBack'],[.61,'boltForward']],
  shield:[2.36,[.15,'grip'],[.34,'unlatch'],[.71,'lock']],
  mp5:[2.1,[.15,'grip'],[.38,'boltBack'],[.58,'boltForward'],[.74,'lock']],
  uzi:[1.72,[.16,'grip'],[.48,'click'],[.69,'spring']],
  sg550:[2.43,[.17,'grip'],[.44,'unlatch'],[.59,'lock'],[.73,'click']],
  akm:[2.36,[.12,'grip'],[.38,'unlatch'],[.59,'lock']],
  fern:[2.94,[.14,'grip'],[.36,'tick'],[.56,'click'],[.76,'grip']],
  flamer:[2.38,[.14,'grip'],[.44,'valve'],[.72,'lock']],
  m82:[2.82,[.21,'grip'],[.43,'click'],[.57,'spring'],[.75,'grip']],
  gl:[2.31,[.15,'grip'],[.31,'open'],[.69,'latch']],
  rocket:[2.76,[.23,'grip'],[.47,'tick'],[.7,'lock']],
  taser:[1.84,[.14,'grip'],[.41,'unlatch'],[.67,'lock']]
};
// Auch die Handkamera liest die Prüfmarken. Die Aktionsliste bleibt privat.
export function pruefmarke(g,index){
  return checks[g.akimbo?'dual':g.id][index]?.[0];
}
function inspect(w,g,t,i,emit){
  const busy=i.aim||i.pressed||i.fire||i.alt||i.reload||i.use||i.sprint||i.jump||
    w.reload||w.outgoing||w.mode||w.queuedReload||w.burst||w.buffer>=t||t+eps<Math.max(g.fireAt,g.leftFireAt,w.ready)||w.near>.58;
  if(busy||w.inspect&&i.inspect){delete w.inspect;return;}
  const [duration,...marks]=checks[g.akimbo?'dual':g.id];
  if(!w.inspect)w.inspect={id:g.id,start:t,duration,mark:0};
  const a=w.inspect;
  // Kein Eintrag in w.events. Beim Abbruch verfallen nur die noch nicht
  // erreichten Prüfgeräusche, bereits bestätigte Schüsse laufen unabhängig.
  while(a.mark<marks.length&&t+eps>=a.start+marks[a.mark][0]*duration){
    const [at,action,hand]=marks[a.mark++];
    emit({...event(g.id,a.start+at*duration,action,hand),inspection:true});
  }
  if(t+eps>=a.start+duration)delete w.inspect;
}
const smooth=x=>(x=clamp(x),x*x*(3-2*x));
// Das Inventar darf beim Aufnehmen sofort wechseln. Die Hand beendet erst
// den mechanischen Hub und senkt dann die bisherige Waffe vollständig ab.
export function weaponView(w){
  const a=w.outgoing;
  if(!a)return w;
  return {...w,slot:0,slots:[a.gun],aim:a.aim,optic:a.optic,focus:a.focus,draw:a.draw};
}
// Kamera und Flugbahn folgen demselben Atemzug. Anders als ein Rückstoss
// ändert der Atem nie die eingegebene Blickrichtung des Spielers.
const still=Object.freeze({yaw:0,pitch:0});
export function weaponKick(s,impulse=s.w.impulse??0,motion=s.w.reducedMotion){
  const {w,t}=s;
  if(motion||!impulse)return 0;
  if(current(w).id==='g11'&&w.burst>0)return 0;
  const spec=weaponSpec(weaponView(w)),u=clamp((t-w.last)/Math.min(.29,spec.settle+.032+(anschlag(weaponView(w))-.12)*.31));
  // Schulter und Handgelenk geben kurz nach, fangen den Hub ab und kehren
  // gedämpft zurück. Die Blickrichtung bleibt beim Loslassen unverändert.
  const spring=(.59+.52*smooth(u/.123))*(1-smooth((u-.11)/.89));
  const settle=Math.sin(u*7.8)*Math.exp(-u*2.1)*(1-u);
  const doppelt=current(w).id==='nitro'&&w.pulses?.at(-1)?.lauf===2&&current(w).mag<2;
  return impulse*spec.kick*(doppelt?1.6:1)*.0029*(1-.54*(w.brace||0))*(spring+.22*settle);
}
export function breath({w,t,p},reduced=w.reducedMotion){
  const v=weaponView(w);
  const g=current(v);
  if(seitlich53(g))return still;
  const langglas=g.optic==='variable'?(g.bau53?.zoom??g.zoom):arsenal63[g.id]&&g.optic==='scope'||['rifle','fern','m82','bow','vss'].includes(g.id);
  if(!v.aim||!langglas||reduced)return still;
  const amplitude=smooth(v.aim)*(1-.946*smooth(v.focus||0))*(p.crouch?.64:1)*(1-.73*(v.brace||0))*(['brace','precision'].includes(wirksamerSchaft(g))?.57:1)*(g.id==='bow'?.46:g.id==='intervention'&&g.zubehoer==='cheek'?.45:g.id==='fern'?.59:1);
  return {yaw:amplitude*(.0024*Math.sin(1.31*t)+.00066*Math.sin(3.19*t)),
    pitch:amplitude*(.0037*Math.sin(1.76*t+.82)+.00083*Math.sin(2.83*t))};
}
export function zoom(w){
  const v=weaponView(w),g=current(v),optic=smooth(v.optic??g.zoom);
  if(g.optic!=='side'&&seitlich53(g))return 1;
  const factor=g.under?.active?1.18:g.akimbo?1:lupe33(g)?1+1.5*optic:g.optic==='diopter'?1.53:g.optic==='ladder'&&g.id==='c96'?1.45:g.optic==='iron'?1.29:g.optic==='prism'?4:
    g.optic==='variable'?1+5*optic:g.optic==='hybrid'?1+2*optic:g.optic==='side'?4-3*optic:g.optic==='thermal'?2+3*optic:g.optic==='carry'?1.65:g.optic!=='scope'?1:arsenal63[g.id]?arsenal63[g.id].zoom[0]+optic*(arsenal63[g.id].zoom[1]-arsenal63[g.id].zoom[0]):g.id==='vss'?2+3*optic:g.id==='rifle'?(variantFor(v,g)==='prisma'?3+3*optic:2.4+2.4*optic):
    g.id==='fern'?5+5*optic:g.id==='m82'?4+4*optic:1.85+1.45*optic;
  return 1+(factor-1)*smooth(v.aim);
}
export function resetTrigger(w){
  delete w.stand53;
  delete w.freigabe142;delete w.laser142;delete w.punkt142;delete w.aufbau142;
  abbruch136(w);delete w.ladung138;delete w.abgabe138;
  delete w.zug120;delete w.anlauf120;delete w.motor120;delete w.hieb120;delete w.abgabe120;
  resetHaende(w);
  delete w.lockOn;delete w.lostAt;delete w.motorAt;
  for(const gun of w.slots||[])if(gun?.id==='gatling'){
    gun.motor=false;
    if(gun!==w.slots[w.slot])gun.spin=0;
  }
  if(w.inspect)delete w.inspect;
  if(w.swing)delete w.swing;
  delete w.ignite;
  w.held=false; w.dry=false; w.burst=0; w.buffer=-1; w.chain=0; w.queuedReload=false;
}
export function cancelReload(w){
  delete w.switchUnder;
  w.reload=null;
  resetTrigger(w);
}
const umgreifen=e=>['senken','switch','anlegen'].includes(e.action);
export function wechselAbbruch(w){
  if(w.events.some(umgreifen))w.events=w.events.filter(e=>!umgreifen(e));
}
function draw(w,t,previous){
  delete w.schild53;delete w.salvenziel53;
  // Der Handwechsel zeigt nur eine Momentaufnahme. Der Funkkanal bleibt
  // ausschliesslich bei der real mitgeführten bzw. gelagerten Steuerung.
  delete previous.funk142;
  if(w.m2Stand136)einklappen136(w,t);
  delete w.wurf136;
  delete w.lauf138;delete w.stellen138;delete w.ziehen138;
  unterPause(previous,t);
  delete w.switchUnder;delete w.triggerLock;
  if(previous.id==='gatling'){previous.motor=false;previous.spin=0;}
  if(!w.outgoing||t>=w.draw){
    if(w.outgoing)w.pulses.length=0;
    const hold=handgriff100(previous.id)?hauptSpec(w,previous).rate:previous.id==='fern'?1.18:previous.id==='m82'?.24:previous.id==='pump'||previous.id==='spas'&&previous.fireMode==='pump'?.65:previous.id==='rifle'?.90:previous.id==='lever'?(previous.alt?.36:.59):previous.id==='bow'?.055:previous.id==='rivet'?.416:.097;
    const lower=Math.max(t,(w.pulses.at(-1)?.time??-10)+hold);
    w.outgoing={gun:previous,start:t,lower,aim:w.aim,focus:w.focus||0,
      optic:w.optic??+previous.alt,draw:w.draw,drop:0};
    w.draw=lower+(({compact:.073,fern:.196,flamer:.181,eagle:.12,sechser:.166,rotation:.17,uzi:.082,sg550:.134,akm:.128,m82:.204,gl:.16,rocket:.218,quad:.23,gatling:.29})[previous.id]??.105);
  }
  cancelReload(w);delete w.install;w.brace=0;w.aim=0;w.focus=0;w.optic=current(w).zoom;w.mode=null;
  if(current(w).id==='bow'&&!current(w).mag)w.queuedReload=true;
  w.ready=w.draw+(({compact:.084,fern:.335,flamer:.296,eagle:.165,sechser:.289,rotation:.267,uzi:.106,mp5:.135,sg550:.208,akm:.214,m82:.378,gl:.235,rocket:.389,quad:.42,gatling:.48})[current(w).id]??.14)*(current(w).grip==='rush'?.87:1);
  // Die alte Hand kann bei rascher Wahl schon unterwegs sein. Dann
  // bleibt nur das Umgreifen auf die tatsächlich sichtbare neue Waffe.
  w.events=w.events.filter(e=>!umgreifen(e)&&e.action!=='lock');
  if(w.outgoing.lower>=t-eps)schedule(w,w.outgoing.gun.id,w.outgoing.lower,'senken');
  schedule(w,current(w).id,w.draw,'switch');
  schedule(w,current(w).id,w.ready,'anlegen');
}
export function select(w,key,t=0){
  if(key==='first')key=0;
  const i=typeof key==='number'?key:w.slots.findIndex(g=>g?.id===key);
  if(!w.slots[i])return false;
  if(w.slot!==i){const previous={...current(w)};w.slot=i;draw(w,t,previous);}
  return true;
}
// Vorschau und Einrasten rechnen mit genau derselben Magazinbilanz. Auch
// ein geholsterter Partner kann beim Wechsel Patronen zurückgeben.
function overflow(g,old){
  let n=Math.max(0,g.reserve-Math.max(old.reserve,maxReserve(g.id)));
  for(const k in g.stock)n+=Math.max(0,g.stock[k]-Math.max(old.stock?.[k]||0,limit(g.id,k)));
  return n;
}
const needsChange=(g,left=false,k=g.selected)=>!!k&&!g.ksg&&(kammern(g.id)?
  (left?g.left>0&&g.leftChamberLoads[g.leftChamber]!==k:g.mag>0&&g.chamberLoads[g.chamber]!==k):wechseln128(g,left,k));
export function changeReason(g,v,k){
  if(!takesLoad(g.id)||k===g.selected&&!needsChange(g,false,k)&&(!g.akimbo||!needsChange(g,true,k)))return '';
  if(!validLoad(g.id,v,k))return 'Diese Sorte passt nicht.';
  if(!reserveOf(g,k))return 'Reserve leer · andere Sorte wählen.';
  const copy={...g,stock:{...g.stock}};
  if(g.ksg)return '';
  if(g.id==='snake'||g.id==='judge'||g.id==='nitro'){
    const probe={...copy,selected:k};
    const plan=ladeplan128(probe,GUNS[g.id],[]);
    return !plan&&needsChange(g,false,k)?'Reserve voll · erst Platz für die entnommene Ladung schaffen.':'';
  }
  if(einzeln100(g.id)||g.akimbo&&(g.id==='c96'||g.id==='sw500')){
    for(const left of g.akimbo?[false,true]:[false]){
      const list=roundsOf(g,left);
      if(list.length===capacity(g)&&list[0]!==k)addReserve(copy,list[0],1);
    }
    return overflow(copy,g)?'Reserve voll · erst Platz für die entnommene Ladung schaffen.':'';
  }
  const einzel=streifen(g.id)||['pump','spas','lever','sechser','sw500'].includes(g.id);
  if(einzel&&g.mag===capacity(g))addReserve(copy,kammern(g.id)?g.chamberLoads[g.chamber]:roundsOf(g)[0],1);
  if(!einzel)for(const left of g.akimbo?[false,true]:[false])
    for(const q of roundsOf(g,left))if(q!==k)addReserve(copy,q,1);
  return overflow(copy,g)?'Reserve voll · erst Platz für die entnommene Ladung schaffen.':'';
}
// Das zweite Magazin ist Teil des jeweiligen Exemplars. Schwenken bucht keine Reserve.
function zweiteLadung(g){return g.zweitRounds?.slice()??Array(g.zweitMag??0).fill('normal');}
function setzeZweit(g,list){
  g.zweitMag=list.length;
  if(list.some(k=>k!=='normal'))g.zweitRounds=list;
  else delete g.zweitRounds;
}
function ohneZweit(g){delete g.zweitMag;delete g.zweitAktiv;delete g.zweitRounds;}
function zweitStand(g){
  return g.magazine==='coupled'?{initialZweit:g.zweitMag,initialZweitAktiv:g.zweitAktiv,
    ...(g.zweitRounds?{initialZweitRounds:[...g.zweitRounds]}:{})}:{};
}
function schwenk(g){
  const aktiv=roundsOf(g),reserve=zweiteLadung(g);
  setRounds(g,reserve);setzeZweit(g,aktiv);g.zweitAktiv=!g.zweitAktiv;
}
export function planGun(g,variant,c,ziehen=true,w){
  if(!g.akimbo&&c?.akimbo===true)c=paarConfig(g.id,c);
  if(!validConfig(g,variant,c))return {ok:false,reason:'Diese Teile passen nicht zusammen.',gun:null};
  const gun=setConfig({...g},c),cap=capacity(gun,variant);
  if(g.ksg)gun.ksg=kopie(g.ksg);
  if(g.stock)gun.stock={...g.stock};
  if(g.chamberLoads)gun.chamberLoads=[...g.chamberLoads];
  if(g.chambers)gun.chambers=[...g.chambers];
  if(g.leftChambers){
    gun.leftChambers=[...g.leftChambers];gun.leftChamberLoads=[...g.leftChamberLoads];
  }
  if(g.id==='snake')kuerzen128(gun);
  else if(g.id!=='judge'&&!kammern(g.id))for(const left of [false,true]){
    const list=roundsOf(g,left);
    for(const k of list.splice(cap))addReserve(gun,k,1);
    setRounds(gun,list,left);
  }
  if(g.id==='g36c'||g.id==='sg550'){
    if(gun.magazine==='coupled'&&g.magazine!=='coupled'){
      const k=gun.selected??'normal',n=Math.min(30,reserveOf(gun,k));
      gun.zweitAktiv=false;setzeZweit(gun,Array(n).fill(k));addReserve(gun,k,-n);
    }else if(gun.magazine!=='coupled'&&g.magazine==='coupled'){
      for(const k of zweiteLadung(g))addReserve(gun,k,1);
      ohneZweit(gun);
    }
  }
  if(ziehen&&gun.akimbo&&!g.leftLoaded){
    const k=gun.selected??'normal',n=Math.min(cap-gun.left,reserveOf(gun,k));
    if(gun.id==='sw500')linkeTrommel(gun,n,k);
    else setRounds(gun,[...roundsOf(gun,true),...Array(n).fill(k)],true);
    if(gun.id==='lemat'){
      gun.leftSchrot=Math.min(1,gun.schrotReserve);
      gun.schrotReserve-=gun.leftSchrot;
    }
    addReserve(gun,k,-n);gun.leftLoaded=true;
    if(gun.id==='judge')for(let i=0;i<5;i++)laden128(gun,true,i);
  }
  const fehlt=overflow(gun,g);
  if(fehlt>0)
    return {ok:false,reason:'Reserve voll · '+fehlt+(fehlt===1?' freier Platz fehlt.':' freie Plätze fehlen.'),gun:null};
  return {ok:true,reason:'',gun,...unterPlan(g,gun,w)};
}
export function planConfig(w,c){
  return planGun(current(w),variantFor(w),c,true,w);
}
export function applyDefault(w,g){
  const q=w.mods?.[g.id],variant=variantFor(w,g);
  if(q?.config||q?.grip||variant){
    let c=config({id:g.id,...(q?.config||g),grip:q?.config?.grip??q?.grip??g.grip},variant);
    if(c.akimbo&&g.id==='pistol'&&w.mods?.dual?.grip)c={...c,grip:w.mods.dual.grip};
    if(c.extra==='fine'&&variant!=='prisma')c={...c,extra:'none'};
    const {gun}=planGun(g,variant,c,false);
    if(gun){delete g.rounds;delete g.leftRounds;delete g.under;ohneZweit(g);Object.assign(g,gun);
      if(g.under&&unterTypen(g).includes(q?.underLoad))g.under.selected=q.underLoad;}
  }
  const wahl=preference(w,g);
  initialAmmo(g,wahl);
  bestuecken128(g);
  if(g.magazine==='coupled'&&g.zweitMag&&g.baseLoad)setzeZweit(g,Array(g.zweitMag).fill(g.baseLoad));
  return g;
}
function nextLive(g,from){
  const cap=g.chambers.length;
  for(let n=0;n<cap;n++)if(g.chambers[(from+n)%cap]==='live')return (from+n)%cap;
  return from%cap;
}
// Nur eine Quelle leert Patronen aus einer wirklichen Trommel. Dabei
// entstehen weder leere Hülsen noch ein zweiter Schuss.
export function drain(g,n){
  return drawRounds(g,n,g.baseLoad??'normal');
}
function drawRounds(g,n,k){
  let total=Math.min(n,reserveOf(g,k));
  if(total)addReserve(g,k,-total);
  if(g.id==='quad'){
    const ladung=roundsOf(g);
    while(total<n&&ladung[0]===k){
      g.tubes[g.tube]=false;ladung.shift();total++;g.tube=naechstesRohr(g.tubes);
    }
    setRounds(g,ladung);
  }else if(kammern(g.id)){
    for(const h of g.leftChambers?['R','L']:['R']){
      const {rad,stellung,ladung,mag}=trommelFelder[h];
      for(let j=0;j<g[rad].length&&total<n;j++){
        const i=(g[stellung]+j)%g[rad].length;
        if(g[rad][i]==='live'&&g[ladung][i]===k){
          g[rad][i]='empty';g[ladung][i]=null;g[mag]--;total++;
        }
      }
      weiterschalten(g,h,0);
    }
  }else for(const l of [false,true]){
    if(total>=n)break;
    if(g.id==='judge'||g.id==='snake'){total+=entnehmen128(g,k,n-total,l);continue;}
    const list=roundsOf(g,l).filter(v=>{if(v!==k||total>=n)return true;total++;return false;});
    setRounds(g,list,l);
  }
  if(g.ksg&&total<n){
    const i=1-g.ksg.aktiv;
    g.ksg.rohre[i]=g.ksg.rohre[i].filter(v=>{if(v!==k||total>=n)return true;total++;return false;});
    if(g.ksg.zu===i&&!g.ksg.rohre[i].length)g.ksg.zu=g.mag?g.ksg.aktiv:null;
  }
  if(total<n&&g.zweitMag)setzeZweit(g,zweiteLadung(g).filter(v=>{
    if(v!==k||total>=n)return true;total++;return false;
  }));
  return total;
}
// Auch Nachschub während eines Handgriffs gehört zur gespeicherten Bilanz.
// Der Nachtrag darf weder den vorgeplanten Ablauf noch die Ladefolge ändern.
export function nachtrag(w,g,menge){
  if(current(w)!==g||!menge)return;
  const a=w.install??w.reload;
  if(!a||a.initialReserve===undefined)return;
  if(w.reload&&g.id!=='sechser'){
    // Ein Zugang nach dem Einrasten kann nur noch in die Reserve gehen.
    // Bei zwei Magazinen kann er dagegen noch die zweite Hand versorgen.
    const buch=a.zugang??=[],letzter=buch.at(-1);
    if(letzter?.[0]===a.at)letzter[1]+=menge;
    else buch.push([a.at,menge]);
  }else a.bonus=(a.bonus??0)+menge;
}
// Reserven werden nach Sorte verbucht. Keine fremde Patrone kann beim
// Bergen in der aktuell ausgewählten Sorte landen.
export function freieReserve(w,g){
  const swap=w.reload?.ammo&&current(w)===g&&(bank(g,g.selected)!=='reserve'||g.id==='snake'||g.id==='judge');
  return Math.max(0,maxReserve(g.id)-g.reserve-(swap?g.mag+g.left:0));
}
// Nur in Swissman und nur beim Bergen der Standardpatrone. Diese Gruppen
// teilen Sorten, Ladungsprofil und Waffenklasse. Unterläufe bleiben separat.
const familien=[['mp','mp5','uzi','vector','mp7','bizon','p90'],['pump','double','rotation','spas','aa12']];
export function transfer(w,g,source,preview=false,receipt){
  if(g===source||g.id!==(source.id==='dual'?'pistol':source.id))return 0;
  const familie=source.herkunft&&familien.find(q=>q.includes(g.id));
  const targets=familie?[g,...w.slots.filter(q=>q&&q!==g&&q!==source&&familie.includes(q.id))]:[g];
  // Eine gemeinsame Kopie für alle Empfänger und Sorten der Vorschau.
  const rest=preview?structuredClone(source):source;
  let total=0;
  for(const target of targets){
    let credited=0;
    if(g.id==='lemat'&&!(current(w)===target&&(w.reload||w.install))){
      const n=Math.min(8-target.schrotReserve,rest.schrotReserve+rest.schrot+(rest.leftSchrot??0));
      if(n>rest.schrotReserve+rest.schrot)rest.leftSchrot=0;
      if(n>rest.schrotReserve)rest.schrot=0;
      rest.schrotReserve=Math.max(0,rest.schrotReserve-n);
      if(!preview)target.schrotReserve+=n;
      credited+=n;
    }
    for(const k of target===g?loadTypes(g.id,variantFor(w,g)):['normal']){
      const main=bank(target,k)==='reserve';
      if(!main&&(w.reload||w.install)&&current(w)===target)continue;
      const room=main?freieReserve(w,target):limit(target.id,k)-reserveOf(target,k);
      if(room<=0)continue;
      const n=drawRounds(rest,room,k);
      if(!n)continue;
      credited+=n;
      if(!preview){
        addReserve(target,k,n);
        if(main)nachtrag(w,target,n);
      }
    }
    if(credited&&!preview)receipt?.(target,credited);
    total+=credited;
  }
  if(rest.dienst){
    rest.dienst.mag=Math.min(rest.dienst.mag,rest.mag);
    rest.dienst.reserve=Math.min(rest.dienst.reserve,rest.reserve);
  }
  return total;
}
export function pickup(w,item,t=0,preferred=w.slot,exemplar=false){
  // Eine Modellnummer kommt aus dem Schiessstand. Bei einem Fund wird stets
  // das konkrete Exemplar zurückgegeben bzw. weitergegeben.
  const practice=typeof item==='string';
  const id=practice?(item==='dual'?'pistol':item):item.id;
  if(id==='dual'){
    const mine=w.slots.find(g=>g?.id==='pistol');
    if(!mine)return item;
    transfer(w,mine,item);
    return item;
  }
  const i=targetSlot(w,id,preferred);
  if(i<0)return item;
  const old=w.slots[i],previous={...current(w)};
  if(old?.id===id&&!practice&&!exemplar){
    if(old!==item)transfer(w,old,item);
    return item;
  }
  const g=practice?(old?.id===id?old:w.rack?.[id]??applyDefault(w,makeGun(id))):item;
  if(practice&&id==='pistol'){
    // Eigene Kürzel für die beiden Prüfhaltungen der Korrex.
    g.akimbo=item==='dual';
  }
  if(old===g&&w.slot===i&&previous.akimbo===g.akimbo)return null;
  if(old?.id==='gatling'){old.motor=false;old.spin=0;}
  if(g.dienst)delete g.dienst;
  w.slots[i]=g;w.slot=i;draw(w,t,previous);
  // Ein bis dahin unbenutzter Geräteplatz hat noch keinen Array-Eintrag.
  // Das leere Fach muss auch nach JSON.stringify im Spielstand stehen.
  return old===g?null:old??null;
}
export function maxReserve(id){
  return reserve128[id]??({alpenblick:6,gotthard:30,murmeltier:3,gaemse:1,javelin:6,hornisse:6,billard:18,corner:102,compound:18,blade:12,mortar:12,tvrocket:7,sticky:24,ash12:70,cop357:32,martini:24,gm94:12,piat:6,s18:10,xm25:8,harpoon:12,bow:15,double:24,bar:0,dual:0,fern:20,flamer:240,m82:18,gl:4,rocket:3,quad:8,gatling:360,sechser:12,taser:8})[id]??GUNS[id].cap*5;
}
export const launcher=id=>['javelin','billard','hornisse','murmeltier'].includes(id)||werfer120(id)||id==='gm94'||id==='piat'||id==='xm25'||id==='quad'||id==='gl'||id==='rocket'||id==='sechser';
export function specialSupply(w,g,practice=false,factor=1){
  if(!g.stock||current(w)===g&&(w.reload||w.install))return;
  if(g.id==='lemat')g.schrotReserve=practice?8:Math.min(8,g.schrotReserve+Math.ceil(2*factor));
  const loaded=g.chamberLoads?[...g.chamberLoads,...(g.leftChamberLoads??[])]:[...(g.rounds??[]),...(g.leftRounds??[]),...(g.zweitRounds??[])];
  for(const k in g.stock){
    const max=limit(g.id,k),used=loaded.filter(v=>v===k).length;
    const n=practice?Math.min(max-used,Math.ceil(max*.6)):g.stock[k]+Math.ceil((mengeFür(g.id,k,'nachschub')??Math.min(6,max*.3))*factor);
    g.stock[k]=Math.max(g.stock[k],Math.min(max,n));
  }
}
export function supplies(w,practice=false,factor=1){
  for(const g of w.slots)if(g&&g.id!=='bar'){
    specialSupply(w,g,practice,factor);
    if(!practice&&launcher(g.id))continue;
    const n=practice?(g.id==='bow'?8:g.id==='double'?16:Math.min(GUNS[g.id].cap*3,maxReserve(g.id))):maxReserve(g.id);
    const swap=w.reload?.ammo&&g===current(w)&&(bank(g,g.selected)!=='reserve'||g.id==='snake'||g.id==='judge');
    const ziel=practice||swap?Math.min(n,maxReserve(g.id)-g.mag-g.left):n;
    const menge=Math.ceil(Math.max(0,ziel-g.reserve)*factor);
    g.reserve+=menge;
    nachtrag(w,g,menge);
  }
}
// Die Digitaloptik misst entlang der Blickachse. Der Schuss übernimmt
// nur die Entfernung, kein Zielobjekt und keine spätere Messung.
export function messweite(s){
  if(!s.flags||s.w.aim<.72)return null;
  const hit=wall(s,eyes(s.p),vec(s.p.yaw,s.p.pitch),GUNS.xm25.range);
  return hit.body&&hit.d>=4&&hit.d<GUNS.xm25.range?hit.d:null;
}
export function muzzle(s,hand='R',haupt=false,lauf){
  const p=s.p,w=weaponView(s.w),g=current(w),sign=hand==='L'?-1:1;
  if(g.id==='corner'){
    const punkt=ecke(s)
    if(punkt)return {x:punkt.x,y:punkt.y,z:punkt.z}
  }
  const unten=!haupt&&g.under?.active;
  const f=(haupt?hauptSpec:weaponSpec)(w,g).reach-w.near*.31-(!haupt&&zentral(g)?.005:0);
  const edge=(w.wallSide||0)*(1-w.aim);
  // Bei zwei Patronen wird zuerst die rechte Kammer abgeschlagen.
  // Die Laserschiene bleibt unabhängig von der Belegung mittig.
  const links=lauf===1||lauf==null&&handVorrat(g,hand)===1;
  const [seitlich,tief]=haupt?[0,0]:zwilling128(g.id)&&lauf!=null?
    [(lauf?1:-1)*doppel128[g.id]/1000,0]:g.id==='double'?
    [(links?-1:1)*mp43Abstand(g.barrel)/1000,0]:laufversatz(g,hand);
  // Die Schulterbewegung folgt derselben sanften Kurve wie in arms.js.
  const schulter=g.id==='f2000'?1-2*smooth((-(p.lean||0)-.01)/.22):sign;
  const side=seitlich+(g.id==='quad'?(g.tube%2?.046:-.046):0)+(p.lean||0)+schulter*(g.akimbo?.227-.087*w.aim:.161*(1-w.aim))-edge*.105;
  const down=tief+(unten?unterlaufPunkt(g).down:0)+(g.id==='quad'?(g.tube<2?-.046:.046):g.id==='gatling'?-.036:0)+.159-.095*w.aim+.21*w.near+.115*w.sprint*(1-w.aim);
  const ahead=Math.cos(p.pitch)*f+Math.sin(p.pitch)*down;
  return {x:p.x+Math.sin(p.yaw)*ahead+Math.cos(p.yaw)*side,
    y:p.y+(p.eye??1.65)+Math.sin(p.pitch)*f-Math.cos(p.pitch)*down,
    z:p.z-Math.cos(p.yaw)*ahead+Math.sin(p.yaw)*side};
}
// Die Schiene dient auch als Bezugspunkt im Handmodell. Ausschliesslich
// der Blick auf die Architektur bestimmt den Zielpunkt der Justierung.
export function laserRay(s,hand='R',zweit=false){
  const {p}=s,w=weaponView(s.w),g=current(w);
  if(zweit&&!(g.id==='af2011'&&g.beschlag==='doppelpunkt'&&mitLaser(g.laser)))return null;
  const {right,up,back}=laserOffset(g,hand,variantFor(w,g),zweit);
  const kopf=g.id==='corner'&&ecke(s);
  const eye=kopf||eyes(p),yaw=kopf?kopf.yaw:p.yaw;
  const origin=kopf?{x:kopf.x,y:kopf.y,z:kopf.z}:muzzle(s,hand,true),axis=vec(yaw,p.pitch);
  const high=vec(yaw,p.pitch+Math.PI*.5);
  const side=vec(yaw+Math.PI*.5);
  const range=hauptSpec(w,g).range;
  const distance=Math.max(1.6,s.flags?wall(s,eye,axis,range).d:range);
  // Den zweiten Lichtpunkt neben dem ersten halten. Die Schussrichtung
  // bleibt unabhängig von beiden Zielhilfen.
  const versatz=zweit?Math.sign(right)*Math.min(.18,.03+distance*.008):0;
  const direction={};
  for(const k of ['x','y','z']){
    origin[k]+=side[k]*right+high[k]*up-axis[k]*back;
    direction[k]=eye[k]+axis[k]*distance+side[k]*versatz-origin[k];
  }
  const norm=Math.hypot(direction.x,direction.y,direction.z);
  for(const k of ['x','y','z'])direction[k]/=norm;
  return kopf?{origin,direction,range,kopf}:{origin,direction,range};
}
function event(id,time,action,hand='R',type='mechanic'){return {type,id,time,action,hand};}
function schedule(w,id,time,action,hand='R',type){
  let i=w.events.length;
  while(i&&w.events[i-1].time>time)i--;
  w.events.splice(i,0,event(id,time,action,hand,type));
  return w.events[i];
}
function service(w,time,emit){
  // Spielstände aus der ersten Ausgabe können die Hülse nach dem
  // Schliessen des Verschlusses enthalten. Auch diese Einträge bedienen.
  for(let i=0;i<w.events.length;){
    if(w.events[i].time>time+eps){i++;continue;}
    emit(w.events.splice(i,1)[0]);
  }
}
export function installDuration(id,before,after,loadLeft){
  if(before.barrel!==after.barrel&&(sdLauf(before.barrel)||sdLauf(after.barrel)))
    return after.akimbo?2.1:before.magazine!==after.magazine||before.support!==after.support?1.82:1.22;
  if(before.support!==after.support&&(modul(before)||modul(after)))return before.magazine!==after.magazine?1.55:1.14;
  if(before.magazine!==after.magazine&&[before.magazine,after.magazine].some(istTrommel))return after.akimbo?1.46:1.03;
  if(loadLeft)return id==='revolver'?1.18:.84;
  if(before.magazine!==after.magazine)return ['rotation','lmg'].includes(id)?.94:.74;
  if(before.vorderschaft!==after.vorderschaft&&before.muzzle!==after.muzzle)return 1.36;
  if(before.gehaeuse!==after.gehaeuse)return .93;
  if(before.vorderschaft!==after.vorderschaft)return .81;
  if(before.detail!==after.detail||before.zubehoer!==after.zubehoer||before.beschlag!==after.beschlag)return .76;
  return before.akimbo!==after.akimbo?.49:.425;
}
function install(w,g,t,emit,before,after){
  const loadLeft=after.akimbo&&!g.leftLoaded;
  const duration=installDuration(g.id,before,after,loadLeft);
  resetTrigger(w);
  // Beim Abnehmen der Koppelung kann nur das zweite Magazin eine
  // Sonderladung tragen. Auch diese Reserve vor der Rückgabe sichern.
  w.install={...zweitStand(g),...(specialState(g)||g.zweitRounds?{ammo:storeAmmo(g)}:{}),id:g.id,start:t,duration,before,after,loadLeft,locked:false,
    initial:g.mag,initialLeft:g.left,initialReserve:g.reserve,wasLoaded:g.leftLoaded,
    ...(loadLeft&&g.id==='lemat'?{initialSchrot:g.schrotReserve}:{})};
  w.aim=0;w.brace=0;w.focus=0;
  w.ready=Math.max(w.ready,t+duration);
  emit(event(g.id,t,before.muzzle!==after.muzzle?'suppressor':'grip'));
}
function sorteWechseln(w,g,load,t){
  delete g.losePatronen;
  if(g.id==='metalstorm'&&g.bau53)delete g.bau53.rohre;
  g.selected=load;
  if(g.id==='lemat')g.alt=false;
  if(g.ksg)g.ksg.wahl[g.ksg.aktiv]=load;
  if(g.id==='quad')sicherung(w,g);
  if(!g.under?.active)beginReload(w,g,t);
}
export function commitConfig(w,c,t,emit=()=>{},load,underLoad,feldprobe){
  const g=current(w);
  if(!g||g.funk142!=null||w.switchUnder||g.under?.pump!=null||w.install||w.reload||w.outgoing||w.mode||w.contact||w.swing||w.burst||
    !Number.isFinite(t)||t+eps<Math.max(g.fireAt,g.leftFireAt,w.ready,g.nextAt))return false;
  const plan=planConfig(w,c);
  if(!plan.ok)return false;
  if(underLoad!==undefined&&!unterTypen(plan.gun).includes(underLoad))return false;
  const swap=load!==undefined&&load!==g.selected;
  if(swap&&(!takesLoad(g.id)||changeReason(plan.gun,variantFor(w,g),load)))return false;
  const before=config(g);
  // Eine reine Feldmontage auf der Werkbank ändert keine Profilwerte.
  // Sie benutzt trotzdem die normale Bewegung und die Einrastmarke.
  if(!feldprobe&&!Object.keys(before).some(k=>before[k]!==c[k])){
    if(underLoad!==undefined)g.under.selected=underLoad;
    if(swap)sorteWechseln(w,g,load,t);
    return true;
  }
  install(w,g,t,emit,before,config(plan.gun));
  if(feldprobe)w.install.feld58=structuredClone(feldprobe);
  if(underLoad!==undefined)w.install.underLoad=underLoad;
  if(swap)w.install.load=load;
  return true;
}
function processInstall(w,g,t,emit){
  const a=w.install;
  const time=a.start+a.duration*.69;
  if(t+eps>=time&&!a.locked){
    // Zwischen Bestätigung und Einsetzen kann Nachschub eintreffen.
    const plan=planConfig(w,a.after);
    if(!plan.ok){
      delete w.install;
      emit({type:'hint',text:plan.reason});
      return;
    }
    a.initialReserve=g.reserve;
    delete a.bonus;
    if(a.before.extra!==a.after.extra)delete g.losePatronen;
    delete g.rounds;delete g.leftRounds;delete g.under;
    ohneZweit(g);Object.assign(g,plan.gun);
    if(plan.stock){w.underStock=plan.stock;w.pulses.length=0;}
    if(a.underLoad!==undefined)g.under.selected=a.underLoad;
    a.locked=true;
    if(a.before.zoom!==a.after.zoom||a.before.optic!==a.after.optic)w.optikAb=time;
    w.optic=g.zoom;
    emit(event(g.id,time,'lock',a.loadLeft?'L':'R'));
  }
  if(t+eps>=a.start+a.duration){
    delete w.install;
    if(a.load)sorteWechseln(w,g,a.load,t);
    else if(belegungGeaendert128(g.id,a.before,a.after))beginReload(w,g,t);
  }
}
function activate(w,g,t,emit){
  const id=g.id,modes=fireModes(id),variant=variantFor(w,g);
  if(id==='xm25'){
    g.luft=!g.luft;w.buffer=-1;emit({...event(id,t,'mode'),luft:g.luft});return;
  }
  if(id==='quad'||id==='gatling'){
    if(id==='quad'){
      if(!sicherung(w,g)){emit({type:'hint',text:'Rauch und Signal · nur freier Schuss'});return;}
      g.seek=!g.seek;delete w.lockOn;delete w.lostAt;
    }
    else g.motor=!g.motor&&!g.hot&&!!g.mag;
    w.buffer=-1;emit(event(id,t,'mode'));return;
  }
  if(id==='judge'){
    if(g.mag<2&&(!g.akimbo||g.left<2))return;
    if(g.mag>1)drehen128(g);
    if(g.akimbo&&g.left>1)drehen128(g,true);
    w.ready=t+.155;w.buffer=-1;emit(event(id,t,'index'));
    const kammer=g.akimbo&&(g.turn==='L'&&g.left||!g.mag)?g.chamberLeft128:g.chamber128;
    emit({type:'hint',text:'Kammer '+(kammer+1)+' · '+loadName(id,hauptPatrone(w,g))});return;
  }
  if(id==='sechser'){
    if(g.mag<2)return;
    g.chamber=nextLive(g,g.chamber+1);
    w.ready=t+.155;w.buffer=-1;emit(event(id,t,'index'));
    emit({type:'hint',text:'Kammer '+(g.chamber+1)+' · '+loadName(id,g.chamberLoads[g.chamber])});return;
  }
  if(id==='pump'){
    w.ready=t+.43;
    emit(event(id,t,'shove','R','melee'));
    return;
  }
  const c=config(g),previous=g.alt;
  if(id==='lemat'||id==='neostead'){
    g.alt=!g.alt;
    const text=id==='lemat'?(g.alt?'Zentraler Schrotlauf':'Trommel'):
      g.alt?'Wechselfolge beim Nachladen · '+loadName(id,g.selected)+' / '+loadName(id,g.selected==='normal'?'slug':'normal'):'Einzelsorte beim Nachladen';
    emit({type:'hint',text});
  }else if(id==='revolver'||id==='rsh12'){
    if(!g.mag&&!g.left||g.alt)return;
    g.alt=true;
  }else if(modes.length>1){
    c.fireMode=modes[(modes.indexOf(c.fireMode)+1)%modes.length];
    setConfig(g,c);
  }else if(id==='pistol'){
    if(sdLauf(c.barrel)){emit({type:'hint',text:sdHinweis});return;}
    if(!['standard','suppressor'].includes(c.muzzle)){
      emit({type:'hint',text:'Aufsatz montiert · für Schalldämpfer unter U die Mündung wechseln'});return;
    }
    c.muzzle=c.muzzle==='suppressor'?'standard':'suppressor';
    if(!validConfig(g,variant,c)){
      emit({type:'hint',text:'Mündung · Durch Umbau belegt'});return;
    }
    setConfig(g,c);
  }else if(id!=='lever'&&hatZoom(g)&&!g.akimbo){
    setConfig(g,{...c,zoom:1-c.zoom});w.optikAb=t;
  }
  else if(arsenal63[id]||launcher(id)||['taser','eagle','rifle','fern','m82','bow'].includes(id))return;
  else g.alt=!g.alt;
  const duration=id==='pistol'?.63:id==='revolver'||id==='rsh12'?.22:.13;
  const action=id==='pistol'?'suppressor':id==='revolver'||id==='rsh12'?'cock':'mode';
  w.mode={id,start:t,duration,previous};
  w.ready=t+duration;
  w.burst=0; w.buffer=-1;
  emit(event(id,t,action));
  if(id==='pistol')schedule(w,id,t+.53,'lock');
}
// Uneingesetzte Reserve bleibt bei jedem Abbruch vollständig im Inventar.
// Eine Patrone oder ein Magazin wechselt den Besitzer erst beim Einrasten.
export function drumReload(g,t){
  const chambers=[...g.chambers],order=[],amount=reserveOf(g,g.selected??'normal');
  if(g.mag===chambers.length&&needsChange(g)&&amount)order.push(g.chamber);
  for(let n=0;n<chambers.length&&order.length<amount;n++){
    const j=(g.chamber+n)%chambers.length;
    if(chambers[j]!=='live')order.push(j);
  }
  if(g.id==='sw500')return trommelPlan(g,t,order);
  const marks=[[.11,'grip'],[.26,'open'],[.42,'eject']];
  order.forEach((j,n)=>marks.push([.88+n*.56,'shell','R',j]));
  const duration=marks.at(-1)[0]+.52;
  marks.push([duration-.14,'latch'],[duration,'ready']);
  return {id:g.id,start:t,duration,marks,at:0,empty:!g.mag,initial:g.mag,initialLeft:0,closing:false,
    chambers,chamber:g.chamber,order,initialReserve:g.reserve};
}
// Die Vorschau nimmt auch die Reihenfolge der Hände, die Restmunition
// und die tatsächlich freien Kammern aus dem laufenden Modell.
export function ladezeit(w,g=current(w)){
  const probe={...w,reload:null};
  // Eine Vorgabe kann bereits Akimbo anzeigen, bevor die linke Trommel
  // zum ersten Mal gezogen wurde. Für die Vorschau bleibt sie noch leer.
  if(g.id==='sw500'&&g.akimbo&&!g.leftLoaded){
    g={...g};
    linkeTrommel(g,0,g.selected);
  }
  beginReload(probe,g,0);
  return probe.reload?.duration??0;
}
const specialState=g=>!!(g.bau53?.rohre||g.id==='judge'||g.id==='snake'||zentral(g)||wechselrohre(g)||g.ksg||g.id==='sw500'||g.rounds||g.leftRounds||g.baseLoad||g.selected&&g.selected!=='normal'||g.chamberLoads?.some(k=>k&&k!=='normal'));
function beginReload(w,g,t,manuell=false){
  const {id,mag,left}=g, spec=hauptSpec(w,g);
  // R nimmt das Seil vorzeitig zurück. Die Ersatzkartusche wird beim
  // normalen Einsetzen abgebucht, nie zusätzlich zur automatischen Rückkehr.
  if(id==='gaemse'&&w.seil136){
    if(!g.reserve)return;
    delete w.seil136;
  }
  if(zentral(g)){
    const r=zentralPlan(g,t);
    if(r){w.reload={...r,ammo:storeAmmo(g)};resetTrigger(w);}
    return;
  }
  if(id==='snake'||id==='judge'||id==='nitro'){
    const marks=[],plan=ladeplan128(g,spec,marks);
    if(!plan)return;
    marks.push([plan.duration,'ready']);
    w.reload={id,kind:id,start:t,...plan,marks,at:0,empty:!mag||!!g.akimbo&&!left,initial:mag,initialLeft:left,
      initialReserve:g.reserve,initialSpent:g.spent,initialLeftSpent:g.leftSpent,ammo:storeAmmo(g),closing:false};
    resetTrigger(w);return;
  }
  const mix=g.id==='metalstorm'&&g.bau53?.rohre;
  const k=g.selected??'normal',change=!mix&&needsChange(g)||g.akimbo&&needsChange(g,true);
  const folge=wechselrohre(g)?rohrfolge(g,spec.cap-mag,reserveOf):null;
  const amount=folge?folge.length:reserveOf(g,mix?mix[(g.count+mag)%4]:k);
  if(g.magazine==='coupled'&&(manuell||!change&&g.zweitMag>mag&&zweiteLadung(g)[0]===k)){
    w.reload={kind:'koppeln',id,start:t,duration:.61,marks:[[.06,'grip'],[.16,'unlatch'],[.24,'out'],[.36,'insert'],[.421,'lock'],[.61,'ready']],
      at:0,initial:mag,initialLeft:left,initialReserve:g.reserve,empty:!mag,closing:false,...zweitStand(g),...(specialState(g)?{ammo:storeAmmo(g)}:{})};
    resetTrigger(w);return;
  }
  const holster=!g.akimbo&&!mag&&left&&!kammern(id)&&!streifen(id)&&roundsOf(g,true)[0]===k;
  if(id==='bar'||!amount&&!holster||!change&&mag>=spec.cap&&(!g.akimbo||left>=spec.cap)||
    change&&!folge&&changeReason(g,variantFor(w,g),k))return;
  const empty=!mag||(g.akimbo&&!left);
  let duration=empty?spec.empty:spec.tactical, marks=[],hands;
  function magazine(start,len,side,isEmpty){
    const out={uzi:.29,akm:.36,m82:.345}[id]??.32;
    const lock={uzi:.655,akm:.72,m82:.68}[id]??.69;
    const phases=[[.1,'grip'],[.2,'unlatch'],[out,'out'],[lock-.071,'insert'],[lock,'lock']];
    if(isEmpty){
      if(id==='mp5'||id==='g3')phases.splice(1,0,[.18,'boltBack']);
      if(id==='m82')phases.push([.815,'boltBack'],[.91,'boltForward']);
      else phases.push([.84,id==='mp5'||id==='g3'?'boltForward':'slide']);
    }
    for(const [frac,action] of phases)marks.push([start+frac*len,action,side]);
  }
  function cylinder(start,len,side){
    for(const [v,k] of [[.1,'grip'],[.19,'open'],[.31,'eject'],[.55,'insert'],[.65,'lock'],[.84,'slide']])
      marks.push([start+v*len,k,side]);
  }
  if(id==='sw500'&&g.akimbo){
    const plan=trommelPaar(g,t,amount);
    if(plan){w.reload={...plan,ammo:storeAmmo(g)};resetTrigger(w);}
    return;
  }else if(g.akimbo&&(id==='double'||id==='c96')){
    ({duration,hands}=festeLadung(g,spec,duration,amount,needsChange,marks,GUNS[id].cap));
    if(!hands.length)return;
  }else if(einzeln100(id)){
    const reihenfolge=g.akimbo?seitenfolge(g):['R'];
    const bedarf=[],seiten=[];
    let rest=holster&&!amount?roundsOf(g,true).findIndex(q=>q!==k):amount;
    if(rest<0)rest=left;
    for(const hand of reihenfolge){
      const list=roundsOf(g,hand==='L');
      const n=Math.min(rest,Math.max(+(list[0]!==k),spec.cap-list.length));
      if(n>0){rest-=n;bedarf.push(n);seiten.push(hand);}
    }
    if(!seiten.length)return;
    duration=einzelPlan(g,spec,bedarf,seiten,marks);
    if(g.akimbo)hands=seiten;
  }else if(g.akimbo){
    // Eine Seite bleibt am Griff, die andere ist im Holster. Bei knapper
    // Reserve wird nur ein tatsächlich versorgbares Magazin gewechselt.
    const ammo=hand=>hand==='L'?left:mag;
    let rest=amount;
    hands=seitenfolge(g).filter(hand=>{
      const need=spec.cap-(needsChange(g,hand==='L')?0:ammo(hand));
      if(need<=0||rest<=0)return false;
      rest-=Math.min(rest,need);
      return true;
    });
    const len=duration*(hands.length===2?.82:1);
    duration=len*hands.length;
    hands.forEach((hand,i)=>(id==='revolver'?cylinder:magazine)(i*len,len,hand,!ammo(hand)));
  }else if(streifen(id)){
    const n=Math.min(Math.max(+change,spec.cap-mag),amount),plaetze=GUNS[id].cap;
    if(n>plaetze)duration*=1.52;
    streifenPlan(id,n,duration,marks,plaetze);
  }else if(kammern(id)){
    w.reload=drumReload(g,t);
    if(g.leftLoaded){
      w.reload.initialLeft=left;
      if(g.leftSpent)w.reload.initialLeftSpent=g.leftSpent;
    }
    if(specialState(g))w.reload.ammo=storeAmmo(g);
    resetTrigger(w);
    return;
  }else if(id==='flare'||id==='gl'){
    marks=[[.1,'grip'],[.19,'open'],[.27,'eject'],[.52,'insert'],[.67,'lock'],[.83,'latch']].map(([n,k])=>[n*duration,k]);
  }else if(id==='quad'||id==='gatling'){
    marks=(id==='quad'?[[.09,'grip'],[.15,'unlatch'],[.35,'out'],[.60,'insert'],[.78,'lock'],[.90,'latch']]:
      [[.09,'grip'],[.15,'lid'],[.36,'out'],[.58,'insert'],[.69,'belt'],[.80,'lock'],[.90,'latch']])
      .map(([n,k])=>[n*duration,k]);
  }else if(id==='rocket'){
    marks=[[.09,'grip'],[.18,'unlatch'],[.25,'out'],[.58,'insert'],[.74,'lock'],[.86,'latch']].map(([n,k])=>[n*duration,k]);
  }else if(id==='flamer'){
    marks=[[.09,'grip'],[.17,'unlatch'],[.28,'out'],[.58,'insert'],[.73,'lock'],[.87,'valve']].map(([n,k])=>[n*duration,k]);
  }else if(id==='double'){
    marks=[[.09,'grip'],[.2,'open'],[.32,'eject'],[.58,'insert'],[.68,'lock'],[.84,'latch']].map(([n,k])=>[n*duration,k]);
  }else if(id==='lever'){
    const n=Math.min(Math.max(+change,spec.cap-mag),amount),abstand=g.magazine==='long'?.40:.38;
    duration=.31+n*abstand+.28;
    marks=[[.13,'open'],[.29,'grip']];
    for(let i=1;i<=n;i++)marks.push([.31+abstand*i,'shell']);
    marks.push([duration-.13,'latch']);
  }else if(id==='garand'){
    marks=[[.08,'grip'],[.18,'boltBack'],[.53,'insert'],[.69,'lock'],[.82,'boltForward']].map(([n,k])=>[n*duration,k]);
  }else if(art100(id)==='belt'||['lmg','mg42','m60','pkm'].includes(id)){
    marks=[[.07,'grip'],[.18,'lid'],[.34,'out'],[.53,'insert'],[.63,'belt'],[.76,'lock']];
    if(empty)marks.push([.89,'boltBack'],[.938,'boltForward']);
    marks=marks.map(([n,k])=>[n*duration,k]);
  }else if(id==='nail'){
    marks=[[.08,'grip'],[.19,'open'],[.31,'out'],[.58,'insert'],[.7,'lock'],[.845,'valve']].map(([n,k])=>[n*duration,k]);
  }else if(id==='pump'||id==='spas'||id==='ksg'){
    const n=Math.min(Math.max(+change,spec.cap-mag),amount);
    const abstand=g.magazine==='long'?.49:.46;
    duration=.33+n*abstand+.32;
    marks.push([.12,'open'],[.33,'grip']);
    for(let i=1;i<=n;i++)marks.push([.33+abstand*i,'shell']);
    marks.push([duration-.14,'lock']);
  }else if(id==='harpoon'){
    marks=[[.11,'grip'],[.32,'string'],[.52,'insert'],[.77,'lock']].map(([v,k])=>[v*duration,k]);
  }else if(id==='bow'){
    marks=[[.12,'grip'],[.29,'string'],[.74,'lock'],[.99,'insert']].map(([v,k])=>[v*(duration/GUNS.bow.empty),k]);
  }else if(id==='revolver')cylinder(0,duration,'R');
  else magazine(0,duration,'R',!mag);
  marks.push([duration,'ready']);
  w.reload={id,start:t,duration,marks,at:0,empty,initial:mag,initialLeft:left,closing:false};
  if(id==='quad')Object.assign(w.reload,{tubes:[...g.tubes],filled:kassette(g)});
  if(specialState(g))w.reload.ammo=storeAmmo(g);
  if(folge)w.reload.folge=folge;
  if(hands)w.reload.hands=hands;
  w.reload.initialReserve=g.reserve;
  if(g.spent)w.reload.initialSpent=g.spent;
  if(g.leftSpent)w.reload.initialLeftSpent=g.leftSpent;
  resetTrigger(w);
}
const clips=new Set([...wechsel63,'g18','b93','p90','vector','mp7','bizon','scar','aug','famas','g36c','vss','aa12','eagle','fern','rotation','pistol','dual','mp','carbine','compact','rifle','shield','rivet','mp5','uzi','sg550','akm','m82','taser','rocket']);
export const usesMagazine=id=>clips.has(id);
// Ein zweiter Impuls vor dem Entriegeln beschleunigt den noch offenen Weg.
// Zeitleiste und Handpose behalten dabei die schon erreichte Phase.
function fastReload(w,g,t,emit){
  const r=w.reload;
  if(!r||r.kind==='koppeln'||r.fast||!clips.has(g.id)||t-r.start>.27||t-r.start<.035||
    r.at>1||!r.initial||g.akimbo&&!r.initialLeft)return;
  // Kein zweites Restmagazin wegwerfen, wenn nach dem ersten Einsetzen
  // keine einzige Ersatzpatrone mehr für die andere Hand bliebe.
  if(r.kind==='snake'&&!schnell128(g,r.seiten128))return;
  if(r.hands?.length===2&&reserveOf(g,g.selected??'normal')<=capacity(g))return;
  r.start=t-(t-r.start)*schnell;
  verkürzen(r);
  emit({type:'hint',text:'Schnellwechsel · Restmagazin fällt'});
}
const schnell=.68;
function verkürzen(r){
  r.fast=true;
  r.duration*=schnell;
  for(const mark of r.marks)mark[0]*=schnell;
}
function processReload(w,g,t,emit){
  const r=w.reload;
  while(r&&r.at<r.marks.length&&r.start+r.marks[r.at][0]<=t+eps){
    const [offset,action,hand='R']=r.marks[r.at++],time=r.start+offset;
    if(action==='eject'){
      const sitze=g.id==='judge'?kammern128(g,hand==='L').flatMap((k,i)=>k?[]:[i]):[];
      if(kammern(g.id)){
       const {rad}=trommelFelder[hand];
       g[rad]=g[rad].map((k,j)=>{
        if(k!=='spent')return k;
        sitze.push(j);
        return 'empty';
       });
      }
      const counter=hand==='L'?'leftSpent':'spent';
      for(let i=0;i<g[counter];i++){
        const chamber=g.id==='nitro'?i:sitze[i]??(hand==='L'?g.left:g.mag)+i;
        emit({...event(g.id,time,'eject',hand,'case'),index:i,chamber,...(g.id==='nitro'?{lauf:i}:{})});
      }
      g[counter]=0;
    }
    if(action==='out'&&r.kind==='snake'){
      const lauf=r.marks[r.at-1][3],n=lauf?g.mag-g.links128:g.links128;
      if(r.fast||!n){
        const remaining=abwerfen128(g,lauf);
        emit({type:'spentMag',id:g.id,magazine:g.magazine,remaining,hand,time,lauf});
      }
    }else if(action==='out'&&r.kind!=='koppeln'&&clips.has(g.id)){
      const key=hand==='L'?'left':'mag',remaining=g[key];
      if(!remaining||r.fast){
        setRounds(g,[],hand==='L');
        if(!istTrommel(g.magazine)||r.fast)emit({type:'spentMag',id:g.id,magazine:g.magazine,remaining,hand,time});
      }
    }
    const k=action==='shell'&&r.folge?r.folge[r.at-1-r.marks.findIndex(m=>m[1]==='shell')]:g.selected??'normal';
    if(action==='shell'&&(r.kind==='judge'||r.kind==='nitro')){
      laden128(g,hand==='L',r.marks[r.at-1][3]);
    }else if(action==='shell'&&r.kind==='zentral'){
      g.schrotReserve--;g[hand==='L'?'leftSchrot':'schrot']=1;
    }else if(action==='shell'){
      if(kammern(g.id)){
        const j=r.marks[r.at-1][3],order=hand==='L'?r.leftOrder:r.order;
        const {rad,ladung,mag,stellung}=trommelFelder[hand];
        if(g[rad][j]==='live')addReserve(g,g[ladung][j],1);
        else g[mag]++;
        if(g[mag]===1||r.ammo&&j===order[0]&&g[ladung][g[stellung]]!==k)g[stellung]=j;
        g[rad][j]='live';g[ladung][j]=k;
      }else{
        const left=hand==='L',list=roundsOf(g,left);
        if(!reserveOf(g,k)&&!g.akimbo&&einzeln100(g.id)){
          const andere=roundsOf(g,true);
          if(andere[0]!==k)continue;
          setRounds(g,andere.slice(1),true);
          addReserve(g,k,1);
        }
        if(list.length===capacity(g))addReserve(g,list.shift(),1);
        if(g.ksg||streifen(g.id))list.push(k);else list.unshift(k);
        setRounds(g,list,left);
      }
      addReserve(g,k,-1);
    }
    if(r.kind==='snake'&&action==='lock')laden128(g,false,r.marks[r.at-1][3]);
    else if(g.id==='metalstorm'&&g.bau53?.rohre&&action==='lock')ladeMix53(g);
    else if(r.kind==='koppeln'&&action==='lock')schwenk(g);
    else if(g.id==='quad'&&action==='lock'){
      verriegle(g,r);sicherung(w,g);
    }else if(action===(g.id==='bow'?'insert':'lock')&&!['pump','spas','lever','sechser','ksg','sw500'].includes(g.id)){
      if(g.id==='six12')g.spent=0;
      const left=hand==='L',list=roundsOf(g,left);
      if(list.some(q=>q!==k)){
        for(const q of list)addReserve(g,q,1);
        list.length=0;
      }
      const n=Math.min(capacity(g)-list.length,reserveOf(g,k));
      list.push(...Array(n).fill(k));addReserve(g,k,-n);
      if(!g.akimbo&&!r.initial&&g.left>0&&!left&&canPair(g.id)){
        const other=roundsOf(g,true);
        while(list.length<capacity(g)&&other[0]===k)list.push(other.shift());
        setRounds(g,other,true);
      }
      setRounds(g,list,left);
    }
    if(action==='ready')w.reload=null;
    const empty=!(hand==='L'?r.initialLeft:r.initial);
    const schnell=action==='shell'&&(g.zubehoer==='speedloader'||
      (g.id==='sw500'||g.id==='rhino')&&g.extra==='speedloader');
    emit({...event(g.id,time,action,hand),empty,variant:variantFor(w,g),
      ...(r.kind==='koppeln'?{koppeln:true}:{}),
      ...(r.kind==='judge'&&action==='shell'?{chamber:r.marks[r.at-1][3]}:{}),
      ...((r.kind==='snake'||r.kind==='nitro')&&r.marks[r.at-1][3]!=null?{lauf:r.marks[r.at-1][3]}:{}),
      ...(g.id==='quad'&&action==='lock'?{tubes:g.tubes.slice()}:{}),
      ...(g.id==='flare'&&action==='lock'?{load:k}:{}),
      ...(schnell?{schnell:true,erster:r.marks[r.at-2]?.[1]!=='shell'}:{}),...(kammern(g.id)&&action==='shell'?{chamber:r.marks[r.at-1][3]}:{})});
  }
}
// Jeder neue Ladevorgang besitzt eine Anfangsbilanz. Dieselben Marken wie im
// Spiel noch einmal auf einer Kopie ablaufen lassen. Die Schnellladung darf
// genau das Magazin verlieren, das die Hand zu diesem Zeitpunkt abgelegt hat.
export function pruefeWechsel(w,g,t){
  const r=w.reload;
  const ganze=(n,limit)=>Number.isInteger(n)&&n>=0&&n<=limit;
  const cap=capacity(g),max=g.altReserve??maxReserve(g.id);
  if(!ganze(r.initial,cap)||!ganze(r.initialLeft,cap)||!ganze(r.initialReserve,max)||
    !Number.isFinite(r.start)||r.start<0||r.start>t||typeof r.closing!=='boolean'||
    r.fast!==undefined&&r.fast!==true||!g.leftLoaded&&r.initialLeft)return false;
  const spent=r.initialSpent??0,leftSpent=r.initialLeftSpent??0;
  if(!ganze(spent,huelsen100(g.id)||['revolver','double','gl','flare','sw500'].includes(g.id)?cap-r.initial:0)||
     !ganze(leftSpent,sammeltHuelsen(g.id)&&g.leftLoaded?cap-r.initialLeft:0))return false;
  const gun={...g,mag:r.initial,left:r.initialLeft,reserve:r.initialReserve,spent,leftSpent};
  // Die aktuelle Belegung kann bereits Nachschub enthalten, der im
  // rekonstruierten Anfangsbestand erst später verbucht wird.
  delete gun.losePatronen;
  if(r.kind==='zentral'){
    if(!zentral(g)||!ganze(r.initialSchrot,8)||!r.initialSchrot)return false;
    gun.schrotReserve=r.initialSchrot;
    if(g.akimbo){
      if(!ganze(r.schrotRechts,1)||!ganze(r.schrotLinks,1))return false;
      gun.schrot=r.schrotRechts;gun.leftSchrot=r.schrotLinks;
    }else gun.schrot=0;
  }else if(r.initialSchrot!==undefined)return false;
  if(g.id==='quad'){
    if(!Array.isArray(r.tubes)||r.tubes.length!==4||!r.tubes.every(q=>typeof q==='boolean')||
       r.tubes.filter(Boolean).length!==gun.mag)return false;
    gun.tubes=[...r.tubes];gun.tube=naechstesRohr(gun.tubes);
  }
  if(kammern(g.id)){
    if(!Array.isArray(r.chambers)||r.chambers.length!==cap||!ganze(r.chamber,cap-1))return false;
    gun.chambers=[...r.chambers];gun.chamber=r.chamber;gun.spent=r.chambers.filter(q=>q==='spent').length;
    if(g.akimbo){
      if(!Array.isArray(r.leftChambers)||r.leftChambers.length!==cap||!ganze(r.leftChamber,cap-1)||
         r.leftChambers.filter(q=>q==='live').length!==gun.left||gun.left&&r.leftChambers[r.leftChamber]!=='live'||
         r.leftChambers.filter(q=>q==='spent').length!==leftSpent||r.leftChambers.some(q=>!['spent','empty','live'].includes(q)))return false;
      gun.leftChambers=[...r.leftChambers];gun.leftChamber=r.leftChamber;
    }
    if(gun.chambers.filter(q=>q==='live').length!==gun.mag||gun.mag&&gun.chambers[gun.chamber]!=='live'||
      gun.chambers.some(q=>!['spent','empty','live'].includes(q)))return false;
  }
  if(r.kind==='koppeln'){
    if(!['g36c','sg550'].includes(g.id)||g.magazine!=='coupled'||r.fast||r.closing||!ganze(r.initialZweit,30)||typeof r.initialZweitAktiv!=='boolean')return false;
    gun.zweitAktiv=r.initialZweitAktiv;delete gun.zweitRounds;gun.zweitMag=r.initialZweit;
    if(r.initialZweitRounds!==undefined)gun.zweitRounds=r.initialZweitRounds;
    if(!r.ammo){delete gun.rounds;delete gun.leftRounds;}
  }
  if(r.ammo){
    if(g.ksg&&(!r.ammo.ksg||!validAmmo({...gun,ksg:r.ammo.ksg,selected:r.ammo.selected})))return false;
    if(!g.ksg&&r.ammo.ksg!==undefined)return false;
    delete gun.rounds;delete gun.leftRounds;
    Object.assign(gun,storeAmmo(r.ammo));
    if(!validAmmo(gun,variantFor(w,g))||gun.selected!==g.selected)return false;
  }else if(specialState(gun)||r.kind==='koppeln'&&!validAmmo(gun,variantFor(w,g)))return false;
  if(g.id==='quad'&&JSON.stringify(r.filled)!==JSON.stringify(kassette(gun)))return false;
  const probe={...w,reload:null};
  beginReload(probe,gun,r.start,r.kind==='koppeln');
  const a=probe.reload,still=()=>{};
  if(!a||a.kind!==r.kind||JSON.stringify(a.seiten128)!==JSON.stringify(r.seiten128)||JSON.stringify(a.folge)!==JSON.stringify(r.folge)||a.empty!==r.empty||JSON.stringify(a.order)!==JSON.stringify(r.order))return false;
  if(JSON.stringify(a.leftOrder)!==JSON.stringify(r.leftOrder)||JSON.stringify(a.dauern)!==JSON.stringify(r.dauern))return false;
  if(r.closing){
    if(!['pump','spas','lever','ksg'].includes(g.id)||!g.mag||!Number.isFinite(r.duration))return false;
    const elapsed=r.duration-(g.id==='lever'?.28:.32);
    if(elapsed<0||elapsed>=a.duration||elapsed+r.start>t+eps)return false;
    const at=a.marks.findIndex(m=>m[0]>elapsed+eps);
    if(at<0||!r.initial&&!a.marks.slice(0,at).some(m=>m[1]==='shell'))return false;
    schliessen(a,g.id,at,r.duration);
  }
  if(!ganze(r.at,a.marks.length-1))return false;
  const zugang=r.zugang??[];
  if(!Array.isArray(zugang)||zugang.length>r.at+1)return false;
  if(r.fast){
    if(!clips.has(g.id)||!r.initial||g.akimbo&&!r.initialLeft)return false;
    // Ein Nachtrag füllt nur die Hauptreserve. Für die zweite Hand zählt
    // derselbe ausgewählte Vorrat wie beim Schnellwechsel im Spiel.
    const sorte=gun.selected??'normal';
    const früh=bank(gun,sorte)==='reserve'?zugang.reduce((n,m)=>m?.[0]<=1?n+m[1]:n,gun.reserve):reserveOf(gun,sorte);
    if(a.hands?.length===2&&früh<=cap)return false;
    if(a.kind==='snake'&&!schnell128(gun,a.seiten128))return false;
    verkürzen(a);
  }
  if(r.duration!==a.duration||JSON.stringify(r.hands)!==JSON.stringify(a.hands)||
     JSON.stringify(r.marks)!==JSON.stringify(a.marks))return false;
  let k=0;
  for(let j=0;j<=r.at;j++){
    const m=zugang[k];
    if(m?.[0]===j){
      if(!Array.isArray(m)||m.length!==2||!ganze(m[1],max-gun.reserve)||!m[1])return false;
      gun.reserve+=m[1];k++;
    }
    const zeit=a.start+a.marks[j][0];
    if(j===r.at){
      if(t>zeit+1/120+eps)return false;
    }else{
      if(t+eps<zeit)return false;
      processReload(probe,gun,zeit,still);
    }
  }
  if(r.bonus!==undefined){
    if(g.id!=='sechser'||!ganze(r.bonus,maxReserve(g.id)))return false;
    gun.reserve+=r.bonus;
  }
  return (r.kind!=='koppeln'||g.zweitAktiv===gun.zweitAktiv&&JSON.stringify(zweiteLadung(g))===JSON.stringify(zweiteLadung(gun))&&JSON.stringify(roundsOf(g))===JSON.stringify(roundsOf(gun)))&&
    (g.id!=='quad'||g.tube===gun.tube&&JSON.stringify(g.tubes)===JSON.stringify(gun.tubes))&&
    (!r.ammo||JSON.stringify(storeAmmo(gun))===JSON.stringify(storeAmmo(g)))&&
    (!g.chambers||g.chamber===gun.chamber&&JSON.stringify(g.chambers)===JSON.stringify(gun.chambers))&&
    k===zugang.length&&g.mag===gun.mag&&g.left===gun.left&&g.reserve===gun.reserve&&
    (!g.leftChambers||g.leftChamber===gun.leftChamber&&JSON.stringify(g.leftChambers)===JSON.stringify(gun.leftChambers))&&
    g.schrot===gun.schrot&&g.leftSchrot===gun.leftSchrot&&g.schrotReserve===gun.schrotReserve&&g.spent===gun.spent&&g.leftSpent===gun.leftSpent;
}
function schliessen(r,id,at,dauer){
  r.closing=true;r.duration=dauer;
  r.marks.length=at;
  r.marks.push([dauer-.14,id==='lever'?'latch':'lock'],[dauer,'ready']);
}
// Partielle Deckung kann eine Mündung versperren, obwohl die Kamera
// durch die Tür sieht. Die andere Hand übernimmt nur, wenn sie bereit ist.
export function muzzleBlocked(s,hand){
  if(!s.flags)return false;
  const g=current(s.w),eye=eyes(s.p),dir=vec(s.p.yaw,s.p.pitch);
  const start=muzzle(s,hand,g.id==='double');
  const zu=p=>!clear(s,eye,p,0)||!!wall(s,p,dir,.31).body;
  if(zwilling128(g.id)&&laeufe128(g,hand==='L').some(({lauf})=>zu(muzzle(s,hand,false,lauf))))return true;
  if(g.id==='double'&&(zu(muzzle(s,hand))||g.fireMode==='both'&&handVorrat(g,hand)>1&&zu(muzzle(s,hand,false,1))))return true;
  if(zu(start))return true;
  if(g.under?.active||!sdLauf(g.barrel)&&!aufsatzLaenge(g,variantFor(s.w,g)))return false;
  const {width,height,offsetY}=suppressorSize(g.id);
  const right=vec(s.p.yaw+Math.PI*.5),up=vec(s.p.yaw,s.p.pitch+Math.PI*.5);
  return [-1,1].some(sign=>[right,up].some(axis=>{
    const d=(axis===right?sign*width/2:offsetY+sign*height/2)/1000;
    return zu({x:start.x+axis.x*d,y:start.y+axis.y*d,z:start.z+axis.z*d});
  }));
}
function availableHand(s,t){
  const g=current(s.w);
  if(g.id==='corner'){
    const kopf=ecke(s)
    if(kopf)return kopf.frei?'R':null
  }
  if(!g.akimbo){
    const v=variantFor(s.w,g);
    return (zwilling128(g.id)||laufDelta(g,v)||aufsatzLaenge(g,v))&&muzzleBlocked(s,'R')?null:'R';
  }
  for(const h of festeSalve(g.id)&&s.w.burst?[g.turn]:[g.turn,g.turn==='R'?'L':'R']){
    const left=h==='L';
    if(handVorrat(g,h)&&(left?g.leftFireAt:g.fireAt)<=t+eps&&!muzzleBlocked(s,h))return h;
  }
}
function unterSchuss(s,g,time,emit){
  const {w}=s,u=g.under,id=g.support,spec=weaponSpec(w,g),load=u.rounds[0];
  const bild=schussbild(s,g,spec,'R',time),serial=++w.serial,seed=(Math.imul(serial,1664525)+1013904223)>>>0;
  const origin=muzzle(s);
  u.rounds.shift();u.ready=time+spec.rate;
  const last=!u.rounds.length;
  if(id==='repetier')u.pump=time;
  if(id!=='automatik'&&id!=='flamme'){u.spent=true;u.caseLoad=load;}
  else if(id!=='flamme')schedule(w,id,time+.06,'eject','R','case');
  w.last=time;w.pulses.push({time,hand:'R',seed,serial,under:id,load,last,suppress:false,cocked:false,alt:false});
  if(w.pulses.length>8)w.pulses.shift();
  emit({...event(id,time,last?'last':'fire','R','shot'),...config(g),silencer:false,silent:false,
    carrier:g.id,carrierVariant:variantFor(w,g),variant:null,tuning:null,owner:'player',serial,seed,last,alt:false,load,
    ...bild,origin,direction:vec(bild.yaw,bild.pitch),damage:spec.damage,pellets:spec.pellets,range:spec.range});
}
// Der Schlitten beeinflusst das Intervall innerhalb der Salve. Nach
// dem letzten Schuss bleibt die ursprüngliche Verschlusspause erhalten.
function schussIntervall(g,spec,rest,alt=g.alt){
  const id=g.id;
  if(id==='snake'&&g.fireMode==='burst')return rest>1?spec.rate:.295;
  if(id==='an94'&&g.fireMode==='burst')return rest>1?1/30:.253;
  if(id==='g11'&&g.fireMode==='burst')return rest>1?.034:.265;
  if(g.fireMode==='burst'&&(id==='b93'||id==='compact')){
    const faktor=schlittenFaktoren[g.slide]?.rate??1;
    return rest>1?(id==='b93'?.067:.084)*faktor:spec.rate/faktor;
  }
  return id==='lever'&&alt?.425*(g.extra==='lever'?.864:1):id==='vector'&&rest===2?.049:id==='nail'&&alt?.291:spec.rate;
}
function shoot(s,g,time,emit,hand='R',marke){
  const {w}=s,{id}=g,spec=weaponSpec(w,g,hand),load=cartridge(w,g,hand);
  const bild=schussbild(s,g,spec,hand,time),serial=++w.serial,fromChamber=hand==='L'?g.leftChamber:g.chamber;
  if(g.akimbo)g.turn=festeSalve(id)&&w.burst>1?hand:hand==='L'?'R':'L';
  const key=hand==='L'?'left':'mag';
  const dualLoad=id==='double'||id==='nail'||id==='rivet';
  const paired=dualLoad&&(id==='double'?g.fireMode==='both':g.alt)&&g[key]>=2;
  const alt=dualLoad?paired:g.alt;
  const schrot=zentral(g);
  // Beide Mündungen werden vor dem ersten Rückstoss ausgewertet.
  // Auch bei gleichem Kaliber bleiben die Flugereignisse unabhängig.
  const salve=zwilling128(id)?laeufe128(g,hand==='L').map(({lauf,load},i)=>{
    const a=i?hauptSpec(w,g,hand,load):spec;
    return {lauf,load,origin:muzzle(s,hand,false,lauf),damage:a.damage,pellets:a.pellets,range:a.range,
      ...(i?schussbild(s,g,a,hand,time):bild)};
  }):null;
  const cost=salve?salve.length:id==='tkb059'?3:id==='bar'||schrot?0:paired||id==='flamer'&&alt?2:1;
  const teile=id==='cop357'?{fromChamber:g[key]-1}:id==='quad'?{tube:g.tube,target:g.seek?{id:w.lockOn.id,generation:w.lockOn.generation}:null}:
    id==='gatling'?{rotorIndex:g.rotorIndex}:{};
  const list=hand==='L'?g.leftRounds:g.rounds;
  const getrennt=id==='double'&&paired&&(load==='explosive'||list&&list[0]!==list[1]);
  // Die Mündung der COP hängt von der noch gefüllten Kammer ab.
  const blick=id==='corner'&&ecke(s);
  const origin=blick?{x:blick.x,y:blick.y,z:blick.z}:muzzle(s,hand);
  // Der Doppelabzug bleibt ein Impuls. Bei gleicher Ladung gehen beide
  // Garben zusammen auf die Reise, mit je einem eigenen Startpunkt.
  const links=id==='double'&&paired?muzzle(s,hand,false,1):null;
  if(id==='double')teile.lauf=g[key]===1?1:0;
  // Vor dem Verbrauch festhalten, auch wenn zwei Impulse in dasselbe Bild fallen.
  if(id==='metalstorm')teile.lauf=(g.bau53?.rohre?g.count:capacity(g)-g.mag)%4;
  if(salve)teile.lauf=salve.length===2?2:salve[0].lauf;
  if(id==='judge')teile.kammer128=hand==='L'?g.chamberLeft128:g.chamber128;
  if(schrot)g[hand==='L'?'leftSchrot':'schrot']=0;
  else if(id==='snake')abzug128(g,salve);
  else if(id==='judge')drehen128(g,hand==='L',true);
  else if(g.ksg)rohrSchuss(g,time);
  else if(list)setRounds(g,list.slice(cost),hand==='L');
  else g[key]-=cost;
  if(kammern(id)){
    const {rad,ladung,huelsen}=trommelFelder[hand];
    g[ladung][fromChamber]=null;
    g[rad][fromChamber]='spent';
    weiterschalten(g,hand,1);
    g[huelsen]++;
  }
  if(g.bau53?.gurt)gurtFolge53(g);
  const last=schrot||g[key]<(id==='tkb059'?3:1);
  if(id==='gatling'){
    g.temp=Math.min(1,g.temp+1/60);g.hot=g.temp>=1-1e-9;
    g.phase=g.rotorIndex/6;
    if(g.hot||last)g.motor=false;
  }
  const variant=variantFor(w,g),silencer=gedaempft(config(g,variant).muzzle,g.barrel);
  const suppress=silencer||id==='vss',cocked=(id==='revolver'||id==='rsh12')&&g.alt;
  const action=suppress?'silenced':id==='bow'||id==='luchs'?'bolt':cocked?'cocked':id==='double'&&paired||salve?.length===2?'both':last?'last':'fire';
  if(!schrot&&(id==='revolver'||huelsen100(id)))g[hand==='L'?'leftSpent':'spent']+=id==='nitro'?cost:1;
  if(id==='revolver'||id==='rsh12')g.alt=false;
  if(id==='double'||id==='flare'||id==='gl')g[hand==='L'?'leftSpent':'spent']+=cost;
  if(g.akimbo||arsenal63[id]?.modus.includes('auto')||['g18','b93','p90','vector','mp7','bizon','scar','aug','famas','g36c','vss','aa12','m60','mg42','gatling','mp','carbine','lmg','compact','mp5','uzi','sg550','akm','eagle','rotation'].includes(id))w.chain=(time-w.last<spec.rate+.052)?w.chain+1:1;
  else w.chain=1;
  w.last=time;
  const seed=(Math.imul(serial,1664525)+1013904223)>>>0;
  if(id==='quad'){
    g.tubes=[...g.tubes];g.tubes[g.tube]=false;g.tube=naechstesRohr(g.tubes);
    if(last)delete w.lockOn;
  }
  const damage=id==='nail'||id==='rivet'?werkzeugSchaden(id,load,alt?(id==='nail'?145:265):GUNS[id].damage):
    alt&&id==='bar'?Math.round(135*spec.damage/67):spec.damage;
  // carrier im Ereignis bezeichnet die Hauptwaffe eines Unterlaufs.
  const {carrier,...teilewahl}=config(g,variant);
  const shot={...event(id,time,action,hand,'shot'),...teilewahl,...(id==='shield'?{shieldCarrier:carrier}:{}),silencer,owner:'player',serial,origin,alt,load,tuning:variant,
    ...bild,...teile,seed,damage,
    pellets:spec.pellets*(id==='double'&&paired?2:1),range:id==='bar'&&alt?spec.range+.32:spec.range,
    silent:id==='luchs'||lautlos120(id)||suppress||load==='soft'||id==='taser'||id==='bow'||id==='bar'||id==='nail'&&(!alt||g.extra==='cover')||id==='harpoon',last,variant};
  if(marke){
    const {x,y,z}=marke.punkt;
    shot.yaw=Math.atan2(x-origin.x,origin.z-z);
    shot.pitch=Math.atan2(y-origin.y,Math.hypot(x-origin.x,z-origin.z));
    shot.ziel136=marke.ziel;shot.winkel=true;
  }
  if(blick){
    shot.yaw+=blick.yaw-s.p.yaw
    shot.winkel=true
  }
  if(id==='compound'){
    shot.zug=w.abgabe120??1
    delete w.abgabe120
    if(last)w.queuedReload=true
  }
  if(id==='gotthard'){
    impuls138(s,g,shot,emit);
    if(g.bau53?.impuls)shot.magnet53=true;
  }
  if(id==='gaemse')haken136(s,g,emit);
  if(id==='mortar'){
    Object.assign(shot,moerser142(s,origin)??{pitch:wurf(shot.pitch,w.hoch120)})
    if(g.paar53)salve53(s,g,shot,peilziel142(s),emit)
  }
  shot.direction=vec(shot.yaw,shot.pitch);
  if(id==='xm25'&&g.luft)shot.zuendweg=messweite(s);
  if((id==='g11'||id==='an94')&&w.burst)shot.folge=w.burst;
  g.count++;
  if(!['bar','flamer','taser','bow','luchs','hornisse','gaemse','murmeltier','gotthard'].includes(id)){
    const zuwachs=id==='m2'?(w.m2Stand136?.031:.038):id==='pkm'?.023:arsenal63[id]?.modus.includes('auto')?.067:id==='mg42'?.029:['p90','vector','mp7','bizon','scar','aug','famas','g36c','vss','aa12','m60','g18','b93','mp','mp5','uzi','lmg','sg550','akm'].includes(id)?.082:['pistol','shield','compact'].includes(id)?.185:.32;
    g.heat=clamp(heatAt(g,time)+zuwachs*cost);
    g.heatedAt=time;
    if(id==='m2'&&g.heat===1){
      schedule(w,id,time+.085,'boltBack');
      emit({type:'hint',text:'M2 · Lauf überhitzt · 2,8 s Kühlpause',duration:1.6});
    }
  }
  if(id!=='bar'){
    const interval=id==='metalstorm'?(w.burst>1?(g.zubehoer==='takt'?.036:.053):(g.beschlag==='kuehler'?.23:.35)):schussIntervall(g,spec,w.burst,alt);
    g[hand==='L'?'leftFireAt':'fireAt']=time+interval;
    if(id==='gotthard'&&g.pause138>time)g.fireAt=g.pause138;
    if(g.akimbo)g.nextAt=g.handwahl?time:time+interval*paarTakt(g);
  }
  w.pulses.push({time,hand,seed,serial,fireMode:g.fireMode,...teile,load,last,suppress,cocked,alt,...(kammern(id)?{fromChamber}:{}),...(id==='g11'||id==='an94'?{folge:w.burst}:{}),...(art100(id)?{rate:spec.rate}:{})});
  if(links&&getrennt)w.pulses.at(-1).linkeLadung=list?.[1]??'normal';
  if(w.pulses.length>8)w.pulses.shift();
  if(id==='f2000'){
    // Der vordere Kanal hält drei Hülsen zurück. Die vierte löst die
    // Gruppe aus. Beim letzten Schuss wird auch ein Rest ausgeschoben.
    g.kanal++;
    if(last||g.kanal===4){
      for(let i=0;i<g.kanal;i++)schedule(w,id,time+.032+i*.019,'eject',hand,'case');
      g.kanal=0;
    }
    if(last)schedule(w,id,time+.12,'slide',hand);
  }else if(schrot){
    schedule(w,id,time+.11,'cock',hand);
  }else if(salve){
    if(id!=='nitro'){
      for(const {lauf} of salve)schedule(w,id,time+.016,'eject',hand,'case').lauf=lauf;
      if(last)schedule(w,id,time+.048,'slide',hand);
    }
  }else if(art100(id)){
    zyklus100(id,spec.rate,last,(ab,aktion)=>schedule(w,id,time+ab,aktion,hand,aktion==='eject'?'case':'mechanic'));
  }else if(id==='k31'){
    schedule(w,id,time+.27,'boltBack');schedule(w,id,time+.31,'eject',hand,'case');
    schedule(w,id,time+.61,'boltForward');
  }else if(id==='g11'||id==='sw500'){
    // Hülsenlos bzw. Auswurf erst beim Öffnen der Trommel.
  }else if(id==='pump'||id==='ksg'||id==='spas'&&g.fireMode==='pump'){
    schedule(w,id,time+.23,'pumpBack');
    schedule(w,id,time+.41,'eject',hand,'case');
    schedule(w,id,time+.62,'pumpForward');
  }else if(id==='fern'){
    for(const [delay,k] of [[.22,'boltLift'],[.44,'boltBack'],[.79,'boltForward'],[1.08,'boltClose']])schedule(w,id,time+delay,k);
    schedule(w,id,time+.53,'eject',hand,'case');
  }else if(id==='rifle'){
    for(const [delay,k] of [[.19,'boltLift'],[.35,'boltBack'],[.59,'boltForward'],[.84,'boltClose']])schedule(w,id,time+delay,k);
    schedule(w,id,time+.425,'eject',hand,'case');
  }else if(id==='lever'){
    const duration=alt?.425*(g.extra==='lever'?.864:1):spec.rate;
    schedule(w,id,time+duration*.28,'lever');
    schedule(w,id,time+duration*.481,'eject',hand,'case');
    schedule(w,id,time+duration*.8,'latch');
  }else if(id==='gatling'){
    schedule(w,id,time+.014,'eject',hand,'case');
    schedule(w,id,time+.027,'belt');
  }else if(['lmg','m60','mg42','pkm'].includes(id)){
    schedule(w,id,time+.02,'eject',hand,'case');
    schedule(w,id,time+.054,'belt');
  }else if(id==='rivet'){
    schedule(w,id,time+.114,'boltBack');
    schedule(w,id,time+.284,'spring');
    schedule(w,id,time+.416,'boltForward');
  }else if(id==='m82'){
    schedule(w,id,time+.08,'boltBack');
    schedule(w,id,time+.115,'eject',hand,'case');
    schedule(w,id,time+.213,'boltForward');
  }else if(id==='sechser'){
    schedule(w,id,time+.15,'index');
  }else if(id==='flamer'||id==='flare'||id==='gl'||id==='rocket'||id==='quad'||id==='harpoon'||id==='taser'){
    // Der Akku bleibt im Griff. Die Signalhülse kommt erst beim Öffnen heraus.
  }else if(id==='nail'){
    schedule(w,id,time+(alt?.169:.088),'valve');
  }else if(id==='bow'){
    if(g.magazine==='cassette'&&g.mag){
      // Einzelschuss bleibt Einzelschuss. Der nächste Bolzen kommt aus
      // dem gebuchten Vorrat, bis die Sehne wieder eingerastet ist.
      schedule(w,id,time+spec.rate*.24,'string');
      schedule(w,id,time+spec.rate*.61,'lock');
    }else w.queuedReload=true;
  }else if(id!=='revolver'&&id!=='double'&&id!=='bar'){
    schedule(w,id,time+.016,'eject',hand,'case');
    if(last)schedule(w,id,time+.048,'slide',hand);
  }
  if(w.burst>0)w.burst--;
  if(id==='flamer'&&g.mag<(g.alt?2:1))delete w.ignite;
  if(salve){
    salve.forEach((teil,i)=>{
      const nummer=i?++w.serial:serial;
      emit({...shot,...teil,serial:nummer,seed:(Math.imul(nummer,1664525)+1013904223)>>>0,
        direction:vec(teil.yaw,teil.pitch),
        ...(salve.length===2?{serialPair:serial,salve128:true,zweit128:i===1}:{})});
    });
  }else if(getrennt){
    // Beide Läufe besitzen ihre eigene Patrone, auch im Flug und nach einem Speicherpunkt.
    for(let lauf=0;lauf<2;lauf++){
      const k=list?.[lauf]??'normal',b=loadedSpec(id,variant,k);
      const nummer=lauf?++w.serial:serial;
      const info=schussbild(s,g,b,hand,time);
      emit({...shot,...info,serial:nummer,serialPair:serial,lauf,origin:lauf?links:origin,seed:(seed+lauf*16807)>>>0,
        direction:vec(info.yaw,info.pitch),load:k,alt:false,pellets:b.pellets,range:reichweite(b.range,g),damage:b.damage});
    }
  }else{
    if(links)shot.zweiterUrsprung=links;
    emit(shot);
  }
}
const abkuehlung=.125;
export const heatAt=(g,t)=>clamp((g.heat||0)-Math.max(0,t-(g.heatedAt??t))*abkuehlung);
// Die Sperre sitzt an der Waffe. Das bereits gespeicherte Temperaturmaximum
// mit Zeitstempel genügt auch bei Platzwechsel, Nachladen und Kontrollpunkten.
export const m2Pause=(g,t)=>g.id==='m2'&&g.heat===1&&Number.isFinite(g.heatedAt)?
  Math.max(0,g.heatedAt+.35/abkuehlung-t):0;
export function support(s){
  const p=s.p;
  if(!s.flags||p.motion||!p.ground||p.speed>.32||Math.abs(p.pitch)>.61||
     current(s.w).akimbo||['bar','shield'].includes(current(s.w).id))return false;
  const eye=eyes(p),forward=vec(p.yaw),height=p.crouch?.46:.79;
  const ledge=wall(s,{...eye,y:eye.y-height},forward,1.09);
  const b=ledge.body;
  if(!b||b.gate||b.floor||b.mat==='glass')return false;
  const top=b.high??b.y+b.h*.5;
  if(!(top>eye.y-height-.02&&top<eye.y-.086))return false;
  return !wall(s,eye,vec(p.yaw,p.pitch),Math.min(1.36,ledge.d+.235)).body;
}
function dirt(s,dt){
  const {w,p}=s,walk=clamp((p.speed||0)/3);
  const wet=!s.op&&p.z>=66||s.op==='port'||s.op==='tower'&&p.y>16||s.op==='tunnel'&&p.y<.1;
  if(wet||w.rain)w.rain=clamp((w.rain||0)+(wet?.39:-.052)*dt);
  if(walk||w.dust)w.dust=clamp((w.dust||0)+dt*(wet?-.21:.049*walk*(p.crouch?2:1)));
  if(s.sole?.steps)w.inkStain=clamp((w.inkStain||0)+dt*.8);
  else if(w.inkStain&&wet)w.inkStain=clamp(w.inkStain-dt*.16);
}
// In Zeitlupe gibt es zusätzliche Eingabetakte ohne Weltschritt. Hier
// werden ausschliesslich Visier und Zoom bewegt, niemals die Mechanik.
export function zielSchritt(s,input,dt,spec=weaponSpec(s.w)){
  const {w,t}=s,g=current(w),scope=hatZoom(g);
  const blocked=input.blocked||s.held||s.transit||s.pose&&s.pose.start+s.pose.duration>t;
  const zoomwechsel=g.optic==='variable'&&t<(w.optikAb??-1)+.155;
  const aim=input.aim&&!(g.akimbo&&g.handwahl)&&!blocked&&!w.install&&g.id!=='bar'&&!(g.id==='lever'&&g.alt)&&
    !w.reload&&(t>=w.ready||scope&&w.mode||zoomwechsel)&&w.near<.52;
  w.aim=clamp(w.aim+(aim?1:-1.24)*dt/spec.ads);
  if(w.switchUnder)w.aim=Math.min(w.aim,1-smooth((t-w.switchUnder.start)/.145));
  if(input.optikRad53&&!blocked&&!input.inputLocked&&aim)verstelle53(g,input.optikRad53);
  if(g.bau53?.zoom!=null&&stufe53(g)){
    // Die Interpolation im eigentlichen Sichtfeld erfolgt mit smoothstep.
    // Dessen Umkehrung hält die angezeigte Zoomzahl exakt.
    const ziel=.5-Math.sin(Math.asin(1-2*g.bau53.zoom)/3);
    w.optic=(w.optic??g.zoom)+clamp(ziel-(w.optic??g.zoom),-dt/.235,dt/.235);
  }else w.optic=clamp((w.optic??g.zoom)+(scope&&g.zoom?1:-1)*dt/.235);
  if(w.outgoing)w.outgoing.aim=clamp(w.outgoing.aim-dt*1.24/weaponSpec(w,w.outgoing.gun).ads);
  return aim;
}
function leerHinweis(g,emit){
  if(zentral(g)){
    if(!g.schrotReserve)emit({type:'hint',text:'Schrot leer · B für Trommel'});
  }else if(g.selected&&!reserveOf(g,g.selected)){
    const text=g.id==='tkb059'&&g.mag<3?'Drei Patronen pro Salve nötig':loadName(g.id,g.selected)+' leer';
    emit({type:'hint',text:text+' · U für andere Sorte'});
  }
}
export function updateWeapons(s,input,dt,emit=()=>{}){
  const {w,t}=s,g=current(w),{id}=g, spec=weaponSpec(w,g);
  const blocked=!!input.blocked||!!s.held||!!(s.pose&&s.pose.start+s.pose.duration>t);
  if(w.schild53&&g.akimbo)delete w.schild53;
  const manuell=g.akimbo&&g.handwahl;
  const run=!!input.sprint&&!input.aim&&!input.fire&&!input.pressed&&!(w.lowerUntil>=t);
  w.sprint+=(+run-w.sprint)*(1-Math.exp(-dt*(run?12:3.8/anschlag(w))));
  if(!run&&w.sprint<.025)w.sprint=0;
  if(input.cancel||input.inputLocked){resetTrigger(w);input={...input,pressed:false,fire:false};}
  if(!input.fire||input.reload||input.alt||input.inputLocked)delete w.ignite;
  if(input.reload||input.alt)w.buffer=-1;
  w.near+=(clamp((input.near||0)+(spec.reach-GUNS[id].reach)*1.6*(input.near?1:0))-w.near)*(1-Math.exp(-dt*22));
  if(w.mode&&t>=w.mode.start+w.mode.duration)w.mode=null;
  const aim=zielSchritt(s,input,input.aimDt??dt,spec);
  const rest=stuetzSchritt53(s,g,aim)||aim&&w.aim>.55&&support(s);
  w.brace=clamp((w.brace||0)+(rest?1:-2)*dt/.21);
  dirt(s,dt);
  w.reducedMotion=!!input.motion;
  w.impulse=clamp(input.impulse??0);
  const langglas=g.optic==='variable'||(['rifle','fern','m82','vss'].includes(id)||!!arsenal63[id])&&['scope','thermal'].includes(g.optic);
  const steady=langglas&&aim&&!seitlich53(g)&&(g.bau53?.zoom??g.zoom)&&s.p.ground!==false&&!(s.p.speed>.36);
  w.focus=clamp((w.focus||0)+(steady?1:-1.8)*dt/.38);
  if(blocked||input.cancel||input.inputLocked||input.reload||w.reload||s.sw?.seat||s.p.hp<=0)wechselAbbruch(w);
  service(w,t,emit);
  if(w.outgoing){
    const a=w.outgoing;
    a.drop=smooth((t-a.lower)/Math.max(.01,w.draw-a.lower));
    if(t+eps>=w.draw){w.outgoing=null;w.pulses.length=0;}
  }
  let laufFrei=false;
  if(id==='gatling'){
    const gesperrt=blocked||run||w.install||(w.inspect||input.inspect)&&!input.fire&&!input.pressed||w.reload||input.reload||input.inputLocked||
      t<w.ready||input.cancel||s.p.hp<=0;
    laufFrei=rotor(s,g,input,dt,gesperrt,emit);
  }
  if(id==='quad'&&sicherung(w,g))suche(s,g,dt,emit);
  if(g.ksg){
    if(blocked||input.cancel)g.ksg.wechsel=null;
    const vorher=g.ksg.aktiv;
    pumpEnde(g,t);
    if(vorher!==g.ksg.aktiv)emit({...event(id,t,'mode'),rohr:g.ksg.aktiv});
  }
  if(id!=='compound'||blocked||run||input.cancel||input.inputLocked||input.reload||input.inspect||w.reload||w.install||w.outgoing||s.p.hp<=0)delete w.zug120
  if(id!=='saw'||blocked||run||w.reload||input.reload||!g.mag||s.p.hp<=0){delete w.anlauf120;delete w.motor120}
  if(blocked||id!=='gotthard'||input.cancel||input.inputLocked||input.reload||input.inspect||w.install||w.outgoing||!s.p.hp)delete w.ladung138;
  if(blocked){unterPause(g,t);delete w.install;cancelReload(w);return;}
  // Der Suchkopf hat eine eigene Kamera. Beim Einlegen des nächsten
  // Rohrs bleiben die Zeitmarken aktiv, während B den Blick umschaltet.
  if(id==='javelin'&&input.alt&&!input.inputLocked&&s.kamera136==null&&
     !w.outgoing&&!w.install&&s.projectiles?.some(q=>q.item==='javelin')){
    zusatz136(s,g,emit);
    input={...input,alt:false,fire:false,pressed:false};
  }
  if(id==='m2'&&m2Pause(g,t-dt)>0&&!m2Pause(g,t)&&!w.reload&&!w.outgoing)
    emit(event(id,t,'boltForward'));
  if(g.akimbo&&!g.leftLoaded&&!w.install&&!w.outgoing&&!w.reload&&t+eps>=w.ready){
    install(w,g,t,emit,config(g),config(g));
  }
  if(w.install){
    processInstall(w,g,t,emit);
    if(w.install){w.held=!!input.fire;return;}
  }
  if(aktion142(s,g,input,emit)||handgriff138(s,g,input,emit))return;
  if(schalte(w,g,t,input,emit,resetTrigger))return;
  if(w.triggerLock)input={...input,fire:false,pressed:false};
  if(g.under?.active){
    if(input.inspect||w.inspect)inspect(w,g,t,input,emit);
    if(s.practice&&input.reload)übungsVorrat(w);
    unterMechanik(w,g,t,input,dt,run,()=>muzzleBlocked(s,'R'),time=>unterSchuss(s,g,time,emit),emit);
    return;
  }
  if(w.swing){
    const a=w.swing,contact=a.start+a.duration*.34;
    if(!a.hit&&t+eps>=contact){a.hit=true;shoot(s,g,contact,emit);}
    if(t+eps>=a.start+a.duration)delete w.swing;
  }
  if(input.inspect||w.inspect)inspect(w,g,t,input,emit);
  if(g.ksg&&input.alt&&!w.install&&!w.outgoing&&t>=w.ready){
    if(w.reload)cancelReload(w);
    umstellen(g);w.buffer=-1;w.queuedReload=false;
    // Während des Pumpens ist dies erst die Vorwahl. Das Einrasten
    // erfolgt nur, falls sie bis zum Ende des Hubs bestehen bleibt.
    emit({...event(id,t,'mode'),rohr:g.ksg.pumpBis==null?g.ksg.aktiv:undefined});return;
  }
  if(input.reload)fastReload(w,g,t,emit);
  processReload(w,g,t,emit);
  if(id==='alpenblick'){
    delete w.freigabe142;input=erfassen142(s,g,input,run,emit);if(!input)return;
  }
  if(id==='gotthard'){
    delete w.abgabe138;
    input=aufladen138(s,g,input,run,emit);
    if(!input)return;
  }
  if(id==='taser'&&input.alt&&s.draht53?.length&&!w.reload&&!w.outgoing&&!input.inputLocked){
    s.draht53.at(-1).puls=true;w.buffer=-1;return
  }
  if(w.salvenziel53){
    const q=w.salvenziel53
    if(id!=='mortar'||run||input.cancel||input.inputLocked||input.alt||input.inspect||s.pose||w.install||
       Math.hypot(q.x-s.p.x,q.z-s.p.z)>.65||t>q.ab+.12){
      delete w.salvenziel53;emit({type:'hint',text:'Doppelschlag abgebrochen'})
    }else if(t>=q.ab&&!w.reload&&g.mag&&t>=Math.max(g.fireAt,w.ready)&&!muzzleBlocked(s,'R')){
      shoot(s,g,t,emit);return
    }else{
      if(!g.mag&&!w.reload)w.queuedReload=true
      input={...input,pressed:false,fire:false};w.buffer=-1
    }
  }
  if(id==='tomahawk'&&beilEingabe136(s,g,input,emit))return;
  if(id==='chronos'&&chronos136(s,g,input,emit,(punkt,ziel,hand)=>{
    const a=muzzle(s,hand);
    if(muzzleBlocked(s,hand)||!clear(s,eyes(s.p),a,0)||!clear(s,a,punkt,.01))return false;
    shoot(s,g,t,emit,hand,{punkt,ziel});
    return true;
  }))return;
  if(id==='compound'&&g.mag&&!w.reload&&!run&&!input.reload&&!input.cancel&&!input.inputLocked&&!w.inspect&&!w.outgoing&&t>=Math.max(g.fireAt,w.ready)){
    if(input.fire||input.pressed){
      if(w.zug120==null){w.zug120=t;emit(event(id,t,'string'))}
      w.buffer=-1;w.held=false
      return
    }
    if(w.zug120!=null){
      w.abgabe120=spannung(w,t)
      delete w.zug120
      input={...input,pressed:true}
    }
  }
  const press=!!input.pressed||(input.fire&&!w.held), heldBefore=w.held;
  w.held=!!input.fire;
  if(!w.held){
    w.dry=false;
    if(heldBefore&&['mp','mp5','uzi'].includes(id)&&w.chain>0&&!w.burst){
      const ende=w.pulses.at(-1),paar=w.pulses.at(-2);
      emit(event(id,t,'spring',ende?.hand??'R'));
      if(g.akimbo&&ende&&paar&&paar.time===ende.time&&paar.hand!==ende.hand)emit(event(id,t,'spring',paar.hand));
    }
  }
  if(w.reload){
    const r=w.reload;
    if(einzeln100(id)&&press&&(!salvoLeer(g)||g.akimbo&&handVorrat(g,'L'))){
      // Die bisher gebuchten Patronen bleiben pro Hand erhalten.
      const hand=r.hands?.[Math.min(r.hands.length-1,Math.floor((t-r.start)/r.duration*r.hands.length))]??'R';
      w.reload=null;w.ready=t+.32;w.buffer=w.ready+.025;
      if(manuell)vorgemerkt(w,input,w.buffer);
      emit(event(id,t,'latch',hand));
    }else if((id==='pump'||id==='ksg'||id==='spas'||id==='lever')&&press&&g.mag&&!r.closing){
      const close=id==='lever'?.28:.32;
      schliessen(r,id,r.at,t-r.start+close);
      w.buffer=t+close+.01;
    }else if(kammern(id)&&press&&(g.mag||g.akimbo&&g.left)&&r.at>=3){
      const hand=r.marks[r.at-1][2]??'R';
      w.reload=null;w.ready=t+.32;w.buffer=w.ready+.025;
      if(manuell)vorgemerkt(w,input,w.buffer);
      emit(event(id,t,'latch',hand));
    }else if(press&&r.start+r.duration-t<=.08){
      w.buffer=t+.082;
      if(manuell)vorgemerkt(w,input,w.buffer);
    }
    return;
  }
  if(!w.burst&&!w.mode&&t+eps>=Math.max(w.ready,id==='gatling'?0:g.fireAt,g.leftFireAt)){
    if(g.akimbo&&(input.optik||input.alt&&handtaste(id))){
      resetTrigger(w);g.handwahl=!g.handwahl;
      w.ready=t+.13;
      emit(event(id,t,'mode'));
      emit({type:'hint',text:g.handwahl?'Akimbo · Links und rechts getrennt':'Akimbo · Automatischer Handwechsel'});
      return;
    }
    if(input.optik&&!g.akimbo&&hatZoom(g)){
      if(g.bau53)delete g.bau53.zoom;
      setConfig(g,{...config(g),zoom:1-g.zoom});w.optikAb=t;w.buffer=-1;w.ready=t+.155;
      emit(event(id,t,'mode'));return;
    }
    if(input.koppeln&&g.magazine==='coupled'){beginReload(w,g,t,true);return;}
    if(input.alt){
      w.buffer=-1;
      if(handgriff136(s,g,emit,input)||zusatz136(s,g,emit)||zusatz(s,g,emit))return;
      if(id==='harpoon')einholen(s,emit);else activate(w,g,t,emit);
      return;
    }
  }
  if(g.funk142!=null){w.queuedReload=false;w.buffer=-1;return;}
  if(input.reload)w.queuedReload=true;
  if(w.queuedReload&&t>=w.ready){
    const mechanism=handgriff100(id)||id==='bow'&&g.magazine==='cassette'&&g.mag>0||id==='ksg'||id==='k31'||id==='pump'||id==='spas'||id==='harpoon'||id==='rifle'||id==='fern'||id==='lever'||id==='nail'||id==='double'||id==='rivet'||id==='flare';
    const reset=Math.max(g.fireAt,g.leftFireAt);
    const start=!g.count?0:mechanism||launcher(id)||id==='taser'?reset:reset-spec.rate+(id==='bow'?.055:id==='m82'?.24:.093);
    if(t+eps>=start){
      w.queuedReload=false;
      beginReload(w,g,t);
      if(w.reload)return;
      leerHinweis(g,emit);
    }
  }
  if(id==='flamer'){
    if(!input.fire||input.inputLocked||w.reload||g.mag<(g.alt?2:1)||run||t<w.ready||w.near>.5||muzzleBlocked(s,'R')){
      delete w.ignite;w.buffer=-1;
      if(input.fire&&g.mag<(g.alt?2:1)&&!w.dry){emit(event(id,t,'empty','R','dry'));w.dry=true;}
      return;
    }
    w.ignite??=t;
    if(t+eps<w.ignite+ignitionDelay)return;
  }
  if(id==='m2'&&m2Pause(g,t)>0){
    w.buffer=-1;w.dry=true;return;
  }
  if((id==='mg42'||id==='pkm')&&heatAt(g,t)>.995){
    w.ready=Math.max(w.ready,(g.heatedAt??t)+1.45);
    if((input.fire||press)&&!w.dry)emit({type:'hint',text:(id==='pkm'?'PKM':'MG42')+' · Lauf kühlt ab · T wechseln'});
    w.buffer=-1;w.dry=true;return;
  }
  if(id==='gatling'&&g.mag){
    w.buffer=-1;
    if(!laufFrei||g.hot||g.spin<1||!(input.fire||press)||muzzleBlocked(s,'R'))return;
  }
  if(id==='quad'&&g.mag){
    w.buffer=-1;
    if(!press)return;
    if(g.seek&&!bestätigt(w)||muzzleBlocked(s,'R')){
      emit({type:'hint',text:g.seek&&!bestätigt(w)?'Keine Erfassung · B für freien Schuss':'Rohr versperrt'});return;
    }
  }
  if(manuell){
    let trocken=false;
    abzug(w,g,input,t,dt,run,burstSize(id),hand=>muzzleBlocked(s,hand),
      (hand,time)=>shoot(s,g,time,emit,hand),(hand,blockiert)=>{
        if(blockiert)emit({type:'hint',text:(hand==='L'?'Links':'Rechts')+' · Mündung versperrt'});
        else {emit(event(id,t,'empty',hand,'dry'));trocken=true;}
      });
    if(trocken&&!handVorrat(g,'L')&&!handVorrat(g,'R')&&(zentral(g)?g.schrotReserve:id==='judge'||reserveOf(g,g.selected??'normal')))w.queuedReload=true;
    return;
  }
  if(id==='saw'&&g.mag){
    if(!input.fire&&!w.motor120)delete w.anlauf120
    else if(w.anlauf120==null){w.anlauf120=t;emit(event(id,t,'lever'))}
    if(w.motor120&&!input.fire&&t>=(w.leerlauf120??0)){
      emit(event(id,t,'idle'))
      w.leerlauf120=t+.24
    }
    if(!input.fire||t-w.anlauf120<.29){w.buffer=-1;return}
  }
  const kopf=id==='corner'&&(input.fire||press||w.buffer>=t)&&ecke(s)
  if(kopf&&(!kopf.frei||w.aim<=.52)){
    if(press)emit({type:'hint',text:w.aim<=.52?'Zum Monitor zielen':'Kamera verdeckt',duration:1})
    w.buffer=-1;return
  }
  if(id==='sticky'&&(s.haft120?.length||0)+(s.projectiles?.filter(q=>q.item==='sticky').length||0)>=6){
    if(press)emit({type:'hint',text:'Sechs Ladungen · B zum Zünden'})
    w.buffer=-1;return
  }
  if(id==='tvrocket'&&rakete(s)||s.boden138&&id==='murmeltier'||s.monitor138||s.fahrt138&&id==='gaemse')return
  const automatic=id==='flamer'||g.fireMode==='auto'||g.fireMode==='dualauto'||id==='nail'&&!g.alt||id==='bar'||id==='lever'&&g.alt;
  const linksGeladen=g.akimbo&&handVorrat(g,'L'),rechtsGeladen=handVorrat(g,'R');
  const chamber=g.akimbo&&festeSalve(id)&&w.burst?(g.turn==='L'?g.leftFireAt:g.fireAt):!linksGeladen?g.fireAt:rechtsGeladen?Math.min(g.fireAt,g.leftFireAt):g.leftFireAt;
  const allowed=Math.max(chamber,g.akimbo?g.nextAt:0,w.ready,w.lowerUntil??0);
  if(press&&(allowed-t<=.08+eps||w.lowerUntil>=t&&allowed-w.lowerUntil<=.08+eps))
    w.buffer=Math.max(t+.082,allowed+.012);
  if(run||t+eps<allowed||!(w.buffer+eps>=t||w.burst>0||automatic&&input.fire))return;
  if(!schussbereit136(s,g,emit)){w.buffer=-1;return;}
  if((id==='mortar'||id==='javelin')&&peilziel142(s)?.system===id){
    const von=muzzle(s)
    if(id==='mortar'?!moerser142(s,von):len(von,peilziel142(s).p)>148){
      emit({type:'hint',text:'Markierung ausser Reichweite · T lösen'});w.buffer=-1;return
    }
  }
  if(id==='alpenblick'&&g.mag&&!w.freigabe142){w.buffer=-1;return;}
  if(id==='gaemse'&&w.seil136){w.buffer=-1;return;}
  if(salvoLeer(g)&&!linksGeladen&&!(g.ksg&&naechste(g))){
    if(!w.dry){
      emit(event(id,t,'empty','R','dry'));w.dry=true;
      leerHinweis(g,emit);
    }
    w.burst=0; w.buffer=-1;
    if(zentral(g)||wechselrohre(g)||id==='snake'||id==='judge'||!g.ksg&&(reserveOf(g,g.selected??'normal')||g.left||g.zweitMag))beginReload(w,g,t);
    return;
  }
  const hand=availableHand(s,t);
  if(!hand){
    if(festeSalve(id)&&w.burst){w.burst=0;w.buffer=-1;return;}
    // Bei einseitiger Deckung wartet die Salve den Verschluss der freien
    // Seite ab. Eine beidseitig blockierte Salve wird sofort verworfen.
    if(rechtsGeladen&&g.fireAt>t+eps&&!muzzleBlocked(s,'R')||
       linksGeladen&&g.leftFireAt>t+eps&&!muzzleBlocked(s,'L'))return;
    if(!w.dry)emit({type:'hint',text:'Mündung versperrt'});
    w.dry=true;w.burst=0;w.buffer=-1;
    return;
  }
  const continuation=w.burst>0||automatic&&heldBefore;
  if(id==='metalstorm'&&!w.burst)w.burst=Math.min(g.mag,g.salven142||3);
  if(g.fireMode==='burst'&&!w.burst)w.burst=Math.min(burstSize(id),id==='snake'?Math.max(g.links128,g.mag-g.links128):festeSalve(id)?handVorrat(g,hand):g.mag+(g.akimbo?g.left:0));
  // Den Rest bis zur nächsten festen Zeitscheibe nicht auf den Takt aufschlagen.
  const ready=Math.max(allowed,hand==='L'?g.leftFireAt:g.fireAt);
  const time=continuation&&t-ready<=dt+eps?Math.min(t,ready):t;
  w.buffer=-1;
  if(id==='bar'){
    const duration=kontaktDauer(g);
    w.swing={start:time,duration,alt:g.alt,hit:false};
    g.fireAt=time+duration;
    emit({...event(id,time,'swing'),alt:g.alt});
    return;
  }
  shoot(s,g,time,emit,hand);
}
