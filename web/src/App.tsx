import { useEffect, useState } from 'react';
import { Decor } from './components/Decor';
import { DragProvider } from './components/DragProvider';
import { fetchCatalog, scoreGame, type GameResult, type SpeciesInfo } from './engine/engine';
import { makePlayers, setCave, setTreeSlotCount, type UiPlayer } from './state/gameStore';
import { ForestScreen } from './screens/ForestScreen';
import { ResultsScreen } from './screens/ResultsScreen';
import { CaveScreen, CountScreen, HomeScreen, NamesScreen, TreeCountScreen } from './screens/SetupScreens';

type Screen =
  | { name: 'home' }
  | { name: 'count' }
  | { name: 'names'; count: number }
  | { name: 'trees'; p: number }
  | { name: 'forest'; p: number }
  | { name: 'cave'; p: number }
  | { name: 'results' };

export default function App() {
  const [catalog, setCatalog] = useState<SpeciesInfo[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [screen, setScreen] = useState<Screen>({ name: 'home' });
  const [players, setPlayers] = useState<UiPlayer[]>([]);
  const [live, setLive] = useState<GameResult | null>(null);
  const [final, setFinal] = useState<GameResult | null>(null);
  const [reviewing, setReviewing] = useState(false); // reached results at least once

  useEffect(() => {
    fetchCatalog().then(setCatalog, (e) => setLoadError(String(e)));
  }, []);

  // Re-score the whole game (all forests together) after every edit.
  useEffect(() => {
    if (!players.length) {
      setLive(null);
      return;
    }
    let stale = false;
    scoreGame(players).then((r) => !stale && setLive(r), (e) => console.error(e));
    return () => {
      stale = true;
    };
  }, [players]);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [screen.name, 'p' in screen ? screen.p : -1]); // eslint-disable-line react-hooks/exhaustive-deps

  const updatePlayer = (i: number, fn: (p: UiPlayer) => UiPlayer) =>
    setPlayers((ps) => ps.map((p, j) => (j === i ? fn(p) : p)));

  const openPlayer = (i: number) => setScreen(players[i].setup ? { name: 'forest', p: i } : { name: 'trees', p: i });

  const showResults = async () => {
    setFinal(await scoreGame(players));
    setReviewing(true);
    setScreen({ name: 'results' });
  };

  const reset = (to: Screen) => {
    setPlayers([]);
    setFinal(null);
    setReviewing(false);
    setScreen(to);
  };

  if (loadError) return <div className="screen"><h1 className="heading">😿 The scoring engine failed to load</h1><p>{loadError}</p></div>;
  if (!catalog) return <div className="screen loading"><span className="spin">🌰</span> Waking up the forest…</div>;

  let content;
  switch (screen.name) {
    case 'home':
      content = <HomeScreen onStart={() => setScreen({ name: 'count' })} />;
      break;
    case 'count':
      content = <CountScreen onBack={() => setScreen({ name: 'home' })} onNext={(count) => setScreen({ name: 'names', count })} />;
      break;
    case 'names':
      content = (
        <NamesScreen
          initial={Array.from({ length: screen.count }, (_, i) => players[i]?.name ?? '')}
          onBack={() => setScreen({ name: 'count' })}
          onNext={(names) => {
            // Keep any forests already entered if the player count is unchanged.
            const fresh = makePlayers(names);
            setPlayers(fresh.map((p, i) => (players[i] ? { ...players[i], name: p.name } : p)));
            setScreen(players[0]?.setup ? { name: 'forest', p: 0 } : { name: 'trees', p: 0 });
          }}
        />
      );
      break;
    case 'trees': {
      const p = players[screen.p];
      content = (
        <TreeCountScreen
          key={screen.p}
          name={p.name}
          initial={p.setup ? p.trees.length : 3}
          onNext={(n) => {
            updatePlayer(screen.p, (pl) => setTreeSlotCount(pl, n));
            setScreen({ name: 'forest', p: screen.p });
          }}
        />
      );
      break;
    }
    case 'forest':
      content = (
        <ForestScreen
          players={players}
          index={screen.p}
          catalog={catalog}
          live={live?.players[screen.p]}
          update={(fn) => updatePlayer(screen.p, fn)}
          onSelectPlayer={openPlayer}
          onBack={() => setScreen({ name: 'trees', p: screen.p })}
          onNext={() => setScreen({ name: 'cave', p: screen.p })}
        />
      );
      break;
    case 'cave': {
      const i = screen.p;
      const last = i === players.length - 1;
      const next = reviewing || last ? null : i + 1;
      content = (
        <CaveScreen
          name={players[i].name}
          value={players[i].cave}
          onChange={(n) => updatePlayer(i, (p) => setCave(p, n))}
          onBack={() => setScreen({ name: 'forest', p: i })}
          nextLabel={next === null ? '🏆 See the results!' : `Next: ${players[next].name} →`}
          onNext={() => (next === null ? showResults() : openPlayer(next))}
        />
      );
      break;
    }
    case 'results':
      content = (
        <ResultsScreen
          players={players}
          result={final!}
          catalog={catalog}
          onScoreAgain={() => reset({ name: 'count' })}
          onHome={() => reset({ name: 'home' })}
          onEdit={() => setScreen({ name: 'forest', p: 0 })}
        />
      );
      break;
  }

  return (
    <DragProvider>
      <Decor />
      {reviewing && screen.name === 'forest' && (
        <button className="floating-results" onClick={showResults}>
          🏆 Back to results
        </button>
      )}
      {content}
    </DragProvider>
  );
}
