import {
  CardDef,
  CardEffect,
  EnemyDef,
  HeroClassDef,
  RelicDef,
} from './types';

// === 4 FLOOR VISUAL THEMES ===
export interface FloorTheme {
  id: string;
  name: string;
  wallTop: string;
  wallMid: string;
  brickLight: string;
  brickDark: string;
  floorTop: string;
  floorDark: string;
  torchGlow: string;
  ambientTint: string;
  mossColor: string;
  pillarColor: string;
}

export const FLOOR_THEMES: FloorTheme[] = [
  {
    id: 'cripta',
    name: 'Cripta Musgosa',
    wallTop: '#161310',
    wallMid: '#241e18',
    brickLight: '#342b23',
    brickDark: '#191410',
    floorTop: '#2b251e',
    floorDark: '#1b1612',
    torchGlow: 'rgba(245, 160, 48, 0.28)',
    ambientTint: 'rgba(62, 130, 74, 0.08)',
    mossColor: '#356638',
    pillarColor: '#3c3329',
  },
  {
    id: 'catacumba',
    name: 'Catacumba dos Ossos',
    wallTop: '#151215',
    wallMid: '#241e21',
    brickLight: '#372e31',
    brickDark: '#171316',
    floorTop: '#2c2524',
    floorDark: '#1b1615',
    torchGlow: 'rgba(235, 140, 52, 0.28)',
    ambientTint: 'rgba(130, 110, 95, 0.08)',
    mossColor: '#5c4d41',
    pillarColor: '#453b36',
  },
  {
    id: 'forja',
    name: 'Forja das Brasas',
    wallTop: '#190f0c',
    wallMid: '#291712',
    brickLight: '#402218',
    brickDark: '#1d100c',
    floorTop: '#331c15',
    floorDark: '#1f100b',
    torchGlow: 'rgba(255, 108, 36, 0.34)',
    ambientTint: 'rgba(220, 72, 24, 0.12)',
    mossColor: '#782817',
    pillarColor: '#4a291f',
  },
  {
    id: 'trono',
    name: 'Trono de Cinzas',
    wallTop: '#0f0d0f',
    wallMid: '#1d191a',
    brickLight: '#322b2c',
    brickDark: '#120f11',
    floorTop: '#262020',
    floorDark: '#141111',
    torchGlow: 'rgba(255, 145, 42, 0.32)',
    ambientTint: 'rgba(200, 68, 38, 0.11)',
    mossColor: '#4d3a34',
    pillarColor: '#3b3130',
  },
];

export function getFloorTheme(col: number): FloorTheme {
  if (col <= 2) return FLOOR_THEMES[0];
  if (col <= 5) return FLOOR_THEMES[1];
  if (col <= 8) return FLOOR_THEMES[2];
  return FLOOR_THEMES[3];
}

// === RELICS ===
export const RELICS: Record<string, RelicDef> = {
  amuleto_brasa: {
    id: 'amuleto_brasa',
    name: 'Amuleto de Brasa',
    description: 'No início de cada combate, aplica 2 de Queimadura em todos os inimigos.',
    icon: 'relic_brasa',
    price: 120,
  },
  anel_ferreiro: {
    id: 'anel_ferreiro',
    name: 'Anel do Ferreiro',
    description: 'Começa cada combate com +1 de Força.',
    icon: 'relic_anel',
    price: 140,
  },
  botas_sombra: {
    id: 'botas_sombra',
    name: 'Botas de Sombra',
    description: 'No primeiro turno de cada combate, compra +2 cartas.',
    icon: 'relic_bota',
    price: 110,
  },
  coracao_pedra: {
    id: 'coracao_pedra',
    name: 'Coração de Pedra',
    description: 'Ao encerrar um combate, restaura 6 de Vida.',
    icon: 'relic_coracao',
    price: 130,
  },
  calice_antigo: {
    id: 'calice_antigo',
    name: 'Cálice Antigo',
    description: 'Ganha +1 de Energia no primeiro turno de todo combate.',
    icon: 'relic_calice',
    price: 150,
  },
  lamina_serrilhada: {
    id: 'lamina_serrilhada',
    name: 'Lâmina Serrilhada',
    description: 'O primeiro ataque de cada turno causa +3 de dano.',
    icon: 'relic_lamina',
    price: 135,
  },
  dado_osso: {
    id: 'dado_osso',
    name: 'Dado de Osso',
    description: 'Começa cada combate com +6 de Escudo.',
    icon: 'relic_dado',
    price: 115,
  },
  grimorio_rasgado: {
    id: 'grimorio_rasgado',
    name: 'Grimório Rasgado',
    description: 'Sempre que aplicar Vulnerável, aplica +1 adicional.',
    icon: 'relic_grimorio',
    price: 145,
  },
};

