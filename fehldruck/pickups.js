// Die Stücke auf dem Werkstattwagen bleiben liegen, bis Martin sie wirklich nimmt.
// Ein Tausch lässt die abgelegte Waffe samt Patronen an dieser Stelle zurück.
import {editions} from './extras.js';
import {droppedModel} from './actors.js';
import {benchModel} from './arms.js';
import {additions,specialArms,displayPoint} from './beute.js';
import {spots} from './layout.js';
import {available} from './mission.js';
import {GUNS} from './weapons.js';
import {PI,K,coal,iron,steel,nickel,white,red,rust,brass,wood,leather,group,bake,box,oval,cyl,barrel,rod,ring,bevel,legend} from './arms-mesh.js';

const T=globalThis.THREE, petrol=0x28d7c6;
const heights={...Object.fromEntries(additions.map(key=>[key,spots[key][1]-.10])),dual:.94,mp:.98,bow:1.93,carbine:5.88,rifle:5.89,revolver:6.119,shotgun:5.93,
 bottle:1.01,bottle2:5.89,ashtray:5.89,chair:5,grenades:.93,med1:.94,med2:5.89,med3:.93,ammo1:.98,ammo2:.966,ammo3:.966,extinguisher:5,extinguisher2:0};

function weaponStand(g,id,alt){
  const small=id==='pistol'||id==='dual',rev=id==='revolver',mp=id==='mp',bow=id==='bow',pump=id==='pump',rifle=id==='rifle';
  const length=small?234:rev?301:mp?500:bow?811:pump?880:rifle?923:812;
  const width=small||rev?460:mp?650:1020,depth=bow?682:386;
  box(g,K,0,9,0,width,17,depth);
  box(g,iron,0,19,0,width-24,6,depth-22);
  for(const side of [-1,1]){
    box(g,petrol,side*(width/2-12),26,0,13,12,depth);
    box(g,coal,0,23,side*(depth/2-10),width,19,15);
    for(let i=0;i<5;i++)box(g,i%2?white:K,-width/2+37+i*23,25,depth/2-12,15,25,16,0,0,-.24);
  }
  const gun=group(g,small?90:rev?104:mp?67:178,bow?102:64,bow?0:-24);
  gun.rotation.set(0,PI/2,bow?0:PI/2,'YXZ');
  const start=small?40:rev?35:mp?146:244,front=length-start;
  bevel(gun,small||rev||mp?nickel:coal,0,0,-63,56,62,200);
  box(gun,K,0,-67,6,37,85,51,-.17);
  box(gun,rust,0,-63,11,39,61,35,-.17);
  barrel(gun,steel,6,-(front+88)/2,pump?18:14,front-88);
  barrel(gun,K,6,-front+10,18,26);
  barrel(gun,red,6,-front+32,17,7);
  box(gun,K,0,36,-front+24,13,19,17);
  box(gun,K,0,34,16,21,7,19);
  box(gun,red,0,38,-44,9,5,48);
  if(!small&&!rev){
    bevel(gun,mp?steel:rifle||pump?wood:iron,0,-18,start/2,42,mp?23:59,start,9);
    box(gun,K,0,-31,start,45,mp?58:91,18);
    bevel(gun,pump||rifle?wood:coal,0,-6,-230,50,47,mp?113:176,9);
    for(let i=0;i<6;i++)bevel(gun,pump?leather:iron,0,-6,-185-i*11,54,52,6,9);
    if(!bow&&!pump)box(gun,K,0,-64,-116,37,rifle?77:141,53,.15);
    if(pump)barrel(gun,iron,-23,-281,13,297);
  }
  if(rev){
    barrel(gun,steel,0,-78,41,84);
    for(let i=0;i<6;i++)barrel(gun,K,Math.cos(i*PI/3)*37,-78,6,66,Math.sin(i*PI/3)*37);
  }
  if(rifle||bow){
    barrel(gun,K,69,-47,24,171);
    barrel(gun,iron,69,34,30,24); barrel(gun,iron,69,-129,31,40);
    box(gun,steel,0,41,-32,28,28,80);
  }
  if(bow)for(const side of [-1,1]){
    const tip=[side*271,0,-334];
    rod(gun,steel,[0,0,-477],tip,16);
    rod(gun,red,[0,6,-465],tip,5);
    rod(gun,K,[0,8,-83],tip,3);
    cyl(gun,brass,...tip,28,14);
  }
  if(id==='pistol'&&alt)barrel(gun,K,6,-front-58,20,123);
  const plaque=group(g,width*.18,29,depth*.355);
  box(plaque,white,0,0,0,width*.43,5,62);
  legend(plaque,GUNS[id].name.toUpperCase(),0,3.5,0,width*.39,48,0,-PI/2,'#151619');
}
function card(g){
  box(g,coal,0,0,0,179,256,11);
  box(g,white,0,0,7,164,241,7);
  box(g,red,0,88,12,165,38,4);box(g,petrol,0,-92,12,164,44,4);
  box(g,K,0,-119,12,165,11,4);
  legend(g,'WERK',0,87,15,132,34);
  legend(g,'02',5,1,15,108,102,0,0,'#161818');
  for(let i=0;i<14;i++)box(g,K,-60+i*9,-95,15,3+i%4,25,3);
  ring(g,iron,0,148,1,28,6);
}
function supply(g,health){
  bevel(g,health?white:coal,0,145,0,390,253,193,18);
  for(const side of [-1,1]){
    box(g,K,side*145,145,0,24,259,199);
    box(g,steel,side*145,217,104,41,37,12);
    box(g,iron,side*57,291,0,21,55,23);
  }
  box(g,K,0,312,0,132,19,23);
  box(g,petrol,0,17,0,375,27,191);
  box(g,health?coal:steel,0,215,0,390,7,199);
  if(health){
    for(const side of [-1,1]){
      box(g,red,0,134,side*101,57,134,7);
      box(g,red,0,134,side*101,134,57,7);
    }
  }else{
    for(let i=-1;i<=1;i++){
      cyl(g,brass,60*i,117,108,16,83);
      oval(g,nickel,60*i,160,108,12,22,12);
      cyl(g,rust,60*i,82,108,18,12);
    }
  }
}
function ordinary(g,id){
  if(id==='card')card(g);
  else if(id.startsWith('med')||id.startsWith('ammo'))supply(g,id.startsWith('med'));
  else if(id.startsWith('extinguisher')){
    cyl(g,K,0,36,0,176,64);cyl(g,petrol,0,55,0,177,16);
    box(g,coal,0,446,-108,67,823,65);
    cyl(g,red,0,524,0,112,689);
    oval(g,red,0,865,0,112,79,112);cyl(g,K,0,194,0,113,53);
    box(g,white,0,560,107,138,270,21);
    box(g,red,0,648,119,114,44,8);
    for(let i=0;i<5;i++)box(g,K,0,591-i*26,119,107-i*5,10,7);
    cyl(g,steel,0,953,0,43,51);box(g,K,44,992,0,205,23,51,0,0,.23);
    rod(g,K,[0,982,0],[-133,946,11],16);rod(g,K,[-133,946,11],[-154,514,65],17);
    cyl(g,coal,-154,509,65,36,138);
    barrel(g,K,951,49,48,19);barrel(g,nickel,951,63,38,11);
  }else if(id==='ashtray'){
    cyl(g,steel,0,26,0,101,51);cyl(g,coal,0,53,0,86,6);ring(g,white,0,56,0,94,11,PI/2);
    rod(g,white,[16,62,20],[96,82,-64],8);
  }else if(id==='chair'){
    bevel(g,wood,0,488,0,461,59,447);
    for(const side of [-1,1]){
      rod(g,iron,[side*209,6,192],[side*193,508,192],19);
      rod(g,iron,[side*209,6,-223],[side*193,935,-223],19);
      cyl(g,K,side*193,681,-223,24,105);
    }
    box(g,leather,0,905,-212,465,111,45);box(g,white,0,905,-185,237,65,7);
    legend(g,'PRESSE',0,904,-180,205,54,0,0,'#161818');
  }else if(id.startsWith('bottle')){
    cyl(g,0x1d3934,0,113,0,46,226);oval(g,0x1d3934,0,219,0,46,46,46);
    cyl(g,0x1d3934,0,291,0,21,106);cyl(g,steel,0,342,0,23,15);
    cyl(g,white,0,121,0,47,106);cyl(g,red,0,132,0,48,36);
    legend(g,'MOST',0,132,49,69,25);
  }else if(id==='grenades'){
    box(g,iron,0,28,0,371,51,201);
    for(const x of [-78,78]){
      oval(g,K,x,124,0,59,79,59);
      for(let j=-2;j<=2;j++)cyl(g,j===0?red:coal,x,129+j*23,0,62-4*j*j,20);
      cyl(g,nickel,x,199,0,23,55);box(g,steel,x+16,221,0,96,11,24);
      ring(g,brass,x-38,209,20,32,5);
    }
  }
}

