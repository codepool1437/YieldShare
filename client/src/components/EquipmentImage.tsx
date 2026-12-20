import { useState } from "react";
import { Tractor, Droplets, Wheat, Sprout, SprayCan, Wrench } from "lucide-react";
import type { EquipmentCategory } from "../types/equipment";

const icons = { Tractor, Harvester: Wheat, Irrigation: Droplets, Tillage: Sprout, Sprayer: SprayCan, Other: Wrench };
export default function EquipmentImage({ src, alt, className = "", category = "Other" }: {
  src?: string; alt: string; className?: string; category?: EquipmentCategory;
}) {
  const [failedSrc, setFailedSrc] = useState<string>();
  let safe = false;
  try { const url = new URL(src || ""); safe = ["http:", "https:"].includes(url.protocol) && !url.username && !url.password; } catch { /* fallback */ }
  if (!src || !safe || failedSrc === src) {
    const Icon = icons[category] || Wrench;
    return <div className={`equipment-image-fallback ${className}`} role="img" aria-label={`No photo available for ${alt}`}>
      <div className="equipment-placeholder-mark"><Icon size={42} strokeWidth={1.5} aria-hidden /></div>
    </div>;
  }
  return <img className={className} src={src} alt={alt} loading="lazy" decoding="async" referrerPolicy="no-referrer" onError={() => setFailedSrc(src)} />;
}
