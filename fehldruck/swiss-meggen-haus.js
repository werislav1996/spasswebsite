// Die Spielwände bleiben die Quelle der Wahrheit für Leibungen, Brüstungen
// und Verglasungen. Alle Masse beziehen sich auf den Fussboden, Y nach oben.
const basalt=0x645f56,kalk=0xb5a68e,eiche=0x9b6541,bronze=0x433830,
 zink=0x38454a,rahmen=0x263237,licht=0xffdc99,putz=0xeedfc6

export function fassade(m,{solid}){
 const bau=(id,x,y,z,w,h,d,farbe,stil=0,mat='concrete')=>
  solid('sbau',x,y,z,w,h,d,mat,{bau:true,id,farbe,stil})
 // Öffnungen in den Aussenwänden. Bei den Rücksprüngen des Balkons
 // schliessen seitliche Laibungen an die tiefere Bibliothekswand an.
 function teilen(b,unten,oben,rand=.36){
  const quer=b.w>b.d,l=quer?b.w:b.d,y=b.y-b.h/2
  const feld=(a,z,h,H,glas=false)=>{
   if(z<=a||H<=h)return
   const t=(z+a-l)/2
   solid(glas?'sglass':'swall',b.x+(quer?t:0),y+(h+H)/2,b.z+(quer?0:t),quer?z-a:.15,H-h,quer?.15:z-a,glas?'glass':b.mat)
  }
  m.solids.splice(m.solids.indexOf(b),1)
  feld(0,rand,0,b.h)
  feld(l-rand,l,0,b.h)
  feld(rand,l-rand,0,unten)
  feld(rand,l-rand,unten,oben,true)
  feld(rand,l-rand,oben,b.h)
 }
 for(const b of [...m.solids]){
  const {x,y,z,w,d,kind,h}=b
  if(kind!=='swall'||x<0||x>24||z<0||z>17.26||h<3.8)continue
  if(y<4){
   Object.assign(b,{bau:true,farbe:kalk,stil:2})
   if(z===0&&x===15.5)teilen(b,2.48,3.28,1.24)
  }else if(y<8){
   if(x===3&&z===5)teilen(b,.86,2.86,.84)
   if(x===9&&z===0)teilen(b,1.89,3.15,.88)
   if(x===21.5&&z===16)teilen(b,.72,2.97,.48)
  }else if(y<12){
   if(x===24&&z===12||x===21.5&&z===15){
    // Verbundglas im festen, schlanken Metallrahmen.
    Object.assign(b,{kind:'sglass',mat:'glass',h:1.17,y:8.585})
   }else if(x===4.25&&z===16)teilen(b,1.13,2.96,1.26)
   else if(x===0&&z===7)teilen(b,.49,3.17,.25)
   else if(x===15.5&&z===0)teilen(b,1.16,2.71,.97)
   else if(x===0&&z===12.5)teilen(b,1.04,2.85,2.08)
   else if(x===0||x===24||z===0)Object.assign(b,{bau:true,farbe:putz,stil:17})
  }else if(z===16&&x===14)teilen(b,1.25,2.88,.82)
  else if(x===0&&z===8.5)teilen(b,1.93,3.15,1.35)
  else if(z===0&&x===16)teilen(b,1.04,2.83,.65)
  else if(z===0||x===0||z>=15.5||x===24)Object.assign(b,{bau:true,farbe:bronze,stil:19})
 }
 // Der Wintergarten bleibt geschlossen. Die Schiebeelemente im Wohnzimmer
 // stehen dagegen zusammengeschoben am westlichen Ende der Schwelle.
 for(const b of m.solids){
  if(b.kind==='sglass'&&b.x>=0&&b.x<=24&&b.z>=0&&b.z<=17.26&&b.h>.5){
   b.bau=b.modell=b.leibung=true
  }
  if(b.kind!=='sroof'||b.x<0||b.x>24||b.z<0||b.z>17.26)continue
  // 23 cm Spielboden, 11 cm Standarddecke. Auch an auskragenden
  // Randfeldern ohne Raum darüber schliesst die Platte oben bündig ab.
  const oben=Math.round((b.y+b.h/2)/4)*4,unten=b.y-b.h/2
  b.h=oben-unten
  b.y=(oben+unten)/2
  // Wo das nächste Geschoss aufliegt, zeichnet boden() bereits die
  // Oberfläche. Nur den Putz unter den Belag ziehen, Kollision bleibt bündig.
  if(m.decks.some(([l,r,n,s,y])=>y===oben&&l<b.x+b.w/2&&r>b.x-b.w/2&&n<b.z+b.d/2&&s>b.z-b.d/2))b.belag=.008
 }
 for(const [x,z,w,d] of [[.25,17.95,.23,.24],[8.8,17.95,.22,.24],[18.8,17.95,.22,.24]])
  bau('Terrassenstütze',x,5.85,z,w,3.7,d,rahmen,6,'metal')
 bau('Loggia',9.5,7.82,17.27,20.1,.32,2.72,eiche,19,'wood')
 bau('Sitzplatz',4.5,7.793,14.02,9,.214,4.03,eiche,19,'wood')
 m.schutz.push({x:9.48,y:5.899,z:17.29,w:20,d:2.68,h:3.8,klang:'street'})
 // Ein geschützter Tisch neben der vorhandenen Bank. Der breite Schieber
 // und die Diagonale zwischen Terrasse und Pool bleiben durchgängig.
 bau('Terrassentisch',1.62,4.385,14.16,.84,.77,1.45,eiche,19,'wood')
 m.solids.at(-1).modell=true
 // Keine zweite Tür und kein unsichtbares Blatt vor dem offenen Teil.
 bau('Schiebeflügel',.658,5.56,12,1.13,3.12,.095,0x96bac3,8,'glass')
 Object.assign(m.solids.at(-1),{kind:'sglass',modell:true,leibung:true})
 for(const [x,y,z,w,d] of [[4,7.433,12,8,.23],[24,7.51,14,.21,3.4],[24,3.51,13.5,.21,2.8],[24,15.51,14,.2,2.5]]){
  const oben=Math.ceil(y/4)*4
  bau('Sturz',x,y,z,w,2*(oben-y)-.3,d,y<4?kalk:bronze,y<4?2:19)
 }
}

