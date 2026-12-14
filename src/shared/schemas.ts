import { z } from "zod";

export const FsrsStateSchema = z.enum(["new", "learning", "review", "relearning"]);

export const BridgeTypeSchema = z.enum([
  "es-phonetic",
  "es-grammar",
  "es-cognate",
  "en-katakana",
  "false-friend",
  "cultural-register",
]);

export const PitchAccentTypeSchema = z.enum([
  "heiban",
  "atamadaka",
  "nakadaka",
  "odaka",
]);

export const FsrsProgressSchema = z.object({
  cardId: z.string().min(1).max(120),
  state: FsrsStateSchema,
  stability: z.number().min(0).max(3650),
  difficulty: z.number().min(1).max(10),
  reps: z.number().int().min(0).max(100_000),
  lapses: z.number().int().min(0).max(100_000),
  dueAt: z.number().int().nonnegative(),
  lastReviewAt: z.number().int().nonnegative().nullable(),
  updatedAt: z.number().int().nonnegative(),
});

export const CustomCardInputSchema = z.object({
  cardId: z.string().min(1).max(120).optional(),
  deckId: z.string().min(1).max(80).default("custom-deck"),
  jp: z.string().trim().min(1).max(120),
  reading: z.string().trim().min(1).max(160),
  romaji: z.string().trim().min(1).max(160),
  en: z.string().trim().min(1).max(200),
  esMx: z.string().trim().min(1).max(200),
  bridgeType: BridgeTypeSchema.default("es-phonetic"),
  esBridgeNote: z.string().trim().min(1).max(400),
  enBridgeNote: z.string().trim().min(1).max(400),
  pitchPattern: PitchAccentTypeSchema.default("heiban"),
  pitchDrop: z.number().int().min(0).max(16).default(0),
  exampleJp: z.string().trim().max(240).default(""),
  exampleEn: z.string().trim().max(240).default(""),
  exampleEsMx: z.string().trim().max(240).default(""),
});

export const KanaStatSchema = z.object({
  kanaId: z.string().min(1).max(40),
  correctCount: z.number().int().min(0).max(100_000),
  missCount: z.number().int().min(0).max(100_000),
  bestMs: z.number().int().min(50).max(60_000).nullable(),
  updatedAt: z.number().int().nonnegative(),
});

export const DailyActivitySchema = z.object({
  studyDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  reviewsCount: z.number().int().min(0).max(100_000),
  kanaBlitzBest: z.number().int().min(0).max(500),
  sentencesBuilt: z.number().int().min(0).max(10_000),
  updatedAt: z.number().int().nonnegative(),
});

export const SyncBatchPayloadSchema = z.object({
  progress: z.array(FsrsProgressSchema).max(200).default([]),
  kanaStats: z.array(KanaStatSchema).max(200).default([]),
  dailyActivity: z.array(DailyActivitySchema).max(60).default([]),
});

export const ProfileIdHeaderSchema = z
  .string()
  .trim()
  .min(4)
  .max(80)
  .regex(/^[a-zA-Z0-9_-]+$/);

export type FsrsProgressDTO = z.infer<typeof FsrsProgressSchema>;
export type CustomCardInputDTO = z.infer<typeof CustomCardInputSchema>;
export type KanaStatDTO = z.infer<typeof KanaStatSchema>;
export type DailyActivityDTO = z.infer<typeof DailyActivitySchema>;
export type SyncBatchPayloadDTO = z.infer<typeof SyncBatchPayloadSchema>;
