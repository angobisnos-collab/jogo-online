// Hand-crafted pixel art sprite matrices & cached offscreen canvas renderer
// Every character maps to a rich warm-dark 16-bit palette color. '.' = transparent.

const PAL: Record<string, string> = {
  // Outlines & Neutrals
  K: '#0b0807', // deep ink outline
  k: '#1c1714', // soft shadow
  D: '#302924', // dark stone / iron shadow
  d: '#4d433b', // mid stone / steel dark
  G: '#786d63', // slate / steel mid
  g: '#a99e92', // steel light
  W: '#f4ebd9', // parchment white / bone highlight
  w: '#d5c7b2', // bone mid
  S: '#c9b8a1', // warm bone / skull

  // Reds / Crimson / Flesh
  R: '#e04838', // bright crimson
  r: '#9e2620', // dark crimson
  x: '#5c1414', // deep blood / ruby shadow
  P: '#f28c74', // soft coral highlight

  // Fire / Amber / Gold
  Y: '#ffe066', // bright torch yellow
  y: '#f5b038', // gold
  O: '#e67525', // ember orange
  o: '#a64218', // burnt orange
  B: '#6e3a1f', // leather / wood mid
  b: '#442211', // dark wood / brown

  // Blues / Ice / Steel Magic
  C: '#7cd1f9', // frost / sky glint
  c: '#4091d6', // steel blue
  U: '#275894', // deep sapphire
  u: '#173054', // midnight navy

  // Greens / Moss / Slime
  L: '#8ce063', // bright slime / poison highlight
  l: '#4ca64e', // moss green
  E: '#2a6b39', // deep emerald
  e: '#183d25', // forest shadow

  // Purples / Void (reserved strictly for Void Knight & Runes)
  V: '#b388eb', // arcane violet highlight
  v: '#7246a8', // void purple
  n: '#382057', // void dark

  // Skin
  f: '#e8b691', // skin light
  F: '#b8825e', // skin shadow

  // Ash / Ember Boss
  A: '#ff6e2b', // molten crack
  a: '#6e5b52', // ash armor
};

export interface SpriteDef {
  rows: string[];
  mirror?: boolean;
}

