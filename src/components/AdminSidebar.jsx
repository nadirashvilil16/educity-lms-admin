import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

const menuItems = [
  { to: "/", label: "მთავარი", end: true },
  { to: "/students", label: "სტუდენტები" },
  { to: "/teachers", label: "ლექტორები" },
  { to: "/parents", label: "მშობლები" },
  { to: "/courses", label: "კურსები" },
  { to: "/groups", label: "ჯგუფები" },
  { to: "/attendance", label: "დასწრება" },
];

export function AdminSidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <aside className="admin-sidebar">
      <div className="admin-brand">
        <img src="/assets/logo.svg" alt="EduCity" onError={(e) => { e.currentTarget.style.display = "none"; }} />
        <strong>Admin</strong>
      </div>
      <nav className="admin-nav">
        {menuItems.map((item) => (
          <NavLink key={item.to} to={item.to} end={item.end} className={({ isActive }) => isActive ? "is-active" : ""}>
            {item.label}
          </NavLink>
        ))}
      </nav>
      <div className="admin-sidebar__footer">
        <span>{user?.firstName} {user?.lastName}</span>
        <button type="button" onClick={() => { logout(); navigate("/login"); }}>გასვლა</button>
      </div>
    </aside>
  );
}
