// Innenräume, Aussenleitern und Stege verwenden dieselben Anker wie
// das 3D-Bild. Alle drei Etagen des Verwaltungsbaus liegen unter dem HQ.
export const viertel86=[
 {art:'wache',nr:19,x:-87,z:-61,farbe:0xc94232,name:'FEUERWEHR',etagen:1},
 {art:'polizei',nr:20,x:-67,z:3,farbe:0x1c638e,name:'POLIZEI',etagen:2},
 {art:'buero',nr:21,x:65,z:-66,farbe:0x1a6671,name:'DIREKTION',etagen:3},
 {art:'park',nr:22,x:70.75,z:54,farbe:0x417b61,name:'PARKHAUS',etagen:2},
 {art:'lager',nr:23,x:50,z:-43,farbe:0xb15d28,name:'LAGER',etagen:1},
 {art:'bahn',nr:24,x:-101,z:-80,farbe:0xad3931,name:'BAHNHOF',etagen:1},
 {art:'trafo',nr:25,x:67,z:-6.51,farbe:0x237578,name:'UMSPANNWERK',etagen:1},
 {art:'kai',nr:26,x:-7,z:68,farbe:0x36587a,name:'TERMINAL',etagen:1}
]
export const steg86=[
 // Die Schiffspassage endet an der Kabine des begehbaren Frachters.
 [-.4,7.6,66.5,69.5,'Kai'],[4.6,7.6,69.5,72.76,'Schiff'],
 // Rettungsgang zur Hallentreppe und Laufsteg über die Waggons.
 [-90.5,-87.5,-56,-54,'Wache'],[-102.5,-99.5,-75,-73.7,'Bahn']
]
// Beim Abstieg freistehend bis zur Erde fahren. Die Leiter bleibt auch
// bei zerstörter Verbindung zum Nachbargebäude erreichbar.
export const leitern86=viertel86.map(({name,x,z,etagen,art})=>{
 const a=['polizei','buero','trafo'].includes(art)?-1:1
 return {name,x:x+a*6.96,z:z-1.84,oben:x+a*5.77,y:4*etagen,unten:0,a}
})
leitern86.push({name:'SCHLAUCHTURM',x:-88.76,z:-61,oben:-90.04,y:11,unten:4,a:1})

