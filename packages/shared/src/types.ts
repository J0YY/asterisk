import { z } from 'zod';

/**
 * Modes for annotations
 * - private: stored only locally
 * - shared: belongs to a space with a sub-mode
 */
export const SharedSubModeSchema = z.enum(['ghost', 'ping', 'chain']);
export type SharedSubMode = z.infer<typeof SharedSubModeSchema>;

export const ModeSchema = z.union([
  z.object({ kind: z.literal('private') }),
  z.object({ kind: z.literal('shared'), spaceId: z.string().uuid(), subMode: SharedSubModeSchema })
]);
export type Mode = z.infer<typeof ModeSchema>;

/**
 * Web Annotation selectors (subset + CSS path fallback)
 */
export const TextQuoteSelectorSchema = z.object({
  type: z.literal('TextQuoteSelector'),
  exact: z.string().min(1),
  prefix: z.string().optional(),
  suffix: z.string().optional()
});
export type TextQuoteSelector = z.infer<typeof TextQuoteSelectorSchema>;

export const TextPositionSelectorSchema = z.object({
  type: z.literal('TextPositionSelector'),
  start: z.number().int().nonnegative(),
  end: z.number().int().nonnegative()
});
export type TextPositionSelector = z.infer<typeof TextPositionSelectorSchema>;

export const CssPathSelectorSchema = z.object({
  type: z.literal('CssSelector'),
  value: z.string().min(1)
});
export type CssPathSelector = z.infer<typeof CssPathSelectorSchema>;

export const SelectorBundleSchema = z.object({
  url: z.string().url(),
  title: z.string().optional(),
  quote: TextQuoteSelectorSchema,
  position: TextPositionSelectorSchema,
  css: CssPathSelectorSchema
});
export type SelectorBundle = z.infer<typeof SelectorBundleSchema>;

/**
 * Annotation content model (plaintext form used locally before encrypting for shared)
 */
export const AnnotationContentSchema = z.object({
  text: z.string().min(1),
  emojis: z.array(z.string()).default([]),
  tags: z.array(z.string()).default([]),
  toneSummary: z.string().optional(),
  createdAt: z.string().datetime(),
  chainId: z.string().uuid().optional()
});
export type AnnotationContent = z.infer<typeof AnnotationContentSchema>;

/**
 * Local-first annotation representation in the extension DB.
 * When shared, `ciphertext` + `iv` hold encrypted AnnotationContent and `content` is omitted.
 */
export const LocalAnnotationSchema = z.object({
  id: z.string().uuid(),
  authorId: z.string().uuid(),
  spaceId: z.string().uuid().nullable(),
  mode: ModeSchema,
  selectors: SelectorBundleSchema,
  urlHash: z.string(),
  title: z.string().optional(),
  // plaintext content for private notes
  content: AnnotationContentSchema.optional(),
  // encrypted for shared notes
  ciphertext: z.instanceof(Uint8Array).optional(),
  iv: z.instanceof(Uint8Array).optional(),
  version: z.number().int().default(1),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime()
});
export type LocalAnnotation = z.infer<typeof LocalAnnotationSchema>;

/** Space and membership types */
export const SpaceModeSchema = z.enum(['partner', 'friends', 'collective']);
export type SpaceMode = z.infer<typeof SpaceModeSchema>;

export const SpaceSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  mode: SpaceModeSchema,
  creatorId: z.string().uuid(),
  createdAt: z.string().datetime()
});
export type Space = z.infer<typeof SpaceSchema>;

export const SpaceMemberSchema = z.object({
  spaceId: z.string().uuid(),
  userId: z.string().uuid(),
  role: z.enum(['owner', 'admin', 'member']).default('member'),
  encSpaceKey: z.string(),
  insertedAt: z.string().datetime()
});
export type SpaceMember = z.infer<typeof SpaceMemberSchema>;

/** Notification types */
export const NotificationTypeSchema = z.enum(['ping', 'invite', 'mention']);
export const NotificationSchema = z.object({
  id: z.string().uuid(),
  recipientId: z.string().uuid(),
  type: NotificationTypeSchema,
  payload: z.record(z.any()),
  seen: z.boolean().default(false),
  createdAt: z.string().datetime()
});
export type Notification = z.infer<typeof NotificationSchema>;

export const UuidSchema = z.string().uuid();


