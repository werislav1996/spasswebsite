// Eigenes Spielzeug aus Filz, Holz und Blech. Nur die aktive Beschäftigung liegt im Raum.
const {Group, Mesh, MeshStandardMaterial, MeshBasicMaterial, SphereGeometry, BoxGeometry,
  CylinderGeometry, TorusGeometry, TubeGeometry, Vector3, CatmullRomCurve3, DoubleSide} = THREE;
const cream=0xffefcb, mint=0x66ae9d, ink=0x3e424e, coral=0xeb775a, gold=0xf7bc4c, pink=0xe98aab,
  sky=0x68abc8, violet=0x8174a9, wood=0xba7548;

const piece=(parent,shape,color,x=0,y=0,z=0,opts={})=>{
  const {unlit=false,...settings}=opts;
  const mat=unlit?new MeshBasicMaterial({color,...settings}):new MeshStandardMaterial({color,roughness:.8,...settings});
  const m=new Mesh(shape,mat);
  m.position.set(x,y,z);
  m.castShadow=!opts.transparent;
  m.receiveShadow=true;
  parent.add(m);
  return m;
};
const orb=(g,c,x,y,z,w,h=w,d=w,o)=>{
  const m=piece(g,new SphereGeometry(1,18,12),c,x,y,z,o);
  m.scale.set(w,h,d);
  return m;
};
const slab=(g,c,x,y,z,w,h,d)=>piece(g,new BoxGeometry(w,h,d),c,x,y,z);
const can=(g,c,x,y,z,r,h,opts)=>piece(g,new CylinderGeometry(r,r,h,24),c,x,y,z,opts);
const hoop=(g,c,x,y,z,r,w,opts)=>piece(g,new TorusGeometry(r,w,7,36),c,x,y,z,opts);
const thread=(g,c,w,points)=>piece(g,new TubeGeometry(new CatmullRomCurve3(points.map(p=>new Vector3(...p))),28,w,5,false),c);
const xy = (r,a,y=0) => [Math.cos(a)*r,y,Math.sin(a)*r];

function plume(g,angle,color,offset) {
  const root=new Group();
  g.add(root);
  root.rotation.z=angle;
  root.position.z=offset;
  const leaf=orb(root,color,0,-.048,0,.024,.085,.008);
  leaf.rotation.x=.12;
  thread(root,cream,.002,[[0,.04,0],[0,0,.01],[0,-.114,.004]]);
  for(let i=0;i<4;i++){
    const y=-.02-i*.018;
    for(const s of [-1,1]){
      const line=orb(root,cream,.009*s,y,.009,.0016,.014,.0017);
      line.rotation.z=s*.84;
    }
  }
}

function felt(g,r,base,trim) {
  orb(g,base,0,0,0,r);
  for(let i=-1;i<2;i++){
    const ring=hoop(g,i?cream:trim,0,i*r*.22,0,r*Math.sqrt(1-(i*.22)**2),r*(i?.045:.15));
    ring.rotation.x=Math.PI/2;
  }
  g.rotation.z=.45;
}

export function carton(hiding=false) {
  const g=new Group();
  g.scale.z=1.56;
  g.userData.flaps=[];
  const paper=0xce935f;
  slab(g,wood,0,.009,0,.78,.018,.74);
  for(const s of [-1,1]){
    slab(g,paper,s*.38,.211,0,.02,.42,.74);
    slab(g,0xd8a16a,0,.211,s*.36,.78,.42,.02);
    const hinge=new Group();
    g.add(hinge); hinge.position.set(s*.381,.422,0);
    const length=hiding?.347:.14;
    slab(hinge,0xeab984,-s*length/2,0,0,length,.012,.712);
    hinge.rotation.z=hiding?-s*.21:-s*2.62;
    g.userData.flaps.push(hinge);
    const lip=slab(g,0xe4ad74,0,.442,s*.426,.74,.012,.14);
    lip.rotation.x=-.34*s;
    slab(g,0xf1c286,0,.20,s*.372,.074,.39,.005);
    slab(g,cream,.17,.21,s*.374,.20,.12,.005);
    for(let i=0;i<3;i++) slab(g,wood,.16,.24-.026*i,s*.378,.11-i*.012,.009,.005);
  }
  return g;
}

