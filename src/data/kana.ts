import { asKanaId, type KanaItem, type KanaScript } from "../domain/types.ts";

interface KanaSeedRow {
  readonly row: KanaItem["row"];
  readonly col: KanaItem["col"];
  readonly hira: string;
  readonly kata: string;
  readonly romaji: string;
  readonly accepted?: readonly string[];
  readonly esAnchor: string;
  readonly enContrast: string;
  readonly hiraMnemonic: string;
  readonly kataMnemonic: string;
  readonly sample: KanaItem["sampleWord"];
}

const KANA_SEEDS: readonly KanaSeedRow[] = [
  // A-row
  {
    row: "a", col: 0, hira: "あ", kata: "ア", romaji: "a",
    esAnchor: "Exact Mexican Spanish 'a' in 'agua' — open, pure, zero glide.",
    enContrast: "Shorter and crisper than English 'ah' in 'father'.",
    hiraMnemonic: "An apple with a curved stem and loop inside.",
    kataMnemonic: "An axe head pointing right.",
    sample: { jp: "あめ", reading: "あめ", en: "rain / candy", esMx: "lluvia / dulce" },
  },
  {
    row: "a", col: 1, hira: "い", kata: "イ", romaji: "i",
    esAnchor: "Exact Spanish 'i' in 'isla' — tight and clean.",
    enContrast: "Never relax it into the English 'ih' in 'sit'.",
    hiraMnemonic: "Two eels swimming side by side.",
    kataMnemonic: "An eagle perched on a branch (looks like a tall 'I').",
    sample: { jp: "いま", reading: "いま", en: "now", esMx: "ahorita / ahora" },
  },
  {
    row: "a", col: 2, hira: "う", kata: "ウ", romaji: "u",
    esAnchor: "Like Spanish 'u' in 'uno', but relax your lips slightly flatter (less rounded).",
    enContrast: "Avoid English 'oo' lip-puckering; keep lips relaxed.",
    hiraMnemonic: "A sideways 'U' wearing a little hat.",
    kataMnemonic: "A sharp roof over an angled wing.",
    sample: { jp: "うみ", reading: "うみ", en: "sea / ocean", esMx: "mar" },
  },
  {
    row: "a", col: 3, hira: "え", kata: "エ", romaji: "e",
    esAnchor: "Identical to Spanish 'e' in 'eco' — pure monophthong.",
    enContrast: "Huge advantage over English speakers: never glide to 'ey'!",
    hiraMnemonic: "An energetic runner leaning forward.",
    kataMnemonic: "An elevator beam (capital 'I' / steel girder).",
    sample: { jp: "えき", reading: "えき", en: "train station", esMx: "estación de tren" },
  },
  {
    row: "a", col: 4, hira: "お", kata: "オ", romaji: "o",
    esAnchor: "Identical to Spanish 'o' in 'ojo' — crisp and pure.",
    enContrast: "English speakers add a 'w' tail ('oh-w'); Spanish speakers nail it instantly.",
    hiraMnemonic: "A golf club swinging around a ball with a tee beside it.",
    kataMnemonic: "An opera singer with arms wide on stage.",
    sample: { jp: "おちゃ", reading: "おちゃ", en: "green tea", esMx: "té verde" },
  },
  // K-row
  {
    row: "k", col: 0, hira: "か", kata: "カ", romaji: "ka",
    esAnchor: "Spanish 'ca' in 'casa', slightly softer aspiration.",
    enContrast: "Less puff of air than English 'car'.",
    hiraMnemonic: "A sharp blade cutting a curved handle with a drop.",
    kataMnemonic: "Same sharp blade as か without the floating drop.",
    sample: { jp: "かばん", reading: "かばん", en: "bag / backpack", esMx: "bolsa / mochila" },
  },
  {
    row: "k", col: 1, hira: "き", kata: "キ", romaji: "ki",
    esAnchor: "Spanish 'qui' in 'quince'.",
    enContrast: "Clean 'key' with no extra vowel glide.",
    hiraMnemonic: "An old brass key with two teeth.",
    kataMnemonic: "The top half of the same key.",
    sample: { jp: "きのう", reading: "きのう", en: "yesterday", esMx: "ayer" },
  },
  {
    row: "k", col: 2, hira: "く", kata: "ク", romaji: "ku",
    esAnchor: "Spanish 'cu' in 'cuchara' with relaxed lips.",
    enContrast: "Short 'koo', often whispered between voiceless consonants.",
    hiraMnemonic: "A cuckoo bird's open beak '<'.",
    kataMnemonic: "A cook's chef knife angled down.",
    sample: { jp: "くつ", reading: "くつ", en: "shoes", esMx: "zapatos / tenis" },
  },
  {
    row: "k", col: 3, hira: "け", kata: "ケ", romaji: "ke",
    esAnchor: "Exact Spanish 'que' in 'queso'.",
    enContrast: "Never pronounce like English 'kay'.",
    hiraMnemonic: "A wooden keg with a tap bar on the right.",
    kataMnemonic: "A tilted letter 'K'.",
    sample: { jp: "けさ", reading: "けさ", en: "this morning", esMx: "hoy en la mañana" },
  },
  {
    row: "k", col: 4, hira: "こ", kata: "コ", romaji: "ko",
    esAnchor: "Exact Spanish 'co' in 'coco'.",
    enContrast: "Pure short 'ko', never 'kow'.",
    hiraMnemonic: "Two koi fish curving horizontally.",
    kataMnemonic: "A crisp square corner.",
    sample: { jp: "ここ", reading: "ここ", en: "here", esMx: "aquí / acá" },
  },
  // S-row
  {
    row: "s", col: 0, hira: "さ", kata: "サ", romaji: "sa",
    esAnchor: "Spanish 'sa' in 'salsa'.",
    enContrast: "Crisp 'sah', identical rhythm to Spanish.",
    hiraMnemonic: "A samurai sword with one bar (vs two bars on き).",
    kataMnemonic: "Two sardines hanging on a rack.",
    sample: { jp: "さかな", reading: "さかな", en: "fish", esMx: "pescado" },
  },
  {
    row: "s", col: 1, hira: "し", kata: "シ", romaji: "shi", accepted: ["shi", "si"],
    esAnchor: "Soft 'sh' like Mexican 'ch' without the 't' stop (think 'shh').",
    enContrast: "Softer and closer to the palate than English 'she'.",
    hiraMnemonic: "A shepherd's crook or fishhook.",
    kataMnemonic: "Smiley face looking UP (contrast with ツ looking down).",
    sample: { jp: "しごと", reading: "しごと", en: "work / job", esMx: "chamba / trabajo" },
  },
  {
    row: "s", col: 2, hira: "す", kata: "ス", romaji: "su",
    esAnchor: "Spanish 'su' in 'sopa' with flat lips; often devoiced at word ends (desu → dess).",
    enContrast: "Final 'su' in です/ます drops the vowel sound cleanly.",
    hiraMnemonic: "A curly spring looping down.",
    kataMnemonic: "A ski jumper leaning forward.",
    sample: { jp: "すし", reading: "すし", en: "sushi", esMx: "sushi" },
  },
  {
    row: "s", col: 3, hira: "せ", kata: "セ", romaji: "se",
    esAnchor: "Exact Spanish 'se' in 'seco'.",
    enContrast: "Never glide into English 'say'.",
    hiraMnemonic: "Say 'ah' — a mouth opening wide.",
    kataMnemonic: "Angular shorthand of せ.",
    sample: { jp: "せんせい", reading: "せんせい", en: "teacher / master", esMx: "profe / maestro" },
  },
  {
    row: "s", col: 4, hira: "そ", kata: "ソ", romaji: "so",
    esAnchor: "Exact Spanish 'so' in 'sol'.",
    enContrast: "Crisp monophthong, never 'sow'.",
    hiraMnemonic: "A zig-zag stitch sewn in one stroke.",
    kataMnemonic: "One drop + steep slash (looking down like a needle).",
    sample: { jp: "そら", reading: "そら", en: "sky", esMx: "cielo" },
  },
  // T-row
  {
    row: "t", col: 0, hira: "た", kata: "タ", romaji: "ta",
    esAnchor: "Spanish 'ta' in 'taco' — tongue right behind upper teeth.",
    enContrast: "Less breathy than English 't' in 'top'.",
    hiraMnemonic: "Literally looks like the letters 't' + 'a'.",
    kataMnemonic: "A folded tortilla/taco shell with a filling line.",
    sample: { jp: "たべる", reading: "たべる", en: "to eat", esMx: "comer" },
  },
  {
    row: "t", col: 1, hira: "ち", kata: "チ", romaji: "chi", accepted: ["chi", "ti"],
    esAnchor: "Exact Mexican Spanish 'chi' in 'chile'!",
    enContrast: "Matches English 'chee' in 'cheese' but crisp and short.",
    hiraMnemonic: "Looks like the number 5 — think '5 cheers'.",
    kataMnemonic: "A cheerleader balancing on one foot.",
    sample: { jp: "ちず", reading: "ちず", en: "map", esMx: "mapa" },
  },
  {
    row: "t", col: 2, hira: "つ", kata: "ツ", romaji: "tsu", accepted: ["tsu", "tu"],
    esAnchor: "Say 't' + 's' glued together fast (like 'tz' in 'quetzal' + u).",
    enContrast: "Like the end of English 'cats' + 'u', even at the start of words.",
    hiraMnemonic: "A curling tsunami wave.",
    kataMnemonic: "Two vertical drops falling down from above (contrast シ).",
    sample: { jp: "つぎ", reading: "つぎ", en: "next", esMx: "el que sigue / siguiente" },
  },
  {
    row: "t", col: 3, hira: "て", kata: "テ", romaji: "te",
    esAnchor: "Exact Spanish 'te' in 'taza / tele'.",
    enContrast: "Never 'tay'; short pure vowel.",
    hiraMnemonic: "A dog's curved tail or palm of a hand.",
    kataMnemonic: "A telephone pole.",
    sample: { jp: "てがみ", reading: "てがみ", en: "letter", esMx: "carta" },
  },
  {
    row: "t", col: 4, hira: "と", kata: "ト", romaji: "to",
    esAnchor: "Exact Spanish 'to' in 'todo'.",
    enContrast: "No English 'w' off-glide.",
    hiraMnemonic: "A splinter stuck in a big toe.",
    kataMnemonic: "A wooden totem pole.",
    sample: { jp: "ともだち", reading: "ともだち", en: "friend", esMx: "amigo / cuate" },
  },
  // N-row
  {
    row: "n", col: 0, hira: "な", kata: "ナ", romaji: "na",
    esAnchor: "Exact Spanish 'na' in 'nada'.",
    enContrast: "Same as English 'nah', crisp beat.",
    hiraMnemonic: "A tied knot beside a cross.",
    kataMnemonic: "A simple cross knife (narwhal horn).",
    sample: { jp: "なまえ", reading: "なまえ", en: "name", esMx: "nombre" },
  },
  {
    row: "n", col: 1, hira: "に", kata: "ニ", romaji: "ni",
    esAnchor: "Spanish 'ni' in 'nido'.",
    enContrast: "Clean 'knee' without dragging the vowel.",
    hiraMnemonic: "A knee cap on the left + two bent lines.",
    kataMnemonic: "Two horizontal lines — literally the kanji 二 (two = ni!).",
    sample: { jp: "にほん", reading: "にほん", en: "Japan", esMx: "Japón" },
  },
  {
    row: "n", col: 2, hira: "ぬ", kata: "ヌ", romaji: "nu",
    esAnchor: "Spanish 'nu' in 'nube' with flat lips.",
    enContrast: "Short 'noo', no diphthongs.",
    hiraMnemonic: "Twisted ramen noodles looping at the end.",
    kataMnemonic: "Chopsticks crossing over noodles.",
    sample: { jp: "いぬ", reading: "いぬ", en: "dog", esMx: "perro" },
  },
  {
    row: "n", col: 3, hira: "ね", kata: "ネ", romaji: "ne",
    esAnchor: "Exact Spanish 'ne' in 'neta'.",
    enContrast: "Never pronounce as English 'nay'.",
    hiraMnemonic: "A curled cat (neko) tail on the right.",
    kataMnemonic: "A bird's nest perched in a tree fork.",
    sample: { jp: "ねこ", reading: "ねこ", en: "cat", esMx: "gato / michi" },
  },
  {
    row: "n", col: 4, hira: "の", kata: "ノ", romaji: "no",
    esAnchor: "Exact Spanish 'no' — identical sound and even means possession!",
    enContrast: "No 'w' tail like English 'know'.",
    hiraMnemonic: "A 'No' sign spiral.",
    kataMnemonic: "One diagonal slash from a 'No' sign.",
    sample: { jp: "のむ", reading: "のむ", en: "to drink", esMx: "tomar / beber" },
  },
  // H-row
  {
    row: "h", col: 0, hira: "は", kata: "ハ", romaji: "ha",
    esAnchor: "TRAP: Never silent like Spanish 'h'! Pronounce like a very soft Mexican 'j' in 'jalapeño'.",
    enContrast: "Matches English 'ha' in 'haha' (pronounced 'wa' when used as topic particle).",
    hiraMnemonic: "Looks like 'H' + loop 'a' ('Ha!').",
    kataMnemonic: "A peaked roof of a house / hut.",
    sample: { jp: "はし", reading: "はし", en: "bridge / chopsticks", esMx: "puente / palillos" },
  },
  {
    row: "h", col: 1, hira: "ひ", kata: "ヒ", romaji: "hi",
    esAnchor: "Soft airy Mexican 'ji' in 'jícama' (not silent!).",
    enContrast: "Matches English 'he', slightly breathy.",
    hiraMnemonic: "A big wide smiling mouth laughing 'hi-hi'.",
    kataMnemonic: "A high-heeled shoe profile.",
    sample: { jp: "ひと", reading: "ひと", en: "person", esMx: "persona" },
  },
  {
    row: "h", col: 2, hira: "ふ", kata: "フ", romaji: "fu", accepted: ["fu", "hu"],
    esAnchor: "Between soft Mexican 'ju' and blowing out a candle — upper teeth do NOT bite lower lip!",
    enContrast: "Not hard English 'f'; softly blow air through nearly closed lips.",
    hiraMnemonic: "Mount Fuji peak with two clouds beside it.",
    kataMnemonic: "A flag blowing in the wind.",
    sample: { jp: "ふゆ", reading: "ふゆ", en: "winter", esMx: "invierno" },
  },
  {
    row: "h", col: 3, hira: "へ", kata: "ヘ", romaji: "he",
    esAnchor: "Soft Mexican 'je' in 'jefe' (pronounced 'e' as direction particle).",
    enContrast: "Like English 'heh', pure vowel.",
    hiraMnemonic: "A mountain peak pointing to heaven (identical in Katakana!).",
    kataMnemonic: "Identical mountain peak shape to hiragana へ.",
    sample: { jp: "へや", reading: "へや", en: "room", esMx: "cuarto / habitación" },
  },
  {
    row: "h", col: 4, hira: "ほ", kata: "ホ", romaji: "ho",
    esAnchor: "Soft Mexican 'jo' in 'joven' — never silent.",
    enContrast: "Like English 'ho' without lip rounding at the end.",
    hiraMnemonic: "Like は wearing an extra hat on top ('Ho ho!').",
    kataMnemonic: "A holy cross with two rays below.",
    sample: { jp: "ほん", reading: "ほん", en: "book", esMx: "libro" },
  },
  // M-row
  {
    row: "m", col: 0, hira: "ま", kata: "マ", romaji: "ma",
    esAnchor: "Exact Spanish 'ma' in 'mamá'.",
    enContrast: "Crisp 'mah'.",
    hiraMnemonic: "A ship mast with two sails and a loop anchor.",
    kataMnemonic: "A manta ray gliding angled right.",
    sample: { jp: "まち", reading: "まち", en: "town / city", esMx: "ciudad / barrio" },
  },
  {
    row: "m", col: 1, hira: "み", kata: "ミ", romaji: "mi",
    esAnchor: "Exact Spanish 'mi' in 'mío'.",
    enContrast: "Short clean 'me'.",
    hiraMnemonic: "Looks like cursive '21' — 'Who turned 21? Me!'",
    kataMnemonic: "Three whiskers of a cat (michi!).",
    sample: { jp: "みず", reading: "みず", en: "water", esMx: "agua" },
  },
  {
    row: "m", col: 2, hira: "む", kata: "ム", romaji: "mu",
    esAnchor: "Spanish 'mu' in 'mucho' with relaxed lips.",
    enContrast: "Shorter than English 'moo'.",
    hiraMnemonic: "A cow face with horns saying 'muu'.",
    kataMnemonic: "A muscular flexed bicep triangle.",
    sample: { jp: "むずかしい", reading: "むずかしい", en: "difficult", esMx: "difícil / pesado" },
  },
  {
    row: "m", col: 3, hira: "め", kata: "メ", romaji: "me",
    esAnchor: "Exact Spanish 'me' in 'mesa'.",
    enContrast: "Never 'may'; pure Spanish 'e'.",
    hiraMnemonic: "An eye (me) — like ぬ without the loop tail.",
    kataMnemonic: "A sharp X mark over a medal / eye.",
    sample: { jp: "めがね", reading: "めがね", en: "glasses", esMx: "lentes" },
  },
  {
    row: "m", col: 4, hira: "も", kata: "モ", romaji: "mo",
    esAnchor: "Exact Spanish 'mo' in 'mole'.",
    enContrast: "Pure 'mo', never 'mow'.",
    hiraMnemonic: "A fishhook with two worms to catch MORE fish.",
    kataMnemonic: "Angular fishhook with two bars.",
    sample: { jp: "もっと", reading: "もっと", en: "more", esMx: "más" },
  },
  // Y-row
  {
    row: "y", col: 0, hira: "や", kata: "ヤ", romaji: "ya",
    esAnchor: "Soft Spanish 'ia' in 'piano' (lighter than Mexican 'll' in 'llave').",
    enContrast: "Matches English 'ya' in 'yard'.",
    hiraMnemonic: "A yak's shaggy head and horns.",
    kataMnemonic: "Sharp streamlined yak horn.",
    sample: { jp: "やすみ", reading: "やすみ", en: "rest / day off", esMx: "descanso / día libre" },
  },
  {
    row: "y", col: 2, hira: "ゆ", kata: "ユ", romaji: "yu",
    esAnchor: "Soft Spanish 'iu' in 'ciudad' with relaxed lips.",
    enContrast: "Crisp 'you' without trailing glide.",
    hiraMnemonic: "A stylized tropical fish swimming right.",
    kataMnemonic: "A submarine periscope above water.",
    sample: { jp: "ゆめ", reading: "ゆめ", en: "dream", esMx: "sueño" },
  },
  {
    row: "y", col: 4, hira: "よ", kata: "ヨ", romaji: "yo",
    esAnchor: "Soft Spanish 'io' in 'radio' (lighter than strong Mexican 'yo').",
    enContrast: "Short 'yo', no trailing 'w'.",
    hiraMnemonic: "A yo-yo dangling from a finger.",
    kataMnemonic: "Backwards 'E' — 'Yo, look back!'",
    sample: { jp: "よる", reading: "よる", en: "night", esMx: "noche" },
  },
  // R-row (SUPERPOWER FOR MEXICAN SPANISH SPEAKERS!)
  {
    row: "r", col: 0, hira: "ら", kata: "ラ", romaji: "ra",
    esAnchor: "SPANISH SUPERPOWER: Identical to single tapped 'r' in Mexican 'cara / para'!",
    enContrast: "Never use English bunched 'r' — tap the ridge once lightly.",
    hiraMnemonic: "A cheerleader / rabbit jumping with ears.",
    kataMnemonic: "A rocking chair profile.",
    sample: { jp: "らーめん", reading: "らーめん", en: "ramen", esMx: "ramen" },
  },
  {
    row: "r", col: 1, hira: "り", kata: "リ", romaji: "ri",
    esAnchor: "Exact single-r in Spanish 'cariño' — instant native sound.",
    enContrast: "Light tongue tap, never heavy English 'ree'.",
    hiraMnemonic: "Two reeds swaying by a river.",
    kataMnemonic: "Same two reeds, crisp and straight.",
    sample: { jp: "りんご", reading: "りんご", en: "apple", esMx: "manzana" },
  },
  {
    row: "r", col: 2, hira: "る", kata: "ル", romaji: "ru",
    esAnchor: "Single-r in Spanish 'oruga' with relaxed 'u'.",
    enContrast: "Tap once lightly; never roll like 'rr' and never curl like English 'r'.",
    hiraMnemonic: "A '3' holding a ruby loop in its hand (vs ろ with no ruby).",
    kataMnemonic: "Two tree roots spreading out.",
    sample: { jp: "くるま", reading: "くるま", en: "car", esMx: "coche / carro" },
  },
  {
    row: "r", col: 3, hira: "れ", kata: "レ", romaji: "re",
    esAnchor: "Exact single-r in Spanish 'pared' + pure 'e'.",
    enContrast: "Beats English 'ray' on both consonant and vowel.",
    hiraMnemonic: "A reindeer leaning right (no loop tail like ね).",
    kataMnemonic: "A single razor blade curving up.",
    sample: { jp: "れきし", reading: "れきし", en: "history", esMx: "historia" },
  },
  {
    row: "r", col: 4, hira: "ろ", kata: "ロ", romaji: "ro",
    esAnchor: "Exact single-r in Spanish 'caro / pero' — zero accent drift.",
    enContrast: "Pure tap + pure 'o', never 'row'.",
    hiraMnemonic: "Looks like る after someone robbed its ruby loop.",
    kataMnemonic: "A square robot mouth (also kanji 口 mouth).",
    sample: { jp: "ろく", reading: "ろく", en: "six", esMx: "seis" },
  },
  // W-row & N
  {
    row: "w", col: 0, hira: "わ", kata: "ワ", romaji: "wa",
    esAnchor: "Like Spanish 'hua' in 'huarache / Oaxaca' with light lips.",
    enContrast: "Softer lip rounding than English 'wa' in 'water'.",
    hiraMnemonic: "A wasp's rounded belly on the right (compare ね and れ).",
    kataMnemonic: "A wine glass rim without stem.",
    sample: { jp: "わかる", reading: "わかる", en: "to understand", esMx: "entender / captar" },
  },
  {
    row: "w", col: 4, hira: "を", kata: "ヲ", romaji: "wo", accepted: ["wo", "o"],
    esAnchor: "Pronounced just like pure Spanish 'o' in modern speech — marks direct objects.",
    enContrast: "Almost exclusively the object particle を; typed 'wo' on Japanese keyboards.",
    hiraMnemonic: "A person doing a wild backflip over a bar ('Whoa!').",
    kataMnemonic: "Rarely used outside stylized katakana; slanted double bar.",
    sample: { jp: "みずをのむ", reading: "みずをのむ", en: "drink water", esMx: "tomar agua" },
  },
  {
    row: "n-solo", col: 0, hira: "ん", kata: "ン", romaji: "n", accepted: ["n", "nn"],
    esAnchor: "Full beat nasal 'n' (sounds like 'm' before p/b/m, like Spanish 'un vaso').",
    enContrast: "Gets its OWN rhythmic beat (mora): 'pan' (パン) is 2 beats: pa-n.",
    hiraMnemonic: "Literally looks like a cursive lowercase 'n'.",
    kataMnemonic: "One drop + sweeping UP stroke (contrast with ソ going down).",
    sample: { jp: "にほん", reading: "にほん", en: "Japan", esMx: "Japón" },
  },
];

