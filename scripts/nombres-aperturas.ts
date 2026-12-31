/** Nombres de aperturas en español. Los nombres propios se conservan; lo demás se traduce palabra por palabra. */
const FAMILIAS: Record<string, string> = {
  "Sicilian Defense": 'Defensa siciliana', 'Ruy Lopez': 'Apertura española', 'French Defense': 'Defensa francesa', "Queen's Gambit Declined": 'Gambito de dama rehusado', 'Italian Game': 'Apertura italiana',
  'English Opening': 'Apertura inglesa', "King's Gambit Accepted": 'Gambito de rey aceptado', "King's Indian Defense": 'Defensa india de rey', 'Caro-Kann Defense': 'Defensa Caro-Kann', 'Nimzo-Indian Defense': 'Defensa nimzoindia',
  "Queen's Pawn Game": 'Apertura de peón de dama', "Queen's Indian Defense": 'Defensa india de dama', 'Semi-Slav Defense': 'Defensa semieslava', 'Dutch Defense': 'Defensa holandesa', "Queen's Gambit Accepted": 'Gambito de dama aceptado',
  'Scotch Game': 'Apertura escocesa', "King's Gambit Declined": 'Gambito de rey rehusado', 'Indian Defense': 'Defensas indias', 'Slav Defense': 'Defensa eslava', "Petrov's Defense": 'Defensa Petrov', 'Four Knights Game': 'Apertura de los cuatro caballos',
  'Scandinavian Defense': 'Defensa escandinava', 'Vienna Game': 'Apertura vienesa', "Bishop's Opening": 'Apertura de alfil', 'Modern Defense': 'Defensa moderna', "King's Pawn Game": 'Apertura de peón de rey', 'Catalan Opening': 'Apertura catalana',
  "King's Indian Attack": 'Ataque indio de rey', 'Hungarian Opening': 'Apertura húngara', 'Polish Opening': 'Apertura polaca', 'Center Game': 'Apertura del centro', 'Center Game Accepted': 'Apertura del centro aceptada', 'Vienna Gambit': 'Gambito vienés', 'Latvian Gambit': 'Gambito letón',
  'Latvian Gambit Accepted': 'Gambito letón aceptado', 'Old Indian Defense': 'Defensa india antigua', 'Rat Defense': 'Defensa rata', 'English Defense': 'Defensa inglesa', 'London System': 'Sistema Londres', 'Three Knights Opening': 'Apertura de los tres caballos',
  'Lion Defense': 'Defensa del león', 'Danish Gambit': 'Gambito danés', 'Danish Gambit Accepted': 'Gambito danés aceptado', 'Danish Gambit Declined': 'Gambito danés rehusado', 'Elephant Gambit': 'Gambito elefante', "King's Pawn Opening": 'Apertura de peón de rey', "King's Knight Opening": 'Apertura de caballo de rey',
  "Queen's Gambit": 'Gambito de dama', "King's Gambit": 'Gambito de rey', 'Polish Defense': 'Defensa polaca', 'Mexican Defense': 'Defensa mexicana', 'Portuguese Opening': 'Apertura portuguesa', 'Hippopotamus Defense': 'Defensa hipopótamo', 'Czech Defense': 'Defensa checa', "Queen's Pawn": 'Peón de dama',
  'Kangaroo Defense': 'Defensa canguro', 'Slav Indian': 'India eslava', "Pseudo Queen's Indian Defense": 'Defensa seudoindia de dama', 'East Indian Defense': 'Defensa india oriental', "Queen's Indian Accelerated": 'India de dama acelerada', 'Semi-Slav Defense Accepted': 'Defensa semieslava aceptada', 'Irish Gambit': 'Gambito irlandés', 'Australian Defense': 'Defensa australiana', 'Basque Opening': 'Apertura vasca',
};
const TIPO: [RegExp, string][] = [
  [/^(.*?) Countergambit$/, 'contragambito'], [/^(.*?) Counter-Gambit$/, 'contragambito'], [/^(.*?) Counterattack$/, 'contraataque'], [/^(.*?) Variations?$/, 'variante'], [/^(.*?) Gambit$/, 'gambito'], [/^(.*?) Defen[sc]e$/, 'defensa'],
  [/^(.*?) Attack$/, 'ataque'], [/^(.*?) Line$/, 'línea'], [/^(.*?) System$/, 'sistema'], [/^(.*?) Opening$/, 'apertura'], [/^(.*?) Game$/, 'apertura'], [/^(.*?) Formation$/, 'formación'], [/^(.*?) Trap$/, 'celada'], [/^(.*?) Bind$/, 'cerco'], [/^(.*?) Sacrifice$/, 'sacrificio'], [/^(.*?) Invitation$/, 'invitación'], [/^(.*?) Transfer$/, 'traslado'], [/^(.*?) Hybrid$/, 'híbrido'],
];
const FEMENINO = new Set(['variante', 'defensa', 'línea', 'apertura', 'formación', 'celada', 'invitación']);
const PALABRA: Record<string, [string, string]> = {
  Main: ['principal', 'principal'], Classical: ['clásico', 'clásica'], Modern: ['moderno', 'moderna'], Old: ['antiguo', 'antigua'], Exchange: ['del cambio', 'del cambio'], Advance: ['del avance', 'del avance'], Closed: ['cerrado', 'cerrada'], Open: ['abierto', 'abierta'], Accelerated: ['acelerado', 'acelerada'], Dragon: ['del dragón', 'del dragón'],
  English: ['inglés', 'inglesa'], French: ['francés', 'francesa'], Dutch: ['holandés', 'holandesa'], Italian: ['italiano', 'italiana'], Spanish: ['español', 'española'], Russian: ['ruso', 'rusa'], Hungarian: ['húngaro', 'húngara'], Scotch: ['escocés', 'escocesa'], Vienna: ['vienés', 'vienesa'], Berlin: ['berlinés', 'berlinesa'], Moscow: ['de Moscú', 'de Moscú'], Leningrad: ['de Leningrado', 'de Leningrado'],
  Normal: ['normal', 'normal'], Symmetrical: ['simétrico', 'simétrica'], Fianchetto: ['del fianchetto', 'del fianchetto'], Central: ['central', 'central'], Double: ['doble', 'doble'], Reversed: ['invertido', 'invertida'], Delayed: ['retrasado', 'retrasada'], Deferred: ['aplazado', 'aplazada'], Accepted: ['aceptado', 'aceptada'], Declined: ['rehusado', 'rehusada'], Poisoned: ['envenenado', 'envenenada'],
  Orthodox: ['ortodoxo', 'ortodoxa'], Traditional: ['tradicional', 'tradicional'], Positional: ['posicional', 'posicional'], Quiet: ['tranquilo', 'tranquila'], American: ['americano', 'americana'], German: ['alemán', 'alemana'], Swedish: ['sueco', 'sueca'], Polish: ['polaco', 'polaca'], Czech: ['checo', 'checa'], Norwegian: ['noruego', 'noruega'], Yugoslav: ['yugoslavo', 'yugoslava'], Argentine: ['argentino', 'argentina'], London: ['de Londres', 'de Londres'], Paris: ['de París', 'de París'],
  "Queen's": ['de dama', 'de dama'], "King's": ['de rey', 'de rey'], 'Anglo-Indian': ['angloindio', 'angloindia'], 'Anglo-Slav': ['angloeslavo', 'angloeslava'], 'Anglo-Scandinavian': ['angloescandinavo', 'angloescandinava'], 'Anglo-Dutch': ['angloholandés', 'angloholandesa'], 'Neo-Classical': ['neoclásico', 'neoclásica'], 'Franco-Sicilian': ['francosiciliano', 'francosiciliana'],
  Sicilian: ['siciliano', 'siciliana'], Siberian: ['siberiano', 'siberiana'], Baltic: ['báltico', 'báltica'], Retreat: ['de la retirada', 'de la retirada'], Endgame: ['del final', 'del final'], Kingside: ['del flanco de rey', 'del flanco de rey'], Queenside: ['del flanco de dama', 'del flanco de dama'], Wing: ['del ala', 'del ala'], Hedgehog: ['del erizo', 'del erizo'], Chameleon: ['camaleón', 'camaleón'], Budapest: ['de Budapest', 'de Budapest'], Venice: ['de Venecia', 'de Venecia'], Brooklyn: ['de Brooklyn', 'de Brooklyn'], Semi: ['semi', 'semi'], Pin: ['de la clavada', 'de la clavada'], Original: ['original', 'original'], Sharp: ['agudo', 'aguda'], Check: ['del jaque', 'del jaque'], Flank: ['de flanco', 'de flanco'], Center: ['del centro', 'del centro'], Countergambit: ['contragambito', 'contragambito'], Knights: ['de caballos', 'de caballos'], Pawns: ['de peones', 'de peones'], Castling: ['del enroque', 'del enroque'], Blockade: ['del bloqueo', 'del bloqueo'], Stonewall: ['del muro de piedra', 'del muro de piedra'], Halloween: ['Halloween', 'Halloween'], Prussian: ['prusiano', 'prusiana'], British: ['británico', 'británica'], Bulgarian: ['búlgaro', 'búlgara'], Finnish: ['finlandés', 'finlandesa'], Belgian: ['belga', 'belga'], Bavarian: ['bávaro', 'bávara'], Brazilian: ['brasileño', 'brasileña'], Greek: ['griego', 'griega'], Lithuanian: ['lituano', 'lituana'], Irish: ['irlandés', 'irlandesa'], Icelandic: ['islandés', 'islandesa'], Canadian: ['canadiense', 'canadiense'], Siamese: ['siamés', 'siamesa'], Philadelphia: ['de Filadelfia', 'de Filadelfia'],
  Indian: ['indio', 'india'], Slav: ['eslavo', 'eslava'], Scandinavian: ['escandinavo', 'escandinava'], Portuguese: ['portugués', 'portuguesa'], Danish: ['danés', 'danesa'], Austrian: ['austriaco', 'austriaca'], Eastern: ['oriental', 'oriental'], Western: ['occidental', 'occidental'], Winawer: ['Winawer', 'Winawer'], Queen: ['de dama', 'de dama'], King: ['de rey', 'de rey'], Bishop: ['del alfil', 'del alfil'], Knight: ['del caballo', 'del caballo'], Pawn: ['del peón', 'del peón'],
};
const SUELTOS: Record<string, string> = { "King's Indian": 'india de rey', "Queen's Indian": 'india de dama', 'Bogo-Indian Defense': 'defensa bogoindia', 'Neo-Grünfeld Defense': 'defensa neogrünfeld', 'Giuoco Piano': 'Giuoco Piano', Eastern: 'oriental', Western: 'occidental', 'Accelerated Dragon': 'dragón acelerado', 'Hyperaccelerated Dragon': 'dragón hiperacelerado', 'Open Variation': 'variante abierta', "King's English": 'inglesa de rey', 'Semi-Tarrasch Defense': 'defensa semitarrasch', 'From\'s Gambit': 'gambito From', 'Classical Fianchetto': 'fianchetto clásico', 'Fianchetto': 'fianchetto', 'Double Fianchetto': 'doble fianchetto' };
const minus = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
/** Letras de las piezas inglesas dentro de una variante: «6. Bg5» pasa a «6. Ag5». */
const piezas = (s: string) => s.replace(/\b([KQRBN])([a-h]?[1-8]?x?[a-h][1-8])/g, (_, p: string, rest: string) => `${{ K: 'R', Q: 'D', R: 'T', B: 'A', N: 'C' }[p]}${rest}`);

