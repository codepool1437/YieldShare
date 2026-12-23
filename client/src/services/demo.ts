import type { AxiosAdapter } from 'axios'
import type {Equipment,EquipmentCategory} from '../types/equipment'
import type {Exchange} from '../types/exchange'
import {todayInIndia} from '../utils/bookingDate'
export const offline = import.meta.env.MODE === 'demo'
// Full document navigation keeps demo and live clients separate.
export const demo = offline || ['/demo', '/demo/'].includes(window.location.pathname)
export const sampleStorage = () => offline ? localStorage : sessionStorage
export const profiles=['Jaydip Chavan','Meera Patil','Aarav Desai','Kiran More','Suresh Kale'].map((name,i)=>({name,id:'farmer'+i,email:'farmer'+i+'@example.test',location:['Pune','Nashik','Satara','Baramati','Sangli'][i]}))
export const current=()=>profiles.find(u=>u.id===sampleStorage().getItem('ys.profile'))||profiles[0]
const seed:[string,EquipmentCategory,string,number,string][]=[
 ['Mahindra 575 DI','Tractor','Nashik',1,'45 HP tractor with an open cab. Ideal for ploughing and hauling on medium-sized plots.'],
 ['CropMaster Combine','Harvester','Satara',2,'Wide grain header for wheat and rice. Please confirm field access before collection.'],
 ['Disc Plough & Tractor','Tillage','Baramati',3,'Heavy discs for breaking compacted soil before sowing. Tractor included.'],
 ['Rain Bird Sprinkler','Irrigation','Pune',0,'Portable sprinkler set for vegetables and field crops. Bring your own pump.'],
 ['John Deere 5050 D','Tractor','Sangli',4,'50 HP tractor for heavy tillage and haulage. Return with a full fuel tank.'],
 ['FieldPro Boom Sprayer','Sprayer','Nashik',1,'Tractor-mounted sprayer for even coverage across broad rows. Tractor required.'],
 ['Shakti Rotavator','Tillage','Pune',0,'Rotary tiller for seedbed preparation. Check your PTO compatibility before collection.'],
 ['Paddy Combine','Harvester','Satara',2,'Tracked harvester suitable for rice fields. Arrange transport with the owner.']]
