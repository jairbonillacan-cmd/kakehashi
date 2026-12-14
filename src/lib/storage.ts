import {
  asCardId,
  asDeckId,
  asKanaId,
  asLessonId,
  asSentenceId,
  type AppPersistedState,
  type DailyActivity,
  type FsrsCardProgress,
  type KanaStat,
  type LearnerPreferences,
  type StudyCard,
} from "../domain/types.ts";
import type { CustomCardInputDTO } from "../shared/schemas.ts";

const STORAGE_KEY = "kakehashi.state.v1";

export const DEFAULT_PREFERENCES: LearnerPreferences = {
  uiLocale: "en",
  bridgeMode: "both",
  showFurigana: true,
  showRomaji: true,
  showPitchAccent: true,
  speechSpeed: 1,
  navStyle: "style-4",
  reducedMotionOverride: false,
  motionScale: 1,
};

function generateProfileId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `mx-${crypto.randomUUID().slice(0, 12)}`;
  }
  return `mx-${Date.now().toString(36)}`;
}

export function getTodayIsoDate(now = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function splitIntoMorae(reading: string): readonly string[] {
  const smallKana = new Set(["ゃ", "ゅ", "ょ", "ぁ", "ぃ", "ぅ", "ぇ", "ぉ", "ャ", "ュ", "ョ", "ァ", "ィ", "ゥ", "ェ", "ォ"]);
  const morae: string[] = [];
  for (const ch of reading.replace(/\s+/g, "")) {
    if (smallKana.has(ch) && morae.length > 0) {
      const prev = morae[morae.length - 1];
      if (prev !== undefined) {
        morae[morae.length - 1] = prev + ch;
        continue;
      }
    }
    morae.push(ch);
  }
  return morae.length > 0 ? morae : [reading || "あ"];
}

export function customCardDtoToStudyCard(dto: CustomCardInputDTO & { cardId: string }): StudyCard {
  const morae = splitIntoMorae(dto.reading);
  const dropMora = Math.min(dto.pitchDrop, morae.length);
  return {
    id: asCardId(dto.cardId),
    deckId: asDeckId(dto.deckId || "custom-deck"),
    jp: dto.jp,
    reading: dto.reading,
    romaji: dto.romaji,
    rubySegments: dto.jp === dto.reading ? [{ base: dto.jp }] : [{ base: dto.jp, ruby: dto.reading }],
    en: dto.en,
    esMx: dto.esMx,
    register: "polite",
    bridgeType: dto.bridgeType,
    esBridgeNote: dto.esBridgeNote,
    enBridgeNote: dto.enBridgeNote,
    pitch: {
      pattern: dto.pitchPattern,
      dropMora,
      morae,
    },
    example: {
      jp: dto.exampleJp || dto.jp,
      reading: dto.reading,
      en: dto.exampleEn || dto.en,
      esMx: dto.exampleEsMx || dto.esMx,
    },
    isCustom: true,
  };
}

export function createEmptyState(): AppPersistedState {
  return {
    profileId: generateProfileId(),
    progressByCard: {},
    customCards: [],
    kanaStats: {},
    solvedSentenceIds: [],
    completedLessonIds: [],
    lessonXp: 0,
    dailyActivity: {},
    preferences: DEFAULT_PREFERENCES,
  };
}

export function loadLocalState(): AppPersistedState {
  if (typeof window === "undefined") return createEmptyState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createEmptyState();
    const parsed = JSON.parse(raw) as Partial<AppPersistedState>;
    return {
      profileId:
        typeof parsed.profileId === "string" && parsed.profileId.length >= 4
          ? parsed.profileId
          : generateProfileId(),
      progressByCard: parsed.progressByCard ?? {},
      customCards: Array.isArray(parsed.customCards) ? parsed.customCards : [],
      kanaStats: parsed.kanaStats ?? {},
      solvedSentenceIds: Array.isArray(parsed.solvedSentenceIds)
        ? parsed.solvedSentenceIds.map((id) => asSentenceId(String(id)))
        : [],
      completedLessonIds: Array.isArray(parsed.completedLessonIds)
        ? parsed.completedLessonIds.map((id) => asLessonId(String(id)))
        : [],
      lessonXp: typeof parsed.lessonXp === "number" && Number.isFinite(parsed.lessonXp)
        ? parsed.lessonXp
        : 0,
      dailyActivity: parsed.dailyActivity ?? {},
      preferences: {
        ...DEFAULT_PREFERENCES,
        ...(parsed.preferences ?? {}),
      },
    };
  } catch {
    return createEmptyState();
  }
}

