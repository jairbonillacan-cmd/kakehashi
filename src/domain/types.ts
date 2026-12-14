import type { NavStyleId } from "devand-ui";

declare const brand: unique symbol;

export type Branded<T, Tag extends string> = T & { readonly [brand]: Tag };

export type CardId = Branded<string, "CardId">;
export type DeckId = Branded<string, "DeckId">;
export type KanaId = Branded<string, "KanaId">;
export type KanjiId = Branded<string, "KanjiId">;
export type SentenceId = Branded<string, "SentenceId">;
export type DialogueId = Branded<string, "DialogueId">;
export type LessonId = Branded<string, "LessonId">;

export const asCardId = (id: string): CardId => id as CardId;
export const asDeckId = (id: string): DeckId => id as DeckId;
export const asKanaId = (id: string): KanaId => id as KanaId;
export const asKanjiId = (id: string): KanjiId => id as KanjiId;
export const asSentenceId = (id: string): SentenceId => id as SentenceId;
export const asDialogueId = (id: string): DialogueId => id as DialogueId;
export const asLessonId = (id: string): LessonId => id as LessonId;

export type UiLocale = "en" | "es-MX";
export type BridgeMode = "both" | "es-MX" | "en";

export type StudyViewId =
  | "overview"
  | "lessons"
  | "flashcards"
  | "kana"
  | "kanji"
  | "sentences"
  | "immersion";

export type BridgeType =
  | "es-phonetic"
  | "es-grammar"
  | "es-cognate"
  | "en-katakana"
  | "false-friend"
  | "cultural-register";

export type PitchAccentType = "heiban" | "atamadaka" | "nakadaka" | "odaka";

export type FsrsRating = 1 | 2 | 3 | 4;
export type FsrsState = "new" | "learning" | "review" | "relearning";

export type SpeechSpeed = 0.75 | 1 | 1.15;
export type MotionScaleFactor = 1 | 2 | 4;
export type RegisterLevel = "casual" | "polite" | "keigo";
export type JlptLevel = "N5" | "N4";

export interface RubySegment {
  readonly base: string;
  readonly ruby?: string;
}

export interface PitchAccent {
  readonly pattern: PitchAccentType;
  /** 0 = Heiban (flat, never drops), 1 = drops after 1st mora, N = drops after Nth mora */
  readonly dropMora: number;
  readonly morae: readonly string[];
}

export interface StudyDeck {
  readonly id: DeckId;
  readonly title: string;
  readonly subtitle: string;
  readonly bridgeFocus: string;
  readonly jlpt: JlptLevel | "Custom";
}

export interface StudyCard {
  readonly id: CardId;
  readonly deckId: DeckId;
  readonly jp: string;
  readonly reading: string;
  readonly romaji: string;
  readonly rubySegments: readonly RubySegment[];
  readonly en: string;
  readonly esMx: string;
  readonly register: RegisterLevel;
  readonly bridgeType: BridgeType;
  readonly esBridgeNote: string;
  readonly enBridgeNote: string;
  readonly trapWarning?: string;
  readonly pitch: PitchAccent;
  readonly example: {
    readonly jp: string;
    readonly reading: string;
    readonly en: string;
    readonly esMx: string;
  };
  readonly isCustom?: boolean;
}

export interface FsrsCardProgress {
  readonly cardId: CardId;
  readonly state: FsrsState;
  readonly stability: number;
  readonly difficulty: number;
  readonly reps: number;
  readonly lapses: number;
  readonly dueAt: number;
  readonly lastReviewAt: number | null;
  readonly updatedAt: number;
}

export type KanaScript = "hiragana" | "katakana";

export interface KanaItem {
  readonly id: KanaId;
  readonly script: KanaScript;
  readonly char: string;
  readonly romaji: string;
  readonly acceptedRomaji: readonly string[];
  readonly row:
    | "a"
    | "k"
    | "s"
    | "t"
    | "n"
    | "h"
    | "m"
    | "y"
    | "r"
    | "w"
    | "n-solo";
  readonly col: 0 | 1 | 2 | 3 | 4;
  readonly esAnchor: string;
  readonly enContrast: string;
  readonly mnemonic: string;
  readonly sampleWord: {
    readonly jp: string;
    readonly reading: string;
    readonly en: string;
    readonly esMx: string;
  };
}

