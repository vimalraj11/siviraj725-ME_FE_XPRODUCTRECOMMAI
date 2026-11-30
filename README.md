# Product Recommendation AI

A chatbot that helps shoppers find products that fit their budget:

1. Ask about a product, for example **Jeans**.
2. The bot asks you to pick a budget range.
3. It replies with recommended brands and links.

Every reply comes from two predefined JSON files, so no backend or API key is needed.

**Live demo:** https://siviraj725-me-fe-xproductrecommai.vercel.app

## Features

- **Two-step chat driven by JSON:**
  - `src/aiData/sampleData.json` maps a product to its budget question, for example `Jeans` → `Please select your budget (500 - 1000, 1000 - 1500, 1500 - 2000)`.
  - `src/aiData/sampleProductData.json` maps product + budget to suggestions, for example `Jeans 500 - 1000` → brands with links.
- **Budget input:** pick a range from clickable chips, or type it (`500 - 1000`, `500-1000`, `₹10k - ₹20k`, `under 20000`). You can also ask in one message, e.g. `Laptop 50000 - 80000`.
- **Forgiving matching:** ignores case, extra spaces and separators (`  jEaNs `, `t shirt`, `smartphones`).
- **Fallback reply:** any question the JSON doesn't cover gets exactly `Sorry, I did not understand your query!`.
- **Per-response feedback:** thumbs up/down buttons float over an AI reply on hover (or keyboard focus).
  - 👍 opens a 1–5 star rating.
  - 👎 opens a **Provide Additional Feedback** dialog with a text box.
- **End-of-conversation feedback:** a 5-star rating plus written feedback.
- **Saved automatically:** each conversation, with its rating and feedback, is saved to `localStorage` as soon as it has a message and survives a refresh.
- **Want new suggestion?** (`<a href="/">`) starts a new conversation and keeps the earlier ones.
- **Past Conversations** (`<a href="/history">`) opens **Previous Suggestions**, the list of saved conversations, with a **Filter by rating** dropdown (All Ratings, 1–5).
- **Dark/light mode** that remembers your choice.
- **Responsive layout and accessible controls:** keyboard support, labelled controls, and a dialog that keeps focus inside it.

## Tech stack

| Area | Choice |
| --- | --- |
| UI | React 18 (function components and hooks) |
| Routing | React Router 6 |
| Tooling | Create React App (`react-scripts` 5) |
| Styling | Plain CSS with custom properties (theme tokens) |
| Storage | `localStorage` |
| Hosting | Vercel (`vercel.json` rewrites every path to `index.html`) |

`@mui/material` is listed in `package.json` to match the original project setup. The UI itself uses plain CSS.

## Getting started

```bash
npm install
npm start          # dev server at http://localhost:3000
npm run build      # production build in build/
```

## Project structure

```
src/
├── index.js                     # Entry: BrowserRouter + App
├── App.js                       # Root: state, automatic localStorage saving, routes
├── index.css                    # Theme tokens, layout, responsive rules
├── aiData/
│   ├── sampleData.json          # product -> budget question
│   └── sampleProductData.json   # product + budget -> suggestions
├── assets/                      # bot.png, person.png, edit.png, newchat.png
├── utils/
│   ├── chatEngine.js            # Reads the JSON, matches queries, parses budgets, builds replies
│   └── storage.js               # Safe localStorage helpers
├── pages/
│   ├── ChatPage.js              # "/"
│   └── HistoryPage.js           # "/history"
└── components/
    ├── Header.js                # <h1>, "Want new suggestion?", "Past Conversations", theme toggle
    ├── ChatMessage.js           # Bubbles, budget chips, suggestion links, thumbs feedback
    ├── ChatInput.js             # Input + Ask (submit) + Save
    ├── FeedbackModal.js         # "Provide Additional Feedback"
    ├── ConversationFeedback.js  # End-of-conversation rating and feedback
    ├── StarRating.js, RatingFilter.js, SuggestionCards.js, ThemeToggle.js, Toast.js, Icons.js
```

## How the chat works

`getBotReply(input, { stage, productId })` in `chatEngine.js` is a pure function:

1. **A product from `sampleData.json`** (exact, case-insensitive or inside a sentence) → that product's budget question, with the ranges shown as chips.
2. **A budget**, once a product is chosen (or both in one message) → the matching `sampleProductData.json` entry, as brand names with links.
3. **A budget the data doesn't cover** → the product's budget question again.
4. **Anything else** → `Sorry, I did not understand your query!`.

The JSON readers accept arrays of `{ question, response }` (or similar key names such as `query`/`answer`), plain objects, and nested `{ product: { "500 - 1000": [...] } }` data. Suggestions can be strings or objects such as `{ brand, link }`.

## Data persistence

| localStorage key | Contents |
| --- | --- |
| `conversations` | `{ id, title, createdAt, updatedAt, messages[], rating, feedback }`, newest first |
| `responseFeedback` | Per-reply `{ liked, rating, comment }`, keyed by message id |
| `theme` | `"light"` or `"dark"` |
