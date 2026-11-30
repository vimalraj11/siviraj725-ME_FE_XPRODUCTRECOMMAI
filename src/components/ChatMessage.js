import { useCallback, useState } from 'react';
import FeedbackModal from './FeedbackModal';
import StarRating from './StarRating';
import { ThumbDownIcon, ThumbUpIcon } from './Icons';
import botImg from '../assets/bot.png';
import personImg from '../assets/person.png';

const formatTime = (iso) => new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

/** Message content shared by the chat and the history page. */
export function MessageBody({ message, onOption }) {
  return (
    <>
      <p className="bubble__text">{message.text}</p>
      {message.items?.length > 0 && (
        <ul className="recs">
          {message.items.map((item, i) => (
            <li key={`${item.name}-${i}`} className="recs__item">
              <span className="recs__main">
                <span className="recs__name">{item.name}</span>
                {item.detail && <span className="recs__detail">{item.detail}</span>}
              </span>
              {item.link && (
                <a className="recs__link" href={item.link} target="_blank" rel="noopener noreferrer">
                  Visit ↗
                </a>
              )}
            </li>
          ))}
        </ul>
      )}
      {onOption && message.options?.length > 0 && (
        <div className="options" role="group" aria-label="Choose a budget">
          {message.options.map((option) => (
            <button key={option} type="button" className="option" onClick={() => onOption(option)}>
              {option}
            </button>
          ))}
        </div>
      )}
    </>
  );
}

/**
 * One chat message. AI replies get thumbs up/down controls that stay hidden until the
 * reply is hovered or focused: 👍 opens a 1–5 star rating, 👎 opens a feedback dialog.
 */
export default function ChatMessage({ message, feedback, onFeedback, onOption }) {
  const [hovered, setHovered] = useState(false);
  const [ratingOpen, setRatingOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const closeModal = useCallback(() => setModalOpen(false), []);

  if (message.sender !== 'bot') {
    return (
      <div className="msg msg--user">
        <div className="bubble bubble--user">
          <MessageBody message={message} />
          <time className="bubble__time">{formatTime(message.time)}</time>
        </div>
        <img className="avatar" src={personImg} alt="" width="32" height="32" />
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
      <img className="avatar" src={botImg} alt="" width="32" height="32" />
      <div className="msg__col">
        <div className="bubble bubble--bot">
          <MessageBody message={message} onOption={onOption} />
          <time className="bubble__time">{formatTime(message.time)}</time>

          {/* Always mounted; hidden via CSS until the message is hovered/focused. */}
          <div className="feedback-controls" role="group" aria-label="Rate this response">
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
