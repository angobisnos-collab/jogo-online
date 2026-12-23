import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Coins,
  Heart,
  Layers,
  RotateCcw,
  Shield,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { BattleArena } from './components/BattleArena';
import { CardView } from './components/CardView';
import { CampfireView } from './components/CampfireView';
import { DeckModal } from './components/DeckModal';
import { DungeonMapView } from './components/DungeonMapView';
import { PixelSprite } from './components/PixelSprite';
import { RewardView } from './components/RewardView';
import { ShopView } from './components/ShopView';
import { sound } from './game/audio';
import {
  CARDS,
  getCardEffectiveCost,
  getCardEffectiveEffect,
  getFloorTheme,
  HERO_CLASSES,
  pickEncounter,
  RELICS,
} from './game/data';
import {
  computeDamage,
  createCardInstance,
  createEnemyInstance,
  getCardShopPrice,
  nextUid,
  pickRandomRelic,
  pickRewardCards,
  rollNextIntent,
  shuffle,
} from './game/engine';
import { generateDungeonMap, TOTAL_MAP_COLS } from './game/mapGen';
import { loadStats, saveStats } from './game/storage';
import {
  CardInstance,
  EnemyInstance,
  FloatingNumber,
  GameScreen,
  HeroClassId,
  MapNode,
  PersistentStats,
  RewardState,
  ShopItemCard,
  ShopItemRelic,
  StatusEffects,
  VfxBurst,
} from './game/types';

const TITLE_BACKDROP = '/src/assets/images/crypt_title_backdrop_1797951675514.jpg';

const EMPTY_STATUS: StatusEffects = {
  strength: 0,
  vulnerable: 0,
  weak: 0,
  burn: 0,
};

