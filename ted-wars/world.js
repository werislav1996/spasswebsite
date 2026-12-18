/* Landschaftspläne, Teamprofile und versioniertes Kartenformat. Keine DOM-Abhängigkeit. */
(function(root){
  'use strict';
  // Höhen der acht Inselabschnitte, Bauformen und Oberflächen sind pro Schauplatz festgelegt.
  const themes = [
    ['classic','Die alte Insel','Wiesenerde','#8ac7d1','#eadfba','#875433','#a6cb58','chalet', [60,67,72],[]],
    ['kitchen','Martins Burgerküche','Sesambrot','#ffb480','#fff3b6','#a95028','#ffd45a','burger',[55,64,67,64],[615,560,560,690,505,625,530,625]],
    ['tree','Riesiger Katzenbaum','Sisal','#88cbb5','#fff0b5','#906043','#f0c487','post',[76,79,83,88],[655,455,650,515,665,405,595,650]],
    ['alps','Schweizer Alpen','Firn','#68b8ec','#e5fcff','#536d85','#f6ffff','peak',[60,67,76,72],[640,420,585,630,475,655,445,605]],
    ['lake','Zürichsee','Seekies','#62b2ce','#ffdd9c','#446f78','#c2d595','sail',[62,69,73],[590,550,655,710,675,620,525,605]],
    ['factory','Nassfutterfabrik','Wellblech','#688f9b','#ffcc97','#475766','#dfaa48','can',[41,48,41,53],[580,580,480,680,680,480,580,580]],
    ['office','Dianas Büro','Aktenstapel','#c6b7ee','#fff4db','#815060','#ffae85','folder',[84,78,84],[625,515,615,530,630,485,580,630]],
    ['pirate','Pirateninsel','Tropenholz','#4fbac6','#ffefaf','#9a5c37','#91ca49','palm',[57,60,64,69],[570,610,510,675,690,610,490,620]],
    ['grave','Friedhof','Graberde','#383858','#af96bd','#474258','#94ad75','stone',[48,51,47,43],[630,590,545,650,560,510,620,660]],
    ['space','Weltraumstation','Titanplatten','#171931','#664b8e','#464169','#7af1e5','satellite',[81,88,74,86],[525,665,480,600,600,480,665,525]],
    ['temple','Antiker Katzentempel','Sandstein','#e39965','#ffe5b4','#a05839','#ffcd6b','idol',[50,57,58,65],[670,610,550,460,460,550,610,670]],
    ['chocolate','Schokoladenfabrik','Praliné','#e898ad','#fff0cd','#603133','#faad77','bar',[67,72,76,79],[575,490,600,645,505,560,495,660]],
    ['airport','Flughafen','Asphalt','#6599cf','#fce4d0','#424d66','#f6da73','plane',[71,76,83],[635,635,635,520,635,635,555,635]],
    ['site','Baustelle','Beton','#e78656','#f9d39b','#665e57','#ffbd30','crane',[43,43,50,55],[670,550,430,630,520,620,450,650]],
    ['washer','Waschmaschine','Emaille','#72bddd','#d5faf9','#386392','#97efeb','drum',[72,79,86,91],[475,580,645,700,700,645,580,475]],
    ['lounge','Wohnzimmer','Sofapolster','#da846f','#ffe3ac','#883c40','#eb9478','sofa',[53,60,65,69],[570,475,565,645,645,565,475,570]]
  ].map(([id,name,material,sky,haze,soil,rim,motif,notes,heights])=>({id,name,material,sky,haze,soil,rim,motif,notes,heights}));
  const theme=id=>themes.find(t=>t.id===id)||themes[0];
  const cast={ted:'Ted',lara:'Lara',martin:'Martin',diana:'Diana',general:'General Ted',king:'King Ted',cyber:'Cyber-Lara',commander:'Kommandantin Diana'};
  const face=id=>({general:'ted',king:'ted',cyber:'lara',commander:'diana'})[id]||id;
  const defaults=[
    ['Katzenkommando','#89c64d','ted','lara','Ohne','Pfote','Fanfare','Frech'],
    ['Team Chaos','#f28249','martin','diana','Ohne','Kreuz','Rock','Trocken'],
    ['Dosenwache','#59b6ee','general','cyber','Helm','Stern','Marsch','Befehl'],
    ['Kartonadel','#d581db','king','commander','Krone','Pfote','Walzer','Frech']
  ].map(([name,color,a,b,hat,grave,music,voice])=>({name,color,hat,grave,music,voice,members:[a,b].map(role=>({role,name:cast[role]}))}));
  const options={hat:['Ohne','Helm','Krone','Zylinder','Piratenhut'],grave:['Pfote','Kreuz','Stern'],music:['Fanfare','Rock','Marsch','Walzer'],voice:['Frech','Trocken','Befehl']};
  const clean=(s,n,fallback)=>typeof s==='string'&&s.trim()?s.trim().slice(0,n):fallback;
  function teams(input){
    return defaults.map((d,i)=>{
      const a=input?.[i],o={...d,name:clean(a?.name,20,d.name),color:/^#[0-9a-f]{6}$/i.test(a?.color)?a.color:d.color};
      for(const k of Object.keys(options))if(options[k].includes(a?.[k]))o[k]=a[k];
      o.members=d.members.map((m,j)=>{
        const p=a?.members?.[j],role=Object.hasOwn(cast,p?.role)?p.role:m.role;
        return {role,name:clean(p?.name,20,cast[role])};
      });
      return o;
    });
  }
  function decode(input){
    const fail=()=>{throw new Error('Ungültige Karte. Format, Koordinaten und Grösse prüfen.');};
    const range=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;
    if(!input||input.version!==1||(input.generator!==undefined&&![1,2].includes(input.generator))||theme(input.theme).id!==input.theme||!range(input.seed,0,4294967295)||
       !range(input.water,380,880)||!Array.isArray(input.strokes)||input.strokes.length>4000||
       !Array.isArray(input.spawns)||input.spawns.length>8||!Array.isArray(input.objects)||input.objects.length>48)fail();
    const point=p=>{if(!p||!range(p.x,0,1599)||!range(p.y,0,899))fail();return {x:p.x,y:p.y};};
    return {version:1,generator:input.generator??1,name:clean(input.name,32,'Eigene Insel'),theme:input.theme,seed:input.seed,water:input.water,
      strokes:input.strokes.map(p=>{
        if(!range(p?.r,4,72)||!range(p?.m,0,6))fail();
        return {...point(p),r:p.r,m:p.m};
      }),
      spawns:input.spawns.map(p=>p===null?null:point(p)),
      objects:input.objects.map(p=>{
        if(!['barrel','crate','mine'].includes(p?.kind))fail();
        return {...point(p),kind:p.kind};
      })};
  }
  // Die Generation ist unabhängig von der Revisionsnummer der zerstörbaren Maske.
  const forms=['Inselkette','Flussarme','Schachtanlage'];
  function landscape(theme,seed){
    const key=(seed>>>0)+2*themes.indexOf(theme)+((seed>>>0)>>>6);
    return forms[key%forms.length];
  }
  function generate(t){
    if(t.generator===1){t.form='Brückeninsel';generateOriginal(t);return;}
    t.form=landscape(t.theme,t.seed);
    let s=t.seed>>>0;
    const rand=n=>Math.floor(((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)*n);
    const heights=t.theme.heights;
    // Gleich hohe Startpaare, an beiden Ufern je 100 px Abstand zur nächsten Rinne.
    const deck=heights.slice(0,4).map((h,i)=>Math.min(674,Math.round((h+heights[7-i])/2)+rand(51)-25));
    deck.push(...deck.slice().reverse());
    t.structures=[];t.caves=[];t.outline=[[0,806]];
    for(const [i,y] of deck.entries()){
      const x=i*200+100,w=53+rand(20);
      t.outline.push([x-w,y],[x+w,y]);
    }
    t._fillPoly([...t.outline,[1600,806],[1600,900],[0,900]],1);
    const shafts=t.form==='Schachtanlage',river=t.form==='Flussarme';
    const cuts=shafts?[400,800,1200]:river?[400,1200]:[200,600,1000,1400];
    for(const x of cuts){
      const r=shafts?52:river?32+rand(14):46+rand(17);
      if(shafts){
        const end=707+rand(39);
        t._fillRect(x-r,0,2*r,end,0);
        t._clearEllipse(x,end-19,51,47);
        for(const side of [-1,1])t._fillRect(x+side*43-12,end-28,24,10,4);
      }else if(river){
        const bend=rand(25)-12;
        t._fillPoly([[x-r-20,325],[x+r+20,325],[x+r+bend,610],[x+r-bend,900],
          [x-r-bend,900],[x-r+bend,610]],0);
      }else{
        t._fillRect(x-r,0,r*2,900,0);
        t._clearEllipse(x,735,r+3,91);
      }
    }
    // Felskammern bleiben auch bei starken Höhenwechseln unter ihrem eigenen Plateau.
    const choices=[0,7,2,5,1,6,3,4],count=(shafts?4:river?2:1)+rand(2);
    for(let i=0;i<count;i++){
      const j=choices[i],c={x:j*200+100+(shafts||river?[0,-14,14,0,0,-14,14,0][j]:(j%2===0?-14:14)),y:deck[j]+85,rx:36+rand(4),ry:38+rand(8)};
      t.caves.push(c);t._clearEllipse(c.x,c.y,c.rx,c.ry);
    }
    // Zwei gleichwertige erhöhte Startplätze mit thematischer Deckung.
    const h=84+rand(37);
    for(const i of [1,6]){
      const x=i*200+100,y=deck[i]-h;
      t._fillRect(x-46,y,92,h,shafts?3:2);
      t._fillRect(x-58,y-12,116,14,4);
      t._fillRect(x-20,deck[i]-57,40,57,0);
      t.structures.push({kind:'landmark',x,y:y-12,w:92,h:h+12});
    }
    t.version=1;
  }
  function generateOriginal(t){
    const {id,heights}=t.theme;
    let s=t.seed>>>0;
    const random=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296);
    const deck=heights.map(y=>y+Math.round((random()-.5)*58));
    t.outline=[[0,876]];
    t.caves=[];t.structures=[];
    deck.forEach((y,i)=>{
      const x=100+i*200,w=41+Math.floor(random()*38);
      t.outline.push([x-w,y],[x+w,y]);
      if(i%2===1)t.caves.push({x:x-70,y:Math.max(y,deck[i-1])+81,rx:90+random()*44,ry:38+random()*24});
    });
    t._fillPoly([...t.outline,[1600,876],[1600,900],[0,900]],1);
    for(const c of t.caves)t._clearEllipse(c.x,c.y,c.rx,c.ry);
    // Trennbare Stege, offene Stollen und überhängende Plattformen.
    const gap=['lake','pirate','space','washer'].includes(id)?105:59;
    t._fillRect(800-gap,Math.min(deck[3],deck[4])-2,gap*2,400,0);
    const rail=Math.min(deck[3],deck[4])-4;
    t._fillRect(665,rail,270,12,4);
    for(const x of [675,912])t._fillRect(x,rail+12,13,Math.max(8,t.surfaceAt(x,rail+12)-rail),2);
    t.structures.push({kind:'bridge',x:665,y:rail,w:270,h:12});
    const at=(i,w,h,m=3)=>{
      const x=100+i*200,y=deck[i]-h;
      t._fillRect(x-w/2,y,w,h,m);
      t._fillRect(x-19,deck[i]-62,38,62,0);
      t._fillRect(x-w/2-15,y-12,w+30,14,4);
      if(h>100)for(const dx of [-29,13])t._fillRect(x+dx,y+15,16,21,0);
      t.structures.push({kind:'landmark',x,y:y-12,w,h:h+12});
    };
    switch(id){
      case 'tree':case 'site':case 'space':
        for(const i of [1,3,6]){const x=i*200+100,y=deck[i]-104-i*9;t._fillRect(x-14,y,28,deck[i]-y,2);t._fillRect(x-93,y,186,16,4);}
        break;
      case 'temple':case 'grave':
        for(const i of [1,2,5,6])at(i,84,id==='grave'?83:120);break;
      case 'lounge':case 'office':case 'kitchen':case 'chocolate':
        at(1,110,92,2);at(5,118,119,2);t._fillRect(475,deck[2]-145,275,18,4);break;
      case 'alps':case 'pirate':case 'lake':
        at(2,105,94,2);at(6,90,132);
        for(const i of [1,5])t._fillPoly([[i*200+20,deck[i]],[i*200+102,deck[i]-108],[i*200+170,deck[i]+5]],1);break;
      case 'washer':
        for(const i of [1,6]){const x=i*200+100;t._fillRect(x-84,deck[i]-140,168,150,3);t._clearEllipse(x,deck[i]-73,64,58);}break;
      default:at(2,106,145);at(5,100,98);t._fillRect(550,deck[2]-122,181,14,4);
    }
    t.version=1;
  }
  root.WarWorld={themes,theme,cast,face,options,teams,decode,generate,landscape};
})(globalThis);
