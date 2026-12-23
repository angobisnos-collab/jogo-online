import {
  CARDS,
  ENEMIES,
  RELICS,
  REWARD_POOL_COMMON,
  REWARD_POOL_RARE,
  REWARD_POOL_UNCOMMON,
} from './data';
import { CardInstance, EnemyInstance, EnemyIntent, StatusEffects } from './types';

let uidCounter = 1;
export function nextUid(prefix = 'id'): string {
  uidCounter += 1;
  return `${prefix}_${uidCounter}_${Math.floor(Math.random() * 1000)}`;
}

export function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function createCardInstance(defId: string, upgraded = false): CardInstance {
  return {
    uid: nextUid('c'),
    defId,
    upgraded,
  };
}

export function createEnemyInstance(defId: string): EnemyInstance {
  const def = ENEMIES[defId];
  return {
    uid: nextUid('e'),
    defId: def.id,
    name: def.name,
    spriteKey: def.spriteKey,
    size: def.size,
    hp: def.maxHp,
    maxHp: def.maxHp,
    block: 0,
    status: {
      strength: 0,
      vulnerable: 0,
      weak: 0,
      burn: 0,
    },
    patternIndex: 0,
    intent: { ...def.pattern[0] },
    isElite: def.isElite,
    isBoss: def.isBoss,
  };
}

export function rollNextIntent(enemy: EnemyInstance): EnemyIntent {
  const def = ENEMIES[enemy.defId];
  const nextIndex = (enemy.patternIndex + 1) % def.pattern.length;
  return { ...def.pattern[nextIndex] };
}

export function computeDamage(
  base: number,
  attackerStatus: StatusEffects,
  defenderStatus: StatusEffects,
  bonusFlat = 0
): number {
  let dmg = base + attackerStatus.strength + bonusFlat;
  if (attackerStatus.weak > 0) {
    dmg = Math.floor(dmg * 0.75);
  }
  if (defenderStatus.vulnerable > 0) {
    dmg = Math.floor(dmg * 1.5);
  }
  return Math.max(0, dmg);
}

export function pickRewardCards(count: number, guaranteedRare = false, exclude: string[] = []): string[] {
  const chosen: string[] = [];
  const used = new Set<string>(exclude);

  for (let i = 0; i < count; i++) {
    let pool: string[];
    if (guaranteedRare && i === 0) {
      pool = REWARD_POOL_RARE;
    } else {
      const r = Math.random();
      if (r < 0.56) pool = REWARD_POOL_COMMON;
      else if (r < 0.88) pool = REWARD_POOL_UNCOMMON;
      else pool = REWARD_POOL_RARE;
    }

    const available = pool.filter((id) => !used.has(id) && CARDS[id]);
    const fallback = Object.keys(CARDS).filter((id) => id !== 'golpe' && id !== 'defender' && !used.has(id));
    const list = available.length > 0 ? available : fallback;
    if (list.length === 0) break;
    const pick = list[Math.floor(Math.random() * list.length)];
    chosen.push(pick);
    used.add(pick);
  }

  return chosen;
}

export function pickRandomRelic(ownedIds: string[]): string | undefined {
  const owned = new Set(ownedIds);
  const available = Object.keys(RELICS).filter((id) => !owned.has(id));
  if (available.length === 0) return undefined;
  return available[Math.floor(Math.random() * available.length)];
}

export function getCardShopPrice(defId: string): number {
  const def = CARDS[defId];
  if (!def) return 50;
  const variance = Math.floor(Math.random() * 14) - 6;
  if (def.rarity === 'rara') return 110 + variance;
  if (def.rarity === 'incomum') return 68 + variance;
  return 42 + variance;
}
