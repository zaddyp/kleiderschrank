// Erweiterung für Schuhe, Taschen und Accessoires. Jede Zeile leitet sich von einem vorhandenen Modell ab und ändert nur, was anders ist.
export function mehrZubehoer(V) {
  const a = (von, id, name, stoff, farbe, s = {}, x = {}) => { const A = V[von]; if (!A || V[id]) throw new Error('Sammlung: ' + von + ' → ' + id); const { muster, farbe2, ...B } = A; V[id] = { ...B, name, stoff, farbe, s: { ...A.s, ...s }, von: A.von || von, ...x }; };
  const m = (muster, farbe2) => ({ muster, farbe2 });
  // Sneaker
  a('sneaker', 'sneakerwildweiss', 'Sneaker, Leder und Wildleder', 'nubuk', '#d8cfbf', { sohle: .025, akzent: '#f1eee6' });
  a('sneaker', 'sneakernappa', 'Schlichter Sneaker aus Nappaleder', 'nappa', '#1d1d20', { sohle: .023, sohlfarbe: '#f1ede2', teile: [V.sneaker.s.teile[0], V.sneaker.s.teile[1]] });
  a('sneakerretro', 'sneakerlauf', 'Retro-Laufschuh', 'mikrofaser', '#7d8b95', { sohle: .029, akzent: '#d8d3c6', lasche: 1 });
  a('laufschuh', 'strickschuh', 'Strickschuh', 'rippstrick', '#3a3d44', { teile: [], akzent: '#3a3d44' });
  a('slipon', 'sliponleder', 'Slip-on aus Leder', 'nappa', '#2b2624', { streif: null, sohlfarbe: '#efe9da' });
  // Halbschuhe
  a('oxford', 'oxfordwild', 'Oxford aus Wildleder', 'wildleder', '#4a3426');
  a('derby', 'derbyglatt', 'Plain Derby', 'nappa', '#1b191b', { naehte: [] });
  a('derby', 'derbydick', 'Derby mit Profilsohle', 'leder', '#5a2e22', { leisten: 'breit', sohle: .024, absatz: .024, profil: .0026, sohlfarbe: '#1d1b1b' });
  a('brogue', 'broguewild', 'Brogue aus Wildleder', 'wildleder', '#7a5638', { sohlfarbe: '#8a4f34' });
  a('doppelmonk', 'doppelmonkwild', 'Doppelmonk aus Wildleder', 'wildleder', '#57402e');
  a('loafer', 'loaferprofil', 'Loafer mit Profilsohle', 'leder', '#18171a', { leisten: 'breit', sohle: .03, absatz: .02, profil: .003, sohlfarbe: '#18171a' });
  a('loafer', 'loaferkroko', 'Loafer mit Krokoprägung', 'kroko', '#3c2418');
  a('mokassin', 'fahrmokassin', 'Fahrmokassin', 'nubuk', '#35455f', { sohlfarbe: '#2a2d33', profil: .002 });
  a('loafer', 'abendslipper', 'Samtslipper', 'samt', '#1b2238', { teile: [], naehte: [] });
  a('ballerina', 'ballerinaspitz', 'Spitze Ballerina', 'nappa', '#1a191b', { leisten: 'spitz' });
  a('pumps', 'pumpssatin', 'Abendpumps aus Satin', 'satin', '#b9a88c');
  a('pumps', 'pumpslack', 'Lackpumps', 'lack', '#17161a');
  a('kittenpumps', 'slingwild', 'Kitten Heels aus Wildleder', 'wildleder', '#6d2a38');
  // Stiefel
  a('chelsea', 'chelseaschwarz', 'Chelsea-Boot, schlank', 'nappa', '#19181a', { leisten: 'spitz' });
  a('chukka', 'chukkaleder', 'Chukka-Boot aus Leder', 'leder', '#4a2c1c', { sohlfarbe: '#2b1c13' });
  a('schnuerboot', 'schnuerbootschwarz', 'Schnürstiefel, schwarz', 'leder', '#1b1a1c', { sohlfarbe: '#1b1a1c', zwei: '#111112', stichfarbe: '#3a3a3d', schnuer: { ...V.schnuerboot.s.schnuer, farbe: '#1b1a1c' } });
  a('langschaft', 'langschaftwild', 'Kniehoher Stiefel aus Wildleder', 'wildleder', '#8a6b4e');
  a('stiefelette', 'stiefeletteleder', 'Stiefelette aus Leder', 'nappa', '#1c1a1c');
  // Sandalen
  a('sandalette', 'sandalettemetall', 'Abendsandalette, metallisch', 'lack', '#b8b4ae');
  a('espadrille', 'espadrilleleder', 'Espadrille aus Wildleder', 'wildleder', '#7f6a50');
  // Taschen
  a('handtasche', 'handtaschesaffiano', 'Handtasche aus Saffianoleder', 'saffiano', '#26304a');
  a('handtasche', 'handtaschekroko', 'Handtasche mit Krokoprägung', 'kroko', '#4a1f26');
  a('clutch', 'clutchsamt', 'Abendtasche aus Samt', 'samt', '#3a1628');
  a('clutch', 'clutchleder', 'Kuverttasche aus Leder', 'nappa', '#1b1a1c');
  a('kettentasche', 'kettentaschesamt', 'Kettentasche aus Satin', 'satin', '#8f8a84', { stepp: 0 });
  a('shopper', 'shopperwild', 'Shopper aus Wildleder', 'wildleder', '#9a7a58');
  a('umhaengetasche', 'messenger', 'Messengertasche', 'wachs', '#3d4434', { b: .34, h: .26, t: .1 }, { b: .34, h: .56 });
  a('aktentasche', 'aktensaffiano', 'Aktentasche aus Saffianoleder', 'saffiano', '#1b1b1f');
  a('weekender', 'weekenderleder', 'Reisetasche aus Leder', 'narbenleder', '#6a4028');
  a('rucksack', 'rucksackcanvas', 'Rucksack aus Canvas', 'canvas', '#6f6a4c');
  a('bauchtasche', 'bauchtascheleder', 'Gürteltasche aus Leder', 'nappa', '#2b2422');
  // Hüte und Mützen
  a('muetze', 'muetzemerino', 'Mütze aus Merino', 'merino', '#26304a'); a('muetze', 'muetzekaschmir', 'Mütze aus Kaschmir', 'kaschmir', '#a68a6a');
  a('cap', 'capwolle', 'Kappe aus Wolle', 'wollflanell', '#55585f'); a('cap', 'captechnik', 'Sportkappe', 'sportstoff', '#1d2023');
  a('strohhut', 'panamahut', 'Panamahut', 'stroh', '#efe6cf', { kniff: 1, r: .15, welle: 0 }); a('fedora', 'filzhutschmal', 'Filzhut, schmale Krempe', 'wollflanell', '#2b2d33', { r: .125 });
  a('fischerhut', 'fischerhutcord', 'Fischerhut aus Cord', 'breitcord', '#8a6a48');
  // Schals
  a('schal', 'schallambswool', 'Lammwollschal', 'lammwolle', '#4b6054'); a('kaschmirschal', 'kaschmirfischgrat', 'Schal mit Fischgrat', 'fischgrat', '#6f737b');
  a('strickschal', 'strickschalpatent', 'Schal aus Patentstrick', 'patent', '#26304a'); a('seidentuch', 'seidentuchblumen', 'Seidentuch mit Blüten', 'seidentwill', '#efe4d0', {}, m('millefleurs', '#a83a44'));
  a('schal', 'musselintuch', 'Leichtes Tuch aus Musselin', 'musselin', '#c8b59a', { fransen: 0 }); a('seidenschal', 'smokingschal', 'Weisser Abendschal', 'seidentwill', '#f6f2e8', { fransen: 1 });
  // Gürtel
  a('guertelschwarz', 'guertellack', 'Lackgürtel zum Smoking', 'lack', '#121214', { b: .026 }); a('guertelkroko', 'guertelpython', 'Gürtel mit Pythonprägung', 'pythonleder', '#8d8474'); a('guertelschwarz', 'guertelsaffiano', 'Anzuggürtel aus Saffianoleder', 'saffiano', '#26242a');
  // Krawatten und Tücher
  a('krawatte', 'krawattetwill', 'Krawatte aus Seidentwill', 'seidentwill', '#1f2a4a'); a('krawatte', 'krawatteclub', 'Clubkrawatte', 'seidentwill', '#22315a', {}, m('club', '#8a2f3a')); a('krawatte', 'krawattefoulard', 'Krawatte mit Foulardmuster', 'seidentwill', '#5c1a2b', {}, m('foulard', '#d8c79a'));
  a('krawatte', 'krawattejacquard', 'Festliche Krawatte aus Jacquard', 'jacquard', '#a9adb5'); a('krawattewolle', 'krawattekaschmir', 'Krawatte aus Kaschmir', 'kaschmir', '#4a4f5c'); a('krawattewolle', 'krawattefischgrat', 'Wollkrawatte mit Fischgrat', 'fischgrat', '#6a5a48'); a('krawatte', 'krawattedupion', 'Krawatte aus Dupionseide', 'dupion', '#4a6a5f');
  a('einstecktuch', 'einstecktuchseide', 'Einstecktuch aus Seide, Paisley', 'seidentwill', '#26304a', {}, m('paisley', '#c9a560')); a('einstecktuchbausch', 'einstecktuchwolle', 'Einstecktuch aus Wolle', 'wollflanell', '#8a5f3a');
  // Brillen, Uhren, Schmuck
  a('lesebrille', 'brilleeckig', 'Brille, eckig', 'lack', '#1b1a1c', { rx: .025, ry: .018, eck: .6, r: .0028 }); a('lesebrille', 'brillemetall', 'Brille mit Metallrand', 'lack', '#b9b5ad', { metall: '#b9b5ad', r: .001, rx: .024, ry: .021 }); a('sonnenbrille', 'sonnenrund', 'Sonnenbrille, rund', 'lack', '#5a3a22', { rx: .0235, ry: .0225, eck: 1, r: .0026, glas: '#2f3a2c' });
  a('uhr', 'uhrbraunstahl', 'Uhr, Stahl und braunes Leder', 'leder', '#4a2c1c', { metall: '#cfccc6', blatt: '#22304d', zeiger: '#f1eee6' }); a('uhr', 'uhrtextil', 'Uhr mit Textilband', 'canvas', '#3a4a3c', { metall: '#a9a7a2' }); a('uhrstahl', 'uhrgold', 'Goldene Uhr', 'lack', '#d2b06c', { metall: '#d2b06c', blatt: '#f6f1e2', zeiger: '#2a2420' }); a('kette', 'kettesilber', 'Halskette, silberfarben', 'lack', '#cfccc6');
  // Socken und Handschuhe
  a('anzugsocken', 'anzugsockenmerino', 'Kniestrümpfe aus Merino', 'merino', '#3b3d44'); a('socken', 'wollsocken', 'Dicke Wollsocken', 'lammwolle', '#8a8378'); a('handschuhe', 'handschuhnappa', 'Handschuhe aus Nappaleder', 'nappa', '#1b1a1c'); a('strickhandschuhe', 'handschuhkaschmir', 'Handschuhe aus Kaschmir', 'kaschmir', '#8f8272');
}
