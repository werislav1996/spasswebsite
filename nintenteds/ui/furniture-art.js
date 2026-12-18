// Kleine Möbelillustrationen. Grundausstattung und Katalog teilen sich
// Formen und Stofffarben, die Varianten folgen den Modellen aus rooms/.
const ink='#52463e',wood='#c38958',oak='#efbe82',milk='#fff1cc',sage='#89ac8e',
  pine='#537d70',clay='#df8168',sun='#f3b858',water='#8ec9d4',berry='#bc8095',dark='#50403c'
const path=(d,c='none',stroke=ink,w=2)=>`<path d="${d}" fill="${c}" stroke="${stroke}" stroke-width="${w}"/>`
const line=(d,c=ink,w=1.7)=>path(d,'none',c,w)
const rect=(x,y,w,h,c,r=2,stroke=ink)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" stroke="${stroke}"/>`
const oval=(x,y,rx,ry,c,stroke=ink)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" stroke="${stroke}"/>`
const dot=(x,y,c=ink,r=2)=>oval(x,y,r,r,c,'none')
const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('')
const feet=(x,y,h)=>rect(x,y,5,h,wood)+rect(75-x,y,5,h,wood)
const shine=d=>line(d,'#fff9df',2)
const pot=(x,y)=>`<g transform="translate(${x} ${y})">`+
  path('M0 0Q-11 0-10-9Q-1-9 0 0Q1-10 9-12Q12-3 0 0',sage)+path('M-7-1H7L5 7H-5Z',clay)+'</g>'

function home(key){
  switch(key){
    case 'blanket':return feet(14,42,12)+rect(10,26,60,23,wood,4)+
      path('M9 24Q9 17 15 17H65Q71 17 71 24V37H9Z',sun)+
      line('M11 24H69M13 33H67',milk,3)+line('M16 37V41M23 37V41M30 37V41M37 37V41M44 37V41M51 37V41M58 37V41M65 37V41')
    case 'sofa':return feet(14,44,10)+rect(12,13,56,31,pine,8)+
      rect(15,13,25,22,sage,6)+rect(40,13,25,22,sage,6)+
      path('M19 25L30 21Q33 20 34 24L37 33L24 37Z',sun)+
      rect(13,33,54,10,'#adc9a1',5)+line('M40 34V41')+
      path('M6 33C6 25 18 25 18 33V41H62V33C62 25 74 25 74 33V44Q74 49 68 49H12Q6 49 6 43Z',pine)+shine('M19 19Q20 17 24 17M44 17H51')
    case 'table':case 'dining':case 'terrace':return feet(16,32,21)+
      path('M7 29L16 18H64L73 29V35H7Z',oak)+rect(7,29,66,6,wood)+
      (key==='dining'?path('M31 18H49L52 39H28Z',milk)+line('M29 35H51',clay,2):
       key==='terrace'?pot(42,14)+line('M19 21L16 26M61 21L64 26',wood):
       path('M21 25L24 18H41L38 25Z',pine)+shine('M26 21H34'))
    case 'tv':return feet(16,44,10)+rect(11,37,58,12,wood,3)+rect(15,10,50,30,dark,4)+
      rect(19,14,42,21,'#7ca4ab',2,'none')+shine('M24 24L30 18M27 29L38 18')+dot(57,45,milk,1.6)
    case 'fridge':return feet(26,47,8)+rect(21,6,38,46,milk,6)+line('M21 36H59M28 21V31M28 41V46',ink,2.8)+
      path('M37 15L51 12L53 25L39 28Z',water)+dot(44,14,clay,3)+shine('M42 20L48 19M42 23L47 22')
    case 'chair':case 'stool':case 'towel':return feet(20,32,22)+line('M25 44H55',wood,4)+
      (key==='chair'?rect(20,9,40,24,wood,5)+rect(25,14,30,12,oak,3):'')+
      rect(16,29,48,9,key==='towel'?oak:clay,4)+
      (key==='towel'?rect(22,21,36,8,milk,4)+rect(26,13,32,8,water,4)+line('M27 25H34M49 17H54'):'')
    case 'bed':return feet(14,44,11)+rect(13,9,54,32,berry,6)+
      rect(16,15,23,13,milk,5)+rect(41,15,23,13,milk,5)+
      path('M12 24H68L72 38V47H8V38Z',berry)+path('M12 24H68L70 30H10Z',milk)+
      rect(8,43,64,7,wood,3)+line('M10 38H70','#f2b5ba',3)
    case 'wardrobe':case 'hutch':case 'dresser':case 'nightstand':{
      const tall=key==='wardrobe',low=key==='nightstand',x=tall?20:low?21:13,y=tall?8:low?27:20
      const c=tall?wood:key==='dresser'?milk:oak
      return feet(x+4,45,10)+rect(x,y,80-2*x,50-y,c,3)+rect(x-2,y-2,84-2*x,6,wood)+
        (tall||key==='hutch'?line(`M40 ${y+4}V49`)+dot(34,32)+dot(46,32):
         line(`M${x} ${y+4+(46-y)/2}H${80-x}`)+dot(40,y+8)+dot(40,45))+
        (low?rect(38,10,4,15,oak)+path('M32 6H48L52 18H28Z',sun):tall?'':pot(53,14))
    }
    case 'laundry':case 'bathbasket':return path('M21 25Q18 14 29 17Q32 6 43 14Q58 10 59 25Z',key==='laundry'?berry:water)+
      path('M15 23H65L60 49Q59 53 54 53H26Q21 53 20 49Z',oak)+
      line('M28 31L30 46M40 31V46M52 31L50 46M21 39H59',wood,3)+rect(14,21,52,7,wood,3)
    case 'rail':return rect(10,12,60,6,oak,3)+rect(22,11,36,41,sage,3)+
      line('M23 40H57M23 46H57',milk,3)+line('M29 16V33M50 16V28',pine)
    case 'tunnel':return path('M23 19L52 11C72 6 81 43 60 48L30 54Z',water)+
      line('M34 16Q53 21 47 51M46 13Q64 17 59 47',pine,3)+
      oval(26,36,16,19,sage)+oval(26,36,10,13,dark)+shine('M16 28Q19 22 24 22')
    case 'hammock':return feet(12,12,42)+
      path('M15 16Q40 38 65 16L65 26Q40 57 15 26Z',clay)+shine('M20 24Q40 42 60 24')+line('M9 54H21M59 54H71',ink,3)
    case 'board':return path('M10 39L41 11L70 21V28L39 53L10 46Z',wood)+
      path('M10 39L41 11L70 21L39 46Z',oak)+repeat(6,i=>line(`M${19+i*4} ${36-i*3.6}l19 6`,milk,2.5))
  }
}