export function toyModel(id) {
  const g=new Group();
  const side=[-1,1];
  switch(id) {
    case 0:
      orb(g,coral,0,0,0,.076);
      for(let i=0;i<14;i++){
        const a=(i%7-3)*.014;
        const ring=hoop(g,[0xff936c,0xffb08a,0xea705c][i%3],0,0,a,Math.sqrt(.076**2-a*a),.004);
        if(i>=7){ring.rotation.set(.36,.98,.08);ring.position.set(a*.8,-a*.2,a*.55);}
      }
      break;
    case 1: felt(g,.061,mint,coral); break;
    case 2:
      orb(g,0xc5d953,0,0,0,.07);
      for(const s of side){
        const seam=Array.from({length:33},(_,i)=>{
          const u=i*Math.PI/16, a=.72+.39*Math.cos(2*u);
          return [.0701*Math.cos(u)*Math.sin(a),.0701*Math.sin(u)*Math.sin(a),s*.0701*Math.cos(a)];
        });
        thread(g,cream,.003,seam);
      }
      break;
    case 3: case 16:
      plume(g,-.46,id===3?pink:mint,-.012);
      plume(g,.54,gold,.005);
      plume(g,.04,id===3?sky:coral,.014);
      orb(g,gold,0,.036,0,.022,.022,.022,{metalness:.38,roughness:.28});
      hoop(g,coral,0,.054,0,.012,.003);
      break;
    case 4:
      orb(g,0xa19ab8,0,0,0,.043,.043,.084);
      orb(g,pink,0,0,.081,.011);
      for(const s of side){
        orb(g,pink,s*.029,.03,.038,.022,.023,.011);
        orb(g,ink,s*.022,.013,.065,.006);
      }
      thread(g,pink,.004,[[0,0,-.062],[.03,-.024,-.145],[-.037,-.028,-.21],[.01,-.017,-.23]]);
      break;
    case 5:
      piece(g,new THREE.DodecahedronGeometry(.067,0),0xfa9482,0,0,0,{flatShading:true,metalness:.3,roughness:.25});
      for(let i=0;i<10;i++){
        const a=i*2.4;
        const foil=slab(g,[coral,sky,gold,cream][i%4],.046*Math.sin(a),.036*Math.sin(3*a),.046*Math.cos(a),.035,.035,.035);
        foil.rotation.set(i*.24,a,i*.13);
      }
      break;
    case 6: return carton();
    case 7: { // Im Parcours dient der feste Tunnel als erste Station.
      const tube=piece(g,new CylinderGeometry(.405,.405,1.3,32,1,true),mint,0,.41,0,{side:DoubleSide});
      tube.rotation.x=Math.PI/2;
      for(let i=-2;i<=2;i++) hoop(g,i%2?gold:cream,0,.41,.32*i,.408,.018);
      break;
    }
    case 8:
      orb(g,ink,0,-.005,0,.048,.034,.07);
      for(const s of side){
        orb(g,coral,s*.022,.01,0,.024,.03,.051);
        orb(g,cream,s*.018,.004,.06,.008);
        for(let i=-1;i<=1;i++){
          orb(g,ink,s*.033,.032,.022*i,.006);
          orb(g,ink,s*.044,-.024,.032*i,.015,.015,.007);
        }
        thread(g,ink,.002,[[s*.01,.02,.055],[s*.015,.03,.07],[s*.028,.04,.085]]);
      }
      break;
    case 9:
      orb(g,sky,0,0,0,.093,.038,.048);
      for (const s of side) {
        orb(g,gold,-.094,0,s*.024,.044,.014,.023).rotation.y=s*.74;
        orb(g,ink,.058,.03,s*.009,.007);
        orb(g,mint,-.008,.005,s*.042,.03,.01,.018).rotation.y=s*.42;
      }
      for(let i=0;i<3;i++) orb(g,cream,-.031+.023*i,.035,0,.005,.004,.027);
      break;
    case 10:
      orb(g,0xaf7454,0,.004,-.04,.071,.083,.078);
      orb(g,0xcd8d60,0,.035,.059,.081,.072,.062);
      for(const s of side){
        orb(g,wood,s*.061,.086,.048,.029);
        orb(g,ink,s*.03,.045,.113,.008);
        orb(g,wood,s*.063,-.041,-.083,.031,.042,.029);
        orb(g,0xcc8f6a,s*.077,0,.003,.024,.024,.044).rotation.y=s*.44;
      }
      orb(g,cream,0,.014,.113,.034,.023,.015);
      orb(g,ink,0,.02,.126,.011,.008,.008);
      break;
    case 11:
      can(g,wood,0,.025,0,.32,.048);
      can(g,0xf3cc94,0,.052,0,.305,.022);
      g.userData.lids=[];
      for(let i=0;i<3;i++){
        const [x,,z]=xy(.165,i*2.094+.5);
        can(g,0x623e36,x,.064,z,.104,.006);
        const lid=can(g,[coral,sky,mint][i],x,.078,z,.102,.023);
        lid.userData.choice=i;
        orb(lid,cream,0,.02,0,.023,.015,.023).userData.choice=i;
        g.userData.lids.push(lid);
      }
      break;
    case 12:
      orb(g,0xfcad87,0,0,0,.33,.1,.26);
      hoop(g,cream,0,0,0,.256,.007).rotation.x=Math.PI/2;
      g.children[1].scale.x=1.28;
      for (const s of side) for (const t of side) orb(g,coral,s*.139,.079,t*.103,.014,.007,.014);
      break;
    case 13:
      orb(g,gold,0,0,0,.035,.035,.035,{metalness:.4,roughness:.28});
      hoop(g,ink,0,0,0,.034,.003);
      for(let i=0;i<6;i++) hoop(g,i%2?cream:coral,0,0,0,.058,.006).rotation.y=i*Math.PI/6;
      break;
    case 14:
      hoop(g,0xdb7c6d,0,0,0,.089,.022).rotation.y=Math.PI/2;
      for (let i=0;i<6;i++){
        const a=i*Math.PI/3;
        orb(g,cream,0,.089*Math.cos(a),.089*Math.sin(a),.023,.023,.023);
      }
      break;
    case 15:
      slab(g,wood,0,.037,0,.38,.074,.62);
      for(let i=0;i<20;i++) slab(g,i%2?0xeac895:0xd2ac7d,0,.078,-.27+i*.028,.337,.022,.026);
      for(const s of side) slab(g,mint,s*.186,.062,0,.032,.077,.63);
      break;
    case 17:
      can(g,0xff4739,0,.006,0,.028,.002,{unlit:true});
      can(g,0xffb49a,0,.008,0,.013,.002,{unlit:true});
      can(g,0xff3b31,0,.005,0,.065,.001,{unlit:true,transparent:true,opacity:.24,depthWrite:false});
      break;
    case 18:
      felt(g,.065,violet,gold);
      for(let i=0;i<7;i++){
        const [x,,z]=xy(.058,2*Math.PI*i/7,.024);
        orb(g,cream,x,.024,z,.009);
      }
      break;
    case 19:
      slab(g,0x396c65,0,.012,0,.67,.024,.44);
      for(let j=0;j<5;j++) for(let i=0;i<8;i++){
        const leaf=orb(g,[mint,gold,coral,0xa3d5af][(i*3+j)%4],-.26+i*.076,.054,-.158+j*.08,.04,.061,.029);
        leaf.rotation.set(Math.cos(j+i)*.68,0,Math.sin(i*3+j)*.7);
        leaf.userData.choice=Math.floor(i*3/8);
      }
      break;
  }
  return g;
}


