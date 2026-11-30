import { Link } from 'react-router-dom'
import { ArrowRight, UserRound, Tags, Wrench, CalendarDays, Wallet } from 'lucide-react'
import { Notice } from '../components/UI'

function SettingsPage({title,description,icon:Icon,section}:{title:string;description:string;icon:any;section:string}) {
  return <div className="page-wrap"><div className="container narrow-content">
    <div className="page-heading"><span className="eyebrow eyebrow-light">WORKER WORKSPACE / {section.toUpperCase()}</span><h1>{title}</h1><p>{description}</p></div>
    <Notice kind="info">This setting is managed from the worker dashboard in the current release. Open the dashboard to load and save your information through the supplied backend APIs.</Notice>
    <div className="surface-card" style={{marginTop:18,padding:24}}><Icon size={30}/><h2>{title}</h2><p>Sign in with your worker account and use the corresponding dashboard section. Changes are saved through the authenticated FindWorker API.</p><Link to="/worker/dashboard" className="btn btn-primary">Open worker dashboard <ArrowRight size={16}/></Link></div>
  </div></div>
}
export function WorkerProfileSettings(){return <SettingsPage title="Your worker profile" description="Manage your public name, introduction, experience and profile photo URL." icon={UserRound} section="Profile"/>}
export function WorkerCategorySettings(){return <SettingsPage title="Service categories" description="Choose the service categories that describe the work you offer." icon={Tags} section="Categories"/>}
export function WorkerSkillSettings(){return <SettingsPage title="Your skills" description="Maintain the skills customers and job requests should associate with your work." icon={Wrench} section="Skills"/>}
export function WorkerAvailabilitySettings(){return <SettingsPage title="Availability and schedule" description="Set your availability status and weekly working hours." icon={CalendarDays} section="Availability"/>}
export function WorkerPricingSettings(){return <SettingsPage title="Your pricing" description="Set hourly, daily or fixed pricing in your preferred currency." icon={Wallet} section="Pricing"/>}
