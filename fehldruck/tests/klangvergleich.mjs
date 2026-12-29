// Die gesamte Float32-Aufnahme vergleichen. Ein gemeinsamer Anschlag oder
// eine kurze Anlaufpause sagt noch nichts über den restlichen Klang aus.
export const aufnahme=pcm=>Buffer.from(pcm.buffer,pcm.byteOffset,pcm.byteLength).toString('base64')
