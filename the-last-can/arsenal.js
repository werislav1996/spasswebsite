import {rand, mod, pick, clamp, fx, sound} from './common.js';

// Schaden pro Treffer, Salven/s, Reichweite, Magazin, Fluggeschwindigkeit, Farbe.
const arsenal = [
  ['Pistole', 'Präzise Einzelschüsse. Pausen zum Nachladen.', 'Doppelte Magnum', 'Eine zweite Pistole deckt die andere Flanke.', 31, 2.3, 390, 8, 880, '#ffdf85'],
  ['Maschinenpistole', 'Kurze Reichweite, sehr hohe Kadenz.', 'Akimbo-Sturm', 'Ergänzt den Hauptschuss um zwei seitliche Geschosse und lädt schneller nach.', 10, 9.6, 345, 22, 760, '#ffc661'],
  ['Schrotflinte', 'Sechs Körner fächern auf kurze Distanz auf.', 'Donnerbüchse', 'Ein Druckkegel schleudert Gegner aus der Schussbahn.', 12, 1.15, 246, 5, 690, '#ff9952'],
  ['Sturmgewehr', 'Drei kontrollierte Schüsse je Feuerstoss.', 'Rail-Assault', 'Der letzte Schuss jeder Salve zieht eine Schiene durch die ganze Reihe.', 18, 1.6, 397, 7, 910, '#ffe9b0'],
  ['Scharfschützengewehr', 'Durchschlägt drei Ziele. Lange Ladepause.', 'Schienenkanone', 'Trifft augenblicklich alle Gegner auf einer Linie und bricht Panzerung.', 95, .70, 460, 4, 1260, '#fff6d4'],
  ['Schweres Maschinengewehr', 'Läuft bei Dauerfeuer zur Höchstform auf.', 'Minigun', 'Feuert ohne Anlauf und schwenkt einen zweiten Geschossstrom über die Flanke.', 12, 8.2, 365, 40, 825, '#ffa95d'],
  ['Flammenwerfer', 'Brennender Kegel. Kurze Reichweite.', 'Napalmprojektor', 'Hinterlässt für 2,6 Sekunden ein Brandfeld am Ende des Flammenkegels.', 7, 6, 223, 29, 0, '#ff6935'],
  ['Raketenwerfer', 'Langsames Geschoss mit Druckwelle.', 'Schwarmraketen', 'Drei kleine Lenkraketen können mehrere Ziele verfolgen.', 74, .82, 425, 4, 340, '#ff753d'],
  ['Granatwerfer', 'Springt vor der verzögerten Detonation auf.', 'Streugranatenwerfer', 'Vier Streuladungen hüpfen in alle Richtungen.', 69, .95, 350, 5, 430, '#fba540'],
  ['Mörser', 'Steilfeuer über Deckung. Zielt auf Gruppen.', 'Artilleriebatterie', 'Eine wandernde Dreiersalve deckt den Anmarschweg ein.', 130, .42, 560, 0, 450, '#ffb26e'],
  ['Tesla-Spule', 'Springt auf zwei nahe Gegner über.', 'Gewittergenerator', 'Verzweigt Blitze von jedem getroffenen Gegner aus.', 27, 1.8, 295, 0, 0, '#88cfff'],
  ['Laser', 'Bündelt Licht. Je länger das Ziel bleibt, desto stärker.', 'Prismalaser', 'Zerlegt den Strahl am Ziel in zwei weitere Strahlen.', 6, 9, 385, 0, 0, '#eb4464'],
  ['Plasmakanone', 'Eine langsame Kugel durchdringt Gegner.', 'Sonnenkanone', 'Die Kugel schickt regelmässig eine Hitzewelle aus.', 48, 1.15, 415, 0, 245, '#e481ff'],
  ['Eiswerfer', 'Bremst. Zwei Treffer frieren kurz ein.', 'Blizzardgenerator', 'Kristalle platzen beim Aufprall in einen Schneesturm.', 24, 2.2, 340, 0, 540, '#7ff4ff'],
  ['Giftwerfer', 'Verseucht am Ziel den Boden.', 'Säurereaktor', 'Ätzende Wolken zersetzen Rüstung und breiten sich aus.', 13, 1.15, 350, 0, 440, '#a3ee55'],
  ['Armbrust', 'Bolzen durchdringen zwei Gegner und schieben sie zurück.', 'Repetierballiste', 'Hakt Gegner fest und schickt einen zweiten Bolzen hinterher.', 57, 1.15, 420, 0, 685, '#cca96d'],
  ['Bumerang', 'Trifft auf Hin- und Rückweg, folgt dir zurück.', 'Multipler Bumerang', 'Drei Flugbahnen kreuzen sich beim Auffangen.', 35, 1.1, 308, 0, 505, '#ffd95a'],
  ['Kreissäge', 'Schneidet in direkter Nähe bei jeder Umdrehung.', 'Orbitalsägen', 'Zwei weitere Sägeblätter umkreisen dich in grösserem Abstand.', 19, 3.1, 132, 0, 0, '#eaeae7'],
  ['Kampfdrohne', 'Kreist selbständig und verfolgt ein eigenes Ziel.', 'Drohnenschwarm', 'Zwei weitere Drohnen fliegen in Staffel und teilen Ziele auf.', 19, 3.25, 345, 0, 650, '#60efcd'],
  ['Schutzdrohne', 'Fängt gegnerische Projektile ab, sonst Notschuss.', 'Guardian-System', 'Reflektiert Geschosse und lädt beim Abfangen den Schild.', 15, 2.3, 244, 0, 580, '#5ff0ff'],
  ['Minenleger', 'Legt scharfe Minen hinter deiner Laufroute aus.', 'Intelligentes Minenfeld', 'Minen rollen den nächsten Zielen entgegen und teilen sich.', 85, .8, 128, 0, 0, '#ffbd49'],
  ['Schallkanone', 'Druckwelle stösst Gegner rundum zurück.', 'Erdbebengenerator', 'Ein verzögertes Nachbeben betäubt Gegner im zweiten Ring.', 44, 1.05, 195, 0, 0, '#e5cbff'],
  ['Orbitalkanone', 'Verzögerter Schlag auf markierte Gruppen.', 'Orbitalbombardement', 'Zusätzliche Satelliten markieren zwei weitere Einschläge.', 177, .31, 590, 0, 0, '#ffea91'],
  ['Gravitationsgenerator', 'Zieht nahe Gegner in ein gemeinsames Zentrum.', 'Schwarzes Loch', 'Der Wirbel kollabiert in einer abschliessenden Explosion.', 8, .53, 396, 0, 0, '#c37aff']
];
const perks = [
  // Die ersten 24 sind zugleich die Evolutionspartner.
  ['Präzisionsoptik','crit',.055,'Kritische Chance'],
  ['Schnelllader','reload',.16,'Nachladetempo'],
  ['Zusätzliche Projektile','projectiles',1,'Zusatzgeschoss',1],
  ['Durchschlag','pierce',1,'Weitere Treffer',1],
  ['Kritischer Schaden','critDamage',.24,'Kritischer Multiplikator'],
  ['Kühlung','rate',.09,'Feuerrate'],
  ['Brennstoff','fire',.22,'Feuerschaden'],
  ['Sprengradius','blast',.14,'Explosionsradius'],
  ['Splitter','shards',2,'Splitter je Explosion',1],
  ['Satellitenverbindung','range',.11,'Waffenreichweite'],
  ['Batterie','electric',.19,'Blitzschaden'],
  ['Prismalinse','laser',.24,'Laserleistung'],
  ['Energiekern','plasma',.25,'Plasmaschaden'],
  ['Kryokern','ice',.21,'Eisschaden'],
  ['Katalysator','poison',.23,'Giftschaden'],
  ['Doppelbolzen','bolts',1,'Seitliche Bolzen',1],
  ['Magnet','magnet',.24,'Sammelradius'],
  ['Rotationsmotor','melee',.24,'Säge- und Nahschaden'],
  ['KI-Modul','drone',.18,'Drohnenschaden'],
  ['Schildverstärker','shield',18,'Schildpunkte',1],
  ['Annäherungssensor','mine',.29,'Zündabstand von Minen'],
  ['Resonanzkörper','knock',.28,'Rückstoss'],
  ['Zielcomputer','orbital',.18,'Schnellere Orbitalerfassung'],
  ['Singularitätskern','pull',.29,'Anziehung des Wirbels'],
  ['Hartmantel','damage',.095,'Direkter Waffenschaden'],
  ['Treibladung','projectileSpeed',.19,'Projektiltempo'],
  ['Panzerbrecher','pierceArmor',.15,'Rüstung ignorieren'],
  ['Hinrichtung','execute',.24,'Schaden unter 30 % Gegnerleben'],
  ['Riesenschreck','giant',.17,'Schaden gegen Elite und Bosse'],
  ['Ruhige Hand','focus',.15,'Schaden im Stand'],
  ['Adrenalin','risk',.27,'Schaden unter halbem Leben'],
  ['Notration','hp',.12,'Maximales Leben'],
  ['Wundverband','regen',.45,'Leben pro Sekunde',1],
  ['Keramikplatten','armor',.055,'Schadensreduktion'],
  ['Pufferakku','shieldRegen',1.2,'Schild pro Sekunde',1],
  ['Glückspfote','evade',.045,'Ausweichchance'],
  ['Reflexpolster','immunity',.16,'Schutzdauer'],
  ['Sanitätsset','healing',.19,'Heilwirkung'],
  ['Neun Leben','revive',1,'Wiederbelebung',1,1],
  ['Isolierung','resist',.14,'Elementarwiderstand'],
  ['Laufschuhe','speed',.08,'Lauftempo'],
  ['Sprungfeder','dash',.13,'Ausweichdistanz'],
  ['Atemtechnik','dodge',.085,'Kürzere Ausweichpause'],
  ['Antritt','acceleration',.23,'Beschleunigung'],
  ['Sortieranlage','scrap',.11,'Schrottertrag'],
  ['Feldstudie','xp',.085,'Erfahrung'],
  ['Stammkunde','discount',.1,'Händlerrabatt'],
  ['Bausatz','cost',.065,'Baurabatt'],
  ['Ersatzteillager','repairCost',.12,'Reparaturrabatt'],
  ['Fliessband','production',.19,'Stationsausbeute'],
  ['Goldnase','luck',.032,'Chance auf bessere Beute'],
  ['Zielrelais','tower',.12,'Turmschaden'],
  ['Hochsitz','towerRange',.095,'Turmreichweite'],
  ['Stahlträger','buildingHp',.17,'Gebäudeleben'],
  ['Schweissbrenner','repair',.18,'Reparaturleistung'],
  ['Akkuschrauber','buildSpeed',.23,'Bautempo'],
  ['Sparschaltung','efficiency',.11,'Stromeinsparung'],
  ['Induktionsring','shieldRadius',.18,'Schildfeldradius'],
  ['Flugdeck','droneCount',1,'Weitere Kampfdrohne',1,2],
  ['Hohlladung','explosion',.16,'Explosivschaden'],
  ['Verdichter','energy',.2,'Kraftwerksleistung'],
  ['Massivholz','wallHp',.29,'Mauer- und Torleben'],
  ['Unterbau','coreHp',.145,'Kernleben'],
  ['Richtschütze','coreDamage',.27,'Kernwaffenschaden'],
  ['Dämmung','buildingArmor',.065,'Gebäudeschutz'],
  ['Störfilter','radar',.21,'Radarreichweite'],
  ['Schutzgurt','shieldPower',.22,'Schildgeneratorleistung'],
  ['Modulbau','upgradeCost',.07,'Ausbaurabatt'],
  ['Einsatzleiter','skill',.075,'Kürzere Spezialpause'],
  ['Sturmtritt','afterDash',.23,'Schaden für 2 s nach Ausweichen'],
  ['Kreuzfeuer','crossfire',.21,'Turmschaden an markierten Zielen'],
  ['Thermoschock','thermal',.36,'Feuer gegen verlangsamte Ziele'],
  ['Leitlack','conduction',.38,'Blitz gegen vergiftete Ziele'],
  ['Kältesplitter','shatter',.24,'Treffer gegen gefrorene Ziele'],
  ['Wachposten','sentry',.17,'Schaden bis 180 m um den Kern'],
  ['Vorhut','scout',.2,'Schaden über 325 m vom Kern'],
  ['Überzahl','surrounded',.25,'Schaden ab fünf nahen Gegnern'],
  ['Konter','counter',.28,'Schaden bei aktivem Trefferschutz'],
  ['Schlussverkauf','lastStand',.3,'Schaden unter 40 % Kernleben'],
  ['Spurmacher','moving',.115,'Schaden beim Laufen'],
  ['Schwerer Stand','martin',.25,'Martin · Schaden während Unaufhaltsam'],
  ['Zündfunke','diana',.22,'Diana · Schaden im Feuerrausch'],
  ['Scharfer Blick','lara',.32,'Lara · Schaden an markierten Zielen'],
  ['Generalstab','ted',.27,'Ted · Staffelschaden im Einsatz'],
  ['Schnellspule','pullSpeed',.25,'Tempo beim Anziehen von Beute',0,3],
  ['Nachlese','scrapChance',.10,'Chance auf +1 Schrott pro selbst gesammeltem Schrottpaket',0,3]
];

