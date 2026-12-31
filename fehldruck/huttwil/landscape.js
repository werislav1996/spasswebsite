import {kantonsgrenze} from './kantonsgrenze.js'
import {vorplaetze} from './ausfallstrassen.js'
import {bernVorplatz} from './bernstrasse.js'
import {dorfBoden} from './schwarzenbach.js'
import {luzernVorplatz} from './luzernstrasse.js'
import {luzernOstGrund} from './luzernost.js'
import {westVorplatz} from './bahnhofwest.js'
import {ostVorplatz} from './bahnhofost.js'
import {stadtVorplatz} from './staedtli.js'
import {tankGround} from './tankstellen.js'
import {westGround as marktWestGround} from './westplaetze.js'
import {mitteGround} from './mitteplaetze.js'
import {ostGround} from './ostplaetze.js'
import {friedhofGround} from './friedhofweg.js'
import {townGround} from './plaetze.js'
import {westGround} from './westgaerten.js'
import {worksGround} from './werkhof.js'
import {plantedYards} from './neubaugaerten.js'
import {poolSurfaces} from './poolgaerten.js'
import {garageSurfaces} from './eichenweg.js'
import {frilopark,friloSurfaces} from './frilopark.js'
// Regionale Zusatzdaten aus landscape.py. Nur Konturen und Stützpunkte,
// keine Luftbilder. Die Flächen werden vor den Wegen und Gleisen gezeichnet.

import {sportsAreas} from './sportsground.js'
import {parkingSurfaces} from './markings.js'

async function read(file){
 const r=await fetch(new URL('./data/'+file+'.bin',import.meta.url))
 if(!r.ok)throw Error('Huttwil · Flächen fehlen ('+r.status+')')
 return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).json()
}

export async function loadLandscape(){
 return decodeLandscape(...await Promise.all([read('landscape'),read('quarters'),read('treeforms'),read('platzboden')]))
}

export function decodeLandscape(data,quarters,forms,ground){
 const error=()=>Error('Huttwil · Ungültige Landschaftsdaten')
 if(data.version!==2||!data.streets?.length||!data.areas?.length||!data.walls?.length||
    !data.shrubs?.length||!data.crowns?.length||!data.tiles?.length||
    !data.patios?.length||!data.borders?.length)throw error()
 function line(v,min=4){
   if(v.length<min||v.length%2)throw error()
   let x=0,z=0
   for(let j=0;j<v.length;j+=2){
     x+=v[j];z+=v[j+1]
     if(!Number.isFinite(x+z)||x< -32000||x>28000||z< -24000||z>28000)throw error()
     v[j]=x/10;v[j+1]=z/10
   }
   return v
 }
 const rings=a=>a.map(r=>line(r,6))
 const areas=data.areas.map(([type,...v])=>{
   if(!['yard','field','crop','grove'].includes(type)||!v.length)throw error()
   return {type,rings:rings(v)}
 })
 // Die Grundtöne folgen derselben Reihenfolge wie die befestigten
 // AV-Flächen in ways.bin. Einfahrt, Trottoir und Fahrbahn haben Vorrang.
 const finishes=['drive','splitt','grit','insel']
 const valid=i=>Number.isInteger(i)&&i>=0&&i<finishes.length
 if(ground&&(ground.version!==1||!ground.tones?.length||!ground.tones.every(valid)||
    !ground.patches?.length))throw error()
 const tones=ground?.tones.map(i=>finishes[i])
 const patches=(ground?.patches??[]).map(([i,...v])=>{
   if(!valid(i)||!v.length)throw error()
   return {type:'paved',surface:i===1?'altbelag':finishes[i],rings:rings(v)}
 })
 const addresses=new Map()
 if(quarters?.version!==1||!quarters.entries?.length||!quarters.paths?.length||
    !quarters.beds?.length||!quarters.streets?.length)throw error()
 for(const [id,index,nr,x,z] of quarters.entries){
   const street=quarters.streets[index]
   if(!street||!Number.isInteger(id)||!Number.isFinite(x+z)||!/^\d+[a-z]?$/.test(nr))throw error()
   if(!addresses.has(id))addresses.set(id,[])
   addresses.get(id).push({street,nr,x,z})
 }
 for(const {id,street,nr,x,z} of frilopark)addresses.set(id,[{street,nr,x,z}])
 for(const [x,z,h] of quarters.beds)if(!Number.isFinite(x+z+h)||h<=0||h>1)throw error()
 // Feinere Rasenmaske und Wege über dem älteren Halbmeter-Raster. Die
 // amtlichen Verkehrsflächen und die Sitzplätze behalten Vorrang.
 const floors=['garden','slabs','drive','gravel']
 for(const [i,...v] of quarters.paths){
   if(!floors[i]||!v.length)throw error()
   areas.push({type:i?'yard':'garden',surface:floors[i],rings:rings(v)})
 }
 const streets=data.streets.map(([name,lines])=>({name,lines:lines.map(l=>line(l))}))
 for(const pts of [data.shrubs,data.crowns])for(const [x,z,h] of pts)
   if(!Number.isFinite(x+z+h)||x< -12800||x>11200||z< -9600||z>11200||h<=0||h>170)throw error()
 // Profilpositionen entsprechen den Originalreihen vor den handgesetzten Bäumen.
 if(forms&&(forms.version!==1||!Number.isInteger(forms.central)||forms.central<1||
    forms.profiles?.length!==forms.central+data.crowns.length||
    forms.profiles.some(v=>!Number.isInteger(v)||v<1||v>255||!(v&15))))throw error()
 const {tiles,patios,borders}=data
 plantedYards(areas,patios,data.shrubs,quarters.beds,data.crowns)
 // Blumenweg 1, 3a und 3b. Die Terrassen setzen am südlichen
 // Hausrand an und enden hinter den überdeckten Sitznischen.
 for(const [id,x,z] of [[191751631,210.50,234.44],[191751712,192.31,234.94],[191751711,176.42,234.79]]){
   if(!patios.some(p=>p[0]===id))patios.push([id,x,z,.99782,-.066,6.28,3.52])
 }
 for(const row of patios){
   const [id,x,z,dx,dz,w,d]=row
   if(row.length!==7||!row.every(Number.isFinite)||!Number.isInteger(id)||
      Math.abs(Math.hypot(dx,dz)-1)>.001||w<2||w>7||d<2||d>5)throw error()
   const at=(u,v)=>[x+dx*u-dz*v,z+dz*u+dx*v]
   areas.push({type:'patio',rings:[[...at(-w/2,0),...at(w/2,0),...at(w/2,d),...at(-w/2,d)]]})
 }
 for(const row of borders){
   if(row.length!==6||!row.every(Number.isFinite)||![0,1,2,3].includes(row[4]))throw error()
 }
 return {areas,streets,forms,tones,patches,walls:data.walls.map(rings),shrubs:data.shrubs,crowns:data.crowns,tiles,patios,borders,
    beds:quarters.beds,addresses}
}

