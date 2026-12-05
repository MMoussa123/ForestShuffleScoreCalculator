import { useMemo, useState } from 'react';
import type { GameResult, SpeciesInfo } from '../engine/engine';
import type { UiPlayer } from '../state/gameStore';
import { POSITIONS } from '../state/types';

interface Props {
  players: UiPlayer[];
  result: GameResult;
  catalog: SpeciesInfo[];
  onScoreAgain: () => void;
  onHome: () => void;
  onEdit: () => void;
}

const MEDALS = ['🥇', '🥈', '🥉'];

export function ResultsScreen({ players, result, catalog, onScoreAgain, onHome, onEdit }: Props) {
  const [open, setOpen] = useState<Set<number>>(new Set());
  const byId = useMemo(() => new Map(catalog.map((s) => [s.id, s])), [catalog])
  const single = players.length === 1;
  const winners = result.winners;
  const names = (ids: number[]) => ids.map((i) => players[i].name);

  // Rank by total (ties share a rank).
  const totals = result.players.map((r) => r.totalScore);
  const rankOf = (i: number) => totals.filter((t) => t > totals[i]).length;

  const toggle = (i: number) =>
    setOpen((s) => {
      const n = new Set(s);
      n.has(i) ? n.delete(i) : n.add(i);
      return n;
    });

  return (
    <main className="screen screen--results">
      {single ? (
        <div className="banner">
          <div className="banner__emoji">🌳</div>
          <h1 className="heading">Final score</h1>
          <p className="banner__big">{totals[0]} points</p>
        </div>
      ) : winners.length === 1 ? (
        <div className="banner">
          <div className="banner__emoji confetti">🏆</div>
          <h1 className="heading">
            <span className="hl">{players[winners[0]].name}</span> wins the forest!
          </h1>
          <p className="banner__big">{totals[winners[0]]} points</p>
        </div>
      ) : (
        <div className="banner">
          <div className="banner__emoji confetti">🤝</div>
          <h1 className="heading">It's a tie!</h1>
          <p className="subtitle">
            {names(winners).join(' & ')} share the crown with {totals[winners[0]]} points each
          </p>
        </div>
      )}

      <ol className="score-list">
        {players.map((p, i) => {
          const r = result.players[i];
          const isOpen = open.has(i);
          return (
            <li key={i} className={`score-card ${winners.includes(i) && !single ? 'score-card--win' : ''}`} style={{ animationDelay: `${i * 90}ms` }}>
              <div className="score-card__head">
                <span className="score-card__medal" aria-hidden>
                  {single ? '🌳' : (MEDALS[rankOf(i)] ?? '🌱')}
                </span>
                <span className="score-card__name">{p.name}</span>
                <span className="score-card__total">{r.totalScore}</span>
                <button
                  className={`arrow ${isOpen ? 'arrow--open' : ''}`}
                  onClick={() => toggle(i)}
                  aria-expanded={isOpen}
                  aria-label={`${isOpen ? 'Hide' : 'Show'} ${p.name}'s score details`}
                >
                  ▼
                </button>
              </div>
              {isOpen && (
                <div className="score-card__details">
                  <dl className="breakdown">
                    <div><dt>🌳 Trees</dt><dd>{r.treeScore}</dd></div>
                    <div><dt>🦊 Animals & other cards</dt><dd>{r.animalScore}</dd></div>
                    <div><dt>🕳️ Cave</dt><dd>{r.caveScore}</dd></div>
                    <div className="breakdown__total"><dt>Total</dt><dd>{r.totalScore}</dd></div>
                  </dl>
                  <details className="card-by-card">
                    <summary>Card-by-card breakdown</summary>
                    <ul>
                      {p.trees
                        .filter((t) => t.speciesId !== null)
                        .map((t, ti) => {
                          const tr = r.trees[ti];
                          let k = 0;
                          return (
                            <li key={t.uid}>
                              <strong>{byId.get(t.speciesId!)?.name}</strong> — {tr.score}
                              <ul>
                                {POSITIONS.flatMap((pos) =>
                                  t.attached[pos].map((c) => (
                                    <li key={c.uid}>
                                      {byId.get(c.speciesId)?.name} <span className="muted">({pos})</span> — {tr.attached[k++]}
                                    </li>
                                  )),
                                )}
                              </ul>
                            </li>
                          );
                        })}
                      <li>
                        <strong>Cave</strong> — {p.cave} card{p.cave === 1 ? '' : 's'} = {r.caveScore}
                      </li>
                    </ul>
                  </details>
                </div>
              )}
            </li>
          );
        })}
      </ol>

      <div className="row">
        <button className="btn" onClick={onScoreAgain}>
          🔁 Score Again
        </button>
        <button className="btn btn--blue" onClick={onHome}>
          🏡 Home Page
        </button>
      </div>
      <button className="link-btn" onClick={onEdit}>
        ✏️ Oops — fix a forest
      </button>
    </main>
  );
}
