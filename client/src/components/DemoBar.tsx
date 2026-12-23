import { ArrowRight, CirclePlay, FlaskConical, LogOut } from "lucide-react";
import { demo, offline, clearDemo } from "../services/demo";
import "./DemoBar.css";

export default function DemoBar({ compact = false }: { compact?: boolean }) {
  if (offline) return null;
  return (
    <aside className={`demo-bar${compact ? " demo-inline" : ""}`} aria-label="Interactive demo">
      {demo ? <>
        <span><FlaskConical size={17} aria-hidden /> Demo mode <span className="demo-note">· Changes stay in this tab</span></span>
        <button type="button" onClick={() => {
          clearDemo();
          window.location.replace("/marketplace");
        }}>Exit demo <LogOut size={15} aria-hidden /></button>
      </> : <>
        <span>Explore YieldShare without signing in.</span>
        <a href="/demo#/dashboard"><CirclePlay size={17} aria-hidden /> Try Demo <ArrowRight size={15} aria-hidden /></a>
      </>}
    </aside>
  );
}
