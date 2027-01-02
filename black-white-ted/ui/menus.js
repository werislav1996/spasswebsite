import {variants} from '../combat/foeMoves.js';
import {lessons,lessonOrder,formations,trainingLevel} from '../combat/training.js';
import {routes} from '../combat/rules.js';
import {heroes,weapons,enemies,ranks,challenges} from '../combat/game.js';
import {levels,propTypes} from '../levels/data.js';
import {cityMap} from '../levels/map.js';
import {best,badges,ranges} from '../core/save.js';
import {channels} from '../audio/sound.js';
import {strips,illustration} from './comics.js';
export const modes={story:'Story',arena:'Arena',time:'Zeitangriff',rush:'Boss Rush',endless:'Endless Madness',sandbox:'Sandbox',challenge:'Herausforderungen'};
export const rules={story:'Löse die Sperre per Wurf oder Schalter. Wähle den Weg über oder unter dem Steg. Stelle dich dem Zwischenboss und rufe am Tor den Boss.',arena:'Überlebe die nächste Welle. Jede Runde bringt stärkere Gegner.',time:'120 Sekunden. Wechsle die Umgebungsaktion in einer Kombo für 500 Bonuspunkte vor Multiplikator.',rush:'Alle acht Chefs, ein Durchlauf. Zwischen Kämpfen werden deine Lebenspunkte aufgefüllt.',endless:'Überlebe jede Welle und wähle eine von drei Verbesserungen.',sandbox:'Freies Training mit eigener Aufstellung oder sieben Übungen mit fester Ausrüstung. Die Wurfvarianten führen nach Zürich und in die Fabrik. Volle Energie, keine Rekorde oder Freischaltungen.'};
export const styles=[
 ['Wuchtige Würfe und viel Ausdauer. Langsamer Antritt.','Ein Hammerschlag erschüttert den Boden.','Ich wollte nur kurz zum Burgerstand.'],
 ['Rasche Trefferfolge und flinke Schritte. Weniger Wucht.','Rast in mehreren Schüben durch die Menge.','Die linke Spur gehört mir.'],
 ['Präzise Luftangriffe und lange Konterfenster. Wenig Rüstung.','Bremst die Gegner für eine Akrobatikserie.','Die Landung zählt doppelt.'],
 ['Viel Panzerung und grosse Reichweite. Schweres Fahrwerk.','Der Mech entlädt seine Druckspeicher.','Ich hätte jetzt Zeit für den Hauptgang.']
];
const outfits=[['Werkhof','Nachtschicht','Vorarbeiter','Rettungsdienst','Gipfelstürmer'],['Boxengasse','Zielflagge','Pannendienst','Safety Car','Rekordrunde'],['Präzision','Schatten','Höhenflug','Klingenrot','Première'],['Geschäftsleitung','Nachtwache','Feldherr','Dosenbaron','Sendekönig']];
export const medal=['Offen','Bronze','Silber','Gold'];
export const n=x=>Math.round(x).toLocaleString('de-CH');
export const btn=(go,title,i='',cls='',locked=false)=>`<button data-go="${go}" data-i="${i}" class="${cls}" ${locked?'disabled':''}>${title}</button>`;
const back=(to='home')=>btn(to,'‹ Zurück','','back');
const select=(key,label,items,v)=>`<label>${label}<select data-opt="${key}">${items.map((x,i)=>`<option value="${x.optionId??i}" ${v===(x.optionId??i)?'selected':''}>${x.name||x}</option>`).join('')}</select></label>`;
export const face=i=>`<span class="cutout face${i}" aria-hidden="true"></span>`;
export function cover(data,hero){
 const menu=Object.entries(modes).slice(0,6).map(([k,v])=>btn('mode',v,k,k==='story'?'primary':'')).join('');
 return `<div class="home"><div><div class="kicker">Nassfutter Studios  /  Zürich</div><div class="logo">BLACK,<br>WHITE<br><b>&amp;</b> <span>TED</span></div><p class="subtitle">Eine Produktion der Geschäftsleitung.</p></div>
 <div class="playlist">${menu}</div>
 <div class="nav">${btn('cast','Charaktere')}${btn('trials','Herausforderungen')}${btn('gallery','Galerie')}${btn('badges','Erfolge')}${btn('stats','Statistiken')}${btn('settings','Einstellungen')}${btn('help','Steuerung')}<a href="../index.html">Zum Studio ↗</a></div>
 <span class="stamp"><b>● LIVE</b> / KANAL 13</span><button class="person" data-go="cast"><small>${heroes[hero].alias}</small>${heroes[hero].name}</button></div>`;
}
export function cast(data,hero,mode){
 const h=heroes[hero],c=data.costumes[hero],rec=best(data,{hero});
 return `<div class="stack cast"><span class="kicker">${modes[mode]} / Die Besetzung</span>
 <div class="covers">${heroes.map((r,i)=>btn('hero',face(i)+'<b>'+r.name+'</b>',i,i===hero?'chosen':'')).join('')}</div>
 <div><h1>${h.name}</h1><h3>${h.alias} · ${h.hp} LP</h3></div><p>${styles[hero][0]}</p>
 <div><h3>${h.special}</h3><p>${styles[hero][1]}</p></div>
 <small>Rekord ${rec?n(rec.score):'—'}   /   Kostüm ${c+1} von 5</small>
 <div class="row">${btn('outfit','‹',-1)}<strong>${outfits[hero][c]}</strong>${btn('outfit','›',1)}<small>${data.completed.length<8?'Weitere nach '+(2+2*Math.floor(data.completed.length/2))+' Bezirken':''}</small></div>
 <div class="row">${btn(mode==='challenge'?'trials':'map',mode==='challenge'?'Zur Aufgabe':'Bezirk wählen','','primary')}${back()}</div></div>`;
}
function dojo(practice){
 const options=[
  {optionId:'auto',name:'Freie Wahl'},{optionId:'base',name:'Grundangriff'},
  {optionId:'alternate',name:'Zweite Technik'},{optionId:'dummy',name:'Stillhalten'}
 ];
 return '<div class="form dojo">'+
  select('lesson','Übung',lessonOrder.map(optionId=>{
    const district=trainingLevel({mode:'sandbox',lesson:optionId});
    return {optionId,name:lessons[optionId]+(district==null?'':' · '+levels[district].name)};
  }),practice.lesson??0)+
  select('count','Grösse',[1,2,3].map(n=>({optionId:n,name:n===1?'Eine Wache':n+' Wachen'})),practice.count??1)+
  select('formation','Aufstellung',formations,practice.formation??0)+
  select('enemy','Gegner',enemies,practice.enemy)+
  select('foeMode','Angriffsart',options,practice.foeMode)+
  select('weapon','Waffe',[...weapons,{name:'Leere Hände',optionId:-1}],practice.weapon)+
  select('prop','Maschine',propTypes,practice.prop)+'</div>';
}
export function map(data,mode,level,practice){
 const l=levels[level],open=mode==='story'?Math.min(levels.length,data.completed.length+1):levels.length;
 const locked=level>=open||mode==='rush'&&data.completed.length<8;
 const rec=best(data,{level,mode,hero:data.hero});
 const checkpoint=mode==='story'?data.checkpoints[level]:0;
 return `<div class="atlas"><div>${cityMap(level,open)}</div>
 <section class="details"><span class="kicker">${modes[mode]} / Bezirk 0${level+1}</span><h1>${l.name}</h1>
 <div class="row">${illustration('chapter',level,'bossCard')}<h3>${l.boss}</h3><small>Siege ${data.bosses[level]||0}</small></div>
 <p>${rules[mode]}</p>
 <small>${heroes[data.hero].name} · ${mode==='sandbox'?'Gruppe und Ausrüstung gelten im freien Training.':(rec?n(rec.score)+' P. / '+ranks[rec.rank]:'Noch kein Rekord')+' · Blätter '+[0,1].filter(i=>data.secrets.includes(level*2+i)).length+'/2'}</small>
 ${mode==='sandbox'?dojo(practice):challenges[level].map((v,i)=>`<small>${v.name} / ${data.medals[level*2+i]?medal[data.medals[level*2+i]]:data.completed.includes(level)||data.checkpoints[level]>=2+i*2?'Spielbar':'Ab '+n(l.thresholds[1+2*i])+' P.'}</small>`).join('')}
 ${select('difficulty','Schwierigkeit',['Praktikum','Normalbetrieb','Überstunden','Geschäftsleitung'],data.difficulty)}
 ${locked?`<p class="kicker">${mode==='rush'?'Gewinne zuerst alle acht Story-Bezirke.':'Gewinne zuerst '+levels[level-1].name+'.'}</p>`:''}
 <div class="row">${btn('start',mode==='rush'?'Alle acht starten':checkpoint?'Neu beginnen':'Auf Sendung','','primary',locked)}${checkpoint?btn('resume','Weiter ab '+n(l.thresholds[checkpoint-1])+' P.'):''}${back('cast')}</div>
 </section></div>`;
}
export function trials(data){
 return `<div class="edition"><div class="row"><h1>Extraschicht</h1>${btn('cast',heroes[data.hero].name+' wechseln')}${back()}</div><p>Punkte und Regieauftrag schalten die Aufgabe in der Story dauerhaft frei.</p>
 <div class="list trials">${challenges.flatMap((duo,k)=>duo.map((c,i)=>{
  const id=k*2+i,need=2+i*2,open=data.completed.includes(k)||data.checkpoints[k]>=need||data.medals[id]>0;
  return btn('trial',`<small>0${k+1} / ${levels[k].name} · ${open?medal[data.medals[id]||0]:n(levels[k].thresholds[need-1])+' P.'}</small>${c.name}<small>${c.time} s · ${c.targets.join(' / ')}</small>`,id,'',!open);
 })).join('')}</div></div>`;
}
const options={
 quality:['Grafik',['Automatisch','Niedrig','Mittel','Hoch']],resolution:['Auflösung'],ink:['Tusche',['Reduziert','Standard','Übertrieben','Maximum']],black:['Schwarze Trefferfarbe'],particles:['Partikelmenge'],shake:['Erschütterung'],reduced:['Bewegung reduzieren'],flashes:['Blitze reduzieren'],subtitles:['Untertitel'],narration:['Lokale deutsche Stimmen'],frequency:['Kommentare',['Aus','Selten','Normal','Häufig']],autoAim:['Automatische Zielwahl'],distance:['Kameradistanz'],sensitivity:['Kameratempo'],lefty:['Linkshändig'],size:['Tastengrösse'],alpha:['Deckkraft']
};
export function settings(d,paused){
 const fields=o=>Object.entries(o).map(([k,value])=>{
  const [label,choices]=Array.isArray(value)?value:[value],v=d.settings[k],[min,max,step]=ranges[k]||[0,100,1];
  return choices?select(k,label,choices,v):`<label>${label}${typeof v==='boolean'?`<input data-opt="${k}" type="checkbox" ${v?'checked':''}>`:`<span><input data-opt="${k}" type="range" min="${min}" max="${max}" step="${step}" value="${v}"><output>${v}</output></span>`}</label>`;
 }).join('');
 return `<div class="edition"><div class="row"><h1>Regie</h1>${back(paused?'pause':'home')}</div><h3>Bild, Sprache &amp; Steuerung</h3>
 <div class="form settings">${fields(options)}</div><p>Heinz und Rolf sprechen mit zwei synthetischen Stimmen. Untertitel und Sprachausgabe sind einzeln schaltbar.</p>
 <h3>Tonmischung</h3><div class="form settings">${fields(channels)}</div>
 ${paused?'':`<h3>Spielstand</h3><div class="row">${btn('export','Exportieren')}${btn('import','Importieren')}<input type="file" accept=".json,application/json" id="file" hidden>${btn('reset','Zurücksetzen')}</div>`}</div>`;
}
export function help(paused){
 return `<div class="edition"><div class="row"><h1>Regieanweisung</h1>${back(paused?'pause':'home')}</div>
 <p>Bewege dich auf einen Gegner zu. Halte den schnellen Angriff für eine Kette. Variiere die Schläge, sonst sinkt die Prämie. Ein roter Rhombus markiert Maschinen. Bei einem Ausrufezeichen kurz vor dem Treffer ausweichen, um zu kontern.</p>
 <div class="guide">${[
 ['Bewegen','WASD','Links ziehen','Linker Stick'],['Kamera','Maus','Rechts ziehen','Rechter Stick'],['Schnell','Linksklick / J','A','X'],['Stark · halten zum Aufladen','Rechtsklick / K','B','Y'],['Einzelziel','J → K','A → B','X → Y'],['Gruppe','J → J → K','A → A → B','X → X → Y'],['Nach der Rolle','Leertaste → K','D → B','B → Y'],['Greifen · werfen · aufnehmen','E','C','RB'],['Ausweichen · Konter','Leertaste','D','B'],['Block','Umschalt','Block','LT'],['Springen','F','Sprung','A'],['Spezial bei 100 %','Q','Spezial','RT'],['Zielwechsel','Tab','Ziel','LB'],['Aufgaben · Boss','1 / 2 / R','Schrift antippen','Steuerkreuz links / rechts / oben'],['Pause','Esc','Ⅱ','Start']
 ].map(row=>'<div>'+row.map(v=>'<span>'+v+'</span>').join('')+'</div>').join('')}</div>
 <h3>Nachsetzen</h3><p>Triff am Boden einmal oder zweimal mit Schnell. Tippe dann Schwer kurz an. Für die dritte Folge tippe Schwer während der Rolle an. Halten lädt deinen normalen Schlag auf. Ein perfektes Ausweichmanöver löst den Konter aus.</p>
 <div class="guide">${routes.map((r,i)=>'<div><span>'+heroes[i].name+'</span><span>'+r.single.title+'</span><span>'+r.group.title+'</span><span>'+r.evade.title+'</span></div>').join('')}</div>
 <p>Eine Markierung am Boden zeigt die Bahn, der helle Streifen läuft bis zum Kontakt. Ein Balken kennzeichnet das erste Ziel, zwei das zweite. In der Sandbox lässt sich die zweite Technik jeder Klasse gezielt üben.</p>
 <p>Greife einen Gegner. Beim Tragen wählst du mit Tab oder Ziel ein Stück der Umgebung. In der Pause zeigt der Raumplan die möglichen Ziele und verrät eine Kombination pro Raum. Erscheint nach dem Aufprall ein Pfeil, drücke erneut Greifen. Die rote Flugbahn zeigt den Wurf. Nochmals greifen zum Werfen, schwer angreifen für den Finisher. Schleudern und Lüfter treffen weitere Geräte. Halte beim dritten Treffer die Richtung zum vierten Ziel.</p><p>Für die Luftserie Schwer halten und springen. In der Luft mehrfach schnell angreifen, mit Schwer zum Sturzschlag ansetzen. Nach Spezial sofort Schnell oder Schwer für eine Eilfolge oder einen Kraftschluss drücken. Im Sprung startet Spezial eine Luftserie.</p><h3>Waffen</h3><p>Dreimal Schnell mit einer Waffe löst ihren eigenen Abschluss aus. Für die Waffenaktion am Boden Block halten und Schwer neu drücken. Das kostet keine Spezialenergie. Bei Kontakt oder Abschuss sinkt die Haltbarkeit einmal.</p>
 <h3>Training</h3><p>Wähle eine bis drei Wachen. Für Dianas Slalom passt die Reihe, für Teds Doppelkolben die Flanken. «Stillhalten» lässt die Wachen abwarten. T oder Steuerkreuz unten schaltet durch die Aufstellungen. Wechsle mit 1 und 2 oder Steuerkreuz links und rechts zwischen Freikampf und Übungen. R, «Neu» oder Steuerkreuz oben stellt die Wache neu auf. Bei Bahnsteigwechsel und Schichtwechsel gelangst du so nach dem ersten gelungenen Wurf zum zweiten Standort.</p>
 <h3>Story</h3><p>Öffne die Sperre mit einem gezielten Wurf oder am Schalter. Gehe über den Steg oder durch die Unterführung. Aktiviere die beiden markierten Stationen per Griff. Sichere jede mit einem gezielten Gerätewurf oder vier K. o. Lenke den Zwischenboss in ein Gerät oder weiche seinem Ansturm vor der Sperre aus, um die Deckung zu brechen. Nutze den Schalter in der Bosszone. Am markierten Tor R, das Bossfeld oder Steuerkreuz oben drücken.</p><h3>Tonstudio</h3><p>E-Gitarre · N. P. Brosowsky, <a href="https://github.com/nbrosowsky/tonejs-instruments" target="_blank" rel="noopener noreferrer">Tonejs-Instruments</a>, <a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noopener noreferrer">CC BY 3.0</a>. Zwei Aufnahmen werden im Spiel gestimmt und verstärkt. Stimmen · Piper, Thorsten Emotional und Karlsson.</p></div>`;
}
const tips=['Schneller Haken. Seitlich ausweichen.','Landung abwarten und greifen.','Nur geschwächt oder betäubt tragbar.','Seitlich angreifen oder aufladen.','Beim Ausholen die Distanz schliessen.','Den Ansturm seitlich kreuzen.','Panzerung mit schweren Schlägen knacken.','Nach der Vorbeifahrt kontern.','Nach der Serie antworten.','Beim Ausholen Abstand halten.','Vor der Landung wegrollen.','In die Luft springen und zuschlagen.','Konter statt Schlagabtausch.','Vor den anderen ausschalten.','Auf die Silhouette achten.','Im Rücken angreifen.'];
export function archive(data,tab='pages'){
 const stats=data.stats,tag=t=>'<div class="entry">'+t+'</div>';
 const header={badges:'Erfolge · '+data.badges.length+'/50',stats:'Einschaltquoten'}[tab]||'Galerie';
 let html='';
 if(tab==='badges')html=badges.map(([name],i)=>tag('<small>'+(data.badges.includes(i)?'Erreicht':'Offen')+' / '+(i+1)+'</small>'+name)).join('');
 if(tab==='stats')html=[['Sendungen',stats.runs],['Siege',stats.wins],['Showpunkte',n(stats.score)],['Beste Kombo',stats.bestCombo],['K. o.',stats.kills],['Würfe',stats.throws],['Konter',stats.counters],['Wurftreffer',stats.throwHits],['Maschinen',stats.props],['Fallentreffer',stats.trapHits],['Finisher',stats.finishers],['Luftserien',stats.juggles],['Sturzschläge',stats.plunges],['Spezial',stats.specials],['Einsatzzeit',Math.floor(stats.seconds/60)+' min'],...heroes.map((h,i)=>[h.name,n(best(data,{hero:i})?.score||0)+' P.']),...levels.map((l,i)=>[l.boss,(data.bosses[i]||0)+' Siege'])].map(([k,v])=>tag('<small>'+k+'</small>'+v)).join('');
 if(tab==='pages')html=levels.flatMap((l,i)=>[0,1].map(k=>{
  const open=data.secrets.includes(2*i+k);
  const id=2*i+k,heading='<small>'+l.name+' / Blatt '+(id+1)+'</small>';
  return open?btn('page',heading+illustration('strip',id,'archiveArt')+strips[id][0]+' ›',id,'entry'):tag(heading+'In der Arena versteckt');
 })).join('');
 if(tab==='enemies')html=enemies.map((e,i)=>tag('<small>'+(data.seen.includes(i)?'Getroffen':'Unbekannt')+' · '+e.hp+' LP</small>'+e.name+'<p>'+tips[i]+'</p><p><b>'+variants[i].name+'</b> · '+variants[i].cue.split(' · ').at(-1)+'.</p>')).join('');
 if(tab==='weapons')html=weapons.map((w,i)=>tag('<small>'+(data.used.includes(i)?'Benutzt':'Fundstück')+' / '+w.weight+' kg</small>'+w.name+'<p>'+w.reach+' m · '+w.durability+' Einsätze · +'+w.damage+' Schaden</p>')).join('');
 return `<div class="edition"><div class="row"><h1>${header}</h1>${back()}</div>${['stats','badges'].includes(tab)?'':'<div class="row">'+['Comicseiten','Gegnerlexikon','Waffen'].map((v,i)=>btn('archive',v,['pages','enemies','weapons'][i])).join('')+'</div>'}<div class="list">${html}</div></div>`;
}
