import { useEffect, useRef } from 'react';
import { Flame, Shield, Skull, Sword, Sparkles } from 'lucide-react';
import { FloorTheme } from '../game/data';
import { computeDamage } from '../game/engine';
import { getSpriteCanvas, getSpriteDimensions } from '../game/pixelArt';
import {
  EnemyInstance,
  FloatingNumber,
  StatusEffects,
  VfxBurst,
} from '../game/types';

interface BattleArenaProps {
  theme: FloorTheme;
  heroSpriteKey: string;
  heroName: string;
  heroHp: number;
  heroMaxHp: number;
  heroBlock: number;
  heroStatus: StatusEffects;
  heroLunge: number; // timestamp trigger
  heroHitFlash: number; // timestamp trigger
  enemies: EnemyInstance[];
  selectedEnemyUid: string | null;
  onSelectEnemy: (uid: string) => void;
  floatingNumbers: FloatingNumber[];
  vfxBursts: VfxBurst[];
  shakeUntil: number;
  enemyTurnActive: boolean;
}

interface DustMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  color: string;
}

// Compute horizontal slot % for 1, 2, or 3 enemies
function getEnemySlotPercent(index: number, total: number): number {
  if (total === 1) return 72;
  if (total === 2) return index === 0 ? 62 : 82;
  return index === 0 ? 55 : index === 1 ? 72 : 88;
}

