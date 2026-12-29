import {eigeneFahrt} from './swiss-fuhrpark.js'
const $=id=>document.getElementById(id)
const label=(e,v)=>{if(e.textContent!==v)e.textContent=v}
const namen={car1:'Geländewagen',car2:'Werkstattwagen',tank:'Panzer',heli:'Heli',ac:'AC-130'}

// Keine Uhr an der Figur, kein Timer beim Laden. Wenn mehrere Etappen im
// selben Takt fallen, kommt nur der abschliessende Auftrag hier an.
export function auftragszeile(){
 let id=null,vorher=null,zeit=0,hilfe=null
 function reset(){
  id=vorher=hilfe=null;zeit=0
  for(const key of ['auftrag','fahrzustand','abwehr','anflug'])$(key).hidden=true
 }
 function zeige(s,auftrag,warnung,mobile,pad,belegt){
  const [text,,,neu,status]=auftrag,jetzt=s.uiTime??s.t
  const delta=Math.max(0,jetzt-(vorher??jetzt))
  vorher=jetzt
  if(id!==neu){id=neu;zeit=0;hilfe=null}
  const v=eigeneFahrt(s),aktiv=s.mode==='play',kampf=aktiv&&v&&namen[v.id]&&v.maxHP>1
  const leiste=$('fahrzustand'),alarm=$('anflug'),feld=$('auftrag')
  leiste.hidden=!kampf
  if(kampf){
   const lp=Math.max(0,Math.ceil(v.hp))
   label(leiste.firstElementChild,(v.pave?'Pave Low':namen[v.id])+'  '+lp+' / '+v.maxHP)
   leiste.lastElementChild.value=lp/v.maxHP
   leiste.classList.toggle('kritisch',lp<=v.maxHP*.34)
  }
  const w=kampf&&warnung
  flugAlarm(w,mobile,pad)
  const ziel=$('goal')
  label(ziel.firstElementChild,mobile?'Auftrag':pad?'LT + ↑ · Auftrag':v?.pave?.station==='bug'?'⇧ H · Auftrag':'H · Auftrag')
  label(ziel.lastElementChild,status||'')
  ziel.title=text
  ziel.setAttribute('aria-label',text)
  const dauer=hilfe?4.2:3.2
  const frei=aktiv&&!belegt&&alarm.hidden&&!neu.endsWith('/intro')&&zeit<dauer
  feld.hidden=!frei
  if(frei){
   label(feld,hilfe||text)
   feld.dataset.id=neu
   zeit+=delta
   feld.style.opacity=Math.max(0,Math.min(1,zeit/.16,(dauer-zeit)/.24))
  }
  return !alarm.hidden
 }
 return {zeige,reset,abrufen(hinweis=null){zeit=0;hilfe=hinweis}}
}

export function flugAlarm(w,mobile,pad){
  const taste=$('abwehr'),alarm=$('anflug')
  taste.hidden=!w
  if(w){
   const knopf=mobile?'':pad?'↓  ':'G  '
   label(taste,knopf+'Flares × '+w.vorrat+' · '+(w.bereit?'bereit':w.vorrat?Math.ceil(w.kuehlung)+' s':'leer'))
   taste.setAttribute('aria-disabled',String(!w.bereit))
  }
  alarm.hidden=!(w&&(w.anflug||w.lock))
  if(!alarm.hidden){
   alarm.classList.toggle('gefahr',!!w.anflug)
   label(alarm,w.anflug?'▲ '+(w.anflug>1?w.anflug+' RAKETEN':'RAKETE')+' IM ANFLUG · '+Math.max(0,w.rest).toFixed(1)+' s':
    'ZIELERFASSUNG'+(w.lock>1?' × '+w.lock:''))
  }
}

// Der Blick der tatsächlich gezeichneten Kamera zählt auch am Fahrzeug.
// Die Raute wandert am Rand entlang. Das Fadenkreuz bleibt frei.
export function raute(c,kamera,b,bild,breite,hoehe,abstand,schrift,s,fokus){
 const a=kamera.position,dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,d=Math.hypot(dx,dy,dz)
 if(fokus&&d<3.6||d<1.25)return
 const mx=breite/2,my=hoehe/2,rx=mx-Math.min(64,breite*.125),ry=my-Math.min(84,hoehe*.195)
 let x=bild.x-mx,y=bild.y-my-abstand,rand=!bild.visible||Math.abs(x)>rx||Math.abs(y)>ry
 if(rand){
  const m=kamera.matrixWorld.elements
  x=m[0]*dx+m[1]*dy+m[2]*dz
  y=-(m[4]*dx+m[5]*dy+m[6]*dz)
  if(dx*m[8]+dy*m[9]+dz*m[10]>0&&Math.abs(x)<.001&&Math.abs(y)<.001)y=1
  const f=1/Math.max(Math.abs(x)/rx,Math.abs(y)/ry,1e-8)
  x*=f;y*=f
 }
 const station=!!s.sw?.seat
 if(station&&!rand&&Math.hypot(x,y)<Math.min(84,hoehe*.18))return
 const farbe='#ffce66',r=8
 c.save()
 c.globalAlpha=Math.min(1,(d-1.25)*.75)
 c.translate(mx+x,my+y)
 c.save()
 if(rand){
  c.rotate(Math.atan2(y,x))
  c.beginPath();c.moveTo(14,-5);c.lineTo(21,0);c.lineTo(14,5)
  c.strokeStyle='#141419';c.lineWidth=5;c.stroke()
  c.strokeStyle=farbe;c.lineWidth=2;c.stroke()
  c.rotate(-Math.atan2(y,x))
 }
 c.rotate(Math.PI/4);c.strokeStyle='#141419';c.lineWidth=5;c.strokeRect(-r,-r,r*2,r*2)
 c.strokeStyle=farbe;c.lineWidth=2;c.strokeRect(-r,-r,r*2,r*2)
 c.restore()
 const stock=!station&&Math.abs(dy)>2.15?(dy>0?'↑ ':'↓ '):''
 const oben=s.sw?.n===1&&stock&&b.y>=12?' · 3. OG':''
 schrift(stock+Math.round(d)+' m'+oben,0,y<0?29:-17,15,farbe)
 c.restore()
}
