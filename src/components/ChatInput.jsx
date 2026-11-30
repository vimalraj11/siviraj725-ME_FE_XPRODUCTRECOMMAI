import { useState } from 'react';

/**
 * Chat composer. Ask and Save share one form and both use type="submit"
 * (an assessment requirement); Save cancels the native submit and saves instead.
 */
export default function ChatInput({ value, onChange, onAsk, onSave }) {
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!value.trim()) {
      setError('Please type your query before asking.');
      return;
    }
    setError('');
    onAsk(value);
  };

  return (
    <form className="composer" onSubmit={handleSubmit} noValidate>
      <div className="composer__field">
        <input
          className={`composer__input ${error ? 'is-invalid' : ''}`}
          type="text"
          value={value}
          onChange={(e) => {
            onChange(e.target.value);
            if (error) setError('');
          }}
          placeholder="Please tell me about your query!"
          aria-label="Your query"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? 'composer-error' : undefined}
          autoComplete="off"
          maxLength={300}
        />
        {error && (
          <p id="composer-error" className="composer__error" role="alert">
            {error}
          </p>
        )}
      </div>
      <div className="composer__actions">
        <button type="submit" className="btn btn--primary">
          Ask
        </button>
        <button
          type="submit"
          className="btn btn--secondary"
          onClick={(e) => {
            e.preventDefault();
            setError('');
            onSave();
          }}
        >
          Save
        </button>
      </div>
    </form>
  );
}