export function createPickups(scene,world=scene){
  const cache=new Map();
  const make=(id,alt=false)=>{
    const key=id+Number(alt);
    if(!cache.has(key)){
      if(additions.includes(id)){
        // Einlagen, Messingriegel und Typenschild sind Teil des Koffers.
        const base=group(),tray=group(base);
        const width=id==='compact'?.61:id==='lmg'?1.23:1.11;
        box(tray,K,0,17,0,width*1000,34,452);
        box(tray,0x22433e,0,37,0,width*1000-19,13,434);
        for(const side of [-1,1]){
          box(tray,steel,0,42,side*219,width*1000,33,17);
          box(tray,brass,side*width*369,31,231,64,39,16);
          box(tray,iron,side*(width*500-10),44,0,21,44,428);
        }
        box(tray,red,0,46,232,303,74,15);
        legend(tray,GUNS[id].name.toUpperCase(),0,47,241,276,54);
        bake(tray);tray.scale.setScalar(.001);
        const gun=specialArms.includes(id)?benchModel(id,{},alt,true):droppedModel(id);
        base.add(gun);gun.rotation.y=PI/2;
        const b=new T.Box3().setFromObject(gun);
        gun.position.set(-(b.min.x+b.max.x)*.5,.047-b.min.y,-(b.min.z+b.max.z)*.5);
        cache.set(key,base);
        return base.clone();
      }
      const g=group();
      if(id in GUNS)weaponStand(g,id,alt);else ordinary(g,id);
      bake(g);g.scale.setScalar(.001);cache.set(key,g);
    }
    return cache.get(key).clone();
  };
  const records=[];
  for(const [key,[x,y,z]] of Object.entries(spots)){
    if(!(key in heights)&&key!=='card')continue;
    const root=group(scene,x,heights[key]??y,z);
    if(key==='card'){root.position.x+=.077;root.rotation.y=PI/2;}
    if(key==='chair')root.rotation.y=-.31;
    if(key==='dual'||key==='med1'||key==='bottle'||key==='extinguisher2')root.rotation.y=PI/2;
    if(key==='med2'||key==='med3')root.rotation.y=-.67;
    if(key==='extinguisher')root.rotation.y=-1.3;
    const weapon=key==='shotgun'||key in GUNS;
    if(!weapon)root.add(make(key));
    records.push({root,key,weapon,model:null,home:root.position.clone()});
  }
  const locker=group(world);locker.name='Einsatzreserve';
  let lockerModel;
  const dropped=make('card');scene.add(dropped);
  const bolt=group();
  barrel(bolt,nickel,0,198,5,400);
  barrel(bolt,coal,0,12,8,34);
  box(bolt,red,0,0,353,29,6,72);
  box(bolt,red,0,0,353,6,29,72);
  bake(bolt);bolt.scale.setScalar(.001);
  const quiver=group(world);quiver.name='Steckbolzen';
  const bolts=Array.from({length:12},()=>{
    const b=bolt.clone();quiver.add(b);b.visible=false;return b;
  });
  return {update(s){
    // Die Geschichte wird bei Sondereinsätzen ausgeblendet. Bolzen sitzen
    // in der aktiven Welt und folgen demselben Punkt wie die Interaktion.
    for(let i=0;i<bolts.length;i++){
      const obj=bolts[i],at=s.bolts[i];
      obj.visible=!!at;
      if(!at)continue;
      obj.position.copy(at);
      obj.rotation.set(at.ny?-at.ny*1.43:-.077,at.nx?at.nx*PI/2:at.nz<0?PI:0,.372,'YXZ');
    }
    const bonus=s.op&&s.items.bonus5;
    locker.visible=!!bonus;
    if(bonus){
      const at=displayPoint(s);locker.position.set(at.x,at.y-.104,at.z);
      if(lockerModel!==bonus.id){locker.clear();locker.add(make(bonus.id));lockerModel=bonus.id;}
    }
    if(s.op)return;
    for(const row of records){
      const {root,key,weapon}=row;
      root.position.copy(s.placements?.[key]||row.home);
      root.visible=!s.practice&&available(s,key)&&Math.hypot(root.position.x-s.p.x,root.position.z-s.p.z)<19;
      if(!root.visible||!weapon)continue;
      const gun=s.items[key],alt=gun.id==='pistol'&&gun.alt;
      const model=gun.id+Number(alt);
      if(row.model!==model){root.clear();root.add(make(gun.id,alt));row.model=model;}
    }
    dropped.visible=!!s.dropCard&&!s.flags.card;
    if(dropped.visible){
      dropped.position.copy(s.dropCard);
      dropped.position.y=Math.max(0,s.dropCard.y-.23)+.02;
      dropped.rotation.set(-PI/2,0,.42);
    }
  }};
}

// Eine gefalzte Beilage mit Banderole und kupferner Siegelmarke.
export function createFinds(scene){
  const file=group(scene);
  for(let n=0;n<5;n++)box(file,n%2?0xd2c8a0:white,n*2,n*7,0,390,6,286);
  box(file,red,0,37,0,86,5,289);
  for(let n=0;n<7;n++)box(file,n===0?red:coal,-106,36,n*23-89,n===0?118:92,6,n?5:15);
  for(const [r,h,c] of [[53,43,coal],[49,48,brass],[37,53,red]])cyl(file,c,0,h,-7,r,6);
  box(file,white,0,58,-7,43,6,11);box(file,white,0,58,-7,11,6,43);
  bake(file);file.scale.setScalar(.001);file.rotation.set(.42,-.31,0);
  return s=>{
    const p=editions[s.op]?.secret;
    file.visible=!!p&&!s.flags.secret;
    if(file.visible)file.position.set(p[0],p[1],p[2]);
  };
}
