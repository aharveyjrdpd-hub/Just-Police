export async function sb(path:string, init: RequestInit = {}){
  const url = `${process.env.SUPABASE_URL}/rest/v1/${path}`;
  const headers = {
    apikey: process.env.SUPABASE_SERVICE_ROLE as string,
    Authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE}`,
    'Content-Type': 'application/json',
    Prefer: 'return=representation',
    ...(init.headers||{})
  } as any;
  const res = await fetch(url, { ...init, headers, cache:'no-store' });
  if(!res.ok){ throw new Error(`Supabase error ${res.status}: ${await res.text()}`); }
  return res.json();
}
