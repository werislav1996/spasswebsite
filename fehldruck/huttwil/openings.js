// Eine Fassadenachse belegt einen Texel. Für den ganzen Fensterrahmen
// gilt dieselbe Geschossgrenze, auch über mehrere Wanddreiecke hinweg.
import {eaveProfile} from './homes.js'
import {roofLimit} from './eaves.js'

export function headroom(f,walls,roofs){
 const top=eaveProfile(f,walls)
 // Auch eine vorstehende Traufe oder ein tieferes Vordach erfassen.
 const limit=u=>roofLimit(roofs,f.x+u*f.dx-.13*f.dz,f.z+u*f.dz+.13*f.dx)
 return (u,w=0)=>{
   const head=top(u,w)-.25
   if(!Number.isFinite(head))return -Infinity
   if(!w)return Math.min(head,limit(u))
   let h=Math.min(head,limit(u-w),limit(u),limit(u+w))
   for(let t=.52;t<2*w-.05;t+=.52)h=Math.min(h,limit(u-w+t))
   return h
 }
}

export function windowTable(T){
 const bytes=[],width=512
 const stats={bays:0,open:0,shortened:0}
 function record(f){
   const {pitch:p,floor:h,shift=0}=f
   if(!p||!h)return 0
   const span=Math.round(f.len/p)
   // Auch die erste und letzte, durch eine Tür versetzte Achse prüfen.
   const start=bytes.length/4+1,shop=f.treatment>=4096
   const half=shop?p*.407:Math.min(p*.47,Math.max(1.09,Math.min(p*.32,.804)+.143))
   f.windowRows=[]
   for(let i=-1;i<=span+1;i++){
     const u=(i+.5)*p-shift
     let rows=0
     if(u-half>.022&&u+half<f.len-.022&&(f.glasschacht===undefined||Math.abs(u-f.glasschacht)>1.18)){
       const available=f.clear(u,half)-f.h
       // Das höchste Element ist der Sturz bzw. das obere Fensterband.
       const crown=shop?h*.80:h*.5+Math.min(.886,h*.285)+.153
       rows=Math.max(0,Math.floor((available-crown)/h)+1)
       // Geschosse begrenzen die maximale Zahl der Öffnungen. Die
       // lokale Traufe kann z.B. auf der Hangseite weniger zulassen.
       if(f.ausbau?.etagen)rows=Math.min(rows,f.ausbau.etagen)
       stats.bays++
       stats.open+=rows
       if(f.top-f.h>=crown+rows*h)stats.shortened++
     }
     f.windowRows[i]=rows
     bytes.push(rows,Math.min(span,255),0,255)
   }
   return start
 }
 function bind(material){
   if(!material.uniforms)return
   const height=Math.max(1,Math.ceil(bytes.length/(width*4)))
   const data=new Uint8Array(width*height*4)
   data.set(bytes)
   const map=new T.DataTexture(data,width,height,T.RGBAFormat,T.UnsignedByteType)
   map.magFilter=map.minFilter=T.NearestFilter
   map.generateMipmaps=false
   map.needsUpdate=true
   material.uniforms.windowLimits={value:map}
   material.uniforms.windowRows={value:height}
   material.addEventListener('dispose',()=>map.dispose())
 }
 return {record,bind,stats}
}
