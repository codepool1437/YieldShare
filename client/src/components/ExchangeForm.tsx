import { useState, type FormEvent } from "react";
import { ArrowRight, CalendarDays, LoaderCircle, Wheat } from "lucide-react";
import { Link,useSearchParams } from "react-router-dom";
import FormField from "./FormField";
import { FormAlert } from "./AuthFeedback";
import { PRODUCE_UNITS, type ExchangeInput, type ProduceUnit } from "../types/exchange";
import { todayInIndia, formatBookingDate } from "../utils/bookingDate";
import { getAuthErrorMessage } from "../services/auth.service";

export default function ExchangeForm({ equipmentId, bookedDates, onSubmit }: {
  equipmentId: string; bookedDates: string[]; onSubmit: (input: ExchangeInput) => Promise<void>;
}) {
  const [params]=useSearchParams(); const [requestedDate, setDate] = useState(params.get("day")||"");
  const [produceType, setProduce] = useState("");
  const [quantity, setQuantity] = useState("");
  const [unit, setUnit] = useState<ProduceUnit>("kg");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const conflict = bookedDates.includes(requestedDate);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setError("");
    const amount = Number(quantity);
    if (!requestedDate || requestedDate < todayInIndia()) return setError("Choose today or a future date.");
    if (conflict) return setError("That date is already booked. Choose another day.");
    if (!produceType.trim() || produceType.trim().length > 100) return setError("Enter the produce you are offering (maximum 100 characters).");
    if (!quantity.trim() || !Number.isFinite(amount) || amount < 0.001 || amount > 1000000) return setError("Enter a quantity between 0.001 and 1,000,000.");
    setBusy(true);
    try { await onSubmit({ equipmentId, requestedDate, produceType: produceType.trim(), quantity: amount, unit, message: message.trim() }); }
    catch (err) { setError(getAuthErrorMessage(err)); }
    finally { setBusy(false); }
  }
  return <form className="equipment-form dashboard-card exchange-form" onSubmit={submit}>
    <h2>Your exchange offer</h2>
    {error && <FormAlert message={error} />}
    <FormField label="Requested booking date" icon={CalendarDays} type="date" min={todayInIndia()} value={requestedDate} onChange={e => setDate(e.target.value)} required disabled={busy} error={conflict ? "Already booked — select a different day." : undefined} hint="One full calendar day in India (IST)." />
    <div className="week">{Array.from({length:7},(_,i)=>{const t=new Date(todayInIndia());t.setUTCDate(t.getUTCDate()+i);const day=t.toISOString().slice(0,10);return <button key={day} type="button" title={bookedDates.includes(day)?"Booked":day} aria-pressed={requestedDate===day} disabled={busy||bookedDates.includes(day)} onClick={()=>setDate(day)}>{formatBookingDate(day).split(" ").slice(0,2).join(" ")}</button>})}</div>
    {bookedDates.length > 0 && <div className="booking-info"><strong>Upcoming booked dates</strong><p>{bookedDates.slice(0, 8).map(formatBookingDate).join(" · ")}{bookedDates.length > 8 ? ` · +${bookedDates.length - 8} more` : ""}</p></div>}
    <FormField label="Produce offered" icon={Wheat} maxLength={100} placeholder="e.g. Wheat, onions, rice" value={produceType} onChange={e => setProduce(e.target.value)} required disabled={busy} />
    <div className="equipment-form-grid">
      <FormField label="Quantity" type="number" min={0.001} max={1000000} step="any" placeholder="e.g. 50" value={quantity} onChange={e => setQuantity(e.target.value)} required disabled={busy} />
      <div className="field"><label htmlFor="produce-unit">Unit</label><select className="form-input" id="produce-unit" value={unit} disabled={busy} onChange={e => setUnit(e.target.value as ProduceUnit)}>{PRODUCE_UNITS.map(item => <option key={item} value={item}>{item}</option>)}</select></div>
    </div>
    <div className="field"><label htmlFor="exchange-message">Message (optional)</label><textarea className="form-input equipment-textarea" id="exchange-message" rows={3} maxLength={500} value={message} onChange={e => setMessage(e.target.value)} disabled={busy} placeholder="Any details about your offer or equipment needs." /><p className="field-hint">{message.length}/500 characters</p></div>
    <p className="field-hint">An offer does not reserve equipment until the owner accepts it. No online payment is involved.</p>
    <div className="equipment-form-actions"><Link className="button-secondary" to={`/equipment/${equipmentId}`}>Cancel</Link><button className="button-primary" disabled={busy || conflict} type="submit">{busy ? <><LoaderCircle className="animate-spin" size={18} /> Sending…</> : <>Send offer <ArrowRight size={18} /></>}</button></div>
  </form>;
}
