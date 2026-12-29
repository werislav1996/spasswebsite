// Dienstplan nach Posten, nie nach der aktuellen Position einer Wache.
// Die alten kind-Werte steuern weiterhin Schilde, Funk, Aufgaben und das Tor.
import {inDeckung} from './swiss-fahrzeugrahmen.js'
import {trainingsplatz,gefecht} from './trainingsart.js'
const night={0:'watch',1:'patrol',3:'pump',4:'patrol',6:'foreman',8:'breach',9:'hunter',11:'heavy',12:'escort',14:'heavy',15:'pump'}
const shifts={
 bahnhof:{...night,14:'escort'},hotel:{...night,14:'breach'},server:{...night,14:'hunter'},
 zug:{...night,14:'pump'},sturm:{...night,14:'heavy'},villa:{...night,14:'foreman'},
 story:{0:'watch',2:'patrol',3:'foreman',4:'patrol',6:'pump',8:'escort',9:'hunter',12:'breach',14:'escort',16:'heavy',19:'pump',20:'patrol'},
 tower:{0:'watch',1:'patrol',4:'pump',5:'foreman',6:'hunter',8:'breach',10:'escort',13:'patrol',14:'pump',17:'foreman',18:'hunter',19:'heavy',22:'escort'},
 depot:{0:'watch',1:'foreman',4:'patrol',7:'pump',9:'hunter',12:'escort',13:'breach',14:'heavy',15:'hunter',18:'patrol',20:'pump',22:'escort',23:'foreman',25:'patrol'},
 port:{0:'watch',2:'patrol',4:'hunter',5:'foreman',7:'escort',9:'pump',12:'watch',13:'breach',15:'heavy',20:'patrol',23:'pump',24:'hunter'},
 tunnel:{0:'watch',1:'pump',5:'patrol',6:'foreman',9:'hunter',12:'breach',16:'escort',18:'heavy',21:'patrol',23:'breach'},
 vault:{0:'watch',1:'patrol',5:'pump',10:'foreman',11:'hunter',14:'escort',18:'heavy',20:'breach',22:'watch'}
}
// Magazinstand bei Dienstantritt, pro Schuss abgeführt. Ein Posten darf
// vorzeitig in Deckung wechseln, wenn sein Partner den Gang sichert.
const post=(name,id,ammo,reserve,damage,ready,delay,reload,range,burst=1,cadence=0,spread=0)=>
 Object.freeze({name,id,ammo,reserve,damage,ready,delay,reload,range,burst,cadence,spread})
export const posts=Object.freeze({
 watch:post('Nachtwache','pistol',8,4,7,.35,1.13,1.7,29),
 patrol:post('Streife','mp',12,4,3,.39,1.12,2.07,26,3,.092,.012),
 radio:post('Funker','compact',8,4,5,.30,.98,1.53,23),
 shield:post('Schildwache','pistol',7,5,6,.48,1.18,2.2,26),
 foreman:post('Setzer','revolver',6,3,10,.51,1.42,2.45,35),
 pump:post('Hallenschutz','pump',4,3,3,.52,1.34,2.54,15,1,0,.049),
 breach:post('Türbrecher','double',2,2,3,.68,.71,2.83,12,1,0,.071),
 heavy:post('Deckungsschütze','lmg',20,9,2,.72,1.54,3.04,38,5,.10,.017),
 hunter:post('Jäger','lever',5,3,11,.59,1.5,2.59,39),
 escort:post('Sicherung','carbine',8,5,5,.44,1.35,1.87,35,2,.154,.007),
 sniper:post('Scharfschütze','rifle',5,3,13,.71,1.97,2.41,45),
 melee:post('Stempler',null,0,0,15,.52,1.2,0,1.84)
})
// Nur in der Schweizer Kampagne. Der alte Dienstplan und die
// Sonderausgaben behalten ihre eigenen Rollen und deren Beute.
export const feldposten=Object.freeze({...posts,
 nahschutz:post('Nahschutz','uzi',12,6,2,.4,1.23,1.83,16,4,.066,.026),
 riegel:post('Sperrtrupp','akm',12,6,4,.57,1.57,2.25,32,3,.134,.012),
 ausguck:post('Beobachter','sg550',8,4,9,.69,1.75,2.17,44)
})
const rotation=['watch','patrol','foreman','pump','breach','heavy','hunter','escort']
function alternate(s,e){
 // Die feste Besetzung der Spezialrollen und die erste Einweisung bleiben erhalten.
 if(!s.rosterSeed||!s.rules?.includes('wechsel')||e.id===0||rank(e,s))return
 let n=Math.imul((e.slot??e.id)+1,0x9e3779b1)^Math.imul(s.rosterSeed,0x85ebca6b)^Math.imul(s.op?.charCodeAt(0)||0,8999)
 n=Math.imul(n^(n>>>16),0xc2b2ae35)
 return rotation[(n^(n>>>13))&7]
}
export function duty(e,s){
 if(s?.armory!==5||e.kind==='boss')return null
 if(s.hof)return feldposten[e.profil]||null
 if(s.sw&&e.sw)return feldposten[e.sw.rolle]||null
 if(s.probe53&&Object.hasOwn(posts,s.probe53.rolle)&&posts[s.probe53.rolle].id)return posts[s.probe53.rolle]
 if(trainingsplatz(s))return [posts.watch,posts.patrol,posts.escort][s.probe53?e.id%3:e.id]||null
 const key=e.kind==='guard'?(alternate(s,e)||shifts[s.op||'story']?.[e.slot??e.id]||'patrol'):e.kind
 return posts[key]||null
}
export function serviceGun(e,s){
 if(e.impact?.pistol&&!e.impact.own)return 'pistol'
 return issuedGun(e,s)
}
// Die Herkunft einer geborgenen Waffe bleibt auch beim Holsterwechsel gleich.
export function issuedGun(e,s){
 const p=duty(e,s)
 if(p)return p.id
 return e.kind==='sniper'?'carbine':e.kind==='guard'?'mp':e.kind==='boss'?'rifle':e.kind==='melee'?null:'pistol'
}
// Lampengehäuse und wirksamer Lichtkegel führen dieselbe Suchbewegung aus.
export const sweep=(e,t)=>e.state==='combat'?0:Math.sin(t*1.83+e.id)*.49

