import type { ReactNode } from "react";
import { LayoutDashboard, LogOut } from "lucide-react";
import { NavLink } from "react-router-dom";
import Brand from "./Brand";
import { useAuth } from "../hooks/useAuth";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  return (
    <div className="workspace">
      <aside className="workspace-sidebar">
        <Brand />
        <nav aria-label="Main navigation">
          <NavLink end to="/dashboard" className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}><LayoutDashboard size={20} /> Overview</NavLink>
        </nav>
        <button type="button" onClick={logout} className="nav-item sidebar-logout"><LogOut size={19} /> Sign out</button>
      </aside>
      <div className="workspace-body">
        <header className="workspace-header">
          <div className="mobile-brand"><Brand /></div>
          <span className="desktop-heading">Overview</span>
          <div className="header-user"><span className="avatar">{user?.name.slice(0, 1).toUpperCase() || "U"}</span><span className="header-name">{user?.name}</span>
            <button type="button" onClick={logout} className="mobile-logout" aria-label="Sign out"><LogOut size={20} /></button>
          </div>
        </header>
        <main className="workspace-content">{children}</main>
      </div>
    </div>
  );
}
