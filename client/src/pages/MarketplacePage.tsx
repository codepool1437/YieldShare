import {reduceMotion} from '../components/Motion'
import {useCallback,useState,useRef} from 'react'
import {Search,MapPin,CalendarDays,Tractor,Wheat,Droplets,Sprout,SprayCan,Wrench,LayoutGrid,X,ArrowUpRight,Check,SlidersHorizontal} from 'lucide-react'
import {Link,useSearchParams} from 'react-router-dom'
import DashboardLayout from '../components/DashboardLayout'
import EquipmentCard from '../components/EquipmentCard'
import EquipmentImage from '../components/EquipmentImage'
import {EquipmentEmpty,EquipmentError,EquipmentLoading} from '../components/EquipmentStates'
import PaginationControls from '../components/PaginationControls'
import {getEquipment,getMarketplace} from '../services/equipment.service'
import {useEquipmentQuery} from '../hooks/useEquipmentQuery'
import {useAuth} from '../hooks/useAuth'
import {EQUIPMENT_CATEGORIES,type EquipmentCategory,type Equipment} from '../types/equipment'
import {todayInIndia} from '../utils/bookingDate'
import {demo} from '../services/demo'
import {useSaves} from '../components/Saves'
const icons=[LayoutGrid,Tractor,Wheat,Droplets,Sprout,SprayCan,Wrench]
export default function MarketplacePage({saved=false}:{saved?:boolean}){
 const {user}=useAuth(),{ids}=useSaves(),keys=ids.join(',')
 const [params,setParams]=useSearchParams()
 const search=params.get('q')||'',place=params.get('place')||'',day=params.get('day')||'',category=(params.get('category')||'') as EquipmentCategory|'',page=Math.max(1,Number(params.get('page'))||1),sort=params.get('sort')==='name'?'name':undefined
 function change(key:string,value:string){const p=new URLSearchParams(params);p.delete('page');if(value)p.set(key,value);else p.delete(key);setParams(p,{replace:true})}
 const [chosen,pick]=useState<Equipment[]>([])
 const dialog=useRef<HTMLDialogElement>(null)
 const fetcher=useCallback(async(signal:AbortSignal)=>{
 if(!saved)return getMarketplace({search:search.trim()||undefined,place:place.trim()||undefined,day:day||undefined,category:category||undefined,page,sort,pageSize:12},signal)
 const list=keys?keys.split(','):[]
 const items=(await Promise.all(list.slice((page-1)*12,page*12).map(id=>getEquipment(id,signal).catch(e=>{if(e.response?.status===404||demo)return null;throw e})))).filter((e):e is Equipment=>!!e)
 return {items,pagination:{page,pageSize:12,totalItems:list.length,totalPages:Math.ceil(list.length/12)}}
 },[search,place,day,category,page,sort,saved,saved?keys:''])
 const {data,loading,error,reload}=useEquipmentQuery(fetcher,search||place?300:0)
 const reset=()=>setParams({})
 return <DashboardLayout>
 {!saved?<><section className="land"><div className="ys-scenery" aria-hidden="true"/>
 <div className="eyeline"><span/> FARM EQUIPMENT EXCHANGE {demo&&<b>Demo</b>}</div>
 <h1>Borrow equipment.<br/><em>Share your harvest.</em></h1>
 <p>Find local machinery and offer produce for a day of use.</p>
 <form className="finder" onSubmit={e=>{e.preventDefault();document.getElementById('results')?.scrollIntoView({behavior:reduceMotion()?'auto':'smooth'})}}>
 <label><Search/><input aria-label="Search equipment" placeholder="What do you need?" maxLength={100} value={search} onChange={e=>change('q',e.target.value)}/></label>
 <label><MapPin/><input aria-label="Location" placeholder="Town or village" maxLength={100} value={place} onChange={e=>change('place',e.target.value)}/></label>
 <label><CalendarDays/><input aria-label="Booking date" type="date" min={todayInIndia()} value={day} onChange={e=>change('day',e.target.value)}/></label>
 <button><Search size={18}/> Search</button></form></section>
 <div className="chips">{['',...EQUIPMENT_CATEGORIES].map((cat,i)=>{const Icon=icons[i];return <button key={cat} aria-pressed={cat===category} onClick={()=>change('category',cat)}><Icon size={18}/>{cat||'All equipment'}</button>})}</div></>:<div className="dashboard-heading"><h1>Saved equipment</h1><p>Your shortlist on this device.</p></div>}
 <div id="results" className="sectionline"><h2>{saved?'Your shortlist':day?'Available on your date':'Explore equipment'} <small aria-live="polite">{data?.pagination.totalItems??"…"}</small></h2>
 {!saved&&<div>{params.size>0&&<button onClick={reset}>Clear filters</button>}<label><SlidersHorizontal size={16}/><select aria-label="Sort equipment" value={sort||''} onChange={e=>change('sort',e.target.value)}><option value="">Newest first</option><option value="name">Name A–Z</option></select></label></div>}</div>
 {loading&&!data?<EquipmentLoading/>:error?<EquipmentError message={error} onRetry={reload}/>:data?.items.length?<><div className="equipment-grid" aria-busy={loading} ref={el=>{if(el)el.inert=loading}}>{data.items.map(e=>{
 const active=chosen.some(x=>x.id===e.id)
 return <div className="pick" key={e.id}><EquipmentCard equipment={e} isOwner={e.owner?.id===user?.id}/><button className="compare" aria-pressed={active} disabled={!active&&chosen.length===3} onClick={()=>pick(active?chosen.filter(x=>x.id!==e.id):[...chosen,e])}><span>{active&&<Check size={12}/>}</span> Compare</button></div>
 })}</div><PaginationControls pagination={data.pagination} onPageChange={p=>{change('page',String(p));document.getElementById('results')?.scrollIntoView({behavior:reduceMotion()?'auto':'smooth'})}}/></>:<><EquipmentEmpty message={saved?'No available listings saved here. Tap a heart to save equipment.':'No listings match. Try a different location or date.'}/><div className="empty-action"><Link className="button-primary" to="/marketplace">Browse all equipment</Link></div></>}
 {!!chosen.length&&<div className="tray"><span key={chosen.length}>{chosen.length} of 3 selected</span><button disabled={chosen.length<2} onClick={()=>dialog.current?.showModal()}>Compare</button><button aria-label="Clear comparison" onClick={()=>pick([])}><X size={18}/></button></div>}
 <dialog className="comparison" ref={dialog}><div className="sectionline"><h2>Compare equipment</h2><button aria-label="Close" onClick={()=>dialog.current?.close()}><X/></button></div><div className="columns">{chosen.map(e=><div key={e.id}><EquipmentImage sampleTile={e.sampleTile} sampleId={e.id} src={e.imageUrl} alt={e.name} className="equipment-card-image"/><strong>{e.sampleTile!=null?"Demo · ":""}{e.name}</strong><p>{e.category} · {e.location}</p><p>{e.owner?.name}</p><p>{e.description}</p><Link className="button-secondary" to={'/equipment/'+e.id}>View details <ArrowUpRight size={16}/></Link></div>)}</div></dialog>
 </DashboardLayout>
}