export default function App() {
  const [stats, setStats] = useState<PersistentStats>(() => {
    const s = loadStats();
    sound.setMuted(s.muted);
    return s;
  });

  const [screen, setScreen] = useState<GameScreen>('TITLE_MENU');
  const [selectedClassId, setSelectedClassId] = useState<HeroClassId>('cavaleiro');

  // Run state
  const [hp, setHp] = useState(82);
  const [maxHp, setMaxHp] = useState(82);
  const [gold, setGold] = useState(65);
  const [deck, setDeck] = useState<CardInstance[]>([]);
  const [relicIds, setRelicIds] = useState<string[]>([]);
  const [mapNodes, setMapNodes] = useState<MapNode[]>([]);
  const [currentNodeId, setCurrentNodeId] = useState<string | null>(null);
  const [enemiesDefeatedRun, setEnemiesDefeatedRun] = useState(0);
  const [roomsCleared, setRoomsCleared] = useState(0);
  const [removeCount, setRemoveCount] = useState(0);

  // Combat state
  const [turn, setTurn] = useState(1);
  const [energy, setEnergy] = useState(3);
  const [maxEnergy, setMaxEnergy] = useState(3);
  const [heroBlock, setHeroBlock] = useState(0);
  const [heroStatus, setHeroStatus] = useState<StatusEffects>({ ...EMPTY_STATUS });
  const [firstAttackUsedThisTurn, setFirstAttackUsedThisTurn] = useState(false);

  const [drawPile, setDrawPile] = useState<CardInstance[]>([]);
  const [hand, setHand] = useState<CardInstance[]>([]);
  const [discardPile, setDiscardPile] = useState<CardInstance[]>([]);
  const [enemies, setEnemies] = useState<EnemyInstance[]>([]);
  const [selectedEnemyUid, setSelectedEnemyUid] = useState<string | null>(null);
  const [enemyTurnActive, setEnemyTurnActive] = useState(false);

  // Animations & VFX
  const [heroLunge, setHeroLunge] = useState(0);
  const [heroHitFlash, setHeroHitFlash] = useState(0);
  const [shakeUntil, setShakeUntil] = useState(0);
  const [floatingNumbers, setFloatingNumbers] = useState<FloatingNumber[]>([]);
  const [vfxBursts, setVfxBursts] = useState<VfxBurst[]>([]);

  // Sub-screens & Modals
  const [reward, setReward] = useState<RewardState | null>(null);
  const [shopCards, setShopCards] = useState<ShopItemCard[]>([]);
  const [shopRelics, setShopRelics] = useState<ShopItemRelic[]>([]);
  const [shopRemovedThisVisit, setShopRemovedThisVisit] = useState(false);
  const [deckModal, setDeckModal] = useState<{ title: string; cards: CardInstance[] } | null>(null);
  const [hoveredRelicId, setHoveredRelicId] = useState<string | null>(null);

  const timersRef = useRef<number[]>([]);
  const vfxIdRef = useRef(1);
  const combatEndedRef = useRef(false);

  const heroClass = useMemo(
    () => HERO_CLASSES.find((h) => h.id === selectedClassId) ?? HERO_CLASSES[0],
    [selectedClassId]
  );

  const currentNode = useMemo(
    () => mapNodes.find((n) => n.id === currentNodeId) ?? null,
    [mapNodes, currentNodeId]
  );

  const floorTheme = useMemo(
    () => getFloorTheme(currentNode ? currentNode.col : 0),
    [currentNode]
  );

  const hasRelic = useCallback((id: string) => relicIds.includes(id), [relicIds]);

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timersRef.current = timersRef.current.filter((t) => t !== id);
      fn();
    }, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  const clearAllTimers = useCallback(() => {
    for (const id of timersRef.current) window.clearTimeout(id);
    timersRef.current = [];
  }, []);

  useEffect(() => {
    return () => clearAllTimers();
  }, [clearAllTimers]);

  const updateStats = useCallback((updater: (prev: PersistentStats) => PersistentStats) => {
    setStats((prev) => {
      const next = updater(prev);
      saveStats(next);
      return next;
    });
  }, []);

  const toggleMute = () => {
    const nextMuted = !stats.muted;
    sound.setMuted(nextMuted);
    updateStats((prev) => ({ ...prev, muted: nextMuted }));
    if (!nextMuted) sound.click();
  };

  const spawnFloating = useCallback((target: 'hero' | string, text: string, color: string) => {
    const id = ++vfxIdRef.current;
    const offsetX = Math.round((Math.random() - 0.5) * 34);
    setFloatingNumbers((prev) => [
      ...prev,
      { id, target, text, color, offsetX, createdAt: Date.now() },
    ]);
    schedule(() => {
      setFloatingNumbers((prev) => prev.filter((f) => f.id !== id));
    }, 900);
  }, [schedule]);

  const spawnVfx = useCallback(
    (target: 'hero' | string, kind: VfxBurst['kind'], color = '#ffe066') => {
      const id = ++vfxIdRef.current;
      setVfxBursts((prev) => [...prev, { id, target, kind, color, createdAt: Date.now() }]);
      schedule(() => {
        setVfxBursts((prev) => prev.filter((v) => v.id !== id));
      }, 420);
    },
    [schedule]
  );

  // Draw cards helper operating on explicit piles to stay deterministic
  const drawCardsFromPiles = useCallback(
    (
      count: number,
      currentDraw: CardInstance[],
      currentDiscard: CardInstance[],
      currentHand: CardInstance[]
    ) => {
      let draw = [...currentDraw];
      let discard = [...currentDiscard];
      const nextHand = [...currentHand];
      for (let i = 0; i < count; i++) {
        if (nextHand.length >= 9) break;
        if (draw.length === 0) {
          if (discard.length === 0) break;
          draw = shuffle(discard);
          discard = [];
        }
        const card = draw.pop();
        if (card) nextHand.push(card);
      }
      return { draw, discard, hand: nextHand };
    },
    []
  );

  const finalizeRun = useCallback(
    (won: boolean, finalNodeCol: number, defeatedCount: number) => {
      const score =
        (finalNodeCol + 1) * 80 +
        defeatedCount * 35 +
        (won ? 400 : 0) +
        relicIds.length * 60;
      updateStats((prev) => ({
        ...prev,
        wins: prev.wins + (won ? 1 : 0),
        bestFloor: Math.max(prev.bestFloor, finalNodeCol + 1),
        bestScore: Math.max(prev.bestScore, score),
        enemiesDefeated: prev.enemiesDefeated + defeatedCount,
      }));
      if (won) sound.victory();
      else sound.defeat();
      setScreen(won ? 'VICTORY' : 'GAME_OVER');
    },
    [relicIds.length, updateStats]
  );

  // Start a fresh run
  const startNewRun = () => {
    clearAllTimers();
    sound.click();
    const cls = heroClass;
    const starterDeck = cls.starterDeck.map((defId) => createCardInstance(defId, false));
    const map = generateDungeonMap();

    setHp(cls.maxHp);
    setMaxHp(cls.maxHp);
    setGold(70);
    setDeck(starterDeck);
    setRelicIds([cls.starterRelicId]);
    setMapNodes(map);
    setCurrentNodeId(null);
    setEnemiesDefeatedRun(0);
    setRoomsCleared(0);
    setRemoveCount(0);
    setReward(null);
    setDeckModal(null);
    setFloatingNumbers([]);
    setVfxBursts([]);
    combatEndedRef.current = false;

    updateStats((prev) => ({
      ...prev,
      totalRuns: prev.totalRuns + 1,
    }));

    setScreen('MAP');
  };

  // Enter a combat node
  const startCombat = (node: MapNode) => {
    clearAllTimers();
    combatEndedRef.current = false;
    const isElite = node.type === 'elite';
    const isBoss = node.type === 'chefe';
    const enemyDefIds = pickEncounter(node.col, isElite, isBoss);
    const spawned = enemyDefIds.map((id) => createEnemyInstance(id));

    // Apply start-of-combat relics
    const initialHeroStatus: StatusEffects = { ...EMPTY_STATUS };
    let initialBlock = 0;
    let initialEnergy = heroClass.energy;

    if (hasRelic('anel_ferreiro')) {
      initialHeroStatus.strength += 1;
    }
    if (hasRelic('dado_osso')) {
      initialBlock += 6;
    }
    if (hasRelic('calice_antigo')) {
      initialEnergy += 1;
    }
    if (hasRelic('amuleto_brasa')) {
      for (const enemy of spawned) {
        enemy.status.burn += 2;
      }
    }

    const shuffled = shuffle(deck.map((c) => ({ ...c })));
    const firstDrawCount = hasRelic('botas_sombra') ? 7 : 5;
    const drawn = drawCardsFromPiles(firstDrawCount, shuffled, [], []);

    setTurn(1);
    setMaxEnergy(heroClass.energy);
    setEnergy(initialEnergy);
    setHeroBlock(initialBlock);
    setHeroStatus(initialHeroStatus);
    setFirstAttackUsedThisTurn(false);
    setDrawPile(drawn.draw);
    setDiscardPile(drawn.discard);
    setHand(drawn.hand);
    setEnemies(spawned);
    setSelectedEnemyUid(spawned[0]?.uid ?? null);
    setEnemyTurnActive(false);
    setFloatingNumbers([]);
    setVfxBursts([]);
    setScreen('COMBAT');
    sound.cardDraw();
  };

  // Open Shop room
  const openShop = () => {
    const cardChoices = pickRewardCards(5, false);
    const cardsSale: ShopItemCard[] = cardChoices.map((defId) => ({
      id: nextUid('sc'),
      defId,
      price: getCardShopPrice(defId),
      sold: false,
    }));

    const availableRelics: ShopItemRelic[] = [];
    const used = new Set(relicIds);
    for (let i = 0; i < 2; i++) {
      const rid = pickRandomRelic(Array.from(used));
      if (!rid) break;
      used.add(rid);
      availableRelics.push({
        id: nextUid('sr'),
        relicId: rid,
        price: RELICS[rid].price,
        sold: false,
      });
    }

    setShopCards(cardsSale);
    setShopRelics(availableRelics);
    setShopRemovedThisVisit(false);
    setScreen('SHOP');
    sound.coin();
  };

  // Handle selecting a node on the dungeon map
  const handleSelectNode = (node: MapNode) => {
    sound.click();
    setMapNodes((prev) =>
      prev.map((n) => (n.id === node.id ? { ...n, visited: true } : n))
    );
    setCurrentNodeId(node.id);

    if (node.type === 'combate' || node.type === 'elite' || node.type === 'chefe') {
      startCombat(node);
    } else if (node.type === 'fogueira') {
      setScreen('CAMPFIRE');
    } else if (node.type === 'loja') {
      openShop();
    } else if (node.type === 'tesouro') {
      const relicId = pickRandomRelic(relicIds);
      setReward({
        gold: 55 + Math.floor(Math.random() * 25),
        goldClaimed: false,
        relicId,
        relicClaimed: false,
        cards: [],
        cardClaimed: true,
        sourceNodeType: 'tesouro',
      });
      setScreen('REWARD');
      sound.coin();
    }
  };

  // Trigger Victory after all enemies die
  const handleCombatWon = useCallback(
    (killedCount: number) => {
      if (combatEndedRef.current) return;
      combatEndedRef.current = true;
      setEnemiesDefeatedRun((prev) => prev + killedCount);
      setRoomsCleared((prev) => prev + 1);

      if (hasRelic('coracao_pedra')) {
        setHp((prev) => Math.min(maxHp, prev + 6));
      }

      const node = currentNode;
      if (node?.type === 'chefe') {
        schedule(() => {
          finalizeRun(true, node.col, enemiesDefeatedRun + killedCount);
        }, 700);
        return;
      }

      const isElite = node?.type === 'elite';
      const goldReward = isElite
        ? 60 + Math.floor(Math.random() * 25)
        : 24 + Math.floor(Math.random() * 18);
      const relicReward = isElite ? pickRandomRelic(relicIds) : undefined;
      const cardsReward = pickRewardCards(3, isElite);

      schedule(() => {
        sound.victory();
        setReward({
          gold: goldReward,
          goldClaimed: false,
          relicId: relicReward,
          relicClaimed: false,
          cards: cardsReward,
          cardClaimed: false,
          sourceNodeType: node?.type ?? 'combate',
        });
        setScreen('REWARD');
      }, 650);
    },
    [
      currentNode,
      enemiesDefeatedRun,
      finalizeRun,
      hasRelic,
      maxHp,
      relicIds,
      schedule,
    ]
  );

  // Play a card from hand
  const playCard = useCallback(
    (card: CardInstance) => {
      if (screen !== 'COMBAT' || enemyTurnActive || combatEndedRef.current) return;
      const def = CARDS[card.defId];
      if (!def) return;
      const cost = getCardEffectiveCost(def, card.upgraded);
      if (energy < cost) return;

      const aliveEnemies = enemies.filter((e) => e.hp > 0);
      if (aliveEnemies.length === 0) return;

      const eff = getCardEffectiveEffect(def, card.upgraded);

      // Resolve target
      let targetEnemy = aliveEnemies.find((e) => e.uid === selectedEnemyUid) ?? aliveEnemies[0];

      // Deduct energy & remove card from hand
      setEnergy((prev) => prev - cost + (eff.energy ?? 0));
      let nextHand = hand.filter((c) => c.uid !== card.uid);
      let nextDiscard = eff.exhaust ? [...discardPile] : [...discardPile, card];
      let nextDraw = [...drawPile];

      // Self damage / heal / block / strength
      let nextHeroHp = hp;
      if (eff.selfDamage) {
        nextHeroHp = Math.max(1, nextHeroHp - eff.selfDamage);
        spawnFloating('hero', `-${eff.selfDamage}`, '#f06e60');
      }
      if (eff.heal) {
        nextHeroHp = Math.min(maxHp, nextHeroHp + eff.heal);
        spawnFloating('hero', `+${eff.heal}`, '#8ce063');
        spawnVfx('hero', 'heal', '#8ce063');
        sound.heal();
      }
      setHp(nextHeroHp);

      let nextBlock = heroBlock;
      if (eff.block) {
        nextBlock += eff.block;
        spawnFloating('hero', `+${eff.block}`, '#7db8f5');
        spawnVfx('hero', 'shield', '#7cd1f9');
        sound.block();
      }
      if (eff.blockPerEnemy) {
        const gain = eff.blockPerEnemy * aliveEnemies.length;
        nextBlock += gain;
        spawnFloating('hero', `+${gain}`, '#7db8f5');
        spawnVfx('hero', 'shield', '#7cd1f9');
        sound.block();
      }
      if (eff.doubleBlock) {
        const gain = nextBlock;
        nextBlock *= 2;
        if (gain > 0) spawnFloating('hero', `+${gain}`, '#7cd1f9');
        spawnVfx('hero', 'shield', '#7cd1f9');
        sound.block();
      }
      setHeroBlock(nextBlock);

      if (eff.strength) {
        setHeroStatus((prev) => ({ ...prev, strength: prev.strength + (eff.strength ?? 0) }));
        spawnFloating('hero', `+${eff.strength} Força`, '#ffe066');
        spawnVfx('hero', 'heal', '#ffe066');
        sound.upgrade();
      }

      // Apply damage & debuffs to target(s)
      const isAttack = def.type === 'ataque';
      const firstAttackBonus =
        isAttack && !firstAttackUsedThisTurn && hasRelic('lamina_serrilhada') ? 3 : 0;
      if (isAttack && !firstAttackUsedThisTurn) {
        setFirstAttackUsedThisTurn(true);
      }

      const targets = def.target === 'all_enemies' ? aliveEnemies : [targetEnemy];
      let nextEnemies = enemies.map((e) => ({ ...e, status: { ...e.status } }));
      let killedCount = 0;

      if (
        isAttack ||
        eff.burn ||
        eff.doubleBurn ||
        eff.vulnerable ||
        eff.weak
      ) {
        if (isAttack) setHeroLunge(Date.now());
        const isFire =
          def.id.includes('ign') ||
          def.id.includes('fogo') ||
          def.id.includes('calor') ||
          def.id.includes('brasa') ||
          def.id.includes('cinza');

        if (isFire) sound.fire();
        else if (isAttack && cost >= 2) sound.heavySlash();
        else if (isAttack) sound.slash();
        else if (eff.vulnerable || eff.weak) sound.debuff();

        for (const t of targets) {
          const idx = nextEnemies.findIndex((e) => e.uid === t.uid);
          if (idx < 0 || nextEnemies[idx].hp <= 0) continue;
          const enemy = nextEnemies[idx];

          if (eff.damageFromBlock || typeof eff.damage === 'number') {
            const hits = eff.hits ?? 1;
            const base = eff.damageFromBlock ? heroBlock : eff.damage ?? 0;
            let totalDealt = 0;
            for (let h = 0; h < hits; h++) {
              const dmg = computeDamage(base, heroStatus, enemy.status, firstAttackBonus);
              let rem = dmg;
              if (enemy.block > 0) {
                const blocked = Math.min(enemy.block, rem);
                enemy.block -= blocked;
                rem -= blocked;
              }
              if (rem > 0) {
                enemy.hp = Math.max(0, enemy.hp - rem);
                totalDealt += rem;
              }
            }
            enemy.hitFlash = Date.now() + 130;
            if (totalDealt > 0) {
              spawnFloating(enemy.uid, `-${totalDealt}`, isFire ? '#ff944d' : '#fff2cc');
              if (totalDealt >= 12 || cost >= 2) {
                setShakeUntil(Date.now() + 180);
              }
            } else {
              spawnFloating(enemy.uid, 'Bloqueado', '#7db8f5');
            }
            spawnVfx(
              enemy.uid,
              isFire ? 'fire' : cost >= 2 ? 'heavy_slash' : 'slash',
              isFire ? '#ff7b33' : '#ffe066'
            );
          }

          if (eff.burn && enemy.hp > 0) {
            enemy.status.burn += eff.burn;
            spawnFloating(enemy.uid, `+${eff.burn} Queima`, '#ff7b33');
            if (!isAttack) spawnVfx(enemy.uid, 'fire', '#ff7b33');
          }
          if (eff.doubleBurn && enemy.hp > 0 && enemy.status.burn > 0) {
            const add = enemy.status.burn;
            enemy.status.burn *= 2;
            spawnFloating(enemy.uid, `Queima ×2 (+${add})`, '#ffae42');
            spawnVfx(enemy.uid, 'fire', '#ffe066');
          }
          if (eff.vulnerable && enemy.hp > 0) {
            const bonus = hasRelic('grimorio_rasgado') ? 1 : 0;
            enemy.status.vulnerable += eff.vulnerable + bonus;
            spawnFloating(enemy.uid, `Vuln +${eff.vulnerable + bonus}`, '#f06e60');
            if (!isAttack) spawnVfx(enemy.uid, 'debuff', '#f06e60');
          }
          if (eff.weak && enemy.hp > 0) {
            enemy.status.weak += eff.weak;
            spawnFloating(enemy.uid, `Fraq +${eff.weak}`, '#c792f2');
            if (!isAttack) spawnVfx(enemy.uid, 'debuff', '#c792f2');
          }

          if (enemy.hp <= 0) {
            killedCount += 1;
            sound.enemyDie();
          }
        }
      }

      // Draw extra cards if effect has draw
      if (eff.draw) {
        const res = drawCardsFromPiles(eff.draw, nextDraw, nextDiscard, nextHand);
        nextDraw = res.draw;
        nextDiscard = res.discard;
        nextHand = res.hand;
        sound.cardDraw();
      }

      // Filter dead enemies
      const remaining = nextEnemies.filter((e) => e.hp > 0);
      setEnemies(remaining);
      setDrawPile(nextDraw);
      setDiscardPile(nextDiscard);
      setHand(nextHand);

      if (remaining.length === 0) {
        setSelectedEnemyUid(null);
        handleCombatWon(killedCount);
      } else if (!remaining.some((e) => e.uid === selectedEnemyUid)) {
        setSelectedEnemyUid(remaining[0].uid);
      }
      if (killedCount > 0 && remaining.length > 0) {
        setEnemiesDefeatedRun((prev) => prev + killedCount);
      }
    },
    [
      discardPile,
      drawCardsFromPiles,
      drawPile,
      enemies,
      enemyTurnActive,
      energy,
      firstAttackUsedThisTurn,
      hand,
      handleCombatWon,
      hasRelic,
      heroBlock,
      heroStatus,
      hp,
      maxHp,
      screen,
      selectedEnemyUid,
      spawnFloating,
      spawnVfx,
    ]
  );

  // End player turn & sequence enemy turns
  const endPlayerTurn = useCallback(() => {
    if (screen !== 'COMBAT' || enemyTurnActive || combatEndedRef.current) return;
    sound.turnEnd();
    setEnemyTurnActive(true);

    // Discard current hand
    const newDiscard = [...discardPile, ...hand];
    setHand([]);
    setDiscardPile(newDiscard);

    // Snapshot state for sequential enemy resolution
    let runningHeroHp = hp;
    let runningHeroBlock = heroBlock;
    let runningHeroStatus = { ...heroStatus };
    let runningEnemies = enemies.map((e) => ({ ...e, status: { ...e.status } }));

    // Tick enemy block reset & burn damage first
    schedule(() => {
      if (combatEndedRef.current) return;

      let burnedKilled = 0;
      for (const e of runningEnemies) {
        e.block = 0;
        if (e.status.burn > 0 && e.hp > 0) {
          const b = e.status.burn;
          e.hp = Math.max(0, e.hp - b);
          e.status.burn = Math.max(0, e.status.burn - 1);
          e.hitFlash = Date.now() + 140;
          spawnFloating(e.uid, `-${b} Queima`, '#ff7b33');
          spawnVfx(e.uid, 'fire', '#ff7b33');
          sound.fire();
          if (e.hp <= 0) burnedKilled += 1;
        }
      }

      runningEnemies = runningEnemies.filter((e) => e.hp > 0);
      setEnemies([...runningEnemies]);

      if (burnedKilled > 0 && runningEnemies.length > 0) {
        setEnemiesDefeatedRun((prev) => prev + burnedKilled);
      }
      if (runningEnemies.length === 0) {
        setEnemyTurnActive(false);
        handleCombatWon(burnedKilled);
        return;
      }

      // Execute each surviving enemy action in sequence
      runningEnemies.forEach((enemy, idx) => {
        schedule(() => {
          if (combatEndedRef.current) return;
          const it = enemy.intent;

          if (it.type === 'defend') {
            enemy.block += it.block ?? 0;
            spawnFloating(enemy.uid, `+${it.block ?? 0} Escudo`, '#7db8f5');
            spawnVfx(enemy.uid, 'shield', '#7cd1f9');
            sound.block();
          } else if (it.type === 'buff') {
            enemy.status.strength += it.strength ?? 0;
            spawnFloating(enemy.uid, `+${it.strength ?? 0} Força`, '#ffe066');
            spawnVfx(enemy.uid, 'heal', '#ffe066');
          } else {
            // Attacking / mixed intents
            if (it.damage) {
              enemy.lunge = Date.now();
              const hits = it.hits ?? 1;
              let dealt = 0;
              for (let h = 0; h < hits; h++) {
                const dmg = computeDamage(it.damage, enemy.status, runningHeroStatus);
                let rem = dmg;
                if (runningHeroBlock > 0) {
                  const absorbed = Math.min(runningHeroBlock, rem);
                  runningHeroBlock -= absorbed;
                  rem -= absorbed;
                }
                if (rem > 0) {
                  runningHeroHp = Math.max(0, runningHeroHp - rem);
                  dealt += rem;
                }
              }
              setHeroBlock(runningHeroBlock);
              setHp(runningHeroHp);
              if (dealt > 0) {
                setHeroHitFlash(Date.now() + 170);
                setShakeUntil(Date.now() + 180);
                spawnFloating('hero', `-${dealt}`, '#ff6961');
                spawnVfx('hero', 'slash', '#ff6961');
                sound.enemyHit();
              } else {
                spawnFloating('hero', 'Bloqueado!', '#7db8f5');
                spawnVfx('hero', 'shield', '#7cd1f9');
                sound.block();
              }
            }
            if (it.block) {
              enemy.block += it.block;
              spawnFloating(enemy.uid, `+${it.block}`, '#7db8f5');
            }
            if (it.burn && runningHeroHp > 0) {
              // Apply instant ember singe or weaken on player
              runningHeroHp = Math.max(0, runningHeroHp - it.burn);
              setHp(runningHeroHp);
              spawnFloating('hero', `-${it.burn} Brasa`, '#ff7b33');
              spawnVfx('hero', 'fire', '#ff7b33');
            }
            if (it.vulnerable) {
              runningHeroStatus.vulnerable += it.vulnerable;
              spawnFloating('hero', `Vuln +${it.vulnerable}`, '#f06e60');
            }
            if (it.weak) {
              runningHeroStatus.weak += it.weak;
              spawnFloating('hero', `Fraq +${it.weak}`, '#c792f2');
            }
            setHeroStatus({ ...runningHeroStatus });
          }

          // Advance enemy intent and decay enemy debuffs
          enemy.intent = rollNextIntent(enemy);
          enemy.patternIndex += 1;
          enemy.status.vulnerable = Math.max(0, enemy.status.vulnerable - 1);
          enemy.status.weak = Math.max(0, enemy.status.weak - 1);
          setEnemies([...runningEnemies]);

          // Check hero defeat
          if (runningHeroHp <= 0) {
            combatEndedRef.current = true;
            setEnemyTurnActive(false);
            schedule(() => {
              finalizeRun(false, currentNode?.col ?? 0, enemiesDefeatedRun);
            }, 650);
            return;
          }

          // After last enemy acts, start next player turn
          if (idx === runningEnemies.length - 1) {
            schedule(() => {
              if (combatEndedRef.current) return;
              // Decay player debuffs & reset block
              setHeroBlock(0);
              setHeroStatus((prev) => ({
                ...prev,
                vulnerable: Math.max(0, prev.vulnerable - 1),
                weak: Math.max(0, prev.weak - 1),
              }));
              setTurn((t) => t + 1);
              setEnergy(maxEnergy);
              setFirstAttackUsedThisTurn(false);

              const drawn = drawCardsFromPiles(5, drawPile, newDiscard, []);
              setDrawPile(drawn.draw);
              setDiscardPile(drawn.discard);
              setHand(drawn.hand);
              setEnemyTurnActive(false);
              sound.cardDraw();
            }, 340);
          }
        }, 380 + idx * 460);
      });
    }, 260);
  }, [
    currentNode,
    discardPile,
    drawCardsFromPiles,
    drawPile,
    enemies,
    enemiesDefeatedRun,
    enemyTurnActive,
    finalizeRun,
    hand,
    handleCombatWon,
    heroBlock,
    heroStatus,
    hp,
    maxEnergy,
    schedule,
    screen,
    spawnFloating,
    spawnVfx,
  ]);

  // Keyboard shortcuts during combat (1-8 to play card, Space/E to end turn, Tab to cycle target)
  useEffect(() => {
    if (screen !== 'COMBAT' || deckModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key >= '1' && e.key <= '9') {
        const idx = parseInt(e.key, 10) - 1;
        const card = hand[idx];
        if (card) playCard(card);
      } else if (e.key === 'e' || e.key === 'E' || e.code === 'Space') {
        e.preventDefault();
        endPlayerTurn();
      } else if (e.key === 'Tab' && enemies.length > 1) {
        e.preventDefault();
        const currIdx = enemies.findIndex((en) => en.uid === selectedEnemyUid);
        const nextIdx = (currIdx + 1) % enemies.length;
        setSelectedEnemyUid(enemies[nextIdx].uid);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [deckModal, endPlayerTurn, enemies, hand, playCard, screen, selectedEnemyUid]);

  // Campfire actions
  const handleCampfireRest = () => {
    const amount = Math.round(maxHp * 0.32);
    setHp((prev) => Math.min(maxHp, prev + amount));
    sound.campfire();
    setScreen('MAP');
  };

  const handleCampfireUpgrade = (uid: string) => {
    setDeck((prev) => prev.map((c) => (c.uid === uid ? { ...c, upgraded: true } : c)));
    sound.upgrade();
    setScreen('MAP');
  };

  // Shop actions
  const removePrice = 50 + removeCount * 20;

  const handleBuyCard = (itemId: string) => {
    const item = shopCards.find((i) => i.id === itemId);
    if (!item || item.sold || gold < item.price) return;
    setGold((g) => g - item.price);
    setDeck((prev) => [...prev, createCardInstance(item.defId, false)]);
    setShopCards((prev) => prev.map((i) => (i.id === itemId ? { ...i, sold: true } : i)));
    sound.coin();
  };

  const handleBuyRelic = (itemId: string) => {
    const item = shopRelics.find((i) => i.id === itemId);
    if (!item || item.sold || gold < item.price) return;
    setGold((g) => g - item.price);
    setRelicIds((prev) => [...prev, item.relicId]);
    setShopRelics((prev) => prev.map((i) => (i.id === itemId ? { ...i, sold: true } : i)));
    sound.upgrade();
  };

  const handleRemoveCard = (uid: string) => {
    if (gold < removePrice || shopRemovedThisVisit) return;
    setGold((g) => g - removePrice);
    setDeck((prev) => prev.filter((c) => c.uid !== uid));
    setRemoveCount((c) => c + 1);
    setShopRemovedThisVisit(true);
    sound.click();
  };

  // Reward actions
  const handleClaimGold = () => {
    if (!reward || reward.goldClaimed) return;
    setGold((g) => g + reward.gold);
    setReward({ ...reward, goldClaimed: true });
    sound.coin();
  };

  const handleClaimRelic = () => {
    if (!reward || !reward.relicId || reward.relicClaimed) return;
    setRelicIds((prev) => [...prev, reward.relicId!]);
    setReward({ ...reward, relicClaimed: true });
    sound.upgrade();
  };

  const handlePickRewardCard = (defId: string) => {
    if (!reward || reward.cardClaimed) return;
    setDeck((prev) => [...prev, createCardInstance(defId, false)]);
    setReward({ ...reward, cardClaimed: true });
    sound.cardDraw();
  };

  const handleContinueFromReward = () => {
    sound.click();
    setReward(null);
    setScreen('MAP');
  };

  const currentFloorNum = currentNode ? currentNode.col + 1 : 0;
  const runScore =
    (currentFloorNum || 1) * 80 +
    enemiesDefeatedRun * 35 +
    (screen === 'VICTORY' ? 400 : 0) +
    relicIds.length * 60;

  return (
    <div className="min-h-screen flex flex-col bg-[#110e0c] text-[#f2e8d9]">
      {/* === TITLE SCREEN === */}
      {screen === 'TITLE_MENU' && (
        <main className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden px-4 py-10">
          {/* Generated Pixel Art Dungeon Backdrop */}
          <div className="absolute inset-0">
            <img
              src={TITLE_BACKDROP}
              alt="Entrada da Cripta de Cinzas"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover pixelated opacity-55"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#110e0c] via-[#110e0c]/75 to-[#110e0c]/60" />
          </div>

          {/* Mute Toggle */}
          <button
            type="button"
            onClick={toggleMute}
            aria-label={stats.muted ? 'Ativar áudio' : 'Silenciar áudio'}
            className="pixel-btn absolute top-4 right-4 z-20 p-2 bg-[#231d18] text-[#f2e8d9] cursor-pointer"
          >
            {stats.muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          <div className="relative z-10 w-full max-w-[920px] flex flex-col items-center gap-7">
            {/* Title Lockup */}
            <div className="text-center flex flex-col items-center gap-2">
              <h1 className="font-pixel text-5xl sm:text-7xl font-bold text-[#ffe6ad] tracking-tight drop-shadow-[0_4px_0_#0b0807] text-balance">
                Cripta de Cinzas
              </h1>
              <p className="text-sm sm:text-base text-[#d5c7b2] max-w-xl">
                Roguelike tático em pixel art com progressão baseada em cartas. Escolha seu herói, domine relíquias e derrote o Rei das Cinzas.
              </p>
              {stats.totalRuns > 0 && (
                <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs text-[#b8a996] mt-1 tabular-nums">
                  <span>Tentativas: {stats.totalRuns}</span>
                  <span aria-hidden="true">·</span>
                  <span>Vitórias: {stats.wins}</span>
                  <span aria-hidden="true">·</span>
                  <span>Melhor Andar: {stats.bestFloor}/{TOTAL_MAP_COLS}</span>
                  <span aria-hidden="true">·</span>
                  <span>Recorde: {stats.bestScore}</span>
                </div>
              )}
            </div>

            {/* Hero Class Selection */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full">
              {HERO_CLASSES.map((cls) => {
                const active = cls.id === selectedClassId;
                const starterRelic = RELICS[cls.starterRelicId];
                return (
                  <button
                    key={cls.id}
                    type="button"
                    onClick={() => {
                      sound.click();
                      setSelectedClassId(cls.id);
                    }}
                    className={[
                      'pixel-box p-4 text-left flex flex-col gap-3 transition-transform duration-150 cursor-pointer',
                      active
                        ? 'bg-[#2a221b] border-[#f5b038] -translate-y-1 shadow-[0_0_0_2px_rgba(245,176,56,0.45),0_6px_0_rgba(0,0,0,0.65)]'
                        : 'bg-[#1b1612]/95 hover:bg-[#241d17]',
                    ].join(' ')}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-16 h-16 bg-[#120e0b] border-2 border-[#0b0807] flex items-center justify-center shrink-0">
                        <PixelSprite spriteKey={cls.spriteKey} scale={3.1} alt={cls.name} />
                      </div>
                      <div className="min-w-0">
                        <div className="font-pixel text-xl text-[#f5e6cf] leading-tight">
                          {cls.name}
                        </div>
                        <div className="text-xs text-[#a69885]">{cls.title}</div>
                        <div className="flex items-center gap-2 text-xs text-[#cbb89d] mt-1 tabular-nums">
                          <span>{cls.maxHp} Vida</span>
                          <span aria-hidden="true">·</span>
                          <span>{cls.energy} Energia</span>
                        </div>
                      </div>
                    </div>

                    <p className="text-xs text-[#cbb89d] leading-relaxed">
                      {cls.description}
                    </p>

                    {starterRelic && (
                      <div className="mt-auto pt-2 border-t border-[#3a3027] flex items-center gap-2.5 text-xs">
                        <PixelSprite
                          spriteKey={starterRelic.icon}
                          scale={2}
                          alt={starterRelic.name}
                        />
                        <div className="min-w-0">
                          <div className="font-pixel text-[#f5b038] truncate">
                            {starterRelic.name}
                          </div>
                          <div className="text-[11px] text-[#a69885] leading-snug">
                            {starterRelic.description}
                          </div>
                        </div>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Primary Start CTA */}
            <button
              type="button"
              onClick={startNewRun}
              className="pixel-btn px-10 py-3.5 bg-[#e59a2a] text-[#171109] font-pixel text-xl font-bold tracking-wide cursor-pointer"
            >
              Iniciar Jornada
            </button>
          </div>
        </main>
      )}

      {/* === ACTIVE RUN SHELL === */}
      {screen !== 'TITLE_MENU' && (
        <>
          {/* Clean Top HUD Bar */}
          <header className="sticky top-0 z-30 w-full bg-[#191411] border-b-2 border-[#0b0807] px-4 py-2.5">
            <div className="max-w-[1120px] mx-auto flex flex-wrap items-center justify-between gap-4">
              {/* Brand */}
              <button
                type="button"
                onClick={() => {
                  clearAllTimers();
                  setScreen('TITLE_MENU');
                }}
                className="font-pixel text-lg sm:text-xl text-[#ffe6ad] whitespace-nowrap shrink-0 cursor-pointer hover:text-[#f5b038] transition-colors"
              >
                Cripta de Cinzas
              </button>

              {/* Core Run Stats (unboxed with separators) */}
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm font-pixel tabular-nums">
                <span className="inline-flex items-center gap-1.5 text-[#78db98]">
                  <Heart className="w-4 h-4" />
                  {hp}/{maxHp}
                </span>
                <span className="inline-flex items-center gap-1.5 text-[#f5b038]">
                  <Coins className="w-4 h-4" />
                  {gold}
                </span>
                <span className="text-[#cbb89d]">
                  Sala {Math.max(1, currentFloorNum)}/{TOTAL_MAP_COLS}
                </span>
              </div>

              {/* Relics Strip + Controls */}
              <div className="flex items-center gap-2 shrink-0">
                <div className="hidden sm:flex items-center gap-1 relative mr-2">
                  {relicIds.map((rid) => {
                    const r = RELICS[rid];
                    if (!r) return null;
                    return (
                      <div
                        key={rid}
                        onMouseEnter={() => setHoveredRelicId(rid)}
                        onMouseLeave={() => setHoveredRelicId(null)}
                        className="relative p-1 bg-[#120e0b] border border-[#4a3d31] hover:border-[#f5b038]"
                      >
                        <PixelSprite spriteKey={r.icon} scale={2} alt={r.name} />
                        {hoveredRelicId === rid && (
                          <div className="absolute right-0 top-full mt-2 w-56 p-2.5 z-50 pixel-box bg-[#1b1612] text-left pointer-events-none">
                            <div className="font-pixel text-xs text-[#f5b038]">{r.name}</div>
                            <div className="text-[11px] text-[#cbb89d] mt-0.5 leading-snug">
                              {r.description}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setDeckModal({ title: 'Seu Baralho', cards: deck })
                  }
                  className="pixel-btn px-3 py-1.5 bg-[#2a221c] text-xs font-pixel text-[#f2e8d9] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Layers className="w-3.5 h-3.5" />
                  Baralho ({deck.length})
                </button>

                <button
                  type="button"
                  onClick={toggleMute}
                  aria-label={stats.muted ? 'Ativar áudio' : 'Silenciar áudio'}
                  className="pixel-btn p-1.5 bg-[#2a221c] text-[#f2e8d9] cursor-pointer"
                >
                  {stats.muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </header>

          {/* Main Active View */}
          <main className="flex-1 flex flex-col justify-start py-4 px-3 sm:px-4">
            {screen === 'MAP' && (
              <DungeonMapView
                nodes={mapNodes}
                currentNodeId={currentNodeId}
                onSelectNode={handleSelectNode}
              />
            )}

            {screen === 'COMBAT' && (
              <div className="w-full max-w-[1120px] mx-auto flex flex-col gap-4">
                <BattleArena
                  theme={floorTheme}
                  heroSpriteKey={heroClass.spriteKey}
                  heroName={heroClass.name}
                  heroHp={hp}
                  heroMaxHp={maxHp}
                  heroBlock={heroBlock}
                  heroStatus={heroStatus}
                  heroLunge={heroLunge}
                  heroHitFlash={heroHitFlash}
                  enemies={enemies}
                  selectedEnemyUid={selectedEnemyUid}
                  onSelectEnemy={(uid) => {
                    sound.cardHover();
                    setSelectedEnemyUid(uid);
                  }}
                  floatingNumbers={floatingNumbers}
                  vfxBursts={vfxBursts}
                  shakeUntil={shakeUntil}
                  enemyTurnActive={enemyTurnActive}
                />

                {/* Combat Controls Row: Energy · Piles · End Turn */}
                <div className="max-w-[1060px] w-full mx-auto flex flex-wrap items-center justify-between gap-3 px-1">
                  <div className="flex items-center gap-3">
                    {/* Energy Orb */}
                    <div className="pixel-box px-3.5 py-2 bg-[#2a2013] border-[#e59a2a] flex items-center gap-2">
                      <Zap className="w-5 h-5 text-[#ffe066]" />
                      <span className="font-pixel text-lg text-[#ffe066] tabular-nums">
                        {energy}/{maxEnergy}
                      </span>
                      <span className="text-xs text-[#cbb89d]">Energia</span>
                    </div>

                    {heroBlock > 0 && (
                      <div className="hidden sm:flex items-center gap-1 text-xs font-pixel text-[#7db8f5] tabular-nums">
                        <Shield className="w-4 h-4" />
                        Escudo {heroBlock}
                      </div>
                    )}

                    <span className="text-xs text-[#a69885] font-pixel">
                      Turno {turn}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setDeckModal({ title: 'Pilha de Compra', cards: drawPile })
                      }
                      className="pixel-btn px-3 py-1.5 bg-[#231d18] text-xs font-pixel text-[#cbb89d] cursor-pointer tabular-nums whitespace-nowrap"
                    >
                      Compra: {drawPile.length}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setDeckModal({ title: 'Pilha de Descarte', cards: discardPile })
                      }
                      className="pixel-btn px-3 py-1.5 bg-[#231d18] text-xs font-pixel text-[#cbb89d] cursor-pointer tabular-nums whitespace-nowrap"
                    >
                      Descarte: {discardPile.length}
                    </button>
                    <button
                      type="button"
                      disabled={enemyTurnActive}
                      onClick={endPlayerTurn}
                      className="pixel-btn px-5 py-2 bg-[#c8372d] text-[#fff4f2] font-pixel text-sm font-bold cursor-pointer whitespace-nowrap"
                    >
                      Encerrar Turno
                    </button>
                  </div>
                </div>

                {/* Player Hand */}
                <div className="w-full max-w-[1120px] mx-auto pt-2 pb-4 px-2">
                  <div className="flex flex-wrap justify-center gap-3 sm:gap-3.5 items-end min-h-[224px]">
                    {hand.map((card, index) => {
                      const def = CARDS[card.defId];
                      if (!def) return null;
                      const cost = getCardEffectiveCost(def, card.upgraded);
                      const canPlay = !enemyTurnActive && energy >= cost;
                      return (
                        <CardView
                          key={card.uid}
                          defId={card.defId}
                          upgraded={card.upgraded}
                          canPlay={canPlay}
                          shortcut={index < 9 ? index + 1 : undefined}
                          heroStrength={heroStatus.strength}
                          heroWeak={heroStatus.weak}
                          heroBlock={heroBlock}
                          relicBonusFirstAttack={
                            !firstAttackUsedThisTurn && hasRelic('lamina_serrilhada') ? 3 : 0
                          }
                          onHover={() => {
                            if (canPlay) sound.cardHover();
                          }}
                          onClick={() => playCard(card)}
                        />
                      );
                    })}
                    {hand.length === 0 && !enemyTurnActive && (
                      <p className="text-sm text-[#a69885] self-center font-pixel">
                        Sem cartas na mão — encerre o turno para comprar novas cartas.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {screen === 'CAMPFIRE' && (
              <CampfireView
                hp={hp}
                maxHp={maxHp}
                deck={deck}
                onRest={handleCampfireRest}
                onUpgradeCard={handleCampfireUpgrade}
              />
            )}

            {screen === 'SHOP' && (
              <ShopView
                gold={gold}
                cardsForSale={shopCards}
                relicsForSale={shopRelics}
                removePrice={removePrice}
                removedThisVisit={shopRemovedThisVisit}
                deck={deck}
                onBuyCard={handleBuyCard}
                onBuyRelic={handleBuyRelic}
                onRemoveCard={handleRemoveCard}
                onLeave={() => {
                  sound.click();
                  setScreen('MAP');
                }}
              />
            )}

            {screen === 'REWARD' && reward && (
              <RewardView
                reward={reward}
                onClaimGold={handleClaimGold}
                onClaimRelic={handleClaimRelic}
                onPickCard={handlePickRewardCard}
                onContinue={handleContinueFromReward}
              />
            )}

            {(screen === 'VICTORY' || screen === 'GAME_OVER') && (
              <div className="w-full max-w-[600px] mx-auto px-4 py-12 flex flex-col items-center gap-6 text-center animate-pop-in">
                <div className="pixel-box p-6 w-full bg-[#1b1612] flex flex-col items-center gap-4">
                  <PixelSprite
                    spriteKey={
                      screen === 'VICTORY' ? 'node_chefe' : heroClass.spriteKey
                    }
                    scale={4.5}
                    alt={screen === 'VICTORY' ? 'Vitória' : 'Derrota'}
                  />
                  <h2
                    className={`font-pixel text-4xl font-bold ${
                      screen === 'VICTORY' ? 'text-[#ffe066]' : 'text-[#f06e60]'
                    }`}
                  >
                    {screen === 'VICTORY' ? 'Cripta Purificada!' : 'Você Tombou'}
                  </h2>
                  <p className="text-sm text-[#cbb89d] max-w-md">
                    {screen === 'VICTORY'
                      ? 'O Rei das Cinzas foi reduzido a pó. Sua lenda ecoará pelas catacumbas.'
                      : 'As sombras da cripta reclamaram mais uma alma. Tente uma nova combinação de cartas e relíquias.'}
                  </p>

                  <div className="w-full grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-[#3a3027] font-pixel tabular-nums">
                    <div>
                      <div className="text-xs text-[#a69885]">Andar</div>
                      <div className="text-xl text-[#f2e8d9]">
                        {Math.max(1, currentFloorNum)}/{TOTAL_MAP_COLS}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-[#a69885]">Inimigos</div>
                      <div className="text-xl text-[#f2e8d9]">{enemiesDefeatedRun}</div>
                    </div>
                    <div>
                      <div className="text-xs text-[#a69885]">Relíquias</div>
                      <div className="text-xl text-[#f5b038]">{relicIds.length}</div>
                    </div>
                    <div>
                      <div className="text-xs text-[#a69885]">Pontuação</div>
                      <div className="text-xl text-[#78db98]">{runScore}</div>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={startNewRun}
                    className="pixel-btn px-7 py-3 bg-[#e59a2a] text-[#171109] font-pixel text-base font-bold inline-flex items-center gap-2 cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                    Jogar Novamente
                  </button>
                  <button
                    type="button"
                    onClick={() => setScreen('TITLE_MENU')}
                    className="pixel-btn px-6 py-3 bg-[#2e261f] text-[#f2e8d9] font-pixel text-base cursor-pointer"
                  >
                    Menu Principal
                  </button>
                </div>
              </div>
            )}
          </main>
        </>
      )}

      {/* Deck / Pile Modal */}
      {deckModal && (
        <DeckModal
          title={deckModal.title}
          cards={deckModal.cards}
          onClose={() => setDeckModal(null)}
        />
      )}
    </div>
  );
}
