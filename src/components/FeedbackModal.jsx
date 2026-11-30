import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { CloseIcon } from './Icons.jsx';

const FOCUSABLE = 'button, textarea, input, select, a[href], [tabindex]:not([tabindex="-1"])';

/**
 * "Provide Additional Feedback" dialog shown after a thumbs-down.
 * Rendered in a portal; closes on Escape or backdrop click, keeps Tab focus
 * inside the dialog, and returns focus to the triggering element on close.
 */
export default function FeedbackModal({ initialValue = '', onSubmit, onClose }) {
  const [text, setText] = useState(initialValue);
  const dialogRef = useRef(null);
  const textareaRef = useRef(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const previouslyFocused = document.activeElement;
    textareaRef.current?.focus();

    const onKey = (e) => {
      if (e.key === 'Escape') {
        onCloseRef.current();
        return;
      }
      if (e.key !== 'Tab' || !dialogRef.current) return;
      const items = [...dialogRef.current.querySelectorAll(FOCUSABLE)];
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      previouslyFocused?.focus?.();
    };
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(text.trim());
  };

  return createPortal(
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div
        ref={dialogRef}
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="feedback-modal-title"
      >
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
            maxLength={1000}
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
