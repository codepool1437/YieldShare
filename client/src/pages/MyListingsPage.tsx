import {useDecision} from "../components/Motion";
import { useCallback, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Plus } from "lucide-react";
import DashboardLayout from "../components/DashboardLayout";
import EquipmentCard from "../components/EquipmentCard";
import { EquipmentEmpty, EquipmentError, EquipmentLoading } from "../components/EquipmentStates";
import PaginationControls from "../components/PaginationControls";
import { getAuthErrorMessage } from "../services/auth.service";
import { deactivateEquipment, getMyEquipment } from "../services/equipment.service";
import { useEquipmentQuery } from "../hooks/useEquipmentQuery";

export default function MyListingsPage() {
  const {ask,modal}=useDecision();
  const [page, setPage] = useState(1);
  const [actionError, setActionError] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const busyRef = useRef(false);
  const fetcher = useCallback((signal: AbortSignal) => getMyEquipment({ page, pageSize: 12 }, signal), [page]);
  const { data: result, loading, error, reload, setData } = useEquipmentQuery(fetcher);

  async function handleDeactivate(id: string) {
    if (busyRef.current || !(await ask("deactivate"))) return;
    busyRef.current = true; setBusyId(id); setActionError("");
    try {
      await deactivateEquipment(id);
      setData(current => current && ({ ...current, items: current.items.map(item => item.id === id ? { ...item, isActive: false } : item) }));
      reload();
    } catch (err) { setActionError(getAuthErrorMessage(err)); }
    finally { busyRef.current = false; setBusyId(null); }
  }

  return <DashboardLayout>
    {modal}
    <div className="equipment-page-heading">
      <div className="dashboard-heading"><h1>My listings</h1><p>Manage your equipment and view previously deactivated listings.</p></div>
      <Link className="button-primary" to="/equipment/new"><Plus size={18} aria-hidden /> Add equipment</Link>
    </div>
    {actionError && <p className="form-alert equipment-action-error" role="alert">{actionError}</p>}
    {loading ? <EquipmentLoading /> : error ? <EquipmentError message={error} onRetry={reload} /> : result?.items.length ? <>
      <div className="equipment-result-count"><span>{result.pagination.totalItems} total listing{result.pagination.totalItems === 1 ? "" : "s"}</span><span>Includes deactivated listings</span></div>
      <div className="equipment-grid">{result.items.map(equipment => <EquipmentCard key={equipment.id} equipment={equipment} isOwner busy={busyId === equipment.id} onDeactivate={handleDeactivate} />)}</div>
      <PaginationControls pagination={result.pagination} onPageChange={setPage} />
    </> : <><EquipmentEmpty message={page > 1 ? "There are no listings on this page." : "You haven't listed any equipment yet."} /><div className="empty-action">{page > 1 ? <button className="button-secondary" onClick={() => setPage(1)}>Back to first page</button> : <Link className="button-primary" to="/equipment/new"><Plus size={18} /> Add equipment</Link>}</div></>}
  </DashboardLayout>;
}
