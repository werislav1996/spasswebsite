// Die Baugruppen hängen ausschliesslich am Rumpf. +z zeigt nach hinten.
// Höhenlager und Rücklauf stimmen mit heliAchse() in der Simulation überein.
import {heliAchse,suchkegel} from './swiss-heligeschuetz.js'
const R=Math.PI/2,schwarz=0x111519,eisen=0x374148,stahl=0x69747b,hell=0x9caba9,leder=0x6c5643,
 messing=0xe7b662,rot=0xef4930,gruen=0x64d5b7
function teil(k,v,name,x=0,y=0,z=0){
 const q=k.begin()
 v.add(q);q.name=name;q.position.set(x,y,z)
 return q
}
export function suchscheinwerfer(k,root){
 const T=globalThis.THREE,bug=teil(k,root,'Bugstrahler · R3',0,.808,-2.95)
 k.cyl(0,0,0,.358,.25,.358,schwarz,6,R)
 k.cyl(0,0,-.123,.311,.047,.311,0xffe5ad,12,R)
 k.end()
 const kegel=teil(k,bug,'Suchkegel · R3')
 k.shaft(0,0,-.5,1,1,1,0xffe6ab,15,R)
 k.end()
 const glas=teil(k,bug,'Streulicht · R3',0,0,-.171)
 k.end()
 // Die warme Streuscheibe sitzt am Scheinwerfer und bleibt tiefengeprüft.
 // Der helle Kern strahlt noch durch den Fernnebel des Gebirgstals.
 const glanz=new T.Mesh(new T.PlaneGeometry(),new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,
  vertexShader:'varying vec2 v;void main(){v=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying vec2 v;void main(){float d=length(v);float h=1.-smoothstep(.03,.47,d);gl_FragColor=vec4(1.,.46+.48*h*h,.055+.64*h*h*h,h*h);}'
 }))
 glas.add(glanz)
 const ziel=new T.Vector3(),vor=new T.Vector3(0,0,-1),inv=new T.Quaternion()
 return (q,s)=>{
  const licht=suchkegel(s,q)
  bug.visible=!!licht
  if(!licht)return
  const {p,d}=licht
  ziel.set(p.x-q.x,p.y-q.y,p.z-q.z).applyQuaternion(inv.copy(root.quaternion).invert()).sub(bug.position)
  bug.quaternion.setFromUnitVectors(vor,ziel.normalize())
  const reichweite=Math.min(199,d*.64)
  kegel.scale.set(.142*reichweite,.142*reichweite,reichweite)
  glas.scale.setScalar(Math.min(86,d*.082))
 }
}
export function bordstand(k,root){
 const {box:b,wire,cyl:c,ell}=k,T=globalThis.THREE
 const sockel=teil(k,root,'Bodenplatte · H2',1.04,.971,.24)
 b(0,.023,0,.35,.048,.45,schwarz,6)
 for(const x of [-.129,.129])for(const z of [-.163,.163])c(x,.055,z,.043,.025,.043,hell)
 c(0,.205,0,.143,.371,.143,stahl,6)
 for(const y of [.11,.315])c(0,y,0,.183,.048,.183,schwarz)
 b(.277,.357,0,.676,.122,.17,eisen,7)
 wire(.032,.096,0,.536,.36,0,.07,stahl)
 c(.56,.415,0,.215,.155,.215,schwarz)
 b(.024,.183,-.443,.48,.348,.38,0x405748,7)
 b(.024,.379,-.443,.49,.048,.395,schwarz)
 for(const x of [-.106,.154])b(x,.21,-.443,.044,.385,.397,stahl)
 k.end()
 const stabi=teil(k,root,'Kardan · H2',1.60,1.62,.24);k.end()
 const dreh=teil(k,stabi,'Drehkranz · H2')
 c(0,-.191,0,.307,.075,.307,stahl,7)
 c(0,-.226,0,.32,.018,.32,messing)
 for(const a of [-1,1]){
  b(.131*a,-.088,0,.045,.218,.097,eisen,6)
  c(.138*a,0,0,.102,.063,.102,hell,6,0,0,R)
  c(.175*a,0,0,.064,.017,.064,schwarz,7,0,0,R)
 }
 k.end()
 const lager=teil(k,dreh,'Höhenlager · H2');k.end()
 const schlitten=teil(k,lager,'Schlitten · H2')
 c(0,0,-.021,.209,.476,.209,eisen,7,R)
 for(const z of [-.255,-.204,.127,.206])c(0,0,z,.225,.032,.225,schwarz,6,R)
 for(const a of [-1,1]){
  b(a*.075,.059,-.055,.065,.079,.367,stahl,6)
  for(let j=0;j<7;j++)b(a*.083,.098,-.178+.038*j,.046,.01,.021,schwarz)
  b(a*.16,.004,.223,.146,.048,.082,eisen,7)
  c(a*.185,-.05,.246,.054,.204,.054,schwarz,6,-.13)
  b(a*.179,.035,.262,.046,.033,.046,a>0?rot:gruen,12)
 }
 // Der zweite Lauf liegt unter der Sechsergruppe. Er steht beim Schuss still.
 c(0,-.134,-.388,.091,.925,.091,schwarz,6,R)
 c(0,-.134,-.836,.109,.068,.109,stahl,7,R)
 b(0,.075,.135,.139,.059,.159,eisen,7)
 b(0,.087,.216,.109,.026,.011,schwarz)
 for(let j=0;j<4;j++)b(-.036+j*.024,.087,.223,.017,.012,.008,j<3?gruen:messing,12)
 b(-.116,0,-.11,.118,.135,.182,schwarz)
 k.end()
 const rohre=teil(k,schlitten,'Sechs Läufe · H2')
 for(let j=0;j<6;j++){
  const a=j*Math.PI/3,x=Math.sin(a)*.058,y=Math.cos(a)*.058
  c(x,y,-.756,.039,1.074,.039,j===0?hell:stahl,6,R)
  c(x,y,-1.275,.046,.036,.046,schwarz,6,R)
  c(x,y,-1.284,.029,.02,.029,eisen,6,R)
  for(const z of [-1.213,-.7,-.352])b(x*1.29,y*1.29,z,.021,.021,.056,j?eisen:messing,6,0,0,-a)
 }
 b(0,.083,-.909,.021,.013,.243,messing,7)
 for(const z of [-1.205,-.709,-.365]){
  c(0,0,z,.177,.068,.177,schwarz,7,R)
  c(0,0,z+.022,.18,.009,.18,hell,6,R)
 }
 k.end()
 const besatzung=teil(k,root,'Schütze · H2')
 b(.456,1.05,.24,.478,.164,.673,schwarz,6)
 b(.258,1.359,.24,.076,.604,.604,eisen,6)
 ell(.474,1.458,.24,.517,.759,.664,0x35423e,7)
 for(const a of [-1,1]){
  wire(.496,1.204,.24+.169*a,.886,1.16,.24+.191*a,.173,0x35423e)
  b(.803,1.073,.24+.199*a,.242,.132,.173,schwarz,6)
  b(.715,1.497,.24+.12*a,.08,.193,.161,0x49514b,7)
 }
 ell(.456,1.932,.24,.352,.423,.338,leder)
 b(.606,1.952,.24,.11,.107,.324,schwarz,6)
 b(.663,1.96,.24,.015,.04,.254,0x376072,9)
 ell(.458,2.038,.24,.452,.312,.417,0x414d40,7)
 for(const a of [-1,1]){
  c(.463,1.957,.24+a*.18,.187,.078,.187,schwarz,6,R)
  b(.694,1.511,.24+a*.121,.054,.438,.084,eisen,7,.09*a)
 }
 k.end()
 const oberarme=[]
 for(const a of [-1,1]){
  const u=teil(k,besatzung,'Ärmel · H2',.589,1.587,.24+a*.23)
  c(0,.5,0,.141,1,.141,0x35423e,7)
  ell(0,1,0,.139,.245,.139,0x283630)
  k.end();oberarme.push(u)
 }
 const arme=teil(k,schlitten,'Griffpaar · H2')
 for(const a of [-1,1]){
  wire(a*.208,-.056,.288,a*.33,-.138,.622,.111,0x35423e)
  wire(a*.209,-.055,.269,a*.237,-.073,.364,.12,schwarz)
  ell(a*.194,-.034,.253,.116,.135,.128,leder)
  for(let j=0;j<4;j++){
   b(a*.177,.006-.024*j,.295,.077,.024,.045,0x887058,0,0,.19*a,.058*a)
   b(a*.15,.006-.024*j,.273,.031,.023,.042,leder,0,0,.22*a)
  }
  ell(a*.153,.014,.269,.042,.046,.081,0x9c8464)
  b(a*.211,-.014,.318,.051,.032,.019,schwarz,6)
 }
 k.end()
 // Zwei Gelenke führen den Gurt vom fest verschraubten Kasten bis zum
 // seitlichen Einzug. Die Zwischenstücke ändern Länge und Richtung.
 const gurt=[]
 for(let j=0;j<3;j++){
  const q=teil(k,root,'Gurt · '+j)
  b(0,.5,0,.093,1,.037,schwarz,7)
  for(let i=0;i<6;i++){
   const u=(i+.5)/6
   c(0,u,0,.084,.129,.027,messing,6,0,0,R)
   b(-.024,u,.017,.025,.128,.017,eisen,7)
  }
  k.end();gurt.push(q)
 }
 const punkte=[new T.Vector3(1.064,1.291,-.203),new T.Vector3(),new T.Vector3(),new T.Vector3()]
 const oben=new T.Vector3(0,1,0),achse=new T.Vector3()
 return (q,s)=>{
  const a=q.lafette||{},drin=s.sw.seat===q.id&&['fahrt','halt'].includes(q.state)
  const p=q.pave
  besatzung.visible=arme.visible=drin&&(!p||p.station==='tuer'||p.station==='vor'&&p.wechsel<.115||p.station==='zurueck'&&p.wechsel>.885)
  stabi.rotation.set(-(a.nicken||0),0,-(q.bank||0),'ZXY')
  dreh.rotation.y=drin?q.yaw-q.turret:-R
  lager.rotation.x=drin?q.pitch:-.12
  schlitten.position.z=heliAchse(q).rueck
  rohre.rotation.z=a.winkel||0
  const [von,p1,p2,bis]=punkte
  const lokal=(p,x,y,z)=>p.set(x,y,z+schlitten.position.z).applyQuaternion(lager.quaternion)
   .applyQuaternion(dreh.quaternion).applyQuaternion(stabi.quaternion).add(stabi.position)
  if(drin)for(const [j,u] of oberarme.entries()){
   lokal(achse,j?.33:-.33,-.138,.622).sub(u.position)
   u.scale.y=achse.length();u.quaternion.setFromUnitVectors(oben,achse.normalize())
  }
  lokal(bis,-.165,.018,-.11)
  lokal(p2,-.329,-.058,-.043)
  p1.set(1.431,1.158,-.051)
  for(let j=0;j<3;j++){
   const q=gurt[j]
   q.position.copy(punkte[j]);achse.subVectors(punkte[j+1],punkte[j])
   q.scale.y=achse.length()
   q.quaternion.setFromUnitVectors(oben,achse.normalize())
  }
 }
}
