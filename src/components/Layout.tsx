import {useState} from 'react'
import {Link, NavLink, Outlet, useNavigate} from 'react-router-dom'
import {Menu, X, MapPin, ArrowUpRight, UserRound, LogOut} from 'lucide-react'
import {useAuth} from '../lib/auth'

export function Layout() {
  const [open,setOpen]=useState(false)
  const {account,signOut}=useAuth()
  const navigate=useNavigate()
  const logout=async()=>{await signOut();navigate('/')}
  return <div className="app-shell">
    <header className="site-header"><div className="container nav-wrap">
      <Link to="/" className="brand"><img src="/assets/findworker-logo.png" alt="FindWorker" /></Link>
      <button className="icon-button mobile-menu" aria-label={open?'Close menu':'Open menu'} onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button>
      <nav className={open?'main-nav open':'main-nav'} onClick={()=>setOpen(false)}>
        <NavLink to="/" end>Home</NavLink><NavLink to="/services">Services</NavLink><NavLink to="/how-it-works">How it works</NavLink>
        {account?.account_type==='WORKER' && <><NavLink to="/worker/dashboard">Dashboard</NavLink><NavLink to="/worker/jobs">Find work</NavLink></>}
      </nav>
      <div className="nav-actions">
        {account ? <><Link className="account-link" to={account.account_type==='WORKER'?'/worker/dashboard':'/account'}><UserRound size={17}/><span>My account</span></Link><button className="btn btn-outline small-btn" onClick={logout}><LogOut size={16}/> Log out</button></> :
          <><Link className="btn btn-ghost small-btn" to="/login">Log in</Link><Link className="btn btn-primary small-btn" to="/register">Get started <ArrowUpRight size={16}/></Link></>}
      </div>
    </div></header>
    <main><Outlet/></main>
    <footer className="footer"><div className="container footer-grid">
      <div><img src="/assets/findworker-logo.png" alt="FindWorker" className="footer-logo"/><p>Good work starts with the right person. Connect with local skills and get everyday work moving.</p></div>
      <div><b>Explore</b><Link to="/services">Services</Link><Link to="/how-it-works">How it works</Link><Link to="/faq">FAQs</Link><Link to="/worker/join">Join as a worker</Link></div>
      <div><b>Your account</b><Link to="/login">Log in</Link><Link to="/register">Create account</Link><Link to="/worker/dashboard">Worker dashboard</Link><Link to="/post-job">Post a job</Link></div>
      <div><b>Need a hand?</b><p>Questions about getting started?</p><Link to="/contact">Contact information</Link></div>
    </div><div className="container footer-bottom">© {new Date().getFullYear()} FindWorker <span><Link to="/privacy">Privacy</Link> · <Link to="/terms">Terms</Link></span></div></footer>
    <div className="mobile-dock"><Link to="/"><MapPin/>Home</Link><Link to="/services"><span className="dock-grid">▦</span>Services</Link><Link to="/worker/join"><UserRound/>Work with us</Link></div>
  </div>
}
