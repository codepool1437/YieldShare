import { useCallback } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import DashboardLayout from "../components/DashboardLayout";
import EquipmentForm from "../components/EquipmentForm";
import { EquipmentError, EquipmentLoading } from "../components/EquipmentStates";
import { useAuth } from "../hooks/useAuth";
import { getAuthErrorMessage } from "../services/auth.service";
import { getEquipment, updateEquipment } from "../services/equipment.service";
import type { EquipmentInput } from "../types/equipment";
import { useEquipmentQuery } from "../hooks/useEquipmentQuery";

export default function EditEquipmentPage() {
  const { id = "" } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const fetcher = useCallback((signal: AbortSignal) => getEquipment(id, signal), [id]);
  const { data: equipment, loading, error, reload } = useEquipmentQuery(fetcher);


  const submit = async (input: EquipmentInput) => {
    try {
      const updated = await updateEquipment(id, input);
      navigate(`/equipment/${updated.id}`, { replace: true });
    } catch (requestError) {
      throw new Error(getAuthErrorMessage(requestError));
    }
  };

  const isOwner = equipment?.owner?.id === user?.id;

  return (
    <DashboardLayout>
      <Link className="equipment-back-link" to="/equipment/mine"><ArrowLeft size={17} /> Back to my listings</Link>
      <div className="equipment-page-heading equipment-form-heading">
        <div className="dashboard-heading">
          <h1>Edit equipment</h1>
          <p>Keep your listing details up to date.</p>
        </div>
      </div>
      {loading ? <EquipmentLoading /> : error ? <EquipmentError message={error} onRetry={reload} /> : equipment && !isOwner ? (
        <div className="equipment-state" role="alert">You can only edit your own listings.</div>
      ) : equipment ? (
        <EquipmentForm
          key={equipment.id}
          initialValue={{
            name: equipment.name,
            description: equipment.description,
            category: equipment.category,
            location: equipment.location,
            imageUrl: equipment.imageUrl ?? "",
          }}
          submitLabel="Save changes"
          submittingLabel="Saving…"
          onSubmit={submit}
        />
      ) : <Navigate to="/equipment/mine" replace />}
    </DashboardLayout>
  );
}
