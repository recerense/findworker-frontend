import {useEffect,useState} from 'react'
import {Link} from 'react-router-dom'
import {ArrowUpRight} from 'lucide-react'
import {catalogApi,type ServiceCategory} from '../lib/api'
import {Notice,Loading,Empty} from '../components/UI'
export default function Services(){
 const [items,setItems]=useState<ServiceCategory[]>([]),[loading,setLoading]=useState(true),[error,setError]=useState('')
 const load=()=>{setLoading(true);setError('');catalogApi.categories().then(r=>setItems(r.data)).catch(e=>setError(e.message)).finally(()=>setLoading(false))}
 useEffect(()=>{load()},[])
 return <div className="page-wrap"><div className="container"><div className="page-heading"><span className="eyebrow eyebrow-light">FIND YOUR SERVICE</span><h1>What can we help you with?</h1><p>Browse the service categories available on FindWorker.</p></div>{error&&<Notice>{error}<button className="inline-button" onClick={load}>Try again</button></Notice>}{loading?<Loading label="Loading services"/>:items.length?<div className="service-list">{items.map((item,i)=><article className="service-row" key={item.id}><div className="service-number">{String(i+1).padStart(2,'0')}</div><div className="service-info"><h2>{item.name}</h2><p>{item.description||'Connect with people offering this service in your area.'}</p></div><Link to="/register" className="round-arrow" aria-label={`Get started with ${item.name}`}><ArrowUpRight/></Link></article>)}</div>:<Empty title="No service categories yet" copy="Service categories have not been added to the catalog. Please check back later."/>}</div></div>
}
