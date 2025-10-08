import { sb } from '@/lib/supabase';
export async function GET(){
  try{ const rows = await sb('scenarios?select=*'); return Response.json(rows); }
  catch(e:any){ return new Response(JSON.stringify({ error: String(e.message||e) }), { status:500 }); }
}
