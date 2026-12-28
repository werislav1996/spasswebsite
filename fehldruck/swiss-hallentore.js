// Offene Hallentore. Die Ausschnitte der fertigen Wände liefern Lage und
// Breite. Bei eigenen Torantrieben und bereits ausgebauten Fassaden
// kommt nur die bündige Schwelle hinzu, ohne ein zweites Torblatt.
const profil=0x223039,stahl=0x849497,gelb=0xf6b637,licht=0xffe2b3
// Ohne Höhenangabe bleibt der eigene Torantrieb bzw. Rahmen erhalten.
const hallen={
 1:[['Drucksaal','NW'],['Einkaufshalle','W',0,'fuss']],
 2:[['Frachthangar','WEN'],['Hangarwerkstatt','NSW'],['Fahrzeughalle','SNW']],
 3:[['Servicehalle','WES',4.4],['Reifenmontage','NS',4.1]],
 4:[['Doppelgarage','W']],
 5:[['Zollhalle','WS',3.3,'fuss'],['Seehangar','W',0,'fuss']],
 6:[['Flughalle','E'],['Flughalle','N',3.91,'fuss']],
 7:[['Strassengalerie','E',0,'innen']],
 8:[['Fahrzeughalle','ES'],['Prüfstand','W']],
 9:[['Pistenwerk','S']],
 10:[['Westhangar','N',8.4],['Westhangar','WE',8.36],['Rolltor West','WE',3.52],['Nordhalle','WEN',4.2]],
 11:[['Prüfstand','W',0,'innen'],['Montage','E',0,'innen'],['Kulissenbau','E']],
 12:[['Hofeingang','S',3.45,'fuss']],
 13:[['Eingang Fahrzeughalle','W',2.94,'fuss']]
}
export function hallentore(m,solid){
 m.hallentore=[]
 for(const [name,seiten,h=0,art='last'] of hallen[m.n]||[]){
  const r=m.nodes[name]
  for(const seite of seiten){
   const quer='NS'.includes(seite),a='NW'.includes(seite)?-1:1
   for(const [l,u] of r.sides[seite]){
    const w=u-l,x=quer?(l+u)/2:r.x+a*r.w/2,z=quer?r.z+a*r.d/2:(l+u)/2
    const tief=art==='fuss'?.37:w>8?.86:.57
    m.hallentore.push({name,seite,x,y:r.y,z,w,h,quer,a,tief,art})
    if(!h)continue
    solid('swall',x,r.y+(r.h+h)/2,z,quer?w:.15,r.h-h,quer?.15:w,'metal')
    // Tragende Laibungen sitzen vollständig neben der freien Durchfahrt.
    for(const i of [-1,1]){
     const v=i*(w/2+.15),t=a*tief*.18
     solid('sbau',x+(quer?v:t),r.y+h/2,z+(quer?t:v),quer?.3:tief,h,quer?tief:.3,
      'metal',{id:'Torrahmen '+name,bau:true,farbe:0x334952,stil:6})
    }
   }
  }
 }
}

export function torbild(k,m){
 for(const {x,y,z,w,h,quer,a,tief,art} of m.hallentore){
  // v entlang der Wand, t nach aussen. Alle Höhen ab Hallenboden.
  const B=(v,H,t,b,d,l,c,stil=6)=>k.box(x+(quer?v:a*t),y+H,z+(quer?a*t:v),quer?b:l,d,quer?l:b,c,stil)
  const F=(v,H,t,b,l,c,stil)=>k.flat(x+(quer?v:a*t),y+H,z+(quer?a*t:v),quer?b:l,quer?l:b,c,stil)
  const rand=tief*.68
  if(art==='innen'){
   // Vor dem Steigungswechsel endet der Belag auf der ebenen Seite.
   F(0,.037,-.23,w,.38,profil,7)
   for(const i of [-1,1]){
    F(i*(w*.5-.42),.043,-.25,.64,.36,gelb,11)
    for(let j=0;j<3;j++)F(i*(w*.5-.27),.042,-.89-j*.73,.095,.39,licht,12)
   }
   continue
  }
  if(art==='fuss'){
   // Mattes Trittblech mit zwei eingelassenen Leisten statt Fahrspuren.
   F(0,.032,0,w,1.26,0x394843,7)
   for(const i of [-1,1])F(0,.037,i*.6,w,.057,stahl,6)
   if(h){
    B(0,h+.094,.04,w+.66,.188,tief+.08,0x2b514f)
    B(0,h+.061,rand,w*.71,.057,.057,licht,12)
    for(const i of [-1,1]){
     B(i*(w/2+.15),h*.5,rand,.167,h,.06,stahl)
     B(i*(w/2+.15),.43,rand+.04,.23,.86,.05,profil)
    }
   }
   continue
  }
  if(h)rolltor(B,w,h,tief,rand)
  // An Bestandstoren können Tunnel oder Fahrspur draussen schmaler
  // werden. Rinne und Schiene liegen dann ganz auf dem Hallenboden.
  const rinne=h?rand+.49:-.67,schiene=h?0:-.18
  F(0,.025,-.44,w+.72,3.8,0x0f191b,16)
  F(0,.03,schiene,w,.34,stahl,7)
  F(0,.033,schiene,w,.063,profil,0)
  F(0,.035,rinne,w,.29,profil,0)
  const n=Math.ceil(w/.16)
  for(let j=0;j<n;j++)F((j+.5)*w/n-w/2,.038,rinne,.073,.24,stahl,7)
  if(h)for(const i of [-1,1]){
   F(i*(w*.5-.35),.031,1.57,.1,2.83,gelb,4)
   if(w>4)F(i*1.14,.026,-1.86,.34,3.89,0x394345,4)
   F(i*w*.28,.041,-.2,w*.47,3.4,licht,13)
  }
 }
}

function rolltor(B,w,h,tief,rand){
 for(const i of [-1,1]){
  const v=i*(w/2+.15)
  B(v,h/2,rand,.28,h,.054,profil)
  B(v+i*.115,h/2,rand+.03,.042,h,.056,stahl)
  B(v,1,rand+.052,.277,2,.08,gelb,11)
  B(v,.18,rand+.087,.29,.36,.082,profil)
  B(v,(h+2.25)/2,rand+.033,.069,h-2.55,.026,0xc6eff7,12)
  B(v,h/2,-tief*.32,.094,h,.12,stahl)
  // Kurze Führungsschienen für das unter die Decke gezogene Tor.
  B(v,h+.16,-.98,.105,.17,1.98,profil)
 }
 B(0,h+.38,.04,w+.7,.76,tief,profil)
 B(0,h+.35,rand-.12,w,.58,.14,0x617982)
 B(0,h+.094,rand-.03,w,.13,.079,gelb,11)
 B(0,h+.624,rand+.009,w+.82,.117,.34,stahl)
 B(0,h+.531,rand+.078,w*.74,.059,.14,licht,12)
 B(0,h+.087,-.17,w,.154,.52,profil)
}
