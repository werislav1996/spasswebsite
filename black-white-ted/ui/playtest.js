// Nur in ?playtest=1 geladen. Messungen leben bis zum Neuladen im Tab.
// Keine Geräteangaben, Zeitstempel, Eingabeprotokolle oder Spielstanddaten.
export const format='bwt-spielprobe/1';
export const stages=['Sperre','Wegwahl','Zwischenboss','Schalter','Kontrollzone','Bossruf','Bosskampf'];
const segment=n=>({nr:n+1,name:stages[n],aktivMs:0,wuerfe:0,zielwuerfe:0,fallentreffer:0,
  zieltreffer:0,technikWiederholungen:0});
const way=d=>d?.route==='high'?'oben':d?.route==='low'?'unten':null;
const resolved=new Set(['throw','trap','repeat','district','unlock','boss','challenge','medal','end']);

function download(report){
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}));
  a.download='spielprobe-bezirk-'+report.bezirk+'.json';
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),1600);
}

export class Playtest {
  constructor(params=new URLSearchParams(),clock=()=>Math.round(performance.now())){
    this.clock=clock;
    this.target=Number(params.get('bezirk'));
    this.qa=params.has('qa');
    this.probes=new Map();
    this.hidden=false;
  }
  prepare(data){
    // Der Aufrufer übergibt ausschliesslich die flüchtige Testkopie.
    if(Number.isInteger(this.target)&&this.target>1&&this.target<=8)
      data.completed=Array.from({length:this.target-1},(_,i)=>i);
  }
  start(g){
    if(this.run)this.finish('abbruch');
    if(g.mode!=='story')return;
    const id=g.level+1;
    if(!this.probes.has(id))this.probes.set(id,{format,bezirk:id,name:g.plan.name,
      technischerTest:this.qa,versuche:[]});
    this.report=this.probes.get(id);
    const step=g.checkpoint||0;
    const r=this.run={figur:g.hero,stufe:g.difficulty,kontrollpunkt:step,ergebnis:'offen',
      weg:way(g.district),sperre:null,bossErreicht:false,aktivMs:0,comicMs:0,pauseMs:0,
      nebenMs:0,abschnitte:[segment(step)],nebenaufgaben:[]};
    this.report.versuche.push(r);
    this.marker=g;
    this.side=null;
    this.page='start';
    this.last=this.clock();
  }
  // Zeit seit dem letzten Übergang gehört zum bislang sichtbaren Zustand.
  // Die Uhr ist unabhängig von Bildrate, Zeitlupe und Simulationsschritten.
  flush(){
    const r=this.run;
    if(!r)return;
    const now=this.clock(),ms=Math.max(0,now-this.last);
    this.last=now;
    if(this.hidden||['pause','settings','help'].includes(this.page))r.pauseMs+=ms;
    else if(this.page==='intro')r.comicMs+=ms;
    else if(this.page==='play'){
      if(this.side){r.nebenMs+=ms;this.side.aktivMs+=ms;}
      else {r.aktivMs+=ms;r.abschnitte.at(-1).aktivMs+=ms;}
    }
  }
  visibility(hidden){
    this.flush();this.hidden=hidden;
  }
  finish(status){
    this.flush();
    this.run.ergebnis=status;
    this.run=this.side=this.marker=null;
  }
  event(type,d,g){
    const r=this.run;
    if(!r||g!==this.marker||!resolved.has(type))return;
    this.flush();
    if(type==='challenge'){
      this.side={nr:d.index+1,name:d.name,aktivMs:0,medaille:null,treffer:null};
      r.nebenaufgaben.push(this.side);
      return;
    }
    if(type==='medal'&&this.side){
      this.side.medaille=d.medal;this.side.treffer=d.points;this.side=null;
      return;
    }
    if(this.side)return;
    const s=r.abschnitte.at(-1);
    if(type==='throw'){
      s.wuerfe++;
      if(d.lock!=null)s.zielwuerfe++;
    }
    if(type==='trap'){
      s.fallentreffer++;
      if(d.aimed)s.zieltreffer++;
    }
    if(type==='repeat')s.technikWiederholungen++;
    if(type==='district'&&s.nr===1)r.sperre=s.zieltreffer?'wurf':'schalter';
    if(type==='unlock')r.abschnitte.push(segment(d.index+1));
    if(type==='boss'&&!r.bossErreicht){
      r.bossErreicht=true;r.abschnitte.push(segment(6));
    }
    r.weg=way(g.district)||r.weg;
  }
  screen(name,g,panel){
    if(this.run){
      this.flush();
      this.page=name;
      if(name==='result'&&g===this.marker){
        this.finish(g.phase==='win'?'sieg':'niederlage');
        const report=this.report;
        if(!panel)return;
        const button=document.createElement('button');
        button.type='button';
        button.dataset.playtest='download';
        button.textContent='Spielprobe als JSON';
        button.title='Alle bisherigen Versuche dieses Bezirks lokal speichern';
        button.addEventListener('click',()=>download(report));
        panel.querySelector('.presspage .row')?.append(button);
      }else if(!g||g!==this.marker)this.finish('abbruch');
    }
    if(!panel)return;
    if(name==='warning'){
      const p=panel.querySelector('p');
      if(!p)return;
      p.append(' Freiwillige Spielprobe. Deine Zeiten und Spielaktionen bleiben in diesem Tab. Am Ergebnis kannst du die Messung lokal speichern. ');
      const a=document.createElement('a');
      a.href=location.pathname;a.textContent='Ohne Messung spielen';
      p.append(a);
    }
    if(name==='home'){
      const label=panel.querySelector('.kicker');
      if(label)label.textContent='Lokale Spielprobe · Ohne Speicherung';
    }
    if(name==='map'&&panel.querySelector('.details .kicker')?.textContent.includes('Story')){
      const line=panel.querySelector('.details > p');
      if(line)line.append(' Spielprobe aktiv. Am Ergebnis die JSON-Datei speichern.');
    }
  }
}

export const playtest=typeof window==='undefined'?null:new Playtest(new URLSearchParams(location.search));
if(playtest){
  playtest.visibility(document.hidden);
  document.addEventListener('visibilitychange',()=>playtest.visibility(document.hidden));
}
