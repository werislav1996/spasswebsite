import {hofband} from './hofkanten.js'
import {gussdeckel} from './strassenbelag.js'
// Quartierstrassen vom Brunnenplatz nach aussen. Die Mitte kommt aus dem
// amtlichen Strassenverzeichnis, der genaue Fahrbahnrand aus MOPUBE.
// Viele der schmalen Strassen haben hier gar kein separates Trottoir.
import {atWestbruecke} from './westbruecken.js'
import {trailGrade} from './hangwege.js'
import {atUnderpass} from './langenthal.js'
const names=new Set([
  'Spitalstrasse','Mühleweg','Eriswilstrasse','Pappelweg','Allmendstrasse',
  'Thomasbodenstrasse','Dornackerweg','Schultheissenstrasse','Flurweg',
  'Heimstrasse','Südstrasse','Höhenweg','Meisenweg','Sonnhaldenstrasse',
  'Floraweg','Sonneggstrasse'
])
const outer=new Set([
  'Weidweg','Alpenstrasse','Blumenweg','Mühlerain','Moosstrasse','Fluhstrasse',
  'Bergstrasse','Krummackerweg','Hohlenstrasse','Tscharandistrasse','Walkestrasse',
  'Haldenstrasse','Bernstrasse','Langenthalstrasse','Lindenstrasse','Bubenbergstrasse',
  'Ettishäusern','Rainweg','Rüttistaldenstrasse','Dählenweg','Nelkenweg','Eichenweg',
  'Lerchenweg','Ahornweg','Hirschmattstrasse','Weierackerweg','Birkenweg',
  'Signalstrasse','Burgstrasse','Rosenweg','Hübeliwaldweg','Friloweg',
  'Weierhausstrasse','Fiechtenstrasse','Industriestrasse','Ibachstrasse',
  'Feldstrasse','Brückenstrasse','Alte Rohrbachstrasse','Ziegelbachstrasse',
  'Gartenstrasse','Kammernwaldstrasse','Thülboden','Hubweg',
  'Roggenweg','Weierhaus','Kornstrasse','Ringstrasse',
  'Lochmühleweg','Silostrasse','Neuhausstrasse','Wiesenstrasse',
  'Buchenweg','Schwende','Häbernbadstrasse','Rotbachweg',
  'Tannenweg','Fiechtenberg','Bäch','Fiechtenmühle',
  'Heirihüsli','Feldmoos','Widisberg','Huttwilwald'
])
const clip=t=>Math.max(0,Math.min(1,t))
const key=(x,z)=>Math.floor(x/16)*1024+Math.floor(z/16)
const hard=new Set(['paved','yard','parking'])
const openLand=new Set(['field','crop','grove','forest',undefined])

// Ausgehend vom Achsabschnitt im Zentrum einer Parzellenzufahrt ist die
// Zuordnung in Kreuzungen mehrdeutig. Darum auch die Nachbarachsen indizieren.
function axes({land}){
  const cells=new Map()
  for(const {name,lines} of land?.streets??[]){
    for(const line of lines)for(let i=2;i<line.length;i+=2){
      const x=line[i-2],z=line[i-1],a=line[i]-x,b=line[i+1]-z
      const len=Math.hypot(a,b)
      if(!len)continue
      const e={name,x,z,dx:a/len,dz:b/len,len}
      for(let j=Math.floor((Math.min(x,x+a)-7)/16);j<=Math.floor((Math.max(x,x+a)+7)/16);j++)
        for(let k=Math.floor((Math.min(z,z+b)-7)/16);k<=Math.floor((Math.max(z,z+b)+7)/16);k++){
          const id=j*1024+k
          if(!cells.has(id))cells.set(id,[])
          cells.get(id).push(e)
        }
    }
  }
  return (x,z)=>{
    if(x< -2188||x>1788||z< -2388||z>1388||(z>788&&x> -1212)||(z< -1388&&x<212))return
    const cell=cells.get(key(x,z))
    if(!cell)return
    let best=49,chosen
    for(const e of cell){
      const s=Math.max(0,Math.min(e.len,(x-e.x)*e.dx+(z-e.z)*e.dz))
      const a=e.x+s*e.dx,b=e.z+s*e.dz,d=(x-a)**2+(z-b)**2
      if(d<best){
        best=d;chosen={x:a,z:b,dx:e.dx,dz:e.dz,name:e.name}
      }
    }
    return chosen&&(names.has(chosen.name)||outer.has(chosen.name))?chosen:null
  }
}

