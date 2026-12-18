// Alle Zeiten laufen ab dem Spielereignis, einschliesslich einer eventuell
// noch ausstehenden Dekodierung. Der nächste Zug wartet nie auf die Stimme.
export function speechWindow(bank, id, priority) {
  if (bank === 'finale') return Infinity
  if (bank === 'boxing') {
    if (id === 'rest') return 2
    if (/^\d+$/.test(id)) return 1
    return priority === 3 ? 1.75 : 1.28
  }
  if (bank === 'tennis') return 1.3
  if (bank === 'baseball') return 1.48
  return 1.4
}

export function selectLine(call, options, room, gap) {
  const spare = room - call[2] - 0.15
  if (spare < 0) return []
  const tail = options.find((clip) => clip[2] + gap <= spare)
  return tail ? [call, tail] : [call]
}
