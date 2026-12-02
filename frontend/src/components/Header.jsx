import { NavLink } from "react-router-dom";

export default function Header() {
  return (
    <header className="app-header">
      <div className="app-header-inner">
        <h1 className="app-title">CampusReserve</h1>
        <nav className="app-nav" aria-label="Main navigation">
          <NavLink to="/" end>
            Home
          </NavLink>
          <NavLink to="/users">Users</NavLink>
          <NavLink to="/resources">Resources</NavLink>
          <NavLink to="/reservations">Reservations</NavLink>
          <NavLink to="/loans">Loans</NavLink>
        </nav>
      </div>
    </header>
  );
}
