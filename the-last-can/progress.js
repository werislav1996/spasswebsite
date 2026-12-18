// Ein Pfad pro Fachgebiet. Nur die zwei unabhängigen Baupläne greifen sofort.
export const crew=[
  ['Martin','Der Verteidiger','Unaufhaltsam','Ramme Gegner weg und halte drei Sekunden lang die Stellung.','+25 % Leben · 10 % Schutz · −8 % Tempo · +15 % Reparatur',0,{hp:.25,armor:.1,speed:-.08,repair:.15}],
  ['Diana','Die Berserkerin','Feuerrausch','Sechs Sekunden schneller laden, stärkere Salven und 25 Punkte zusätzlicher Schutz.','+15 % Feuerrate · +12 % Tempo · −10 % Leben',1,{rate:.15,speed:.12,hp:-.1}],
  ['Lara','Die Präzisionsschützin','Todesmarkierung','Markiere die gefährlichsten Ziele für eine präzise Schussfolge.','+10 Punkte Kritchance · +16 % Reichweite · +20 % Kritschaden',4,{crit:.10,range:.16,critDamage:.2}],
  ['General Ted','Der Kommandant','Geschäftsleitung greift ein','Eine zusätzliche Drohnenstaffel jagt acht Sekunden lang die grössten Gefahren.','+20 % Drohnen · +15 % Türme · −10 % Baukosten und Direktschaden',18,{drone:.2,tower:.15,cost:.1,damage:-.1}]
].map(([name,role,skill,desc,bonus,weapon,mods])=>({name,role,skill,desc,bonus,weapon,mods}))
export const difficulties=['Entspannt','Normal','Schwer','Albtraum','Geschäftsleitung']
export const reward=(map,diff)=>[.8,1,1.4,1.9,2.6][diff]*(1+.12*map)
export const branches=['Charakter','Waffen','Festung','Wirtschaft','Technologie','Überleben']
export const research=[
  [['Trainingslager','hp',.08,'+8 % Leben'],['Leichtes Gepäck','speed',.04,'+4 % Tempo'],['Abrollen','dodge',.1,'−10 % Ausweichpause'],['Langer Schritt','dash',.12,'+12 % Ausweichdistanz'],['Spurt','acceleration',.3,'+30 % Beschleunigung'],['Ruhiger Puls','regen',.25,'+0,25 LP/s'],['Kampfreflexe','evade',.04,'4 % Ausweichchance'],['Feldtraining','skill',.12,'−12 % Fähigkeitswartezeit'],['Nachwirkung','immunity',.35,'+35 % Schutzzeit nach Treffer'],['Zweite Luft','duration',.25,'+25 % Spezialdauer oder zwei Markierungen']],
  [['Vollmantel','damage',.05,'+5 % Direktschaden'],['Kammergriff','reload',.08,'+8 % Nachladetempo'],['Jagdpatent','shotgun',1,'Schrotflinte als Startoption'],['Messvisier','crit',.035,'+3,5 Punkte Kritchance'],['Hohlspitze','critDamage',.12,'+12 % Kritschaden'],['Schnellverschluss','rate',.05,'+5 % Feuerrate'],['Langer Lauf','range',.07,'+7 % Reichweite'],['Kartusche','projectileSpeed',.16,'+16 % Flugtempo'],['Funkenflug','tesla',1,'Tesla-Spule als Startoption'],['Prototyp','startCore',1,'Ein Evolutionskern zu Beginn']],
  [['Tragbalken','coreHp',.12,'+12 % Kernleben'],['Pioniertrupp','wall',1,'Eine kostenlose Startmauer'],['Verbundstahl','buildingHp',.12,'+12 % Gebäudeleben'],['Zement','wallHp',.16,'+16 % Mauerleben'],['Schraubenschlüssel','repair',.12,'+12 % Reparatur'],['Fertigbau','buildSpeed',.2,'+20 % Baugeschwindigkeit'],['Lafette','tower',.07,'+7 % Turmschaden'],['Leitstand','towerRange',.08,'+8 % Turmreichweite'],['Normteile','upgradeCost',.09,'−9 % Ausbaukosten'],['Feuerleitung','artillery',1,'Artilleriestellung verfügbar']],
  [['Anschub','startScrap',35,'+35 Startschrott'],['Sortierband','scrap',.08,'+8 % Schrott aus Beute'],['Feldstudie','xp',.08,'+8 % Erfahrung'],['Stammkundschaft','discount',.2,'−20 % Händlerpreise'],['Restposten','cost',.06,'−6 % Baukosten'],['Draht und Leim','repairCost',.12,'−12 % Reparaturkosten'],['Doppelschicht','production',.15,'+15 % Produktion'],['Glücksgriff','luck',.05,'+5 Punkte Seltenheitsbonus'],['Abwrackprämie','salvage',8,'+8 Schrott nach jeder Welle'],['Goldreserve','dividend',1,'Eine weitere Dose pro Boss']],
  [['Flugschule','drone',.1,'+10 % Drohnenschaden'],['Linsenbank','laser',.12,'+12 % Laserschaden'],['Spannungsregler','energy',.15,'+15 % Stromproduktion'],['Ausbreitung','shieldRadius',.14,'+14 % Schildradius'],['Kondensator','shieldPower',.12,'+12 % Generatorschutz'],['Supraleiter','efficiency',.1,'−10 % Stromverbrauch'],['Induktion','electric',.1,'+10 % Blitzschaden'],['Landerecht','hangar',1,'Drohnenhangar verfügbar'],['Reaktorfusion','plasma',.14,'+14 % Plasmaschaden'],['Schwarmfunk','droneCount',1,'Eine weitere Kampfdrohne']],
  [['Bergung','magnet',.25,'+25 % Sammelradius'],['Plan B','rerolls',2,'Zwei zusätzliche Neuwürfe'],['Feldmedizin','healing',.18,'+18 % Heilwirkung'],['Stahlweste','armor',.04,'4 % Schadensminderung'],['Isolierung','resist',.15,'15 % Elementarschutz'],['Rettungsdecke','shield',15,'15 persönliche Schildpunkte'],['Aufladung','shieldRegen',1,'+1 Schildpunkt/s'],['Ausschuss','bans',2,'Zwei weitere Verbannungen'],['Auswahlkomitee','choice',1,'Vier Karten pro Wahl'],['Neun Leben','revive',1,'Einmal pro Einsatz wieder aufstehen']]
].flatMap((branch,b)=>branch.map(([name,key,value,desc],i)=>({name,key,value,desc,branch:b,id:b*10+i,cost:[3,5,8,12,15,18,24,28,34,45][i],requires:i?b*10+i-1:null})))
// Eigenständige Baupläne behalten ihre bisherigen Knoten-IDs. Die übrigen
// Technologiestufen bleiben eine Kette, auch ohne Kauf des Hangars.
export const blueprints=new Map([[9,research[29]],[14,research[47]]])
for(const n of blueprints.values())Object.assign(n,{requires:null,cost:12})
research[48].requires=46
export function applyBlueprints(p,s=p.run){
  if(s)for(const n of blueprints.values())if(p.nodes.includes(n.id))s.mods[n.key]=n.value
}
export function buy(p,id){
  const n=research[id]
  if(!n||p.nodes.includes(id)||p.gold<n.cost||n.requires!==null&&!p.nodes.includes(n.requires))return false
  p.nodes.push(id)
  p.gold-=n.cost
  applyBlueprints(p)
  return true
}
export function bonuses(p,char){
  const out={...crew[char].mods}
  for(const id of p.nodes){
    const {key,value}=research[id]
    out[key]=(out[key]||0)+value
  }
  return out
}
export const mapPrice=[0,6,13,24,40,65], charPrice=[0,0,4,8]
export function unlock(p,kind,i){
  const price=(kind==='maps'?mapPrice:charPrice)[i]
  if(price===undefined||p.gold<price||p[kind].includes(i))return false
  p[kind].push(i)
  p.gold-=price
  return true
}
export const achievements=[]
function badge(name,desc,goal,read,prize=2){
  achievements.push({id:achievements.length,name,desc,goal,read,prize})
}
for(const w of [1,5,10,15,20,25,30,35,40,45,50,60,75,100])
  badge('Schicht '+w,'Überstehe Welle '+w,w,p=>p.best,Math.ceil(w/8))
