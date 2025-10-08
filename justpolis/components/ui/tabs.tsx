import * as React from 'react';
export function Tabs({ children, defaultValue }:any){ return <div data-default={defaultValue}>{children}</div>; }
export function TabsList({ children }:any){ return <div className="inline-flex rounded-xl border bg-white p-1 gap-1">{children}</div>; }
export function TabsTrigger({ children, value }:any){ return <button className="px-3 py-1.5 rounded-lg text-sm hover:bg-slate-50" data-value={value}>{children}</button>; }
export function TabsContent({ children }:any){ return <div className="mt-3">{children}</div>; }
