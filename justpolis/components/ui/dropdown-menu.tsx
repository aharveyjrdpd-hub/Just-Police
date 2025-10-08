import * as React from 'react';
export function DropdownMenu({ children }:any){ return <div className="relative inline-block">{children}</div>; }
export function DropdownMenuTrigger({ children }:any){ return children; }
export function DropdownMenuContent({ children }:any){ return <div className="absolute right-0 mt-2 w-40 rounded-xl border bg-white shadow">{children}</div>; }
export function DropdownMenuItem({ children, onClick }:any){ return <button onClick={onClick} className="w-full text-left px-3 py-2 text-sm hover:bg-slate-50">{children}</button>; }
