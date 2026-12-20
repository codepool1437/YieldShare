import { Link } from "react-router-dom";
import { ArrowUpRight, MapPin, Pencil, Power, UserRound } from "lucide-react";
import type { Equipment } from "../types/equipment";
import EquipmentImage from "./EquipmentImage";

export default function EquipmentCard({ equipment, isOwner = false, onDeactivate, busy = false }: {
  equipment: Equipment; isOwner?: boolean; onDeactivate?: (id: string) => void; busy?: boolean;
}) {
  const path = `/equipment/${equipment.id}`;
  const media = <><EquipmentImage src={equipment.imageUrl} alt={equipment.name} category={equipment.category} className="equipment-card-image" /><span className="equipment-category">{equipment.category}</span></>;
  return <article className={`equipment-card ${!equipment.isActive ? "equipment-archived" : ""}`}>
    {equipment.isActive ? <Link className="equipment-card-image-link" to={path} aria-label={`View ${equipment.name}`}>{media}</Link> : <div className="equipment-card-image-link">{media}</div>}
    <div className="equipment-card-content">
      <div className="equipment-card-title-row">
        <h2>{equipment.isActive ? <Link to={path}>{equipment.name}</Link> : equipment.name}</h2>
        {!equipment.isActive ? <span className="archive-badge">Deactivated</span> : isOwner ? <span className="owner-badge">Your listing</span> : null}
      </div>
      <p className="equipment-card-description">{equipment.description}</p>
      <div className="equipment-card-meta"><span><MapPin size={16} aria-hidden />{equipment.location}</span><span><UserRound size={15} aria-hidden />{equipment.owner?.name ?? "YieldShare member"}</span></div>
      {equipment.isActive && <div className="equipment-card-actions">
        {isOwner && onDeactivate ? <>
          <Link className="button-secondary" to={path + "/edit"}><Pencil size={16} aria-hidden /> Edit</Link>
          <button className="button-secondary button-danger" type="button" disabled={busy} onClick={() => onDeactivate(equipment.id)}><Power size={16} aria-hidden />{busy ? "Deactivating…" : "Deactivate"}</button>
        </> : <Link className="equipment-view-link" to={path}>View details <ArrowUpRight size={16} aria-hidden /></Link>}
      </div>}
    </div>
  </article>;
}