// === HERO CLASSES ===
export const HERO_CLASSES: HeroClassDef[] = [
  {
    id: 'cavaleiro',
    name: 'Cavaleiro',
    title: 'Guardião de Ferro',
    maxHp: 82,
    energy: 3,
    spriteKey: 'hero_cavaleiro',
    accentColor: '#3b78c2',
    description: 'Equilíbrio sólido entre escudo espesso e golpes pesados.',
    starterRelicId: 'dado_osso',
    starterDeck: [
      'golpe',
      'golpe',
      'golpe',
      'golpe',
      'defender',
      'defender',
      'defender',
      'defender',
      'quebra_guarda',
      'investida_escudo',
    ],
  },
  {
    id: 'piromante',
    name: 'Piromante',
    title: 'Oráculo das Brasas',
    maxHp: 68,
    energy: 3,
    spriteKey: 'hero_piromante',
    accentColor: '#e05a2b',
    description: 'Acumula Queimadura contínua e explode chamas em área.',
    starterRelicId: 'amuleto_brasa',
    starterDeck: [
      'golpe',
      'golpe',
      'defender',
      'defender',
      'defender',
      'faisca_ignea',
      'faisca_ignea',
      'onda_calor',
      'barreira_cinza',
      'brasa_viva',
    ],
  },
  {
    id: 'ladino',
    name: 'Ladino',
    title: 'Lâmina da Cripta',
    maxHp: 72,
    energy: 3,
    spriteKey: 'hero_ladino',
    accentColor: '#3ea364',
    description: 'Ataques múltiplos velozes, compra de cartas e combos letais.',
    starterRelicId: 'botas_sombra',
    starterDeck: [
      'golpe',
      'golpe',
      'golpe',
      'defender',
      'defender',
      'defender',
      'corte_duplo',
      'adaga_oculta',
      'adaga_oculta',
      'golpe_sujo',
    ],
  },
];

