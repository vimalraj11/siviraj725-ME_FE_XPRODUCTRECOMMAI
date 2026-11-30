export default function ChatInput({ value, onChange, onAsk, onSave }) {
  const handleSubmit = (e) => {
    e.preventDefault();
    onAsk(value);
  };

  return (
    <form className="composer" onSubmit={handleSubmit}>
      <input
        className="composer__input"
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Please tell me about your query!"
        aria-label="Your query"
        autoComplete="off"
      />
      <div className="composer__actions">
        <button type="submit" className="btn btn--primary">
          Ask
        </button>
        <button
          type="submit"
          className="btn btn--secondary"
          onClick={(e) => {
            // Same form, different action: stop the Ask submit and save instead.
            e.preventDefault();
            onSave();
          }}
        >
          Save
        </button>
      </div>
    </form>
  );
}