export function BattleArena({
  theme,
  heroSpriteKey,
  heroName,
  heroHp,
  heroMaxHp,
  heroBlock,
  heroStatus,
  heroLunge,
  heroHitFlash,
  enemies,
  selectedEnemyUid,
  onSelectEnemy,
  floatingNumbers,
  vfxBursts,
  shakeUntil,
  enemyTurnActive,
}: BattleArenaProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dustRef = useRef<DustMote[]>([]);

  // Store latest props in ref for smooth 60fps canvas animation loop
  const stateRef = useRef({
    theme,
    heroSpriteKey,
    heroBlock,
    heroLunge,
    heroHitFlash,
    enemies,
    selectedEnemyUid,
    vfxBursts,
    shakeUntil,
  });
  stateRef.current = {
    theme,
    heroSpriteKey,
    heroBlock,
    heroLunge,
    heroHitFlash,
    enemies,
    selectedEnemyUid,
    vfxBursts,
    shakeUntil,
  };

  useEffect(() => {
    // Initialize ambient floating embers/dust in logical pixel coordinates (480x210)
    const motes: DustMote[] = [];
    for (let i = 0; i < 28; i++) {
      const isEmber = i % 3 === 0;
      motes.push({
        x: Math.random() * 480,
        y: Math.random() * 195,
        vx: (Math.random() - 0.5) * 0.25,
        vy: isEmber ? -0.18 - Math.random() * 0.22 : -0.04 - Math.random() * 0.08,
        size: isEmber ? 2 : 1,
        alpha: isEmber ? 0.85 : 0.35,
        color: isEmber ? (Math.random() < 0.5 ? '#ffbe4a' : '#ff7b33') : '#cbb89d',
      });
    }
    dustRef.current = motes;
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const W = 480;
    const H = 200;
    const FLOOR_Y = 148;

    const render = (time: number) => {
      const s = stateRef.current;
      const t = time * 0.001;
      const now = Date.now();

      ctx.imageSmoothingEnabled = false;

      // Screen shake on heavy impact
      let sx = 0;
      let sy = 0;
      if (now < s.shakeUntil) {
        const power = Math.min(1, (s.shakeUntil - now) / 220) * 4;
        sx = Math.round((Math.random() - 0.5) * 2 * power);
        sy = Math.round((Math.random() - 0.5) * 2 * power);
      }

      ctx.save();
      ctx.translate(sx, sy);

      // 1. Background stone wall
      ctx.fillStyle = s.theme.wallTop;
      ctx.fillRect(0, 0, W, FLOOR_Y);

      const wallGrad = ctx.createLinearGradient(0, 0, 0, FLOOR_Y);
      wallGrad.addColorStop(0, s.theme.wallTop);
      wallGrad.addColorStop(1, s.theme.wallMid);
      ctx.fillStyle = wallGrad;
      ctx.fillRect(0, 0, W, FLOOR_Y);

      // Pixel brick pattern
      const bw = 24;
      const bh = 12;
      for (let row = 0; row < 12; row++) {
        const y = row * bh + 4;
        if (y >= FLOOR_Y) break;
        const offset = row % 2 === 0 ? 0 : bw / 2;
        for (let x = -bw; x < W + bw; x += bw) {
          const hash = ((x * 37 + row * 17) & 255) / 255;
          if (hash > 0.62) {
            ctx.fillStyle = s.theme.brickLight;
            ctx.fillRect(x + offset + 1, y + 1, bw - 2, bh - 2);
          } else if (hash < 0.28) {
            ctx.fillStyle = s.theme.brickDark;
            ctx.fillRect(x + offset + 1, y + 1, bw - 2, bh - 2);
          }
          // Subtle mortar lines
          ctx.fillStyle = 'rgba(0,0,0,0.32)';
          ctx.fillRect(x + offset, y, bw, 1);
          ctx.fillRect(x + offset, y, 1, bh);
        }
      }

      // Stone arches & background pillars
      const pillarPositions = [42, 168, 312, 438];
      for (const px of pillarPositions) {
        ctx.fillStyle = '#0d0a08';
        ctx.fillRect(px - 11, 0, 22, FLOOR_Y + 4);
        ctx.fillStyle = s.theme.pillarColor;
        ctx.fillRect(px - 9, 0, 18, FLOOR_Y + 2);
        // Left highlight & right shadow
        ctx.fillStyle = 'rgba(255,235,205,0.09)';
        ctx.fillRect(px - 9, 0, 3, FLOOR_Y);
        ctx.fillStyle = 'rgba(0,0,0,0.35)';
        ctx.fillRect(px + 5, 0, 4, FLOOR_Y);
        // Base plinth
        ctx.fillStyle = s.theme.brickLight;
        ctx.fillRect(px - 12, FLOOR_Y - 8, 24, 8);
        ctx.fillStyle = '#0b0807';
        ctx.fillRect(px - 12, FLOOR_Y - 9, 24, 1);

        // Hanging moss vines / chains
        if (px === 42 || px === 438) {
          ctx.fillStyle = s.theme.mossColor;
          ctx.fillRect(px - 8, 12, 3, 28);
          ctx.fillRect(px - 5, 16, 2, 18);
          ctx.fillRect(px + 4, 24, 3, 22);
        }
      }

      // Wall torches with dynamic flickering glow
      const torchXs = [105, 240, 375];
      for (let i = 0; i < torchXs.length; i++) {
        const tx = torchXs[i];
        const ty = 66;
        const flicker = Math.sin(t * 9 + i * 2.1) * 0.12 + Math.cos(t * 15 + i * 1.4) * 0.08;
        const radius = 58 + flicker * 26;

        const glow = ctx.createRadialGradient(tx, ty - 6, 3, tx, ty - 6, radius);
        glow.addColorStop(0, 'rgba(255, 198, 76, 0.42)');
        glow.addColorStop(0.35, s.theme.torchGlow);
        glow.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(tx, ty - 6, radius, 0, Math.PI * 2);
        ctx.fill();

        // Iron sconce
        ctx.fillStyle = '#120e0b';
        ctx.fillRect(tx - 3, ty, 6, 12);
        ctx.fillStyle = '#5c4e43';
        ctx.fillRect(tx - 2, ty + 1, 4, 9);
        ctx.fillStyle = '#3b3028';
        ctx.fillRect(tx - 4, ty, 8, 3);

        // Pixel flame
        const fh = Math.round(7 + flicker * 8);
        ctx.fillStyle = '#d9531e';
        ctx.fillRect(tx - 3, ty - fh, 6, fh);
        ctx.fillStyle = '#f5a623';
        ctx.fillRect(tx - 2, ty - fh + 2, 4, Math.max(2, fh - 2));
        ctx.fillStyle = '#fff19c';
        ctx.fillRect(tx - 1, ty - 4, 2, 3);
      }

      // 2. Floor flagstones with subtle perspective
      ctx.fillStyle = '#0a0807';
      ctx.fillRect(0, FLOOR_Y - 2, W, 3);
      ctx.fillStyle = s.theme.floorTop;
      ctx.fillRect(0, FLOOR_Y, W, 18);
      ctx.fillStyle = s.theme.floorDark;
      ctx.fillRect(0, FLOOR_Y + 18, W, H - FLOOR_Y - 18);

      // Horizontal floor tile seams
      for (let fy = FLOOR_Y; fy < H; fy += 12) {
        ctx.fillStyle = 'rgba(0,0,0,0.34)';
        ctx.fillRect(0, fy, W, 1);
      }
      // Vertical staggered flagstone cracks
      for (let row = 0; row < 5; row++) {
        const y = FLOOR_Y + row * 12;
        const step = 32 + row * 4;
        const off = row % 2 === 0 ? 0 : step / 2;
        for (let x = -step; x < W + step; x += step) {
          ctx.fillStyle = 'rgba(0,0,0,0.28)';
          ctx.fillRect(x + off, y, 2, 12);
          if (((x + row * 13) & 7) === 0) {
            ctx.fillStyle = s.theme.mossColor;
            ctx.fillRect(x + off + 3, y + 1, 5, 2);
          }
        }
      }

      // Ambient floor tint
      ctx.fillStyle = s.theme.ambientTint;
      ctx.fillRect(0, 0, W, H);

      // 3. Draw Hero sprite
      const heroX = 110;
      const heroBaseY = FLOOR_Y + 26;
      const lungeProgress = Math.max(0, 1 - (now - s.heroLunge) / 220);
      const lungeOffset = lungeProgress > 0 ? Math.sin(lungeProgress * Math.PI) * 32 : 0;
      const heroBob = Math.round(Math.sin(t * 2.8) * 1.5);
      const heroIsFlashing = now < s.heroHitFlash;

      // Ground shadow
      ctx.fillStyle = 'rgba(0,0,0,0.52)';
      ctx.fillRect(heroX - 18 + Math.round(lungeOffset * 0.5), heroBaseY - 4, 38, 7);

      // Hero shield aura when block > 0
      if (s.heroBlock > 0) {
        ctx.strokeStyle = 'rgba(90, 175, 245, 0.55)';
        ctx.lineWidth = 2;
        ctx.strokeRect(heroX - 24 + lungeOffset, heroBaseY - 56, 48, 54);
      }

      const heroSprite = getSpriteCanvas(s.heroSpriteKey, heroIsFlashing);
      if (heroSprite) {
        const dims = getSpriteDimensions(s.heroSpriteKey);
        const scale = 3;
        const dw = dims.w * scale;
        const dh = dims.h * scale;
        ctx.drawImage(
          heroSprite,
          Math.round(heroX - dw / 2 + lungeOffset),
          Math.round(heroBaseY - dh + heroBob),
          dw,
          dh
        );
      }

      // 4. Draw Enemies
      const totalEnemies = s.enemies.length;
      s.enemies.forEach((enemy, idx) => {
        const slotPct = getEnemySlotPercent(idx, totalEnemies);
        const ex = Math.round((slotPct / 100) * W);
        const ey = FLOOR_Y + 26;
        const scale =
          enemy.size === 'xl' ? 3.5 : enemy.size === 'lg' ? 3.2 : enemy.size === 'md' ? 3 : 2.8;
        const dims = getSpriteDimensions(enemy.spriteKey);
        const dw = Math.round(dims.w * scale);
        const dh = Math.round(dims.h * scale);

        const isSelected = enemy.uid === s.selectedEnemyUid;
        const bob = Math.round(Math.sin(t * 2.5 + idx * 1.3) * 2);
        const eLungeProg = enemy.lunge ? Math.max(0, 1 - (now - enemy.lunge) / 230) : 0;
        const eLunge = eLungeProg > 0 ? -Math.sin(eLungeProg * Math.PI) * 30 : 0;
        const isFlash = enemy.hitFlash ? now < enemy.hitFlash : false;

        // Ground shadow
        ctx.fillStyle = 'rgba(0,0,0,0.52)';
        ctx.fillRect(ex - Math.round(dw * 0.38) + Math.round(eLunge * 0.5), ey - 4, Math.round(dw * 0.76), 7);

        // Selected target reticle (pixel brackets under feet)
        if (isSelected && totalEnemies > 0) {
          const pulse = Math.round(Math.sin(t * 7) * 2);
          ctx.fillStyle = '#ffe066';
          const rx = ex - Math.round(dw * 0.45) - pulse;
          const rw = Math.round(dw * 0.9) + pulse * 2;
          ctx.fillRect(rx, ey - 2, 7, 2);
          ctx.fillRect(rx, ey - 6, 2, 6);
          ctx.fillRect(rx + rw - 7, ey - 2, 7, 2);
          ctx.fillRect(rx + rw - 2, ey - 6, 2, 6);
        }

        const sprite = getSpriteCanvas(enemy.spriteKey, isFlash);
        if (sprite) {
          // Flip enemies horizontally to face the hero on the left
          ctx.save();
          ctx.translate(ex + Math.round(eLunge), ey + bob);
          ctx.scale(-1, 1);
          ctx.drawImage(sprite, Math.round(-dw / 2), -dh, dw, dh);
          ctx.restore();
        }
      });

      // 5. Pixel VFX Bursts (slashes, fire, shields, heal)
      for (const burst of s.vfxBursts) {
        const age = (now - burst.createdAt) / 360;
        if (age < 0 || age > 1) continue;

        let bx = heroX;
        let by = FLOOR_Y - 12;
        if (burst.target !== 'hero') {
          const eIdx = s.enemies.findIndex((e) => e.uid === burst.target);
          if (eIdx >= 0) {
            bx = Math.round((getEnemySlotPercent(eIdx, totalEnemies) / 100) * W);
            by = FLOOR_Y - 12;
          }
        }

        ctx.save();
        ctx.globalAlpha = 1 - age;

        if (burst.kind === 'slash' || burst.kind === 'heavy_slash') {
          const thick = burst.kind === 'heavy_slash' ? 6 : 3;
          const len = burst.kind === 'heavy_slash' ? 38 : 28;
          ctx.strokeStyle = burst.color || '#ffe066';
          ctx.lineWidth = thick;
          ctx.beginPath();
          ctx.moveTo(bx - len * 0.6, by - len * 0.6);
          ctx.lineTo(
            bx - len * 0.6 + len * 1.2 * Math.min(1, age * 2),
            by - len * 0.6 + len * 1.2 * Math.min(1, age * 2)
          );
          ctx.stroke();
        } else if (burst.kind === 'fire') {
          for (let i = 0; i < 10; i++) {
            const ang = (i / 10) * Math.PI * 2 + age * 2;
            const dist = 6 + age * 28;
            ctx.fillStyle = i % 2 === 0 ? '#ffe066' : '#f05a28';
            ctx.fillRect(
              Math.round(bx + Math.cos(ang) * dist) - 3,
              Math.round(by + Math.sin(ang) * dist - age * 14) - 3,
              6,
              6
            );
          }
        } else if (burst.kind === 'shield') {
          const r = 18 + age * 16;
          ctx.strokeStyle = '#7cd1f9';
          ctx.lineWidth = 3;
          ctx.strokeRect(Math.round(bx - r), Math.round(by - r), Math.round(r * 2), Math.round(r * 2));
        } else if (burst.kind === 'heal') {
          for (let i = 0; i < 7; i++) {
            const px = bx - 18 + i * 6;
            const py = by + 16 - age * 36 - (i % 3) * 8;
            ctx.fillStyle = '#8ce063';
            ctx.fillRect(px, py, 3, 7);
            ctx.fillRect(px - 2, py + 2, 7, 3);
          }
        } else {
          // Lightning / debuff sparks
          for (let i = 0; i < 8; i++) {
            const ang = (i / 8) * Math.PI * 2;
            const dist = 8 + age * 24;
            ctx.fillStyle = burst.color || '#ffe066';
            ctx.fillRect(
              Math.round(bx + Math.cos(ang) * dist) - 2,
              Math.round(by + Math.sin(ang) * dist) - 2,
              4,
              4
            );
          }
        }
        ctx.restore();
      }

      // 6. Floating dust & torch embers
      for (const m of dustRef.current) {
        m.x += m.vx;
        m.y += m.vy;
        if (m.y < -4) {
          m.y = H + 2;
          m.x = Math.random() * W;
        }
        if (m.x < -4) m.x = W + 2;
        if (m.x > W + 4) m.x = -2;
        ctx.fillStyle = m.color;
        ctx.globalAlpha = m.alpha * (0.6 + 0.4 * Math.sin(t * 3 + m.x));
        ctx.fillRect(Math.round(m.x), Math.round(m.y), m.size, m.size);
      }
      ctx.globalAlpha = 1;

      // Subtle dark edge vignette for grounded atmospheric framing
      const vig = ctx.createLinearGradient(0, 0, W, 0);
      vig.addColorStop(0, 'rgba(8,6,5,0.48)');
      vig.addColorStop(0.14, 'rgba(8,6,5,0)');
      vig.addColorStop(0.86, 'rgba(8,6,5,0)');
      vig.addColorStop(1, 'rgba(8,6,5,0.48)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, W, H);

      ctx.restore();

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const renderIntent = (enemy: EnemyInstance) => {
    const it = enemy.intent;
    const calcEnemyDmg = (base: number) =>
      computeDamage(base, enemy.status, heroStatus);

    if (it.type === 'attack') {
      const dmg = calcEnemyDmg(it.damage ?? 0);
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#3d1614] border border-[#a83228] font-pixel text-xs text-[#ffd5cf] tabular-nums">
          <Sword className="w-3.5 h-3.5 text-[#f06e60]" />
          {dmg}
        </span>
      );
    }
    if (it.type === 'multi_attack') {
      const dmg = calcEnemyDmg(it.damage ?? 0);
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#3d1614] border border-[#c94a28] font-pixel text-xs text-[#ffd5cf] tabular-nums">
          <Sword className="w-3.5 h-3.5 text-[#ff8a5b]" />
          {dmg}×{it.hits ?? 2}
        </span>
      );
    }
    if (it.type === 'attack_defend') {
      const dmg = calcEnemyDmg(it.damage ?? 0);
      return (
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-[#29202a] border border-[#785c4e] font-pixel text-xs text-[#f2e8d9] tabular-nums">
          <span className="inline-flex items-center gap-0.5 text-[#ff9b8f]">
            <Sword className="w-3 h-3" /> {dmg}
          </span>
          <span className="inline-flex items-center gap-0.5 text-[#7db8f5]">
            <Shield className="w-3 h-3" /> {it.block ?? 0}
          </span>
        </span>
      );
    }
    if (it.type === 'defend') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#172c47] border border-[#3b78c2] font-pixel text-xs text-[#cfe8ff] tabular-nums">
          <Shield className="w-3.5 h-3.5 text-[#7db8f5]" />+{it.block ?? 0}
        </span>
      );
    }
    if (it.type === 'burn') {
      const dmg = calcEnemyDmg(it.damage ?? 0);
      return (
        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-[#451d0e] border border-[#e67525] font-pixel text-xs text-[#ffe2c2] tabular-nums">
          <span className="inline-flex items-center gap-0.5">
            <Sword className="w-3 h-3 text-[#ff8a5b]" /> {dmg}
          </span>
          <span className="inline-flex items-center gap-0.5 text-[#ffbe4a]">
            <Flame className="w-3 h-3" /> {it.burn ?? 0}
          </span>
        </span>
      );
    }
    if (it.type === 'buff') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#332712] border border-[#c98a28] font-pixel text-xs text-[#ffe9b3] tabular-nums">
          <Sparkles className="w-3.5 h-3.5 text-[#f5b038]" />+{it.strength ?? 0} Força
        </span>
      );
    }
    // debuff
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#301e38] border border-[#8e5ab8] font-pixel text-xs text-[#e8d1fa] tabular-nums">
        <Skull className="w-3.5 h-3.5 text-[#c792f2]" />
        {it.damage ? `${calcEnemyDmg(it.damage)} · ` : ''}
        {it.vulnerable ? `Vuln ${it.vulnerable}` : `Fraq ${it.weak ?? 1}`}
      </span>
    );
  };

  const renderStatusList = (status: StatusEffects) => {
    const items: { label: string; cls: string }[] = [];
    if (status.strength > 0) items.push({ label: `Força +${status.strength}`, cls: 'text-[#ffbe4a]' });
    if (status.burn > 0) items.push({ label: `Queima ${status.burn}`, cls: 'text-[#ff7b33]' });
    if (status.vulnerable > 0) items.push({ label: `Vuln ${status.vulnerable}`, cls: 'text-[#f06e60]' });
    if (status.weak > 0) items.push({ label: `Fraq ${status.weak}`, cls: 'text-[#b8a9e8]' });
    if (items.length === 0) return null;
    return (
      <div className="flex flex-wrap justify-center gap-x-2 gap-y-0.5 mt-1 text-[11px] font-medium leading-none">
        {items.map((item) => (
          <span key={item.label} className={`${item.cls} tabular-nums`}>
            {item.label}
          </span>
        ))}
      </div>
    );
  };

  const heroPct = Math.max(0, Math.min(100, (heroHp / heroMaxHp) * 100));

  return (
    <div className="relative w-full max-w-[1060px] mx-auto pixel-box overflow-hidden bg-[#120e0b]">
      {/* Live Pixel Art Dungeon Canvas */}
      <div className="relative w-full aspect-[480/200] max-h-[340px]">
        <canvas
          ref={canvasRef}
          width={480}
          height={200}
          className="w-full h-full block pixelated"
        />

        {/* Room theme whisper label top-left */}
        <div className="pointer-events-none absolute top-2.5 left-3 flex items-center gap-2 text-xs text-[#cbb89d]/85 font-pixel">
          <span>{theme.name}</span>
          {enemyTurnActive && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-[#f5b038]">Turno Inimigo</span>
            </>
          )}
        </div>

        {/* Clickable Enemy Hitboxes + Overhead Intents */}
        {enemies.map((enemy, idx) => {
          const leftPct = getEnemySlotPercent(idx, enemies.length);
          const isSelected = enemy.uid === selectedEnemyUid;
          return (
            <button
              key={enemy.uid}
              type="button"
              onClick={() => onSelectEnemy(enemy.uid)}
              aria-label={`Selecionar ${enemy.name}`}
              style={{ left: `${leftPct}%` }}
              className="absolute top-[12%] bottom-[16%] w-[19%] min-w-[96px] -translate-x-1/2 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#ffe066] group"
            >
              {/* Intent floating cleanly above enemy */}
              <div className="absolute -top-1 left-1/2 -translate-x-1/2 whitespace-nowrap drop-shadow-[0_2px_2px_rgba(0,0,0,0.9)]">
                {renderIntent(enemy)}
              </div>
              {enemies.length > 1 && isSelected && (
                <div className="sr-only">Alvo selecionado</div>
              )}
            </button>
          );
        })}

        {/* Floating damage / block / status popups */}
        {floatingNumbers.map((fn) => {
          let leftPct = 23;
          if (fn.target !== 'hero') {
            const idx = enemies.findIndex((e) => e.uid === fn.target);
            if (idx >= 0) leftPct = getEnemySlotPercent(idx, enemies.length);
          }
          return (
            <div
              key={fn.id}
              style={{
                left: `calc(${leftPct}% + ${fn.offsetX}px)`,
                top: '44%',
                color: fn.color,
              }}
              className="pointer-events-none absolute z-20 font-pixel text-lg sm:text-xl font-bold drop-shadow-[0_2px_0_#000] animate-rise-fade tabular-nums whitespace-nowrap"
            >
              {fn.text}
            </div>
          );
        })}
      </div>

      {/* Crisp Integrated Combatant Health Strip below Canvas (zero sprite obstruction!) */}
      <div className="grid grid-cols-1 sm:grid-cols-[220px_1fr] gap-4 px-4 py-2.5 bg-[#191411] border-t-2 border-[#0b0807] items-start">
        {/* Hero Bar */}
        <div className="flex flex-col">
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="font-pixel text-[#f2e8d9]">{heroName}</span>
            <div className="flex items-center gap-2 font-pixel tabular-nums">
              {heroBlock > 0 && (
                <span className="inline-flex items-center gap-0.5 text-[#7db8f5]">
                  <Shield className="w-3.5 h-3.5" />
                  {heroBlock}
                </span>
              )}
              <span className="text-[#f2e8d9]">
                {heroHp}/{heroMaxHp}
              </span>
            </div>
          </div>
          <div className="h-3.5 bg-[#0e0a08] border-2 border-[#000] relative overflow-hidden">
            <div
              className="h-full bg-[#3ea364] transition-all duration-200 ease-out"
              style={{ width: `${heroPct}%` }}
            />
          </div>
          {renderStatusList(heroStatus)}
        </div>

        {/* Enemies Bars */}
        <div
          className="grid gap-3"
          style={{
            gridTemplateColumns: `repeat(${Math.max(1, enemies.length)}, minmax(0, 1fr))`,
          }}
        >
          {enemies.map((enemy) => {
            const pct = Math.max(0, Math.min(100, (enemy.hp / enemy.maxHp) * 100));
            const isSelected = enemy.uid === selectedEnemyUid;
            return (
              <button
                key={enemy.uid}
                type="button"
                onClick={() => onSelectEnemy(enemy.uid)}
                className={`text-left px-2 py-1 transition-colors cursor-pointer border ${
                  isSelected
                    ? 'bg-[#282019] border-[#e59a2a]'
                    : 'bg-[#14100d] border-[#2e261f] hover:border-[#594a3b]'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs mb-1">
                  <span className="font-pixel text-[#f2e8d9] truncate">
                    {enemy.name}
                    {enemy.isBoss ? ' (Chefe)' : enemy.isElite ? ' (Elite)' : ''}
                  </span>
                  <div className="flex items-center gap-1.5 font-pixel tabular-nums shrink-0">
                    {enemy.block > 0 && (
                      <span className="inline-flex items-center gap-0.5 text-[#7db8f5]">
                        <Shield className="w-3 h-3" />
                        {enemy.block}
                      </span>
                    )}
                    <span className="text-[#f2d0cb]">
                      {enemy.hp}/{enemy.maxHp}
                    </span>
                  </div>
                </div>
                <div className="h-3 bg-[#0e0a08] border border-[#000] overflow-hidden">
                  <div
                    className={`h-full transition-all duration-200 ease-out ${
                      enemy.isBoss
                        ? 'bg-[#e67525]'
                        : enemy.isElite
                          ? 'bg-[#b3446c]'
                          : 'bg-[#c8372d]'
                    }`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                {renderStatusList(enemy.status)}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
