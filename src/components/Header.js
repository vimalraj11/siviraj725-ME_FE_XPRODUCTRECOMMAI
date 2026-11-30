import { Link, NavLink } from 'react-router-dom';
import ThemeToggle from './ThemeToggle';
import botImg from '../assets/bot.png';
import editImg from '../assets/edit.png';

/**
 * App header: the <h1> plus the two navigation links the app relies on:
 *  - "Want new suggestion?" -> <a href="/">, starts a new conversation
 *  - "Past Conversations"   -> <a href="/history">
 */
export default function Header({ theme, onToggleTheme, onNewConversation }) {
  return (
    <header className="header">
      <div className="header__inner">
        <div className="brand">
          <img className="brand__logo" src={botImg} alt="" width="38" height="38" />
          <h1 className="brand__title">Product Recommendation AI</h1>
        </div>
        <nav className="nav" aria-label="Main">
          <Link to="/" className="nav__link nav__link--new" onClick={onNewConversation}>
            <img src={editImg} alt="" width="16" height="16" className="nav__icon" />
            Want new suggestion?
          </Link>
          <NavLink to="/history" className="nav__link">
            Past Conversations
          </NavLink>
          <ThemeToggle theme={theme} onToggle={onToggleTheme} />
        </nav>
      </div>
    </header>
  );
}
