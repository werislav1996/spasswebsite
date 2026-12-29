// Jedes Gehäuse und jedes Schulterstück kann einzeln zurückgebaut werden.
export const rahmen84={
 m92:['schale84','Karabiner · Vollschale','Geschlossene Seitenwangen und ein tief angesetzter Vordergriff. Oben bleibt die Rücklaufbahn des offenen Schlittens frei.'],
 m1911:['offen84','Karabiner · Bogenfachwerk','Durchbrochene Stahlbügel über einem kurzen Holzgriff. Der Schlitten ist durch die offenen Felder sichtbar.'],
 p210:['lang84','Karabiner · Langbett','Eine verlängerte Laufbettung mit abgestuften Längsrippen und schräger Handauflage reicht bis zum hinteren Schaftlager.']
}
export const schaefte84={klapp84:['m92'],kurz84:['m1911'],skelett84:['p210']}
export const schulter84={
 klapp84:['Gelenkstütze','Ein seitlicher Gelenkbolzen führt den geschlossenen Holm an die rechte Gehäuseseite.'],
 kurz84:['Kurzer Nussbaumschaft','Eine geschweifte Backe aus Nussbaumholz endet in einer kurzen, geriffelten Schulterkappe.'],
 skelett84:['Skelettstütze mit Wange','Zwei offene Dreiecke verbinden die tiefe Schulterkappe mit dem Griffstück. Die Wange liegt auf dem oberen Holm.']
}
export const ids84=[...Object.keys(rahmen84),'m95','wa2000']