export function saveLocalState(state: AppPersistedState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in restricted browsing modes
  }
}

interface RemoteStatePayload {
  ok: boolean;
  progress?: Array<{
    cardId: string;
    state: FsrsCardProgress["state"];
    stability: number;
    difficulty: number;
    reps: number;
    lapses: number;
    dueAt: number;
    lastReviewAt: number | null;
    updatedAt: number;
  }>;
  customCards?: Array<CustomCardInputDTO & { cardId: string }>;
  kanaStats?: Array<{
    kanaId: string;
    correctCount: number;
    missCount: number;
    bestMs: number | null;
    updatedAt: number;
  }>;
  dailyActivity?: Array<DailyActivity>;
}

export async function fetchRemoteState(profileId: string): Promise<RemoteStatePayload | null> {
  try {
    const res = await fetch("/api/state", {
      method: "GET",
      headers: {
        "x-kakehashi-profile": profileId,
      },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as RemoteStatePayload;
    return data.ok ? data : null;
  } catch {
    return null;
  }
}

export async function pushSyncBatch(state: AppPersistedState): Promise<boolean> {
  try {
    const res = await fetch("/api/sync", {
      method: "PUT",
      headers: {
        "content-type": "application/json",
        "x-kakehashi-profile": state.profileId,
      },
      body: JSON.stringify({
        progress: Object.values(state.progressByCard),
        kanaStats: Object.values(state.kanaStats),
        dailyActivity: Object.values(state.dailyActivity),
      }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function pushCustomCard(
  profileId: string,
  input: CustomCardInputDTO & { cardId: string }
): Promise<boolean> {
  try {
    const res = await fetch("/api/cards", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-kakehashi-profile": profileId,
      },
      body: JSON.stringify(input),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function removeCustomCardRemote(profileId: string, cardId: string): Promise<boolean> {
  try {
    const res = await fetch(`/api/cards/${encodeURIComponent(cardId)}`, {
      method: "DELETE",
      headers: {
        "x-kakehashi-profile": profileId,
      },
    });
    return res.ok;
  } catch {
    return false;
  }
}

export function mergeRemoteIntoLocal(
  local: AppPersistedState,
  remote: RemoteStatePayload
): AppPersistedState {
  const nextProgress: Record<string, FsrsCardProgress> = { ...local.progressByCard };
  for (const item of remote.progress ?? []) {
    const existing = nextProgress[item.cardId];
    if (!existing || item.updatedAt > existing.updatedAt) {
      nextProgress[item.cardId] = {
        ...item,
        cardId: asCardId(item.cardId),
      };
    }
  }

  const nextKana: Record<string, KanaStat> = { ...local.kanaStats };
  for (const stat of remote.kanaStats ?? []) {
    const existing = nextKana[stat.kanaId];
    if (!existing || stat.updatedAt > existing.updatedAt) {
      nextKana[stat.kanaId] = {
        ...stat,
        kanaId: asKanaId(stat.kanaId),
      };
    }
  }

  const nextDaily: Record<string, DailyActivity> = { ...local.dailyActivity };
  for (const day of remote.dailyActivity ?? []) {
    const existing = nextDaily[day.studyDate];
    if (!existing || day.updatedAt > existing.updatedAt) {
      nextDaily[day.studyDate] = day;
    }
  }

  const existingCustomMap = new Map<string, StudyCard>(
    local.customCards.map((c) => [c.id, c])
  );
  for (const dto of remote.customCards ?? []) {
    if (!existingCustomMap.has(dto.cardId)) {
      existingCustomMap.set(dto.cardId, customCardDtoToStudyCard(dto));
    }
  }

  return {
    ...local,
    progressByCard: nextProgress,
    kanaStats: nextKana,
    dailyActivity: nextDaily,
    customCards: Array.from(existingCustomMap.values()),
  };
}
