import {hof,hofBild} from './swiss-mittelland-hof.js'
import {see,seeBild} from './swiss-mittelland-see.js'
import {zubringer,zubringerBild} from './swiss-mittelland-zubringer.js'

// Erst nach dem gemeinsamen Wandbau sind die Öffnungen und Trottoirs
// bekannt. Das Bild erhält denselben Plan und die bestehenden Ortsmodelle.
export const mittelland={
 bauen(m,helfer){
  zubringer(m)
  hof(m,helfer)
  see(m)
 },
 bild(k,m,bewegt,landschaft){
  zubringerBild(k,m,landschaft)
  hofBild(k,m,bewegt)
  seeBild(k,m,bewegt,landschaft)
 }
}
