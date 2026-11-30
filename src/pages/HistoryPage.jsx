import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageBody } from '../components/ChatMessage.jsx';
import RatingFilter from '../components/RatingFilter.jsx';
import StarRating from '../components/StarRating.jsx';

const formatDate = (iso) =>
  new Date(iso).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });

function ResponseFeedbackNote({ feedback }) {
  if (!feedback) return null;
  if (feedback.liked) {
    return (
      <p className="feedback-note">
        👍 {feedback.rating ? `Rated ${feedback.rating}/5` : 'Liked'}
      </p>
    );
  }
  return <p className="feedback-note">👎 {feedback.comment ? `“${feedback.comment}”` : 'Disliked'}</p>;
}

function ConversationCard({ conversation, onDelete }) {
  const { title, updatedAt, createdAt, messages, rating, feedback } = conversation;
  return (
    <article className="history-card" data-testid="conversation">
      <header className="history-card__head">
        <div>
          <h3 className="history-card__title">{title}</h3>
          <p className="history-card__meta">
            {formatDate(updatedAt || createdAt)} · {messages.length} messages
          </p>
        </div>
        <button type="button" className="btn btn--ghost btn--small" onClick={() => onDelete(conversation.id)}>
          Delete
        </button>
      </header>

      <div className="history-card__rating">
        <span className="history-card__label">Rating:</span>
        {rating ? (
          <>
            <StarRating value={rating} readOnly size={18} label="Conversation rating" />
            <span className="history-card__score">{rating}/5</span>
          </>
        ) : (
          <span className="muted">Not rated</span>
        )}
      </div>

      <div className="history-card__feedback">
        <span className="history-card__label">Feedback:</span>{' '}
        {feedback ? <span>{feedback}</span> : <span className="muted">No feedback</span>}
      </div>

      <details className="history-card__details" open>
        <summary>Conversation</summary>
        <div className="history-messages">
          {messages.map((m) => (
            <div key={m.id} className={`history-msg history-msg--${m.sender}`}>
              <span className="history-msg__who">{m.sender === 'bot' ? 'AI' : 'You'}</span>
              <div className="history-msg__body">
                <MessageBody message={m} />
                {m.sender === 'bot' && <ResponseFeedbackNote feedback={m.feedback} />}
              </div>
            </div>
          ))}
        </div>
      </details>
    </article>
  );
}

export default function HistoryPage({ conversations, onDelete }) {
  const [filter, setFilter] = useState('all');
  const filtered =
    filter === 'all' ? conversations : conversations.filter((c) => Number(c.rating) === Number(filter));

  return (
    <div className="history">
      <div className="history__top">
        <div>
          <h2 className="history__title">Past Conversations</h2>
          <p className="muted">
            {conversations.length} saved conversation{conversations.length === 1 ? '' : 's'}
          </p>
        </div>
        <RatingFilter value={filter} onChange={setFilter} />
      </div>

      {conversations.length === 0 ? (
        <div className="empty">
          <p>No saved conversations yet.</p>
          <Link to="/" className="btn btn--primary">
            Start a conversation
          </Link>
        </div>
      ) : filtered.length === 0 ? (
        <div className="empty">
          <p>No conversations with a {filter}-star rating.</p>
        </div>
      ) : (
        <div className="history__list">
          {filtered.map((c) => (
            <ConversationCard key={c.id} conversation={c} onDelete={onDelete} />
          ))}
        </div>
      )}
    </div>
  );
}
