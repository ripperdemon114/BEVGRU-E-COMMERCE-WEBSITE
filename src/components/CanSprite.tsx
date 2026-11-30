import { FLAVOURS, type FlavourSpec } from '../data/flavours';

interface CanSpriteProps {
  flavourId: FlavourSpec['id'];
  itemIndex?: 0 | 1 | 2 | 3;
  heightPx: number;
  className?: string;
}

export function CanSprite({
  flavourId,
  itemIndex = 0,
  heightPx,
  className = '',
}: CanSpriteProps) {
  const flavour = FLAVOURS.find((f) => f.id === flavourId) ?? FLAVOURS[0];
  const box = flavour.boxes[itemIndex];
  const scale = heightPx / box.h;
  const widthPx = box.w * scale;
  const sheetPx = 2048 * scale;

  if (itemIndex === 0) {
    return (
      <div
        className={`shrink-0 bg-no-repeat ${className}`}
        style={{
          width: `${widthPx}px`,
          height: `${heightPx}px`,
          backgroundImage: `url(${flavour.canUrl})`,
          backgroundSize: '100% 100%',
        }}
        aria-hidden="true"
      />
    );
  }

  return (
    <div
      className={`shrink-0 bg-no-repeat ${className}`}
      style={{
        width: `${widthPx}px`,
        height: `${heightPx}px`,
        backgroundImage: `url(${flavour.sheetUrl})`,
        backgroundSize: `${sheetPx}px ${sheetPx}px`,
        backgroundPosition: `${-box.x * scale}px ${-box.y * scale}px`,
      }}
      aria-hidden="true"
    />
  );
}