// === CARDS (26 distinct synergistic cards) ===
export const CARDS: Record<string, CardDef> = {
  // Starter & Common Attacks
  golpe: {
    id: 'golpe',
    name: 'Golpe',
    type: 'ataque',
    rarity: 'comum',
    cost: 1,
    target: 'enemy',
    icon: 'card_golpe',
    effect: { damage: 6 },
    upgradedEffect: { damage: 9 },
  },
  corte_duplo: {
    id: 'corte_duplo',
    name: 'Corte Duplo',
    type: 'ataque',
    rarity: 'comum',
    cost: 1,
    target: 'enemy',
    icon: 'card_corte_duplo',
    effect: { damage: 4, hits: 2 },
    upgradedEffect: { damage: 6, hits: 2 },
  },
  quebra_guarda: {
    id: 'quebra_guarda',
    name: 'Quebra-Guarda',
    type: 'ataque',
    rarity: 'comum',
    cost: 2,
    target: 'enemy',
    icon: 'card_machado',
    effect: { damage: 9, vulnerable: 2 },
    upgradedEffect: { damage: 12, vulnerable: 3 },
  },
  adaga_oculta: {
    id: 'adaga_oculta',
    name: 'Adaga Oculta',
    type: 'ataque',
    rarity: 'comum',
    cost: 0,
    target: 'enemy',
    icon: 'card_adaga',
    effect: { damage: 4, exhaust: true },
    upgradedEffect: { damage: 7, exhaust: true },
  },
  faisca_ignea: {
    id: 'faisca_ignea',
    name: 'Faísca Ígnea',
    type: 'ataque',
    rarity: 'comum',
    cost: 1,
    target: 'enemy',
    icon: 'card_fogo',
    effect: { damage: 5, burn: 3 },
    upgradedEffect: { damage: 7, burn: 5 },
  },
  investida_escudo: {
    id: 'investida_escudo',
    name: 'Investida de Escudo',
    type: 'ataque',
    rarity: 'comum',
    cost: 1,
    target: 'enemy',
    icon: 'card_escudo',
    effect: { damageFromBlock: true },
    upgradedEffect: { damageFromBlock: true },
    upgradedCost: 0,
  },
  varredura: {
    id: 'varredura',
    name: 'Varredura',
    type: 'ataque',
    rarity: 'comum',
    cost: 1,
    target: 'all_enemies',
    icon: 'card_corte_duplo',
    effect: { damage: 7 },
    upgradedEffect: { damage: 10 },
  },
  golpe_sujo: {
    id: 'golpe_sujo',
    name: 'Golpe Sujo',
    type: 'ataque',
    rarity: 'comum',
    cost: 1,
    target: 'enemy',
    icon: 'card_caveira',
    effect: { damage: 6, weak: 2 },
    upgradedEffect: { damage: 9, weak: 3 },
  },
  lamina_rapida: {
    id: 'lamina_rapida',
    name: 'Lâmina Rápida',
    type: 'ataque',
    rarity: 'comum',
    cost: 1,
    target: 'enemy',
    icon: 'card_adaga',
    effect: { damage: 7, draw: 1 },
    upgradedEffect: { damage: 10, draw: 1 },
  },

  // Starter & Common Defenses
  defender: {
    id: 'defender',
    name: 'Defender',
    type: 'defesa',
    rarity: 'comum',
    cost: 1,
    target: 'self',
    icon: 'card_escudo',
    effect: { block: 5 },
    upgradedEffect: { block: 8 },
  },
  barreira_cinza: {
    id: 'barreira_cinza',
    name: 'Barreira de Cinza',
    type: 'defesa',
    rarity: 'comum',
    cost: 1,
    target: 'self',
    icon: 'card_cinza',
    effect: { block: 6, burn: 2 },
    upgradedEffect: { block: 9, burn: 3 },
  },
  muralha_pedra: {
    id: 'muralha_pedra',
    name: 'Muralha de Pedra',
    type: 'defesa',
    rarity: 'incomum',
    cost: 2,
    target: 'self',
    icon: 'card_muralha',
    effect: { block: 14 },
    upgradedEffect: { block: 19 },
  },
  guarda_tatica: {
    id: 'guarda_tatica',
    name: 'Guarda Tática',
    type: 'defesa',
    rarity: 'comum',
    cost: 1,
    target: 'self',
    icon: 'card_escudo',
    effect: { block: 6, draw: 1 },
    upgradedEffect: { block: 9, draw: 1 },
  },
  baluarte: {
    id: 'baluarte',
    name: 'Baluarte',
    type: 'defesa',
    rarity: 'incomum',
    cost: 1,
    target: 'self',
    icon: 'card_muralha',
    effect: { block: 4, blockPerEnemy: 4 },
    upgradedEffect: { block: 6, blockPerEnemy: 6 },
  },

  // Uncommon Attacks & Skills
  onda_calor: {
    id: 'onda_calor',
    name: 'Onda de Calor',
    type: 'tecnica',
    rarity: 'incomum',
    cost: 1,
    target: 'all_enemies',
    icon: 'card_fogo',
    effect: { burn: 4, weak: 1 },
    upgradedEffect: { burn: 6, weak: 2 },
  },
  machado_pesado: {
    id: 'machado_pesado',
    name: 'Machado Pesado',
    type: 'ataque',
    rarity: 'incomum',
    cost: 2,
    target: 'enemy',
    icon: 'card_machado',
    effect: { damage: 15 },
    upgradedEffect: { damage: 21 },
  },
  tempestade_aco: {
    id: 'tempestade_aco',
    name: 'Tempestade de Aço',
    type: 'ataque',
    rarity: 'incomum',
    cost: 1,
    target: 'all_enemies',
    icon: 'card_raio',
    effect: { damage: 4, hits: 2 },
    upgradedEffect: { damage: 6, hits: 2 },
  },
  furia_ferro: {
    id: 'furia_ferro',
    name: 'Fúria de Ferro',
    type: 'ataque',
    rarity: 'incomum',
    cost: 1,
    target: 'enemy',
    icon: 'card_golpe',
    effect: { damage: 8, block: 5 },
    upgradedEffect: { damage: 11, block: 8 },
  },
  foco_sombrio: {
    id: 'foco_sombrio',
    name: 'Foco Sombrio',
    type: 'tecnica',
    rarity: 'incomum',
    cost: 0,
    target: 'self',
    icon: 'card_carta',
    effect: { draw: 2, selfDamage: 2 },
    upgradedEffect: { draw: 3, selfDamage: 2 },
  },
  brasa_viva: {
    id: 'brasa_viva',
    name: 'Brasa Viva',
    type: 'tecnica',
    rarity: 'incomum',
    cost: 1,
    target: 'enemy',
    icon: 'card_cinza',
    effect: { doubleBurn: true },
    upgradedEffect: { doubleBurn: true },
    upgradedCost: 0,
  },
  elixir_musgo: {
    id: 'elixir_musgo',
    name: 'Elixir de Musgo',
    type: 'tecnica',
    rarity: 'incomum',
    cost: 1,
    target: 'self',
    icon: 'card_pocao',
    effect: { heal: 8, exhaust: true },
    upgradedEffect: { heal: 13, exhaust: true },
  },

  // Rare Cards
  execucao_runica: {
    id: 'execucao_runica',
    name: 'Execução Rúnica',
    type: 'ataque',
    rarity: 'rara',
    cost: 2,
    target: 'enemy',
    icon: 'card_raio',
    effect: { damage: 18, vulnerable: 2, draw: 1 },
    upgradedEffect: { damage: 25, vulnerable: 3, draw: 1 },
  },
  fortaleza: {
    id: 'fortaleza',
    name: 'Fortaleza',
    type: 'defesa',
    rarity: 'rara',
    cost: 2,
    target: 'self',
    icon: 'card_muralha',
    effect: { doubleBlock: true, exhaust: true },
    upgradedEffect: { doubleBlock: true, exhaust: true },
    upgradedCost: 1,
  },
  pacto_chamas: {
    id: 'pacto_chamas',
    name: 'Pacto das Chamas',
    type: 'poder',
    rarity: 'rara',
    cost: 1,
    target: 'self',
    icon: 'card_forca',
    effect: { strength: 3, selfBurn: 0, exhaust: true },
    upgradedEffect: { strength: 4, selfBurn: 0, exhaust: true },
  },
  lamina_trovao: {
    id: 'lamina_trovao',
    name: 'Lâmina Trovão',
    type: 'ataque',
    rarity: 'rara',
    cost: 1,
    target: 'enemy',
    icon: 'card_raio',
    effect: { damage: 5, hits: 3 },
    upgradedEffect: { damage: 7, hits: 3 },
  },
  ritual_runa: {
    id: 'ritual_runa',
    name: 'Ritual da Runa',
    type: 'tecnica',
    rarity: 'rara',
    cost: 0,
    target: 'self',
    icon: 'card_runa',
    effect: { energy: 2, draw: 1, exhaust: true },
    upgradedEffect: { energy: 2, draw: 2, exhaust: true },
  },
  colapso_igneo: {
    id: 'colapso_igneo',
    name: 'Colapso Ígneo',
    type: 'ataque',
    rarity: 'rara',
    cost: 2,
    target: 'all_enemies',
    icon: 'card_fogo',
    effect: { damage: 14, burn: 5 },
    upgradedEffect: { damage: 19, burn: 8 },
  },
};

