// Frachtumbau B14. Die Enden bleiben an den alten Durchlässen. Der niedrige
// Rollenboden beginnt beidseits mit sechs ineinandergreifenden Rampenblechen.
const alu=0xaebcc1,stahl=0x374957,blau=0x18546d,gelb=0xf6bb38,licht=0xd5faff,
 gummi=0x212933,R=Math.PI/2,hub=.21
export function ladeboden(m,teil){
 const {x,z}=m.flugzeug
 function blech(a,w,y,d){
  m.trottoirs.push({name:'Flieger',x:a,y,z,w,d,phase:4,farbe:0x657681,stil:7,mat:'metal'})
  m.decks.push([a-w/2,a+w/2,z-d/2,z+d/2,y])
 }
 blech(x,29.5,hub,4.96)
 for(const j of [-1,1]){
  for(let i=0;i<6;i++)blech(x+j*(16.125-.25*i),.25,hub*(i+1)/6,4.96)
  for(const a of [-12,-8,-4,4,8,12]){
   const h=a*j>0?1.37:1.62
   teil('Frachtmodul B14',x+a,hub+h/2,z+j*1.939,2.66,h,1.005,a*j>0?blau:alu)
  }
 }
 // Die Stirnseite des Aggregats bleibt vom Bodenstrompunkt frei einsehbar.
 teil('Bodenstrom B14',146.82,.74,94.1,1.51,1.48,2.19,gelb).modell=true
}

export function ladebild(k,m,tafel){
 const {x,z}=m.flugzeug,{box:B,cyl:C,flat:F,wire:W}=k
 for(const j of [-1,1]){
  const a=x+j*16.25
  // Das angehobene Ladetor überdeckt die Auffahrt. Gasdruckfedern und
  // Entriegelung sitzen seitlich ausserhalb des lichten Durchlasses.
  B(a+j*1.195,3.33,z,2.48,.115,4.96,alu,6,0,0,j*.13)
  for(const v of [-1,1]){
   W(a,2.25,z+v*2.37,a+j*1.81,3.37,z+v*2.37,.087,stahl)
   B(a+j*.67,3.14,z+v*1.45,.92,.072,.24,licht,12)
   W(a,.027,z+v*1.23,a-j*1.5,hub+.022,z+v*1.23,.078,gelb,'box')
   B(a-j*7.35,hub+.02,z+v*1.23,11.7,.037,.084,gelb)
  }
  B(a+j*2.425,3.39,z,.102,.59,4.96,blau)
  tafel(k,j===-1?'B 14   /   LUFTFRACHT':'B 14   /   LADETOR',a+j*2.491,3.39,z,4.61,.48,j*R)
  B(a-j*.085,.047,z,.17,.052,4.96,gelb,11)
  for(const pos of [-12,-8,-4,4,8,12]){
   const h=pos*j>0?1.37:1.62,u=x+pos,v=z+1.939*j
   B(u,hub+.058,v,2.75,.1,1.084,stahl)
   for(const i of [-1,1])B(u+i*.91,hub+h*.51,v,.091,h+.044,1.06,gelb)
   B(u,hub+h*.57,v-.52*j,1.42,.067,.043,stahl)
   B(u-.33,hub+h*.72,v-.52*j,.47,.185,.043,licht)
  }
  for(let i=-6;i<=6;i++){
   const v=z+j*.85
   C(x+i*2.27,hub+.007,v,.103,.454,.103,alu,6,R)
  }
  // Unter dem Flügel liegen die beiden gesicherten Achsen der Hauptfahrwerke.
  for(const v of [-1,1]){
   C(x+1.13,.337,z+j*(2.875+v*.15),.68,.28,.68,gummi,4,R)
   B(x+1.13+v*.37,.104,z+j*2.875,.24,.206,.736,gelb,11)
  }
  B(x+1.13,2.04,z+2.76*j,.27,3.19,.26,stahl)
 }
 const u=146.82,v=94.1
 B(u,.74,v,1.51,1.22,2.19,gelb,6)
 B(u,1.412,v,1.51,.136,2.19,stahl)
 for(const j of [-1,1]){
  for(const i of [-1,1])C(u+j*.69,.266,v+i*.682,.53,.178,.53,gummi,4,0,0,R)
  B(u+j*.765,.88,v,.052,.499,1.62,stahl)
  for(let i=-2;i<=2;i++)B(u+j*.799,.877+i*.085,v,.032,.025,1.55,alu)
 }
 tafel(k,'400 Hz   /   B14',u,.93,v+1.118,1.45,.319,0,blau)
 B(u,1.249,v+1.119,.83,.079,.038,0x66ffd1,12)
 // Der Schlauch hängt vom Steckfeld bis zur Kabelbrücke durch. Freier
 // Durchgang hinter dem Gerät und neben dem Verriegelungshebel am Rumpf.
 W(u,.848,v-1.1,u,.07,92.4,.088,gummi)
 W(u,.063,92.4,u,.063,90.38,.11,gummi)
 B(u,.064,91.39,.39,.128,1.81,gelb,11)
 W(u,.072,90.38,147.51,1.19,89.87,.091,gummi)
 B(147.51,1.26,89.77,.74,.64,.21,stahl)
 C(147.51,1.22,89.892,.29,.14,.29,gelb,6,R)
 B(147.51,1.464,89.899,.48,.066,.107,0x76ffcf,12)
 // Innen sitzt die Einspeiseanzeige auf derselben Achse wie die Kupplung.
 B(147.51,1.26,89.418,1.31,.66,.118,stahl)
 tafel(k,'400 Hz   /   B14',147.51,1.277,89.339,1.19,.276,Math.PI,blau)
 B(147.51,1.062,89.337,.48,.066,.081,0x76ffcf,12)
 F(147.51,.024,91.5,5,6,0x9bcded,13)
}
