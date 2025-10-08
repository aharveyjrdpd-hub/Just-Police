import { sb } from '@/lib/supabase';
export async function GET(_:Request, { params }:{ params:{ id:string }}){
  try{ const rows = await sb(`scenario_steps?select=*&scenario_id=eq.${params.id}&order=order_idx.asc`); return Response.json(rows); }
  catch(e:any){ return new Response(JSON.stringify({ error: String(e.message||e) }), { status:500 }); }
}
