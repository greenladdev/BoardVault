import { useState } from 'react';
import './FilterBar.css';

const PLAYERS = [['', 'Any'], ['1', '1'], ['2', '2'], ['3', '3'], ['4', '4'], ['5', '5'], ['6', '6+']];

export default function FilterBar({ filters, onChange, categories, inert }) {
  const [open, setOpen] = useState(false);
  const set = (key) => (e) => onChange({ ...filters, [key]: e.target.value });
  const active = [filters.time, filters.weight, filters.category].filter(Boolean).length;

  return (
    <form
      className={`filter-bar ${open ? 'open' : ''}`}
      onSubmit={(e) => e.preventDefault()}
      inert={inert ? '' : undefined}
    >
      <label className="filter filter-search">
        Find a game
        <input type="search" placeholder="Title" autoComplete="off" value={filters.search} onChange={set('search')} />
      </label>

      <button
        type="button"
        className="btn btn-outline filter-toggle"
        aria-expanded={open}
        aria-controls="more-filters"
        onClick={() => setOpen((o) => !o)}
      >
        Filters{active > 0 && ` (${active})`}
      </button>

      <fieldset className="filter filter-players">
        <legend>Players</legend>
        <div className="seats">
          {PLAYERS.map(([value, label]) => (
            <label key={value}>
              <input
                type="radio"
                name="players"
                value={value}
                checked={filters.players === value}
                onChange={set('players')}
              />
              {label}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="filter-more" id="more-filters">
        <label className="filter">
          Time
          <select value={filters.time} onChange={set('time')}>
            <option value="">Any length</option>
            <option value="30">Up to 30 min</option>
            <option value="60">Up to 1 hour</option>
            <option value="90">Up to 1½ hours</option>
            <option value="120">Up to 2 hours</option>
            <option value="180">Up to 3 hours</option>
          </select>
        </label>
        <label className="filter">
          Complexity
          <select value={filters.weight} onChange={set('weight')}>
            <option value="">Any</option>
            <option value="2">Light</option>
            <option value="3">Up to medium</option>
          </select>
        </label>
        <label className="filter">
          Category
          <select value={filters.category} onChange={set('category')}>
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c.name} value={c.name}>{c.name} ({c.count})</option>
            ))}
          </select>
        </label>
      </div>
    </form>
  );
}
