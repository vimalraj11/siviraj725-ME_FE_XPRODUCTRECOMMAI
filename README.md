# Product Recommendation AI

A chatbot that helps shoppers find products that fit their budget. Pick a product (Jeans, Smartphone, Laptop or T-Shirt), give a budget range such as `500 - 1000`, and the bot replies with matching recommendations. All replies are predefined in a JSON file, so no backend or API key is needed.

**Live demo:** https://siviraj725-me-fe-xproductrecommai.vercel.app

## Features

- **Multi-turn chat:** product → budget → recommendation. You can also do it in one message, e.g. `laptop under 60000`.
- **Quick suggestion cards** for the four products, shown on an empty chat and as chips above the input once a chat is in progress.
- **Flexible budget input:** `500 - 1000`, `500 to 1,000`, `₹10k - ₹20k`, `between 10000 and 20000`, `under 800`, `above 60000`, or just `1000`.
- **Fallback reply:** any query the JSON doesn't cover gets exactly `Sorry, I did not understand your query!`.
- **Per-response feedback:** thumbs up/down buttons float over an AI reply on hover (or keyboard focus).
  - 👍 opens a 1–5 star rating.
  - 👎 opens a **Provide Additional Feedback** dialog with a text box.
  - Both are saved to localStorage straight away.
- **End-of-conversation feedback:** a 5-star rating plus written feedback, saved with the conversation.
- **Save and history:**
  - **Save** stores the current conversation. Later edits to it stay in sync.
  - **Want new suggestion?** saves the conversation and starts a fresh chat.
  - **Previous Recommendations** (`/history`) lists saved conversations with their messages, ratings and feedback, and can filter them by rating (All Ratings, 1–5).
- **Dark/light mode:** follows the system setting on first visit, remembers your choice, and applies it before first paint (no flash).
- **Responsive:** works from 320 px phones up to desktop.
- **Accessible:**
  - semantic headings and labelled controls
  - star ratings use radio-group semantics
  - the dialog keeps focus inside, closes with Escape, and returns focus when it closes
  - live regions announce new messages and toasts

## Tech stack

| Area | Choice |
| --- | --- |
| UI | React 19 (function components and hooks) |
| Routing | React Router 7 (`BrowserRouter`) |
| Build | Vite |
| Styling | Plain CSS with custom properties (theme tokens) |
| Storage | `localStorage` |
| Linting | ESLint 9 + `react-hooks` plugin |
| Hosting | Vercel (`vercel.json` rewrites all paths to `index.html` so `/history` works on refresh) |

## Getting started

```bash
npm install
npm run dev       # start the dev server at http://localhost:5173
npm run build     # production build in dist/
npm run preview   # serve the production build locally
npm run lint      # run ESLint
```

## Project structure

```
src/
├── App.jsx                     # Root: owns all state, persistence and routes
├── main.jsx                    # Entry: BrowserRouter + App
├── index.css                   # Theme tokens (light/dark), layout and responsive rules
├── data/
│   └── productData.json        # All predefined replies, products and budget brackets
├── utils/
│   ├── chatEngine.js           # Pure chat logic: product matching, budget parsing, replies
│   └── storage.js              # Safe localStorage helpers and id generator
├── pages/
│   ├── ChatPage.jsx            # "/": chat, suggestion cards and conversation feedback
│   └── HistoryPage.jsx         # "/history": saved conversations and rating filter
└── components/
    ├── Header.jsx              # <h1>, navigation and theme toggle
    ├── ThemeToggle.jsx
    ├── SuggestionCards.jsx     # Product cards (empty chat) or chips (during a chat)
    ├── ChatMessage.jsx         # A message bubble, with hover feedback controls for AI replies
    ├── StarRating.jsx          # Reusable 5-star input / read-only display
    ├── FeedbackModal.jsx       # "Provide Additional Feedback" dialog
    ├── ConversationFeedback.jsx# End-of-conversation rating and feedback
    ├── ChatInput.jsx           # Query input with Ask / Save buttons
    ├── RatingFilter.jsx        # "Filter by rating" dropdown
    ├── Toast.jsx               # Status messages ("Conversation saved!")
    └── Icons.jsx               # Inline SVG icons
```

## How the chat works

`getBotReply(input, state)` in `src/utils/chatEngine.js` is a pure function. It takes the user's text and the current `{ stage, productId }` and returns the reply plus the next state:

1. **Product and budget in one message** → recommendation; stage becomes `done`.
2. **Product only** → that product's reply asking for a budget; stage becomes `budget`.
3. **Budget only:**
   - if a product is already selected → recommendation for it;
   - otherwise → a prompt to choose a product first.
4. **Greeting / thanks / help** → the matching reply from `intents`.
5. **Anything else** → `Sorry, I did not understand your query!`.

Each product has contiguous budget brackets from ₹0 upward, so any valid budget maps to one bracket:
- A **range** uses its midpoint.
- **"Under X"** uses the highest bracket that fits entirely within X.
- **"Above X"** uses X.

### Adding or editing products

Everything lives in `src/data/productData.json`. To add a product, add an entry to `products` with:
- `id`, `name`, `icon`, `tagline`
- `keywords` (words that identify it in a query)
- `response` (the budget question)
- `recommendations`: brackets of `{ min, max, response, items[] }`, using `max: null` for the open-ended top bracket.

The suggestion cards and chat logic pick the new product up automatically.

## Data persistence

| localStorage key | Contents |
| --- | --- |
| `conversations` | Saved conversations: `{ id, title, createdAt, updatedAt, messages[], rating, feedback }`. Each AI message includes its thumbs feedback. |
| `responseFeedback` | Per-response feedback, keyed by message id: `{ liked, rating, comment, updatedAt }` |
| `theme` | `"light"` or `"dark"` |

Reads and writes are wrapped in `try/catch`, so the app still works if storage is blocked (for example in some private windows).

## Deployment

The app is deployed on Vercel, connected to this GitHub repository, so every push to `main` deploys to production. `vercel.json` rewrites all routes to `index.html` so client-side routes such as `/history` load directly.