// Kantenraster für genaue Abfragen der Bodenbedeckung. Lange Ringe
// werden nach Z-Bändern unterteilt. Innenhöfe bleiben ausgespart.
export function makeSurfaceIndex(areas){
 const cells=new Map(),key=(i,j)=>i*512+j
 for(const {rings,type,surface,kulisse} of areas){
   // Die Fortsetzung jenseits der Gemeinde verbindet die Karte optisch.
   // Die amtlichen Achsen und begehbaren Kontrollpunkte bleiben dieselben.
   if(kulisse)continue
   let left=Infinity,right=-Infinity,north=Infinity,south=-Infinity
   const rows=new Map()
   for(const ring of rings)for(let i=0,j=ring.length-2;i<ring.length;j=i,i+=2){
     const x=ring[j],z=ring[j+1],X=ring[i],Z=ring[i+1]
     left=Math.min(left,x);right=Math.max(right,x)
     north=Math.min(north,z);south=Math.max(south,z)
     if(z===Z)continue
     for(let row=Math.floor(Math.min(z,Z)/6);row<=Math.floor(Math.max(z,Z)/6);row++){
       if(!rows.has(row))rows.set(row,[])
       rows.get(row).push(x,z,X,Z)
     }
   }
   const region={type,surface,left,right,north,south,rows}
   for(let i=Math.floor(left/32);i<=Math.floor(right/32);i++)
    for(let j=Math.floor(north/32);j<=Math.floor(south/32);j++){
     const k=key(i,j)
     if(!cells.has(k))cells.set(k,[])
     cells.get(k).unshift(region)
    }
 }
 return (x,z,belag=false)=>{
   const list=cells.get(key(Math.floor(x/32),Math.floor(z/32)))
   if(!list)return
   for(const region of list){
     if(x<region.left||x>region.right||z<region.north||z>region.south)continue
     const e=region.rows.get(Math.floor(z/6))
     if(!e)continue
     let hit=false
     for(let j=0;j<e.length;j+=4){
       const a=e[j],b=e[j+1],c=e[j+2],d=e[j+3]
       if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)hit=!hit
     }
     if(hit)return belag===true?region.surface??region.type:region.type
   }
 }
}