export interface KanaStat {
  readonly kanaId: KanaId;
  readonly correctCount: number;
  readonly missCount: number;
  readonly bestMs: number | null;
  readonly updatedAt: number;
}

export interface KanjiRadicalPart {
  readonly glyph: string;
  readonly nameEn: string;
  readonly meaningEn: string;
  readonly meaningEsMx: string;
}

export interface KanjiCompound {
  readonly word: string;
  readonly reading: string;
  readonly romaji: string;
  readonly en: string;
  readonly esMx: string;
}

export interface KanjiEntry {
  readonly id: KanjiId;
  readonly char: string;
  readonly jlpt: JlptLevel;
  readonly strokes: number;
  readonly category: "Nature" | "Action" | "Time & People" | "Daily Life";
  readonly meaningEn: string;
  readonly meaningEsMx: string;
  readonly onyomi: readonly string[];
  readonly kunyomi: readonly string[];
  readonly radicals: readonly KanjiRadicalPart[];
  readonly mnemonicEn: string;
  readonly mnemonicEsMx: string;
  readonly compounds: readonly KanjiCompound[];
}

export interface SentenceToken {
  readonly id: string;
  readonly jp: string;
  readonly reading: string;
  readonly romaji: string;
  readonly role: "topic" | "subject" | "particle" | "object" | "place" | "time" | "verb" | "modifier";
  readonly glossEn: string;
  readonly glossEsMx: string;
  readonly particleTip?: {
    readonly title: string;
    readonly en: string;
    readonly esMx: string;
  };
}

export interface SentenceChallenge {
  readonly id: SentenceId;
  readonly title: string;
  readonly difficulty: JlptLevel;
  readonly targetEn: string;
  readonly targetEsMx: string;
  readonly literalOrderEn: string;
  readonly literalOrderEsMx: string;
  readonly esGrammarBridge: string;
  readonly solutionIds: readonly string[];
  readonly tokens: readonly SentenceToken[];
  readonly distractorTokens: readonly SentenceToken[];
}

export interface DialogueToken {
  readonly surface: string;
  readonly reading: string;
  readonly romaji: string;
  readonly en: string;
  readonly esMx: string;
  readonly grammarTag: string;
}

export interface DialogueLine {
  readonly speaker: string;
  readonly speakerRole: "you" | "local";
  readonly register: RegisterLevel;
  readonly jp: string;
  readonly reading: string;
  readonly romaji: string;
  readonly en: string;
  readonly esMx: string;
  readonly culturalNote: string;
  readonly tokens: readonly DialogueToken[];
}

export interface DialogueScenario {
  readonly id: DialogueId;
  readonly title: string;
  readonly location: string;
  readonly registerSummary: string;
  readonly cdmxParallel: string;
  readonly lines: readonly DialogueLine[];
}

export interface DailyActivity {
  readonly studyDate: string;
  readonly reviewsCount: number;
  readonly kanaBlitzBest: number;
  readonly sentencesBuilt: number;
  readonly updatedAt: number;
}

export interface LearnerPreferences {
  readonly uiLocale: UiLocale;
  readonly bridgeMode: BridgeMode;
  readonly showFurigana: boolean;
  readonly showRomaji: boolean;
  readonly showPitchAccent: boolean;
  readonly speechSpeed: SpeechSpeed;
  readonly navStyle: NavStyleId;
  readonly reducedMotionOverride: boolean;
  readonly motionScale: MotionScaleFactor;
}

export type SyncStatus =
  | { readonly kind: "idle" }
  | { readonly kind: "syncing" }
  | { readonly kind: "synced"; readonly at: number }
  | { readonly kind: "offline"; readonly reason: string };

export interface AppPersistedState {
  readonly profileId: string;
  readonly progressByCard: Readonly<Record<string, FsrsCardProgress>>;
  readonly customCards: readonly StudyCard[];
  readonly kanaStats: Readonly<Record<string, KanaStat>>;
  readonly solvedSentenceIds: readonly SentenceId[];
  readonly completedLessonIds: readonly LessonId[];
  readonly lessonXp: number;
  readonly dailyActivity: Readonly<Record<string, DailyActivity>>;
  readonly preferences: LearnerPreferences;
}