export const REWARD_POOL_COMMON = [
  'corte_duplo',
  'quebra_guarda',
  'adaga_oculta',
  'faisca_ignea',
  'varredura',
  'golpe_sujo',
  'lamina_rapida',
  'barreira_cinza',
  'guarda_tatica',
  'investida_escudo',
];

export const REWARD_POOL_UNCOMMON = [
  'muralha_pedra',
  'baluarte',
  'onda_calor',
  'machado_pesado',
  'tempestade_aco',
  'furia_ferro',
  'foco_sombrio',
  'brasa_viva',
  'elixir_musgo',
];

export const REWARD_POOL_RARE = [
  'execucao_runica',
  'fortaleza',
  'pacto_chamas',
  'lamina_trovao',
  'ritual_runa',
  'colapso_igneo',
];

// === ENEMIES ===
export const ENEMIES: Record<string, EnemyDef> = {
  slime_musgoso: {
    id: 'slime_musgoso',
    name: 'Slime Musgoso',
    spriteKey: 'enemy_slime',
    maxHp: 28,
    size: 'sm',
    pattern: [
      { type: 'attack', damage: 6 },
      { type: 'defend', block: 6 },
      { type: 'debuff', weak: 1, damage: 4 },
    ],
  },
  esqueleto_guarda: {
    id: 'esqueleto_guarda',
    name: 'Esqueleto Guarda',
    spriteKey: 'enemy_esqueleto',
    maxHp: 38,
    size: 'md',
    pattern: [
      { type: 'attack', damage: 8 },
      { type: 'attack_defend', damage: 6, block: 6 },
      { type: 'defend', block: 10 },
    ],
  },
  goblin_saqueador: {
    id: 'goblin_saqueador',
    name: 'Goblin Saqueador',
    spriteKey: 'enemy_goblin',
    maxHp: 30,
    size: 'sm',
    pattern: [
      { type: 'multi_attack', damage: 4, hits: 2 },
      { type: 'buff', strength: 2 },
      { type: 'attack', damage: 9 },
    ],
  },
  acolito_igneo: {
    id: 'acolito_igneo',
    name: 'Acólito Ígneo',
    spriteKey: 'enemy_acolito',
    maxHp: 46,
    size: 'md',
    pattern: [
      { type: 'burn', damage: 7, burn: 3 },
      { type: 'buff', strength: 2 },
      { type: 'attack', damage: 12 },
    ],
  },
  gargula_pedra: {
    id: 'gargula_pedra',
    name: 'Gárgula de Pedra',
    spriteKey: 'enemy_gargula',
    maxHp: 56,
    size: 'lg',
    pattern: [
      { type: 'defend', block: 12 },
      { type: 'attack', damage: 13 },
      { type: 'debuff', vulnerable: 2, damage: 6 },
    ],
  },
  cavaleiro_vazio: {
    id: 'cavaleiro_vazio',
    name: 'Cavaleiro do Vazio',
    spriteKey: 'enemy_vazio',
    maxHp: 78,
    size: 'lg',
    isElite: true,
    pattern: [
      { type: 'attack_defend', damage: 11, block: 10 },
      { type: 'debuff', vulnerable: 2, weak: 1 },
      { type: 'multi_attack', damage: 7, hits: 2 },
      { type: 'buff', strength: 3 },
    ],
  },
  guardiao_ferro: {
    id: 'guardiao_ferro',
    name: 'Guardião de Ferro',
    spriteKey: 'boss_guardiao',
    maxHp: 105,
    size: 'xl',
    isElite: true,
    pattern: [
      { type: 'defend', block: 16 },
      { type: 'attack', damage: 18 },
      { type: 'buff', strength: 3 },
      { type: 'multi_attack', damage: 8, hits: 2 },
    ],
  },
  rei_cinzas: {
    id: 'rei_cinzas',
    name: 'Rei das Cinzas',
    spriteKey: 'boss_rei_cinzas',
    maxHp: 175,
    size: 'xl',
    isBoss: true,
    pattern: [
      { type: 'burn', damage: 12, burn: 4 },
      { type: 'attack_defend', damage: 14, block: 14 },
      { type: 'buff', strength: 3 },
      { type: 'multi_attack', damage: 8, hits: 3 },
      { type: 'debuff', vulnerable: 2, damage: 10 },
    ],
  },
};