// Der Dienstposten ändert sich beim Griff nach einer fremden Waffe nicht.
// Nur für Schussfolge und Handhaltung gilt das Profil des ursprünglichen Besitzers.
export const emptyHanded=e=>!!e.disarmed&&!e.rearm&&!e.impact?.pistol
const gunProfiles=new Map(Object.values(feldposten).filter(p=>p.id&&p!==posts.shield).map(p=>[p.id,p]))
export const gunProfile=id=>gunProfiles.get(id)
export function heldDuty(e,s){
 if(e.impact?.pistol&&!e.impact.own)return posts.watch
 if(!e.rearm)return duty(e,s)
 const original=duty(s.enemies[e.rearm.from],s)
 return original?.id===e.rearm.gun.id?original:gunProfile(e.rearm.gun.id)
}
export const veteran=s=>s.armory===5&&!!s.rules?.includes('veteran')
const squad=(advance,elite,leader,name)=>({
 [advance]:{name:'Vorhut',advance:true},
 [elite]:{name:'Werkselite'},
 [leader]:{name,leader:true}
})
const elite54=Object.freeze({name:'Werkselite'})
const leitung=Object.freeze({name:'Kommandant',leader:true})
const command={
 bahnhof:squad(1,8,14,'Bahnhofskommandant'),hotel:squad(1,8,14,'Nachtportier'),
 server:squad(1,8,14,'Netzmeister'),zug:squad(1,8,14,'Zugführer'),
 sturm:squad(1,8,14,'Sturmwart'),villa:squad(1,8,14,'Verleger'),
 story:squad(2,8,16,'Falzmeister'),
 tower:squad(1,8,22,'Sendeleiter'),
 depot:squad(4,12,15,'Rangiermeister'),
 port:squad(2,7,13,'Kaivorsteher'),
 tunnel:squad(1,9,18,'Streckenchef'),
 vault:squad(1,10,20,'Tresorwart')
}
export function rank(e,s){
 if(s.probe53)return s.probe53.rang==='leiter'?leitung:s.probe53.rang==='elite'?elite54:null
 if(e.kind!=='guard'||s.armory!==5||s.practice)return null
 if(s.hof)return e.rang||null
 if(s.sw)return e.sw?.rang==='Kommandant'?leitung:null
 const d=command[s.op||'story']?.[e.slot??e.id]
 return d&&(!d.advance||veteran(s))?d:null
}
export const armor=(r,s)=>(r.leader?46:23)+(veteran(s)?18:0)

// Im Druckhaus stehen alle Posten ab Dienstbeginn an ihrem wirklichen Ort.
// Trainingsziele und die definierte Duellbesetzung folgen ihrem eigenen Ablauf.
export function deployed(s,e){
 if(e.board&&inDeckung(s,e))return false
 if(trainingsplatz(s))return !s.papier&&(s.probe53||e.id<3)&&e.group===1&&e.kind==='guard'
 if(s.practice||s.duel)return e.group<=s.stage&&(e.group!==5||s.flags.swap)
 return true
}

// Die Zusatzaufgabe gehört zum Dienstplan. Ein Fundstück wechselt die
// Handhaltung, niemals die Ausbildung oder die Zahl der Handgranaten.
const grenadiers={tower:17,depot:20,server:5,port:15,vault:5,bahnhof:4,hotel:5,sturm:4,villa:11,story:19}
export function role(e,s){
 if(s.armory!==5||s.practice&&!gefecht(s)||s.duel||e.kind!=='guard')return
 if(s.hof&&['grenadier','villa'].includes(e.typ))return e.typ==='villa'?'elite':'grenadier'
 if(s.op==='villa'&&([8,11].includes(e.slot??e.id)))return 'elite'
 if(rank(e,s)?.leader)return 'leader'
 if(!s.hof&&grenadiers[s.op||'story']===(e.slot??e.id))return 'grenadier'
 const job=duty(e,s)
 if(job===feldposten.nahschutz)return 'assault'
 if(job===feldposten.ausguck)return 'tracker'
 if(job===feldposten.riegel)return 'heavy'
 if(job===posts.heavy)return 'heavy'
 if(job===posts.breach)return 'breach'
 if(job===posts.hunter)return 'tracker'
 if(job===posts.escort||job===posts.patrol)return 'assault'
}
