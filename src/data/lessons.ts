import {
  asLessonId,
  type LessonId,
  type PitchAccent,
  type RubySegment,
} from "../domain/types.ts";
import type { LocalizedText } from "../i18n/messages.ts";
import type { CustomCardInputDTO } from "../shared/schemas.ts";

export interface LessonConceptStep {
  readonly kind: "concept";
  readonly id: string;
  readonly badge: LocalizedText;
  readonly title: LocalizedText;
  readonly jp: string;
  readonly reading: string;
  readonly romaji: string;
  readonly rubySegments: readonly RubySegment[];
  readonly pitch: PitchAccent;
  readonly glossEn: string;
  readonly glossEsMx: string;
  readonly body: LocalizedText;
  readonly esShortcut: LocalizedText;
  readonly enNuance: LocalizedText;
}

export interface LessonCompareStep {
  readonly kind: "compare";
  readonly id: string;
  readonly badge: LocalizedText;
  readonly title: LocalizedText;
  readonly prompt: LocalizedText;
  readonly left: {
    readonly jp: string;
    readonly reading: string;
    readonly romaji: string;
    readonly gloss: LocalizedText;
    readonly tag: LocalizedText;
  };
  readonly right: {
    readonly jp: string;
    readonly reading: string;
    readonly romaji: string;
    readonly gloss: LocalizedText;
    readonly tag: LocalizedText;
  };
  readonly takeaway: LocalizedText;
}

export interface LessonQuizStep {
  readonly kind: "quiz";
  readonly id: string;
  readonly badge: LocalizedText;
  readonly prompt: LocalizedText;
  readonly jpPrompt?: string;
  readonly audioReading?: string;
  readonly options: readonly {
    readonly id: string;
    readonly label: LocalizedText;
    readonly sublabel?: LocalizedText;
  }[];
  readonly correctOptionId: string;
  readonly explanation: LocalizedText;
}

export interface LessonAssembleStep {
  readonly kind: "assemble";
  readonly id: string;
  readonly badge: LocalizedText;
  readonly prompt: LocalizedText;
  readonly targetMeaning: LocalizedText;
  readonly tiles: readonly {
    readonly id: string;
    readonly jp: string;
    readonly romaji: string;
    readonly role: "word" | "particle";
  }[];
  readonly solutionIds: readonly string[];
  readonly audioReading: string;
  readonly explanation: LocalizedText;
}

export type LessonStep =
  | LessonConceptStep
  | LessonCompareStep
  | LessonQuizStep
  | LessonAssembleStep;

export interface GuidedLesson {
  readonly id: LessonId;
  readonly unitNumber: 1 | 2 | 3;
  readonly unitTitle: LocalizedText;
  readonly order: number;
  readonly jlpt: "N5" | "N4";
  readonly minutes: number;
  readonly xpReward: number;
  readonly heroGlyph: string;
  readonly title: LocalizedText;
  readonly summary: LocalizedText;
  readonly steps: readonly LessonStep[];
  readonly rewardCard: CustomCardInputDTO;
}