function verglasung(k,b){
 const {x,y,z,w,h,d}=b,quer=w>d,l=Math.max(w,d),n=Math.ceil(l/1.64),B=k.box
 const band=(u,v,t,L,H,T,f,s=6)=>B(x+(quer?u:t),y+v,z+(quer?t:u),quer?L:T,H,quer?T:L,f,s)
 const bruestung=h===1.17
 if(!b.fenster)band(0,0,0,l,h,.024,0x84aec0,8)
 for(let i=0;i<=n;i++){
  const u=l*(i/n-.5)
  band(u,0,0,.056,h,.129,rahmen)
  if(!bruestung)band(u+.032,0,-.062,.012,h,.023,0x92836d)
 }
 for(const s of [-1,1])band(0,s*(h-.075)/2,0,l+.047,.075,.22,rahmen)
 if(bruestung){band(0,h/2,0,l+.03,.06,.154,eiche,19);return}
 if(!b.id){
  for(const s of [-1,1])band(s*(l-.081)/2,0,0,.081,h,.31,bronze,19)
  band(0,-h/2-.02,0,l+.087,.071,.36,kalk,5)
  band(0,h/2-.018,0,l+.11,.072,.329,bronze,19)
 }
 if(l>3.8)band(0,h*.31,0,l,.036,.099,rahmen)
}

