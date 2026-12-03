import { useEffect, useState } from "react";
import { Link, NavLink } from "react-router-dom";

function getInitialTheme() {
  const saved = localStorage.getItem("campusreserve-theme");
  if (saved === "light" || saved === "dark") return saved;
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

export default function Header() {
  const [theme, setTheme] = useState(getInitialTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem("campusreserve-theme", theme);
  }, [theme]);

  function toggleTheme() {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  }

  return (
    <header className="app-header">
      <div className="app-header-inner">
        <Link to="/" className="app-brand">
          <span className="app-brand-dot" aria-hidden="true" />
          <h1 className="app-title">CampusReserve</h1>
        </Link>

        <div className="app-header-controls">
          <nav className="app-nav" aria-label="Main navigation">
            <NavLink to="/" end>
              Home
            </NavLink>
            <NavLink to="/users">Users</NavLink>
            <NavLink to="/resources">Resources</NavLink>
            <NavLink to="/reservations">Reservations</NavLink>
            <NavLink to="/loans">Loans</NavLink>
          </nav>

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
          >
            {theme === "dark" ? "Light Mode" : "Dark Mode"}
          </button>
        </div>
      </div>
    </header>
  );
}