export const GUIDED_LESSONS: readonly GuidedLesson[] = [
  {
    id: asLessonId("lesson-1-vowels"),
    unitNumber: 1,
    unitTitle: { en: "Acoustic Foundation", esMx: "Fundamentos Acústicos" },
    order: 1,
    jlpt: "N5",
    minutes: 3,
    xpReward: 40,
    heroGlyph: "あ",
    title: {
      en: "5 Pure Vowels — Your Spanish Superpower",
      esMx: "Las 5 Vocales Puras — Tu Ventaja del Español",
    },
    summary: {
      en: "Lock in あ い う え お with Mexican Spanish vowel purity and avoid English diphthongs.",
      esMx: "Domina あ い う え お usando las vocales puras del español sin diptongos del inglés.",
    },
    steps: [
      {
        kind: "concept",
        id: "l1-s1",
        badge: { en: "Phonetic Parity", esMx: "Paridad Fonética" },
        title: {
          en: "Spanish already gave you Japanese vowels",
          esMx: "El español ya te regaló las vocales japonesas",
        },
        jp: "あ・い・う・え・お",
        reading: "あいうえお",
        romaji: "a · i · u · e · o",
        rubySegments: [{ base: "あ・い・う・え・お" }],
        pitch: { pattern: "heiban", dropMora: 0, morae: ["あ", "い", "う", "え", "お"] },
        glossEn: "The 5 pure building-block vowels of Japanese",
        glossEsMx: "Las 5 vocales puras base de todo el japonés",
        body: {
          en: "English speakers unconsciously glide 'o' into 'ou' and 'e' into 'ei'. As a native Mexican Spanish speaker, your crisp 'a, i, u, e, o' already match Tokyo Japanese almost 1:1 — just relax your lips slightly on う (u).",
          esMx: "Quien solo habla inglés suele arrastrar la 'o' hacia 'ou' y la 'e' hacia 'ei'. Como hablante de español de México, tus 'a, i, u, e, o' limpias ya calzan casi 1:1 con Tokio — solo relaja un poco los labios en う (u).",
        },
        esShortcut: {
          en: "Think: casa (あ), sí (い), tú (う), café (え), ojo (お).",
          esMx: "Piensa en: casa (あ), sí (い), tú (う), café (え), ojo (お).",
        },
        enNuance: {
          en: "Never turn ありがとう into 'uh-ree-gah-tow' — keep every vowel short and flat.",
          esMx: "Nunca conviertas ありがとう en 'arigátou' con diptongo inglés: cierra limpio cada vocal.",
        },
      },
      {
        kind: "compare",
        id: "l1-s2",
        badge: { en: "Sound Contrast", esMx: "Contraste Auditivo" },
        title: {
          en: "Single vowel vs. doubled vowel changes meaning",
          esMx: "Vocal corta vs. vocal doble cambia el significado",
        },
        prompt: {
          en: "In Japanese, holding a vowel for 2 beats (morae) creates a completely different word.",
          esMx: "En japonés, sostener una vocal 2 tiempos (moras) produce una palabra totalmente distinta.",
        },
        left: {
          jp: "いえ",
          reading: "いえ",
          romaji: "i·e (2 beats)",
          gloss: { en: "house / home", esMx: "casa / hogar" },
          tag: { en: "Short い", esMx: "い corta" },
        },
        right: {
          jp: "いいえ",
          reading: "いいえ",
          romaji: "i·i·e (3 beats)",
          gloss: { en: "no (polite)", esMx: "no (cortés)" },
          tag: { en: "Long いい", esMx: "いい larga" },
        },
        takeaway: {
          en: "Tap each beat evenly like a metronome: i-e (casa) vs. i-i-e (no).",
          esMx: "Marca cada sílaba como metrónomo parejo: i-e (casa) vs. i-i-e (no).",
        },
      },
      {
        kind: "quiz",
        id: "l1-s3",
        badge: { en: "Quick Checkpoint", esMx: "Comprobación Rápida" },
        prompt: {
          en: "Which Japanese word means 'house / home' (2 short morae)?",
          esMx: "¿Qué palabra japonesa significa «casa / hogar» (2 moras cortas)?",
        },
        audioReading: "いえ",
        options: [
          { id: "a", label: { en: "いえ (i·e)", esMx: "いえ (i·e)" }, sublabel: { en: "2 morae", esMx: "2 moras" } },
          { id: "b", label: { en: "いいえ (i·i·e)", esMx: "いいえ (i·i·e)" }, sublabel: { en: "3 morae", esMx: "3 moras" } },
          { id: "c", label: { en: "うえ (u·e)", esMx: "うえ (u·e)" }, sublabel: { en: "up / above", esMx: "arriba" } },
        ],
        correctOptionId: "a",
        explanation: {
          en: "いえ (i·e) is 'house' (casa). Adding one extra い beat turns it into いいえ ('no').",
          esMx: "いえ (i·e) es «casa». Sumar una い extra lo convierte en いいえ («no»).",
        },
      },
    ],
    rewardCard: {
      deckId: "es-twins",
      jp: "いいえ",
      reading: "いいえ",
      romaji: "iie",
      en: "no (polite)",
      esMx: "no (cortés)",
      bridgeType: "es-phonetic",
      esBridgeNote: "Sostén la doble 'i-i' dos tiempos claros; con una sola 'i' (いえ) dices «casa».",
      enBridgeNote: "Hold the double 'ii' for two equal beats; short 'ie' means house.",
      pitchPattern: "odaka",
      pitchDrop: 3,
      exampleJp: "いいえ、大丈夫です。",
      exampleEn: "No, it's all good.",
      exampleEsMx: "No, así está bien / todo bien.",
    },
  },
  {
    id: asLessonId("lesson-2-r-mora"),
    unitNumber: 1,
    unitTitle: { en: "Acoustic Foundation", esMx: "Fundamentos Acústicos" },
    order: 2,
    jlpt: "N5",
    minutes: 4,
    xpReward: 50,
    heroGlyph: "ら",
    title: {
      en: "Tapped R & Mora Beat (ら / っ)",
      esMx: "La R Suave y el Ritmo de Moras (ら / っ)",
    },
    summary: {
      en: "Reuse the Spanish 'r' from cara/pero and master the silent っ pause.",
      esMx: "Aprovecha la 'r' suave de cara/pero y domina la pausa muda de la っ pequeña.",
    },
    steps: [
      {
        kind: "concept",
        id: "l2-s1",
        badge: { en: "Tapped R", esMx: "R Suave (Tap)" },
        title: {
          en: "ら り る れ ろ = the exact single 'r' in cara",
          esMx: "ら り る れ ろ = la 'r' exacta de cara y pero",
        },
        jp: "ラーメン",
        reading: "らーめん",
        romaji: "ra-a-me-n",
        rubySegments: [{ base: "ラーメン" }],
        pitch: { pattern: "atamadaka", dropMora: 1, morae: ["ら", "ー", "め", "ん"] },
        glossEn: "ramen (4 equal morae)",
        glossEsMx: "ramen (4 moras parejas)",
        body: {
          en: "Japanese R is neither the curled English 'r' nor the rolled Spanish 'rr'. It is a single light tongue tap against the ridge behind your top teeth — identical to the middle consonant in Mexican Spanish 'cara', 'pero', and 'oro'.",
          esMx: "La R japonesa no es la 'r' doblada del inglés ni la 'rr' fuerte de 'perro'. Es un solo toque suave de la lengua en el paladar — idéntico a la 'r' de «cara», «pero» y «oro».",
        },
        esShortcut: {
          en: "Say 'caro' cleanly: that exact tap launches ら, り, る, れ, ろ!",
          esMx: "Di «caro» limpio: ese mismo toque inicia ら, り, る, れ y ろ.",
        },
        enNuance: {
          en: "Notice ー extends the 'a' for 1 extra beat, and ん counts as its own 4th beat!",
          esMx: "Nota que ー alarga la 'a' un tiempo entero, y ん cuenta como su propio 4º tiempo.",
        },
      },
      {
        kind: "compare",
        id: "l2-s2",
        badge: { en: "Small っ (Sokuon)", esMx: "っ pequeña (Pausa)" },
        title: {
          en: "Small っ holds a 1-beat silence before the consonant",
          esMx: "La っ pequeña guarda 1 tiempo de silencio antes de soltar",
        },
        prompt: {
          en: "Tap both words and notice the crisp rhythmic stop inside きって.",
          esMx: "Toca ambas palabras y escucha el freno seco dentro de きって.",
        },
        left: {
          jp: "きて",
          reading: "きて",
          romaji: "ki·te (2 beats)",
          gloss: { en: "come / wear", esMx: "ven / ponte" },
          tag: { en: "Smooth", esMx: "Corrida" },
        },
        right: {
          jp: "きって",
          reading: "きって",
          romaji: "ki·t·te (3 beats)",
          gloss: { en: "postage stamp", esMx: "timbre postal / estampilla" },
          tag: { en: "Small っ pause", esMx: "Pausa っ" },
        },
        takeaway: {
          en: "Think of っ as clapping silently for 1 beat before releasing 't' — like Italian 'caffè' or 'pizza'.",
          esMx: "Piensa en la っ como aguantar un latido en silencio antes de soltar la 't' — como en «pizza» o «cappuccino».",
        },
      },
      {
        kind: "quiz",
        id: "l2-s3",
        badge: { en: "Rhythm Check", esMx: "Prueba de Ritmo" },
        prompt: {
          en: "How many beats (morae) are in ラーメン (ra-a-me-n)?",
          esMx: "¿Cuántos tiempos (moras) tiene ラーメン (ra-a-me-n)?",
        },
        jpPrompt: "ラーメン",
        audioReading: "らーめん",
        options: [
          { id: "a", label: { en: "2 beats (ra-men)", esMx: "2 tiempos (ra-men)" } },
          { id: "b", label: { en: "3 beats (ra-me-n)", esMx: "3 tiempos (ra-me-n)" } },
          { id: "c", label: { en: "4 beats (ra-a-me-n)", esMx: "4 tiempos (ra-a-me-n)" } },
        ],
        correctOptionId: "c",
        explanation: {
          en: "Count every mora: ら (1) + ー (2) + め (3) + ん (4) = 4 equal beats!",
          esMx: "Cuenta cada mora: ら (1) + ー (2) + め (3) + ん (4) = ¡4 tiempos iguales!",
        },
      },
    ],
    rewardCard: {
      deckId: "es-twins",
      jp: "切手",
      reading: "きって",
      romaji: "kitte",
      en: "postage stamp",
      esMx: "estampilla / timbre postal",
      bridgeType: "es-phonetic",
      esBridgeNote: "La っ pequeña crea una pausa de 1 tiempo (ki·t·te); sin ella dices きて (ven).",
      enBridgeNote: "Double-t gemination holds for 1 full mora before release.",
      pitchPattern: "heiban",
      pitchDrop: 0,
      exampleJp: "切手を一枚ください。",
      exampleEn: "One stamp, please.",
      exampleEsMx: "Una estampilla, por favor.",
    },
  },
  {
    id: asLessonId("lesson-3-prodrop"),
    unitNumber: 2,
    unitTitle: { en: "Grammar Twins & Katakana", esMx: "Gemelos Gramaticales y Katakana" },
    order: 3,
    jlpt: "N5",
    minutes: 4,
    xpReward: 60,
    heroGlyph: "好",
    title: {
      en: "Pro-Drop & «Me gusta» (は / が)",
      esMx: "Sujeto Oculto y «Me gusta» (は / が)",
    },
    summary: {
      en: "Drop pronouns just like Spanish ('comí') and map が好き directly to 'me gusta'.",
      esMx: "Omite pronombres igual que en español («comí») y conecta が好き directo con «me gusta».",
    },
    steps: [
      {
        kind: "concept",
        id: "l3-s1",
        badge: { en: "Grammar Twin", esMx: "Gemelo Gramatical" },
        title: {
          en: "Drop 'I' naturally — just like Mexican Spanish",
          esMx: "Omite el «yo» con naturalidad — igual que en español",
        },
        jp: "ラーメンが好きです",
        reading: "らーめんがすきです",
        romaji: "rāmen ga suki desu",
        rubySegments: [
          { base: "ラーメンが" },
          { base: "好", ruby: "す" },
          { base: "きです" },
        ],
        pitch: { pattern: "nakadaka", dropMora: 1, morae: ["ら", "ー", "め", "ん", "が", "す", "き"] },
        glossEn: "I like ramen (lit. ramen is liked)",
        glossEsMx: "Me gusta el ramen (lit. el ramen es gustable)",
        body: {
          en: "English forces 'I like ramen', making 'I' the subject. Spanish says 'Me gusta el ramen' — where RAMEN is the subject! Japanese works the EXACT same way: ラーメンが (subject = ramen) + 好き (liked). And just like 'comí', you drop 私は whenever context is clear.",
          esMx: "El inglés obliga a decir 'I like ramen' poniendo 'I' de sujeto. En español dices «Me gusta el ramen» — ¡donde el RAMEN es el sujeto! El japonés funciona IDÉNTICO: ラーメンが (sujeto = ramen) + 好き (agradable). Y al igual que «comí», omites 私は cuando el contexto es obvio.",
        },
        esShortcut: {
          en: "X が 好きです = «Me gusta X» (X takes が because X is what pleases you!).",
          esMx: "X が 好きです = «Me gusta X» (X lleva が porque X es lo que te gusta).",
        },
        enNuance: {
          en: "好き (suki) is actually a na-adjective ('likable'), not a verb — that's why it pairs with が + です.",
          esMx: "好き (suki) es un adjetivo-na («agradable»), no un verbo; por eso usa が + です.",
        },
      },
      {
        kind: "assemble",
        id: "l3-s2",
        badge: { en: "Mini SOV Forge", esMx: "Mini Forja SOV" },
        prompt: {
          en: "Build «I like ramen» (Me gusta el ramen) in natural Japanese order:",
          esMx: "Arma «Me gusta el ramen» en orden japonés natural:",
        },
        targetMeaning: {
          en: "I like ramen · Me gusta el ramen",
          esMx: "Me gusta el ramen · I like ramen",
        },
        tiles: [
          { id: "suki", jp: "好き", romaji: "suki", role: "word" },
          { id: "ramen", jp: "ラーメン", romaji: "rāmen", role: "word" },
          { id: "desu", jp: "です", romaji: "desu", role: "word" },
          { id: "ga", jp: "が", romaji: "ga", role: "particle" },
        ],
        solutionIds: ["ramen", "ga", "suki", "desu"],
        audioReading: "らーめんがすきです",
        explanation: {
          en: "ラーメン (ramen) + が (subject marker) + 好き (liked) + です (polite). Zero redundant 私は needed!",
          esMx: "ラーメン (ramen) + が (marca de sujeto) + 好き (gustable) + です (cortés). ¡Sin 私は innecesario!",
        },
      },
      {
        kind: "quiz",
        id: "l3-s3",
        badge: { en: "Particle Intuition", esMx: "Intuición de Partícula" },
        prompt: {
          en: "Which particle marks the thing you like before 好きです (like 'el café' in «me gusta el café»)?",
          esMx: "¿Qué partícula marca lo que te gusta antes de 好きです (como «el café» en «me gusta el café»)?",
        },
        jpPrompt: "コーヒー [ ? ] 好きです",
        audioReading: "こーひーがすきです",
        options: [
          { id: "a", label: { en: "を (o)", esMx: "を (o)" }, sublabel: { en: "direct action object", esMx: "objeto directo de acción" } },
          { id: "b", label: { en: "が (ga)", esMx: "が (ga)" }, sublabel: { en: "subject of liking", esMx: "sujeto que agrada" } },
          { id: "c", label: { en: "で (de)", esMx: "で (de)" }, sublabel: { en: "action location", esMx: "lugar de la acción" } },
        ],
        correctOptionId: "b",
        explanation: {
          en: "Just like Spanish «me gusta el café», coffee is the subject of 好き, so it takes が!",
          esMx: "Igual que en «me gusta el café», el café es el sujeto de 好き, ¡así que lleva が!",
        },
      },
    ],
    rewardCard: {
      deckId: "es-twins",
      jp: "コーヒーが好きです",
      reading: "こーひーがすきです",
      romaji: "kōhī ga suki desu",
      en: "I like coffee",
      esMx: "Me gusta el café",
      bridgeType: "es-grammar",
      esBridgeNote: "Estructura gemela a «me gusta el café»: el café lleva が porque es el sujeto.",
      enBridgeNote: "Uses が because 好き is a na-adjective meaning 'likable'.",
      pitchPattern: "nakadaka",
      pitchDrop: 3,
      exampleJp: "朝は熱いコーヒーが好きです。",
      exampleEn: "In the morning I like hot coffee.",
      exampleEsMx: "En la mañana me gusta el café caliente.",
    },
  },
  {
    id: asLessonId("lesson-4-registers"),
    unitNumber: 2,
    unitTitle: { en: "Grammar Twins & Katakana", esMx: "Gemelos Gramaticales y Katakana" },
    order: 4,
    jlpt: "N5",
    minutes: 4,
    xpReward: 60,
    heroGlyph: "敬",
    title: {
      en: "Tú vs Usted Registers (だ / です / ます)",
      esMx: "Registros Tú vs Usted (だ / です / ます)",
    },
    summary: {
      en: "Map Japanese casual and polite forms directly to your Mexican tú / usted instinct.",
      esMx: "Conecta japonés casual y cortés directo con tu instinto mexicano de tú / usted.",
    },
    steps: [
      {
        kind: "concept",
        id: "l4-s1",
        badge: { en: "Social Register", esMx: "Registro Social" },
        title: {
          en: "You already switch registers every day in Mexico",
          esMx: "En México ya cambias de registro todos los días",
        },
        jp: "食べる → 食べます",
        reading: "たべる、たべます",
        romaji: "taberu (tú) → tabemasu (usted)",
        rubySegments: [
          { base: "食", ruby: "た" },
          { base: "べる → " },
          { base: "食", ruby: "た" },
          { base: "べます" },
        ],
        pitch: { pattern: "nakadaka", dropMora: 3, morae: ["た", "べ", "ま", "す"] },
        glossEn: "eat (plain / casual) → eat (polite -masu)",
        glossEsMx: "comer (casual / tú) → comer (cortés / usted)",
        body: {
          en: "English has only 'you', so learners struggle with Japanese politeness levels. Mexican Spanish already encodes social distance: casual Japanese (食べる / ありがとう) feels like talking de tú with cuates; polite です / ます feels like respectful usted or friendly customer service.",
          esMx: "El inglés solo tiene 'you', por eso cuesta entender la cortesía japonesa. En español de México ya manejas distancia social: el japonés casual (食べる / ありがとう) es hablar de tú con cuates; です / ます es el trato cortés de usted o servicio amable.",
        },
        esShortcut: {
          en: "With strangers, clerks, or coworkers → default to です / ます (safe polite).",
          esMx: "Con desconocidos, tiendas o colegas → usa siempre です / ます (cortés seguro).",
        },
        enNuance: {
          en: "In Japanese, politeness changes the verb ending (〜ます), not a pronoun.",
          esMx: "En japonés la cortesía se marca al final del verbo (〜ます), no cambiando un pronombre.",
        },
      },
      {
        kind: "compare",
        id: "l4-s2",
        badge: { en: "Register Mirror", esMx: "Espejo de Registro" },
        title: {
          en: "Compare casual (tú) vs polite (usted) in real life",
          esMx: "Compara casual (tú) vs cortés (usted) en la vida real",
        },
        prompt: {
          en: "Listen to how the ending softens the social distance.",
          esMx: "Escucha cómo la terminación suaviza la distancia social.",
        },
        left: {
          jp: "これ、おいしい！",
          reading: "これおいしい",
          romaji: "kore, oishii!",
          gloss: { en: "This is delicious! (with friends)", esMx: "¡Esto está buenísimo! (con amigos)" },
          tag: { en: "Casual · Tú", esMx: "Casual · Tú" },
        },
        right: {
          jp: "とてもおいしいです。",
          reading: "とてもおいしいです",
          romaji: "totemo oishii desu.",
          gloss: { en: "It is very delicious. (to the chef)", esMx: "Está muy rico, gracias. (al chef)" },
          tag: { en: "Polite · Usted", esMx: "Cortés · Usted" },
        },
        takeaway: {
          en: "Adding です / ます at the end instantly shifts an expression into respectful polite Japanese.",
          esMx: "Agregar です / ます al final vuelve respetuosa casi cualquier frase al instante.",
        },
      },
      {
        kind: "quiz",
        id: "l4-s3",
        badge: { en: "Register Check", esMx: "Prueba de Registro" },
        prompt: {
          en: "You are thanking a Tokyo ramen chef you just met. Which option fits best?",
          esMx: "Le agradeces a un chef de ramen en Tokio que acabas de conocer. ¿Cuál encaja mejor?",
        },
        options: [
          { id: "a", label: { en: "ありがとう！ (arigatō)", esMx: "ありがとう！ (arigatō)" }, sublabel: { en: "Casual · Tú", esMx: "Casual · Tú" } },
          {
            id: "b",
            label: { en: "ありがとうございます (arigatō gozaimasu)", esMx: "ありがとうございます (arigatō gozaimasu)" },
            sublabel: { en: "Polite · Usted", esMx: "Cortés · Usted" },
          },
          { id: "c", label: { en: "じゃあね (jaa ne)", esMx: "じゃあね (jaa ne)" }, sublabel: { en: "See ya (friends)", esMx: "Nos vemos (cuates)" } },
        ],
        correctOptionId: "b",
        explanation: {
          en: "ありがとうございます adds full polite warmth — the gold standard with chefs, clerks, and new acquaintances.",
          esMx: "ありがとうございます muestra gratitud cortés completa — el estándar de oro con chefs, tiendas y conocidos nuevos.",
        },
      },
    ],
    rewardCard: {
      deckId: "tokyo-survival",
      jp: "とても美味しいです",
      reading: "とてもおいしいです",
      romaji: "totemo oishii desu",
      en: "It is very delicious (polite)",
      esMx: "Está muy rico / delicioso (cortés)",
      bridgeType: "cultural-register",
      esBridgeNote: "El です final lo vuelve ideal para decirle al chef o mesero con respeto (usted).",
      enBridgeNote: "Polite -desu suffix elevates casual oishii for restaurants and hosts.",
      pitchPattern: "nakadaka",
      pitchDrop: 3,
      exampleJp: "このラーメンはとても美味しいです。",
      exampleEn: "This ramen is very delicious.",
      exampleEsMx: "Este ramen está riquísimo.",
    },
  },
  {
    id: asLessonId("lesson-5-katakana"),
    unitNumber: 2,
    unitTitle: { en: "Grammar Twins & Katakana", esMx: "Gemelos Gramaticales y Katakana" },
    order: 5,
    jlpt: "N5",
    minutes: 4,
    xpReward: 65,
    heroGlyph: "カ",
    title: {
      en: "English Katakana Turbo & False Friends",
      esMx: "Katakana Turbo desde Inglés y Falsos Amigos",
    },
    summary: {
      en: "Unlock hundreds of English loanwords instantly while dodging Wasei-Eigo traps.",
      esMx: "Desbloquea cientos de préstamos del inglés al vuelo esquivando trampas Wasei-Eigo.",
    },
    steps: [
      {
        kind: "concept",
        id: "l5-s1",
        badge: { en: "EN Katakana Turbo", esMx: "Katakana Turbo EN" },
        title: {
          en: "Your English fluency unlocks instant vocabulary",
          esMx: "Tu inglés desbloquea vocabulario instantáneo",
        },
        jp: "コンビニ・スマホ",
        reading: "こんびに、すまほ",
        romaji: "konbini · sumaho",
        rubySegments: [{ base: "コンビニ・スマホ" }],
        pitch: { pattern: "heiban", dropMora: 0, morae: ["こ", "ん", "び", "に"] },
        glossEn: "convenience store · smartphone",
        glossEsMx: "tienda de conveniencia (tipo OXXO) · smartphone",
        body: {
          en: "Japanese adapts English loanwords into Katakana using CV syllables and clips long words to 4 morae: convenience store → コンビニ (kon-bi-ni), smartphone → スマホ (su-ma-ho), air conditioner → エアコン (e-a-ko-n).",
          esMx: "El japonés adapta préstamos del inglés a Katakana en sílabas limpias y recorta palabras largas a 4 moras: convenience store → コンビニ (como un OXXO japonés), smartphone → スマホ, air conditioner → エアコン.",
        },
        esShortcut: {
          en: "Say the katakana out loud with Spanish vowels — your English brain clicks immediately!",
          esMx: "Lee el katakana en voz alta con vocales españolas — ¡tu mente en inglés hace clic al instante!",
        },
        enNuance: {
          en: "Watch for 4-mora abbreviations (パソ + コン = パソコン = personal computer).",
          esMx: "Ojo con abreviaciones de 4 moras (パソ + コン = パソコン = computadora personal).",
        },
      },
      {
        kind: "compare",
        id: "l5-s2",
        badge: { en: "Trap Radar", esMx: "Radar de Trampas" },
        title: {
          en: "Beware Wasei-Eigo (Japanese-made English traps)",
          esMx: "Cuidado con los Wasei-Eigo (trampas tipo falso amigo)",
        },
        prompt: {
          en: "Both sound like familiar English words, yet mean something very specific in Japan.",
          esMx: "Ambos suenan a palabras conocidas del inglés, pero significan otra cosa en Japón.",
        },
        left: {
          jp: "マンション",
          reading: "まんしょん",
          romaji: "manshon",
          gloss: { en: "modern apartment / condo (NOT a mansion!)", esMx: "departamento / condominio (¡NO mansión!)" },
          tag: { en: "False Friend", esMx: "Falso Amigo" },
        },
        right: {
          jp: "コンセント",
          reading: "こんせんと",
          romaji: "konsento",
          gloss: { en: "electrical wall outlet (NOT consent!)", esMx: "enchufe / contacto de luz (¡NO consentimiento!)" },
          tag: { en: "False Friend", esMx: "Falso Amigo" },
        },
        takeaway: {
          en: "Asking for a コンセント in a Tokyo café means «Where can I plug in my charger?».",
          esMx: "Pedir un コンセント en un café de Tokio significa «¿Dónde conecto mi cargador?».",
        },
      },
      {
        kind: "quiz",
        id: "l5-s3",
        badge: { en: "Trap Spotter", esMx: "Detector de Trampas" },
        prompt: {
          en: "Your phone is at 5% battery in Shibuya. What do you ask for at a café?",
          esMx: "Tu celular tiene 5% de batería en Shibuya. ¿Qué pides en un café?",
        },
        options: [
          { id: "a", label: { en: "マンション (manshon)", esMx: "マンション (manshon)" }, sublabel: { en: "condo / apartment", esMx: "departamento / condominio" } },
          { id: "b", label: { en: "コンセント (konsento)", esMx: "コンセント (konsento)" }, sublabel: { en: "wall power outlet", esMx: "contacto eléctrico / enchufe" } },
          { id: "c", label: { en: "アルバイト (arubaito)", esMx: "アルバイト (arubaito)" }, sublabel: { en: "part-time job", esMx: "trabajo de medio tiempo" } },
        ],
        correctOptionId: "b",
        explanation: {
          en: "コンセント comes from 'concentric plug' — every café in Tokyo knows you need a wall outlet!",
          esMx: "コンセント viene de «concentric plug» — ¡en cualquier café de Tokio te entienden que buscas un contacto!",
        },
      },
    ],
    rewardCard: {
      deckId: "en-katakana",
      jp: "コンセント",
      reading: "こんせんと",
      romaji: "konsento",
      en: "electrical wall outlet",
      esMx: "contacto eléctrico / enchufe",
      bridgeType: "false-friend",
      esBridgeNote: "Trampa total: no es «consentimiento», viene de concentric plug = contacto de luz.",
      enBridgeNote: "Wasei-eigo false friend: means wall power socket, not consent.",
      pitchPattern: "atamadaka",
      pitchDrop: 1,
      exampleJp: "コンセントはありますか？",
      exampleEn: "Do you have a power outlet?",
      exampleEsMx: "¿Tienen contacto para cargar?",
    },
  },
  {
    id: asLessonId("lesson-6-konbini"),
    unitNumber: 3,
    unitTitle: { en: "Tokyo Survival", esMx: "Supervivencia en Tokio" },
    order: 6,
    jlpt: "N5",
    minutes: 5,
    xpReward: 75,
    heroGlyph: "買",
    title: {
      en: "SOV Particles (を / で / に) & Konbini Checkout",
      esMx: "Partículas SOV (を / で / に) y Caja del Konbini",
    },
    summary: {
      en: "Think verb-final and handle a real Tokyo 7-Eleven or Lawson checkout effortlessly.",
      esMx: "Piensa con el verbo al final y resuelve sin nervios una caja real de 7-Eleven o Lawson.",
    },
    steps: [
      {
        kind: "concept",
        id: "l6-s1",
        badge: { en: "SOV Particle Rule", esMx: "Regla de Partículas SOV" },
        title: {
          en: "Particles follow the noun — verbs always land last",
          esMx: "Las partículas van detrás del sustantivo — el verbo siempre cierra",
        },
        jp: "コンビニで買います",
        reading: "こんびにでかいます",
        romaji: "konbini de kaimasu",
        rubySegments: [
          { base: "コンビニで" },
          { base: "買", ruby: "か" },
          { base: "います" },
        ],
        pitch: { pattern: "nakadaka", dropMora: 3, morae: ["か", "い", "ま", "す"] },
        glossEn: "I buy at the convenience store",
        glossEsMx: "Compro en el konbini (tienda de conveniencia)",
        body: {
          en: "Where Spanish says 'en el konbini' (preposition BEFORE noun), Japanese flips it into a postposition: コンビニ で (konbini + at). Use で for where an action happens, に for destination/existence, and を for the direct object acted upon.",
          esMx: "Donde el español pone la preposición ANTES («en el konbini»), el japonés la pega DETRÁS: コンビニ で (konbini + en). Usa で donde ocurre una acción, に para destino/ubicación estática y を para el objeto directo.",
        },
        esShortcut: {
          en: "Think: [Place で] + [Thing を] + [Verb]. Every particle tags the word right before it!",
          esMx: "Piensa en bloques: [Lugar で] + [Objeto を] + [Verbo]. Cada partícula etiqueta la palabra anterior.",
        },
        enNuance: {
          en: "を is written 'wo' on keyboards, but pronounced cleanly as 'o' in modern speech.",
          esMx: "を se teclea 'wo', pero en japonés moderno suena limpio como 'o'.",
        },
      },
      {
        kind: "compare",
        id: "l6-s2",
        badge: { en: "Konbini Ears", esMx: "Oído de Konbini" },
        title: {
          en: "The 2 phrases every Tokyo cashier asks you",
          esMx: "Las 2 preguntas que SIEMPRE te hace el cajero en Tokio",
        },
        prompt: {
          en: "Tap both questions so you recognize them at full native speed.",
          esMx: "Toca ambas preguntas para reconocerlas a velocidad nativa.",
        },
        left: {
          jp: "温めますか？",
          reading: "あたためますか",
          romaji: "atatamemasu ka?",
          gloss: { en: "Shall I heat it up (microwave)?", esMx: "¿Se lo caliento (en microondas)?" },
          tag: { en: "Bento / Onigiri", esMx: "Comida" },
        },
        right: {
          jp: "袋はいりますか？",
          reading: "ふくろはいりますか",
          romaji: "fukuro wa irimasu ka?",
          gloss: { en: "Do you need a bag?", esMx: "¿Necesita bolsa?" },
          tag: { en: "Checkout", esMx: "Caja" },
        },
        takeaway: {
          en: "Answer はい、お願いします (yes please) or 大丈夫です (daijōbu desu = no thanks, I'm good!).",
          esMx: "Responde はい、お願いします (sí, por favor) o 大丈夫です (daijōbu desu = así está bien, gracias).",
        },
      },
      {
        kind: "assemble",
        id: "l6-s3",
        badge: { en: "Checkout Builder", esMx: "Constructor de Pedido" },
        prompt: {
          en: "Order «Coffee, please» using direct object particle を:",
          esMx: "Pide «Un café, por favor» usando la partícula de objeto directo を:",
        },
        targetMeaning: {
          en: "Coffee, please · Un café, por favor",
          esMx: "Un café, por favor · Coffee, please",
        },
        tiles: [
          { id: "kudasai", jp: "ください", romaji: "kudasai", role: "word" },
          { id: "o", jp: "を", romaji: "o", role: "particle" },
          { id: "coffee", jp: "コーヒー", romaji: "kōhī", role: "word" },
        ],
        solutionIds: ["coffee", "o", "kudasai"],
        audioReading: "こーひーをください",
        explanation: {
          en: "コーヒー (coffee) + を (object) + ください (please give me). Works for any item on any menu in Japan!",
          esMx: "コーヒー (café) + を (objeto) + ください (por favor deme). ¡Sirve para pedir cualquier cosa en Japón!",
        },
      },
    ],
    rewardCard: {
      deckId: "tokyo-survival",
      jp: "袋はいりますか？",
      reading: "ふくろはいりますか",
      romaji: "fukuro wa irimasu ka?",
      en: "Do you need a bag?",
      esMx: "¿Necesita bolsa?",
      bridgeType: "cultural-register",
      esBridgeNote: "Clásico del konbini en Tokio; responde «大丈夫です» (así está bien, gracias) si traes mochila.",
      enBridgeNote: "Heard at every convenience store checkout; reply 大丈夫です to decline politely.",
      pitchPattern: "odaka",
      pitchDrop: 3,
      exampleJp: "いいえ、大丈夫です。",
      exampleEn: "No, I'm good without one.",
      exampleEsMx: "No, así está bien, gracias.",
    },
  },
];