// Schmaler Randabschluss nur an der Grenze zwischen Strasse und
// Gartengrundstück. Einfahrten erhalten ein flaches Pflasterband.
export function roadMargins(ways){
  const result=[]
  if(!ways.cover||!ways.land?.streets)return result
  const nearest=axes(ways)
  for(const {type,rings} of ways.areas){
    if(type!=='road')continue
    for(const ring of rings)for(let i=0,j=ring.length-2;i<ring.length;j=i,i+=2){
      const a=ring[j],b=ring[j+1],X=ring[i]-a,Z=ring[i+1]-b
      const len=Math.hypot(X,Z),dx=X/len,dz=Z/len
      if(len<.18)continue
      const n=Math.ceil(len/1.35)
      for(let k=0;k<n;k++){
        const x=a+(k+.5)*X/n,z=b+(k+.5)*Z/n
        const axis=nearest(x,z)
        if(atUnderpass(x,z)||atWestbruecke(x,z,.91))continue
        // Die AV führt den Fussdurchgang am Friloweg als Teil der
        // Strasse. In der Unterführung liegen bereits Betonplatten.
        if(x> -821&&x< -811&&z> -370&&z< -358){
          const s=x+817.98,d=z+360.13
          if(Math.abs(s*.89778+d*.44046)<2.65&&s*.44046-d*.89778<8.65)continue
        }
        if(!axis||Math.abs(dx*axis.dx+dz*axis.dz)<.61)continue
        // Die nördliche Gabelung der Allmendstrasse ist gemäss
        // SWISSIMAGE ein Feldweg mit zwei Fahrspuren, ohne Einfassung.
        if(x>660&&x<690&&z< -194.25+.375*(x-689)&&z> -206&&dx>0)continue
        if(ways.cover(x+dz*.31,z-dx*.31)!=='road')continue
        const outside=ways.cover(x-dz*.24,z+dx*.24),drive=hard.has(outside)
        // Aussen an der Weide läuft der Asphalt in feinen Splitt aus.
        // Das Feld oberhalb der Fahrbahn bleibt unbefestigt. Fehlende
        // Klassierung am Parzellenrand genügt nicht für einen Randstein.
        const verge=outer.has(axis.name)&&openLand.has(outside)
        if(!drive&&outside!=='garden'&&!verge)continue
        const join=ways.cover(x-dz*.06,z+dx*.06)
        if(join==='walk'||join==='road'||join==='island')continue
        const s=k/n,t=(k+1)/n
        result.push({x:a+s*X,z:b+s*Z,u:a+t*X,v:b+t*Z,drive,verge,name:axis.name})
      }
    }
  }
  return result
}

// Im Höhenraster ragen manche Böschungen bis in die Fahrbahn.
// Quer zur vermessenen Kante auf der Strasse abtasten. Ein Bezug
// zur Achse allein wäre an engen Abzweigungen mehrdeutig.
export function shapeRoads(ways,height,margins){
  const changes=new Map()
  for(const {x,z,u,v} of margins){
    const len=Math.hypot(u-x,v-z),dx=(u-x)/len,dz=(v-z)/len
    const X=(u+x)*.5,Z=(v+z)*.5
    if(ways.cover(X+dz*1.88,Z-dx*1.88)!=='road')continue
    const y=(s,t)=>height(X+dx*s+dz*t,Z+dz*s-dx*t)
    for(let a=Math.ceil(X-2.6);a<=X+2.6;a++)for(let b=Math.ceil(Z-2.6);b<=Z+2.6;b++){
      const s=(a-X)*dx+(b-Z)*dz,t=(a-X)*dz-(b-Z)*dx
      const end=Math.abs(s)-len*.5
      if(end>.88||t< -2.2||t>1.45)continue
      const left=y(s-.55,1.46),right=y(s+.55,1.46)
      if(Math.abs(left-right)>.44)continue
      const centre=(left+2*y(s,1.46)+right)*.25
      const grade=Math.max(-.029,Math.min(.029,y(s,1.96)-y(s,.96)))
      const target=centre+grade*(t-1.46)
      const offset=Math.abs(target-height(a,b))
      if(offset<=.046)continue
      const id=a*8192+b
      // Hohe Stützmauern liegen zum Teil unmittelbar hinter der Fahrbahn.
      // Dort die Angleichung auf den ersten Rasterpunkt beschränken.
      const limit=clip((offset-1.1)/1.9)
      const weight=clip((.88-end)/.88)*clip((1.45-t)/.86)*clip((2.2-.98*limit+t)/(1.28-.74*limit))*clip((offset-.046)/.117)
      // Bei benachbarten Strassen auf verschiedenen Höhen gewinnt
      // jeweils die nächste Kante. Keinen Damm über die untere Strasse legen.
      const score=weight/(.33+Math.abs(t))
      if((changes.get(id)?.score??0)>=score)continue
      if(t<0){
        const type=ways.cover(a,b)
        if(t< -.66&&ways.cover(a-dz*.72,b+dx*.72)==='road')continue
        if(type!=='garden'&&!openLand.has(type)&&!hard.has(type))continue
      }
      changes.set(id,{a,b,weight,target,score})
    }
  }
  if(ways.cover)trailGrade(changes,height,ways.cover,margins,ways.trails)
  return changes
}

