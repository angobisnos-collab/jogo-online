import { useEffect, useRef } from 'react';
import { getSpriteCanvas, getSpriteDimensions } from '../game/pixelArt';

interface PixelSpriteProps {
  spriteKey: string;
  scale?: number;
  className?: string;
  alt?: string;
  flashWhite?: boolean;
}

export function PixelSprite({
  spriteKey,
  scale = 3,
  className = '',
  alt = '',
  flashWhite = false,
}: PixelSpriteProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dims = getSpriteDimensions(spriteKey);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const sprite = getSpriteCanvas(spriteKey, flashWhite);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (!sprite) return;

    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(sprite, 0, 0, canvas.width, canvas.height);
  }, [spriteKey, flashWhite, scale]);

  return (
    <canvas
      ref={canvasRef}
      width={dims.w}
      height={dims.h}
      style={{
        width: `${dims.w * scale}px`,
        height: `${dims.h * scale}px`,
      }}
      aria-label={alt || spriteKey}
      className={`pixelated shrink-0 select-none ${className}`}
    />
  );
}
