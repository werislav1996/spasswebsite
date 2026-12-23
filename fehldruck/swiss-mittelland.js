import {hof,hofBild} from './swiss-mittelland-hof.js'
import {see,seeBild} from './swiss-mittelland-see.js'
import {zubringer,zubringerBild} from './swiss-mittelland-zubringer.js'
import {raender} from './swiss-mittelland-raender.js'
import {verkehr} from './swiss-mittelland-verkehr.js'

// Erst nach dem gemeinsamen Wandbau sind die Öffnungen und Trottoirs
// bekannt. Das Bild erhält denselben Plan und die bestehenden Ortsmodelle.
export const mittelland={
 bauen(m,helfer){
  zubringer(m)
  hof(m,helfer)
  see(m)
  verkehr(null,m)
 },
 bild(k,m,bewegt,landschaft){
  raender(k,m)
  verkehr(k,m)
  zubringerBild(k,m,landschaft,bewegt)
  hofBild(k,m,bewegt)
  seeBild(k,m,bewegt,landschaft)
 }
}