function dach(k){
 const B=k.box
 // Der First läuft längs des Hauses. Die kürzere Nordfläche und die
 // lange, flache Seefläche treffen auf denselben Pfetten über den Stirnwänden.
 for(const [a,b,h,H] of [[-.62,5.7,16.22,18.44],[5.7,16.27,18.44,16.22]]){
  const d=Math.hypot(b-a,H-h),r=-Math.atan2(H-h,b-a),z=(a+b)/2,y=(h+H)/2
  B(12,y,z,24.79,.258,d+.08,zink,6,r)
  for(let i=0;i<=29;i++)B(-.32+i*.85,y+.15,z,.043,.079,d+.048,0x657170,6,r)
  for(const x of [-.27,24.27])B(x,y-.134,z,.124,.293,d+.12,eiche,19,r)
  for(let i=0;i<18;i++){
   const f=(i+.5)/18,t=h+(H-h)*f-15.96
   for(const x of [.045,23.955])B(x,15.96+t/2,a+(b-a)*f,.144,t,(b-a)/18+.009,bronze,19)
  }
 }
 B(12,18.515,5.7,24.92,.242,.294,zink,6)
 for(const z of [-.33,16.12]){
  B(12,16.062,z,24.82,.16,.69,eiche,19)
  B(12,16.188,z+(z<0?-.35:.26),24.93,.196,.131,rahmen,6)
 }
 // Schmale, belüftete Holzhaut, bündiger Dachrand und Rücksprung über dem Putz.
 for(const [a,b,z] of [[0,9,15.5],[9,9.8,16],[18.2,24,16]])
  for(let x=a+.07;x<b;x+=.32)B(x,13.97,z+.11,.063,3.84,.12,0x845336,19)
 for(const z of [1.98,5.73,9.5,13.22]){
  if(z!==9.5)B(-.117,13.963,z,.097,3.881,.132,eiche,19)
  B(24.101,13.96,z,.08,3.78,.123,eiche,19)
 }
 B(12,12.087,16.12,24.48,.255,.62,rahmen,6)
 for(const x of [-.174,24.174])B(x,12.09,8,.412,.26,16.72,rahmen,6)
 B(15.64,18.72,6.68,.97,2.31,1.14,basalt,2)
 B(15.64,19.889,6.68,1.16,.143,1.29,rahmen,6)
 for(const x of [15.41,15.87])k.cyl(x,20.14,6.68,.301,.49,.301,zink,6)
}

export function hausbild(k,m){
 const {box:B,flat:F,cyl:C}=k
 for(const b of m.solids)if(b.leibung)verglasung(k,b)
 dach(k)
 for(const x of [-.21,24.21]){
  B(x,3.909,8,.41,.183,16.52,kalk,5)
  B(x,7.928,8,.469,.143,16.67,rahmen,6)
 }
 // Lichtstreifen an der Westseite, auch aus der Waldzufahrt erkennbar.
 B(-.523,7.686,6.72,1.338,.245,14.63,eiche,19)
 B(-1.15,7.72,6.72,.094,.236,14.68,rahmen,6)
 B(-.908,7.546,6.72,.113,.04,14.292,licht,12)
 B(12.32,7.679,-.58,13.46,.26,1.33,eiche,19)
 B(12.32,7.531,-.998,13.38,.049,.093,licht,12)
 for(const x of [6.14,11.97,18.52]){
  B(x,3.78,-.96,.163,7.56,.164,rahmen,6)
  B(x,.28,-.96,.36,.56,.36,kalk,2)
 }
 for(const z of [.312,15.636]){
  C(-.221,5.991,z,.113,11.988,.113,rahmen,6)
  for(let i=1;i<6;i++)C(-.221,2*i,z,.145,.05,.145,bronze,6)
 }
 // Das Vordach knickt am Glaskern um. Seine Unterkante bleibt schon
 // durch das geöffnete Waldtor als schmaler warmer Strich sichtbar.
 for(const [x,w] of [[3,5.14],[21.5,4.83]]){
  B(x,7.768,-11.043,w+.63,.217,.702,bronze,19)
  B(x,7.632,-11.357,w+.44,.089,.064,licht,12)
  B(x-w/2-.155,7.768,-5.435,.493,.217,10.889,eiche,19)
  B(x-w/2-.376,7.639,-5.435,.043,.085,10.889,licht,12)
 }
 // Auf die Brüstung gerichtete Leuchten, kein Lichtpunkt im Sichtkorridor.
 for(const x of [.38,8.52,18.59]){
  B(x,6.986,17.948,.345,.214,.33,bronze,6)
  B(x,6.849,17.948,.246,.063,.249,licht,12)
  F(x,4.022,17.871,2.842,3.193,0xffc974,13)
 }
 for(let i=0;i<23;i++)B(-.12+i*.85,7.604,17.265,.096,.135,2.647,eiche,19)
 B(9.5,7.817,18.666,20.18,.388,.14,rahmen,6)
 B(9.5,7.631,18.542,19.692,.047,.041,licht,12)
 B(4.4,7.505,16.012,9.295,.269,.33,bronze,19)
 // Doppelspur und aufgeschobene Glasflügel.
 for(const z of [11.919,12.061]){
  B(4,4.01,z,7.954,.02,.048,rahmen,6)
  B(4,7.116,z,8,.069,.088,rahmen,6)
 }
 B(.68,5.567,11.883,1.08,3.098,.018,0x739da8,8)
 B(1.212,5.557,11.873,.065,3.107,.063,rahmen,6)
 B(1.14,5.05,11.827,.043,.43,.043,0xcca969,6)
 // Gedeckter Tisch mit Keramikteller, Wasserkaraffe und einer abgelegten Serviette.
 const tx=1.62,tz=14.16
 for(const s of [-1,1])for(const r of [-1,1])B(tx+s*.331,4.354,tz+r*.603,.064,.709,.064,rahmen,6)
 for(let i=0;i<7;i++)B(tx+(i-3)*.119,4.736,tz,.112,.068,1.45,eiche,19)
 C(tx,4.795,tz-.29,.309,.044,.309,putz,3)
 C(tx-.17,4.916,tz+.187,.167,.291,.167,0x93dbda,8)
 C(tx-.17,5.101,tz+.187,.092,.084,.092,0xc2dadd,8)
 B(tx+.111,4.788,tz+.302,.244,.033,.349,0x758077,14,0,.21)
 // Kleine Leuchtkante im Verbundglas, justiert auf die tragenden Aluprofile.
 for(let i=0;i<4;i++){
  const x=2.42+(i+.5)*(7.51-2.42)/4
  B(x,7.996,7.12,1.207,.008,.034,0x9fb9b8,6)
  for(const z of [5.32,8.68])for(const u of [-.529,.529])C(x+u,8.002,z,.032,.009,.032,0xc1cecb,6)
 }
 B(4.965,7.748,5.276,5.075,.051,.064,licht,12)
 for(let j=0;j<2;j++){
  const x=19.06+j*4.88
  B(x,10.48,14.97,.11,2.96,.11,rahmen,6)
  B(x,11.694,14.97,.193,.197,.191,basalt,6)
 }
}

