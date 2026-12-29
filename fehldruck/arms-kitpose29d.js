// Der sichtbare Wechsel der Gehäuseschale ändert die Waffe noch nicht.
// Erst die Verriegelung der Spielaktion bucht die Teile.
import {anzeige29fg} from './arms-kit29fg.js'
import {anzeige29h} from './arms-kit29h.js'
import {anzeige29e} from './arms-kit29e.js'
import {kitStufe} from './werkstatt-kits.js'
const ramp=(t,a,b)=>{const n=Math.max(0,Math.min(1,(t-a)/(b-a)));return n*n*(3-2*n)}
const hub=(t,a,b,c,d)=>ramp(t,a,b)*(1-ramp(t,c,d))

// Erst den alten Riegel lösen, dann die neue Schale ins Bild führen.
// Magazin und Unterlauf behalten bei einem kombinierten Wechsel je einen
// eigenen Abschnitt. Die Uhr kann auch direkt in eine Phase springen.
const uebergabe=m=>kitStufe(m.before)?.38:m.magPhase!=null?.31:.19
export function kitSchale(g,m){
 // Der Schlitten der Montageprobe bringt die neue Schale bereits vor
 // der Rastmarke in die Führung. Das Inventar bleibt bis dahin gleich.
 if(m?.probe81==='gehaeuse'&&m.after.gehaeuse!=='none'&&!kitStufe(m.after)&&m.after.gehaeuse!=='frei32')
  return m.phase<.23?m.before.gehaeuse:m.after.gehaeuse
 if(!m||!kitStufe(m.after)||m.before.gehaeuse===m.after.gehaeuse)return g.gehaeuse
 return m.phase<uebergabe(m)?m.before.gehaeuse:m.after.gehaeuse
}

