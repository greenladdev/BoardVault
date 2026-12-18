import { useMemo } from 'react';
import Dialog from './Dialog';
import BoxArt from './BoxArt';
import { complexityLevel, decodeText, playersText, ratingOf, timeText, weightOf } from '../lib/games';
import './GameDetail.css';

export default function GameDetail({ game, picked, onPickAgain, onRemove, onClose }) {
  const description = useMemo(() => decodeText(game.description), [game.description]);
  const weight = weightOf(game);
  const rating = ratingOf(game);
  const facts = [
    ['Players', playersText(game)],
    ['Time', timeText(game)],
    ['Complexity', weight && `${complexityLevel(game)}, ${weight.toFixed(1)} of 5`],
    ['BGG rating', rating && `${rating.toFixed(1)} of 10`],
  ];

  return (
    <Dialog labelledBy="detail-title" onClose={onClose}>
      {picked && <p className="detail-picked">Tonight you’re playing</p>}
      <div className="detail">
        <div className="detail-art"><BoxArt game={game} /></div>
        <div>
          <h2 id="detail-title">{game.title}</h2>
          {game.year_published > 0 && <p className="detail-year">{game.year_published}</p>}
          <dl className="detail-facts">
            {facts.map(([label, value]) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value ?? 'Not available'}</dd>
              </div>
            ))}
          </dl>
          {description && <p className="detail-description">{description}</p>}
          {game.categories?.length > 0 && (
            <ul className="detail-categories">
              {game.categories.map((c) => <li key={c}>{c}</li>)}
            </ul>
          )}
        </div>
      </div>
      <div className="dialog-actions">
        {picked && onPickAgain && (
          <button type="button" className="btn btn-pick" onClick={onPickAgain}>Pick again</button>
        )}
        <button type="button" className="btn btn-outline" onClick={onClose}>Close</button>
        {!picked && (
          <button type="button" className="btn-link detail-remove" onClick={() => onRemove(game)}>
            Remove from collection
          </button>
        )}
      </div>
    </Dialog>
  );
}
