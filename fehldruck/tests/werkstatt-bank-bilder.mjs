// Seitenbilder aus derselben montierten Geometrie wie die Handansicht.
// Node 22+ · node tests/werkstatt-bank-bilder.mjs [Modell-ID …]
import {probe} from './animationsprobe.mjs'
import {modelle} from '../werkstatt-suche.js'
import {writeFileSync,mkdirSync} from 'node:fs'
import {crc32,deflateSync} from 'node:zlib'

function u32(x){const b=Buffer.alloc(4);b.writeUInt32BE(x);return b}
function chunk(name,data){const b=Buffer.concat([Buffer.from(name),data]);return Buffer.concat([u32(data.length),b,u32(crc32(b))])}
function png(w,h,image){return Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',Buffer.concat([u32(w),u32(h),Buffer.from([8,6,0,0,0])])),chunk('IDAT',deflateSync(image,{level:8})),chunk('IEND',Buffer.alloc(0))])}

// Orthografische Projektion mit zweifacher Abtastung je Achse.
const xw=336,yh=146,W=xw*2,H=yh*2
function render(id){
 const p=probe(id);p.draw();p.b.updateWorldMatrix(true,true)
 const inverse=p.b.matrixWorld.clone().invert(),pos=new THREE.Vector3(),list=[]
 let xo=Infinity,yo=Infinity,x1=-Infinity,y1=-Infinity
 p.b.traverseVisible(m=>{
  if(!m.isMesh||m.material.defines?.INK||!m.geometry.attributes.paint)return
  const t=inverse.clone().multiply(m.matrixWorld),a=m.geometry.attributes.position,c=m.geometry.attributes.paint.array
  const verts=new Float64Array(a.count*3)
  for(let i=0,j=0;i<a.count;i++){
   pos.fromBufferAttribute(a,i).applyMatrix4(t)
   const x=pos.z-pos.x*.11,y=-pos.y+pos.x*.22+.022*pos.z
   verts[j++]=x;verts[j++]=y;verts[j++]=pos.x+pos.y*.22+pos.z*.11
   if(c[i*4+3]>16)continue
   xo=Math.min(xo,x);yo=Math.min(yo,y);x1=Math.max(x1,x);y1=Math.max(y1,y)
  }
  list.push([verts,m.geometry.index.array,c])
 })
 // Pro Pixel bestimmt die vorderste Dreiecksfläche die Farbe.
 const scale=.94*Math.min(W/(x1-xo),H/(y1-yo)),mid=(xo+x1)*.5,yc=(yo+y1)*.5
 const depth=new Float32Array(W*H).fill(-Infinity),colour=new Uint8ClampedArray(W*H*3)
 for(const [v,I,C] of list){
  for(let i=0;i<v.length;i+=3){v[i]=(v[i]-mid)*scale+W*.5;v[i+1]=(v[i+1]-yc)*scale+H*.5;v[i+2]*=scale}
  for(let i=0;i<I.length;i+=3){
   const a=I[i]*3,b=I[i+1]*3,c=I[i+2]*3,k=I[i]*4
   if(C[k+3]>16)continue
   const ax=v[a],ay=v[a+1],az=v[a+2],bx=v[b],by=v[b+1],bz=v[b+2],cx=v[c],cy=v[c+1],cz=v[c+2]
   const u=bx-ax,r=by-ay,e=cx-ax,f=cy-ay,g=bz-az,l=cz-az,S=u*f-r*e
   if(Math.abs(S)<1e-7)continue
   const nx=(r*l-f*g)/S,ny=(e*g-u*l)/S,inv=1/Math.sqrt(1+nx*nx+ny*ny)
   const light=(.52-.79*ny-.34*nx)*inv,bright=.63+.88*Math.max(0,light),spec=(C[k+3]===4?45:15)*Math.max(0,1-inv)
   const R=C[k]*bright+spec,G=C[k+1]*bright+spec,B=C[k+2]*bright+spec
   const xmin=Math.max(0,Math.ceil(Math.min(ax,bx,cx))),xmax=Math.min(W-1,Math.max(ax,bx,cx)),ymin=Math.max(0,Math.ceil(Math.min(ay,by,cy))),ymax=Math.min(H-1,Math.max(ay,by,cy))
   for(let y=ymin;y<=ymax;y++)for(let x=xmin;x<=xmax;x++){
    const h=((x-ax)*f-(y-ay)*e)/S,k=((y-ay)*u-(x-ax)*r)/S;if(h<0||k<0||h+k>1)continue
    const d=az+g*h+l*k,j=y*W+x;if(d<=depth[j])continue
    colour[3*j]=R;colour[3*j+1]=G;colour[3*j+2]=B;depth[j]=d
   }
  }
 }
 // Vier Abtastwerte liefern die Deckkraft der transparenten Kontur.
 const output=Buffer.alloc((1+4*xw)*yh)
 let ii=0,seen=0
 for(let y=0;y<H;y+=2){
  ii++
  for(let x=0;x<W;x+=2){
   let n=0,a=0,b=0,c=0
   for(const j of [x+W*y,x+W*y+1,x+W*y+W,x+W*y+W+1])if(isFinite(depth[j])){
    n++;a+=colour[j*3];b+=colour[j*3+1];c+=colour[j*3+2]
   }
   if(n)seen++
   output[ii++]=a/n;output[ii++]=b/n;output[ii++]=c/n;output[ii++]=n*255/4
  }
 }
 if(seen<400)throw Error('Leeres Profil für '+id)
 return png(xw,yh,output)
}

const ordner=new URL('../werkstatt-bilder/',import.meta.url)
mkdirSync(ordner,{recursive:true})
const auswahl=process.argv.length>2?process.argv.slice(2):modelle
for(const id of auswahl){
 if(!modelle.includes(id))throw Error('Unbekanntes Modell '+id)
 writeFileSync(new URL(id+'.png',ordner),render(id))
}
console.log(auswahl.length,'Seitenbilder aktualisiert')
