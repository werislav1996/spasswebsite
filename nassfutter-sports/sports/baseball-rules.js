export function inning(limit = 3) {
  return {
    score: [0, 0],
    bases: [false, false, false],
    half: 0,
    balls: 0,
    strikes: 0,
    outs: 0,
    limit,
    over: false,
  }
}
export function play(s, kind) {
  if (kind === 'Ball' && ++s.balls < 4) return kind
  if (kind === 'Strike' && ++s.strikes < 3) return kind
  if (kind === 'Foul') {
    s.strikes = Math.min(2, s.strikes + 1)
    return kind
  }
  if (kind === 'Ball') kind = 'Walk'
  if (kind === 'Strike') kind = 'Strikeout'
  const side = s.half % 2
  if (kind === 'Walk') {
    for (let i = 0; i <= 3; i++) {
      if (i === 3) s.score[side]++
      else if (!s.bases[i]) {
        s.bases[i] = true
        break
      }
    }
  } else if (kind.endsWith('Out') || kind === 'Strikeout') s.outs++
  else {
    const n = { Single: 1, Double: 2, Triple: 3, 'Home Run': 4 }[kind]
    for (let i = 3; i >= 0; i--) {
      if (i && !s.bases[i - 1]) continue
      if (i) s.bases[i - 1] = false
      if (i + n > 3) s.score[side]++
      else s.bases[i + n - 1] = true
    }
  }
  s.balls = s.strikes = 0
  if (s.outs === 3) {
    s.half++
    s.bases.fill(false)
    s.outs = 0
    s.over = s.half === s.limit * 2
  }
  return kind
}
