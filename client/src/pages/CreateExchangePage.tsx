import { useCallback } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, MapPin } from "lucide-react";
import DashboardLayout from "../components/DashboardLayout";
import EquipmentImage from "../components/EquipmentImage";
import { EquipmentError, EquipmentLoading } from "../components/EquipmentStates";
import ExchangeForm from "../components/ExchangeForm";
import { useAsyncQuery } from "../hooks/useAsyncQuery";
import { useAuth } from "../hooks/useAuth";
import { getEquipment } from "../services/equipment.service";
import { createExchange, getAvailability } from "../services/exchange.service";
import type { ExchangeInput } from "../types/exchange";

export default function CreateExchangePage() {
  const { id = "" } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const fetcher = useCallback(async (signal: AbortSignal) => {
    const [equipment, availability] = await Promise.all([getEquipment(id, signal), getAvailability(id, signal)]);
    return { equipment, availability };
  }, [id]);
  const { data, loading, error, reload } = useAsyncQuery(fetcher);
  async function submit(input: ExchangeInput) {
    await createExchange(input);
    navigate("/exchanges?direction=sent", { replace: true, state: { notice: "Your offer has been sent to the equipment owner." } });
  }
  return <DashboardLayout>
    <Link className="equipment-back-link" to={`/equipment/${id}`}><ArrowLeft size={17} /> Back to equipment</Link>
    <div className="dashboard-heading equipment-page-heading"><div><h1>Request an exchange</h1><p>Offer produce in return for a day of equipment access.</p></div></div>
    {loading ? <EquipmentLoading /> : error ? <EquipmentError message={error} onRetry={reload} /> : data && (
      data.equipment.sampleTile!=null ? <p>Sample listing only. Choose a community listing to send an offer.</p> : data.equipment.owner?.id === user?.id ? <div className="equipment-state" role="alert">You cannot request your own equipment.</div> :
      <div className="exchange-create-grid">
        <ExchangeForm equipmentId={id} bookedDates={data.availability.bookedDates} onSubmit={submit} />
        <aside className="dashboard-card exchange-equipment-summary">
          <EquipmentImage sampleTile={data.equipment.sampleTile} sampleId={data.equipment.id} className="equipment-card-image" category={data.equipment.category} src={data.equipment.imageUrl} alt={data.equipment.name} />
          <h2>{data.equipment.name}</h2><p><MapPin size={16} /> {data.equipment.location}</p><p>Owner: {data.equipment.owner?.name || "YieldShare member"}</p>
        </aside>
      </div>
    )}
  </DashboardLayout>;
}
