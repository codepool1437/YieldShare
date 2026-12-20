import { useNavigate } from "react-router-dom";
import DashboardLayout from "../components/DashboardLayout";
import EquipmentForm from "../components/EquipmentForm";
import { getAuthErrorMessage } from "../services/auth.service";
import { createEquipment } from "../services/equipment.service";
import type { EquipmentInput } from "../types/equipment";

export default function CreateEquipmentPage() {
  const navigate = useNavigate();

  const submit = async (input: EquipmentInput) => {
    try {
      const equipment = await createEquipment(input);
      navigate(`/equipment/${equipment.id}`, { replace: true });
    } catch (error) {
      throw new Error(getAuthErrorMessage(error));
    }
  };

  return (
    <DashboardLayout>
      <div className="equipment-page-heading equipment-form-heading">
        <div className="dashboard-heading">
          <h1>Share equipment</h1>
          <p>Add the details growers need to find your listing.</p>
        </div>
      </div>
      <EquipmentForm submitLabel="Publish listing" submittingLabel="Publishing…" onSubmit={submit} />
    </DashboardLayout>
  );
}