export function pickEncounter(col: number, isElite: boolean, isBoss: boolean): string[] {
  if (isBoss) return ['rei_cinzas'];
  if (isElite) {
    return col < 5 ? ['cavaleiro_vazio'] : ['guardiao_ferro'];
  }
  if (col === 0) {
    return Math.random() < 0.5
      ? ['slime_musgoso', 'slime_musgoso']
      : ['esqueleto_guarda'];
  }
  if (col <= 2) {
    const pools = [
      ['esqueleto_guarda', 'slime_musgoso'],
      ['goblin_saqueador', 'goblin_saqueador'],
      ['slime_musgoso', 'goblin_saqueador'],
    ];
    return pools[Math.floor(Math.random() * pools.length)];
  }
  if (col <= 5) {
    const pools = [
      ['esqueleto_guarda', 'goblin_saqueador'],
      ['acolito_igneo', 'slime_musgoso'],
      ['gargula_pedra'],
      ['acolito_igneo', 'goblin_saqueador'],
    ];
    return pools[Math.floor(Math.random() * pools.length)];
  }
  const pools = [
    ['gargula_pedra', 'acolito_igneo'],
    ['esqueleto_guarda', 'acolito_igneo'],
    ['gargula_pedra', 'goblin_saqueador'],
  ];
  return pools[Math.floor(Math.random() * pools.length)];
}

