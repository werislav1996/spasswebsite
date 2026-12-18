import { Duel } from '../../core/duel.js'
import { len, ball } from '../../core/paint.js'

import { collide, roll, still } from '../../core/physics.js'
// Short substeps bound travel to less than one third of the smallest ball radius.
export class Discs extends Duel {
  step(dt) {
    if (!this.moving) return
    if (this.t >= (this.rollSound ?? 0)) {
      this.rollSound = this.t + 0.34
      this.sound(
        'roll',
        Math.min(1, Math.max(...this.items.filter((a) => !a.out).map((a) => len(a.vx, a.vy)), 0) / 600),
      )
    }
    for (let s = 0; s < 4; s++) {
      for (const b of this.items) {
        if (b.out) continue
        roll(b, dt / 4, this.drag)
        this.bounds(b)
        if (this.after) return
        if (b.out) continue
        for (const peg of this.pegs) {
          const v = collide(b, peg, 0.85)
          if (v) this.sound('wall', v / 460)
        }
      }
      for (let i = 0; i < this.items.length; i++) {
        const a = this.items[i]
        if (a.out) continue
        for (let j = i + 1; j < this.items.length; j++) {
          const b = this.items[j]
          if (b.out) continue
          const v = collide(a, b, this.elastic)
          if (v > 0) {
            this.sound('hit', v / 370)
            this.contact?.(a, b)
          }
        }
      }
    }
    if (still(this.items)) {
      this.moving = false
      this.rest()
    }
  }
}
