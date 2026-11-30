import { useCallback, useState } from 'react';
import FeedbackModal from './FeedbackModal.jsx';
import StarRating from './StarRating.jsx';
import { BotIcon, ThumbDownIcon, ThumbUpIcon } from './Icons.jsx';

const formatTime = (iso) =>
  new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

export function MessageBody({ message }) {
  return (
    <>
      <p className="bubble__text">{message.text}</p>
      {message.items?.length > 0 && (
        <ul className="recs">
          {message.items.map((item) => (
            <li key={item.name} className="recs__item">
              <span className="recs__name">{item.name}</span>
              <span className="recs__price">{item.price}</span>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

export default function ChatMessage({ message, feedback, onFeedback }) {
  const [hovered, setHovered] = useState(false);
  const [ratingOpen, setRatingOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const isBot = message.sender === 'bot';

  const closeModal = useCallback(() => setModalOpen(false), []);

  if (!isBot) {
    return (
      <div className="msg msg--user">
        <div className="bubble bubble--user">
          <MessageBody message={message} />
          <time className="bubble__time">{formatTime(message.time)}</time>
        </div>
      </div>
    );
  }

  const showControls = hovered || ratingOpen;
  const liked = feedback?.liked === true;
  const disliked = feedback?.liked === false;

  return (
    <div
      className={`msg msg--bot ${showControls ? 'is-hovered' : ''}`}
      tabIndex={0}
      onMouseEnter={() => setHovered(true)}
      onMouseOver={() => !hovered && setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setHovered(false)}
      data-testid="bot-message"
    >
      <span className="avatar" aria-hidden="true">
        <BotIcon />
      </span>
      <div className="msg__col">
        <div className="bubble bubble--bot">
          <MessageBody message={message} />
          <time className="bubble__time">{formatTime(message.time)}</time>

          {/* Always mounted; hidden via CSS until the message is hovered/focused. */}
          <div className="feedback-controls" role="group" aria-label="Rate this response" aria-hidden={!showControls}>
            <button
              type="button"
              className={`icon-btn ${liked ? 'is-active' : ''}`}
              aria-label="Thumbs up"
              aria-pressed={liked}
              title="Good response"
              onClick={() => {
                setRatingOpen((o) => !o);
                if (!liked) onFeedback(message.id, { liked: true, comment: '' });
              }}
            >
              <ThumbUpIcon filled={liked} />
            </button>
            <button
              type="button"
              className={`icon-btn ${disliked ? 'is-active is-negative' : ''}`}
              aria-label="Thumbs down"
              aria-pressed={disliked}
              title="Bad response"
              onClick={() => {
                setRatingOpen(false);
                setModalOpen(true);
              }}
            >
              <ThumbDownIcon filled={disliked} />
            </button>
          </div>
        </div>

        {ratingOpen && (
          <div className="rating-pop">
            <span className="rating-pop__label">Rate this response out of 5:</span>
            <StarRating
              value={feedback?.rating || 0}
              label="Rate this response"
              size={20}
              onChange={(rating) => {
                onFeedback(message.id, { liked: true, rating, comment: '' });
                setRatingOpen(false);
              }}
            />
          </div>
        )}

        {!ratingOpen && feedback && (
          <p className="feedback-note">
            {liked
              ? feedback.rating
                ? `You rated this response ${feedback.rating}/5`
                : 'You liked this response'
              : feedback.comment
                ? `Feedback: “${feedback.comment}”`
                : 'You disliked this response'}
          </p>
        )}
      </div>

      {modalOpen && (
        <FeedbackModal
          initialValue={disliked ? feedback.comment : ''}
          onClose={closeModal}
          onSubmit={(comment) => {
            onFeedback(message.id, { liked: false, rating: 0, comment });
            setModalOpen(false);
          }}
        />
      )}
    </div>
  );
}
