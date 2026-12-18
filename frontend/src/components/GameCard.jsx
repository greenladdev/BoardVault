import BoxArt from './BoxArt';
import { complexityLevel, playersText, timeText } from '../lib/games';
import './GameCard.css';

export default function GameCard({ game, lit, onOpen }) {
  const players = playersText(game);
  const facts = [players && `${players} players`, timeText(game)].filter(Boolean).join(', ');
  const level = complexityLevel(game);

  return (
    <button
      type="button"
      id={`game-${game.id}`}
      className={`game-card ${lit ? 'lit' : ''}`}
      onClick={(e) => {
        e.currentTarget.focus(); // Safari doesn't focus clicked buttons
        onOpen(game);
      }}
    >
      <span className="game-box"><BoxArt game={game} lazy /></span>
      <span className="game-caption">
        <span className="game-title">{game.title}</span>
        {facts && <span className="game-fact">{facts}</span>}
        {level && <span className="game-fact">{level}</span>}
      </span>
    </button>
  );
}