// Für die Darstellung nur Zellen im Nahbereich vorhalten. Lose
// Rinnensteine bleiben auf der Strassenseite der Vermessungsgrenze.
export function marginTiles(margins,deckel=[]){
  const cells=new Map()
  for(const items of [margins,deckel])for(const item of items){
    const x=Math.floor(item.x/32)*32,z=Math.floor(item.z/32)*32,k=key(x,z)
    if(!cells.has(k))cells.set(k,{bounds:[x-2,z-2,x+34,z+34],margins:[]})
    cells.get(k).margins.push(item)
  }
  return [...cells.values()]
}

export function drawMargins(margins,base,tile,quad){
  const out={side:[],gutter:[],lip:[],drain:[],grit:[]}
  for(const item of margins){
    if(item.trottoir!==undefined){hofband(out,item,base,tile,quad);continue}
    if(item.stil!==undefined){gussdeckel(out,item,base,tile,quad);continue}
    const {x,z,u,v,drive,verge}=item
    const dx=u-x,dz=v-z,len=Math.hypot(dx,dz)
    const p=(t,d)=>[x+dx*t+dz*d/len,z+dz*t-dx*d/len]
    const band=(target,l,r,a,b,y)=>{
      tile([p(l,a),p(r,a),p(r,b),p(l,b)],target,(x,z)=>base(x,z)+y)
    }
    // Die Seiten der Steine reichen durch den Belag. So bleibt auch
    // in der Fuge und bei schrägem Blick aus einem tieferen Hof kein Spalt.
    const stone=(target,l,r,a,b,y)=>{
      band(target,l,r,a,b,y)
      const sections=[[l,a],[r,a],[r,b],[l,b]]
      let prev
      for(let j=0;j<=4;j++){
        const [X,Z]=p(...sections[j%4]),h=base(X,Z)
        const next=[[X,h+y,Z],[X,h-.045,Z]]
        if(prev)quad(out.side,prev[0],next[0],next[1],prev[1])
        prev=next
      }
    }
    const gap=.009/len
    if(verge){
      // Unregelmässige Breite, jedoch dieselbe Breite auf beiden Seiten
      // eines gemeinsamen Stützpunktes. Kein erhöhter Abschluss.
      const width=(a,b)=>.085+.073*Math.abs(Math.cos(a*1.35+b*.912))
      tile([p(0,-width(x,z)),p(1,-width(u,v)),p(1,.018),p(0,.018)],
        out.grit,(x,z)=>base(x,z)+.006)
      // Kleine Splittnester innerhalb des Kiesbands, in der Nähe
      // sichtbar. Schmale Seitenstücke und Einfahrten bleiben frei.
      const muster=Math.abs(Math.round(x*149+z*123))
      if(len>.51&&muster%4===1){
        for(let j=0;j<3;j++){
          const t=.21+j*.227+(muster%11)*.012
          const d=-.017-((muster+j*5)%9)*.006
          const r=(.02+((muster+j*3)%7)*.004)/len
          tile([p(t-r,d-.011),p(t+r,d-.017),p(t+r*.4,d+.018),p(t-r,d+.012)],
            j===1?out.lip:out.side,(x,z)=>base(x,z)+.012)
        }
      }
    }else if(drive&&x>216.91&&x<224.33&&Math.abs(z-70.56-(x-216.91)*1.6/7.41)<.021){
      // Südliche Einfahrt Oberdorfparkplatz. Die Gitterfuge bleibt
      // unter der Bodenfarbe der Vortrittslinie. Bauform nachgebildet.
      band(out.gutter,0,1,-.162,.094,.007)
      band(out.drain,gap,1-gap,-.112,.042,.012)
      const bars=Math.ceil(len/.071)
      for(let j=0;j<bars;j++){
        const t=(j+.5)/bars
        band(out.gutter,t-.013/len,t+.013/len,-.1,.032,.016)
      }
    }else if(drive){
      // Flach durch die Zufahrt. Die kleine Querfuge teilt die beiden Steine.
      stone(out.gutter,gap,.5-gap,.007,.186,.009)
      stone(out.gutter,.5+gap,1-gap,.007,.186,.009)
    }else{
      stone(out.gutter,gap,1-gap,.105,.238,.008)
      stone(out.lip,gap,1-gap,.002,.105,.024)
      // Vereinzelte modellierte Schlitzroste neben dem Randstein.
      if(len>.82&&Math.abs(Math.round(x*17+z*5))%23===0){
        const a=.246/len
        band(out.drain,.5-a,.5+a,.11,.391,.012)
        for(let j=-4;j<=4;j++){
          const t=.5+j*.05/len
          band(out.side,t-.012/len,t+.012/len,.13,.367,.015)
        }
      }
    }
  }
  return out
}
