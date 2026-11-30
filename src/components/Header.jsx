import { NavLink } from 'react-router-dom';
import ThemeToggle from './ThemeToggle.jsx';
import { BotIcon } from './Icons.jsx';

export default function Header({ theme, onToggleTheme }) {
  return (
    <header className="header">
      <div className="header__inner">
        <div className="brand">
          <span className="brand__logo">
            <BotIcon width={22} height={22} />
          </span>
          <h1 className="brand__title">Product Recommendation AI</h1>
        </div>
        <nav className="nav" aria-label="Main">
          <NavLink to="/" end className="nav__link">
            Chat
          </NavLink>
          <NavLink to="/history" className="nav__link">
            Previous Recommendations
          </NavLink>
          <ThemeToggle theme={theme} onToggle={onToggleTheme} />
        </nav>
      </div>
    </header>
  );
}
