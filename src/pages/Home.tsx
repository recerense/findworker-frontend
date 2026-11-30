import {useEffect,useState} from 'react'
import {Link} from 'react-router-dom'
import {ArrowRight,ArrowUpRight,ShieldCheck,Clock3,MapPin,CheckCircle2,HardHat,Wrench,Paintbrush, Zap, Sparkles, Users} from 'lucide-react'
import {catalogApi,type ServiceCategory} from '../lib/api'
import {Loading,Notice} from '../components/UI'

const icons=[Wrench, Zap, HardHat, Paintbrush, Sparkles, Users]
export default function Home() {
 const [categories,setCategories]=useState<ServiceCategory[]>([])
 const [loading,setLoading]=useState(true); const [error,setError]=useState('')
 useEffect(()=>{catalogApi.categories().then(r=>setCategories(r.data)).catch(e=>setError(e.message)).finally(()=>setLoading(false))},[])
 return <div>
  <section className="hero"><div className="container hero-grid"><div className="hero-copy">
    <div className="eyebrow"><span className="eyebrow-dot"/> YOUR LOCAL WORK, MADE SIMPLE</div>
    <h1>Find the right hands.<br/><span>Get it done right.</span></h1>
    <p className="hero-lead">From everyday home repairs to bigger projects, connect with skilled local workers and make your next task feel simple.</p>
    <div className="hero-buttons"><Link className="btn btn-primary btn-large" to="/services">Explore services <ArrowRight size={18}/></Link><Link className="btn btn-light-outline btn-large" to="/worker/join">I'm a worker <ArrowUpRight size={17}/></Link><Link className="text-link" to="/post-job">Post a job</Link></div>
    <div className="trust-row"><span><ShieldCheck/> Clear profiles</span><span><MapPin/> Local connections</span><span><Clock3/> Your schedule</span></div>
  </div><div className="hero-art"><div className="hero-orbit orbit-one"/><div className="hero-orbit orbit-two"/><div className="hero-card main-hero-card"><div className="hero-card-top"><span className="hero-mini-icon"><Wrench/></span><span className="live-dot">● Explore services</span></div><div className="hero-illustration"><div className="tool-circle"><HardHat size={70}/></div><div className="spark spark-a">✦</div><div className="spark spark-b">✧</div></div><div className="hero-card-bottom"><b>Skills around your neighborhood</b><span>One simple place to get started</span></div></div><div className="floating-chip chip-top"><CheckCircle2/> Easy to get started</div><div className="floating-chip chip-bottom"><MapPin/> Local-first discovery</div></div></div></section>
  <section className="stats-strip"><div className="container stats-inner"><div><b>One place</b><span>for everyday work</span></div><div><b>Simple steps</b><span>from search to connection</span></div><div><b>Built locally</b><span>for Indian communities</span></div></div></section>
  <section className="section"><div className="container"><div className="section-heading"><div><span className="eyebrow eyebrow-light">WHAT DO YOU NEED DONE?</span><h2>Explore popular services</h2><p>Start with a service category and take the next step.</p></div><Link className="text-link" to="/services">View all services <ArrowRight size={17}/></Link></div>
    {error&&<Notice>{error} — check that the backend is running and the API URL is correct.</Notice>}
    {loading?<Loading label="Loading service categories"/>:categories.length===0?<div className="empty-state compact"><h3>Services will appear here</h3><p>We couldn't load service categories right now. Please try again in a moment.</p></div>:<div className="category-grid">{categories.slice(0,8).map((cat,i)=>{const Icon=icons[i%icons.length];return <Link to="/services" className="category-card" key={cat.id}><span className="category-icon"><Icon/></span><b>{cat.name}</b><span>{cat.description||'Explore this service'}</span><ArrowUpRight className="category-arrow" size={18}/></Link>})}</div>}
  </div></section>
  <section className="section section-tint"><div className="container split-section"><div><span className="eyebrow eyebrow-light">HOW FINDFWORKER HELPS</span><h2>A simpler way to get work moving.</h2><p className="section-lead">No complicated process. Tell us what you need, explore the available options, and make an informed choice.</p><Link to="/how-it-works" className="text-link">See how it works <ArrowRight size={17}/></Link></div><div className="steps-list"><div className="step-item"><span>01</span><div><b>Choose a service</b><p>Find the category that matches your task.</p></div></div><div className="step-item"><span>02</span><div><b>Share what you need</b><p>Give a clear description so the right work can be understood.</p></div></div><div className="step-item"><span>03</span><div><b>Connect with confidence</b><p>Use clear information to decide on your next step.</p></div></div></div></div></section>
  <section className="section"><div className="container cta-panel"><div><span className="eyebrow">FOR SKILLED PROFESSIONALS</span><h2>Your skills deserve to be discovered.</h2><p>Create your worker account and start setting up your professional profile.</p></div><Link className="btn btn-white btn-large" to="/worker/join">Join as a worker <ArrowUpRight/></Link></div></section>
 </div>
}
