import { useState } from 'react';
import { CardArt } from '../components/CardArt';
import { PlayerWheel } from '../components/PlayerWheel';
import { Stepper } from '../components/Stepper';
import { CAVE_ART } from '../data/cardArt';

const QUIPS = ['A solo stroll in the woods 🚶', 'A cozy duo 🦔🦔', 'Three is a herd 🦌', 'Squad of four 🐿️', 'Full forest party 🎉'];

export function HomeScreen({ onStart }: { onStart: () => void }) {
  return (
    <main className="screen screen--home">
      <div className="mascots" aria-hidden>
        <span className="bob">🦔</span>
        <span className="bob bob--2">🌳</span>
        <span className="bob bob--3">🦊</span>
      </div>
      <h1 className="title">
        Welcome to <span className="title__accent">Forest Shuffle</span> Score Calculator
      </h1>
      <p className="subtitle">Count acorns, not fingers. Let the hedgehog do the math! 🌰</p>
      <button className="btn btn--big btn--wiggle" onClick={onStart}>
        🌱 Start Scoring
      </button>
    </main>
  );
}

export function CountScreen({ onNext, onBack }: { onNext: (n: number) => void; onBack: () => void }) {
  const [count, setCount] = useState(2);
  return (
    <main className="screen">
      <h1 className="heading">How many players?</h1>
      <p className="subtitle">Spin the wheel and line up your number 🎡</p>
      <PlayerWheel values={[1, 2, 3, 4, 5]} value={count} onChange={setCount} />
      <p className="quip" key={count}>
        {QUIPS[count - 1]}
      </p>
      <div className="row">
        <button className="btn btn--ghost" onClick={onBack}>
          ← Home
        </button>
        <button className="btn" onClick={() => onNext(count)}>
          Next →
        </button>
      </div>
    </main>
  );
}

const ANIMALS = ['🦊', '🦔', '🐿️', '🦉', '🐸'];

export function NamesScreen({
  initial,
  onNext,
  onBack,
}: {
  initial: string[];
  onNext: (names: string[]) => void;
  onBack: () => void;
}) {
  const [names, setNames] = useState(initial);
  return (
    <main className="screen">
      <h1 className="heading">Who's playing?</h1>
      <p className="subtitle">Name your forest keepers (or leave blank for a boring default)</p>
      <form
        className="names"
        onSubmit={(e) => {
          e.preventDefault();
          onNext(names);
        }}
      >
        {names.map((n, i) => (
          <label key={i} className="names__row" style={{ animationDelay: `${i * 80}ms` }}>
            <span className="names__avatar" aria-hidden>
              {ANIMALS[i]}
            </span>
            <input
              className="text-input"
              value={n}
              maxLength={24}
              placeholder={`Player ${i + 1}`}
              aria-label={`Player ${i + 1} name`}
              autoFocus={i === 0}
              onChange={(e) => setNames(names.map((x, j) => (j === i ? e.target.value : x)))}
            />
          </label>
        ))}
        <div className="row">
          <button type="button" className="btn btn--ghost" onClick={onBack}>
            ← Back
          </button>
          <button type="submit" className="btn">
            Into the woods →
          </button>
        </div>
      </form>
    </main>
  );
}

export function TreeCountScreen({
  name,
  initial,
  onNext,
}: {
  name: string;
  initial: number;
  onNext: (n: number) => void;
}) {
  const [n, setN] = useState(initial);
  return (
    <main className="screen">
      <h1 className="heading">
        How many trees did <span className="hl">{name}</span> plant?
      </h1>
      <p className="subtitle">We'll make that many empty tree slots. You can add or remove slots later.</p>
      <div className="tree-count-visual" aria-hidden>
        {Array.from({ length: Math.min(n, 30) }, (_, i) => (
          <span key={i} className="pop" style={{ animationDelay: `${i * 30}ms` }}>
            🌳
          </span>
        ))}
        {n === 0 && <span className="muted">just grass 🌱</span>}
      </div>
      <Stepper value={n} onChange={setN} min={0} max={60} label="trees" />
      <button className="btn" onClick={() => onNext(n)}>
        Let's plant! 🌱
      </button>
    </main>
  );
}

export function CaveScreen({
  name,
  value,
  onChange,
  onBack,
  onNext,
  nextLabel,
}: {
  name: string;
  value: number;
  onChange: (n: number) => void;
  onBack: () => void;
  onNext: () => void;
  nextLabel: string;
}) {
  return (
    <main className="screen">
      <h1 className="heading">
        Peek into <span className="hl">{name}</span>'s cave 🕳️
      </h1>
      <p className="subtitle">How many cards are hiding in there? Each one is worth 1 point.</p>
      <div className="cave-card">
        <CardArt crop={CAVE_ART} name="Cave" />
      </div>
      <Stepper value={value} onChange={onChange} min={0} max={500} label="cave cards" />
      <div className="row">
        <button className="btn btn--ghost" onClick={onBack}>
          ← Back to forest
        </button>
        <button className="btn" onClick={onNext}>
          {nextLabel}
        </button>
      </div>
    </main>
  );
}
