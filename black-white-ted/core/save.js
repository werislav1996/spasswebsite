export const defaults={quality:0,resolution:1,shake:.7,ink:1,particles:1,black:false,reduced:false,flashes:false,subtitles:true,frequency:2,narration:true,sensitivity:1,autoAim:true,distance:6,size:1,alpha:.9,lefty:false,master:75,music:46,fight:80,room:61,voices:62,booth:70,ui:58};
export const ranges={quality:[0,3,1],resolution:[.5,1.25,.05],shake:[0,1,.1],ink:[0,3,1],particles:[0,1.5,.1],frequency:[0,3,1],sensitivity:[.3,2,.1],distance:[4.5,9,.25],size:[.75,1.2,.05],alpha:[.35,1,.05]};
export const key='nassfutter.black-white-ted.v2';
const previous='nassfutter.black-white-ted.v1';
const counters=['kills','counters','perfect','throws','props','specials','pickups','bestCombo','bestRank','damage','air','creative','bosses','runs','wins','wave','score','best','seconds','trapHits','finishers','juggles','plunges','throwHits'];
const regular=['story','arena','time','rush','endless'];
export const fresh=()=>({version:2,accepted:false,hero:0,costumes:[0,0,0,0],settings:{...defaults},difficulty:1,results:[],completed:[],secrets:[],medals:{},checkpoints:{},districts:{},stats:Object.fromEntries(counters.map(k=>[k,0])),badges:[],seen:[],used:[],bosses:{}});
const number=(v,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(v)&&v>=0&&v<=max;
const list=(o,max)=>Array.isArray(o)?[...new Set(o.filter(v=>number(v,max)))]:[];
export function decode(raw){
 if(typeof raw!=='string'||raw.length>500000)throw Error('Ungültige Grösse');
 const o=JSON.parse(raw);if(!o||![1,2].includes(o.version))throw Error('Unbekannte Spielstandversion');
 if(o.version===1){
  if(!Array.isArray(o.completed)&&!number(o.unlocked,8))throw Error('Altes Format unvollständig');
  o.completed??=Array.from({length:Math.max(0,o.unlocked-1)},(_,i)=>i);
  o.results??=Object.entries(o.highscores||{}).map(([level,score])=>({level:+level,score,mode:'story',hero:0,rank:0}));
  o.settings??={};
 }
 if(!Array.isArray(o.results)||!Array.isArray(o.completed)||!o.settings||typeof o.settings!=='object'||Array.isArray(o.settings))throw Error('Unvollständiger Spielstand');
 const d=fresh();
 d.accepted=o.accepted===true;
 if(number(o.hero,3))d.hero=o.hero;
 if(number(o.difficulty,3))d.difficulty=o.difficulty;
 for(const k in defaults){
  const v=o.settings[k],range=ranges[k]||[0,100,1];
  if(typeof defaults[k]==='boolean'?typeof v==='boolean':Number.isFinite(v)&&v>=range[0]&&v<=range[1]&&(range[2]!==1||Number.isInteger(v)))d.settings[k]=v;
 }
 for(const k of counters)if(number(o.stats?.[k]))d.stats[k]=o.stats[k];
 for(const [k,max] of [['seen',15],['secrets',15],['used',23],['badges',49]])d[k]=list(o[k],max);
 const completed=list(o.completed,7);
 for(let i=0;i<8&&completed.includes(i);i++)d.completed.push(i);
 for(let i=0;i<4;i++)if(number(o.costumes?.[i],Math.floor(d.completed.length/2)))d.costumes[i]=o.costumes[i];
 for(let i=0;i<16;i++){
  if(number(o.medals?.[i],3))d.medals[i]=o.medals[i];
  if(i<8&&number(o.bosses?.[i]))d.bosses[i]=o.bosses[i];
  if(i<8&&i<=d.completed.length&&number(o.checkpoints?.[i],5))d.checkpoints[i]=o.checkpoints[i];
  const snap=o.districts?.[i];
  if(i<8&&d.checkpoints[i]&&snap?.step===d.checkpoints[i]){
   d.districts[i]={step:snap.step,route:['low','high'].includes(snap.route)?snap.route:'',broken:number(snap.broken,3)?snap.broken:0,
    rewarded:[0,1].map(n=>number(snap.rewarded?.[n],3)?snap.rewarded[n]:0)};
  }
 }
 for(const r of o.results){
  if(!r||!regular.includes(r.mode)||!number(r.level,7)||!number(r.hero,3)||!number(r.rank,6)||!number(r.score))continue;
  record(d,r);
 }
 return d;
}
export function read(storage){
 try{storage??=globalThis.localStorage}catch{return fresh()}
 for(const k of [key,key+'.bak',previous])try{const raw=storage.getItem(k);if(raw)return decode(raw)}catch{}
 return fresh();
}
export function save(data,storage){
 try{storage??=globalThis.localStorage;
  const old=storage.getItem(key);
  if(old){let valid=false;try{decode(old);valid=true}catch{}if(valid)storage.setItem(key+'.bak',old)}
  storage.setItem(key,JSON.stringify(data));return true;
 }catch{return false}
}
export function resetSave(storage){
 try{storage??=globalThis.localStorage;for(const k of [previous,key+'.bak',key])storage.removeItem(k);return true}catch{return false}
}
export function best(data,where={}){
 return data.results.filter(r=>Object.entries(where).every(([k,v])=>r[k]===v)).sort((a,b)=>b.score-a.score)[0];
}
function record(data,{level,hero,rank,score,mode}){
 const prior=best(data,{level,hero,mode});
 if(prior){prior.score=Math.max(score,prior.score);prior.rank=Math.max(rank,prior.rank)}
 else data.results.push({level,hero,rank,score,mode});
}
const add=(a,k)=>{if(!a.includes(k))a.push(k)};
export const badges=[
 ...['Zürich Underground','Industriebetrieb 13','Autobahn A1','Shopping Hell','Lunapark','Block 9','Nassfutter Industries','The Boardroom'].map((name,i)=>[name+' gewinnen',d=>d.completed.includes(i)]),
 ...['Martin','Diana','Lara','Ted'].map((name,i)=>['10’000 Punkte mit '+name,d=>best(d,{hero:i})?.score>=10000]),
 ...[['kills','K. o.',[1,25,100]],['throws','Würfe',[1,10,50]],['specials','Spezialaktionen',[1,8,40]],['props','Maschineneinsätze',[1,20,75]],['counters','Konter',[1,5,25]],['air','Lufttreffer',[1,15]],['creative','Kreativboni',[1,10]],['bestCombo','Treffer in einer Kombo',[5,15,30,60]],['wave','Wellen erreicht',[3,7,12]]].flatMap(([key,title,steps])=>steps.map(n=>[n+' '+title,d=>d.stats[key]>=n])),
 ...['B','A','S','SS','SSS'].map((r,i)=>['Stilrang '+r,d=>d.stats.bestRank>=i+2]),
 ['Ein Comicblatt finden',d=>d.secrets.length>0],['Alle Comicblätter finden',d=>d.secrets.length===16],
 ['Eine Medaille holen',d=>Object.values(d.medals).some(Boolean)],['Alle Aufgaben vergolden',d=>Object.values(d.medals).filter(v=>v===3).length===16],
 ['Sechs verschiedene Waffen aufnehmen',d=>d.used.length>=6],['Alle Gegnerklassen treffen',d=>d.seen.length===16],
 ['100’000 Punkte in einer Show',d=>d.stats.best>=100000]
];
export function milestone(data,g,type,d){
 if(g.mode==='sandbox')return false;
 if(type==='unlock'&&g.mode==='story'){
  if(g.checkpoint>=(data.checkpoints[g.level]||0)){
   data.checkpoints[g.level]=g.checkpoint;
   data.districts[g.level]={step:g.checkpoint,route:g.district?.route||'',broken:g.floor?.broken||0,rewarded:[...(g.rewarded||[0,0])]};
  }
 }else if(type==='coverBreak'&&g.mode==='story'&&data.districts[g.level]?.step===g.checkpoint){data.districts[g.level].broken=g.floor.broken;}
 else if(type==='secret')add(data.secrets,2*g.level+d.index);
 else if(type==='medal'){const k=2*g.level+d.index;data.medals[k]=Math.max(data.medals[k]||0,d.medal);
  const snap=data.districts[g.level];if(g.mode==='story'&&snap?.step===g.checkpoint)snap.rewarded[d.index]=Math.max(snap.rewarded[d.index],d.medal)}
 else if(type==='bossWin')data.bosses[g.level]=(data.bosses[g.level]||0)+1;
 else if(type==='pickup')add(data.used,d.weapon);
 else if(type==='hit'&&number(d.enemy,15)&&!d.player){if(data.seen.includes(d.enemy))return false;add(data.seen,d.enemy)}
 else if(type==='end'){
  if(g.mode==='story'&&d.win){add(data.completed,g.level);delete data.checkpoints[g.level];delete data.districts[g.level]}
  if(regular.includes(g.mode)){
   record(data,{mode:g.mode,level:g.level,hero:g.hero,rank:g.stats.bestRank,score:g.score});
   for(const k in g.stats)if(counters.includes(k))data.stats[k]=k.startsWith('best')?Math.max(data.stats[k],g.stats[k]):data.stats[k]+g.stats[k];
   data.stats.runs++;data.stats.wins+=+d.win;data.stats.score+=g.score;data.stats.seconds+=Math.floor(g.time);
   data.stats.wave=Math.max(data.stats.wave,g.wave);data.stats.best=Math.max(data.stats.best,g.score);
  }
 }else return false;
 badges.forEach(([,earned],i)=>{if(earned(data))add(data.badges,i)});
 return true;
}