export function coursePiece(kind){
  const g=new Group();
  if (kind==='hoop'){
    for(const s of [-1,1]) slab(g,mint,s*.35,.043,0,.12,.085,.36);
    hoop(g,coral,0,.47,0,.408,.029);
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6;
      orb(g,cream,.408*Math.cos(a),.47+.408*Math.sin(a),0,.031);
    }
  } else if (kind==='bar') {
    for(const s of [-1,1]){
      can(g,mint,s*.37,.14,0,.037,.28);
      can(g,cream,s*.37,.024,0,.116,.047);
      orb(g,gold,s*.37,.29,0,.037);
    }
    for(let i=-3;i<=3;i++) slab(g,i%2?coral:cream,.102*i,.197,0,.103,.054,.058);
  } else if(kind==='beam'){
    for(const s of [-1,1]){
      slab(g,mint,.64*s,.118,0,.37,.236,.49);
      slab(g,gold,.64*s,.24,0,.39,.04,.51);
    }
    slab(g,wood,0,.18,0,1.08,.106,.25);
    slab(g,0xf4c897,0,.249,0,1.06,.022,.25);
  } else if(kind==='treat'){
    for(const s of [-1,1]) orb(g,wood,.015*s,.027,0,.032,.023,.026);
    orb(g,0xe7ae70,0,.045,.006,.013);
  } else if(kind==='mat'){
    can(g,0x4f9791,0,.014,0,.208,.022);
    hoop(g,cream,0,.029,0,.183,.006).rotation.x=Math.PI/2;
    orb(g,cream,0,.03,.041,.069,.006,.057);
    for(const a of [-.86,-.28,.28,.86]) orb(g,cream,.115*Math.sin(a),.03,-.108*Math.cos(a)+.018,.023,.006,.03);
  } else if(kind==='bubble'){
    orb(g,0x96e2ff,0,0,0,.106,.106,.106,{transparent:true,opacity:.19,roughness:.12,depthWrite:false});
    for(const [size,color,x,y] of [[.025,cream,-.049,.054],[.011,0xffffff,-.019,.08],[.018,pink,.041,-.065]]){
      orb(g,color,x,y,.075,size,size*.57,size*.15,{unlit:true,transparent:true,opacity:.84}).rotation.z=.55;
    }
    for(let i=0;i<3;i++){
      const arc=piece(g,new TorusGeometry(.102,.0034,5,24,1.8),[pink,0xcaf8ff,gold][i],0,0,.008,{unlit:true,transparent:true,opacity:.73});
      arc.rotation.z=i*2.094+.23;
    }
  } else if(kind==='curtain'){
    slab(g,0x477f7e,0,.18,0,3.17,.36,1.54);
    for(let i=-10;i<=10;i++) {
      const color=i%2?0x478b83:0x599c90;
      slab(g,color,i*.15,.5,.809,.16,1,.095);
      orb(g,color,i*.15,.03,.81,.083,.072,.049);
    }
    slab(g,gold,0,.12,.86,3.16,.022,.015);
    slab(g,mint,0,.93,0,3.15,.17,1.72);
  }
  return g;
}

export function cord(color=0xf7dc96,count=18){
  const geom=new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count*3),3));
  const line=new THREE.Line(geom,new THREE.LineBasicMaterial({color}));
  line.frustumCulled=false;
  return line;
}
export function shadow(r=.08) {
  return can(new Group(),0x57372d,0,.003,0,r,.002,
    {unlit:true,transparent:true,opacity:.18,depthWrite:false});
}
export function release(root){
  root.traverse(part=>{part.geometry?.dispose(); part.material?.dispose();});
  root.removeFromParent();
}