// Ortsspezifischer Lichteinfall, im selben Shader wie Regen, Holz und Glas.
// Die Abstände sind Weltmasse. Ein Wechsel der Kamera verschiebt kein Licht.
export function villenlicht(material){
 material.fragmentShader=material.fragmentShader.replace('c*=light;',`
  if(mode!=1.&&mode!=12.&&mode!=13.){
   bool haus=world.x>-.2&&world.x<24.2&&world.z>-.25&&world.z<17.45;
   vec3 ton=vec3(.69,.78,.89);
   if(haus){
    float h=mod(world.y+.05,4.);
    float decke=.7+.3*smoothstep(.0,.63,3.98-h);
    float innen=smoothstep(.0,.75,min(24.-world.x,world.x)+.18);
    vec3 warm=world.y<3.91?vec3(.92,.93,.94):world.y>=11.99?vec3(.97,.97,1.):vec3(1.05,.93,.80);
    ton=mix(ton,warm*decke,innen);
    if(world.y>4.&&world.y<7.92){
     float lampe=1.-smoothstep(.3,2.9,length(world.xz-vec2(3.6,10.)));
     float tv=1.-smoothstep(.4,3.4,length(world.xz-vec2(.55,9.15)));
     ton+=vec3(.28,.155,.056)*lampe+vec3(.1,.169,.37)*tv;
    }
    if(world.y>8.&&world.y<11.91){
     float kegel=1.-smoothstep(.2,2.26,length(world.xz-vec2(18.34,14.21)));
     float lesen=1.-smoothstep(.3,1.86,length(world.xz-vec2(9.17,13.23)));
     float bank=1.-smoothstep(.2,1.56,length(world.xz-vec2(.54,7.58)));
     ton+=vec3(.43,.28,.121)*max(kegel,max(lesen,bank*.81));
    }
   }
   if(world.z>12.&&world.z<21.&&world.y>3.93&&world.y<8.1&&world.x>-.78&&world.x<19.63){
    float streifen=1.-smoothstep(.1,2.5,abs(world.z-17.8));
    ton+=vec3(.32,.16,.015)*streifen;
   }
   if(world.z<1.&&world.z>-10.9&&world.x>0.&&world.x<24.){
    float tritt=1.-smoothstep(.1,2.7,abs(world.z+1.));
    ton+=vec3(.28,.143,.05)*tritt;
   }
   c*=ton;
  }
  c*=light;`).replace('float fog=smoothstep(10.,82.,d);',`
  float fog=smoothstep(10.,82.,d);
  if(world.z>75.){
   if(mode==20.)fog*=.46+.54*smoothstep(145.,205.,d);
   else if(mode==12.)fog*=.32+.68*smoothstep(136.,184.,d);
  }`)
}
