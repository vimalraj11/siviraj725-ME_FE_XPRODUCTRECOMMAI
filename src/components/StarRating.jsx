import { useState } from 'react';
import { StarIcon } from './Icons.jsx';

export default function StarRating({ value = 0, onChange, readOnly = false, size = 22, label = 'Rating' }) {
  const [hover, setHover] = useState(0);
  const shown = hover || value;

  if (readOnly) {
    return (
      <span className="stars stars--readonly" role="img" aria-label={`${label}: ${value} out of 5`}>
        {[1, 2, 3, 4, 5].map((n) => (
          <StarIcon key={n} width={size} height={size} filled={n <= value} className={n <= value ? 'star--on' : 'star--off'} />
        ))}
      </span>
    );
  }

  return (
    <div className="stars" role="radiogroup" aria-label={label} onMouseLeave={() => setHover(0)}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          aria-label={`${n} star${n > 1 ? 's' : ''}`}
          className={`star ${n <= shown ? 'star--on' : 'star--off'}`}
          onMouseEnter={() => setHover(n)}
          onClick={() => onChange(n)}
        >
          <StarIcon width={size} height={size} filled={n <= shown} />
        </button>
      ))}
    </div>
  );
}