function garden(key){
  switch(key){
    case 'shed':return rect(15,19,50,34,sage)+line('M18 30H62M18 38H62M18 46H62',pine)+
      path('M9 20L40 6L71 20L69 26L40 13L11 26Z',clay)+rect(28,25,24,28,oak)+
      line('M29 26L51 52M51 26L29 52',wood,3)+dot(34,39)
    case 'apple':return path('M34 54Q39 40 33 31H46Q43 43 47 54Z',wood)+
      path('M26 36C9 36 10 15 24 16C27 2 47 2 53 14C68 11 72 36 55 36Q46 44 26 36Z',sage)+
      dot(25,26,clay,4)+dot(41,15,clay,4)+dot(54,27,clay,4)+line('M33 24Q36 24 37 29M46 23Q44 23 43 26',pine,2.5)
    case 'bush':return path('M20 49C3 45 10 26 23 29C22 9 51 6 53 24C71 16 77 49 59 49Z',sage)+
      path('M23 49Q24 29 39 38Q55 23 59 49Z',pine)+line('M32 22L35 25L38 22M53 32L57 35L60 31',milk,2)
    case 'flowers':return line('M22 40L18 22M40 38V14M56 42L62 20',pine,3)+
      repeat(3,i=>`<g transform="translate(${19+i*21} ${i===1?16:23})">`+
        path('M0-7C7-13 12-6 7 0C13 7 5 12 0 7C-7 13-12 5-7 0C-12-7-6-12 0-7Z',[clay,milk,berry][i])+
        dot(0,0,sun,4)+'</g>')+path('M12 36H68L64 53H16Z',wood)+rect(9,34,62,6,oak)
  }
}

function tower(kind,c,i){
  const platform=(x,y,w,f)=>rect(x-5,y+4,10,48-y,oak)+
    repeat(Math.floor((40-y)/6),n=>line(`M${x-4} ${y+10+n*6}l8 2`,wood,1.6))+
    rect(x-w/2,y,w,7,f,3)
  const base=rect(12,48,56,7,wood,3)
  if(kind==='step')return platform(57,7,27,sun)+platform(37,20,24,sage)+platform(20,34,24,clay)+base
  if(kind==='tree')return platform(49,7,33,oak)+line('M37 14V25')+dot(37,24,clay,4)+platform(24,29,29,sage)+base
  return (i%2?platform(30,9,22,c)+platform(49,9,22,c):platform(37,9,43,c))+
    rect(16,8,46,8,c,4)+line('M54 17V32')+oval(54,34,5,5,sun)+base
}

