import {crew,branches,difficulties,achievements,research,charPrice,mapPrice,bonuses,reward,blueprints} from './progress.js'
import {maps} from './maps.js'
import {enemies,bosses} from './director.js'
import {weapons,buildings,passives,cost,improveCost,repairCost,sellValue,buildingPower,buildingRange,salvageType,pickupStats} from './combat.js'
import {choiceLabel} from './arsenal.js'
import {events,eventCost,nextXP,speed,config} from './engine.js'
import {line} from './voice.js'
import {fieldRules,fieldGuard,dist} from './common.js'
const symbols={
  back:'M20 12H4 M10 5l-7 7 7 7',play:'M6 3l14 9-14 9z',pause:'M8 5v14m8-14v14',
  skill:'M14 2L4 14h7l-1 8 10-13h-7z',dodge:'M4 5l7 7-7 7m9-14 7 7-7 7',
  build:'M3 20l12-12m-6-3 4-3 9 9-4 4-4-4M2 19l3 3',settings:'M3 6h5m4 0h9M3 12h11m4 0h3M3 18h3m4 0h11M8 4v4m10 2v4M6 16v4',
  medal:'M7 3h10v7l-5 4-5-4zM9 14l-2 7 5-3 5 3-2-7',research:'M9 3h6m-5 0v7L4 20h16l-6-10V3M8 14h8',
  gold:'M4 6c0-4 16-4 16 0v12c0 4-16 4-16 0zM4 6c0 4 16 4 16 0M4 16c0 4 16 4 16 0',
  scrap:'M3 7l7-4 11 3-7 4zM3 7v10l11 4 7-5V6M14 10v11',
  crew:'M7 8a5 5 0 1 0 10 0A5 5 0 1 0 7 8M3 21a9 7 0 0 1 18 0',
  target:'M3 12h5m8 0h5M12 3v5m0 8v5M4 12a8 8 0 1 0 16 0 8 8 0 1 0-16 0',
  stats:'M4 20h17M6 16v-5m6 5V4m6 12V8',menu:'M3 5h18M3 12h18M3 19h18',
  ok:'M4 12l5 5L20 5',close:'M5 5l14 14M19 5L5 19',lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3',
  enemies:'M4 6l8-3 8 3 1 8-4 2-1 5H8l-1-5-4-2zM7 10l3 2m7-2-3 2m-2 6v3'
}
export const svg=k=>`<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${symbols[k]||symbols.ok}"/></svg>`
export const btn=(act,txt,cls='',off=false)=>`<button data-do="${act}" class="${cls}" ${off?'disabled':''}>${txt}</button>`
const pic=(kind,type,size=124,opt='')=>`<canvas class="pic ${kind}" width="${kind==='map'?520:size*2}" height="${kind==='map'?260:size*2}" data-kind="${kind}" data-id="${type}" ${opt}></canvas>`
const meter=(n,d,cls='')=>`<span class="meter ${cls}"><i style="width:${Math.min(100,Math.max(0,n/(d||1)*100))}%"></i></span>`
export const money=n=>`<strong class="gold">${svg('gold')} ${n}</strong>`
const logo='<h1><em>THE</em> LAST <b>CAN</b></h1><div class="subtitle">Survival Defense</div>'
const exit=`<a href="../index.html#the-last-can-title">${svg('back')} Zum Studio</a>`
export const fmt=n=>Math.round(n||0).toLocaleString('de-CH')
export const clock=n=>Math.floor(n/60)+'∶'+String(Math.floor(n%60)).padStart(2,'0')
export const priority=['Nähe','Stärke','Wenig LP','Kernschutz','Bosse']
const rarity=['Gewöhnlich','Ungewöhnlich','Selten','Episch','Legendär']
const tiers=['Notunterkunft','Befestigtes Lager','Aussenposten','Militärbasis','High-Tech-Festung']
const description=['Weniger Druck und mehr Beute','Ausgewogene Angriffswellen','Mehr Elitegegner und Flankenwechsel','Spezialisten und verstärkte Bosse','Kombinierte Angriffe ab Welle 15']
const book={weapons:['Waffenkammer',weapons,'weapon'],buildings:['Gebäude',buildings,'building'],enemies:['Gegnerlexikon',enemies,'enemy'],bosses:['Bossakten',bosses,'boss'],passives:['Passive Ausrüstung',passives,'passive']}
const inventory=s=>s.weapons.map(w=>`<span>${pic('weapon',w.type,52,w.evolved?'data-evo="1"':'')}<b>${w.evolved?'★':w.level}</b></span>`).join('')
function damage(d){
  const rows=Object.entries(d).sort((a,b)=>b[1]-a[1]), total=rows.reduce((v,x)=>v+x[1],0)
  return `<h3>${fmt(total)} Schaden</h3>`+rows.map(([k,v])=>{
    const n=+k.slice(1),w=k[0]==='w',b=k[0]==='b'
    return `<div class="row breakdown"><span>${w?weapons[n]?.name:b?buildings[n]?.name:k==='core'?'Kern':'Fähigkeit & Umgebung'}</span>${meter(v,rows[0][1],b?'xp':'')}<b>${fmt(v)}</b></div>`
  }).join('')
}
export function settingsPanel(opts,run){
  const checks={auto:'Automatisch zielen',left:'Linkshändig',large:'Grössere Oberfläche',contrast:'Alternativfarben',shake:'Kameraimpulse',flash:'Trefferblitze',numbers:'Schadenszahlen',particles:'Partikel',weather:'Wetter',captions:'Funkkommentare'}
  const sliders={master:'Gesamt',music:'Musik',effects:'Effekte',weapons:'Waffen',enemies:'Gegner',ambient:'Umgebung',characters:'Figuren',ui:'Bedienung',size:'Steuergrösse',opacity:'Deckkraft'}
  return `<div class="split settings"><section>
    <h3>Spiel & Anzeige</h3><label>Grafik<select data-opt="quality">${['auto','low','medium','high','ultra'].map((x,i)=>`<option value="${x}" ${opts.quality===x?'selected':''}>${['Automatisch','Niedrig','Mittel','Hoch','Ultra'][i]}</option>`).join('')}</select></label>
    ${Object.entries(checks).map(([k,v])=>`<label>${v}<input type="checkbox" data-opt="${k}" ${opts[k]?'checked':''}></label>`).join('')}
    </section><section><h3>Ton & Steuerung</h3>${Object.entries(sliders).map(([k,v])=>`<label>${v}<input type="range" data-opt="${k}" aria-label="${v}" min="${k==='opacity'?.3:k==='size'?.8:0}" max="${k==='size'?1.4:1}" step=".05" value="${opts[k]}"></label>`).join('')}
    </section></div><div class="row wrap">${document.fullscreenEnabled?btn('fullscreen','Vollbild'):''}${btn('export','Spielstand exportieren')}${!run?btn('import','Importieren')+btn('reset','Zurücksetzen','danger'):''}</div>`
}
function stats(p){
  return `<div class="split"><section><h3>Dienstbuch</h3>${Object.entries({'Abgeschlossene Wellen · Rekord':p.best,'Einsätze':p.runs,'Siege':p.victories,'Spielzeit':clock(p.seconds),'Abschüsse':p.kills,'Bosse':p.bosses,'Gebäude':p.built,'Schrott':p.scrap,'Forschung':p.nodes.length+' / 60','Evolutionen':p.evos.length+' / 24'}).map(([k,v])=>`<p class="row">${k}<b>${v}</b></p>`).join('')}
    <h3>Kartenrekorde</h3>${maps.map((m,i)=>`<p class="row">${m.name}<b>${p.records[i]}</b></p>`).join('')}</section><section>${damage(p.damage)}</section></div>`
}
function dossier(page,p){
  const [,data,kind]=book[page]
  return `<div class="tabs">${Object.entries(book).map(([k,[name]])=>btn(k,name,page===k?'active':'')).join('')}</div><div class="grid book">${data.map((d,i)=>{
    const w=kind==='weapon',b=kind==='building'
    return `<article>${pic(kind,i,106,b?'data-level="3"':'')}<small>${String(i+1).padStart(2,'0')} / ${data.length}</small><h3>${d.name}</h3>
      <p>${d.desc}</p>${w?`<b>${d.damage} TP · ${d.rate}/s · ${d.range} m</b><hr>
      ${pic('weapon',i,92,'data-evo="1"')}<small>Stufe 8 + ${d.partner} + Kern</small><h4>${p.evos.includes(i)?'★ ':''}${d.evo}</h4><p>${d.evoDesc}</p>`:b?`<b>${d.cost} Schrott · ${d.hp} LP · ${d.time} s</b><p>Strom ${-d.power} · Radius ${d.range} m</p>${blueprints.has(i)?'Bauplan · '+blueprints.get(i).name+' · '+(p.nodes.includes(blueprints.get(i).id)?'Erforscht':blueprints.get(i).cost+' Dosen'):i===salvageType?salvageInfo(1):''}`:kind==='passive'?`<b>+${+(d.value*(d.flat?1:100)).toFixed(2)}${d.flat?'':' %'} · Max. ${d.max}</b>`:`<b>${d.hp} Basis-LP · ${d.speed} m/s</b>`}</article>`
  }).join('')}</div>`
}
function badgeIcon(i){
  return `<div class="emblem">${pic('badge',i,64)}<small>${String(i+1).padStart(2,'0')}</small></div>`
}
function lab(p){
  return `<div class="plans-research"><h3>Baupläne <small>Sofort aktiv</small></h3>${[...blueprints].map(([type,n])=>{
    const owned=p.nodes.includes(n.id)
    return btn('buy:'+n.id,pic('building',type,70)+`<span>${buildings[type].name}<small>${n.name} · ${owned?'Erforscht':'Dauerhaft'}</small></span>`+(owned?svg('ok'):money(n.cost)),'project',owned||p.gold<n.cost)
  }).join('')}</div><p class="hint">Weitere Forschung gilt ab dem nächsten Einsatz. Ziehe die Wege zur Seite.</p><div id="tree" tabindex="0">${branches.map((branch,i)=>`<div class="branch"><h3>${branch}</h3>${research.filter(n=>n.branch===i&&![...blueprints.values()].includes(n)).map(n=>{
    const done=p.nodes.includes(n.id),lock=n.requires!==null&&!p.nodes.includes(n.requires)
    return btn('buy:'+n.id,`<small>${done?'Erforscht · 1/1':lock?'Zuerst '+research[n.requires].name:'Stufe 0 → 1'}</small><b>${n.name}</b><span>${n.desc}</span>${done?svg('ok'):money(n.cost)}`,'node '+(done?'done':lock?'locked':''),done||lock||p.gold<n.cost)
  }).join('')}</div>`).join('')}</div>`
}
const go=(p)=>p.run?btn('continue',svg('play')+' Fortsetzen · Welle '+p.run.wave,'main'):''
export function menu(v,p,s,opts){
  const {page,char,map,diff,weapon,debug}=v
  const C=crew[char],M=maps[map],mods=bonuses(p,char)
  const header=(title,content,foot='',cls='')=>`<main class="sheet ${cls}"><header>${btn('back',svg('back')+' Zurück')}<h2>${title}</h2>${money(p.gold)}</header><div class="scroll">${content}</div>${foot?`<footer>${foot}</footer>`:''}</main>`
  if(page==='start')return `<main class="cover"><div class="coverart"></div><h1 class="outpost"><em>THE</em> LAST <b>CAN</b></h1><div class="embers">${Array.from({length:22},(_,i)=>`<i style="--i:${i}"></i>`).join('')}</div><div class="studio">${exit}</div>
    <div class="intro"><div class="subtitle">Survival Defense</div><div class="row">${go(p)}${btn('crew',svg('play')+' Spielen',p.run?'':'main')}${btn('home',svg('menu')+' Hauptmenü')}${btn('settings',svg('settings')+'<span class="sr">Einstellungen</span>')}</div><small>Nassfutter Studios</small></div></main>`
  if(page==='home')return `<main class="home"><div class="command">${logo}<p class="row">${money(p.gold)}<b>Rekord · Welle ${p.best}</b></p>${go(p)}${btn('crew',svg('play')+' Spielen','main')}
    <div class="links">${[['crew','Charaktere','crew'],['research','Forschung','research'],['weapons','Waffenkammer','target'],['buildings','Gebäude','build'],['enemies','Gegnerlexikon','enemies'],['badges','Erfolge','medal'],['stats','Statistiken','stats'],['settings','Einstellungen','settings']].map(([k,n,i])=>btn(k,svg(i)+n)).join('')}</div>
    <div class="row">${exit} <small>${p.chars.length}/4 Figuren · ${p.maps.length}/6 Karten</small></div></div></main>`
  if(page==='crew'){
    const locked=!debug&&!p.chars.includes(char)
    return header('Charaktere',`<div class="crew">${crew.map((c,i)=>btn('char:'+i,`${pic('hero',i,240)}<h3>${c.name}</h3><small>${!debug&&!p.chars.includes(i)?svg('lock')+' '+charPrice[i]+' Dosen':c.role}</small>`,i===char?'chosen':'')).join('')}</div>
      <div class="brief"><section><h3>${C.name} · ${C.role}</h3><p>${C.bonus}</p><b>${Math.round(100*(1+(mods.hp||0)))} LP · ${Math.round(190*(1+(mods.speed||0)))} m/s · Rekord ${p.personal[char]}</b></section>
      <section><h3>${C.skill}</h3><p>${C.desc}</p></section></div>`,
      `<div class="row loadout">${pic('weapon',weapon,76)}<select id="loadout" aria-label="Startwaffe">${[C.weapon,...mods.shotgun?[2]:[],...mods.tesla?[10]:[]].map(i=>`<option value="${i}" ${weapon===i?'selected':''}>${weapons[i].name}</option>`).join('')}</select></div>${locked?btn('unlockChar','Freischalten · '+money(charPrice[char]),'main',p.gold<charPrice[char]):btn('maps','Einsatzort '+svg('dodge'),'main')}`)
  }
  if(page==='maps'){
    const locked=!debug&&!p.maps.includes(map)
    return header('Einsatzort',`<div class="maps">${maps.map((m,i)=>btn('map:'+i,`${pic('map',i)}<div><h3>${m.name}</h3><small>${!debug&&!p.maps.includes(i)?svg('lock')+' Für '+mapPrice[i]+' Dosen':(p.cleared.includes(i)?'Sieg · ':'')+'Rekord '+p.records[i]} · ×${reward(i,diff).toFixed(2)}</small></div>`,map===i?'chosen':'')).join('')}</div>
    <div class="brief"><section><h3>${M.name} · Gebiet ${map+1}/6</h3><p>${M.desc}</p></section><section><h3>${difficulties[diff]}</h3><p>${description[diff]}</p></section></div>`,
    `<select id="difficulty" aria-label="Schwierigkeit">${difficulties.map((n,i)=>`<option value="${i}" ${diff===i?'selected':''}>${n}</option>`).join('')}</select>${locked?btn('unlockMap','Freischalten · '+money(mapPrice[map]),'main',p.gold<mapPrice[map]):btn('launch',svg('play')+' Einsatz starten','main')}`)
  }
  if(page==='research')return header('Forschung · '+p.nodes.length+'/60',lab(p),'','lab')
  if(book[page])return header(book[page][0],dossier(page,p))
  if(page==='stats')return header('Statistiken',stats(p))
  if(page==='settings')return header('Einstellungen',settingsPanel(opts,!!s))
  if(page==='badges')return header('Erfolge · '+p.badges.length+'/'+achievements.length,`<div class="grid book">${achievements.map(a=>{
    const earned=p.badges.includes(a.id),n=earned?a.goal:Math.min(a.read(p),a.goal)
    return `<article class="${earned?'done':''}">${badgeIcon(a.id)}<h3>${a.name}</h3><p>${a.desc}</p>${meter(n,a.goal)}<div class="row">${n} / ${a.goal} ${money(a.prize)}</div></article>`
  }).join('')}</div>`)
  if(page==='pause')return header('Einsatz angehalten',`<div class="split"><section><h3>${crew[s.char].name} · Stufe ${s.level}</h3><p>${maps[s.map].name} · ${difficulties[s.diff]} · ${clock(s.time)}</p><div class="load">${inventory(s)}</div>
    <p>${s.weapons.map(w=>(w.evolved?weapons[w.type].evo:weapons[w.type].name)+' '+w.level).join(' · ')}</p><p>${s.passives.map(w=>passives[w.type].name+' '+w.level).join(' · ')}</p>
    ${missingPartners(s).length?'<p><b>Fehlende Evolutionspartner · '+(6-s.passives.length)+' Plätze frei</b><br>'+missingPartners(s).join('<br>')+'</p>':''}
    <p>Beute · ${Math.round(config.dropRadius*(1+(s.mods.magnet||0)))} m Radius · ${Math.round(650*(1+(s.mods.pullSpeed||0)))} m/s Einzug · ${Math.round((s.mods.scrapChance||0)*100)} % auf +1 Schrott</p>
    <p>${Math.round(speed(s))} m/s · ${s.cores} Kerne · ${s.stats.kills} Abschüsse</p>${btn('priority',svg('target')+' Ziel · '+priority[s.hero.priority])}
    <p>${crew[s.char].skill} · ${crew[s.char].desc}</p><h3>Im Feld</h3><p>Beim Laufen ab ${fieldRules.inner} m vom Kern sinkt der erlittene Schaden bis ${fieldRules.outer} m um bis zu ${Math.round(fieldRules.guard*100)} %. Ab ${fieldRules.lootRadius} m heilt eingesammelter Schrott ${fieldRules.heal} LP, frühestens alle ${fieldRules.delay} s. Diese Welle verbleiben ${fieldRules.max-(s.fieldKits||0)} Bergungen.</p><h3>Steuerung</h3><p>WASD / Pfeile oder ${opts.left?'rechts':'links'} ziehen. Zum Zielen ${opts.left?'links':'rechts'} ziehen. E Spezial, Leertaste Ausweichen, B Bauen, Esc Pause. Im Bauplan ziehst du die Karte zu den äusseren Feldern.</p><p>Schütze den Kern. Übrige Beute kommt nach jeder Welle zu dir. Für eine Evolution brauchst du Stufe 8, den passenden Gegenstand und einen Kern.</p></section><section>${damage(s.stats.damage)}</section></div>`,
    btn('leave','Hauptmenü')+btn('settings','Einstellungen')+btn('resume','Weiter','main'))
  if(page==='result')return result(p,s)
  return ''
}
function result(p,s){
  const a=s.stats,won=s.phase==='win'
  return `<main class="result"><section class="report"><small>${maps[s.map].name} · ${difficulties[s.diff]}</small><h2>${won?'Die Dose ist sicher!':'Schicht beendet'}</h2>
    <div class="row">${pic('hero',s.char,145,'data-anim="'+s.phase+'"')}<div><h3>${crew[s.char].name} · Welle ${s.wave}</h3><p>«${line(s)}»</p><b>${s.cause||'Alle 50 Wellen abgewehrt'}</b></div></div>
    <div class="row">${money(s.gold)}<b>${clock(s.time)}</b>${s.debug?'Testlauf':'Rekord '+p.personal[s.char]}</div>
    <p>${a.kills} Gegner · ${a.bosses} Bosse · ${a.earned} Schrott · ${a.built} Anlagen</p>
    <p>Evolutionen · ${a.evolutions.map(i=>weapons[i].evo).join(', ')||'keine'}</p>
    ${s.earnedBadges.map(i=>`<p class="gold">${svg('medal')} ${achievements[i].name} +${achievements[i].prize}</p>`).join('')}
    <div class="links">${won?btn('endless','Endlos · Welle 51','main'):''}${btn('again','Erneut spielen','main')}${btn('plan','Build vormerken')}${btn('research','Forschung')}${btn('crew','Figur wechseln')}${btn('leave','Hauptmenü')}</div>${damage(a.damage)}</section></main>`
}
export function missingPartners(s, candidate) {
  const present=new Set(s.passives.map(p=>p.type))
  if(candidate) {
    if(candidate.kind!=='passive'||present.size!==5||present.has(candidate.type))return []
    present.add(candidate.type)
  }
  const needed=new Set(s.weapons.filter(w=>!w.evolved).map(w=>w.type))
  for(const id of s.plan||[])if(!s.weapons.some(w=>w.type===id))needed.add(id)
  return [...needed].filter(i=>weapons[i]&&!present.has(i)).map(i=>weapons[i].name+' → '+weapons[i].partner)
}
export function choice(s,ban){
  return `<main class="overlay"><div class="window choice"><div class="row"><h2>Stufe ${s.level}</h2><b>${ban?'Karte zum Verbannen wählen':'Ausrüstung wählen'}</b>${money(s.gold)}</div>
    <div class="cards" style="--n:${s.cards.length}">${s.cards.map((c,i)=>btn('pick:'+i,`<div class="card-tag">${choiceLabel(s,c)}</div><small>${rarity[c.rarity]} ${s.plan.includes(c.type)&&c.kind!=='passive'?'· Plan':''}</small>
      ${pic(c.kind==='passive'?'passive':'weapon',c.type,135,c.kind==='evo'?'data-evo="1"':'')}<h3>${c.name}</h3><p>${c.desc}</p><b>${c.before} → ${c.after}</b><span>${c.hint}</span>`,'card r'+c.rarity)).join('')}</div>
    <div class="row">${btn('roll','Neu würfeln · '+s.rerolls,'',!s.rerolls)}${btn('ban',ban?'Abbrechen':'Verbannen · '+s.bans,ban?'active':'',!s.bans)}${btn('skip','Überspringen · +18')}</div></div></main>`
}
export function eventView(s){
  const [name,desc,label]=events[s.event],price=eventCost(s)
  return `<main class="overlay"><div class="window small">${pic('hero',s.char,136)}<small>Funk · ${crew[s.char].name}</small><h2>${name}</h2><p>${desc}</p><div class="row">${btn('no','Ablehnen · +12')}${btn('yes',label+(price?' · '+price:''),'main',price>s.scrap)}</div></div></main>`
}
function reachAndPower(radius,flow){
  return (radius?radius+' m · ':'')+(flow>0?'+':flow<0?'−':'')+Math.abs(flow).toLocaleString('de-CH')+' Strom'
}
export function condition(s,b){
  const core=b===s.core
  const nominal=core?2*(b.level-1):buildingPower(s,b.type,b.level)
  const radius=core?(b.level>=3?380:0):buildingRange(s,b.type,b.level)
  const outage=nominal!==0&&s.blackout>0
  const status=b.ready>0?'Bau '+b.ready.toFixed(1)+' s':b.disabled>0?'Gestört '+b.disabled.toFixed(1)+' s':outage?'Stromausfall':b.powered===false?'Ohne Strom':'Betriebsbereit'
  const active=nominal>0&&(outage||b.powered===false)?0:nominal
  const damage=core||buildings[b.type].weapon!=null?' · '+fmt(core?s.stats.damage.core:b.damage)+' Schaden':''
  if(b.type===salvageType){
    const active=b.wave===s.wave
    return `${fmt(b.hp)}/${fmt(b.max)} LP · ${radius} m · ${status} · Welle ${s.wave} · ${active?b.picked||0:0} Pakete (+${active?b.pickedScrap||0:0} Schrott, +${active?b.pickedXP||0:0} EP)`
  }
  return fmt(b.hp)+' / '+fmt(b.max)+' LP'+damage+' · '+reachAndPower(radius,active)+' · '+status
}
const tabs=[
  ['Türme',[2,3,4,6,7,8]],['Spezial',[9,14,5,10]],
  ['Versorgung',[salvageType,12,15,16]],['Schutz',[0,1,11,13,17]]
]
const shortNames=['Mauer','Tor','MG-Turm','Scharfschütze','Flamme','Raketen','Tesla','Laser','Eis','Artillerie','Minen','Werkstatt','Kraftwerk','Schild','Hangar','Schrottwerk','Forschung','Radar','Auto-Sammler']
export const buildingTab=type=>tabs.findIndex(([,types])=>types.includes(type))
function salvageInfo(level){
  const {capacity,period}=pickupStats(level)
  return `${capacity} Pakete / ${period.toLocaleString('de-CH')} s`
}
function designButton(s,i){
  const node=blueprints.get(i),locked=node&&!s.mods[node.key],price=cost(s,i)
  const flow=buildingPower(s,i),supply=flow>0?'+'+flow:flow<0?'−'+Math.abs(flow):''
  const label=buildings[i].name+(locked?' · '+node.name+' für '+node.cost+' Dosen':' · '+price+' Schrott')
  return `<button data-do="type:${i}" title="${label}" aria-label="${label}" class="design${locked?' sealed':''}">
    ${pic('building',i,86)}<strong>${shortNames[i]}</strong>
    <span>${locked?svg('lock')+' '+money(node.cost):`<b class="price" data-price="${price}">${svg('scrap')} ${price}</b>`}
    ${supply?`<b class="power">${svg('skill')} ${supply}</b>`:''}</span></button>`
}
export function supplyState(s,type){
  const demand=-buildingPower(s,type)
  if(demand<=0||s.used+demand<=s.power+.001)return 'ready'
  if(s.blackout>0)return 'offline'
  const pending=s.buildings.reduce((sum,b)=>sum+(b.type===12&&b.hp>0&&b.ready>0?buildingPower(s,12,b.level):0),0)
  return s.power+pending+.001>=s.used+demand?'building':'missing'
}
function buildDetails(s,v,p){
  const {type,ghost:g,selected:b}=v
  const back=btn('unselect',svg('back')+'Baupläne','catalogue')
  if(b){
    const core=b===s.core,upgrade=improveCost(s,b),fix=repairCost(s,b),collector=b.type===salvageType
    const next=collector&&upgrade?' · Danach '+salvageInfo(b.level+1)+' · '+pickupStats(b.level+1).range+' m':''
    return `<div class="work active-site">${back}
      <div class="spec"><h3>${core?tiers[b.level-1]:buildings[b.type].name} · St. ${b.level}</h3>
        <div id="condition">${condition(s,b)}</div>
        ${collector?`<div class="rate">${salvageInfo(b.level)}${next}</div>`:''}</div>
      <div class="operations">${btn('improve',upgrade?'Ausbau '+upgrade:'Maximum','main',!upgrade||s.scrap<upgrade)}
      ${btn('repair','Reparatur '+fix,'',!fix||s.scrap<fix)}
      ${core||buildings[b.type].weapon!=null?btn('priority',svg('target')+priority[b.priority]):''}
      ${core?'':btn('sell','Verkauf +'+sellValue(b),'danger')}</div></div>`
  }
  const d=buildings[type],n=blueprints.get(type),lock=n&&!s.mods[n.key]
  const need=cost(s,type),flow=buildingPower(s,type),supply=supplyState(s,type),noPower=supply==='missing'
  const stats=reachAndPower(buildingRange(s,type),flow)
  let text,action
  if(lock){
    const miss=Math.max(0,n.cost-p.gold)
    text=`${n.name} · Dauerhaft, auch in diesem Einsatz. ${miss?'Noch '+miss+(miss===1?' Dose':' Dosen')+' nötig. Wellen und Bosse bringen Dosen.':'Sofort verfügbar.'}`
    action=btn('blueprint:'+type,svg('lock')+'Freischalten '+money(n.cost),'main',miss>0)
  }else{
    const shortage=Math.max(0,need-s.scrap)
    const reason=g?.reason==='Zu wenig Schrott'?'Noch '+shortage+' Schrott nötig':g?.reason
    text=reason|| (type===salvageType?'Automatisch Schrott und EP · '+salvageInfo(1):d.desc)
    action=(noPower?btn('plant',svg('skill')+'Kraftwerk','need-power'):'')+btn('place','Bauen '+svg('scrap')+need,'main',!g||!!g.reason)
  }
  const tip=noPower?'Strom fehlt · Kraftwerk zuerst bauen oder später anschliessen.':
    supply==='building'?'Strom verfügbar, sobald das Kraftwerk fertig ist.':
    supply==='offline'?'Stromausfall · Das Netz ist vorübergehend abgeschaltet.':
    v.returnTo!=null?'Nach dem Bau weiter mit '+buildings[v.returnTo].name+'.':'Bauplatz antippen, dann Bau bestätigen.'
  return `<div class="work" data-supply="${supply}">${back}${pic('building',type,90)}
    <div class="spec"><h3>${d.name} <small>${stats}${lock?' · '+need+' Schrott':''}</small></h3>
    <div class="${g?.reason||lock?'caution':''}">${text}</div>
    ${!lock?`<div class="${noPower?'caution':'rate'}">${tip}</div>`:''}</div>
    <div class="operations">${action}</div></div>`
}
export function buildView(s,v,p={gold:0}){
  const {group,selected:b,type}=v
  const current=tabs[group]?group:0
  const list=!b&&type==null
  const categories=tabs.map(([name],i)=>`<button data-do="group:${i}" aria-pressed="${b!==s.core&&i===current}">${name}</button>`).join('')
  const plans=tabs[current][1]
  return `<section class="buildbox" aria-label="Baumenü">
    <div class="dockbar"><nav aria-label="Baukategorien">${categories}
      <button data-do="core" aria-pressed="${b===s.core}">Kern <small>${s.core.level}</small></button></nav>
      <div class="funds">
        <b title="Schrott">${svg('scrap')}<span id="build-scrap">${s.scrap}</span></b>
        <b class="power" title="Strombedarf / Erzeugung">${svg('skill')}<span id="build-power">${s.used}/${s.power}</span></b>
        <b class="gold" title="Goldene Dosen">${svg('gold')}<span id="build-gold">${p.gold}</span></b>
      </div>${btn('done',svg('ok')+'Fertig','done-build')}</div>
    ${list?`<div class="designs" style="--count:${plans.length}">${plans.map(i=>designButton(s,i)).join('')}</div>`:buildDetails(s,v,p)}
  </section>`
}
export function hud(s,opts,pace=1){
  return `<div class="hud"><div class="top"><button data-do="pause" class="portrait" aria-label="Charakterwerte">${pic('hero',s.char,87)}</button>
    <div class="life"><div id="life"></div><div id="base"></div></div><div id="wave"></div>
    <div id="resources"></div>${btn('pause',svg('pause')+'<span class="sr">Pause</span>')}</div>
    <div id="track"></div><canvas width="204" height="170" id="mini"></canvas><div id="boss"></div><div id="warn"></div>
    <div class="bottom"><button data-do="pause" class="load">${inventory(s)}</button><div class="controls ${opts.left?'left':''}">${btn('build',svg('build')+'<small>Bau · B</small>')}${btn('dodge',svg('dodge')+'<small id="dodge">Rolle</small>')}${btn('skill',svg('skill')+'<small id="skill">Spezial</small>','special')}</div></div>
    <div id="radio"></div><div id="advance"><button data-do="pace" aria-label="Tempo der Bauphase wechseln">${pace}×</button>${btn('advance','Welle starten '+svg('dodge'))}</div></div>`
}
export function updateHUD(s,opts){
  const put=(id,t)=>{const n=document.getElementById(id);if(n&&n.dataset.last!==t){n.innerHTML=t;n.dataset.last=t}}
  const h=s.hero,c=s.core,d=s.director,isBuild=s.phase==='build'
  const guard=Math.round(fieldGuard(s)*100)
  const outside=dist(h,s.core)>=fieldRules.lootRadius&&!isBuild
  const shield=guard?`<span class="guard" title="Schutz in Bewegung"> −${guard}%</span>`:''
  put('life',`LP ${Math.min(Math.round(h.max),Math.ceil(h.hp))} / ${fmt(h.max)} · ◇ ${fmt(h.shield)}${shield}${meter(h.hp,h.max,'hp')}`)
  put('base',`Kern ${Math.min(Math.round(c.max),Math.ceil(c.hp))} / ${fmt(c.max)}${meter(c.hp,c.max,'base')}`)
  put('wave',`<strong>Welle ${s.wave}${s.wave<=50?' / 50':' · ∞'}</strong><small>${isBuild?'Bauphase · '+Math.ceil(s.countdown)+' s':d.modifier||'Noch '+(d.remaining+s.enemies.length)}</small>${meter(isBuild?0:d.total-d.remaining,d?.total)}`)
  put('resources',`<b>${svg('scrap')}${s.scrap}</b><b class="power">${svg('skill')}${s.used}/${s.power}</b>${money(s.gold)}<b>◈ ${s.cores}</b>`)
  put('track',`St. ${s.level} ${meter(s.xp,nextXP(s),'xp')} ${fmt(s.xp)}/${nextXP(s)} EP`)
  put('dodge',h.dodge>0?h.dodge.toFixed(1):'Rolle')
  put('skill',h.cool>0?h.cool.toFixed(1):'Spezial')
  const chiefs=s.enemies.filter(e=>e.boss!=null&&e.hp>0).slice(0,2)
  put('boss',chiefs.map(b=>`<span>${b.name} · ${chiefs.length===1?'Phase ':''}${b.phase} ${meter(b.hp,b.max,'bossbar')}</span>`).join(''))
  const direction=['→','↘','↓','↙','←','↖','↑','↗'][(Math.round(Math.atan2(-h.y,-h.x)*4/Math.PI)+8)%8]
  put('warn',(!isBuild&&s.mapWarning)||(s.time-s.hitAt<1.7?(s.threat==='Kern'?direction+' ':'')+s.threat+' · '+s.attacker:s.used>s.power?'Strom fehlt · Kraftwerk bauen':s.wave===1&&s.time<7?'Laufen · WASD oder '+(opts.left?'rechts':'links')+' ziehen. '+(opts.auto?'Feuer automatisch.':'Zum Zielen ziehen.')+'':''))
  const recent=s.evolution&&s.time-s.evolution.time<3
  const contact=opts.captions&&s.time-s.commentAt<3.5
  const supply=outside&&s.wave<=3&&h.hp<h.max&&(s.fieldKits||0)<fieldRules.max&&s.time>=(s.nextKit||0)
  put('radio',recent?'★ '+weapons[s.evolution.type].evo:contact?'«'+line(s)+'»':supply?'Im Feld · Schrott heilt '+fieldRules.heal+' LP':'')
  document.getElementById('advance').hidden=!isBuild
  const g=document.getElementById('mini').getContext('2d')
  g.clearRect(0,0,204,170)
  function dot(o,col,r){g.fillStyle=col;g.fillRect(102+o.x*.1-r,85+o.y*.081-r,2*r,2*r)}
  for(const e of s.enemies)if(!e.hidden||s.radar)dot(e,e.boss!=null?'#ffcf58':'#ff7351',e.boss!=null?6:3)
  for(const b of s.buildings)dot(b,'#90aba7',3)
  for(const d of s.drops)if(d.kind==='crate')dot(d,'#ffdf68',5)
  dot(c,'#ffc540',5);dot(h,'#76ffef',5)
}
