// Atelier und Montagepunkte in Millimetern. Die Laufachse zeigt nach -Z.
// Fundstücke und Waffen der anderen Überlebenden haben dieselben Konturen wie die Nahansicht.
;(() => {
  'use strict'
  const L=globalThis.L4
  const {Batch,T,sides,PI,vector,ramp,pulse,clamp}=L.art
  const black=0x151b20, oxide=0x283039, rubber=0x262b2e, parker=0x424b51, steel=0x637079,
    nick=0x8a928f, chrome=0xb9b7ac, ash=0x585448, brass=0xd6a657, copper=0xb95e33,
    walnut=0x844828, rose=0xaf6038, bark=0x4a2d20, white=0xf1e6c7, mint=0xb5f49b
  const lengths=L.art.lengths={pistol:.179,dual:.179,uzi:.285,pump:.795,m16:.705,auto:.76,mini:.725,turret:.864}
  // Radialer Fächer und Vorwärtsstrahl in mm. Der kürzere Kern und das
  // auslaufende Licht haben getrennte Zeiten, unabhängig von der Bildrate.
  const ignition=L.art.ignition={
    pistol:{width:49,reach:95, jets:5,core:.048,glow:.101,light:.36,color:0xff9842},
    uzi:   {width:52,reach:116,jets:4,core:.042,glow:.079,light:.32,color:0xffb553},
    m16:   {width:78,reach:268,jets:5,core:.051,glow:.089,light:.52,color:0xff8d32},
    mini:  {width:82,reach:225,jets:6,core:.059,glow:.115,light:.57,color:0xff9344},
    pump:  {width:133,reach:169,jets:11,core:.078,glow:.166,light:.82,color:0xff7128},
    auto:  {width:108,reach:193,jets:8,core:.066,glow:.136,light:.68,color:0xff862b},
    turret:{width:96,reach:244,jets:6,core:.047,glow:.092,light:.58,color:0xffa23a}
  }
  ignition.dual=ignition.pistol
  const shellGun=k=>k==='auto'||k==='pump'
  const underbarrel={pistol:-42,uzi:-131,pump:-341,m16:-337,auto:-352,mini:-309,turret:-140}
  function metal(bank) {
    return bank.material('gunmetal',()=>{
      const m=new T.MeshPhongMaterial({vertexColors:true,specular:0x424b51,shininess:51})
      m.onBeforeCompile=shader=>{
        shader.vertexShader='varying vec3 die;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ndie=position;')
        shader.fragmentShader='varying vec3 die;\n'+shader.fragmentShader
          .replace('#include <color_fragment>',`
            #include <color_fragment>
            vec3 cell=fract(die*.1681);
            cell+=dot(cell,cell.zxy+37.31);
            float pit=fract((cell.x+cell.z)*cell.y);
            vec3 eye=normalize(vViewPosition);
            float wood=smoothstep(.039,.189,diffuseColor.r-diffuseColor.b);
            float ripple=sin(1.3*die.y+.15*die.z+.48*die.x+1.8*sin(.063*die.z-.041*die.y));
            float scratches=smoothstep(.975,1.,sin(2.11*die.y+.086*die.z+1.2*die.x+pit*.35));
            float polish=smoothstep(.64,.99,abs(dot(eye,normalize(vec3(-.25,.28,1.)))));
            diffuseColor.rgb*=.85+pit*.25+wood*(ripple*.18+.085*sin(ripple*7.6));
            diffuseColor.rgb+=vec3(.032,.029,.025)*scratches*(1.-wood)*pit*(.2+.8*polish);`)
          .replace('#include <opaque_fragment>',`
            vec3 V=normalize(vViewPosition);
            vec3 N=normalize(normal);
            float fres=pow(1.-abs(dot(N,V)),3.);
            vec3 R=reflect(-V,N);
            float band=pow(max(0.,dot(R,normalize(vec3(-.5,.85,.14)))),7.);
            float edge=pow(max(0.,dot(R,normalize(vec3(.75,.34,-.62)))),18.);
            outgoingLight+=vec3(.17,.202,.239)*(fres*.79+band*.78+edge*.65)*(1.-.84*wood);
            #include <opaque_fragment>`)
      }
      return m
    })
  }
  function polymer(bank) {
    return bank.material('glove',()=>{
      const m=new T.MeshPhongMaterial({vertexColors:true,specular:0x181a1c,shininess:15})
      m.onBeforeCompile=shader=>{
        shader.vertexShader='varying vec3 stitch;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nstitch=position;')
        shader.fragmentShader='varying vec3 stitch;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
          #include <color_fragment>
          vec3 a=stitch;
          float grain=sin(dot(a,vec3(1.8,3.14,.5)))*sin(dot(a,vec3(2.84,-2.61,2.49)));
          diffuseColor.rgb*=.93+.09*grain+.075*sin(.27*a.z+.048*a.x+sin(.14*a.y));`)
      }
      return m
    })
  }
  function shell(b,x,y,z) {
    b.tube(0xa6291a,x,y,z,9.53,61)
    b.tube(brass,x,y,z+27,9.65,13)
    b.tube(chrome,x,y,z+34,10.8,2)
    b.tube(brass,x,y,z+35.5,4,1.2)
    b.tube(black,x,y,z+36,1.2,1)
  }
  function sights(b,y,z,tip,width,detail) {
    b.bevel(oxide,0,y,z,width,7,15)
    for(const s of sides) {
      b.box(parker,s*(width*.5-3),y+6,z,6,9,12)
      if(detail)b.tube(mint,s*(width*.5-3),y+6,z+6,1.22,1)
    }
    b.bevel(oxide,0,y+2,tip,4,13,11)
    if(detail)b.tube(mint,0,y+6,tip+5.5,1.6,1)
  }
  function muzzle(b,z,r,detail){
    b.tube(oxide,0,0,z+23,r,46)
    b.tube(black,0,0,z-.5,r*.72,2)
    if(detail) {
      b.torus(steel,0,0,z,r*.89,1)
      for(let i=0;i<4;i++) b.tube(i===3?steel:parker,0,0,z+7+i*9,r+.8,3)
      for(const s of sides)for(let i=0;i<3;i++)b.box(black,s*r,0,z+9+i*11,2,8,6)
    }
  }
  function trigger(b,detail) {
    b.link(parker,0,-28,-54,0,-57,-46,3.3)
    b.link(parker,0,-57,-46,0,-57,-9,3.3)
    b.link(black,0,-27,-37,0,-46,-33,3.3,2.6)
    if(detail)b.link(steel,0,-46,-33,0,-51,-37,2.6,1.3)
  }
  function grip(b,k,c,detail) {
    const pistol=k==='pistol'
    b.loft(black,[[-135,16,26,27],[-118,16,25,23],[-57,15,23,6],[-22,15,24,-1]],12,true)
    b.loft(c,[[-126,16.9,22,24],[-110,17.2,21,20],[-53,16.4,19,5],[-46,15.8,20,3]],12,true)
    if(detail)for(const s of sides) {
      for(let i=0;i<12;i++) b.box(pistol?bark:oxide,s*16.3,-57-5.3*i,6+1.41*i,2,1.5,32,.03)
      for(const i of [0,1])b.rivet(steel,s*17,-58-i*55,6+i*15,2.5,2)
    }
  }
  function butt(b,k,detail){
    const timber=k==='pump'||k==='mini', c=timber?walnut:rubber
    b.hull(c,[[31,-11,39,42],[71,-29,34,48],[110,-49,34,50],[152,-39,46,74],[224,-37,47,94],[308,-51,44,118]])
    b.bevel(black,0,-51,315,44,118,16)
    if(detail) {
      b.hull(timber?rose:oxide,[[71,-21,35,29],[98,-41,36,30],[126,-38,41,38]])
      b.rivet(nick,0,-33,97,3.5,39)
    }
  }
  function magazine(b,k,detail) {
    if(k==='pistol'||k==='uzi'){
      const x=k==='uzi'?66:0
      b.loft(steel,[[-132-x,13,19,26+x*.18],[-41,12,18,5]],10,true)
      b.bevel(black,0,-135-x,28+x*.18,34,9,49)
      if(detail)for(let j=0;j<7;j++)b.rivet(black,0,-56-j*11,8+j*2.3,1.8,27)
    }else{
      const small=k==='mini', last=small?-110:-179
      b.loft(oxide,[[last,15,34,small?-105:-123],[last+29,15,36,small?-105:-113],[-63,15,37,-100],[-17,15,37,-97]],12,true)
      b.bevel(steel,0,last,small?-105:-123,32,6,71)
      if(detail) for(const side of sides)for(let i=0;i<3;i++) {
        b.box(parker,side*15.2,-74,-118+i*18,1.3,55,9,-.057)
        if(!small)b.box(parker,side*15.2,-137,-128+i*18,1.2,72,9,.27)
      }
    }
  }
  function ironwork(b,k,detail) {
    if(k==='pistol'){
      b.hull(parker,[[-161,-13,24,14],[-89,-15,26,21],[-49,-18,30,25],[11,-19,29,26],[44,-13,21,13]])
      b.tube(steel,0,0,-99,8,161)
      grip(b,k,walnut,detail);trigger(b,detail)
      b.rivet(nick,0,-23,-35,3.6,33)
      b.link(steel,0,-8,23,0,10,42,5.2)
      b.rivet(parker,0,11,42,6.9,11)
      if(detail){
        b.rivet(black,0,11,42,3.3,12)
        b.box(parker,-16,-17,-13,3.8,4,36)
        b.box(steel,-17,-16,15,3,6,17,-.27)
        b.rivet(black,0,-39,-11,3,32)
        b.torus(oxide,0,0,-179,7.1,1.9)
      }
      return
    }
    if(k==='turret'){
      b.tube(oxide,0,0,-61,97,268,97,20)
      b.tube(parker,0,0,-123,105,149,102,20)
      b.tube(black,0,0,77,86,19)
      b.tube(steel,0,0,89,43,8)
      b.bevel(black,0,37,114,178,42,62)
      for(const s of sides){
        b.cyl(rubber,s*106,8,125,19,146)
        b.cyl(steel,s*106,80,125,21,15)
        b.cyl(0xab3021,s*106,91,125,13,12)
        b.bevel(oxide,s*103,0,-61,42,86,152)
        for(let i=0;i<5;i++)b.box(steel,s*112,0,-101+i*20,32,72,5)
      }
      b.bevel(black,0,102,-67,49,15,117)
      b.torus(parker,0,145,-123,34,5)
      b.box(steel,0,135,-123,2,51,3)
      b.box(steel,0,145,-123,62,2,3)
      for(let i=0;i<13;i++)b.tube(i%2?brass:copper,-114-i*16,-47-i*i*.89,-91,7.8,81)
      return
    }
    trigger(b,detail)
    if(k==='uzi') {
      grip(b,k,rubber,detail)
      b.bevel(parker,0,-1,-69,50,59,281)
      b.bevel(oxide,0,30,-69,52,9,273)
      b.bevel(steel,0,-11,74,45,36,11)
      if(detail){
        b.bevel(black,0,-11,80,39,30,3)
        b.bevel(oxide,0,-11,82,35,26,3)
        b.tube(black,0,-11,84,8,2)
        b.tube(steel,0,-11,85,6,2)
        b.box(black,0,-11,86,9,1.6,1,0,0,-.48)
        for(const s of sides)b.box(nick,s*15,-11,84,1.2,18,1)
      }
      b.bevel(black,0,-34,-144,57,34,116)
      b.tube(black,0,0,-241,12.5,82)
      b.tube(steel,0,0,-219,20,22)
      b.tube(parker,0,0,-282,13.4,7)
      sights(b,39,48,-193,33,detail)
      b.box(black,0,34,-61,13,2,125)
      for(const s of sides){
        b.bevel(oxide,s*19,38,49,4.5,31,36)
        b.bevel(parker,s*19,37,-191,4.5,27,29)
        b.rivet(steel,s*23.5,38,52,5,6)
        b.link(black,s*22,-20,66,s*35,-47,149,7)
        b.link(parker,s*35,-47,149,s*24,-52,-32,6)
        b.box(oxide,s*28,-31,0,4,9,83)
        if(detail){
          for(let j=0;j<9;j++)b.bevel(rubber,s*25,-33,-99-j*11,11,37,6)
          for(const z of [-152,-130,-32,12,53])b.rivet(nick,s*25,6,z,3.6,3,8)
          b.box(steel,s*25,15,-48,1.8,2,207)
        }
      }
      b.rivet(parker,0,-43,146,8,82)
      b.bevel(oxide,-25,-26,-15,9,13,52)
      b.bevel(copper,-31,-24,-22,4,8,16)
      return
    }
    butt(b,k,detail)
    if(k==='m16') {
      grip(b,k,rubber,detail)
      b.hull(parker,[[-198,-8,38,45],[-132,-11,42,57],[-55,-16,42,66],[-38,-7,42,48],[42,-5,40,44]])
      b.tube(oxide,0,6,-78,18,231)
      b.bevel(oxide,0,-44,-99,41,29,83)
      b.bevel(steel,0,22,-65,42,8,189)
      b.bevel(black,0,65,-69,27,14,174)
      b.link(oxide,0,21,23,0,62,5,12)
      b.link(parker,0,19,-169,0,65,-145,11)
      b.bevel(parker,0,68,-4,30,13,36)
      b.torus(black,0,83,-4,7.5,3)
      b.rivet(steel,0,62,-13,11,44)
      b.tube(black,0,0,-437,9.6,479)
      b.tube(rubber,0,0,-352,30,310,23,16)
      for(let j=0;j<16;j++) b.tube(j%3?oxide:0x333a3b,0,0,-218-j*18,31-j*.46,9,31-j*.46,16)
      b.tube(steel,0,0,-198,33,19)
      b.tube(oxide,0,0,-515,27,17)
      b.link(oxide,0,7,-511,0,64,-572,6.5)
      b.link(parker,0,0,-574,0,64,-572,6.5)
      b.box(black,0,69,-572,22,11,21)
      b.box(steel,0,80,-572,3,16,3)
      muzzle(b,-705,13,detail)
      for(const s of sides){
        b.box(oxide,s*9,78,-572,4,24,11)
        b.rivet(steel,s*23,-21,-18,7.1,5)
        if(detail) {
          b.box(black,s*21,-4,-91,4,14,91)
          b.box(steel,s*21,-3,-114,5,7,38)
          for(let j=0;j<4;j++)b.rivet(nick,s*21,-25,-65-j*21,2.3,3)
          b.rivet(black,s*23,62,-13,7,6)
          b.rivet(nick,s*26,62,-13,3,1)
        }
      }
      b.bevel(black,0,23,37,74,11,16)
      b.link(steel,21,3,-29,35,4,7,9)
      if(detail) {
        // Stellrad am Traggriff und Kanten der Ladehebelklinke.
        b.rivet(black,-24,62,-13,10,6)
        b.rivet(steel,-28,62,-13,5,2)
        for(let j=0;j<10;j++){
          const a=j*PI/5
          b.rivet(parker,-27,62+8*Math.sin(a),-13+8*Math.cos(a),1.6,3,6)
        }
        b.bevel(steel,-28,25,42,22,4,9)
        for(let j=0;j<4;j++)b.box(oxide,-35+j*5,24,47,2,6,2)
      }
      return
    }
    const auto=k==='auto',mini=k==='mini', length=lengths[k]*1000
    b.hull(auto?parker:oxide,[[-222,-8,37,48],[-160,-8,42,56],[7,-8,42,56],[45,-12,40,41],[74,-24,38,32]])
    b.tube(steel,0,0,-length*.56,12.5,length*.86)
    b.tube(black,0,0,-length+2,9.8,7)
    b.torus(steel,0,0,-length,11,1.4)
    b.bevel(black,15,1,-97,18,24,93)
    for(const s of sides){
      for(const z of [-26,-183])b.rivet(steel,s*21,-15,z,3.8,4)
      if(detail) {
        b.box(nick,s*20,7,-75,1.3,1.1,144)
        b.rivet(black,s*22,-15,-26,1.7,4)
      }
    }
    if(mini) {
      b.hull(walnut,[[-489,-12,31,26],[-422,-14,46,37],[-221,-18,52,46],[-168,-24,51,34],[-14,-26,49,31],[56,-23,38,46],[116,-33,39,51]])
      b.tube(bark,0,2,-308,22,186)
      b.tube(black,0,0,-468,22,21)
      b.tube(oxide,0,0,-658,13,102)
      muzzle(b,-725,13,detail)
      for(const z of [-169,-17]) {
        b.bevel(black,0,32,z,38,26,28)
        b.torus(steel,0,61,z,21,5)
        b.rivet(parker,0,41,z,5.5,52)
      }
      // Vier Tubusabschnitte, zwei Rändelringe, Verstelltürme und getöntes Glas.
      b.tube(oxide,0,61,-116,20,336,20,24)
      b.tube(black,0,61,-261,22,59,35,24)
      b.tube(parker,0,61,-302,35,39,35,24)
      b.tube(black,0,61,41,32,71,22,24)
      b.tube(steel,0,61,78,34,11,34,24)
      b.tube(black,0,61,85,31,6,31,24)
      b.tube(0x223f4e,0,61,89,26,2,26,26)
      b.torus(0x6191a3,0,61,90,24,1.15)
      b.orb(0x80b0bb,-8,72,90,8,2,1,0,0,.37)
      b.cyl(parker,0,91,-87,14,29)
      b.rivet(oxide,-24,61,-87,14,31)
      for(let j=0;j<4;j++) {
        b.cyl(j===0?brass:steel,0,90+j*4,-87,14.5,2)
        b.tube(j===1?brass:oxide,0,61,50+j*7,33,3,33,24)
      }
    } else {
      b.tube(oxide,0,-27,-437,13,auto?543:467)
      b.tube(parker,0,-27,auto?-713:-665,15,27)
      b.bevel(black,0,-32,-98,29,7,87)
      b.bevel(steel,0,-36,-97,19,6,62)
      b.tube(oxide,0,0,-249,14,122)
      b.bevel(oxide,0,12,-length+24,11,12,27)
      b.tube(0xff8741,0,18,-length+31,2.8,18)
      if(auto) {
        grip(b,k,rubber,detail)
        b.bevel(black,0,22,-87,26,7,183)
        for(let j=0;j<15;j++)b.box(parker,0,27,-168+j*11,27,5,6)
        b.torus(black,0,38,3,8,3)
        b.tube(oxide,0,0,-721,14,59)
        for(const s of sides)b.bevel(oxide,s*13,32,5,5,32,32)
        b.bevel(oxide,0,26,-708,5,27,13)
        b.tube(mint,0,37,-707,1.5,13)
      } else {
        b.box(parker,0,13,-461,6,4,561)
        for(let j=0;j<8;j++)b.box(oxide,0,10,-237-j*68,6,9,22)
        for(let j=0;j<4;j++) {
          b.cyl(j%2?0x91362b:0x85362d,-28,-7,-64-j*23,10,54)
          b.cyl(brass,-28,15,-64-j*23,10.1,11)
          if(detail){
            b.cyl(nick,-28,21,-64-j*23,10.7,1.4)
            b.cyl(bark,-28,22,-64-j*23,4.1,1)
            b.cyl(brass,-28,22.8,-64-j*23,3.1,1)
            b.cyl(oxide,-28,-12,-64-j*23,10.6,13)
          }
        }
        b.box(black,-35,-9,-98,9,15,103)
      }
    }
  }


  function moving(b,k,detail) {
    if(k==='pistol'){
      b.hull(steel,[[-173,3,25,21],[-168,3,29,25],[-32,3,29,25],[26,3,28,24],[30,1,24,19]])
      b.bevel(oxide,0,14,-77,21,3,193)
      b.bevel(black,6,11,-58,18,11,47)
      b.tube(steel,6,8,-56,7.2,39)
      sights(b,18,13,-160,22,detail)
      if(detail)for(const s of sides){
        for(let i=0;i<10;i++)b.box(oxide,s*14.5,3,21-i*3.4,1.2,17,1.5,.23)
        b.box(nick,s*13.5,12,-92,1,1.4,145)
      }
    } else if(k==='uzi'){
      b.bevel(black,0,39,-36,19,15,29)
      b.rivet(oxide,0,46,-36,9.3,39)
      b.rivet(steel,0,46,-36,4.3,42)
      b.bevel(steel,25,2,-82,5,24,57)
    } else if(k==='turret'){
      for(let j=0;j<6;j++){
        const angle=PI*j/3, x=57*Math.sin(angle),y=57*Math.cos(angle)
        b.tube(parker,x,y,-517,15,690)
        b.tube(steel,x,y,-834,19,61)
        b.tube(black,x,y,-864,12,3)
      }
      for(const z of [-242,-431,-783]) {
        b.tube(oxide,0,0,z,83,39,83,18)
        b.tube(steel,0,0,z+14,84,4,84,18)
      }
    } else {
      b.bevel(nick,22,1,-97,8,18,82)
      b.rivet(steel,31,1,-73,6,27)
      b.rivet(oxide,47,1,-73,9,12)
      if(k==='m16')b.bevel(black,0,24,39,69,9,13)
    }
  }
  function foregrip(b,k) {
    const wood=k==='pump'
    b.hull(wood?walnut:rubber,[[-461,-17,39,36],[-451,-16,50,58],[-259,-16,53,62],[-232,-16,44,48]])
    for(let j=0;j<14;j++){
      const z=-429+j*12
      b.box(wood?bark:oxide,0,-46,z,41,3,5)
      for(const s of sides)b.box(wood?bark:oxide,s*25,-19,z,3,37,5)
    }
    if(wood) for(const s of sides){
      b.box(rose,s*24,3,-342,2.4,3,208)
      b.link(bark,s*24,0,-449,s*25,0,-260,1.4)
      for(const z of [-446,-269])b.rivet(bark,s*25,-18,z,4,3,8)
    }
  }

  function supplies(b,k) {
    if(k==='kit'){
      b.bevel(0xba2821,0,0,0,238,184,92,.12)
      b.bevel(0x8f211a,0,0,47,222,159,19)
      for(const s of sides){
        b.box(black,s*87,0,0,15,186,105)
        b.box(steel,s*87,8,55,21,39,7)
        b.box(white,0,0,s*57,93,26,4)
        b.box(white,0,0,s*57,26,93,4)
        b.box(black,s*41,101,0,11,38,29)
      }
      b.box(black,0,121,0,93,11,29)
    }else if(k==='pills') {
      b.cyl(0xbf5a21,0,-9,0,34,117,34,0,0,0,16)
      b.cyl(white,0,-8,0,35,74,35,0,0,0,16)
      b.cyl(white,0,55,0,38,21,38,0,0,0,16)
      b.cyl(0x286369,0,14,0,35.8,16,35.8,0,0,0,16)
      for(let i=0;i<4;i++)b.box(black,0,-5-i*8,35,29-i*3,2,1)
    }else if(k==='molotov'){
      b.loft(0x344925,[[-137,36,36],[-132,41,41],[43,41,41],[82,17,17],[147,16,16]],16)
      b.cyl(0xbaa777,0,-32,0,42,97,42,0,0,0,16)
      b.cyl(0x9c3620,0,-7,0,43,26,43,0,0,0,16)
      b.cyl(0x849745,0,139,0,20,19)
      b.link(white,0,138,0,8,170,0,13,15)
      b.link(white,8,170,0,-46,190,-16,15,9)
      b.orb(0xff9b41,-46,194,-16,11,21,10,-.26,0,.24)
    }else if(k==='pipe'){
      b.cyl(steel,0,0,0,28,224)
      for(const s of sides) {
        b.cyl(parker,0,s*103,0,35,32)
        b.cyl(black,0,s*43,0,32,24)
      }
      b.bevel(black,-25,25,14,41,75,34)
      b.box(0xe34724,-26,38,32,28,24,5)
      b.torus(copper,0,100,0,41,3.5)
      b.cyl(0xb72921,0,123,0,12,17)
    }else if(k==='ammo') {
      b.bevel(0x465247,0,117,0,434,218,254)
      b.bevel(0x69714d,0,237,0,451,41,268)
      b.bevel(0x3d493a,0,260,0,396,11,213)
      for(const s of sides){
        b.box(steel,s*142,202,132,33,74,14)
        b.box(black,s*142,218,141,17,12,9)
      }
      for(let i=0;i<10;i++) {
        b.tube(brass,-147+i*24,278,4,9,124)
        b.tube(copper,-147+i*24,278,-74,8,37,1)
      }
      b.box(0xe3cb82,0,122,130,153,42,7)
      for(let i=0;i<7;i++)b.box(black,-56+i*18,122,136,7,27,4)
    }else if(k==='gas'||k==='extinguisher'){
      const gas=k==='gas',r=gas?147:85
      b.loft(gas?0xd68a39:0xbd211b,[[8,r*.8,r*.8],[22,r,r],[462,r,r],[495,r*.84,r*.84],[523,r*.37,r*.37]],16)
      for(const y of [48,429])b.cyl(gas?parker:oxide,0,y,0,r+3,19)
      b.cyl(white,0,269,0,r+1.5,188,r+1.5,0,0,0,16)
      b.cyl(steel,0,531,0,31,82)
      b.box(black,0,574,0,155,23,48)
      if(gas)b.torus(oxide,0,574,0,97,13,PI/2)
      else{
        b.link(black,-49,547,0,-113,475,0,16)
        b.link(black,-113,475,0,-118,160,0,16)
        b.cyl(black,-118,149,0,19,93,33)
      }
    }else if(k==='fuel'){
      b.loft(0xa82b20,[[0,155,86],[22,174,93],[343,174,93],[392,116,86,0,-37]],12,true)
      b.cyl(black,117,393,0,46,37,46,0,0,-.39)
      b.bevel(0xb43625,-52,455,0,184,41,70)
      for(const s of sides) {
        b.box(0xb43625,-52+s*73,419,0,32,87,66)
        b.box(0xc8412b,0,183,93,24,347,13,0,0,s*.79)
      }
    }else if(k==='rescue') {
      b.bevel(0x316457,0,798,0,826,1596,328)
      b.bevel(0x204137,0,794,162,729,1497,46)
      b.box(white,0,1134,190,312,94,19)
      b.box(white,0,1134,190,94,312,19)
      b.bevel(steel,-254,765,235,51,239,88)
      for(let j=0;j<5;j++)b.box(black,0,193+j*41,188,434,22,12)
    }else if(k==='alarm'){
      b.bevel(black,0,1442,0,207,36,117)
      b.cyl(0xef6724,0,1500,0,72,87,89)
      b.cyl(0xffdeb5,0,1507,0,77,13,80)
    }else if(k==='rock') {
      b.add(new T.DodecahedronGeometry(1),0x6b6863,0,0,0,269,214,312)
      b.link(oxide,-17,-217,16,128,294,-98,16)
      b.link(oxide,-118,-120,-69,-229,136,162,14)
    }
  }

  function prop(bank,k) {
    const type=k==='dual'?'pistol':k
    const mesh=bank.mesh('prop:'+type,metal(bank),b=>{
      if(!lengths[type])return supplies(b,type)
      ironwork(b,type,false);moving(b,type,false)
      if(shellGun(type))foregrip(b,type)
      else if(type!=='turret')magazine(b,type,false)
    })
    mesh.scale.setScalar(.001)
    return mesh
  }
  function flash(bank,k) {
    const f=ignition[k]||ignition.pistol
    const m=bank.material('flash',()=>new T.MeshBasicMaterial({
      vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false
    }))
    const mesh=bank.mesh('flash:'+k,m,b=>{
      b.orb(0xfff6ca,0,0,-.23,.24,.24,.29)
      b.link(0xffdb84,0,0,-.08,0,0,-1,.19,.009,7)
      for(let i=0;i<f.jets;i++){
        const angle=2*PI*i/f.jets+.13*Math.sin(i*3.76)
        const r=i%2?.59+.11*Math.sin(i*2.7):.87+.13*Math.cos(i*4.26)
        const x=r*Math.sin(angle),y=r*Math.cos(angle),z=-.27-.09*(i%4)
        b.link(f.color,0,0,-.08,x,y,z,shellGun(k)?.18:.13,.004,5)
        if(i%2===0)b.link(0xffcb64,0,0,-.05,x*.55,y*.55,z*.79,.08,.006,5)
      }
    })
    mesh.name='flash'
    return mesh
  }

  // Rechte Hand um den Griff, linke Hand quer unter dem Vorderschaft.
  function glove(b,side,hero,cradle) {
    const cat=hero===3, pad=cat?steel:0x3c413f, seaming=cat?brass:0x66675b
    b.link(rubber,side*31,-36,72,side*23,-16,37,47,41,12)
    b.link(seaming,side*26,-27,53,side*25,-24,48,43,43,12)
    b.orb(rubber,side*20,-1,7,37,48,46,-.35,0,side*.14,12)
    b.orb(pad,side*44,4,9,17,38,35,-.32,.08,0,10)
    // Umbug und Verstärkung am Daumenballen. Die Naht folgt der Hand
    // auch beim Repetieren und beim Wechsel zum Magazin.
    b.link(black,side*50,-18,20,side*53,21,-1,9,8,9)
    b.link(pad,side*52,-17,19,side*55,20,-2,8,7,9)
    for(let i=0;i<5;i++)b.link(seaming,side*60,-14+i*7,16-i*4,side*60,-11+i*7,14-i*4,.92,.92,5)
    for(let i=0;i<4;i++) {
      const y=28-i*18,z=-13+i*3
      if(cradle) {
        const at=-24+i*17
        b.link(pad,side*36,-9,at,-side*22,-6,at,11,9,8)
        b.link(rubber,-side*22,-6,at,-side*29,23,at-5,9,7,8)
        b.orb(seaming,side*27,-13,at,8,7,8)
      }else{
        b.link(pad,side*34,y+3,z+11,side*21,y,z-19,11,10,9)
        b.link(rubber,side*21,y,z-19,-side*(i?16:6),y-4,z-(i?22:41),10,8,9)
        b.orb(cat?steel:pad,side*35,y,z-2,10,10,13)
        b.box(seaming,side*44,y,z,2.5,4,11)
      }
    }
    b.link(pad,side*14,18,29,-side*20,29,7,15,13)
    b.link(rubber,-side*20,29,7,-side*23,36,-22,13,11)
    if(cat){
      b.rivet(black,side*47,0,36,26,18)
      b.rivet(steel,side*59,0,36,17,7)
      b.rivet(brass,side*63,0,36,8,3)
      for(let i=0;i<3;i++)b.link(steel,side*(35+i*12),-31,66+i*23,side*(39+i*12),-33,76+i*23,53,53)
    }
  }


  function held(bank,k,hero,side=1,dual=false) {
    const mount=new T.Group(),model=new T.Group(),close=metal(bank)
    mount.add(model);model.scale.setScalar(.001)
    const part=(key,build,mat=close,parent=model)=>{
      const o=bank.mesh('fp:'+key,mat,build);parent.add(o);return o
    }
    const gun=!!lengths[k], shells=shellGun(k), turret=k==='turret'
    const shot=k==='pistol', prefix=hero+':'+side
    part(k,b=>gun?ironwork(b,k,true):supplies(b,k))
    const bolt=gun&&part('action:'+k,b=>moving(b,k,true))
    const mag=gun&&!shells&&!turret&&part('mag:'+k,b=>magazine(b,k,true))
    const fresh=mag&&mag.clone()
    if(fresh){fresh.userData.replacement=true;model.add(fresh)}
    const slide=shells&&part('slide:'+k,b=>foregrip(b,k))
    const single=shells&&part('round',b=>shell(b,0,0,0))
    const right=part('grasp:'+prefix,b=>glove(b,side,hero,false),polymer(bank))
    const left=!dual&&(gun||k==='kit')&&part('carry:'+prefix,b=>glove(b,-1,hero,!turret),polymer(bank))
    const bandage=k==='kit'&&part('bandage',b=>{
      b.cyl(white,0,0,0,29,69,29,0,0,0,16)
      for(const y of [-27,-17,-5,11,21,30])b.cyl(0xdad4bc,0,y,0,30,2)
      b.cyl(ash,0,35,0,13,2)
    },polymer(bank))
    if(!gun)right.position.set(k==='pipe'?9:17,-59,0)
    else if(turret)right.position.set(106,7,129)
    else right.position.set(side*4,-77,k==='mini'||k==='pump'?73:13)
    // Die Handschuhe bleiben bei Schaft und Magazin. Der Ärmel geht vom
    // mitbewegten Handgelenk zum Ellbogen ausserhalb des Bildausschnitts.
    const axis=vector(0,0,1), line=vector(0,0,0), inv=new T.Quaternion()
    function sleeve(hand,sign,parent=model) {
      const end=vector(sign*.261,-.451,-.024)
      const cloth=part('sleeve:'+hero,b=>{
        const fabric=[0x70462e,0x28313a,0x8e3429,parker][hero]
        b.loft(fabric,[[-11,41,41],[7,46,45],[11,48,47],[19,46,44],[34,47,48],
          [38,48,49],[42,47,47],[76,52,54],[88,56,55],[96,53,54],
          [109,56,55],[179,66,65],[253,71,72],[291,69,69]],16,false,'z')
        b.loft(black,[[-7,48,48],[7,50,50],[13,50,50]],16,false,'z')
        b.loft(ash,[[15,48,48],[18,48,48]],16,false,'z')
        b.loft(hero===2?white:rubber,[[64,54,56],[79,55,57]],16,false,'z')
        if(hero===3) {
          b.tube(steel,0,0,55,53,45,49,16)
          for(let i=0;i<4;i++)b.tube(i===1?brass:oxide,0,0,39+i*9,54,4)
        }
        for(const s of sides)b.link(hero===3?steel:ash,s*4,46,25,s*4,61,170,.85,1.3,5)
      },polymer(bank),parent)
      return ()=>{
        cloth.position.set(31*sign,-36,61).applyQuaternion(hand.quaternion).add(hand.position)
        inv.copy(mount.quaternion).invert()
        line.subVectors(end,mount.position).applyQuaternion(inv).multiplyScalar(1000).sub(cloth.position)
        cloth.scale.z=line.length()/283
        cloth.quaternion.setFromUnitVectors(axis,line.normalize())
      }
    }
    const alignRight=sleeve(right,side),alignLeft=left&&sleeve(left,-1)
    // Dasselbe Paar freie Hände für alle Plätze. Die ausgewählte Waffe
    // bleibt montiert, damit sie beim Loslassen sofort wieder bereit ist.
    let rescue
    function bareHands(){
      const rig=new T.Group()
      mount.add(rig);rig.scale.setScalar(.001)
      const hands=sides.map(sign=>{
        const hand=part('grasp:'+hero+':'+sign,b=>glove(b,sign,hero,false),polymer(bank),rig)
        return {hand,align:sleeve(hand,sign,rig)}
      })
      return {rig,hands}
    }
    function assist(f,motion,portrait){
      if(!rescue)rescue=bareHands()
      rescue.rig.visible=true
      const reach=motion?ramp(f,0,.16):1,brace=motion?ramp(f,.1,.27):1
      const pull=motion?ramp(f,2/3,.97):0
      mount.position.set(0,hero===3?.016:0,-portrait*.116)
      mount.rotation.set(0,0,0)
      const [support,grip]=rescue.hands
      grip.hand.position.set(151-87*reach,-218+69*reach+62*pull,-305-159*reach+98*pull)
      grip.hand.rotation.set(-.42+.4*pull,.29,-.75+.23*pull)
      support.hand.position.set(-171+106*brace,-236+69*brace+48*pull,-332-68*brace+47*pull)
      support.hand.rotation.set(-.14,-.26,.86-.18*pull)
      grip.align();support.align()
    }
    const profile=ignition[k]
    const blast=flash(bank,k)
    blast.position.z=-(lengths[k]||0)*1000;model.add(blast)
    const port=new T.Object3D()
    port.position.set(24,7,shot?-56:turret?-16:-92)
    model.add(port)
    const origin=vector(0,0,0)
    // Ein echter Schuss startet den mechanischen Zyklus genau einer Waffe.
    // Der Winkel der Weltkamera bleibt davon unabhängig. Auf der Waffenkamera
    // federn Schaft, Verschluss und Hand mit unterschiedlicher Trägheit zurück.
    const cycle={pistol:.106,uzi:.072,m16:.082,auto:.126,mini:.129,pump:.49}[k]||.094
    const returnTime={pistol:.17,uzi:.104,m16:.119,auto:.212,mini:.19,pump:.29,turret:.078}[k]||.12
    const strength={pistol:1.26,uzi:.73,m16:.98,auto:1.45,mini:1.28,pump:1.73,turret:.43}[k]||0
    let elapsed=9, spin=0, lift=0, ready=0, lastReload=0, returning=0, priorTurn=0
    const fromHand=vector(0,0,0),fromRot=new T.Euler()
    function pose(p,time,dt,phase,sway,aspect,shotAge,motion=true) {
      elapsed=shotAge==null?elapsed+dt:shotAge
      if(shotAge!=null)blast.rotation.z=((p.shots||0)*2.39996+side*.58)%(2*PI)
      lift=Math.min(1,lift+dt*6.7)
      const wind=motion?1-ramp(lift,0,1):0, off=turret?0:wind*.158
      const progress=p.reload||0
      const alpha=dual?clamp(2*progress-(side===1?0:1)):progress
      const angle=shells?1.11:k==='mini'?.94:k==='uzi'?.87:shot?.82:.966
      if(shells&&lastReload>0&&!progress){
        fromHand.copy(left.position)
        fromRot.copy(left.rotation)
        priorTurn=ready
        returning=1
      }
      lastReload=progress
      if(progress)returning=0
      // Kein Zurückschnappen bei Abbruch. Der Winkel bleibt beim unmittelbar
      // folgenden Einschub erhöht. Die Patrone selbst folgt nur dem Spielstand.
      const unwind=returning?ramp(returning,0,1):0
      returning=Math.max(0,returning-dt*(elapsed<.1?13:8))
      if(shells)ready=progress?Math.max(ready,ramp(alpha,0,.26)):priorTurn*unwind
      else ready=pulse(alpha,0,.22,.78,1)
      const reload=ready, grip=shells?pulse(alpha,0,.22,.81,1):pulse(alpha,.09,.3,.69,.9)
      const punch=Math.sin(PI*(p.shove||0)/.35)
      const rebound=motion&&!turret?.076*pulse(elapsed/returnTime,.65,.97,1.04,1.36):0
      const kick=(1-ramp(elapsed,.005,returnTime)-rebound)*strength*(p.crouch?.76:1)*(motion?1:.24)
      const stable=turret||p.down||p.pinned!=null||!motion||p.airborne
      const age=stable||p.landedAt==null?1:time-p.landedAt
      const settle=age>=.27?0:(pulse(age,0,.05,.06,.16)-.23*pulse(age,.13,.18,.19,.27))*clamp((p.impact||0)/6)
      const jog=stable?0:clamp((p.speed||0)/4)*(p.crouch?.61:1)
      const breath=stable?0:Math.sin(time*(p.hp+p.temp<30?3.15:2.1))*(p.crouch?.001:.0023)
      const zoom=p.zoom?1:0,crush=p.pinned!=null?.13:0
      const x=turret?0:shot?(dual?.176:.119):gun?.154:.149
      const y=turret?-.193:k==='m16'?-.168:k==='mini'?-.177:shot?-.104:k==='uzi'?-.126:gun?-.148:-.124
      const z=turret?-.527:shot?-.344:k==='mini'?-.437:gun?-.385:k==='kit'?-.465:-.342
      const portrait=clamp((1.22-aspect)/.66)
      const helping=p.progress>0&&p.aidTarget!=null
      model.visible=!(helping&&p.useKind==='revive')
      if(!model.visible){
        if(side===1)assist(p.progress,motion,portrait)
        return
      }
      if(rescue)rescue.rig.visible=false
      const treating=helping&&p.useKind==='heal'
      const use=treating&&!motion?.6:Math.sin(PI*(p.progress||0))
      // Beim einzelnen Einschieben bleibt die Flinte schussbereit. Den
      // Ladeschacht durch Rollen öffnen, ohne den Lauf zur Seite zu schwenken.
      mount.position.set(
        side*x*(1-.4*portrait)*(1-zoom)+.009*Math.sin(phase)*jog+sway.x+.012*side*reload-.044*punch,
        y+breath-.019*settle+.006*Math.sin(2*phase)*jog+sway.y+.011*kick+(shells?.032:.084)*reload-.022*punch+.067*zoom-off-crush-.037*use,
        z+.022*kick-.122*reload-.109*punch-.108*portrait+.05*zoom-.051*use)
      mount.rotation.set(
        (turret?.059:shot?.118:.104)+.062*kick-.23*wind+(shells?-.016:.092)*reload-.108*punch+.012*jog*Math.sin(phase)+.087*use-.036*settle,
        side*(turret?0:shot?.154:.173)*(1-.3*portrait)*(1-zoom)+side*(shells?.012:.245)*reload+.251*punch,
        -.046-side*angle*reload+.14*wind+.024*Math.sin(phase)*jog-.52*punch-.039*kick-.18*use)
      if(k==='kit'){
        mount.position.x-=.095*portrait
        mount.position.z-=.114*portrait
        mount.rotation.y=.43-.19*use
        bandage.visible=treating
        const reach=treating?(motion?ramp(p.progress,0,.14):1):0
        const wrap=treating&&motion?pulse(p.progress,.21,.43,.55,.7):0
        right.position.set(119-63*reach-80*wrap,-16+58*reach-39*wrap,17+113*reach)
        right.rotation.set(-.35*reach,.31*reach,-.27*reach-.3*wrap)
        bandage.position.set(-3,6,-27).applyQuaternion(right.quaternion).add(right.position)
        bandage.quaternion.copy(right.quaternion)
      }
      if(turret){
        spin=(spin+dt*42*(1-ramp(elapsed,.063,.443)))%(2*PI)
        bolt.rotation.z=spin
        const top=spin-Math.round(spin*3/PI)*PI/3
        blast.position.x=-57*Math.sin(top);blast.position.y=57*Math.cos(top)
      } else if(bolt){
        const travel=shot?34:k==='uzi'?91:64
        const action=k==='pump'?pulse(elapsed,.11,.29,.32,.49):pulse(elapsed/cycle,0,.24,.42,1)
        const catchOpen=shot&&p.mag===0&&alpha<.8?1:0
        const chamber=mag?pulse(alpha,.75,.805,.84,.92):0
        bolt.position.z=travel*Math.max(action,chamber,catchOpen)
      }
      const pump=k==='pump'?78*pulse(elapsed,.11,.29,.32,.49):0
      if(slide)slide.position.z=pump
      if(mag) {
        const gone=ramp(alpha,.15,.40), replacing=1-ramp(alpha,.42,.70)
        mag.visible=alpha<.42
        mag.position.set(-29*gone,-278*gone,58*gone)
        mag.rotation.x=.35*gone
        fresh.visible=alpha>=.42
        fresh.position.set(-53*replacing,-237*replacing,49*replacing)
        fresh.rotation.x=(k==='mini'?.45:k==='m16'?.28:-.086)*replacing
        fresh.rotation.z=.12*replacing
      }
      if(single) {
        const reach=ramp(alpha,.09,.54), insert=ramp(alpha,.62,1)
        single.visible=alpha>.09&&alpha<1
        single.position.set(-118*(1-reach),-161+104*reach+24*insert,-45-14*reach-89*insert)
        single.rotation.set(.32*(1-reach)-.17,-.42*(1-reach),0)
      }
      if(left){
        if(turret)left.position.set(-106,7,129)
        else if(k==='kit')left.position.set(-121,-36,17)
        else {
          const normalZ=(underbarrel[k]||-151)+pump
          origin.set(shot?-27:-7,shot?-98:k==='uzi'?-69:shells?-63:-47,normalZ)
          const remove=mag?(alpha<.42?mag:fresh).position:single.position
          const zMag=shot||k==='uzi'?21:k==='mini'?-103:-109
          const magY=shot?-144:k==='uzi'?-189:-129
          left.position.set(remove.x+(shells?24:-18),remove.y+(mag?magY+14:-56),remove.z+(mag?zMag:21))
          left.position.lerp(origin,1-grip)
          left.rotation.z=shells?.14+1.05*grip:.14-.53*grip
          left.rotation.x=.13-.34*grip
          if(unwind){
            left.position.lerp(fromHand,unwind)
            left.rotation.x+=(fromRot.x-left.rotation.x)*unwind
            left.rotation.z+=(fromRot.z-left.rotation.z)*unwind
          }
        }
      }
      alignRight();if(alignLeft)alignLeft()
      // Ein frisches Ereignis darf auch zwischen zwei langsamen Bildern
      // eintreffen. Nur das Licht nachholen, die Mechanik bleibt zeitgenau.
      const lightAge=motion&&shotAge!=null&&elapsed<.083?0:elapsed
      blast.visible=gun&&lightAge<(motion?profile.core:.031)
      if(blast.visible){
        const fade=1-ramp(lightAge,.006,profile.core)
        const radius=profile.width*(.24+.76*fade)*(motion?1:.59)
        blast.scale.set(radius,radius,profile.reach*(.35+.65*fade)*(motion?1:.59))
      }
    }
    return {mount,pose,port,blast}
  }
  L.art.held=held
  L.art.prop=prop
  L.art.flash=flash
  L.art.metal=metal
})()
