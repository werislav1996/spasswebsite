// Normalised points of physical contact. The meshes and the simulation use
// the same clock. "cycle" is measured against the interval between shots.
export const timings = {
  box: { release: .17, seat: .72, pull: .83, shut: .94 },
  pistol: { release: .17, seat: .72, shut: .80 },
  strip: { lift: .14, pull: .26, seat: .69, push: .88, shut: .95 },
  clip: { pull: .16, seat: .69, shut: .77 },
  belt: { unlock: .10, open: .26, lay: .59, close: .79, pull: .88, shut: .96 },
  side: { release: .17, seat: .72, pull: .83, shut: .94 },
  rocket: { align: .43, seat: .79 },
  cycle: { lift: .29, pull: .48, push: .71, shut: .81 },
};
