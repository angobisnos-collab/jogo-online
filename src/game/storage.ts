import { PersistentStats } from './types';

const STORAGE_KEY = 'cripta_de_cinzas_stats_v1';

const DEFAULT_STATS: PersistentStats = {
  totalRuns: 0,
  wins: 0,
  bestFloor: 0,
  bestScore: 0,
  enemiesDefeated: 0,
  muted: false,
};

export function loadStats(): PersistentStats {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_STATS };
    const parsed = JSON.parse(raw) as Partial<PersistentStats>;
    return {
      totalRuns: typeof parsed.totalRuns === 'number' ? parsed.totalRuns : 0,
      wins: typeof parsed.wins === 'number' ? parsed.wins : 0,
      bestFloor: typeof parsed.bestFloor === 'number' ? parsed.bestFloor : 0,
      bestScore: typeof parsed.bestScore === 'number' ? parsed.bestScore : 0,
      enemiesDefeated: typeof parsed.enemiesDefeated === 'number' ? parsed.enemiesDefeated : 0,
      muted: typeof parsed.muted === 'boolean' ? parsed.muted : false,
    };
  } catch {
    return { ...DEFAULT_STATS };
  }
}

export function saveStats(stats: PersistentStats): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
  } catch {
    // Ignore storage quota or privacy restrictions
  }
}
