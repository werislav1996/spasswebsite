// Feste Trommel und SIX12 behalten Anzahl und Reihenfolge ihrer Kammern.
// Die Sichttrommel der PPSh teilt die Gewichtsgruppe der grossen Trommel.
export const magazine75={
 striker:['fenster75',12,'Fenstertrommel','Zwei Ringe und schmale Stege geben den Blick auf die zwölf Kammern frei. Jede Patrone wird einzeln geladen.'],
 six12:['stern75',6,'Sternkassette','Sechs durchsichtige Kammern drehen sich mit dem Innenstern. Die komplette Kassette wird seitlich gewechselt.'],
 chauchat:['bogen75',20,'Halbmondmagazin','Zwei offene Seitenfenster zeigen die gebogene Patronenreihe und den wandernden Zubringer.'],
 ppsh:['rad75',71,'Klarsichttrommel','Durchsichtige Stirnseiten zeigen die drei Patronenreihen in der Trommel. Gewicht und Fassungsvermögen entsprechen der grossen Trommel.'],
 mg34:['gurt75',50,'Gurtfenster','Ein durchsichtiger Kasten zeigt fünf Lagen des Gurts anstelle der runden Gurttrommel.'],
 m1919:['gurt75',100,'Klarsichtgurtkasten','Zwei offene Streben tragen die durchsichtigen Wände. Der gefaltete Gurt leert sich Lage für Lage.']
}
export const schaefte75={
 bogen75:['striker','ppsh','mp40','mg34'],
 bruecke75:['chauchat','mg34','m1919','lewis','garand']
}
export const schulter75={
 bogen75:['Bogenschaft','Ein schmaler Stahlbogen trägt die kurze Wange und eine gerippte Schulterkappe. Gewicht wie beim Skelettschaft.'],
 bruecke75:['Brückenschaft','Eine durchbrochene Holzwange sitzt auf zwei schrägen Streben. Die Schulterauflage stabilisiert längere Schussfolgen.']
}
export const ids75=[...new Set([...Object.keys(magazine75),...Object.values(schaefte75).flat()])]
