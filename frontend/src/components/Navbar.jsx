function Navbar({ user }) {
  const displayName = user?.name || "User";
  const role = user?.role || "Member";

  const avatarLetter = displayName.charAt(0).toUpperCase();

  return (
    <nav className="navbar">
      <div className="navbar-logo">
        <span className="health-icon">+</span>
        <div className="brand-text">
          <h2>HealthCare</h2>
          <small>Patient Management System</small>
        </div>
      </div>

      <div className="navbar-profile">
        <div className="profile-avatar">{avatarLetter}</div>

        <div className="profile-info">
          <p>{displayName}</p>
          <small>{role.charAt(0).toUpperCase() + role.slice(1)}</small>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
