import {useEffect,useState,type ReactNode} from 'react'
import {Link,NavLink,useLocation} from 'react-router-dom'
import {Heart,Plus,ChevronDown,Menu,ArrowUpRight,X} from 'lucide-react'
import {useAuth} from '../hooks/useAuth'
import {SavedNotice,useTabMotion} from "./Motion"
import Brand from './Brand'
import DemoBar from "./DemoBar"
import {demo,profiles,resetDemo,sampleStorage} from '../services/demo'
export default function DashboardLayout({children}:{children:ReactNode}){
 const {user,logout}=useAuth(),{pathname}=useLocation()
 useTabMotion(pathname)
 const [open,set]=useState('')
 useEffect(()=>{set('');window.scrollTo(0,0)},[pathname])
 useEffect(()=>{const close=(e:KeyboardEvent)=>{if(e.key==='Escape')set('')};window.addEventListener('keydown',close);return()=>window.removeEventListener('keydown',close)},[])
 return <div className="shell" onClick={()=>set('')}>
 {(demo || !user) && <DemoBar />}
 <header className="mast"><div className="bound topbar" onClick={e=>e.stopPropagation()}>
 <Brand/><nav className={open==='nav'?'visible':''}>
 <NavLink to="/marketplace">Marketplace</NavLink><NavLink to="/dashboard">Overview</NavLink><NavLink to="/equipment/mine">My listings</NavLink><NavLink to="/exchanges">Exchanges</NavLink>
 </nav>
 <div className="account"><NavLink className="hearts" aria-label="Saved equipment" to="/saved"><Heart size={21}/></NavLink>
 <Link className="button-primary" to="/equipment/new"><Plus size={18} aria-label="List equipment"/><span>List equipment</span></Link>
 {user?<button aria-label="Account menu" className="identity" aria-expanded={open==='me'} onClick={()=>set(open==='me'?'':'me')}><span>{user.name.split(' ').map(n=>n[0]).join('').slice(0,2)}</span><ChevronDown size={15}/></button>:<Link to="/login">Sign in</Link>}
 <button aria-label="Menu" className="hamb" onClick={()=>set(open==='nav'?'':'nav')}>{open==='nav'?<X/>:<Menu/>}</button></div>
 {open==='me'&&<div className="dropdown"><strong>{user?.name}</strong><Link to="/dashboard">My overview <ArrowUpRight size={16}/></Link>{demo?<><small>Switch demo farmer</small>{profiles.map(p=><button key={p.id} onClick={()=>{sampleStorage().setItem('ys.profile',p.id);location.hash='/marketplace';location.reload()}}>{p.name}{p.id===user?.id?' ✓':''}</button>)}<button onClick={()=>{if(confirm('Replace sample changes with the original listings and offers?'))resetDemo()}}>Reset demo data</button></>:<button onClick={()=>{logout();set('')}}>Sign out</button>}</div>}
 </div></header>
 <SavedNotice/><main key={pathname} className="bound content">{children}</main>
 <footer className="bound foot"><Brand/><span>One day of equipment use in exchange for produce.</span><Link to="/marketplace">Browse equipment ↑</Link></footer>
 </div>
}