function adjetivo(s: string, fem: boolean): string {
  const whole = { "Queen's": 'de dama', "King's": 'de rey', "King's Indian": fem ? 'india de rey' : 'indio de rey', "Queen's Indian": fem ? 'india de dama' : 'indio de dama', 'Poisoned Pawn': 'del peón envenenado', 'Four Pawns': 'de los cuatro peones', 'Four Knights': 'de los cuatro caballos', 'Three Knights': 'de los tres caballos', 'Two Knights': 'de los dos caballos', 'Fried Liver': 'del hígado frito', "Bishop's": 'del alfil', "Knight's": 'del caballo', 'Isolated Pawn': 'del peón aislado', 'Hanging Pawns': 'de los peones colgantes', 'Hyper-Accelerated Dragon': 'del dragón hiperacelerado', 'Accelerated Dragon': 'del dragón acelerado', 'Dutch Stonewall': 'del muro de piedra', Stonewall: 'del muro de piedra', Wing: 'del ala', 'Smith-Morra': 'Smith-Morra', 'Two Bishops': 'de los dos alfiles', "King's English": fem ? 'inglesa de rey' : 'inglés de rey', "King's Bishop": 'del alfil de rey', "Queen's Bishop": 'del alfil de dama', "King's Knight": 'del caballo de rey', "Queen's Knight": 'del caballo de dama', "King's Pawn": 'del peón de rey', "Queen's Pawn": 'del peón de dama', "King's Head": "King's Head", "From's": 'From', 'Kingside Fianchetto': 'del fianchetto de rey', 'Queenside Fianchetto': 'del fianchetto de dama' }[s];
  if (whole) return whole;
  const parts = s.split(' ');
  if (parts.length === 1) return PALABRA[s]?.[fem ? 1 : 0] ?? piezas(s);
  // Varias palabras: los adjetivos conocidos van al final.
  const known = parts.filter((p) => PALABRA[p]);
  const rest = parts.filter((p) => !PALABRA[p]);
  return [...rest, ...known.reverse().map((p) => PALABRA[p]![fem ? 1 : 0])].join(' ');
}
function segmento(s: string): string {
  if (s.startsWith('with ')) return `con ${segmento(s.slice(5))}`;
  if (SUELTOS[s]) return SUELTOS[s];
  if (s === 'Accepted' || s === 'Declined') return s === 'Accepted' ? 'aceptado' : 'rehusado';
  if (s === 'Main Line') return 'línea principal';
  if (s === 'Open') return 'abierta';
  if (s === 'Closed') return 'cerrada';
  if (FAMILIAS[s]) return minus(FAMILIAS[s]);
  for (const end of ['Accepted', 'Declined', 'Deferred', 'Reversed', 'Delayed']) {
    if (s.endsWith(` ${end}`)) { const base = segmento(s.slice(0, -end.length - 1)); return `${base} ${PALABRA[end]![FEMENINO.has(base.split(' ')[0]!) ? 1 : 0]}`; }
  }
  for (const [re, kind] of TIPO) {
    const m = re.exec(s);
    if (m) return `${kind} ${adjetivo(m[1]!, FEMENINO.has(kind))}`;
  }
  return PALABRA[s] ? PALABRA[s][1] : piezas(s);
}
export function enEspanol(name: string): string {
  const [family, ...rest] = name.split(': ');
  const base = FAMILIAS[family!] ?? segmento(family!);
  const head = base.charAt(0).toUpperCase() + base.slice(1);
  const tail = rest.join(': ');
  return tail ? `${head}: ${tail.split(', ').map(segmento).join(', ')}` : head;
}