// Die Bodenbedeckung fasst Busfahrt, Kurzzeitparkplätze und Bahnhofvorplatz
// als befestigte Fläche zusammen. Konturen der Fahrgassen nach SWISSIMAGE.
const corrections=[
 ['paved',[86,-205,111,-197,128,-194,194,-170,215,-163,264,-145,281,-139,276,-114,
   258,-100,214,-119,182,-130,144,-142,118,-154,102,-181,87,-187]],
 // Der Trichter an der Einfahrt lässt links den Grünkeil zur Strasse frei.
 ['parking',[215.72,71.99,216.53,70.76,214.12,68.18,218.02,64.42,225.72,64.62,
    225.14,69.35,224.41,69.75,224.78,71.12,220.41,71.57]],
 // Schrägplätze an der Südstrasse, gleich hinter der Hecke.
 ['parking',[-14.83,-172.66,-9.77,-167.62,-11.47,-165.06,-14.62,-168.21]],
 // Stichzufahrt an der Bergstrasse mit abgewinkelter gelber Parkreihe.
 ['parking',[777.61,-205.03,792.64,-216.67,794.15,-219.85,799.21,-222.45,
   803.13,-214.22,808.82,-215.44,811.86,-208.69,806.04,-205.41,807.25,-203.54,
   805.52,-202.16,803.24,-204.88,797.14,-204.11,792.11,-203.34,792.08,-199.29,
   784.28,-198.29,781.68,-201.32,779.27,-200.59]],
 ['parking',[-366.6,-231.22,-353.52,-228.77,-353.88,-225.28,-366.7,-227.3]],
 ['parking',[-346.05,-233.91,-331.52,-231.51,-332.05,-224.13,-346.75,-226.47]],
 ['parking',[-324.43,-223.68,-313.49,-220.65,-314.41,-217.34,-325.41,-220.08]],
 ['parking',[-327.18,-207.94,-310.59,-204.84,-314.09,-184.52,-329.08,-187.07]],
 ['bus',[-333.97,-220.39,-331.01,-227.28,-329.58,-233.3,-327.41,-237.68,-324.17,-240.04,
   -320.22,-241.05,-294.43,-241.7,-285.5,-241.61,-287.01,-236.23,-309.41,-235.66,
   -315.99,-233.53,-321.68,-228.74,-325.04,-223.65,-327.17,-219.44]],
 ['parking',[-385.88,-246.75,-375.42,-246.42,-375.49,-239.92,-385.96,-240.13]]
].map(([type,ring])=>({type,rings:[ring]}))

// Der Kieshof und die Betonplatte am Silopaar Rüttistaldenstrasse 8.
const farmyard=[
 // Ballenlager am Weierhaus. Zwei getrennte Einfahrten, Grasinsel am
 // Obstbaum und ein freier Gang durch die Stapel (SWISSIMAGE 2024).
 {type:"yard",surface:"gravel",rings:[[
   1100.7,-1635,1105.9,-1633,1104.2,-1629.6,1104,-1623.4,1107.8,-1622.8,
   1113.5,-1625.8,1118.4,-1625.4,1118,-1629,1136,-1622.5,1135.9,-1618.8,
   1139,-1615.8,1135.7,-1603.3,1135.3,-1599.1,1125.3,-1599.2,
   1124.8,-1602.6,1118.3,-1601.7,1112.4,-1601,1103.7,-1602.4,
   1102.7,-1600.6,1097.3,-1600.9,1097.3,-1604.6,1100.7,-1605.7,1102.7,-1609.2,1101.2,-1618.4,1100.8,-1626.4
 ]]},
 {type:"yard",surface:"gravel",rings:[[905,298,910,298,909,328,924,330,925,344,908,345,908,351,905,353,904,346,896,343,896,337,901,331,901,320]]},
 {type:"yard",surface:"slabs",rings:[[913.8,316.4,923.9,318.2,924,330.8,911.52,328.06]]}
]

export function layers(ways){
 const paved=ways.areas.filter(a=>a.type==='paved')
 const {tones,patches=[]}=ways.land??{}
 if(tones&&tones.length!==paved.length)throw Error('Huttwil · Belag und Vermessung passen nicht zusammen')
 // Durch die Gartenpolygone an Bern- und Langenthalstrasse laufen
 // schmale Hauswege. Deren Belag bis zur Schwelle sichtbar lassen.
 const ueberGarten=p=>p.einzeln||p.anschluss||p.tritt||p.tor||p.id===1441470||p.id===1441490
 const zufahrten=ways.aprons??[]
 const before=ways.areas.filter(a=>a.type==='garden')
 const after=ways.areas.filter(a=>a.type!=='garden')
 // Die Fahrgasse wird innerhalb des Busplatzes separat eingefärbt.
 const last=corrections.filter(a=>a.type!=='paved')
 return [...(ways.land?.areas.filter(a=>a.type==='field'||a.type==='crop')??[]),...before,
  ...(ways.land?.areas.filter(a=>['yard','grove','garden'].includes(a.type))??[]),
  ...zufahrten.filter(p=>!ueberGarten(p)),...(ways.rests??[]),...(ways.land?.areas.filter(a=>a.type==='patio')??[]),corrections[0],
  ...paved.map((a,i)=>tones?{...a,surface:tones[i]}:a),...patches,
  ...marktWestGround(),...mitteGround(),...stadtVorplatz(),...ostGround(),...friedhofGround(),
  ...friloSurfaces(),...garageSurfaces(),...poolSurfaces(),...farmyard,...worksGround(),...westGround(),...townGround(),...sportsAreas,
  ...westVorplatz(),...ostVorplatz(),...bernVorplatz(),...dorfBoden(),...luzernVorplatz(),...luzernOstGrund(),
  ...vorplaetze(),...tankGround(),...zufahrten.filter(ueberGarten),...last.filter(a=>a.type==='parking'),
  ...kantonsgrenze(ways.areas),
  ...after.filter(a=>a.type!=='paved'&&a.type!=='walk'&&a.type!=='island'),
  ...last.filter(a=>a.type==='bus'),...after.filter(a=>a.type==='walk'||a.type==='island'),
  ...parkingSurfaces()]
}
