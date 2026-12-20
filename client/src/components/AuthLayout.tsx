import type { ReactNode } from "react";
import { ArrowLeftRight, Tractor, Wheat } from "lucide-react";
import Brand from "./Brand";

export default function AuthLayout({ title, description, children, footer }: {
  title: string; description: string; children: ReactNode; footer: ReactNode;
}) {
  return (
    <main className="auth-layout">
      <section className="auth-main">
        <header className="auth-header"><Brand /></header>
        <div className="auth-content">
          <h1>{title}</h1>
          <p className="auth-description">{description}</p>
          {children}
          <div className="auth-footer">{footer}</div>
        </div>
        <footer className="auth-bottom">YieldShare · Agricultural resource exchange</footer>
      </section>
      <aside className="auth-visual" aria-label="Farmers harvesting crops together">
        <img src="/harvest.jpg" alt="Farmers working together to harvest leafy vegetables" />
        <div className="visual-shade" />
        <div className="visual-copy">
          <div className="exchange-symbol" aria-hidden><Wheat size={21} /><ArrowLeftRight size={19} /><Tractor size={23} /></div>
          <h2>Share resources.<br />Grow together.</h2>
          <p>Exchange your harvest for access to farming equipment and make more of what you already have.</p>
        </div>
      </aside>
    </main>
  );
}
