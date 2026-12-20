import type { ReactNode } from "react";
import { ArrowLeftRight, LayoutDashboard, LogOut, Plus, Store, Tractor } from "lucide-react";
import { NavLink, useLocation } from "react-router-dom";
import Brand from "./Brand";
import { useAuth } from "../hooks/useAuth";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const heading = location.pathname.startsWith("/exchanges") ? "Exchange requests" : location.pathname.endsWith("/exchange") ? "Request exchange" : location.pathname.startsWith("/equipment/mine")
    ? "My listings"
    : location.pathname.startsWith("/equipment/new")
      ? "Create listing"
      : location.pathname.includes("/edit")
        ? "Edit listing"
        : location.pathname.startsWith("/equipment/")
          ? "Equipment details"
          : location.pathname.startsWith("/marketplace")
            ? "Marketplace"
            : "Overview";
  return (
    <div className="workspace">
      <aside className="workspace-sidebar">
        <Brand />
        <nav aria-label="Main navigation">
          <NavLink end to="/dashboard" className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}><LayoutDashboard size={20} /> Overview</NavLink>
          <NavLink to="/marketplace" className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}><Store size={20} /> Marketplace</NavLink>
          <NavLink to="/equipment/mine" className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}><Tractor size={20} /> My listings</NavLink>
          <NavLink to="/exchanges" className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}><ArrowLeftRight size={20} /> Exchanges</NavLink>
          <NavLink to="/equipment/new" className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}><Plus size={20} /> Add equipment</NavLink>
        </nav>
        <button type="button" onClick={logout} className="nav-item sidebar-logout"><LogOut size={19} /> Sign out</button>
      </aside>
      <div className="workspace-body">
        <header className="workspace-header">
          <div className="mobile-brand"><Brand /></div>
          <span className="desktop-heading">{heading}</span>
          <div className="header-user"><span className="avatar">{user?.name.slice(0, 1).toUpperCase() || "U"}</span><span className="header-name">{user?.name}</span>
            <button type="button" onClick={logout} className="mobile-logout" aria-label="Sign out"><LogOut size={20} /></button>
          </div>
        </header>
        <nav className="workspace-mobile-nav" aria-label="Main navigation">
          <NavLink end to="/dashboard" className={({ isActive }) => `mobile-nav-link ${isActive ? "active" : ""}`}><LayoutDashboard size={17} /> Overview</NavLink>
          <NavLink to="/marketplace" className={({ isActive }) => `mobile-nav-link ${isActive ? "active" : ""}`}><Store size={17} /> Market</NavLink>
          <NavLink to="/equipment/mine" className={({ isActive }) => `mobile-nav-link ${isActive ? "active" : ""}`}><Tractor size={17} /> My listings</NavLink>
          <NavLink to="/exchanges" className={({ isActive }) => `mobile-nav-link ${isActive ? "active" : ""}`}><ArrowLeftRight size={17} /> Exchanges</NavLink>
          <NavLink to="/equipment/new" className={({ isActive }) => `mobile-nav-link ${isActive ? "active" : ""}`}><Plus size={17} /> Add</NavLink>
        </nav>
        <main className="workspace-content">{children}</main>
      </div>
    </div>
  );
}