function buildKanaList(script: KanaScript): readonly KanaItem[] {
  return KANA_SEEDS.map((seed) => ({
    id: asKanaId(`${script === "hiragana" ? "h" : "k"}-${seed.romaji}`),
    script,
    char: script === "hiragana" ? seed.hira : seed.kata,
    romaji: seed.romaji,
    acceptedRomaji: seed.accepted ?? [seed.romaji],
    row: seed.row,
    col: seed.col,
    esAnchor: seed.esAnchor,
    enContrast: seed.enContrast,
    mnemonic: script === "hiragana" ? seed.hiraMnemonic : seed.kataMnemonic,
    sampleWord: seed.sample,
  }));
}

export const HIRAGANA_LIST: readonly KanaItem[] = buildKanaList("hiragana");
export const KATAKANA_LIST: readonly KanaItem[] = buildKanaList("katakana");
export const ALL_KANA: readonly KanaItem[] = [...HIRAGANA_LIST, ...KATAKANA_LIST];

export const KANA_ROW_LABELS: Record<KanaItem["row"], string> = {
  a: "Vowels",
  k: "K",
  s: "S",
  t: "T",
  n: "N",
  h: "H",
  m: "M",
  y: "Y",
  r: "R (Tap)",
  w: "W",
  "n-solo": "N (Mora)",
};

export const KANA_VOWEL_HEADERS = ["a", "i", "u", "e", "o"] as const;