export function getCardEffectiveEffect(def: CardDef, upgraded: boolean): CardEffect {
  return upgraded ? def.upgradedEffect : def.effect;
}

export function getCardEffectiveCost(def: CardDef, upgraded: boolean): number {
  if (upgraded && typeof def.upgradedCost === 'number') return def.upgradedCost;
  return def.cost;
}

export function describeCardEffect(
  def: CardDef,
  upgraded: boolean,
  heroStrength = 0,
  heroWeak = 0,
  heroBlock = 0,
  relicBonusFirstAttack = 0
): string {
  const eff = getCardEffectiveEffect(def, upgraded);
  const parts: string[] = [];

  const calcDmg = (base: number) => {
    let v = base + heroStrength + relicBonusFirstAttack;
    if (heroWeak > 0) v = Math.floor(v * 0.75);
    return Math.max(0, v);
  };

  if (eff.damageFromBlock) {
    const val = calcDmg(heroBlock);
    parts.push(`Causa dano igual ao seu Escudo (${val}).`);
  } else if (typeof eff.damage === 'number') {
    const d = calcDmg(eff.damage);
    const scope = def.target === 'all_enemies' ? ' em todos' : '';
    if (eff.hits && eff.hits > 1) {
      parts.push(`Causa ${d}×${eff.hits} de dano${scope}.`);
    } else {
      parts.push(`Causa ${d} de dano${scope}.`);
    }
  }

  if (typeof eff.block === 'number') {
    parts.push(`Ganha ${eff.block} de Escudo.`);
  }
  if (typeof eff.blockPerEnemy === 'number') {
    parts.push(`+${eff.blockPerEnemy} Escudo por inimigo.`);
  }
  if (eff.doubleBlock) {
    parts.push('Dobra seu Escudo atual.');
  }
  if (typeof eff.burn === 'number') {
    const scope = def.target === 'all_enemies' ? ' em todos' : '';
    parts.push(`Aplica ${eff.burn} Queimadura${scope}.`);
  }
  if (eff.doubleBurn) {
    parts.push('Dobra a Queimadura do alvo.');
  }
  if (typeof eff.vulnerable === 'number') {
    parts.push(`Aplica ${eff.vulnerable} Vulnerável.`);
  }
  if (typeof eff.weak === 'number') {
    parts.push(`Aplica ${eff.weak} Fraqueza.`);
  }
  if (typeof eff.strength === 'number') {
    parts.push(`Ganha +${eff.strength} de Força.`);
  }
  if (typeof eff.draw === 'number') {
    parts.push(`Compra ${eff.draw} ${eff.draw === 1 ? 'carta' : 'cartas'}.`);
  }
  if (typeof eff.energy === 'number') {
    parts.push(`Ganha +${eff.energy} de Energia.`);
  }
  if (typeof eff.heal === 'number') {
    parts.push(`Restaura ${eff.heal} de Vida.`);
  }
  if (typeof eff.selfDamage === 'number') {
    parts.push(`Perde ${eff.selfDamage} de Vida.`);
  }
  if (eff.exhaust) {
    parts.push('Esgota.');
  }

  return parts.join(' ');
}

export function getCardTypeLabel(type: CardDef['type']): string {
  switch (type) {
    case 'ataque':
      return 'Ataque';
    case 'defesa':
      return 'Defesa';
    case 'tecnica':
      return 'Técnica';
    case 'poder':
      return 'Poder';
  }
}

export function getCardRarityLabel(rarity: CardDef['rarity']): string {
  switch (rarity) {
    case 'comum':
      return 'Comum';
    case 'incomum':
      return 'Incomum';
    case 'rara':
      return 'Rara';
  }
}