export const passives = perks.map(([name,key,value,desc,flat=0,max=4]) => ({name,key,value,desc,flat,max}));
export const weapons = arsenal.map(([name,desc,evo,evoDesc,damage,rate,range,mag,speed,color],i) =>
  ({name,desc,evo,evoDesc,damage,rate,range,mag,speed,color,partner:passives[i].name}));
export const weaponDamage = w => weapons[w.type].damage * (1 + .24 * (w.level-1) + (w.bonus || 0));

// Ein seltener Partner kann auch den letzten freien Platz belegen.
// Elementar- und Anlagenboni benötigen die passende Ausrüstung.
const matches = {
  reload:[0,1,2,3,4,5,6,7,8], projectiles:[0,1,2,3,4,5,7,12,13,15,16],
  pierce:[0,1,2,3,4,5,12,13,15], fire:[6], blast:[7,8,9,20,22], shards:[7,8,9,20,22],
  electric:[10],laser:[11],plasma:[12],ice:[13],poison:[14],bolts:[15],melee:[17],drone:[18,19],
  mine:[20],orbital:[22],pull:[23],explosion:[7,8,9,20,22],droneCount:[18],shatter:[13],
  projectileSpeed:[0,1,2,3,4,5,7,8,9,12,13,14,15,16,18,19],knock:[2,7,8,9,15,21,22]
};
const facilities = {production:[15,16],energy:[12],shieldRadius:[13],shieldPower:[13],wallHp:[0,1],radar:[17],
  tower:[2,3,4,5,6,7,8,9,10,14], towerRange:[2,3,4,5,6,7,8,9,10,14], crossfire:[2,3,4,5,6,7,8,9,10,14]};
