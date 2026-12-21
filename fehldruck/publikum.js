// Personen im öffentlichen Bereich. Die Wurzel steht auf der Fusssohle,
// die Schultern und die Hüfte drehen in lokalen Koordinaten.
import {charcoal,slate,white,ox,paper} from './world-ink.js'
export function gast(k,x,y,z,index){
 const {box,ell,begin,end}=k
 const skin=[0x9c6445,0xd69c73,0xc69172,0xf3c890][index%4]
 const coat=[0x1c483e,ox,slate,0xc6994c,0x296980][index%5]
 const hair=[charcoal,0x764130,0x36352f,0x978b79,paper][index%5]
 const body=begin(x,y,z)
 box(x,y+1.05,z,.47,.58,.32,coat,17)
 box(x,y+1.32,z,.5,.22,.339,coat)
 box(x,y+1.33,z+.169,.149,.25,.023,white)
 for(const a of [-1,1])box(x+a*.102,y+1.31,z+.18,.073,.295,.038,coat,0,0,0,-.42*a)
 for(const h of [1,.12+1])box(x,y+h,z+.167,.035,.034,.016,paper)
 end()
 const joint=(a,b,c)=>{const g=begin();body.add(g);g.position.set(a,b,c);return g}
 const head=joint(0,1.47,0)
 ell(0,.151,0,.337,.426,.345,skin)
 ell(0,.26,-.053,.381,.258,.371,hair)
 box(0,.039,-.01,.155,.161,.14,skin)
 box(0,.15,.165,.054,.071,.051,skin)
 for(const a of [-1,1]){
  box(a*.074,.176,.15,.051,.02,.021,charcoal)
  box(a*.069,.22,.152,.069,.019,.021,hair)
 }
 box(0,.085,.159,.064,.012,.014,ox)
 if(index%3===0)ell(0,.116,-.19,.257,.221,.187,hair)
 end()
 const arms=[],legs=[]
 for(const a of [1,-1]){
  const arm=joint(a*.276,1.366,0)
  box(a*.025,-.153,0,.152,.343,.196,coat,17,0,0,a*.12)
  box(a*.04,-.422,.044,.134,.252,.157,coat,0,-.37)
  box(a*.04,-.543,.096,.139,.063,.16,paper)
  ell(a*.04,-.626,.127,.141,.185,.153,skin)
  end();arms.push(arm)
  const leg=joint(a*.122,.849,0)
  box(0,-.397,0,.197,.796,.245,charcoal)
  box(0,-.79,.067,.193,.118,.374,0x181917)
  end();legs.push(leg)
 }
 return {body,head,arm:arms[0],other:arms[1],legs}
}
