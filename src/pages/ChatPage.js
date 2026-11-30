import { useEffect, useRef } from 'react';
import ChatInput from '../components/ChatInput';
import ChatMessage from '../components/ChatMessage';
import ConversationFeedback from '../components/ConversationFeedback';
import SuggestionCards from '../components/SuggestionCards';
import { STAGES } from '../utils/chatEngine';
import newChatImg from '../assets/newchat.png';

const STAGE_LABEL = {
  [STAGES.PRODUCT]: 'Choose a product',
  [STAGES.BUDGET]: 'Waiting for your budget',
  [STAGES.DONE]: 'Suggestions ready',
};

export default function ChatPage({
  messages,
  input,
  setInput,
  stage,
  selectedProduct,
  onSend,
  onSave,
  responseFeedback,
  onResponseFeedback,
  overallRating,
  setOverallRating,
  overallFeedback,
  setOverallFeedback,
}) {
  const endRef = useRef(null);
  const hasMessages = messages.length > 0;

  useEffect(() => {
    endRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'end' });
  }, [messages.length]);

  return (
    <div className="chat">
      <div className="chat__bar">
        <div className="chat__status">
          <span className={`status-dot status-dot--${stage}`} aria-hidden="true" />
          <span>{STAGE_LABEL[stage]}</span>
          {selectedProduct && <span className="tag">{selectedProduct}</span>}
        </div>
      </div>

      <div className="chat__scroll">
        {!hasMessages ? (
          <div className="welcome">
            <img className="welcome__img" src={newChatImg} alt="" width="64" height="64" />
            <h2 className="welcome__title">What are you shopping for today?</h2>
            <p className="welcome__text">
              Pick a product or type your query. I'll ask for your budget and suggest the best brands.
            </p>
            <SuggestionCards onSelect={onSend} />
          </div>
        ) : (
          <div className="messages" aria-live="polite">
            {messages.map((m) => (
              <ChatMessage
                key={m.id}
                message={m}
                feedback={responseFeedback[m.id]}
                onFeedback={onResponseFeedback}
                onOption={onSend}
              />
            ))}
            <ConversationFeedback
              rating={overallRating}
              setRating={setOverallRating}
              feedback={overallFeedback}
              setFeedback={setOverallFeedback}
            />
            <div ref={endRef} />
          </div>
        )}
      </div>

      <div className="chat__footer">
        {hasMessages && <SuggestionCards compact onSelect={onSend} />}
        <ChatInput value={input} onChange={setInput} onAsk={onSend} onSave={onSave} />
      </div>
    </div>
  );
}
