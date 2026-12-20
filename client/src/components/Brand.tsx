import { Sprout } from "lucide-react";
import { Link } from "react-router-dom";

export default function Brand() {
  return (
    <Link className="brand" to="/" aria-label="YieldShare home">
      <span className="brand-mark"><Sprout size={25} strokeWidth={2} aria-hidden /></span>
      <span>Yield<span className="brand-accent">Share</span><span className="brand-dot">.</span></span>
    </Link>
  );
}
