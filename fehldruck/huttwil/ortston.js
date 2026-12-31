// Örtliche Geräusche für den Rundgang. Ausschliesslich Web Audio,
// keine Aufnahmen, kein Netz, kein Audiokontext vor dem Einschalten.
// Das Läutwerk sitzt auf derselben Achse wie die vier Zifferblätter.
const kirche=[213.736,-161.187]
const begrenze=x=>Math.max(0,Math.min(1,x))
const rechts=(dx,dz,winkel)=>(dx*Math.cos(winkel)+dz*Math.sin(winkel))/Math.max(2,Math.hypot(dx,dz))

// Nächstes Stück eines fliessenden Gewässers. Keine Bachgeräusche am
// Gartenpool, am Reservoir oder am Teich. Dieselben Ringe wie in water.js.
export function bachort(ways,{x,z,yaw}){
 let radius=26,seite=0,laut=0
 for(const {water:{kind,bounds},rings} of ways.water??[]){
   if(kind!=='stream'&&kind!=='rill')continue
   const [l,t,r,b]=bounds
   if(l>x+radius||r<x-radius||t>z+radius||b<z-radius)continue
   for(const ring of rings)for(let i=0,j=ring.length-2;i<ring.length;j=i,i+=2){
     const u=ring[j]-x,v=ring[j+1]-z,dx=ring[i]-ring[j],dz=ring[i+1]-ring[j+1]
     const f=begrenze(-(u*dx+v*dz)/Math.max(.0001,dx*dx+dz*dz))
     const X=u+f*dx,Z=v+f*dz,d=Math.hypot(X,Z)
     if(d>=radius)continue
     radius=d
     laut=(1-d/26)**2*(kind==='rill'?.5:1)
     seite=.72*rechts(X,Z,yaw)
   }
 }
 return {laut,seite}
}

export function glockenschlag(vor,stunde){
 if(vor===null||Math.floor(stunde)===Math.floor(vor))return 0
 // Sprünge im Zeitregler lösen kein nachträgliches Geläut aus.
 const differenz=(stunde-vor+24)%24
 return differenz<.065?(Math.floor(stunde)%12||12):0
}

