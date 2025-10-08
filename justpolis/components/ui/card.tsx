export function Card({ className='', ...props }: any){ return <div className={`rounded-2xl border bg-white shadow-sm ${className}`} {...props}/> }
export function CardHeader({ className='', ...props }: any){ return <div className={`p-4 border-b ${className}`} {...props}/> }
export function CardTitle({ className='', ...props }: any){ return <div className={`font-semibold ${className}`} {...props}/> }
export function CardContent({ className='', ...props }: any){ return <div className={`p-4 space-y-2 ${className}`} {...props}/> }