// Prüfseite und Ladebewegung je nach Schacht, Bügel oder Gurtdeckel.
// Die Werte geben die Drehung zum Riegel und zur Ladeöffnung an.
const fuehrung={
 steinwaechter:[-.35,.19],gletscher:[.27,-.13],metalstorm:[.26,-.19],alpenblick:[.22,.17],
 murmeltier:[.26,.14],gotthard:[.26,-.16],
 chronos:[.19,-.1],gaemse:[.23,-.14],javelin:[.28,-.18],intervention:[.16,.11],tomahawk:[.17,.12],billard:[.32,-.13],hornisse:[.13,.12],m2:[.31,-.17],
 luchs:[.26,-.12],nitro:[.19,-.2],rsh12:[.23,-.17],judge:[.21,.14],alien:[.17,.09],axe:[.33,-.08],af2011:[.18,.12],snake:[.27,-.15],
 corner:[-.31,.18],compound:[.23,-.16],tvrocket:[-.24,.17],sticky:[.28,.22],
 throwing:[.34,-.19],blade:[.31,.16],saw:[-.16,.24],mortar:[.28,-.24],
 cop357:[-.24,.17],martini:[.29,-.14],tkb059:[-.32,.18],lemat:[.33,.12],
 gyrojet:[-.19,.1],gm94:[.24,-.21],fg42:[-.29,-.24],ash12:[.34,.23],
 piat:[-.23,.19],calico:[.27,-.16],f2000:[-.34,-.12],neostead:[.26,.17],
 svd:[-.32,.16],m14ebr:[.28,-.19],gl:[.37,-.19],sechser:[-.36,.21],
 akm:[.22,-.14],sg550:[-.21,.16],mag58:[-.34,.19],m60:[-.36,.22],
 lmg:[-.28,.19],mp5:[.23,-.15],uzi:[.18,.1],bizon:[-.26,.2],
 ksg:[.28,-.18],six12:[-.33,.22],rotation:[.32,-.22],aa12:[-.29,.17],
 pistol:[.19,.1],compact:[.21,.12],eagle:[.26,.15],g18:[-.18,.12],b93:[.24,.13],
 m92:[-.21,-.12],rhino:[.33,-.2],mp:[.25,.14],p90:[-.3,.18],vector:[.26,-.16],
 mp7:[-.21,.14],fmg9:[.19,.16],mp9:[.23,.12],carbine:[-.24,.16],scar:[.28,-.14],
 g36c:[-.21,.15],sg553:[.23,.14],g28:[-.29,.17],
 bow:[-.25,.1],taser:[.21,.13],gatling:[-.18,.1],rocket:[-.21,.1],flare:[.23,.09],
 quad:[-.19,.12],xm25:[.24,-.14],nail:[.23,.12],rivet:[-.25,.16],
 flamer:[-.21,.17],bar:[.27,0],shield:[.08,-.06],harpoon:[-.29,.15],
 rifle:[-.29,.12],fern:[-.33,.16],m82:[.28,.19],m95:[.34,-.19],
 vss:[.22,.13],wa2000:[-.26,-.13],sg550sn:[.37,.12],s18:[-.36,.21],
 aug:[.23,-.19],famas:[-.28,-.18],an94:[.27,.14],g11:[-.24,-.2],
 benelli:[.31,-.14],spas:[.36,-.19],striker:[-.33,.16],shockwave:[.29,-.17],
 sw500:[.33,-.17],vp9:[-.19,.13],
 stg44:[.24,.11],garand:[-.23,.17],stgw57:[.28,.13],sks:[-.19,.15],
 k31:[-.24,.12],mosin:[-.27,.14],fal:[.22,.10],g3:[.18,.13],lever:[-.29,-.15],
 mp40:[.26,.10],ppsh:[.31,.14],thompson:[.28,.16],mac10:[.14,.08],vz61:[.21,.11],
 double:[-.22,.14],w1887:[-.27,-.18],w1897:[.32,-.17],hs10:[.29,-.13],pump:[.34,-.15],
 mg34:[-.31,.18],mg42:[-.35,.19],m1919:[-.33,.16],m1918:[.24,.15],
 dp27:[-.34,.21],bren:[-.38,.23],lewis:[-.36,.19],rpd:[-.28,.17],pkm:[-.30,.15],chauchat:[.27,.14],
 m1911:[.18,.09],p08:[-.26,.12],c96:[-.23,.18],saa:[.21,-.16],p210:[.16,.11],revolver:[.23,-.14]
}
// Bei der Vorführung das Gehäuse seitlich aus dem Bett heben. Das
// kurze Pistolenchassis dreht um den Griff, lange Schalen kippen flacher.
// Kit und freier Rahmen haben eigene Riegel samt Kontaktpunkten.
function ausheben(a,q,m,v){
 if(q.userData.frei32||q===a.rahmen.none)return
 const ab=m.after.gehaeuse==='none'
 const hub=ab?ramp(m.phase,.17,.69):1-ramp(m.phase,.23,.67)
 const lang=Math.min(1,a.front/680)
 const weg=hub*(.84+.16*v.view.amount)
 q.position.set(-(57+19*lang)*weg,(41+32*lang)*weg,(17+49*lang)*weg)
 q.rotation.z=-(.38-.21*lang)*weg
 a.points.gehaeuse.position.applyQuaternion(q.quaternion).add(q.position)
 v.schale81=true
 a.montage81=q
}
export function kitPose(a,g,v,impulse,einholZeit){
 const {body,rahmenAktiv:q,side,id}=a
 // Auch ein Rückwärtssprung zur Ruhepose muss die Schale zurücksetzen.
 if(a.montage81){
  a.montage81.position.set(0,0,0)
  a.montage81.rotation.z=0
  a.montage81=null
 }
 if(!q?.userData.kit){
  if(q&&v.view.install?.probe81==='gehaeuse')ausheben(a,q,v.view.install,v)
  return
 }
 const {view,u,rp,unten,weight}=v,{install:m}=view
 const [rolle,lade]=fuehrung[id]
 const taktisch=q.userData.kit==='kittaktik'
 const umbau=m&&m.before.gehaeuse!==m.after.gehaeuse
 const pruefung=g.akimbo?(side<0?.62:.27):.73
 const druck=weight*hub(u,pruefung-.08,pruefung,pruefung+.012,pruefung+.086)
 const vorzeigen=weight*hub(u,pruefung-.145,pruefung-.037,pruefung+.023,pruefung+.142)
 const last=unten?.r?hub(unten.u,.02,.19,.74,.96):v.reload?hub(rp,.02,.19,.74,.96):0
 const schwenk=unten?.schwenk||0
 const impuls=unten?.r?hub(unten.u,.69,.77,.79,.92):Math.abs(v.handdruck||0)*last
 if(!view.menu&&!view.strike&&!v.wirbel){
  const kraft=view.amount*(taktisch?1:.78)
  const senken=kraft*(last-.29*impuls)
  const blick=kraft*vorzeigen
  body.rotation.z+=side*(rolle*blick+lade*senken-.27*rolle*schwenk*kraft)
  body.rotation.x-=.048*blick+.021*senken
  body.position.y+=15*blick-6*senken+9*schwenk*kraft
  body.position.z-=a.front*(.045*blick+.029*senken)
 }
 // Die Beschriftung der Stütze folgt auch dem Schlitten oder Kipplauf.
 const griff=a.supports[g.support]
 v.kitGriff=!!a.hands[g.support]
 if(v.kitGriff&&griff.parent!==body){
  const gelenk=griff.parent
  a.points.support.position.multiply(gelenk.scale).applyQuaternion(gelenk.quaternion).add(gelenk.position)
 }
 const kipplauf=a.break??a.hinge
 if(kipplauf){
  const p=a.points.laser.position
  p.sub(kipplauf.position).applyQuaternion(kipplauf.quaternion).add(kipplauf.position)
 }
 // Der Riegel sitzt an seinem eigenen Schieber. In Ruhe immer absolut
 // auf Null stellen, auch nach abgebrochener Montage oder Zeitlupe.
 const riegel=q.kitRiegel??=q.getObjectByName('Kit-Riegel')
 let loesen=0,heben=0
 if(umbau){
  const p=m.phase,ab=q.userData.kit===m.before.gehaeuse
  const start=uebergabe(m)
  const ende=m.before.support!==m.after.support?.53:.655
  heben=ab?ramp(p,.18,kitStufe(m.after)?.38:.69):1-ramp(p,start,ende)
  loesen=ab?ramp(p,.08,.18):1-ramp(p,ende-.023,.69)
  if(!v.anbau&&!m.loadLeft&&m.before.magazine===m.after.magazine)
   v.kitKontakt=m.before.support!==m.after.support?hub(p,.01,.15,.34,.43):hub(p,.01,.15,.695,.91)
 }else if(weight&&!g.akimbo)v.kitKontakt=vorzeigen
 q.position.set(-side*21*heben,11*heben,28*heben)
 q.rotation.z=-side*.094*heben
 // Kurzer Nachlauf des Schiebers beim Schuss. Der Hauptverschluss bleibt
 // dabei vom unabhängig bewegten Unterlauf getrennt.
 const feder=v.mostRecent?hub(v.age,0,.016,.025,taktisch?.085:.116):0
 const pruefen=Math.max(druck,loesen,schwenk*.57,impuls*.27,feder*(v.mostRecent?.under ? .25 : .16))
 riegel.position.set(-side*2*pruefen,0,pruefen*(taktisch?12:9))
 a.points.gehaeuse.position.copy(riegel.parent.position).add(riegel.position).applyQuaternion(q.quaternion).add(q.position)
 if(id==='shield')a.points.gehaeuse.position.applyQuaternion(a.guard.quaternion).add(a.guard.position)
 v.kitRiegel=riegel
 v.kitDruck=pruefen
 if(q.bewegungFG)anzeige29fg(a,g,v,pruefen,vorzeigen,impulse)
 else if(q.kitAnzeige)anzeige29h(a,g,v,pruefen,vorzeigen,impulse)
 else anzeige29e(a,g,v,pruefen,vorzeigen,impulse)
 q.anzeige32b?.(g,v)
 v.impulse=impulse
 q.detail32?.(g,v,pruefen,vorzeigen,einholZeit)
}

export function kitHand(a,g,v,main,off,track){
 if(!v.kitRiegel)return
 const k=v.kitKontakt
 // Bei einer belegten zweiten Hand erreicht der Daumen der Griffhand den Riegel.
 if(g.akimbo||v.beilGriff){
  main.thumb.rotation.z+=a.side*.31*v.kitDruck
  return
 }
 if(v.detailHand)v.detailHand(off,track)
 if(!k)return
 track(off.g,v.kitRiegel,-23,-24,3,.16,.31,.92,k)
 off.thumb.rotation.x-=.44*v.kitDruck
 main.finger.rotation.y-=.23*k
 v.umgriff=Math.max(v.umgriff||0,k-.57*v.kitDruck)
}
