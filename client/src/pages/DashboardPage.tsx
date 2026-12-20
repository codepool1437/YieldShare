import { ArrowLeftRight, Mail, MapPin, Tractor, Wheat } from "lucide-react";
import DashboardLayout from "../components/DashboardLayout";
import { useAuth } from "../hooks/useAuth";

export default function DashboardPage() {
  const { user } = useAuth();
  if (!user) return null;
  return <DashboardLayout>
    <div className="dashboard-heading"><h1>Welcome, {user.name.split(/\s+/)[0]}.</h1><p>Your YieldShare account is ready.</p></div>
    <section className="dashboard-hero">
      <img src="/harvest.jpg" alt="" />
      <div className="dashboard-hero-content"><h2>Make more of your harvest.</h2><p>Share farming equipment and exchange produce with your community.</p></div>
    </section>
    <div className="dashboard-grid">
      <section className="dashboard-card">
        <h2>Your profile</h2>
        <div className="profile-line"><span className="avatar large">{user.name.slice(0, 1).toUpperCase()}</span><div className="min-w-0"><strong>{user.name}</strong><p>YieldShare member</p></div></div>
        <dl className="profile-details"><div><dt><Mail size={17} /> Email</dt><dd>{user.email}</dd></div><div><dt><MapPin size={17} /> Location</dt><dd>{user.location}</dd></div></dl>
      </section>
      <section className="dashboard-card">
        <h2>How YieldShare works</h2>
        <div className="feature-line"><span><Tractor size={21} /></span><div><strong>Share equipment</strong><p>List machinery that other farmers can use.</p></div></div>
        <div className="feature-line"><span><Wheat size={21} /></span><div><strong>Offer produce</strong><p>Propose an exchange for equipment access.</p></div></div>
        <div className="feature-line"><span><ArrowLeftRight size={21} /></span><div><strong>Manage exchanges</strong><p>Review offers and agree on a booking date.</p></div></div>
        <p className="pending-note">Marketplace and exchange features are not available yet.</p>
      </section>
    </div>
  </DashboardLayout>;
}
