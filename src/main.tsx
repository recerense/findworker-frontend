import React from 'react'
import ReactDOM from 'react-dom/client'
import {BrowserRouter,Routes,Route} from 'react-router-dom'
import {AuthProvider} from './lib/auth'
import {Layout} from './components/Layout'
import Home from './pages/Home'
import Services from './pages/Services'
import {Login,Register,ForgotPassword} from './pages/Auth'
import {WorkerJoin,WorkerDashboard} from './pages/Worker'
import WorkerJobs from './pages/WorkerJobs'
import {WorkerProfileSettings,WorkerCategorySettings,WorkerSkillSettings,WorkerAvailabilitySettings,WorkerPricingSettings} from './pages/WorkerSettings'
import {HowItWorks,Account,NotFound} from './pages/Info'
import {PostJobUnavailable,Contact,FAQ,Legal} from './pages/Extra'
import {WorkersDirectory,WorkerPublicProfile,MyJobs,WorkerRegistration,CustomerDashboard} from './pages/LegacyPages'
import './styles.css'

function App(){return <AuthProvider><BrowserRouter><Routes><Route element={<Layout/>}>
<Route index element={<Home/>}/><Route path="services" element={<Services/>}/><Route path="how-it-works" element={<HowItWorks/>}/>
<Route path="login" element={<Login/>}/><Route path="register" element={<Register/>}/><Route path="forgot-password" element={<ForgotPassword/>}/>
<Route path="worker/join" element={<WorkerJoin/>}/><Route path="worker-join" element={<WorkerJoin/>}/><Route path="worker-register" element={<WorkerRegistration/>}/><Route path="worker/register" element={<WorkerRegistration/>}/><Route path="worker/dashboard" element={<WorkerDashboard/>}/><Route path="worker/jobs" element={<WorkerJobs/>}/><Route path="worker/profile" element={<WorkerProfileSettings/>}/><Route path="worker/categories" element={<WorkerCategorySettings/>}/><Route path="worker/skills" element={<WorkerSkillSettings/>}/><Route path="worker/availability" element={<WorkerAvailabilitySettings/>}/><Route path="worker/pricing" element={<WorkerPricingSettings/>}/><Route path="post-job" element={<PostJobUnavailable/>}/><Route path="workers" element={<WorkersDirectory/>}/><Route path="worker-profile" element={<WorkerPublicProfile/>}/><Route path="workers/:id" element={<WorkerPublicProfile/>}/><Route path="my-jobs" element={<MyJobs/>}/><Route path="customer/dashboard" element={<CustomerDashboard/>}/><Route path="contact" element={<Contact/>}/><Route path="faq" element={<FAQ/>}/><Route path="privacy" element={<Legal kind="privacy"/>}/><Route path="terms" element={<Legal kind="terms"/>}/>
<Route path="account" element={<Account/>}/><Route path="customer" element={<CustomerDashboard/>}/><Route path="*" element={<NotFound/>}/>
</Route></Routes></BrowserRouter></AuthProvider>}
ReactDOM.createRoot(document.getElementById('root')!).render(<React.StrictMode><App/></React.StrictMode>)