const now=()=>new Date().toISOString()
const key='ys.sample.v2'
function initial(){
 const items=seed.map(([name,category,location,i,description],j)=>({id:'seed'+j,name,category,location,description,owner:profiles[i],isActive:true,createdAt:now(),updatedAt:now()}))
 const date=new Date(todayInIndia());date.setUTCDate(date.getUTCDate()+4)
 const offers:Exchange[]=[{id:'first',equipmentId:'seed3',equipmentName:items[3].name,equipmentLocation:'Pune',requesterId:profiles[1].id,ownerId:profiles[0].id,ownerName:profiles[0].name,requesterName:profiles[1].name,produceType:'Onions',quantity:25,unit:'kg',message:'I can collect the set in the morning and return it by sunset.',requestedDate:date.toISOString().slice(0,10),status:'pending',createdAt:now(),updatedAt:now(),decidedAt:null}]
 return {items,offers}
}
export function clearDemo() {
 const store = sampleStorage()
 store.removeItem(key)
 store.removeItem('ys.profile')
 profiles.forEach(p => store.removeItem('ys.saved.sample.' + p.id))
}
export function resetDemo(){
 clearDemo()
 location.hash='/marketplace'
 location.reload()
}
export const adapter:AxiosAdapter=async config=>{
 const db:{items:Equipment[],offers:Exchange[]}=JSON.parse(sampleStorage().getItem(key)||'null')||initial()
 const {items,offers}=db,me=current(),q=config.params||{},path=config.url||'',body=JSON.parse(config.data||'{}')
 const [,resource,id]=path.split('/')
 const page=Number(q.page||1),pageSize=Number(q.pageSize||12)
 function paged(list:unknown[]){return {items:list.slice((page-1)*pageSize,page*pageSize),pagination:{page,pageSize,totalItems:list.length,totalPages:Math.ceil(list.length/pageSize)}}}
 function fail(message:string):never{throw {isAxiosError:true,response:{data:{message}}}}
 function process(){
 if(resource==='auth')return me
 if(resource==='equipment'){
  if(config.method==='post'){
   const entry={...body,id:crypto.randomUUID(),owner:me,isActive:true,createdAt:now(),updatedAt:now()}
   items.unshift(entry);return entry
  }
  if(!id||id==='mine'){
   const list=items.filter(e=>id==='mine'?e.owner?.id===me.id:e.isActive&&(!q.category||e.category===q.category)&&(!q.search||[e.name,e.location,e.description].join(' ').toLowerCase().includes(q.search.toLowerCase()))&&(!q.place||e.location.toLowerCase().includes(q.place.toLowerCase()))&&(!q.day||!offers.some(o=>o.equipmentId===e.id&&o.status==='accepted'&&o.requestedDate===q.day)))
   if(q.sort==='name')list.sort((a,b)=>a.name.localeCompare(b.name))
   return paged(list)
  }
  const item=items.find(i=>i.id===id&&i.isActive)
  if(!item)return fail('Listing unavailable.')
  if(config.method!=='get'){
   if(item.owner?.id!==me.id)return fail('Only the owner can change this listing.')
   Object.assign(item,config.method==='delete'?{isActive:false}:body,{updatedAt:now()})
  }
  return item
 }
 const sent=offers.filter(o=>o.requesterId===me.id),received=offers.filter(o=>o.ownerId===me.id)
 const booked=(eid:string)=>offers.filter(o=>o.equipmentId===eid&&o.status==='accepted').map(o=>o.requestedDate)
 if(id==='summary')return {activeListings:items.filter(i=>i.isActive&&i.owner?.id===me.id).length,sentPending:sent.filter(o=>o.status==='pending').length,receivedPending:received.filter(o=>o.status==='pending').length,upcomingBookings:[...sent,...received].filter(o=>o.status==='accepted'&&o.requestedDate>=todayInIndia()).length}
 if(id==='availability')return {bookedDates:booked(path.split('/')[3]).sort(),timeZone:'Asia/Kolkata'}
 if(config.method==='get')return paged((q.direction==='sent'?sent:received).filter(o=>!q.status||q.status===o.status))
 if(config.method==='post'){
  const e=items.find(i=>i.id===body.equipmentId&&i.isActive)
  if(!e?.owner||e.owner.id===me.id||booked(e.id).includes(body.requestedDate))return fail('Equipment unavailable.')
  if(sent.some(o=>o.status==='pending'&&o.equipmentId===e.id&&o.requestedDate===body.requestedDate))return fail('You already have an offer for this day.')
  const offer={...body,id:crypto.randomUUID(),ownerId:e.owner.id,ownerName:e.owner.name,requesterId:me.id,requesterName:me.name,equipmentLocation:e.location,equipmentName:e.name,status:'pending',createdAt:now(),updatedAt:now(),decidedAt:null}
  offers.unshift(offer);return offer
 }
 if(body.status==='cancelled'){
  const x=offers.find(o=>o.id===id)
  if(!x||!((x.status==='pending'&&x.requesterId===me.id)||(x.status==='accepted'&&x.requestedDate>todayInIndia()&&[x.ownerId,x.requesterId].includes(me.id))))return fail('Cannot cancel this exchange.')
  x.status='cancelled';x.decidedAt=now();return x
 }
 const o=received.find(o=>o.id===id&&o.status==='pending')
 if(!o)return fail('Offer unavailable.')
 if(body.status==='accepted'){
  if(!items.some(e=>e.id===o.equipmentId&&e.isActive)||booked(o.equipmentId).includes(o.requestedDate)||o.requestedDate<todayInIndia())return fail('Date unavailable.')
  offers.filter(x=>x.id!==id&&x.equipmentId===o.equipmentId&&x.requestedDate===o.requestedDate&&x.status==='pending').forEach(x=>{x.status='rejected';x.decidedAt=now()})
 }
 o.status=body.status;o.decidedAt=now();return o
 }
 const data=process();sampleStorage().setItem(key,JSON.stringify(db))
 return {data:{success:true,data},config,status:200,statusText:'OK',headers:{}}
}