for(const k of [25,100,500,1000,5000,10000,25000,50000])
  badge('Altmetall '+k,'Besiege insgesamt '+k+' Gegner',k,p=>p.kills,Math.ceil(Math.log10(k)))
for(const n of [1,3,6,10])badge('Kopfgeld '+n,'Besiege '+n+' verschiedene Bosse',n,p=>p.bossIds.length,n*2)
for(const n of [1,4,12,24])badge('Alchemie '+n,'Entdecke '+n+' Evolutionen',n,p=>p.evos.length,n+2)
for(const n of [1,10,100,500])badge('Bauleitung '+n,'Errichte '+n+' Anlagen',n,p=>p.built)
for(const n of [1,10,30,60])badge('Doktorat '+n,'Erforsche '+n+' Knoten',n,p=>p.nodes.length,5)
for(const [i,c] of crew.entries())badge('Ehrenwache · '+c.name,'Siege mit '+c.name,1,p=>+p.winners.includes(i),8)
for(const [i,d] of difficulties.entries())badge('Orden · '+d,'Gewinne auf '+d,1,p=>+p.difficulties.includes(i),5+i*5)
badge('Vollzählig','Schalte alle vier Figuren frei',4,p=>p.chars.length)
badge('Auswärtsspiel','Schalte alle Karten frei',6,p=>p.maps.length)
badge('Landesmeister','Siege auf allen Karten',6,p=>p.cleared.length,30)
badge('Keine Abschreibung','Siege ohne Gebäudeverlust',1,p=>p.perfect,10)
badge('Dosenbunker','Baue den Kern auf Stufe fünf aus',5,p=>p.fort,5)
badge('Sechs Richtige','Trage sechs Waffen gleichzeitig',6,p=>p.slots)
badge('Dreifusion','Entwickle drei Waffen in einem Einsatz',3,p=>p.triple,10)
badge('Grosshandel','Verdiene insgesamt 10 000 Schrott',10000,p=>p.scrap,6)
badge('Rüstkammer','Führe alle 24 Waffen ins Feld',24,p=>p.weapons.length,10)
badge('Gewerbepark','Baue 18 verschiedene Gebäudetypen',18,p=>p.structures.length,12)
export function awards(p){
  const ids=[]
  for(const a of achievements)if(!p.badges.includes(a.id)&&a.read(p)>=a.goal){
    ids.push(a.id)
    p.badges.push(a.id)
    p.gold+=a.prize
  }
  return ids
}
export function profile(){
  return {version:2,gold:0,nodes:[],maps:[0],chars:[0,1],weapons:[],structures:[],evos:[],badges:[],cleared:[],winners:[],difficulties:[],best:0,kills:0,bosses:0,bossIds:[],built:0,perfect:0,fort:0,slots:0,triple:0,scrap:0,
    records:[0,0,0,0,0,0],personal:[0,0,0,0],runs:0,victories:0,seconds:0,damage:{},settings:{},run:null,ledger:{}}
}
const add=(list,...items)=>{for(const i of items)if(!list.includes(i))list.push(i)}
// Das Profil und sein einziger Fortsetzungspunkt werden als eine JSON-Einheit
// geschrieben. Pro Einsatz wird nur die Differenz zum letzten Stand gutgeschrieben.
export function settle(p,s,close=false){
  if(s.debug)return []
  const a=s.stats, l=p.ledger
  if(l.id!==s.id){
    if(s.accounted)return []
    p.ledger={id:s.id}
    p.runs++
    s.accounted=true
  }
  const b=p.ledger
  if(b.closed)return []
  for(const [k,v] of Object.entries({gold:s.gold,kills:a.kills,bosses:a.bosses,built:a.built,scrap:a.earned,seconds:s.time})){
    p[k]+=Math.max(0,v-(b[k]||0))
    b[k]=v
  }
  b.damage??={}
  for(const [k,v] of Object.entries(a.damage)){
    p.damage[k]=(p.damage[k]||0)+Math.max(0,v-(b.damage[k]||0))
    b.damage[k]=v
  }
  add(p.bossIds,...a.bossIds)
  add(p.evos,...a.evolutions)
  add(p.weapons,...s.weapons.map(w=>w.type))
  add(p.structures,...s.usedTypes,...s.buildings.map(w=>w.type))
  p.fort=Math.max(p.fort,s.core.level)
  p.slots=Math.max(p.slots,s.weapons.length)
  p.triple=Math.max(p.triple,a.evolutions.length)
  p.best=Math.max(p.best,s.completed)
  p.records[s.map]=Math.max(p.records[s.map],s.completed)
  p.personal[s.char]=Math.max(p.personal[s.char],s.completed)
  if(s.completed>=50 && !b.won){
    b.won=true
    p.victories++
    if(!a.lost)p.perfect=1
    add(p.winners,s.char)
    add(p.cleared,s.map)
    add(p.difficulties,s.diff)
  }
  b.closed=close
  const gained=awards(p)
  s.earnedBadges.push(...gained)
  p.run=close?null:s
  return gained
}