import StarRating from './StarRating.jsx';

export default function ConversationFeedback({ rating, setRating, feedback, setFeedback }) {
  return (
    <section className="end-feedback" aria-labelledby="end-feedback-title">
      <h2 id="end-feedback-title" className="end-feedback__title">
        How was this conversation?
      </h2>
      <p className="end-feedback__hint">
        Rate the whole conversation and share your thoughts. It's saved with the conversation when you
        click Save or “Want new suggestion?”.
      </p>
      <StarRating value={rating} onChange={setRating} label="Rate this conversation" size={26} />
      <textarea
        className="textarea"
        rows={3}
        value={feedback}
        onChange={(e) => setFeedback(e.target.value)}
        placeholder="Share your feedback about this conversation..."
        aria-label="Conversation feedback"
      />
    </section>
  );
}
