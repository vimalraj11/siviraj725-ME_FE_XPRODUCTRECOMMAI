import { PRODUCTS } from '../utils/chatEngine';

// Decoration only; products themselves come from aiData/sampleData.json.
const ICONS = { jeans: '👖', tshirt: '👕', smartphone: '📱', laptop: '💻', headphones: '🎧', headphone: '🎧' };
const iconFor = (id) => ICONS[id] || '🛍️';

export default function SuggestionCards({ onSelect, compact = false }) {
  if (compact) {
    return (
      <div className="chips" aria-label="Quick suggestions">
        {PRODUCTS.map((p) => (
          <button key={p.id} type="button" className="chip" onClick={() => onSelect(p.name)}>
            <span aria-hidden="true">{iconFor(p.id)}</span> {p.name}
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
            {iconFor(p.id)}
          </span>
          <span className="card__title">{p.name}</span>
          <span className="card__text">Get the best {p.name} picks for your budget</span>
        </button>
      ))}
    </div>
  );
}
