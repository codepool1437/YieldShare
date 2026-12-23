import { CalendarDays, Check, MapPin, Wheat, X, LoaderCircle } from "lucide-react";
import type { Exchange, ExchangeDirection } from "../types/exchange";
import { todayInIndia, formatBookingDate } from "../utils/bookingDate";

export default function ExchangeCard({ exchange, direction, busy, onDecision }: {
  exchange: Exchange; direction: ExchangeDirection; busy: boolean; onDecision: (id: string, decision: "accepted" | "rejected" | "cancelled") => void;
}) {
  const canDecide = direction === "received" && exchange.status === "pending";
  const past = exchange.requestedDate < todayInIndia();
  const label = { pending: "Pending", accepted: "Accepted", rejected: "Rejected", cancelled:"Cancelled" }[exchange.status];
  return <article className="dashboard-card exchange-card">
    <div className="exchange-card-header"><div><h2>{exchange.equipmentName}</h2><p>{direction === "received" ? "From" : "Owner"}: {direction === "received" ? exchange.requesterName : exchange.ownerName}</p></div><span className={`exchange-status status-${exchange.status}`}>{label}</span></div>
    <dl className="exchange-facts">
      <div><dt><CalendarDays size={17} /> Booking date</dt><dd>{formatBookingDate(exchange.requestedDate)}</dd></div>
      <div><dt><Wheat size={17} /> Produce offered</dt><dd>{exchange.quantity.toLocaleString("en-IN")} {exchange.unit} of {exchange.produceType}</dd></div>
      <div><dt><MapPin size={17} /> Location</dt><dd>{exchange.equipmentLocation}</dd></div>
    </dl>
    {exchange.message && <div className="exchange-message"><strong>Message</strong><p>{exchange.message}</p></div>}
    {exchange.status === "accepted" && <p className="booking-confirmed">{past ? "Booking date has passed; exchange completion is not tracked." : "Equipment reserved for this date."}</p>}
    {exchange.status==='accepted' && !past && <a className="button-secondary" download="YieldShare.ics" href={calendar(exchange)}>Add to calendar</a>}
    {((direction==="sent"&&exchange.status==="pending")||(exchange.status==="accepted"&&exchange.requestedDate>todayInIndia()))&&<button type="button" style={{marginTop:12}} className="button-secondary button-danger" disabled={busy} onClick={()=>onDecision(exchange.id,"cancelled")}>{exchange.status==="pending"?"Withdraw offer":"Cancel booking"}</button>}
    {canDecide && <div className="exchange-card-actions">
      {past && <p className="field-hint">This date has passed. You can reject the request.</p>}
      <button className="button-secondary button-danger" disabled={busy} onClick={() => onDecision(exchange.id, "rejected")} type="button"><X size={17} /> Reject</button>
      <button className="button-primary" disabled={busy || past} onClick={() => onDecision(exchange.id, "accepted")} type="button">{busy ? <LoaderCircle size={17} className="animate-spin" /> : <Check size={17} />} Accept</button>
    </div>}
  </article>;
}

function calendar(e:Exchange){
 const start=e.requestedDate.replace(/-/g,'')
 const end=new Date(e.requestedDate);end.setUTCDate(end.getUTCDate()+1)
 const escape=(v:string)=>v.replace(/\\/g,'\\\\').replace(/\r?\n|\r/g,'\\n').replace(/[,;]/g,'\\$&')
 const stamp=new Date().toISOString().replace(/[-:]/g,'').split('.')[0]+'Z'
 const data=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//YieldShare//Equipment//EN','BEGIN:VEVENT','UID:'+e.id+'@yieldshare','DTSTAMP:'+stamp,'DTSTART;VALUE=DATE:'+start,'DTEND;VALUE=DATE:'+end.toISOString().slice(0,10).replace(/-/g,''),'SUMMARY:'+escape(e.equipmentName),'LOCATION:'+escape(e.equipmentLocation),'DESCRIPTION:'+escape(e.quantity+' '+e.unit+' of '+e.produceType),'END:VEVENT','END:VCALENDAR',''].join('\r\n')
 return 'data:text/calendar;charset=utf-8,'+encodeURIComponent(data)
}
