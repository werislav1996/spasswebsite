// Zuerst das Datenblatt, dann der Treffer. Alle Zeiten in Sekunden, Distanzen in Metern.
export const heroes = [
  {name:'Martin', alias:'The Heavy', special:'Überstunden', hp:160, speed:5.7, tempo:1, power:1.17, grip:1.3, parry:.16},
  {name:'Diana', alias:'Road Rage', special:'Feierabendverkehr', hp:119, speed:7.45, tempo:.74, power:.89, grip:.98, parry:.18},
  {name:'Lara', alias:'The Ace', special:'Perfekte Haltung', hp:124, speed:6.8, tempo:.9, power:1, grip:.93, parry:.255},
  {name:'General Ted', alias:'The CEO', special:'Vorstandsbeschluss', hp:175, speed:5.15, tempo:1.14, power:1.24, grip:1.18, parry:.13},
];
export const enemies = [
  // Trefferpunkte, Tempo, Reichweite, Vorwarnung, Schaden, Masse, Stilprämie, Technik
  ['Strassenkämpfer',42,2.9,1.75,.58,7,1,100,'jab'],
  ['Akrobat',31,3.95,2.9,.5,6,.76,130,'leap'],
  ['Schwergewicht',82,2.12,2.6,.94,14,1.65,200,'slam'],
  ['Schildträger',55,2.6,2.05,.74,9,1.22,170,'guard'],
  ['Werfer',39,2.6,9,.87,10,.96,145,'can'],
  ['Mechanischer Wachmann',61,3.15,2.45,.58,9,1.07,175,'baton'],
  ['Gepanzerter Sicherheitsroboter',90,1.94,2.65,.86,14,1.85,240,'press'],
  ['Rollschuhkämpfer',38,4.45,4.95,.65,9,.85,180,'skate'],
  ['Boxer',52,3.68,2.04,.43,6,1.04,175,'boxing'],
  ['Hammerroboter',80,2.24,3.4,.98,16,1.47,235,'pound'],
  ['Springer',44,3.17,4.3,.63,9,.89,185,'jump'],
  ['Fernkampf-Drohne',34,3.36,11,.92,8,.62,175,'laser'],
  ['Elitekämpfer',75,3.7,3.12,.49,12,1.16,275,'duel'],
  ['Unterstützungseinheit',40,2.97,6,1.05,7,.92,215,'repair'],
  ['Tarnroboter',48,4.07,2.3,.63,10,1.08,220,'cloak'],
  ['Mini-Mech',107,2.33,4.22,.88,17,1.92,340,'cannon'],
].map(([name,hp,speed,reach,tell,damage,mass,value,style])=>({name,hp,speed,reach,tell,damage,mass,value,style}));

export const weapons = [
  // Gewicht, Reichweite, Dauerfaktor, Schaden, Haltbarkeit, Impuls, Zusatzeffekt
  ['Baseballschläger',1,2.8,.95,6,14,7,'bat'],
  ['Vorschlaghammer',3.8,3,1.33,14,12,9,'quake'],
  ['Schraubenschlüssel',1.8,2.56,.87,7,16,4,'jam'],
  ['Verkehrsschild',2.25,3.1,1.12,8,9,6,'sweep'],
  ['Klappstuhl',2.6,2.85,1.02,10,7,8,'fold'],
  ['Brechstange',1.25,2.42,.84,6,18,5,'pierce'],
  ['Metallrohr',1.48,3.24,1.04,7,17,6,'stab'],
  ['Holzbrett',1.85,2.92,.98,7,5,5,'splinter'],
  ['Bühnengitarre',2.37,2.91,1.09,9,8,8,'chord'],
  ['Einkaufswagen',4.36,3.08,1.3,12,10,10,'cart'],
  ['Schaumlöscher',3.15,4.8,1.18,5,8,4,'foam'],
  ['Bowlingkugel',4.9,2.36,1.38,16,6,12,'roll'],
  ['Aktenkoffer',1.44,2.46,.89,5,11,3,'cash'],
  ['Golfschläger',1.1,3.2,.97,7,13,6,'golf'],
  ['Waschbrett',1.38,2.32,.81,4,14,3,'rhythm'],
  ['Mechanischer Boxhandschuh',2,3.45,.92,10,9,8,'punch'],
  ['Federhammer',2.77,2.76,1.19,11,8,8,'spring'],
  ['Riesiger Fisch',2.12,3.04,1.08,8,10,6,'slap'],
  ['Schutzschild',3.35,2.44,1.15,7,21,11,'shield'],
  ['Industriemagnet',3.5,5.1,1.27,3,7,-8,'magnet'],
  ['Schallkanone',4.04,5.3,1.34,8,6,15,'sonic'],
  ['Mechanischer Greifarm',3.7,4.3,1.24,8,7,-6,'hook'],
  ['Druckluftwerfer',3.28,4.45,1.2,6,9,18,'airgun'],
  ['Goldene Nassfutterdose',.82,3.5,.8,20,5,9,'gold'],
].map(([name,weight,reach,tempo,damage,durability,force,effect])=>({name,weight,reach,tempo,damage,durability,force,effect}));

