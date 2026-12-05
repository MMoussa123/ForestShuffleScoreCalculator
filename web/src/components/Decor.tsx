// Silly floating forest confetti in the background.
const BITS = ['🍃', '🍂', '🌰', '🍄', '🌿', '🦋', '🍁', '🐾', '🌼', '🍃', '🪺', '🐌'];

export function Decor() {
  return (
    <div className="decor" aria-hidden>
      {BITS.map((b, i) => (
        <span
          key={i}
          className="decor__bit"
          style={{
            left: `${(i * 83) % 100}%`,
            animationDelay: `${-i * 2.3}s`,
            animationDuration: `${16 + ((i * 7) % 11)}s`,
            fontSize: `${18 + ((i * 5) % 16)}px`,
          }}
        >
          {b}
        </span>
      ))}
    </div>
  );
}
