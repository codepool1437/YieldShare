import {Count} from "../components/Motion";
import { ArrowLeftRight, Mail, MapPin, Tractor, CalendarCheck, Send, Inbox, Store } from "lucide-react";
import { Link } from "react-router-dom";
import DashboardLayout from "../components/DashboardLayout";
import { useAuth } from "../hooks/useAuth";
import { useAsyncQuery } from "../hooks/useAsyncQuery";
import { getDashboardSummary } from "../services/exchange.service";
import { EquipmentError } from "../components/EquipmentStates";

export default function DashboardPage() {
  const { user } = useAuth();
  const { data, loading, error, reload } = useAsyncQuery(getDashboardSummary);
  if (!user) return null;
  const stats = [
    { label: "Active listings", value: data?.activeListings, icon: Tractor, to: "/equipment/mine" },
    { label: "Sent pending", value: data?.sentPending, icon: Send, to: "/exchanges?direction=sent&status=pending" },
    { label: "Received pending", value: data?.receivedPending, icon: Inbox, to: "/exchanges?direction=received&status=pending" },
    { label: "Upcoming bookings", value: data?.upcomingBookings, icon: CalendarCheck, to: undefined },
  ];
  return <DashboardLayout>
    <div className="dashboard-heading"><h1>Welcome, {user.name.split(/\s+/)[0]}.</h1><p>Manage your equipment and produce exchanges.</p></div>
    <section className="dashboard-hero"><div className="dashboard-hero-content"><h2>Make more of your harvest.</h2><p>Share farming equipment and exchange produce with your community.</p></div></section>
    {error ? <EquipmentError message={error} onRetry={reload} /> : <section className="dashboard-stats" aria-label="Your activity" aria-busy={loading}>
      {stats.map(({ label, value, icon: Icon, to }) => {
        const content = <><span className="stat-icon"><Icon size={21} aria-hidden /></span><span className="stat-label">{label}</span><Count value={loading ? undefined : value}/></>;
        return to ? <Link to={to} key={label} className="dashboard-stat">{content}</Link> : <div key={label} className="dashboard-stat">{content}</div>;
      })}
    </section>}
    <div className="dashboard-grid">
      <section className="dashboard-card"><h2>Your profile</h2><div className="profile-line"><span className="avatar large">{user.name.slice(0, 1).toUpperCase()}</span><div className="min-w-0"><strong>{user.name}</strong><p>YieldShare member</p></div></div>
        <dl className="profile-details"><div><dt><Mail size={17} /> Email</dt><dd>{user.email}</dd></div><div><dt><MapPin size={17} /> Location</dt><dd>{user.location}</dd></div></dl>
      </section>
      <section className="dashboard-card"><h2>Quick actions</h2><div className="dashboard-shortcuts">
        <Link to="/marketplace"><Store size={20} /><span><strong>Browse equipment</strong><small>Find equipment and propose an exchange</small></span></Link>
        <Link to="/equipment/new"><Tractor size={20} /><span><strong>Share equipment</strong><small>Publish a listing to the marketplace</small></span></Link>
        <Link to="/exchanges?direction=received"><ArrowLeftRight size={20} /><span><strong>Review requests</strong><small>Accept or reject offers from other users</small></span></Link>
      </div></section>
    </div>
  </DashboardLayout>;
}
