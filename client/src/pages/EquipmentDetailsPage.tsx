import {useDecision} from "../components/Motion";
import Availability from "../components/Availability";
import {Save} from "../components/Saves";
import { useCallback, useState } from "react";
import { Link, useSearchParams, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, ArrowLeftRight, MapPin, Pencil, Power } from "lucide-react";
import DashboardLayout from "../components/DashboardLayout";
import EquipmentImage from "../components/EquipmentImage";
import { EquipmentError, EquipmentLoading } from "../components/EquipmentStates";
import { useAuth } from "../hooks/useAuth";
import { getAuthErrorMessage } from "../services/auth.service";
import { deactivateEquipment, getEquipment } from "../services/equipment.service";
import { useEquipmentQuery } from "../hooks/useEquipmentQuery";

export default function EquipmentDetailsPage() {
  const {ask,modal}=useDecision();
  const { id = "" } = useParams();
  const { user } = useAuth();
  const [params,setParams]=useSearchParams();
  const navigate = useNavigate();
  const fetcher = useCallback((signal: AbortSignal) => getEquipment(id, signal), [id]);
  const { data: equipment, loading, error, reload } = useEquipmentQuery(fetcher);

  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState("");
  const isOwner = equipment?.owner?.id === user?.id;

  const deactivate = async () => {
    if (busy || !equipment || !(await ask("deactivate"))) return;
    setBusy(true); setActionError("");
    try {
      await deactivateEquipment(equipment.id);
      navigate("/equipment/mine", { replace: true });
    } catch (requestError) {
      setActionError(getAuthErrorMessage(requestError));
    } finally { setBusy(false); }
  };

  return (
    <DashboardLayout>
    {modal}
      <Link className="equipment-back-link" to="/marketplace"><ArrowLeft size={17} /> Back to marketplace</Link>
      {loading ? <EquipmentLoading /> : error ? <EquipmentError message={error} onRetry={reload} /> : equipment && (
        <article className="equipment-detail">
          <Save id={equipment.id}/>
          <EquipmentImage sampleTile={equipment.sampleTile} sampleId={equipment.id} src={equipment.imageUrl} alt={equipment.name} category={equipment.category} className="equipment-detail-image" />
          <div className="equipment-detail-content">
            <div className="equipment-detail-topline">
              <span className="equipment-category-static">{equipment.category}</span>
              <span className={isOwner ? "owner-badge" : "community-badge"}>{equipment.sampleTile!=null?"Demo listing":isOwner ? "Your listing" : "Community listing"}</span>
            </div>
            <h1>{equipment.name}</h1>
            <p className="equipment-detail-description">{equipment.description}</p>
            <div className="equipment-detail-owner">
              <span className="avatar">{equipment.owner?.name.slice(0, 1).toUpperCase() ?? "Y"}</span>
              <div><strong>{equipment.owner?.name ?? "YieldShare member"}</strong><p>Equipment owner</p></div>
            </div>
            <p className="equipment-detail-location"><MapPin aria-hidden="true" size={18} />{equipment.location}</p>
            <Availability key={equipment.id} id={equipment.id} value={params.get("day")||""} choose={day=>setParams(day?{day}:{},{replace:true})}/>
            {actionError && <p role="alert" className="form-alert equipment-action-error">{actionError}</p>}
            {!isOwner && equipment.sampleTile==null && equipment.owner && <div className="equipment-detail-actions"><Link className="button-primary" to={`/equipment/${equipment.id}/exchange?${params.toString()}`}><ArrowLeftRight size={18} /> Request exchange</Link></div>}
            {isOwner && (
              <div className="equipment-detail-actions">
                <Link className="button-primary" to={`/equipment/${equipment.id}/edit`}><Pencil size={17} /> Edit listing</Link>
                <button className="button-secondary button-danger" onClick={() => void deactivate()} type="button" disabled={busy}><Power size={17} /> {busy ? "Deactivating…" : "Deactivate listing"}</button>
              </div>
            )}
          </div>
        </article>
      )}
    </DashboardLayout>
  );
}