function shelving(key,c,i){
  const full=key==='shelf'&&i<0,y=full?8:17
  return rect(17,y,46,54-y,wood)+rect(22,y+5,36,43-y,oak,1)+
    (i===2?line('M40 22V48')+dot(34,35)+dot(46,35):
      rect(23,36,6,12,pine,1)+rect(29,33,7,15,clay,1)+path('M36 34L42 32L46 46L40 48Z',milk)+
      (i===3?pot(50,39):dot(52,42,key==='toyShelf'?clay:sage,5))+
      rect(19,29,42,4,wood,1)+
      (full?rect(25,16,6,13,berry,1)+rect(31,14,7,15,pine,1)+rect(42,21,13,8,milk):
       key==='toyShelf'?dot(30,24,water,4)+dot(45,24,sun,4):''))+
    rect(14,y-1,52,6,c,2)
}

function textile(key,c,i){
  if(key==='floor4')return rect(10,14,60,36,oak,3)+
    repeat(12,n=>rect(12+n%4*14,16+Math.floor(n/4)*11,14,10.5,[clay,sage,sun,water,milk][n%5],1,'none'))
  if(key==='floor0'||key==='floor3'||i===0||i===4)return oval(40,33,33,18,c)+
    oval(40,33,27,13,'none',milk)+path('M29 33L40 27L51 33L40 39Z',milk,'none')
  return repeat(6,n=>line(`M7 ${20+n*5}h66`,wood,2))+
    rect(12,16,56,33,c,4)+rect(17,21,46,23,'none',3,milk)+
    line(i===1?'M22 32q4-6 9 0t9 0t9 0t9 0':'M27 33L33 28L40 34L47 28L53 33',milk,2.5)
}

function picture(c,i){
  const frame=rect(18,5,44,50,c,3)+rect(23,10,34,40,milk,1)+
    rect(26,13,28,34,[oak,water,'#494971',sage,'#ffd0a6'][i],0,'none')
  switch(i){
    case 0:return frame+dot(46,21,milk,5)+path('M26 39L37 20L50 39Z',berry,'none')+
      path('M26 42L46 30L54 37V47H26Z',pine,'none')+shine('M34 27L37 22L40 27')
    case 1:return frame+dot(32,20,milk,3)+path('M40 19V36H29Z',milk)+path('M29 37H52L47 43H34Z',wood)
    case 2:return frame+dot(46,21,sun,5)+dot(44,19,'#494971',4)+
      path('M28 47Q27 40 32 36L30 27L36 30L42 27L40 36Q45 41 44 47Z','#232735','none')+
      line('M41 45Q51 45 49 38','#232735',3)
    case 3:return frame+line('M31 46V30M40 46V22M49 46V35',pine,2.5)+
      dot(32,29,milk,5)+dot(42,22,clay,6)+dot(47,35,milk,5)+dot(32,29,sun)+dot(42,22,sun)+dot(47,35,sun)
    case 4:return frame+path('M29 47L30 21L37 27H43L50 21L51 47Z','#6b6873')+
      dot(35,33,sun,3)+dot(45,33,sun,3)+dot(40,39,dark,2)+shine('M28 39L34 40M46 40L52 39')
  }
}

