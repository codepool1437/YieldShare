import {useEffect,useReducer} from "react"
import {Heart} from 'lucide-react'
import {useAuth} from '../hooks/useAuth'
import {demo,sampleStorage} from '../services/demo'
export function useSaves(){
 const {user}=useAuth()
 const [,refresh]=useReducer(n=>n+1,0); useEffect(()=>{window.addEventListener("saved",refresh);return()=>window.removeEventListener("saved",refresh)},[])
 const key='ys.saved.'+(demo?'sample.':'')+(user?.id||'guest')
 const store = demo ? sampleStorage() : localStorage
 const ids:string[]=JSON.parse(store.getItem(key)||'[]')
 function toggle(id:string){
  store.setItem(key,JSON.stringify(ids.includes(id)?ids.filter(i=>i!==id):[id,...ids]))
  window.dispatchEvent(new CustomEvent('saved',{detail:!ids.includes(id)}))
 }
 return {ids,toggle}
}
export function Save({id}:{id:string}){
 const {ids,toggle}=useSaves()
 const active=ids.includes(id)
 return <button className="savebtn" aria-label={active?'Remove from saved':'Save equipment'} aria-pressed={active} onClick={()=>toggle(id)}><Heart size={19} fill={active?'currentColor':'none'}/></button>
}
