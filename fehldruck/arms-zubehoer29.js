// Die Hüllen bewegen sich mit dem Aufsatz und behalten seine Spiellänge.
// Die Farbringe der MAC-10 sind an die Griffwahl des jeweiligen Paars gebunden.
import {PI,K,coal,iron,nickel,brass,steel,box,bevel,barrel,ring,group,screw} from './arms-mesh.js'
import {suppressorLength,suppressorSize} from './arms-punkte.js'
import {ist29a} from './werkstatt-29a.js'

const huellen={
 mp5:'Rippenhülse',ppsh:'Lochhülse',thompson:'Stufenhülse',revolver:'Kantenschutz',
 mac10:'Farbbänder',vz61:'Kurzmantel',uzi:'Kompakthülse',c96:'Brünierter Mantel',p08:'Gelenkmantel'
}
const farben=[[0xa0322b,0x2b9c93],[brass,nickel],[0x4678b2,0xd37a38],[0xeee2b8,0x869749]]
function huelle(a){
 const {id,can,side}=a,l=suppressorLength(id)
 const {width:w,height:h,offsetY:y}=suppressorSize(id),r=w/2
 const p=a.huelle29=group(can)
 p.name=huellen[id]
 if(id==='mac10'||id==='thompson'||id==='revolver'){
  const stufe=id==='thompson',deckel=stufe?0x564435:id==='mac10'?0x333843:0x4a484b
  bevel(p,deckel,0,y,-l/2,w+3,h+2,l-44,7)
  for(const z of [-29,28-l])bevel(p,coal,0,y,z,w+6,h+5,13,7)
  for(const s of [-1,1]){
   const x=s*(w*.5+2)
   for(const z of [-30,27-l])screw(p,x+s,y,z,3)
   for(let i=0;i<3;i++)box(p,stufe?brass:nickel,x,y+7-i*7,-l/2,2,2,l-84-14*i)
  }
  if(id==='mac10')a.paare29=farben.map(paar=>{
   const band=group(p)
   band.name='Farbband'
   for(const z of [-41,39-l])bevel(band,paar[+(side<0)],0,y,z,w+5,h+4,6,7)
   return band
  })
 }else if(id==='ppsh'){
  barrel(p,0x474c48,0,-l/2,r+1,l-34)
  for(let j=0;j<8;j++){
   const winkel=j*PI/4,x=Math.cos(winkel)*(r+1),y=Math.sin(winkel)*(r+1)
   for(let i=0;i<6;i++)bevel(p,K,x,y,-33-i*23,2,9,16,1,0,0,winkel)
  }
  for(const z of [-19,20-l])barrel(p,iron,0,z,r+3,10)
 }else{
  const rippen=id==='mp5',kurz=id==='uzi'||id==='vz61'
  barrel(p,kurz?0x454b4a:0x303439,0,-l*.52,r+.3,l*.69)
  const n=rippen?13:kurz?4:2
  for(let i=0;i<n;i++)barrel(p,i===0?(kurz?steel:brass):iron,0,-l*(.21+.57*i/(n-1)),r+2,rippen?4:6)
  if(!rippen)for(const s of [-1,1])box(p,nickel,(r+.3)*s,0,-l*.53,1.5,2,l*.4)
 }
}
const lampen={
 pistol:[31,28,55],compact:[29,28,49],g18:[31,29,53],m92:[30,29,54],p210:[30,27,46],
 rhino:[37,35,59],mp5:[41,36,83],mp7:[32,33,73],mp9:[34,32,68],vector:[31,32,71],
 thompson:[37,36,70],ppsh:[35,32,64],vz61:[29,29,49],mac10:[34,32,50],p08:[30,28,53]
}
export function baueZubehoer29(a){
 const {id,side}=a
 if(a.can&&huellen[id])huelle(a)
 if(a.leuchte&&lampen[id]){
  const [w,h,l]=lampen[id],p=a.blende29=group(a.leuchte)
  p.name='Lichtblende'
  const kompakt=l<=55
  bevel(p,id==='thompson'?0x523e31:iron,0,0,l/2-5,w,h,l,6)
  for(const s of [-1,1]){
   for(let j=0;j<3;j++)box(p,coal,w*s/2,0,7+6*j,2,h*.65,3,-.24)
   screw(p,w*s/2,0,l-14,2.6)
  }
  ring(p,kompakt?nickel:brass,0,0,-8,15,1.3)
  if(id==='mp5'||id==='mp7'||id==='mp9')bevel(p,coal,side*10,1,l*.65,w-2,25,l*.63,5)
 }
}
export function zeigeZubehoer29(a,g){
 if(a.blende29)a.blende29.visible=ist29a(g.gehaeuse)
 if(a.huelle29)a.huelle29.visible=g.gehaeuse==='frei29'
 if(a.paare29){
  const wahl={struktur:0,factory:1,tape:2,rubber:3}[g.grip]??0
  a.paare29.forEach((b,i)=>{b.visible=i===wahl})
 }
}
