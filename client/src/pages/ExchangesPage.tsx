import { useCallback, useRef, useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import { ArrowDownLeft, ArrowUpRight, Store } from "lucide-react";
import DashboardLayout from "../components/DashboardLayout";
import ExchangeCard from "../components/ExchangeCard";
import { EquipmentEmpty, EquipmentError, EquipmentLoading } from "../components/EquipmentStates";
import PaginationControls from "../components/PaginationControls";
import { FormAlert } from "../components/AuthFeedback";
import { useAsyncQuery } from "../hooks/useAsyncQuery";
import { decideExchange, listExchanges } from "../services/exchange.service";
import { getAuthErrorMessage } from "../services/auth.service";
import type { ExchangeDirection, ExchangeStatus } from "../types/exchange";

export default function ExchangesPage() {
  const [params, setParams] = useSearchParams();
  const location = useLocation();
  const direction: ExchangeDirection = params.get("direction") === "received" ? "received" : "sent";
  const rawStatus = params.get("status");
  const status: ExchangeStatus | "" = rawStatus === "cancelled" || rawStatus === "pending" || rawStatus === "accepted" || rawStatus === "rejected" ? rawStatus : "";
  const page = Math.min(10000, Math.max(1, Number.parseInt(params.get("page") || "1", 10) || 1));
  const [actionError, setActionError] = useState("");
  const [notice, setNotice] = useState((location.state as { notice?: string } | null)?.notice || "");
  const [busyId, setBusyId] = useState<string | null>(null);
  const inFlight = useRef(false);
  const fetcher = useCallback((signal: AbortSignal) => listExchanges({ direction, status: status || undefined, page, pageSize: 12 }, signal), [direction, status, page]);
  const { data, loading, error, reload, setData } = useAsyncQuery(fetcher);
  const change = (nextDirection: ExchangeDirection, nextStatus: ExchangeStatus | "", nextPage = 1) => {
    setActionError(""); setNotice("");
    setParams({ direction: nextDirection, ...(nextStatus ? { status: nextStatus } : {}), page: String(nextPage) });
  };
  async function handleDecision(id: string, decision: "accepted" | "rejected" | "cancelled") {
    if (inFlight.current || !window.confirm(decision==="cancelled"?"Cancel this exchange? Any reserved date will be released.":decision === "accepted" ? "Accept this offer and reserve the equipment for this date?" : "Reject this offer? This decision is final.")) return;
    inFlight.current = true; setBusyId(id); setActionError(""); setNotice("");
    try {
      const updated = await decideExchange(id, decision);
      setData(current => current && ({ ...current, items: current.items.map(item => item.id === id ? updated : item) }));
      setNotice(decision==="cancelled"?"Exchange cancelled.":decision === "accepted" ? "Offer accepted. The equipment is reserved." : "Offer rejected.");
      reload();
    } catch (err) { setActionError(getAuthErrorMessage(err)); }
    finally { inFlight.current = false; setBusyId(null); }
  }
  return <DashboardLayout>
    <div className="equipment-page-heading"><div className="dashboard-heading"><h1>Exchange requests</h1><p>Track your offers and respond to requests for your equipment.</p></div><Link to="/marketplace" className="button-primary"><Store size={18} /> Browse equipment</Link></div>
    <div className="exchange-toolbar">
      <div className="exchange-tabs" role="group" aria-label="Exchange direction">
        <button className={direction === "sent" ? "selected" : ""} aria-pressed={direction === "sent"} onClick={() => change("sent", status)}><ArrowUpRight size={18} /> Sent</button>
        <button className={direction === "received" ? "selected" : ""} aria-pressed={direction === "received"} onClick={() => change("received", status)}><ArrowDownLeft size={18} /> Received</button>
      </div>
      <label className="sr-only" htmlFor="exchange-status">Filter by status</label>
      <select id="exchange-status" className="form-input" value={status} onChange={e => change(direction, e.target.value as ExchangeStatus | "")}><option value="">All statuses</option><option value="pending">Pending</option><option value="accepted">Accepted</option><option value="rejected">Rejected</option><option value="cancelled">Cancelled</option></select>
    </div>
    {actionError && <FormAlert message={actionError} />}
    {notice && <p className="exchange-notice" role="status">{notice}</p>}
    {loading ? <EquipmentLoading /> : error ? <EquipmentError message={error} onRetry={reload} /> : data?.items.length ? <>
      <div className="equipment-result-count"><span>{data.pagination.totalItems} request{data.pagination.totalItems === 1 ? "" : "s"}</span><span>Newest first</span></div>
      <div className="exchange-grid">{data.items.map(item => <ExchangeCard key={item.id} exchange={item} direction={direction} busy={busyId === item.id} onDecision={handleDecision} />)}</div>
      <PaginationControls pagination={data.pagination} onPageChange={nextPage => change(direction, status, nextPage)} />
    </> : <><EquipmentEmpty message={status ? "No requests match this status." : direction === "sent" ? "You have not sent any exchange offers yet." : "No requests received yet."} /><div className="empty-action">{status || page > 1 ? <button className="button-secondary" onClick={() => change(direction, "")}>Reset filters</button> : <Link to={direction === "sent" ? "/marketplace" : "/equipment/new"} className="button-secondary">{direction === "sent" ? "Browse equipment" : "Add equipment"}</Link>}</div></>}
  </DashboardLayout>;
}
