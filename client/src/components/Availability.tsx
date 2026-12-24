import {useCallback,useState} from 'react'
import {ChevronLeft,ChevronRight} from 'lucide-react'
import {useEquipmentQuery} from '../hooks/useEquipmentQuery'
import {getAvailability} from '../services/exchange.service'
import {todayInIndia,formatBookingDate} from '../utils/bookingDate'
export default function Availability({id,value,choose}:{id:string,value:string,choose:(d:string)=>void}){
 const {data,error,reload}=useEquipmentQuery(useCallback((signal:AbortSignal)=>getAvailability(id,signal),[id]))
 const today=todayInIndia()
 const [offset,set]=useState(()=>value>=today&&Number.isFinite(Date.parse(value))?Math.floor((Date.parse(value)-Date.parse(today))/604800000):0)
 const days=Array.from({length:7},(_,i)=>new Date(Date.parse(today)+(offset*7+i)*86400000))
 if(error)return <button className="button-secondary" onClick={reload}>Retry availability</button>
 if(!data)return <p>Checking availability…</p>
 return <div className="calendar"><div><strong>{formatBookingDate(days[0].toISOString().slice(0,10))}</strong><button type="button" aria-label="Previous week" disabled={!offset} onClick={()=>set(offset-1)}><ChevronLeft size={17}/></button><button type="button" aria-label="Next week" onClick={()=>set(offset+1)}><ChevronRight size={17}/></button></div>
 <div key={offset}>{days.map(t=>{const d=t.toISOString().slice(0,10),booked=data.bookedDates.includes(d);return <button type="button" key={d} title={booked?'Booked':formatBookingDate(d)} disabled={booked} aria-pressed={value===d} onClick={()=>choose(value===d?'':d)}><small>{t.toLocaleString('en-GB',{weekday:'short',timeZone:'UTC'})}</small>{t.getUTCDate()}</button>})}</div>
 <small>{value?formatBookingDate(value)+(data.bookedDates.includes(value)?' · Already booked':' · Full day, IST'):'Select a day · Crossed dates are booked'}</small></div>
}
