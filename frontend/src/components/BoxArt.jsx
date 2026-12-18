import { useState } from 'react';
import './BoxArt.css';

export default function BoxArt({ game, lazy = false }) {
  const [broken, setBroken] = useState(false);
  if (!game.thumbnail || broken) {
    return <span className="box-blank" aria-hidden="true">{game.title}</span>;
  }
  return (
    <img
      className="box-art"
      src={game.thumbnail}
      alt=""
      loading={lazy ? 'lazy' : undefined}
      onError={() => setBroken(true)}
    />
  );
}
