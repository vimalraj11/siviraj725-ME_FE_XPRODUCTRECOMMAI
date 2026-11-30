import StarRating from './StarRating';

/** End-of-conversation rating (1–5 stars) and written feedback, saved with the conversation. */
export default function ConversationFeedback({ rating, setRating, feedback, setFeedback }) {
  return (
    <section className="end-feedback" aria-labelledby="end-feedback-title">
      <h2 id="end-feedback-title" className="end-feedback__title">
        How was this conversation?
      </h2>
      <p className="end-feedback__hint">
        Rate the whole conversation and share your thoughts. Your rating and feedback are saved with this
        conversation automatically.
      </p>
      <StarRating value={rating} onChange={setRating} label="Rate this conversation" size={26} />
      <textarea
        className="textarea"
        rows={3}
        value={feedback}
        onChange={(e) => setFeedback(e.target.value)}
        placeholder="Share your feedback about this conversation..."
        aria-label="Conversation feedback"
        maxLength={1000}
      />
    </section>
  );
}
