import * as React from 'react';
const cls = (...a:string[])=> a.filter(Boolean).join(' ');
export function Button({ className, variant='default', size='md', ...props }: any){
  const base = 'inline-flex items-center justify-center rounded-2xl border px-3 py-2 text-sm transition';
  const variants:any = {
    default: 'bg-slate-900 text-white border-slate-900 hover:opacity-90',
    outline: 'bg-white text-slate-900 border-slate-300 hover:bg-slate-50',
    secondary: 'bg-slate-700 text-white border-slate-700 hover:opacity-90'
  };
  return <button className={cls(base, variants[variant], className)} {...props}/>;
}
