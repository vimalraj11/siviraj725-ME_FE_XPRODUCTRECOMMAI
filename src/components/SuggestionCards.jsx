import { PRODUCTS } from '../utils/chatEngine.js';

export default function SuggestionCards({ onSelect, compact = false }) {
  if (compact) {
    return (
      <div className="chips" aria-label="Quick suggestions">
        {PRODUCTS.map((p) => (
          <button key={p.id} type="button" className="chip" onClick={() => onSelect(p.name)}>
            <span aria-hidden="true">{p.icon}</span> {p.name}
          </button>
        ))}
      </div>
    );
  }

  return (
    <div className="cards" aria-label="Quick suggestions">
      {PRODUCTS.map((p) => (
        <button key={p.id} type="button" className="card" onClick={() => onSelect(p.name)}>
          <span className="card__icon" aria-hidden="true">
            {p.icon}
          </span>
          <span className="card__title">{p.name}</span>
          <span className="card__text">{p.tagline}</span>
        </button>
      ))}
    </div>
  );
}
