import type {ReactNode} from 'react'
import {LoaderCircle, AlertCircle, CheckCircle2} from 'lucide-react'
export function Button({children,loading=false,...props}:{children:ReactNode;loading?:boolean;className?:string;type?:'button'|'submit';disabled?:boolean;onClick?:()=>void}) {
  return <button {...props} disabled={props.disabled||loading} className={`btn btn-primary ${props.className||''}`}>{loading?<LoaderCircle className="spin" size={17}/>:children}</button>
}
export function Notice({kind='error',children}:{kind?:'error'|'success'|'info';children:ReactNode}) {
  const Icon=kind==='success'?CheckCircle2:AlertCircle
  return <div className={`notice ${kind}`} role="status"><Icon size={18}/><span>{children}</span></div>
}
export function Loading({label='Loading'}:{label?:string}) {return <div className="loading"><LoaderCircle className="spin"/><span>{label}…</span></div>}
export function Empty({title,copy,action}:{title:string;copy:string;action?:ReactNode}) {return <div className="empty-state"><div className="empty-icon">⌕</div><h3>{title}</h3><p>{copy}</p>{action}</div>}
