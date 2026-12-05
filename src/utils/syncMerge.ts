import type { QuizSetProgress, SyncPayload, SyncTombstones, UserPlanProgress, UserStats } from '../types';

// Pure helpers for multi-device sync. Kept free of localStorage/DOM access
// so they can be reasoned about (and tested) on their own.

// YYYY-MM-DD for the reader's *local* calendar day. toISOString() gives the
// UTC day instead, which rolls over at 3 AM in Addis Ababa and in the
// evening across the Americas -- wrong for a "did you read today" streak.
export function localDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

// Consecutive active days ending today -- or ending yesterday, so the
// streak doesn't read 0 in the morning before today's reading. Any gap
// resets it.
export function computeStreak(readingDates: string[], now: Date = new Date()): number {
  const dates = new Set(readingDates);
  const cursor = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (!dates.has(localDateKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }
  let streak = 0;
  while (dates.has(localDateKey(cursor))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

function itemTime(item: { updatedAt?: string; createdAt?: string }): number {
  const t = Date.parse(item.updatedAt || item.createdAt || '');
  return Number.isNaN(t) ? 0 : t;
}

function mergeTombstoneMaps(a: Record<string, string> = {}, b: Record<string, string> = {}): Record<string, string> {
  const out: Record<string, string> = { ...a };
  for (const [key, when] of Object.entries(b)) {
    if (!out[key] || Date.parse(when) > Date.parse(out[key])) out[key] = when;
  }
  return out;
}

// Union of both lists by key; when both sides have the same item, the more
// recently updated copy wins. An item deleted on either device stays
// deleted unless it was re-created/edited after the deletion.
function mergeList<T extends { updatedAt?: string; createdAt?: string }>(
  local: T[] = [],
  cloud: T[] = [],
  keyOf: (item: T) => string,
  tombstones: Record<string, string> = {}
): T[] {
  const byKey = new Map<string, T>();
  for (const item of [...cloud, ...local]) {
    const key = keyOf(item);
    const existing = byKey.get(key);
    if (!existing || itemTime(item) >= itemTime(existing)) byKey.set(key, item);
  }
  const result: T[] = [];
  for (const [key, item] of byKey) {
    const deletedAt = tombstones[key];
    if (deletedAt && itemTime(item) <= Date.parse(deletedAt)) continue;
    result.push(item);
  }
  // Newest first, matching how the app orders these lists.
  return result.sort((a, b) => itemTime(b) - itemTime(a));
}

function mergePlansProgress(
  local: Record<string, UserPlanProgress> = {},
  cloud: Record<string, UserPlanProgress> = {}
): Record<string, UserPlanProgress> {
  const out: Record<string, UserPlanProgress> = { ...cloud };
  for (const [planId, mine] of Object.entries(local)) {
    const theirs = out[planId];
    if (!theirs) {
      out[planId] = mine;
      continue;
    }
    out[planId] = {
      ...theirs,
      ...mine,
      startDate: [theirs.startDate, mine.startDate].filter(Boolean).sort()[0] || mine.startDate,
      completedDays: [...new Set([...(theirs.completedDays || []), ...(mine.completedDays || [])])].sort((a, b) => a - b),
      completedChapters: [...new Set([...(theirs.completedChapters || []), ...(mine.completedChapters || [])])],
      lastReadDay: Math.max(theirs.lastReadDay || 0, mine.lastReadDay || 0),
      isCompleted: Boolean(theirs.isCompleted || mine.isCompleted),
      notes: { ...(theirs.notes || {}), ...(mine.notes || {}) },
    };
  }
  return out;
}

function mergeQuizProgress(
  local: Record<string, QuizSetProgress> = {},
  cloud: Record<string, QuizSetProgress> = {}
): Record<string, QuizSetProgress> {
  const out: Record<string, QuizSetProgress> = { ...cloud };
  for (const [setId, mine] of Object.entries(local)) {
    const theirs = out[setId];
    out[setId] = !theirs
      ? mine
      : {
          setId,
          bestScore: Math.max(theirs.bestScore || 0, mine.bestScore || 0),
          timesCompleted: Math.max(theirs.timesCompleted || 0, mine.timesCompleted || 0),
          lastCompletedAt: [theirs.lastCompletedAt, mine.lastCompletedAt].filter(Boolean).sort().pop() || mine.lastCompletedAt,
        };
  }
  return out;
}

// Counters take the higher of the two sides rather than the sum: each
// device's number already includes whatever it pulled earlier, so adding
// them would double-count.
function mergeStats(local?: UserStats, cloud?: UserStats): UserStats {
  const a = local || ({} as UserStats);
  const b = cloud || ({} as UserStats);
  const readingDates = [...new Set([...(a.readingDates || []), ...(b.readingDates || [])])].sort();
  return {
    totalChaptersRead: Math.max(a.totalChaptersRead || 0, b.totalChaptersRead || 0),
    totalNotesCount: Math.max(a.totalNotesCount || 0, b.totalNotesCount || 0),
    totalPrayersCount: Math.max(a.totalPrayersCount || 0, b.totalPrayersCount || 0),
    answeredPrayersCount: Math.max(a.answeredPrayersCount || 0, b.answeredPrayersCount || 0),
    completedPlansCount: Math.max(a.completedPlansCount || 0, b.completedPlansCount || 0),
    quizXP: Math.max(a.quizXP || 0, b.quizXP || 0),
    readingDates,
    lastActiveDate: readingDates[readingDates.length - 1] || '',
    streakDays: computeStreak(readingDates),
  };
}

export function mergeSyncPayloads(local: SyncPayload, cloud: Partial<SyncPayload> | null | undefined): SyncPayload {
  if (!cloud) return local;

  const deleted: SyncTombstones = {
    highlights: mergeTombstoneMaps(local.deleted?.highlights, cloud.deleted?.highlights),
    bookmarks: mergeTombstoneMaps(local.deleted?.bookmarks, cloud.deleted?.bookmarks),
    notes: mergeTombstoneMaps(local.deleted?.notes, cloud.deleted?.notes),
    prayers: mergeTombstoneMaps(local.deleted?.prayers, cloud.deleted?.prayers),
  };

  return {
    highlights: mergeList(local.highlights, cloud.highlights, (h) => h.verseId, deleted.highlights),
    bookmarks: mergeList(local.bookmarks, cloud.bookmarks, (b) => b.verseId, deleted.bookmarks),
    notes: mergeList(local.notes, cloud.notes, (n) => n.id, deleted.notes),
    prayers: mergeList(local.prayers, cloud.prayers, (p) => p.id, deleted.prayers),
    customPlans: mergeList(local.customPlans as any[], cloud.customPlans as any[], (p) => p.id) as SyncPayload['customPlans'],
    plansProgress: mergePlansProgress(local.plansProgress, cloud.plansProgress),
    quizProgress: mergeQuizProgress(local.quizProgress, cloud.quizProgress),
    stats: mergeStats(local.stats, cloud.stats),
    // No timestamp on this one -- the device you're holding wins.
    lastReadPosition: local.lastReadPosition || cloud.lastReadPosition,
    deleted,
  };
}