export const ranks = ['D','C','B','A','S','SS','SSS'];
export const titles = ['Praktikant','Sachbearbeiter','Abteilungsleiter','Direktion','Geschäftsleitung','Verwaltungsrat','General Ted'];
export const perks = [
  {name:'Akkordarbeit', key:'tempo', description:'12 % schnellere Schläge'},
  {name:'Weitwurf', key:'grip', description:'25 % mehr Wurfkraft'},
  {name:'Chefbonus', key:'special', description:'20 % mehr Spezialschaden'},
  {name:'Rückstoss', key:'kick', description:'25 % mehr Schub'},
  {name:'Kaffeepause', key:'heal', description:'40 Lebenspunkte zurück'},
  {name:'Einschaltquote', key:'score', description:'15 % mehr Showpunkte'},
  {name:'Schweizer Stahl', key:'uses', description:'Drei zusätzliche Einsätze je Waffe'},
];

export const moves = {
  // Ausholen, letzter aktiver Moment, Dauer, Reichweite, Halbkegel als Skalarprodukt,
  // Schaden, Rückstoss, Taumelzeit, Trefferpause
  light:[.092,.184,.315,2.18,.14,12,2,.25,.036],
  link:[.11,.205,.33,2.35,-.1,14,3,.26,.042],
  finish:[.17,.268,.46,2.52,-.26,19,9,.48,.048],
  heavy:[.185,.32,.56,2.65,-.18,27,10,.48,.076],
  charged:[.145,.35,.63,3.22,-.5,48,16,.85,.088],
  launch:[.104,.204,.345,2.56,.12,9,1.35,.68,.062],
  air:[.068,.149,.259,2.75,-.2,10,1.6,.37,.041],
  plunge:[.126,.268,.49,3.48,-.52,32,12,.91,.085],
  dash:[.08,.2,.38,2.95,.08,20,7,.34,.041],
  counter:[.045,.22,.38,3.05,-.25,32,11,.68,.075],
  special:[.29,.54,.88,6.85,-1,68,17,.95,.119],
};

// Je Figur und Folge: Erstkontakt, Ende, Erholung inklusive, Reichweite,
// Kegelgrenze, Schaden, Schub, Taumeln, Trefferpause. Zeiten vor Waffentempo.
const route=(title,active,end,duration,reach,arc,damage,kick,stun,stop)=>
  ({title,active,end,duration,reach,arc,damage,kick,stun,stop});
export const routes=[
  {
    single:route('Rangierstoss',.145,.258,.5,2.6,.72,16,26,.68,.075),
    group: route('Feierabendrunde',.252,.41,.83,3.43,-.23,25,15,.56,.084),
    evade: route('Gegenkeil',.126,.257,.56,3.1,.77,29,12,.63,.078)
  },{
    single:route('Spurwechsel',.138,.226,.39,2.86,.33,16,5,.66,.052),
    group: route('Slalom',.123,.207,.43,2.3,.23,19,7,.42,.046),
    evade: route('Handbremse',.115,.232,.45,3.8,.24,20,19,.65,.06)
  },{
    single:route('Absatzkante',.132,.24,.48,2.68,.45,19,3,.84,.054),
    group: route('Radschlag',.149,.326,.53,2.85,-.27,20,3,.67,.06),
    evade: route('Umschwung',.15,.298,.61,3.1,.25,24,11,.56,.071)
  },{
    single:route('Vorladung',.195,.298,.58,4.15,.69,14,0,.69,.063),
    group: route('Doppelkolben',.218,.349,.69,4.05,.3,23,17,.56,.071),
    evade: route('Notentlüftung',.128,.297,.58,3.9,.55,20,20,.54,.063)
  }
];

export function forgetRoute(a) {
  a.routeReady=a.follow=a.chargeRoute=a.rollChoice=null;
  a.chainUntil=0;
}

export function state(a,name,duration=Infinity) {
  if(a.hero!==undefined&&!['idle','run','light','charge'].includes(name))forgetRoute(a);
  a.state=name; a.t=0; a.duration=duration; a.active=a.end=0; a.speed=0;
  a.move=null;
}
export function actor(id,x,y,z,hp) {
  return {id,x,y,z,hp,maxHp:hp,yaw:0,vy:0,vx:0,vz:0,t:0,duration:Infinity,state:'idle',
    speed:0,weapon:-1,durability:0,energy:0,flash:0,chain:0,forward:0,side:0,
    active:0,end:0,phase:1,inv:0,cooldown:0,slow:0,rebound:0,routeReady:null,radius:.45,mass:1,move:null,aerial:0,juggle:null,specialBranch:'base'};
}
export const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export const angle=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z);
export function cone(a,b) {
  const dx=b.x-a.x, dz=b.z-a.z;
  return (dx*Math.sin(a.yaw)+dz*Math.cos(a.yaw))/(Math.hypot(dx,dz)||1);
}
export function impulse(a,yaw,amount,lift=0) {
  a.vx=Math.sin(yaw)*amount; a.vz=Math.cos(yaw)*amount;
  a.vy=Math.max(a.vy,lift);
}
export function tick(a,dt) {
  a.t+=dt;
  for (const k of ['flash','cooldown','inv','slow','rebound']) a[k]=Math.max(0,a[k]-dt);
}