// Helper: pads rows if any mismatch
const SPRITES: Record<string, string[]> = {
  // === HEROES (16x18) ===
  hero_cavaleiro: [
    '......KKKK......',
    '.....KggggK.....',
    '....KgGGGGgK....',
    '....KggWgggK....',
    '....KGKKKKGK....',
    '....KGRYYRGK..K.',
    '....KGdGGdGK.KgK',
    '...KKrRGGdKK.KgK',
    '..KrrRRRRRRK.KDK',
    '.KrrKUUccUUgKKgK',
    '.Kr.KUcCCcUggKK.',
    '.Kr.KUUccUUgK...',
    '....KdGGGGdK....',
    '....KDK..KDK....',
    '...KDDK..KDDK...',
    '...KKKK..KKKK...',
  ],
  hero_piromante: [
    '......KKK.......',
    '.....KrrRK......',
    '....KrRYYRK.....',
    '....KrrRrrK..Y..',
    '....KKffffK.YOY.',
    '....KfKffKf.KOK.',
    '...KKoOOooKK.b..',
    '..KroORyyROK.b..',
    '.KrrOORRROOK.b..',
    '.KroOoooooOK.b..',
    '..K.KooOOooK.b..',
    '....KrororoK.b..',
    '....KrrKKrrK.b..',
    '....KbbK.KbbKb..',
    '...KbbbK.KbbbK..',
    '...KKKKK.KKKKK..',
  ],
  hero_ladino: [
    '......KKKK......',
    '.....KEelEK.....',
    '....KelLLleK....',
    '....KelKKleK....',
    '....KefYYfeK....',
    '....KKfFFfKK.K..',
    '...KbbbbbbbKKgK.',
    '..KbKddGGddKKDK.',
    '.KbbKdGEeGdK.K..',
    '.Kb.KddGGddK....',
    '....KbBbbBbK....',
    '...KbbK..KbbK...',
    '...KbBK..KBbK...',
    '...KbbK..KbbK...',
    '..KDDDK..KDDDK..',
    '..KKKKK..KKKKK..',
  ],

  // === ENEMIES (16x16 to 22x22) ===
  enemy_slime: [
    '................',
    '................',
    '................',
    '................',
    '.....KKKKKK.....',
    '...KKlLLLLlKK...',
    '..KlLLWWLLllEK..',
    '.KlLLWLLLLllEEK.',
    '.KlLLlKllKlLEEK.',
    'KlLLllKllKllEEEK',
    'KlLLllllllllEEEK',
    'KEllEEEEEEEEeEEK',
    'KEeEEEEEEEEeeEEK',
    '.KeeeEEEEeeeeEK.',
    '..KKKKKKKKKKKK..',
    '................',
  ],
  enemy_esqueleto: [
    '.....KKKKKK.....',
    '....KWWwWWwK....',
    '...KWKKWWKKWK...',
    '...KWSKWWKSWK...',
    '....KWWKKWWK....',
    '.....KwKKwK..K..',
    '...KKdGGGGdKKgK.',
    '..KdWKwWWwKgKgK.',
    '.KddWKdKKdK.KDK.',
    '.KGGdKWWWWK.KbK.',
    '.KGydK.ww.K..K..',
    '.KdGdKwKKwK.....',
    '..KK.KwKKwK.....',
    '.....KdK.KdK....',
    '....KddK.KddK...',
    '....KKKK.KKKK...',
  ],
  enemy_goblin: [
    '................',
    '................',
    '..KK.KKKKKK.KK..',
    '.KlKKlLLLLlKKlK.',
    '..KllLLlLllLLK..',
    '...KlKYLlKYlK...',
    '...KllWWWWllK...',
    '....KEELLlEK.K..',
    '..KKbBbbbbBKKgK.',
    '.KbbKBbRRbBKDK..',
    '.Kb.KbbbbbbK....',
    '....KEl..lEK....',
    '....KlK..KlK....',
    '...KbbK..KbbK...',
    '...KKKK..KKKK...',
    '................',
  ],
  enemy_acolito: [
    '......KKK.......',
    '.....KoOOK..Y...',
    '....KoOYYOKYOY..',
    '...KooKKKKooOK..',
    '...KoKOYOOKoK...',
    '...KooOOOOooK.b.',
    '..KKrroOOorrK.b.',
    '.KrRRroOOorRRKb.',
    '.KrRroOOOOorRKb.',
    '..K.KrroOorrK.b.',
    '....KrxrrxrrK.b.',
    '....KrRrrRrRK.b.',
    '...KrRRrrRRrK.b.',
    '...KxxrKKrxxK.b.',
    '...KKKKKKKKKK.K.',
    '................',
  ],
  enemy_gargula: [
    '..K..........K..',
    '.KdK.KKKKKK.KdK.',
    'KdGDKGGggGGKDGdK',
    'KdGKKGKRKGGKKGdK',
    'KDGdKGGggGGKdGDK',
    'KddKKdGGGGdKKddK',
    '.KK.KddggddK.KK.',
    '....KdGddGdK....',
    '...KdGGGGGGdK...',
    '...KDGdDDdGDK...',
    '...KddK..KddK...',
    '..KddGK..KGddK..',
    '..KDdGK..KGdDK..',
    '..KGGGK..KGGGK..',
    '..KKKKK..KKKKK..',
    '................',
  ],
  enemy_vazio: [
    '.....K.KK.K.....',
    '....KVKvvKVK....',
    '...KvvVVVVvvK...',
    '...KvKKKKKKvK...',
    '...KVKVYYVKVK...',
    '...KvvKKKKvvK.K.',
    '..KKddGGGGddKKvK',
    '.KnnKdvVVvdK.KV.',
    'KnvVKdVnnVdK.Kv.',
    'KnVVkdGvvGdK.Kd.',
    'KnnvKddddddK..K.',
    '.KK.KnK..KnK....',
    '....KdK..KdK....',
    '...KddK..KddK...',
    '...KnnK..KnnK...',
    '...KKKK..KKKK...',
  ],
  boss_guardiao: [
    '....KK.KKKK.KK....',
    '...KdKKddddKKdK...',
    '...KdGGGGGGGGdK...',
    '..KdGGKYYYYKGGdK..',
    '..KdGGKAOOKKGGdK..',
    '..KddGggggggGddK..',
    '.KKDDddddddddDDKK.',
    'KdDGDdGOyyOGdDGDdK',
    'KdGDKdGOAAOGdKDGdK',
    'KdGDKdGddddGdKDGdK',
    'KddK.KdGGGGdK.KddK',
    'KDDK.KddDDddK.KDDK',
    '.KK..KdG..GdK..KK.',
    '.....KdG..GdK.....',
    '....KddDK.KddK....',
    '....KDDDK.KDDDK...',
    '....KKKKK.KKKKK...',
    '..................',
  ],
  boss_rei_cinzas: [
    '...K..K..K..K..K....',
    '...KyKyKKyKKyKyK....',
    '...KYYYYYYYYYYYK....',
    '...KoOYAAYAAYOoK....',
    '....KaAAAAAAaaK.....',
    '....KaKYAAYKaaK..Y..',
    '....KaKKaaKKaaK.YOY.',
    '..KKxrrAArrAAxKKAOA.',
    '.KrrRraAOAAaRRrrKAK.',
    'KrrRRrAOYYOARRRrKbK.',
    'KrxRRraAOOAaRRxrKbK.',
    'KxxrK.KaaaaK.Krxxb..',
    'KxxrK.KoAAoK.Krxxb..',
    '.KK...KaaAAK...KK...',
    '.....KaaKKaaK.......',
    '....KaaaKKaaaK......',
    '....KDDDK.KDDDK.....',
    '....KKKKK.KKKKK.....',
  ],

  // === CARD ILLUSTRATIONS (14x14) ===
  card_golpe: [
    '...........KKK',
    '..........KggK',
    '.........KgWgK',
    '........KgWgK.',
    '.......KgWgK..',
    '......KgWgK...',
    '.....KgDgK....',
    '..K.KdDK......',
    '..KyKKyK......',
    '...KyyK.......',
    '..KbBKK.......',
    '.KbBK.........',
    'KBBK..........',
    'KKK...........',
  ],
  card_corte_duplo: [
    '..KK......KK..',
    '.KgWK....KWgK.',
    '..KgWK..KWgK..',
    '...KgWKKWgK...',
    '....KgWWgK....',
    '....KdDDdK....',
    '...KyK..KyK...',
    '..KbK....KbK..',
    '.KbbK.RR.KbbK.',
    '.KK..RRRR..KK.',
    '....R.YY.R....',
    '.....R..R.....',
    '..............',
    '..............',
  ],
  card_machado: [
    '.....KKKKK....',
    '...KKgggggK...',
    '..KgWWGGGdgK..',
    '..KgWGGddggK..',
    '..KgGGKbBKKK..',
    '...KK.KbBK....',
    '......KbBK....',
    '......KbBK....',
    '......KbBK....',
    '......KbBK....',
    '.....KbbbbK...',
    '.....KBBBBK...',
    '......KKKK....',
    '..............',
  ],
  card_escudo: [
    '..............',
    '..KKKKKKKKKK..',
    '.KggGGGGGGggK.',
    '.KgGccCCccGgK.',
    '.KgGcUUUUcGgK.',
    '.KgGcUyyUcGgK.',
    '.KgGcUyyUcGgK.',
    '..KgGcUUcGgK..',
    '..KgGccccGgK..',
    '...KgGGGGgK...',
    '....KgGGgK....',
    '.....KggK.....',
    '......KK......',
    '..............',
  ],
  card_fogo: [
    '......K.......',
    '.....KoK......',
    '....KoOOK.....',
    '...KoOYOOK..K.',
    '..KoOYYYOOKoK.',
    '..KOYYYYYOOOK.',
    '.KoOYYWYYYOOK.',
    '.KOYYWWWYYYOOK',
    '.KOYYYYYYYYOOK',
    '..KOOYYYYOOOK.',
    '...KoOOOOOoK..',
    '....KooooKK...',
    '.....KKKK.....',
    '..............',
  ],
  card_muralha: [
    '..............',
    '.KKK..KK..KKK.',
    'KddGKdGGdKddGK',
    'KDDdKGGGGKDDdK',
    'KKKKKKKKKKKKKK',
    'KdGGdKddGKdGGd',
    'KGGGGKDDdKGGGG',
    'KKKKKKKKKKKKKK',
    'KdGGKdGGdKdGGK',
    'KDDdKGGGGKDDdK',
    'KKKKKKKKKKKKKK',
    'KdGGdKddGKdGGd',
    'KKKKKKKKKKKKKK',
    '..............',
  ],
  card_adaga: [
    '..............',
    '...........KK.',
    '..........KCK.',
    '.........KcCK.',
    '........KgCK..',
    '.......KgWK...',
    '......KgWK....',
    '....KKgDK.....',
    '...KyKK.......',
    '..KbBKyK......',
    '.KbBK.K.......',
    '.KKK..........',
    '..............',
    '..............',
  ],
  card_raio: [
    '.......KKKK...',
    '......KYYYKK..',
    '.....KYYWWYK..',
    '....KYYWWYK...',
    '...KYYWWYKK...',
    '..KYYYYYYYKK..',
    '..KKKKKYYWWK..',
    '......KYYWK...',
    '.....KYYWK....',
    '....KYYWK.....',
    '...KYYWK......',
    '..KYYKK.......',
    '..KKK.........',
    '..............',
  ],
  card_pocao: [
    '.....KKKK.....',
    '.....KbbK.....',
    '....KKggKK....',
    '.....KggK.....',
    '....Kg..gK....',
    '...KgLLLLgK...',
    '..KgLlWWllgK..',
    '..KgLLllELgK..',
    '..KgLlEEllgK..',
    '...KgEEEEgK...',
    '...KggggggK...',
    '....KKKKKK....',
    '..............',
    '..............',
  ],
  card_forca: [
    '..............',
    '....KKKKK.....',
    '...KrrRRrK....',
    '..KrRRyRRrK...',
    '..KrRyyyRrK...',
    '...KrrRrrK....',
    '....KBBBK.....',
    '...KBBBBBK....',
    '..KBBBBBBBK...',
    '..KBByyyBBK...',
    '..KBBbBbBBK...',
    '...KBBBBBK....',
    '....KKKKK.....',
    '..............',
  ],
  card_carta: [
    '..KKKKKKKKK...',
    '..KWWWWWWWKK..',
    '..KWyWWWyyWK..',
    '..KWyyyyyyWK..',
    '..KWWyWyyWWK..',
    '..KWWWWWWWWK..',
    '..KWdddddWWK..',
    '..KWWWWWWWWK..',
    '..KWdddWWWWK..',
    '..KWWWWWWWWK..',
    '..KwwwwwwwwK..',
    '..KKKKKKKKKK..',
    '..............',
    '..............',
  ],
  card_caveira: [
    '..............',
    '...KKKKKKKK...',
    '..KWWwwwwWWK..',
    '.KWwWWWWWWwWK.',
    '.KWWKKWWKKWWK.',
    '.KWKRRWWRRKWK.',
    '.KWWKKWWKKWWK.',
    '..KWwWKKWwWK..',
    '...KWWWWWWK...',
    '...KWKWWKWK...',
    '....KWWWWK....',
    '....KKKKKK....',
    '..............',
    '..............',
  ],
  card_runa: [
    '......KK......',
    '.....KCCK.....',
    '....KcWWcK....',
    '...KcCWWCcK...',
    '..KcCWWWWCcK..',
    '.KcCUcCCcUCcK.',
    'KcCUUcWWcUUCcK',
    '.KcCUcCCcUCcK.',
    '..KcCWWWWCcK..',
    '...KcCWWCcK...',
    '....KcWWcK....',
    '.....KCCK.....',
    '......KK......',
    '..............',
  ],
  card_cinza: [
    '......KK......',
    '.....KAAK.....',
    '....KaAAaK....',
    '...KaOYYOaK...',
    '..KaaOAAOaaK..',
    '.KddKAAAAKddK.',
    'KddGKoOOoKGddK',
    '.KddKooooKddK.',
    '..KddKKKKddK..',
    '...KddddddK...',
    '....KDDDDK....',
    '.....KKKK.....',
    '..............',
    '..............',
  ],

  // === RELIC ICONS (12x12) ===
  relic_brasa: [
    '.....KK.....',
    '....KoOK....',
    '...KoYYOK...',
    '..KoYYYYOK..',
    '..KOyWWyOK..',
    '.KyKOOOOOKy.',
    '.KyyKooKyyK.',
    '..KyyKKyyK..',
    '...KyyyyK...',
    '....KKKK....',
    '............',
    '............',
  ],
  relic_anel: [
    '............',
    '....KKKK....',
    '...KyyyyK...',
    '..KyWyyWyK..',
    '..KyRRyyRK..',
    '..KyyRRyyK..',
    '..KyyKKyyK..',
    '..Kyo..oyK..',
    '...KooooK...',
    '....KKKK....',
    '............',
    '............',
  ],
  relic_bota: [
    '....KKKK....',
    '....KEEK....',
    '....KElK....',
    '....KeEK....',
    '...KbEEK....',
    '..KbbEEeK...',
    '.KbBbbEEeK..',
    '.KbbbbbbBK..',
    '.KDDDDDDDK..',
    '..KKKKKKK...',
    '............',
    '............',
  ],
  relic_coracao: [
    '............',
    '..KKK..KKK..',
    '.KdGGKKGGdK.',
    'KdGRRggRRGdK',
    'KdGRWRRRRGdK',
    'KdGRRRRRRGdK',
    '.KdGrrrrGdK.',
    '..KdGrrGdK..',
    '...KdGGdK...',
    '....KddK....',
    '.....KK.....',
    '............',
  ],
  relic_calice: [
    '..KKKKKKKK..',
    '.KyYYYYYYyK.',
    '.KyyRRRRyyK.',
    '..KyyyyyyK..',
    '...KyyyyK...',
    '....KyyK....',
    '....KyyK....',
    '....KooK....',
    '...KyyyyK...',
    '..KYYYYYYK..',
    '..KKKKKKKK..',
    '............',
  ],
  relic_lamina: [
    '.........KK.',
    '........KggK',
    '.......KgWgK',
    '......KgRgK.',
    '.....KgRgK..',
    '....KgDgK...',
    '..KKdDK.....',
    '.KyKyK......',
    '.KbbK.......',
    '.KKK........',
    '............',
    '............',
  ],
  relic_dado: [
    '............',
    '..KKKKKKKK..',
    '.KWWWWWWWWK.',
    '.KWKWWWWKWK.',
    '.KWWWWWWWWK.',
    '.KWWWKWWWWK.',
    '.KWWWWWWWWK.',
    '.KWKWWWWKWK.',
    '.KwwwwwwwwK.',
    '..KKKKKKKK..',
    '............',
    '............',
  ],
  relic_grimorio: [
    '.KKKKKKKKK..',
    'KvVVVVVVVKK.',
    'KvVyyyyVVwK.',
    'KvVyYYyVVwK.',
    'KvVyyyyVVwK.',
    'KvVVVVVVVwK.',
    'KvvVVVVVVwK.',
    'KvvyyyyyVwK.',
    'KvvVVVVVVwK.',
    'KnnnnnnnnKK.',
    '.KKKKKKKKK..',
    '............',
  ],

  // === MAP NODE & PROPS (12x12 / 16x16) ===
  node_combate: [
    'K..K....K..K',
    'KgK......KgK',
    '.KgK....KgK.',
    '..KgK..KgK..',
    '...KgKKgK...',
    '....KggK....',
    '...KgKKgK...',
    '..KyK..KyK..',
    '.KbK....KbK.',
    '.KK......KK.',
    '............',
    '............',
  ],
  node_elite: [
    '..KKKKKKKK..',
    '.KRRrRRrRRK.',
    '.KrWWRRWWrrK',
    '.KrKKrrKKrrK',
    '..KrrYYrrK..',
    '..KrrRRrrK..',
    '...KrKKrK...',
    '...KyyyyK...',
    '....KyyK....',
    '.....KK.....',
    '............',
    '............',
  ],
  node_fogueira: [
    '.....KK.....',
    '....KoOK....',
    '...KoYYOK...',
    '..KOYYYYOK..',
    '..KoOYOOK...',
    '...KoOOoK...',
    '.KKKooooKKK.',
    'KbbBbbbbBbbK',
    '.KKBbbbBKK..',
    'KbbKKKKKKbbK',
    'KKKK....KKKK',
    '............',
  ],
  node_loja: [
    '..KKKKKKKK..',
    '.KyyyyyyyyK.',
    'KrrWWrrWWrrK',
    'KRRWWRRWWRRK',
    '.KBBBBBBBBK.',
    '.KbKyyyyKbK.',
    '.KbKyYYyKbK.',
    '.KbKyyyyKbK.',
    '.KbBBBBBBbK.',
    '.KKKKKKKKKK.',
    '............',
    '............',
  ],
  node_tesouro: [
    '............',
    '.KKKKKKKKKK.',
    'KbbBBBBBBbbK',
    'KbBYYYYYYBbK',
    'KKKKKKKKKKKK',
    'KbbBKyYKbBbb',
    'KbBBKyyKBbbK',
    'KbBBBBBBBBbK',
    'KyyyyyyyyyyK',
    'KKKKKKKKKKKK',
    '............',
    '............',
  ],
  node_chefe: [
    'K..K.KK.K..K',
    'KyK.KyyK.KyK',
    '.KYYyyyyYYK.',
    '.KAAaAAaAAK.',
    '.KaKYYYYKaK.',
    '.KaKKaaKKaK.',
    '..KaaaaaaK..',
    '..KaKKKKaK..',
    '...KaaaaK...',
    '...KKKKKK...',
    '............',
    '............',
  ],

  // === CAMPFIRE & MERCHANT SCENE ===
  prop_fogueira: [
    '.......K........',
    '......KoK.......',
    '.....KoOOK......',
    '....KoOYYOK.....',
    '...KOYYYYYOK..Y.',
    '...KoYYWYYOK.KOK',
    '..KoOYYWYYOOK...',
    '..KOOYYYYOOOK...',
    '...KoOOOOOoK....',
    '..KKoooooooKK...',
    '.KbbBbbbbBbbBK..',
    'KbbbKBbbBKbbbK..',
    '.KKbbKKKKbbKK...',
    'KddddddddddddK..',
    '.KKKKKKKKKKKK...',
    '................',
  ],
  prop_mercador: [
    '.....KKKKKK.....',
    '....KnnvvnnK....',
    '...KnvvVVvvnK...',
    '...KnKKKKKKnK...',
    '...KnKYYYYKnK...',
    '...KnKKKKKKnK...',
    '..KKvVVyyVVvKK..',
    '.KvvVVyyyyVVvvK.',
    'KvvVKrRRRRrKVvvK',
    'KvvKrrRRRRrrKvvK',
    'KnVKrrrrrrrrKVnK',
    '.KK.KnnvvnnK.KK.',
    '....KnnVVnnK....',
    '...KnnnKKnnnK...',
    '...KKKK..KKKK...',
    '................',
  ],
};

const spriteCache = new Map<string, HTMLCanvasElement>();

export function getSpriteCanvas(key: string, flashWhite = false): HTMLCanvasElement | null {
  const cacheKey = flashWhite ? `${key}__flash` : key;
  const cached = spriteCache.get(cacheKey);
  if (cached) return cached;

  const rows = SPRITES[key];
  if (!rows) return null;

  const height = rows.length;
  const width = rows[0].length;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  for (let y = 0; y < height; y++) {
    const row = rows[y];
    for (let x = 0; x < width; x++) {
      const ch = row[x];
      if (!ch || ch === '.' || ch === ' ') continue;
      if (flashWhite) {
        ctx.fillStyle = '#fff8ea';
      } else {
        ctx.fillStyle = PAL[ch] ?? '#ff00ff';
      }
      ctx.fillRect(x, y, 1, 1);
    }
  }

  spriteCache.set(cacheKey, canvas);
  return canvas;
}

export function getSpriteDimensions(key: string): { w: number; h: number } {
  const rows = SPRITES[key];
  if (!rows) return { w: 16, h: 16 };
  return { w: rows[0].length, h: rows.length };
}
