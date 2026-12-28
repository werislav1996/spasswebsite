// Die Waffe im Raum drehen, während Kamera, Fadenkreuz und Spieluhr
// unverändert bleiben. Lokale Zeit aus ladephase (auch beim Abbrechen).
const T=globalThis.THREE
const tasche=new T.Vector3(),zurueck=new T.Quaternion()
const rampe=(p,a,b)=>{const t=Math.min(1,Math.max(0,(p-a)/(b-a)));return t*t*(3-2*t)}
const bogen=(p,a,b,c,d)=>rampe(p,a,b)*(1-rampe(p,c,d))
// Horizontale und vertikale Griffposition, Abstand, Nick-, Schwenk- und
// Rollwinkel. XM25 und KSG führen den Schaft zur freien Hand. Das G11
// dreht die Oberseite zum Auge. Die DMRs halten den Schacht unter der Optik.
const lagen={
 xm25:[42,38,525,.08,-1.09,.52],
 ksg:[42,34,485,.08,-1.12,1.19],
 g11:[82,-32,538,-.13,1.06,.84],
 g28:[101,42,521,.038,.96,-.24],
 svd:[114,36,540,-.09,.97,-.34],
 m14ebr:[98,42,555,-.043,.89,-.29],
 sg550sn:[103,38,542,.082,.95,-.31]
}

// Diese Waffen behalten ihren eigenen Ladeweg (seitliche Zuführung,
// Gurtkasten, Schacht im Griff, Streifen oder Trommel). Nur der Blick
// auf die aktive Seite wird ausgerichtet, ohne den Kontakt zu verschieben.
const sonderlagen={
 s18:[131,24,608,-.08,.42,-.46],pkm:[-34,-22,643,-.18,-.71,.49],
 stgw57:[78,54,559,-.064,.92,-.25],sks:[113,-51,494,-.16,.84,-.36],
 k31:[91,-48,539,-.22,.87,-.45],c96:[75,-41,409,-.13,1.12,-.32],
 sw500:[63,-23,408,.093,.44,-.51],fmg9:[48,72,428,.15,.76,-.39],
 mp9:[86,61,429,.06,.85,-.24]
}
export function ladeblick(a,p,view){
 const {id,body}=a,lage=lagen[id]??sonderlagen[id]
 if(!lage)return
 a.neu.bildhoehe=492*Math.tan(view.fov*Math.PI/360)
 if(view.menu||view.install||view.pair)return
 const [x,y,tiefe,neigung,winkel,kipp]=lage
 const halten=bogen(p,0,.183,id==='ksg'?.746:.768,1)
 const eng=1-rampe(view.ratio,.45,1.21)
 const last=bogen(p,.17,.32,.49,.67),sitz=bogen(p,.61,.688,.699,.796)
 const impuls=view.amount*(sitz-last*.54)
 const ziel=body.position
 // Die lange Kassette bleibt auch auf schmalen Displays samt Griff im Bild.
 const z=tiefe+eng*(id==='g11'?384:id==='xm25'?168:126)
 ziel.x+=halten*((id==='g11'?x+139*eng:x*(1-.49*eng))-ziel.x)
 ziel.y+=halten*(y+6*impuls-ziel.y)
 ziel.z-=halten*(z+9*impuls+ziel.z)
 const r=body.rotation
 r.set(r.x+halten*(neigung-.038*impuls-r.x),
       r.y+halten*(winkel+.044*impuls-r.y),
       r.z+halten*(kipp+.052*impuls-r.z),'YXZ')
}

// Zwischen den zwei festen Griffen ist die Tasche relativ zum Spieler unten
// links. Sie darf sich nicht zusammen mit der gekippten Waffe mitdrehen.
export function magazinweg(a,teil,weg,ab){
 const {body,id,magHome}=a
 if(!lagen[id])return false
 const oben=id==='g11',haken=id==='svd'?.47:id==='m14ebr'?.36:0
 const p=teil.position.set(...magHome)
 if(oben){
  p.y+=74*weg
  p.z-=145*weg
 }else{
  p.y-=(id==='xm25'?98:111)*weg
  p.z+=(haken*104+(id==='xm25'?21:0))*weg
 }
 teil.rotation.set(-haken*weg,oben?.32*ab:0,oben?.16*ab:.22*ab)
 if(ab){
  const faktor=a.neu.bildhoehe
  tasche.set(oben?-177:-146,-faktor-115,-492).sub(body.position)
  tasche.applyQuaternion(zurueck.copy(body.quaternion).invert())
  p.lerp(tasche,ab)
 }
 return true
}
export function wechselgriff(a,r,p,lock,holen,track,off){
 const {id,mag,spare,magHold}=a
 if(!lagen[id])return false
 const behalten=!!r.initial&&!r.fast
 const alt=p<holen
 const griff=behalten?bogen(p,.012,.17,lock+.023,.844):
  (alt?bogen(p,.04,.168,.302,holen):bogen(p,holen,holen+.077,lock+.023,.838))
 const [x,y,z]=magHold
 const oben=id==='g11'
 const dreh=id==='xm25'?-.33:oben?.18:.12
 track(off.g,alt||p>=lock?mag:spare,x,y,z,oben?.12:.03,oben?.43:.08,dreh,griff)
 return true
}
