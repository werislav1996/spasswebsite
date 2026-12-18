import {activate} from './props.js';
import {angle,dist} from './rules.js';

// Weg vom Steg zurück in den Hauptbereich. Die erste Station hängt vom gewählten Weg ab.
// Jede Besatzung hat zwei Staffeln. Ein gezielter Maschinenwurf nimmt der zweiten die Deckung.
const crews=[
 [[2,'Gepäck abfangen',1,4],[7,'Gleis räumen',0,7],[6,'Tramtür öffnen',3,8]],
 [[0,'Schweissarm lösen',5,13],[7,'Druck ablassen',9,2],[2,'Kran übernehmen',6,4]],
 [[3,'Spur freiblasen',7,4],[1,'Leitplanke lösen',10,9],[4,'Rampe stellen',7,9]],
 [[1,'Jackpot knacken',8,10],[4,'Kasse plündern',3,7],[5,'Kühlung stoppen',6,13]],
 [[0,'Glocke schlagen',2,1],[4,'Gondel lösen',10,7],[5,'Rad anhalten',7,11]],
 [[0,'Gitter anheben',3,14],[2,'Sperre drehen',12,4],[3,'Licht ablenken',14,5]],
 [[7,'Schleuder laden',5,11],[1,'Presse anwerfen',9,13],[2,'Kühlung öffnen',6,15]],
 [[1,'Akten kopieren',12,14],[2,'Konferenz stören',5,13],[3,'Sender besetzen',15,11]]
];
export function posts(level,device){
 return crews[level].map(([index,label,...guards])=>({...device(index,label),guards}));
}
export function targetPost(g){
 const d=g.district;
 return d.posts[d.postIndex===0?(d.route==='high'?0:1):2];
}
export function startPost(g){
 const d=g.district,station=targetPost(g);
 if(d.engaged)return;
 d.engaged=true;
 d.kills=g.stats.kills;d.hits=g.stats.aimedTrapHits||0;d.second=false;
 const e=g.spawn(station.guards[0]);e.cooldown=1.25;
 activate(g,station.device,angle(g.player,station));
 g.emit('district',{name:station.label+' · Verstärkung!'});
}
export function securePost(g,at){
 const d=g.district,station=targetPost(g);
 const nearby=at(g,station,5.8);
 const quick=(g.stats.aimedTrapHits||0)>d.lastThrow;
 if(!d.engaged&&nearby&&quick)startPost(g);
 if(!d.engaged)return;
 const kills=g.stats.kills-d.kills;
 if(kills>=2&&!d.second&&!quick){
  d.second=true;
  const e=g.spawn(station.guards[1]);e.cooldown=1.35;
  g.emit('hazard',{name:'Nachschub · '+station.label});
 }
 // Fernab einer Station lassen sich Gegner weiter bekämpfen. Zur Übergabe muss man zurück.
 if(!nearby||(!quick&&kills<4))return;
 d.postIndex++;d.engaged=false;d.lastThrow=g.stats.aimedTrapHits||0;
 g.player.energy=Math.min(100,g.player.energy+(quick?45:18));
 g.emit('district',{name:quick?'Direkttreffer · Station erobert!':station.label+' · Erledigt!'});
}
export function stationHint(g){
 const d=g.district,b=targetPost(g);
 if(!d.engaged)return b.label+' · '+(d.postIndex+1)+'/2';
 if(dist(g.player,b)>5.7)return 'Zurück · '+b.label;
 return 'Gerätewurf oder '+Math.min(4,g.stats.kills-d.kills)+'/4 K. o.';
}