function appropriate(s,p) {
  const key=p.key, has=t=>s.weapons.some(w=>w.type===t);
  if (matches[key]) return matches[key].some(has);
  if (facilities[key] && !s.buildings.some(b=>facilities[key].includes(b.type))) return false;
  switch(key) {
    case 'martin': case 'diana': case 'lara': case 'ted': return ['martin','diana','lara','ted'][s.char]===key;
    case 'thermal': return has(6) && has(13);
    case 'conduction': return has(10) && has(14);
    case 'crossfire': return s.char===2 || s.buildings.some(b=>b.type===17);
    case 'shieldRegen': return s.hero.maxShield>0;
    case 'coreDamage': return s.core.level>=3;
    case 'efficiency': return s.used>0;
    case 'damage': return s.weapons.some(w=>w.type!==18&&w.type!==19);
    default: return true;
  }
}
export function rollRarity(s) {
  // Glück verschiebt die kumulierten Schwellen. Alle fünf Stufen bleiben möglich.
  const n=rand(s), luck=clamp(mod(s,'luck'),0,.18);
  return n<.50-luck ? 0 : n<.78-luck*.6 ? 1 : n<.93-luck*.3 ? 2 : n<.99-luck*.08 ? 3 : 4;
}
const extra = [.0,.045,.10,.18,.28];
const display = (p,n) => Number((n*(p.flat?1:100)).toFixed(2))+(p.flat?'':' %');
const increment = (p,rarity) => p.flat && Number.isInteger(p.value) ? p.value : p.value*(1+extra[rarity]*2);
function cardFor(s,kind,type,rarity) {
  const data=weapons[type], w=s.weapons.find(w=>w.type===type);
  if(kind==='evo') return {kind,type,rarity:4,name:data.evo,desc:data.evoDesc,before:'Stufe 8',after:'Evolution',hint:data.partner+' · 1 Kern'};
  if(kind==='weapon') {
    const level=w?.level||0, value=w?weaponDamage(w):0;
    const after=weaponDamage({type,level:level+1,bonus:(w?.bonus||0)+extra[rarity]});
    return {kind,type,rarity,name:data.name,desc:data.desc,before:'St. '+level+' · '+Math.round(value),after:'St. '+(level+1)+' · '+Math.round(after)+' TP',hint:data.partner+' → '+data.evo};
  }
  const p=passives[type], old=s.passives.find(x=>x.type===type), level=old?.level||0, v=mod(s,p.key);
  return {kind,type,rarity,name:p.name,desc:p.desc,before:'St. '+level+' · '+display(p,v),after:'St. '+(level+1)+' · '+display(p,v+increment(p,rarity)),
    hint:type<24?data.name+' → '+data.evo : (matches[p.key]?.map(id=>weapons[id].name).slice(0,2).join(' / ')||'Passiv · bis Stufe '+p.max)};
}

