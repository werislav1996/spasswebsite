// Die letzte echte Eingabe bestimmt die Kürzel, nicht der Anschluss eines Pads.
export let eingabeart='tastatur'
export function benutzt(art){eingabeart=art}
export const zielId=(s,q)=>q?[q.key,q.extra,q.id,q.aktion,q.text].join('|'):s.held?'ablegen':s.pose?.id==='plate'?'abbrechen':''
