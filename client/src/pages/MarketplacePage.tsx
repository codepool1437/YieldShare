import { useCallback, useState } from "react";
import { Link } from "react-router-dom";
import { Plus } from "lucide-react";
import DashboardLayout from "../components/DashboardLayout";
import EquipmentCard from "../components/EquipmentCard";
import { EquipmentEmpty, EquipmentError, EquipmentLoading } from "../components/EquipmentStates";
import MarketplaceFilters from "../components/MarketplaceFilters";
import PaginationControls from "../components/PaginationControls";
import { getMarketplace } from "../services/equipment.service";
import { useEquipmentQuery } from "../hooks/useEquipmentQuery";
import { useAuth } from "../hooks/useAuth";
import type { EquipmentCategory } from "../types/equipment";

export default function MarketplacePage() {
  const { user } = useAuth();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<EquipmentCategory | "">("");
  const [page, setPage] = useState(1);
  const fetcher = useCallback((signal: AbortSignal) => getMarketplace({ search: search.trim() || undefined, category: category || undefined, page, pageSize: 12 }, signal), [search, category, page]);
  const { data: result, loading, error, reload } = useEquipmentQuery(fetcher, search ? 250 : 0);
  const hasFilter = Boolean(search.trim() || category);
  const reset = () => { setSearch(""); setCategory(""); setPage(1); };
  return <DashboardLayout>
    <div className="equipment-page-heading">
      <div className="dashboard-heading"><h1>Equipment marketplace</h1><p>Find farming equipment shared by your community.</p></div>
      <Link className="button-primary" to="/equipment/new"><Plus size={18} aria-hidden /> Add equipment</Link>
    </div>
    <div className="marketplace-toolbar"><MarketplaceFilters search={search} category={category} onSearchChange={value => { setSearch(value); setPage(1); }} onCategoryChange={value => { setCategory(value); setPage(1); }} /></div>
    {loading ? <EquipmentLoading /> : error ? <EquipmentError message={error} onRetry={reload} /> : result?.items.length ? <>
      <div className="equipment-result-count"><span>{result.pagination.totalItems} listing{result.pagination.totalItems === 1 ? "" : "s"}</span><span>Newest first</span></div>
      <div className="equipment-grid">{result.items.map(equipment => <EquipmentCard key={equipment.id} equipment={equipment} isOwner={equipment.owner?.id === user?.id} />)}</div>
      <PaginationControls pagination={result.pagination} onPageChange={setPage} />
    </> : <>
      <EquipmentEmpty message={hasFilter ? "No equipment matches your filters." : "No active listings yet. Share equipment to get started."} />
      <div className="empty-action">{hasFilter ? <button className="button-secondary" onClick={reset}>Clear filters</button> : page > 1 ? <button className="button-secondary" onClick={() => setPage(1)}>Back to first page</button> : <Link className="button-primary" to="/equipment/new"><Plus size={18} /> Add equipment</Link>}</div>
    </>}
  </DashboardLayout>;
}