export function ortston({ways},water){
 let ctx,ausgang,aussen,rauschen,wind,laub,bach,regen,dach,donner
 let an=false,pause=false,vor=null,blitz=false,fruehestens=0,vogel=0,schlag=0,rest=0
 let zufall=54319
 const rnd=()=>((zufall=(Math.imul(zufall,1664525)+1013904223)>>>0)/4294967296)
 function leitung(ziel){
   const gain=ctx.createGain(),pan=ctx.createStereoPanner()
   gain.connect(pan);pan.connect(ziel)
   gain.gain.value=0
   return {gain,pan}
 }
 function strom(typ,hz,q,ziel,signal=rauschen){
   const {gain,pan}=leitung(ziel),filter=ctx.createBiquadFilter()
   filter.type=typ;filter.frequency.value=hz;filter.Q.value=q
   const quelle=ctx.createBufferSource()
   quelle.buffer=signal;quelle.loop=true
   quelle.connect(filter);filter.connect(gain)
   quelle.start(0,rnd()*signal.duration)
   return {gain,pan,filter}
 }
 function starten(){
   const Audio=globalThis.AudioContext??globalThis.webkitAudioContext
   ctx=new Audio()
   ausgang=ctx.createGain()
   ausgang.gain.value=0
   ausgang.connect(ctx.destination)
   aussen=ctx.createBiquadFilter()
   aussen.type='lowpass';aussen.frequency.value=Math.min(15000,ctx.sampleRate*.47);aussen.Q.value=.18
   aussen.connect(ausgang)
   rauschen=ctx.createBuffer(1,ctx.sampleRate*7,ctx.sampleRate)
   const daten=rauschen.getChannelData(0)
   for(let i=0;i<daten.length;i++)daten[i]=rnd()*2-1
   // Nahes Prasseln auf einem Dach. Viele kurze Einschläge und
   // vereinzelte kräftige Tropfen liegen über dem fernen Regenrauschen.
   const tropfen=ctx.createBuffer(1,daten.length,ctx.sampleRate)
   const prasseln=tropfen.getChannelData(0),abfall=Math.exp(-520/ctx.sampleRate)
   let impuls=0
   for(let i=0;i<daten.length;i++){
     impuls*=abfall
     if(rnd()*ctx.sampleRate<127)impuls=Math.max(impuls,.22+.74*rnd()**3)
     prasseln[i]=(.28+.98*impuls)*daten[i]
   }
   wind=strom('bandpass',226,.69,aussen)
   laub=strom('bandpass',1940,.63,aussen)
   bach=strom('bandpass',1060,.53,aussen)
   regen=strom('highpass',2320,.42,aussen)
   dach=strom('bandpass',812,1.06,ausgang,tropfen)
   donner=strom('lowpass',144,.69,aussen)
 }
 const blende=(param,ziel,dauer=.18)=>param.setTargetAtTime(ziel,ctx.currentTime,dauer)
 function schutz(){
   vor=null;rest=0;blitz=false
   if(!ctx)return
   if(an&&!pause){
     blende(ausgang.gain,.68,.1)
     if(ctx.state==='suspended')ctx.resume().catch(()=>{})
   }else{
     ausgang.gain.cancelScheduledValues(ctx.currentTime)
     ausgang.gain.value=0
     ctx.suspend().catch(()=>{})
   }
 }
 async function schalten(ein){
   try{
     if(ein){
       if(!ctx)starten()
       await ctx.resume()
     }
     an=!!ein
     schutz()
   }catch{
     an=false
     ctx?.close().catch(()=>{})
     ctx=null
   }
   return an
 }
 function impuls(t,laenge,pegel,seite,start,ende=start,knick=0){
   const {gain,pan}=leitung(aussen),welle=ctx.createOscillator()
   welle.connect(gain);pan.pan.value=seite
   welle.frequency.setValueAtTime(start,t)
   if(knick)welle.frequency.exponentialRampToValueAtTime(knick,t+laenge*.28)
   if(ende!==start)welle.frequency.exponentialRampToValueAtTime(ende,t+laenge*.91)
   gain.gain.setValueAtTime(0,t)
   gain.gain.linearRampToValueAtTime(pegel,t+.007)
   gain.gain.exponentialRampToValueAtTime(.00001,t+laenge)
   welle.start(t);welle.stop(t+laenge+.02)
 }
 function turm(t,p){
   const dx=kirche[0]-p.x,dz=kirche[1]-p.z,abstand=Math.hypot(dx,dz)
   const druck=.108/(1+(abstand/163)**1.7)
   if(druck<.004)return
   const seite=.8*rechts(dx,dz,p.yaw)
   // Unharmonische Teilschwingungen einer angeschlagenen Bronzeglocke.
   for(const [f,l,g] of [[187,7,.48],[378,5.4,.81],[449,3.5,.31],[594,3.2,.41],[760,2.2,.24],[1123,1.2,.14],[1713,.42,.069]]){
     impuls(t+abstand/343,l,druck*g,seite,f)
   }
 }
 function update(p,s,innen=false,unterDach=false){
   if(!an||pause||!ctx)return
   const t=ctx.currentTime
   if(t<fruehestens)return
   fruehestens=t+.074
   const drin=innen||p.unten,oben=unterDach||drin
   const luft=drin?.18:p.air?.28:oben?.66:1
   const boe=.74+.15*Math.sin(1.47*s.zeit-.14*(p.x-p.z))+.11*Math.sin(s.zeit*.87)
   const staerke=s.wind*boe
   const ufer=water.near(p.x,p.z)?bachort(ways,p):{laut:0,seite:0}
   blende(aussen.frequency,Math.min(ctx.sampleRate*.47,drin?1090:oben?9700:15000))
   blende(wind.filter.frequency,147+414*staerke)
   blende(wind.gain.gain,(.016+.298*staerke)*luft)
   blende(laub.gain.gain,.095*staerke*luft)
   blende(laub.pan.pan,.35*Math.sin(.46*t))
   blende(bach.gain.gain,.37*ufer.laut*luft*(.95+.05*Math.sin(2.14*t)))
   blende(bach.pan.pan,ufer.seite)
   blende(regen.gain.gain,.125*s.regen*luft)
   blende(dach.gain.gain,(p.unten?0:oben?drin?.253:.416:0)*s.regen)
   if(s.blitz>.05&&!blitz){
     const ankunft=t+1.17+rnd()*1.8
     donner.gain.gain.cancelScheduledValues(t)
     donner.gain.gain.setTargetAtTime(.87,ankunft,.042)
     donner.gain.gain.setTargetAtTime(0,ankunft+.39,.773)
     blende(donner.pan.pan,rnd()*1.42-.71)
   }
   blitz=s.blitz>.05
   const schlaege=glockenschlag(vor,s.stunde)
   if(schlaege){rest=schlaege;schlag=t}
   else if(vor!==null&&Math.abs(s.stunde-vor)>.065)rest=0
   vor=s.stunde
   if(rest&&t>=schlag){turm(t+.02,p);rest--;schlag=t+1.68}
   if(t>=vogel){
     const gruen=['forest','grove','garden','field'].includes(ways.cover(p.x,p.z))
     const morgen=1-Math.min(1,Math.abs(s.stunde-6.5)/3)
     const ruf=(1-s.nacht)*(1-s.regen)*(1-s.schnee*.87)*luft
     if(ruf>.06){
       const seite=rnd()*1.78-.89,lage=1530+rnd()*1480
       const n=1+Math.floor(rnd()*4)
       for(let k=0;k<n;k++){
         const f=lage*(.89+.25*rnd())
         impuls(t+.05+k*.159,.13+.08*rnd(),.026*ruf*(.66+.34*rnd()),seite,f,f*(.69+.26*rnd()),f*(1.07+.49*rnd()))
       }
     }
     vogel=t+(gruen?2.8:6.1)*(1+rnd()*1.58)/(1+morgen)
   }
 }
 return {schalten,update,dispose(){an=false;ctx?.close().catch(()=>{});ctx=null},pause(zu){if(!!zu!==pause){pause=!!zu;schutz()}}}
}