// Die Kategorie wird aus dem aktuellen Inventar abgeleitet. Damit benötigen
// laufende Einsätze keine neuen Felder auf bereits ausgeteilten Karten.
const roles = {
  Schutz: ['hp','regen','armor','shield','shieldRegen','evade','immunity','healing','revive','resist'],
  Tempo:  ['speed','dash','dodge','acceleration','skill'],
  Beute:  ['magnet','scrap','xp','luck','pullSpeed','scrapChance'],
  Basis:  ['discount','cost','repairCost','production','tower','towerRange','buildingHp','repair',
           'buildSpeed','efficiency','shieldRadius','energy','wallHp','coreHp','coreDamage','buildingArmor',
           'radar','shieldPower','upgradeCost','crossfire']
};
const passiveLabels=passives.map(p=>Object.keys(roles).find(label=>roles[label].includes(p.key))||'Angriff');
export function choiceLabel(s,{kind,type}) {
  if(kind==='evo') return 'Evolution';
  const w=s.weapons.find(w=>w.type===type);
  if(kind==='weapon') return w?'Ausbau':'Neue Waffe';
  if(w && !w.evolved && !s.passives.some(p=>p.type===type)) return 'Partner';
  return passiveLabels[type];
}
const cardId=c=>c.kind+':'+c.type;
export function offers(s) {
  const choices=[], size=mod(s,'choice')>0?4:3;
  const previous=new Set(s.lastOffers??s.cards?.map(cardId));
  const unseen=[], repeated=[];
  function add(kind,type) {
    const id=kind+':'+type;
    if(s.banned?.includes(id))return;
    const label=choiceLabel(s,{kind,type});
    (previous.has(id)?repeated:unseen).push({kind,type,label,id});
  }
  const findPassive=i=>s.passives.find(p=>p.type===i);
  for(let i=0;i<weapons.length;i++) {
    const w=s.weapons.find(x=>x.type===i);
    if(w?w.level<8:s.weapons.length<6) add('weapon',i);
    if(w?.level===8 && !w.evolved && findPassive(i) && s.cores>0) add('evo',i);
  }
  passives.forEach((p,i)=>{
    const current=findPassive(i);
    if((current?current.level<p.max:s.passives.length<6) && appropriate(s,p)) add('passive',i);
  });

  // Beim Neuwurf, nach einer Sperre und beim nächsten Aufstieg hat jede
  // Alternative Vorrang vor der letzten Hand. Engpässe verkleinern sie nicht.
  const labels=new Set();
  for(const pool of [unseen,repeated]) {
    if(choices.length===size || !pool.length) continue;
    function draw(...groups) {
      if(choices.length===size) return false;
      const available=groups.filter(label=>pool.some(c=>c.label===label));
      if(!available.length) return false;
      const label=pick(s,available);
      let options=pool.filter(c=>c.label===label);
      if(label==='Partner') {
        const ready=options.filter(c=>s.weapons.some(w=>w.type===c.type && w.level>=6));
        if(ready.length) options=ready;
      }
      // Bei mehreren Waffen häufiger an einer begonnenen Entwicklung
      // weiterarbeiten. Die vorige Hand bleibt dabei ausgeschlossen.
      if(label==='Ausbau'&&options.length>1&&rand(s)<.65){
        const rank=c=>s.weapons.find(w=>w.type===c.type).level;
        const highest=Math.max(...options.map(rank));
        options=options.filter(c=>rank(c)===highest);
      }
      const planned=options.filter(c=>s.plan?.includes(c.type));
      if(planned.length && (label==='Partner'||options[0].kind!=='passive') && rand(s)<.45) options=planned;
      // Neue Gegenstände rotieren, ein bereits gewählter Ausbau bleibt erreichbar.
      if(label==='Neue Waffe'||(options[0].kind==='passive'&&label!=='Partner')){
        const counts=c=>s.stats?.offered?.[c.id]||0;
        const least=Math.min(...options.map(counts));
        options=options.filter(c=>counts(c)===least || (c.kind==='passive' && findPassive(c.type)));
      }
      const c=pick(s,options);
      pool.splice(pool.indexOf(c),1);
      labels.add(label);
      choices.push(cardFor(s,c.kind,c.type,c.kind==='evo'?4:rollRarity(s)));
      return true;
    }

    // Auf Stufe 2 direkt drei Wege zeigen. Später wechseln Angriff und
    // passende Evolutionspartner mit Schutz, Mobilität und Versorgung ab.
    const opening=s.level===2;
    const fresh=opening || rand(s)<.30;
    draw('Evolution') || draw(fresh?'Neue Waffe':'Ausbau') || draw(fresh?'Ausbau':'Neue Waffe');
    const partnerDue=s.level%3===0 || pool.some(c=>c.label==='Partner'&&s.weapons.some(w=>w.type===c.type&&w.level>=6));
    const special=(partnerDue && draw('Partner')) || (!opening && rand(s)<.38 && draw('Angriff'));
    const guard=['Schutz','Tempo'], supply=['Beute','Basis'];
    const [first,second]=special && rand(s)<.5 ? [supply,guard] : [guard,supply];
    draw(...first);
    draw(...second);
    while(choices.length<size && pool.length) {
      const left=[...new Set(pool.map(c=>c.label))], distinct=left.filter(label=>!labels.has(label));
      draw(...(distinct.length?distinct:left));
    }
  }
  s.lastOffers=choices.map(cardId);
  // Nach drei vollständigen Auswahlen ohne Selten oder besser die nächste
  // trockene Hand aufwerten. Beschriftung und Effekt kommen beide aus cardFor.
  if(choices.length){
    if(!choices.some(c=>c.rarity>=2)&&(s.dryOffers||0)>=3){
      // Eine ganze Zusatzladung bleibt bei jeder Seltenheit gleich gross.
      // Wenn möglich eine Karte mit messbar besserem Bonus wählen.
      const scalable=choices.filter(c=>c.kind==='weapon'||
        increment(passives[c.type],2)>increment(passives[c.type],c.rarity));
      const c=pick(s,scalable.length?scalable:choices);
      choices[choices.indexOf(c)]=cardFor(s,c.kind,c.type,2);
    }
    s.dryOffers=choices.some(c=>c.rarity>=2)?0:(s.dryOffers||0)+1;
  }
  return choices;
}
export function take(s,card) {
  if(!card || !Number.isInteger(card.type) || !Number.isInteger(card.rarity) || card.rarity<0 || card.rarity>4) return false;
  const {type,kind,rarity}=card, h=s.hero, w=s.weapons.find(w=>w.type===type), p=s.passives.find(p=>p.type===type);
  if(s.banned?.includes(kind+':'+type)) return false;
  if(kind==='weapon' && weapons[type]) {
    if(w ? w.level>=8 : s.weapons.length>=6) return false;
    if(w) { w.level++; w.bonus=(w.bonus||0)+extra[rarity]; }
    else s.weapons.push({type,level:1,evolved:false,cd:0,bonus:extra[rarity]});
    h.anim='swap';h.animTime=.42;h.weapon=type;
  } else if (kind==='evo' && weapons[type]) {
    if(!p||!w||w.evolved||w.level!==8||s.cores<1) return false;
    s.cores--; w.evolved=true; s.stats.evolutions.push(type);
    h.weapon=type; h.evolved=true; h.anim='level'; h.animTime=.7;
    fx(s,'ring',h.x,h.y,{color:'#ffdb65',r:160,life:.7});sound(s,'evo',h,type);
  } else if (kind==='passive' && passives[type]) {
    const perk=passives[type];
    if(p ? p.level>=perk.max : s.passives.length>=6) return false;
    if(p) p.level++; else s.passives.push({type,level:1});
    const key=perk.key, prev=mod(s,key), delta=increment(perk,rarity);
    s.mods[key]=prev+delta;
    function grow(a,oldBonus) {
      const n=Math.round(a.max*delta/(1+oldBonus));
      a.max+=n;a.hp+=n;
    }
    if(key==='hp') grow(h,prev);
    if(key==='coreHp') grow(s.core,prev);
    if(key==='shield') {h.maxShield=(h.maxShield||0)+delta; h.shield=(h.shield||0)+delta;}
    if(key==='buildingHp'||key==='wallHp') for(const b of s.buildings) {
      if(key==='wallHp' && b.type>1) continue;
      grow(b,mod(s,'buildingHp')+(b.type<2?mod(s,'wallHp'):0)-delta);
    }
  } else return false;
  return true;
}
