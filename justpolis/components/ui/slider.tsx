export function Slider({ defaultValue=[0], max=100 }:any){
  return <div className="h-2 bg-slate-200 rounded-full"><div className="h-2 bg-slate-900 rounded-full" style={{ width: `${(defaultValue[0]/max)*100}%`}}/></div>;
}
