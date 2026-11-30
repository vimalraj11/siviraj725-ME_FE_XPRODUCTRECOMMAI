import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { CloseIcon } from './Icons.jsx';

export default function FeedbackModal({ initialValue = '', onSubmit, onClose }) {
  const [text, setText] = useState(initialValue);
  const textareaRef = useRef(null);

  useEffect(() => {
    textareaRef.current?.focus();
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(text.trim());
  };

  return createPortal(
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="feedback-modal-title">
        <div className="modal__head">
          <h2 id="feedback-modal-title">Provide Additional Feedback</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            <CloseIcon />
          </button>
        </div>
        <form onSubmit={handleSubmit}>
          <textarea
            ref={textareaRef}
            className="textarea"
            rows={5}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="What was wrong with this response?"
            aria-label="Additional feedback"
          />
          <div className="modal__actions">
            <button type="submit" className="btn btn--primary">
              Submit
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
}
