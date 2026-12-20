import { CalendarDays, Check, MapPin, Wheat, X, LoaderCircle } from "lucide-react";
import type { Exchange, ExchangeDirection } from "../types/exchange";
import { todayInIndia, formatBookingDate } from "../utils/bookingDate";

export default function ExchangeCard({ exchange, direction, busy, onDecision }: {
  exchange: Exchange; direction: ExchangeDirection; busy: boolean; onDecision: (id: string, decision: "accepted" | "rejected") => void;
}) {
  const canDecide = direction === "received" && exchange.status === "pending";
  const past = exchange.requestedDate < todayInIndia();
  const label = { pending: "Pending", accepted: "Accepted", rejected: "Rejected" }[exchange.status];
  return <article className="dashboard-card exchange-card">
    <div className="exchange-card-header"><div><h2>{exchange.equipmentName}</h2><p>{direction === "received" ? "From" : "Owner"}: {direction === "received" ? exchange.requesterName : exchange.ownerName}</p></div><span className={`exchange-status status-${exchange.status}`}>{label}</span></div>
    <dl className="exchange-facts">
      <div><dt><CalendarDays size={17} /> Booking date</dt><dd>{formatBookingDate(exchange.requestedDate)}</dd></div>
      <div><dt><Wheat size={17} /> Produce offered</dt><dd>{exchange.quantity.toLocaleString("en-IN")} {exchange.unit} of {exchange.produceType}</dd></div>
      <div><dt><MapPin size={17} /> Location</dt><dd>{exchange.equipmentLocation}</dd></div>
    </dl>
    {exchange.message && <div className="exchange-message"><strong>Message</strong><p>{exchange.message}</p></div>}
    {exchange.status === "accepted" && <p className="booking-confirmed">{past ? "Booking date has passed; exchange completion is not tracked." : "Equipment reserved for this date."}</p>}
    {canDecide && <div className="exchange-card-actions">
      {past && <p className="field-hint">This date has passed. You can reject the request.</p>}
      <button className="button-secondary button-danger" disabled={busy} onClick={() => onDecision(exchange.id, "rejected")} type="button"><X size={17} /> Reject</button>
      <button className="button-primary" disabled={busy || past} onClick={() => onDecision(exchange.id, "accepted")} type="button">{busy ? <LoaderCircle size={17} className="animate-spin" /> : <Check size={17} />} Accept</button>
    </div>}
  </article>;
}
