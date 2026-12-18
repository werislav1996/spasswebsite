const key = 'nassfutter.duels.v1'
export function read() {
  let data
  try {
    data = JSON.parse(localStorage.getItem(key))
  } catch {}
  const chars = [0, 3],
    names = ['', ''],
    score = [0, 0],
    audio = { master: 70, music: 32, fx: 75, voice: 70, speech: true, mute: false }
  if (
    Array.isArray(data?.chars) &&
    data.chars.length === 2 &&
    [...data.chars].every((i) => Number.isInteger(i) && i >= 0 && i < 4) &&
    data.chars[0] !== data.chars[1]
  )
    chars.splice(0, 2, ...data.chars)
  for (const i of [0, 1]) {
    if (typeof data?.names?.[i] === 'string') names[i] = data.names[i].slice(0, 14)
    if (Number.isSafeInteger(data?.score?.[i]) && data.score[i] >= 0) score[i] = data.score[i]
  }
  for (const k in audio) {
    const v = data?.audio?.[k]
    if (typeof audio[k] === 'boolean' ? typeof v === 'boolean' : Number.isFinite(v) && v >= 0 && v <= 100)
      audio[k] = v
  }
  return { chars, names, score, audio, first: data?.first === 1 ? 1 : 0 }
}
export function save(data) {
  try {
    localStorage.setItem(key, JSON.stringify(data))
  } catch {}
}
export function award(data, winner) {
  if (winner === 0 || winner === 1) data.score[winner]++
}
