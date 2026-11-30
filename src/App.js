import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import Header from './components/Header';
import Toast from './components/Toast';
import ChatPage from './pages/ChatPage';
import HistoryPage from './pages/HistoryPage';
import { PRODUCTS, STAGES, findProduct, getBotReply } from './utils/chatEngine';
import { KEYS, createId, readJSON, writeJSON } from './utils/storage';

const getInitialTheme = () => {
  try {
    const saved = localStorage.getItem(KEYS.theme);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    /* storage blocked: fall through */
  }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
};

const conversationTitle = (messages) => {
  const products = messages
    .filter((m) => m.sender === 'user')
    .map((m) => findProduct(m.text)?.name)
    .filter(Boolean);
  return [...new Set(products)].join(' & ') || messages.find((m) => m.sender === 'user')?.text || 'Conversation';
};

/**
 * Root component. Owns all application state so the active chat survives
 * navigating between "/" and "/history":
 *  - the current conversation (messages, stage, selected product, overall rating/feedback)
 *  - saved conversations and per-response feedback, persisted in localStorage
 *  - the light/dark theme
 *
 * Every conversation is saved automatically as soon as it has a message, and kept in
 * sync on every change, so nothing is lost on refresh.
 */
export default function App() {
  const [theme, setTheme] = useState(getInitialTheme);

  // Current chat
  const [conversationId, setConversationId] = useState(createId);
  const [createdAt, setCreatedAt] = useState(() => new Date().toISOString());
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [selectedProductId, setSelectedProductId] = useState(null);
  const [stage, setStage] = useState(STAGES.PRODUCT);
  const [overallRating, setOverallRating] = useState(0);
  const [overallFeedback, setOverallFeedback] = useState('');
  const selectedProduct = PRODUCTS.find((p) => p.id === selectedProductId)?.name || null;

  // Persisted data, read during initialisation so the first render already has it.
  const [conversations, setConversations] = useState(() => readJSON(KEYS.conversations, []));
  const [responseFeedback, setResponseFeedback] = useState(() => readJSON(KEYS.responseFeedback, {}));

  const [toast, setToast] = useState('');
  const toastTimer = useRef(null);

  // Keep the saved copy of the current conversation in sync. Layout effects run before
  // the browser paints, so a reply is already in localStorage by the time it is visible.
  useLayoutEffect(() => {
    if (!messages.length) return;
    setConversations((prev) => {
      const conversation = {
        id: conversationId,
        title: conversationTitle(messages),
        createdAt,
        updatedAt: new Date().toISOString(),
        messages: messages.map((m) =>
          m.sender === 'bot' && responseFeedback[m.id] ? { ...m, feedback: responseFeedback[m.id] } : m,
        ),
        rating: overallRating,
        feedback: overallFeedback.trim(),
      };
      return [conversation, ...prev.filter((c) => c.id !== conversationId)];
    });
  }, [messages, overallRating, overallFeedback, responseFeedback, conversationId, createdAt]);

  useLayoutEffect(() => {
    writeJSON(KEYS.conversations, conversations);
  }, [conversations]);

  useLayoutEffect(() => {
    writeJSON(KEYS.responseFeedback, responseFeedback);
  }, [responseFeedback]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem(KEYS.theme, theme);
    } catch {
      /* ignore */
    }
  }, [theme]);

  useEffect(() => () => clearTimeout(toastTimer.current), []);

  const showToast = (text) => {
    setToast(text);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(''), 2500);
  };

  const sendMessage = (rawText) => {
    const text = rawText.trim();
    if (!text) return;
    const now = new Date().toISOString();
    const { reply, next } = getBotReply(text, { stage, productId: selectedProductId });
    setMessages((prev) => [
      ...prev,
      { id: createId(), sender: 'user', text, time: now },
      { id: createId(), sender: 'bot', ...reply, time: now },
    ]);
    setStage(next.stage);
    setSelectedProductId(next.productId || null);
    setInput('');
  };

  const saveConversation = () => {
    // Conversations are saved automatically; this confirms it for the user.
    showToast(messages.length ? 'Conversation saved!' : 'Start a conversation before saving.');
  };

  /** "Want new suggestion?": the current chat is already saved, so just start fresh. */
  const startNewConversation = () => {
    setConversationId(createId());
    setCreatedAt(new Date().toISOString());
    setMessages([]);
    setInput('');
    setSelectedProductId(null);
    setStage(STAGES.PRODUCT);
    setOverallRating(0);
    setOverallFeedback('');
  };

  const updateResponseFeedback = (messageId, patch) =>
    setResponseFeedback((prev) => ({
      ...prev,
      [messageId]: { ...prev[messageId], ...patch, updatedAt: new Date().toISOString() },
    }));

  const deleteConversation = (id) => {
    setConversations((prev) => prev.filter((c) => c.id !== id));
    if (id === conversationId) startNewConversation();
  };

  return (
    <div className="app">
      <Header
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        onNewConversation={startNewConversation}
      />
      <main className="main">
        <Routes>
          <Route
            path="/"
            element={
              <ChatPage
                messages={messages}
                input={input}
                setInput={setInput}
                stage={stage}
                selectedProduct={selectedProduct}
                onSend={sendMessage}
                onSave={saveConversation}
                responseFeedback={responseFeedback}
                onResponseFeedback={updateResponseFeedback}
                overallRating={overallRating}
                setOverallRating={setOverallRating}
                overallFeedback={overallFeedback}
                setOverallFeedback={setOverallFeedback}
              />
            }
          />
          <Route
            path="/history"
            element={<HistoryPage conversations={conversations} onDelete={deleteConversation} />}
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Toast message={toast} />
    </div>
  );
}
