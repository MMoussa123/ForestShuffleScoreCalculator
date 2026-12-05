import { CARD_ART, SHEETS, type Crop } from '../data/cardArt';

interface Props {
  name?: string;
  crop?: Crop;
  className?: string;
}

/** Shows one card by cropping its cell from a card sheet (SVG viewBox = "contain" fit). */
export function CardArt({ name, crop, className }: Props) {
  const c = crop ?? (name ? CARD_ART[name] : undefined);
  if (!c) {
    return (
      <div className={`card-art card-art--missing ${className ?? ''}`} role="img" aria-label={name}>
        <span>{name}</span>
      </div>
    );
  }
  const sheet = SHEETS[c.sheet];
  return (
    <svg
      className={`card-art ${className ?? ''}`}
      viewBox={`${c.x} ${c.y} ${c.w} ${c.h}`}
      preserveAspectRatio="xMidYMid meet"
      role="img"
      aria-label={name}
    >
      {/* Inner viewport clips neighbouring cards that would show in the letterbox. */}
      <svg x={c.x} y={c.y} width={c.w} height={c.h} viewBox={`${c.x} ${c.y} ${c.w} ${c.h}`}>
        <image href={sheet.url} width={sheet.width} height={sheet.height} />
      </svg>
    </svg>
  );
}