// Rechtecke der begehbaren Kanalisation. Zwei getrennte Verbindungen
// zum westlichen Strang lassen die Richtung am Schutzraum wechseln.
export const kanal86=[
 [-38,-32,-21,-17],[-32,-20,-24,-14],[-20,-12,-21,-17],[-16,-12,-17,.5],
 [-89,-42,-67,-63],[-93,-89,-82,-63],[-104,-93,-82,-78]
]
export const unterstadt86=(x,z)=>x< -11&&z<.51&&kanal86.some(([l,r,a,b])=>x>=l&&x<=r&&z>=a&&z<=b)
export const bahnhof86={x:-101,z:-80,name:'Bahnhofsunterführung'}
const stahl=0x405360,dunkel=0x213442,gelb=0xe6aa30,fels=0x7b8486
export function stadtbau86({teil,dach,ramps}){
 const quader=(x,z,w,d,h,y=0,ton84=stahl)=>Object.assign(teil('fabrik',x,z,w,d,h,y,'metal'),{ton84})
 const bruch=(b,id,feste)=>Object.assign(b,{hofBruch:true,neu84:true,fabrik84:true,feste,damageId:'hof-stadt-'+id})
 // Durchgang längs und quer. Je Geschoss wechselt die Treppenseite.
 for(const {x,z,farbe:c,nr,etagen,art} of viertel86){
  const b=(u,v,...masse)=>quader(x+u,z+v,...masse)
  const offen=art==='park'||art==='bahn'
  for(let j=0;j<etagen;j++){
   const a=j%2?1:-1,y=4*j
   for(const k of [-1,1]){
    b(k*5.3,0,2.6,10,.24,y+3.76,fels).floor=true
    for(const l of [-1,1]){
     b(k*6.48,l*4.7,.27,.61,4,y,c)
     if(!offen){
      // Lichte Fenster mit niedrigen Brüstungen. Der Sturz sitzt über
      // der Sprunghöhe, alle tragenden Pfeiler stoppen auch Projektile.
      b(k*6.48,l*3.24,.22,3.4,.7,y,stahl)
      b(k*6.48,l*3.24,.22,3.4,1.07,y+2.93,c)
     }
     b(l*4.11,k*4.89,4.97,.22,.72,y,c)
     b(l*4.11,k*4.89,4.97,.22,.94,y+3.06,c)
     if(!offen&&art!=='wache'&&art!=='buero')b(l*4.11,k*4.89,.16,.25,2.34,y+.72,stahl)
     if(art==='buero'||art==='trafo'&&k<0)
      bruch(b(l*4.11,k*4.89,4.91,.18,2.34,y+.72,0x567887),[nr,j,k,l].join('-'),110)
    }
    b(k*6.48,0,.23,3.12,.99,y+3.01,stahl)
    b(0,k*4.89,3.25,.22,.99,y+3.01,stahl)
    if(j>0)b(0,k*4.89,3.25,.22,.72,y,stahl)
   }
   b(0,-a*1.25,8,7.5,.24,y+3.76,fels).floor=true
   const t=[x-4,x+4,z+3.49*a-1.25,z+3.49*a+1.25,'x',y+(a>0?4:0),y+(a<0?4:0),22]
   t.treppe84='hof-treppe86-'+nr+'-'+j
   ramps.push(t)
   for(let i=0;i<22;i++){
    const u=(i+.5)/22
    const stufe=b(-4+8*u,3.49*a,8/22,2.5,.35,t[5]-4*a*u-.35,i%7?fels:gelb)
    stufe.stufe84=true;stufe.floor=true
    Object.assign(stufe,{hofBruch:true,neu84:true,fabrik84:true,feste:290,damageId:t.treppe84,folge84:i>0})
   }
   if(art==='buero'||art==='polizei'){
    b(2.2,-1.12*a,2.95,.64,.92,y,0x936240)
    b(-2.54,-1.93*a,1.95,.54,1.26,y,dunkel)
    if(art==='polizei'&&j===0){
     for(let n=0;n<=10;n++)b(-4.12+n*.25,1.04,.075,.1,3.76,y,stahl)
     b(-4.12,2.78,.11,3.48,3.76,y,stahl)
     b(-1.62,4.04,.11,1.32,3.76,y,stahl)
    }
   }
   if(art==='lager'||art==='trafo'||art==='wache'||art==='park'){
    for(const u of [-2.73,2.73]){
     if(art==='trafo')b(u,2.15,1.71,1.42,1.84,y,stahl)
     if(art==='lager')b(u,2.39,2.22,1.22,2.6,y,stahl)
     if(art==='park')b(u,j===0?2.8:0,1.83,j===0?3.32:3.62,1.28,y,stahl)
    }
    if(art==='lager')b(0,3.4,6.1,.67,.95,y,dunkel)
    if(art==='wache')b(-2.93,2.2,1.85,3.51,2.07,y,c)
   }
   if(art==='bahn'||art==='kai'){
    b(-2.33,1.38,2.44,.8,1,y,stahl)
    b(2.99,2.14,1.78,1.14,art==='bahn'?.53:1.41,y,art==='bahn'?c:gelb)
   }
  }
  // Die Dachmitte bleibt offen für die Querverbindungen.
  for(const k of [-1,1])for(const l of [-1,1]){
   if(k<0&&(art==='bahn'||art==='wache')||art==='wache'&&k>0&&l<0)continue
   // Auf dem zwölf Meter hohen Direktionsbau nur eine Attika.
   // Auch deren Oberkante bleibt unter der HQ-Wehrplattform.
   b(l*4.14,k*4.9,4.88,.2,etagen===3?.18:.74,4*etagen,c)
  }
  if(art==='wache'){
   b(-3.5,0,2.74,2.72,6.76,4,c)
   b(-3.5,0,3.05,3.21,.24,10.76,stahl).floor=true
  }
 }
 // Die Treppe zurück zum Busdepot bleibt durch den Einsturz des Stegs
 // erreichbar. Kollision und Trümmer verwenden dieselbe Schadens-ID.
 for(const [l,r,a,b,name] of steg86){
  const q=bruch(dach('passage86',(l+r)/2,(a+b)/2,r-l,b-a,3.74),name,275)
  q.floor=true;q.steg86=true
 }
 ramps.push([-90.5,-87.5,-54,-51,'z',4,5.26,9])
 // Kiosk und Werkstatt an der bestehenden Tankstelle.
 quader(-92.4,25,5,5.6,.23,3.55,0xb34b35).floor=true
 for(const a of [-1,1]){
  quader(-92.4+2.41*a,25,.18,5.6,3.55,0,fels)
  quader(-92.4+a*1.76,27.7,1.44,.18,3.55,0,dunkel)
  const pumpe=bruch(quader(-110+a*2.5,31,.78,.77,1.72,0,0xd0902c),'Zapfsäule'+a,58)
  pumpe.saeule86=pumpe.leitung84=true
 }
 quader(-92.4,22.32,5,.22,3.55,0,stahl)
 quader(-93.73,24.22,1.68,.71,.96)
 quader(-112.64,24.2,1.76,.62,1.05)
 // Bahnhofsanbindung und geschützter, separat durchquerbarer Unterstand.
 for(const [l,r,a,b] of kanal86)for(const y of [-3.44,-.26])
  teil('keller',(l+r)/2,(a+b)/2,r-l,b-a,.24,y).floor=true
 for(const [l,r,a,b] of [
  [-38,-32,-21,-21],[-38,-32,-17,-17],[-32,-20,-24,-24],[-32,-20,-14,-14],
  [-20,-12,-21,-21],[-20,-16,-17,-17],[-12,-12,-21,.5],[-16,-16,-17,.5],
  [-89,-42,-67,-67],[-93,-42,-63,-63],[-93,-93,-78,-63],[-89,-89,-82,-67],
  [-104,-89,-82,-82],[-104,-93,-78,-78],[-104,-104,-82,-78]
 ])teil('keller',(l+r)/2,(a+b)/2,r-l||.16,b-a||.16,3.2,-3.2)
 for(const a of [-1,1]){
  for(const x of [-32,-20])teil('keller',x,-19+3.5*a,.25,3,3.2,-3.2)
  quader(-26,-19+4.12*a,8,.79,.75,-3.2)
  for(const x of [-30,-22])quader(x,-19+2.5*a,.43,.43,2.96,-3.2,gelb)
 }
}
