export function Progress({ value=0 }:any){ return <div className="h-2 bg-slate-200 rounded-full"><div className="h-2 bg-slate-900 rounded-full" style={{ width:`${value}%`}}/></div>; }
