export function Badge({ className='', variant='default', ...props }:any){
  const styles:any = { default:'bg-slate-900 text-white', secondary:'bg-slate-100 text-slate-700 border' };
  return <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs border ${styles[variant]} ${className}`} {...props}/>
}
