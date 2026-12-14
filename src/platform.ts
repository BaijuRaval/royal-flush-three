import { PersistentStats } from './types';

const STORAGE_KEY = 'royal_flush_three_stats_v1';

export const DEFAULT_STATS: PersistentStats = {
  schemaVersion: 1,
  bestBankroll: 1000,
  handsWon: 0,
  handsPlayed: 0,
  muted: false,
};

const memFallback = new Map<string, string>();

function readLocalFallback(key: string): unknown {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    const raw = memFallback.get(key);
    return raw ? JSON.parse(raw) : null;
  }
}

function writeLocalFallback(key: string, value: unknown): void {
  const serialized = JSON.stringify(value);
  try {
    window.localStorage.setItem(key, serialized);
  } catch {
    memFallback.set(key, serialized);
  }
}

export async function loadStats(): Promise<PersistentStats> {
  let raw: unknown = null;
  const storage = window.pillowfort?.storage;
  try {
    if (storage) {
      raw = await Promise.race([
        storage.get(STORAGE_KEY, null),
        new Promise((resolve) => setTimeout(() => resolve(null), 600)),
      ]);
    } else {
      raw = readLocalFallback(STORAGE_KEY);
    }
  } catch {
    raw = null;
  }

  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_STATS };
  }

  const obj = raw as Record<string, unknown>;
  return {
    schemaVersion: 1,
    bestBankroll:
      typeof obj.bestBankroll === 'number' && Number.isFinite(obj.bestBankroll)
        ? Math.max(0, obj.bestBankroll)
        : DEFAULT_STATS.bestBankroll,
    handsWon:
      typeof obj.handsWon === 'number' && Number.isFinite(obj.handsWon)
        ? Math.max(0, obj.handsWon)
        : DEFAULT_STATS.handsWon,
    handsPlayed:
      typeof obj.handsPlayed === 'number' && Number.isFinite(obj.handsPlayed)
        ? Math.max(0, obj.handsPlayed)
        : DEFAULT_STATS.handsPlayed,
    muted: typeof obj.muted === 'boolean' ? obj.muted : DEFAULT_STATS.muted,
  };
}

export function saveStats(stats: PersistentStats): void {
  const storage = window.pillowfort?.storage;
  if (storage) {
    storage.set(STORAGE_KEY, stats).catch(() => {});
  } else {
    writeLocalFallback(STORAGE_KEY, stats);
  }
}

export function registerAutoSave(getStats: () => PersistentStats): () => void {
  const storage = window.pillowfort?.storage;
  if (storage?.onAutoSave) {
    return storage.onAutoSave(
      () => ({
        [STORAGE_KEY]: getStats(),
      }),
      { intervalMs: 12000 }
    );
  }
  return () => {};
}
