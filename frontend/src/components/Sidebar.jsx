
function Sidebar({ user }) {
  const role = user?.role;

  const menuItems = [
    { label: "Dashboard", icon: "▦", roles: ["admin", "doctor", "staff"] },
    { label: "Patients", icon: "♙", roles: ["admin", "doctor", "staff"] },
    { label: "Analytics", icon: "▥", roles: ["admin", "doctor"] },
    { label: "Staff Management", icon: "♟", roles: ["admin", "doctor"] },
  ];

  const visibleItems = menuItems.filter((item) =>
    item.roles.includes(role)
  );

  return (
    <aside className="sidebar">
      <div className="sidebar-heading">
        <p>MENU</p>
      </div>

      <div className="sidebar-menu">
        {visibleItems.map((item, index) => (
          <div
            className={`sidebar-item ${index === 0 ? "active" : ""}`}
            key={item.label}
          >
            <span className="sidebar-icon">{item.icon}</span>
            <span>{item.label}</span>
          </div>
        ))}
      </div>

      <div className="sidebar-footer">
        <p>Healthcare Management</p>
        <small>Patient Care Portal</small>
      </div>
    </aside>
  );
}

export default Sidebar;