function goods(key,c,i){
  switch(key){
    case 'basket':case 'nest':return (i===3?feet(18,9,20):'')+path('M11 31Q8 15 40 15T69 31L65 42Q63 50 40 50T15 42Z',c)+
      oval(40,30,23,9,milk)+path('M10 29Q40 45 70 29L66 42Q40 59 14 42Z',c)+
      (i===4?repeat(5,n=>dot(20+n*10,44-Math.abs(2-n)*2,milk,3)):
       i===2?line('M20 37Q40 45 60 37M21 43Q40 51 59 43',wood,2):line('M21 40Q40 48 59 40',milk,2.5))
    case 'pillow':return i===0||i===3?
      path('M27 22C23 3 55 1 52 20C74 13 75 44 55 41C66 59 37 64 37 49C24 63 8 46 22 37C4 37 8 14 27 22Z',c)+oval(39,32,11,10,i?milk:sun):
      path('M15 28Q9 9 25 17Q40 12 55 17Q72 9 65 28V39Q71 54 54 47Q40 52 25 47Q9 54 15 39Z',c)+
      shine('M22 24Q34 20 48 22')+line('M20 39Q37 46 60 39',milk,2.4)+dot(40,32,milk,3)
    case 'tree':case 'post':case 'step':return tower(key,c,i)
    case 'box':case 'carton':return path('M15 23L24 15H56L65 23V50H15Z',wood)+rect(15,23,50,28,oak)+
      path('M15 23L6 32H31L40 23L49 32H74L65 23Z',milk)+
      (key==='carton'?dot(28,40,clay,5)+dot(40,40,pine,5)+dot(52,40,berry,5):i<0?rect(32,38,16,6,dark,3):rect(21,36,38,9,c)+line('M28 40H35M45 40H52',milk,2))
    case 'cave':case 'igloo':return path('M9 47Q9 11 40 11T71 47Q40 57 9 47Z',c)+
      path('M23 46Q23 24 40 24T57 46Q40 51 23 46Z',dark)+oval(40,46,14,4,milk)+
      (i===1?line('M21 20L25 24M33 15L35 20M47 15L45 20M59 20L55 24',milk,3):
       i===4?oval(40,10,6,6,berry):i===3?path('M9 21L40 5L71 21L68 26L40 12L12 26Z',oak):shine('M19 28Q24 18 34 17'))
    case 'rug':case 'floor0':case 'floor1':case 'floor2':case 'floor3':case 'floor4':return textile(key,c,i)
    case 'fountain':return path('M13 34H67L62 48Q40 58 18 48Z',c)+oval(40,34,27,9,milk)+oval(40,34,23,6,water,'none')+
      rect(35,23,10,13,milk,3)+path('M40 27Q23 22 27 14Q35 9 40 21Q39 5 46 7Q51 8 45 20Q55 12 57 19Q57 24 40 27Z',water)+shine('M23 45Q28 48 34 48')
    case 'lamp':return rect(37,22,6,29,wood)+oval(40,51,15,4,oak)+
      line('M53 25V36')+dot(53,37,wood,2.5)+
      (i===1||i===4?oval(40,19,16,14,c)+shine('M31 18Q31 13 37 11'):
      path('M22 29L29 8H51L58 29Z',c)+oval(40,29,18,4,milk)+shine('M29 23L33 12'))
    case 'bench':return feet(15,32,21)+rect(12,13,56,20,c,4)+
      line(i%2===1?'M22 14V32M34 14V32M46 14V32M58 14V32':'M13 20H67M13 26H67')+
      rect(9,31,62,9,i<0?sun:c,3)+line('M11 34H69',milk,2)
    case 'shelf':case 'toyShelf':return shelving(key,c,i)
    case 'art':return picture(c,i)
    case 'bowls':return repeat(2,n=>`<g transform="translate(${n*35} ${n?-4:5})">`+
      path('M9 26H36L39 42Q23 48 6 42Z',n?pine:c)+oval(22.5,26,14,6,milk)+
      oval(22.5,26,10,3,n?water:wood,'none')+dot(22.5,38,milk,2.4)+'</g>')
    case 'sill':return rect(18,7,44,36,milk,3)+rect(22,11,36,28,water,0,'none')+
      line('M40 11V36M22 21H58',milk,3)+path('M19 42V55L31 42M61 42V55L49 42',wood)+
      (i===3?path('M10 34V19L40 6L70 19V34H65V23L40 12L15 23V34Z',pine):
       i===1||i===4?repeat(5,n=>oval(20+10*n,32,7,n===2?10:7,n%2?milk:c)):'')+
      rect(9,38,62,7,wood,3)+(i===2?oval(40,34,31,8,c)+line('M15 34Q40 43 65 34',wood,2):
      rect(11,30,58,10,c,5)+shine('M17 34H33'))
  }
}

const tones={basket:sage,bench:wood,cave:clay,lamp:sun,shelf:oak,toyShelf:pine,floor0:pine,floor1:water,floor2:sage,floor3:water}
export function furnitureArt(item){
  const key=item.type||item.id
  const c=Number.isInteger(item.color)?'#'+item.color.toString(16).padStart(6,'0'):(tones[key]||oak)
  const drawing=home(key)||garden(key)||goods(key,c,item.variant??-1)
  if(!drawing)return ''
  return '<svg class="furnitureArt" aria-hidden="true" viewBox="0 0 80 64">'+
    '<ellipse cx="40" cy="53" rx="29" ry="4.5" fill="#88552a" opacity=".15" stroke="none"/>'+
    '<g stroke="'+ink+'" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round">'+drawing+'</g></svg>'
}
