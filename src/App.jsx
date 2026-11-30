import { useEffect, useRef, useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import Header from './components/Header.jsx';
import Toast from './components/Toast.jsx';
import ChatPage from './pages/ChatPage.jsx';
import HistoryPage from './pages/HistoryPage.jsx';
import { PRODUCTS, STAGES, findProduct, getBotReply } from './utils/chatEngine.js';
import { KEYS, createId, readJSON, writeJSON } from './utils/storage.js';

const getInitialTheme = () => {
  try {
    const saved = localStorage.getItem(KEYS.theme);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    /* ignore */
  }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
};

/**
 * Root component. Owns all application state so the active chat survives
 * navigating between "/" and "/history":
 *  - the current conversation (messages, stage, selected product, overall rating/feedback)
 *  - saved conversations and per-response feedback, both persisted in localStorage
 *  - the light/dark theme
 */
export default function App() {
  // Theme
  const [theme, setTheme] = useState(getInitialTheme);

  // Current chat
  const [conversationId, setConversationId] = useState(createId);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [selectedProductId, setSelectedProductId] = useState(null);
  const selectedProduct = PRODUCTS.find((p) => p.id === selectedProductId)?.name || null;
  const [stage, setStage] = useState(STAGES.PRODUCT);
  const [overallRating, setOverallRating] = useState(0);
  const [overallFeedback, setOverallFeedback] = useState('');
  const [isSaved, setIsSaved] = useState(false);

  // Persisted data: read from localStorage during initialisation (lazy useState),
  // so the very first render already has saved data. No empty-state flash on
  // /history, and no risk of persisting [] over stored data before it loads.
  const [conversations, setConversations] = useState(() => readJSON(KEYS.conversations, []));
  const [responseFeedback, setResponseFeedback] = useState(() => readJSON(KEYS.responseFeedback, {}));

  const [toast, setToast] = useState('');
  const toastTimer = useRef(null);

  // Persist to localStorage whenever the data changes.
  useEffect(() => {
    writeJSON(KEYS.conversations, conversations);
  }, [conversations]);

  useEffect(() => {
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

  const buildConversation = () => {
    const existing = conversations.find((c) => c.id === conversationId);
    const firstUser = messages.find((m) => m.sender === 'user');
    return {
      id: conversationId,
      title: [...new Set(messages.filter((m) => m.sender === 'user').map((m) => findProduct(m.text)?.name).filter(Boolean))].join(' & ') || firstUser?.text || 'Conversation',
      createdAt: existing?.createdAt || messages[0]?.time || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      messages: messages.map((m) =>
        m.sender === 'bot' && responseFeedback[m.id] ? { ...m, feedback: responseFeedback[m.id] } : m,
      ),
      rating: overallRating,
      feedback: overallFeedback.trim(),
    };
  };

  const upsertConversation = (conversation) =>
    setConversations((prev) => {
      const rest = prev.filter((c) => c.id !== conversation.id);
      return [conversation, ...rest];
    });

  // Once a conversation has been saved, keep the saved copy in sync with edits.
  useEffect(() => {
    if (isSaved && messages.length) upsertConversation(buildConversation());
    // buildConversation/upsertConversation are recreated every render; listing the
    // underlying state values is what should trigger a re-sync.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages, overallRating, overallFeedback, responseFeedback]);

  const sendMessage = (rawText) => {
    const text = rawText.trim();
    if (!text) return;
    const now = new Date().toISOString();
    const { reply, next } = getBotReply(text, { stage, productId: selectedProductId });
    const userMsg = { id: createId(), sender: 'user', text, time: now };
    const botMsg = { id: createId(), sender: 'bot', ...reply, time: now };
    setMessages((prev) => [...prev, userMsg, botMsg]);
    setStage(next.stage);
    setSelectedProductId(next.productId || null);
    setInput('');
  };

  const saveConversation = () => {
    if (!messages.length) {
      showToast('Start a conversation before saving.');
      return false;
    }
    upsertConversation(buildConversation());
    setIsSaved(true);
    showToast('Conversation saved!');
    return true;
  };

  const resetChat = () => {
    setConversationId(createId());
    setMessages([]);
    setInput('');
    setSelectedProductId(null);
    setStage(STAGES.PRODUCT);
    setOverallRating(0);
    setOverallFeedback('');
    setIsSaved(false);
  };

  const startNewConversation = () => {
    if (messages.length) {
      upsertConversation(buildConversation());
      showToast('Conversation saved. Starting a new one!');
    }
    resetChat();
  };

  const updateResponseFeedback = (messageId, patch) =>
    setResponseFeedback((prev) => ({
      ...prev,
      [messageId]: { ...prev[messageId], ...patch, updatedAt: new Date().toISOString() },
    }));

  const deleteConversation = (id) => setConversations((prev) => prev.filter((c) => c.id !== id));

  return (
    <div className="app">
      <Header theme={theme} onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))} />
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
                onNewConversation={startNewConversation}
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
