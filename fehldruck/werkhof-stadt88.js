// Die grossen Strassenringe bei ±115/92 und ±155/127 bleiben durchgängig.
// Im U-Bahnhof ist die Hallendecke zugleich der Boden des Rangierhofs.
export const orte88=[
 {id:'klinik',name:'Stadtspital',x:-136,z:-110,w:26,d:16,n:2,c:0x17817d,r:1},
 {id:'polizei',name:'Polizeikaserne',x:-136,z:-30,w:22,d:12,n:2,c:0x27569b,r:1},
 {id:'wehr',name:'Feuerwache Süd',x:-136,z:30,w:24,d:10,n:1,c:0xc93a2c,r:1},
 {id:'park',name:'Parkhaus Ost',x:136,z:-26,w:20,d:10,n:3,c:0x356588,r:2},
 {id:'markt',name:'Einkaufszentrum',x:136,z:32,w:22,d:12,n:2,c:0x237056,r:2},
 {id:'hotel',name:'Hotel Bellevue',x:22,z:-113,w:18,d:16,n:2,c:0x9b5440,r:0},
 {id:'flug',name:'Militärflugplatz',x:135,z:-108,w:32,d:20,n:1,c:0x526653,r:2},
 {id:'haft',name:'Gefängnis',x:-64,z:111,w:18,d:16,n:2,c:0x6c5d56,r:3},
 {id:'metro',name:'U3 Westbahnhof',x:-87,z:-119,w:30,d:12,n:1,c:0x345e97,r:0,y:-3.2},
 {id:'silo',name:'Silowerk',x:106,z:-113,w:14,d:14,n:1,c:0xaa601c,r:0},
 {id:'wohnen',name:'Wohnblock C',x:-26,z:-102,w:18,d:10,n:3,c:0x874136,r:0},
 {id:'kai',name:'Marineversorgung',x:30,z:99,w:20,d:10,n:1,c:0x1c5065,r:3}
]
export const schacht88={name:'Westbahnhof',x:-76,z:-119}
export const tunnel88=[-102,-72,-125,-113]
export const leitern88=orte88.filter(o=>o.id!=='metro').map(({name,x,z,w,n})=>({
 name,x:x+w/2+.86,z:z-1.46,oben:x+w/2-1.1,y:4*n,unten:0
}))
// Reparatur und Umleitung benutzen denselben Mittelpunkt und dieselbe ID.
export const trassen88=[
 {name:'Nordbrücke',x:-4,z:-45,dx:5,dz:0},
 {name:'Westbrücke',x:-52,z:-16,dx:0,dz:-5},
 {name:'Ostbrücke',x:44,z:-16,dx:0,dz:-5},
 {name:'Südbrücke',x:-45,z:50,dx:5,dz:0}
].map((q,id)=>({...q,id,w:q.dx?4.6:6,d:q.dx?6:4.6,damageId:'hof-88-strasse-'+id}))
export const stege88=[
 [-145,-143.2,35,37,4,'Rettungssteg'],
 [57,70,-110,-107,4,'Zollsteg'],
 [96,99,-111.85,-109.15,4,'Silosteg'],
 [113,119,-112,-109,4,'Flugsteg'],
 [34,37,104,112.5,4,'Marinesteg']
]
export const verteiler88=[
 {name:'Bahnnetz',x:-68,z:-104,ort:0},
 {name:'Westnetz',x:-124,z:-29,ort:1},
 {name:'Ostnetz',x:123,z:34,ort:2},
 {name:'Hafenpumpe',x:43,z:99,ort:3}
].map(q=>({...q,damageId:'hof-88-netz-'+q.ort}))
const grau=0x687783,stahl=0x42515c,beton=0x828783,hell=0xb8c2c0,holz=0x896046
export function stadtbau88({teil,ramps}){
 const block=(x,z,w,d,h,y=0,ton84=stahl)=>Object.assign(teil('fabrik',x,z,w,d,h,y,'metal'),{ton84})
 const bruch=(b,damageId,feste,typ88,ort88)=>Object.assign(b,{hofBruch:true,neu84:true,fabrik84:true,feste,damageId,typ88,ort88})
 const platte=(x,z,w,d,y,c=beton)=>Object.assign(block(x,z,w,d,.24,y-.24,c),{floor:true})
 for(const {x,z,w,d,n,id,c} of orte88){
  const l=w/2,r=d/2
  const b=(u,v,...args)=>block(x+u,z+v,...args)
  const teil88=(q,name,hp,typ)=>bruch(q,'hof-88-'+id+'-'+name,hp,typ,id)
  if(id==='metro'){
   for(const a of [-1,1]){
    for(const i of [-11,-5,5,11])b(i,3*a,.5,.5,2.94,-3.2,c)
    b(7*a,-4.86,4,.64,.59,-3.2,holz)
    b(12.82*a,4.68,2.4,1.3,2.87,-3.2,stahl)
   }
   continue
  }
  const halle=id==='flug'||id==='wehr'||id==='park'
  for(let j=0;j<n;j++){
   const y=4*j,a=j%2?1:-1
   // Die Podeste stehen seitlich über die Treppenöffnung vor. Die
   // Dachmitte und der tragende Riegel stürzen gemeinsam ein.
   for(const k of [-1,1]){
    platte(x+k*(l+4)/2,z,l-4,d,y+4)
    for(const m of [-1,1]){
     b(k*(l-.19),m*(r-.19),.38,.38,3.76,y,c)
     if(!halle){
      b(k*(l-.13),m*(r+1.7)/2,.26,r-1.7,.8,y,beton)
      b(k*(l+2)/2,m*(r-.13),l-2,.26,.8,y,c)
     }
    }
    b(k*(l-.13),0,.26,d-.76,.8,y+2.96,c)
    b(0,k*(r-.13),w-.76,.26,.8,y+2.96,c)
    // Flügelwand und brennbare Leitungsfelder im Erdgeschoss.
    if(!j){
     const q=teil88(b(3.54*k,r-.13,3,.19,halle?2.96:2.16,halle?0:.8,halle?grau:0x678493),'feld'+k,142,'feld')
     q.leitung84=true
    }
   }
   const deck=platte(x,z-a*1.25,8,d-2.5,y+4)
   if(j===n-1){
    teil88(deck,'dach',360,'dach')
    const riegel=teil88(b(0,-a*(r-.32),7.95,.37,.35,y+2.6,stahl),'riegel',360,'riegel')
    riegel.folge84=true;riegel.damageId=deck.damageId
   }
   const v=z+a*(r-1.25),treppe=[x-4,x+4,v-1.25,v+1.25,'x',a>0?y+4:y,a>0?y:y+4,20]
   for(let i=0;i<20;i++){
    const u=(i+.5)/20,h=.35,q=teil88(block(x-4+8*u,v,.4,2.5,h,treppe[5]-4*a*u-h,grau),'treppe'+j,290,'aufgang')
    q.floor=q.stufe84=true;q.folge84=i>0;treppe.treppe84=q.damageId
   }
   ramps.push(treppe)
   // Wohnräume, Fahrzeugbuchten und Arbeitsplätze. In allen Häusern
   // bleiben die seitlichen Ausgänge und der mittlere Flur frei.
   for(const k of [-1,1]){
    if(id==='klinik'){
     b(k*7.6,3.9,2.48,.98,.89,y,hell)
     b(k*10.4,-4.8,2.8,.93,1.96,y,c)
     teil88(b(k*7.73,1.29,5.8,.17,3.7,y,hell),'op'+j+'-'+k,130,'wand')
    }else if(id==='polizei'||id==='haft'){
     b(k*6.2,2.55,.94,1.93,.59,y,holz)
     if(id==='haft'||j){
      b(k*4.43,2.45,.22,2.63,3.76,y,grau)
      teil88(b(k*5.82,1.28,2.61,.19,2.86,y,stahl),'gitter'+j+'-'+k,155,'gitter')
     }else b(k*8.61,-3.55,2.83,.67,2.13,y,stahl)
    }else if(id==='wehr')b(k*7.6,.55,2.59,6.2,2.35,y,c)
    else if(id==='park')b(k*6.81,.2,2.05,4.31,1.28,y,j===1?c:grau)
    else if(id==='markt'){
     for(const v of [-3.6,3.6])b(k*7,v,4.85,.88,1.62,y,holz)
    }else if(id==='hotel'||id==='wohnen'){
     const v=id==='hotel'?4.66:3.05
     b(k*6.98,v,2.68,1.48,.61,y,holz)
     teil88(b(k*6.64,1.53,4.74,.21,3.76,y,hell),'zimmer'+j+'-'+k,115,'wand')
     b(k*7,-v,2.49,.68,1.91,y,holz)
    }else if(id==='flug'){
     b(k*9,-2,1.59,7.5,1.84,y,c)
     b(k*9,-2.42,8.53,1.28,.5,y+1.05,c)
     b(k*14,6,1.56,3.5,1.47,y,holz)
    }else if(id==='silo')b(k*5,3.41,1.63,2.21,2.75,y,c)
    else if(id==='kai')b(k*6,3,4.63,1.72,1.21,y,c)
   }
  }
  if(id==='hotel')for(const k of [-1,1])b(k*6.26,3.93,2.46,1.16,.88,8,holz)
 }
 for(const x of [101.5,109]){
  const q=block(x,-101,4.16,4.16,9.58,0,hell)
  q.silo88=true
 }
 for(const {x,z,w,d,damageId,id} of trassen88){
  const q=bruch(block(x,z,w,d,.14,-.14,stahl),damageId,330,'strasse',id)
  q.floor=true
 }
 for(const [l,r,a,b,y,name] of stege88){
  const q=bruch(platte((l+r)/2,(a+b)/2,r-l,b-a,y,stahl),'hof-88-steg-'+name,280,'steg',name)
  q.steg86=true
 }
 for(const {x,z,damageId,ort} of verteiler88)
  bruch(block(x,z,1.4,1.08,1.96,0,grau),damageId,225,'netz',ort)
}

// Nasse Unterführungen und lockerer Schutt sind für beide Seiten
// passierbar. Nur die Lastwagen müssen auf den Seitenstreifen ausweichen.
export const flutgang88=[[-42,-38,66,103],[-42,0,103,107],[0,139,97,107],[135,139,9,97]]
export function bodenTempo88(h,p){
 if(p.y< -2&&h.flut88&&flutgang88.some(([l,r,a,b])=>p.x>=l&&p.x<=r&&p.z>=a&&p.z<=b))return .58
 if(Math.abs(p.y)>.35)return 1
 if(h.strassenAus88)for(const t of trassen88)
  if(h.strassenAus88&1<<t.id&&Math.abs(p.x-t.x)<t.w/2&&Math.abs(p.z-t.z)<t.d/2)return .59
 if(h.krater88)for(const q of h.krater88)
  if(Math.abs(p.x-q.x)<q.r&&(p.x-q.x)**2+(p.z-q.z)**2<q.r*q.r)return .72
 return 1
}
