export type GameScreen =
  | 'TITLE_MENU'
  | 'MAP'
  | 'COMBAT'
  | 'REWARD'
  | 'CAMPFIRE'
  | 'SHOP'
  | 'TREASURE'
  | 'VICTORY'
  | 'GAME_OVER';

export type HeroClassId = 'cavaleiro' | 'piromante' | 'ladino';

export type CardType = 'ataque' | 'defesa' | 'tecnica' | 'poder';
export type CardRarity = 'comum' | 'incomum' | 'rara';
export type CardTarget = 'enemy' | 'all_enemies' | 'self';

export interface CardEffect {
  damage?: number;
  hits?: number;
  block?: number;
  draw?: number;
  energy?: number;
  heal?: number;
  strength?: number;
  vulnerable?: number;
  weak?: number;
  burn?: number;
  selfBurn?: number;
  selfDamage?: number;
  blockPerEnemy?: number;
  doubleBurn?: boolean;
  doubleBlock?: boolean;
  damageFromBlock?: boolean;
  exhaust?: boolean;
}

export interface CardDef {
  id: string;
  name: string;
  type: CardType;
  rarity: CardRarity;
  cost: number;
  target: CardTarget;
  icon: string;
  effect: CardEffect;
  upgradedEffect: CardEffect;
  upgradedCost?: number;
  exhaust?: boolean;
  upgradedExhaust?: boolean;
  classRestriction?: HeroClassId;
}

export interface CardInstance {
  uid: string;
  defId: string;
  upgraded: boolean;
}

export interface HeroClassDef {
  id: HeroClassId;
  name: string;
  title: string;
  maxHp: number;
  energy: number;
  spriteKey: string;
  accentColor: string;
  description: string;
  starterDeck: string[];
  starterRelicId: string;
}

export type EnemyIntentType =
  | 'attack'
  | 'multi_attack'
  | 'defend'
  | 'buff'
  | 'debuff'
  | 'attack_defend'
  | 'burn';

export interface EnemyIntent {
  type: EnemyIntentType;
  damage?: number;
  hits?: number;
  block?: number;
  strength?: number;
  vulnerable?: number;
  weak?: number;
  burn?: number;
  label?: string;
}

export interface EnemyDef {
  id: string;
  name: string;
  spriteKey: string;
  maxHp: number;
  isElite?: boolean;
  isBoss?: boolean;
  pattern: EnemyIntent[];
  size: 'sm' | 'md' | 'lg' | 'xl';
}

export interface StatusEffects {
  strength: number;
  vulnerable: number;
  weak: number;
  burn: number;
}

export interface EnemyInstance {
  uid: string;
  defId: string;
  name: string;
  spriteKey: string;
  size: 'sm' | 'md' | 'lg' | 'xl';
  hp: number;
  maxHp: number;
  block: number;
  status: StatusEffects;
  patternIndex: number;
  intent: EnemyIntent;
  isElite?: boolean;
  isBoss?: boolean;
  // Transient animation state
  hitFlash?: number;
  lunge?: number;
  dying?: number;
}

export interface RelicDef {
  id: string;
  name: string;
  description: string;
  icon: string;
  price: number;
}

export type NodeType = 'combate' | 'elite' | 'fogueira' | 'loja' | 'tesouro' | 'chefe';

export interface MapNode {
  id: string;
  col: number; // 0..9 progression step
  row: number; // 0..2 vertical lane
  type: NodeType;
  connections: string[];
  visited: boolean;
}

export interface FloatingNumber {
  id: number;
  target: 'hero' | string; // 'hero' or enemy uid
  text: string;
  color: string;
  offsetX: number;
  createdAt: number;
}

export interface VfxBurst {
  id: number;
  kind: 'slash' | 'heavy_slash' | 'fire' | 'shield' | 'heal' | 'lightning' | 'poison' | 'debuff';
  target: 'hero' | string;
  color: string;
  createdAt: number;
}

export interface ShopItemCard {
  id: string;
  defId: string;
  price: number;
  sold: boolean;
}

export interface ShopItemRelic {
  id: string;
  relicId: string;
  price: number;
  sold: boolean;
}

export interface RewardState {
  gold: number;
  goldClaimed: boolean;
  relicId?: string;
  relicClaimed?: boolean;
  cards: string[];
  cardClaimed: boolean;
  sourceNodeType: NodeType;
}

export interface PersistentStats {
  totalRuns: number;
  wins: number;
  bestFloor: number;
  bestScore: number;
  enemiesDefeated: number;
  muted: boolean;
}
