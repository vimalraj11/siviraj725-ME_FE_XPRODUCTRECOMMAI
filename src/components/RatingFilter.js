export default function RatingFilter({ value, onChange }) {
  return (
    <label className="filter">
      <span className="filter__label">Filter by rating</span>
      <select className="select" value={value} onChange={(e) => onChange(e.target.value)} aria-label="Filter by rating">
        <option value="all">All Ratings</option>
        {[1, 2, 3, 4, 5].map((n) => (
          <option key={n} value={String(n)}>
            {n}
          </option>
        ))}
      </select>
    </label>
  );
}
