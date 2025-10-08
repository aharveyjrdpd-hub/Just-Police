export async function POST(req:Request){
  try{
    const { choiceId } = await req.json();
    const quality = ({ a:.45, b:.9, c:.2 } as any)[choiceId] ?? .5;
    const scores = {
      procedural: quality,
      deescalation: quality,
      policy: Math.max(0, quality - .05),
      communication: Math.min(1, quality + .05),
      officerSafety: quality
    };
    const narrative = quality>.75? 'Strong decision. Clear explanation, acknowledgment of rights, and calm cadence.'
      : quality>.5? 'Adequate decision with room to improve clarity and options.'
      : 'High escalation risk. Add brief legal basis and set expectations calmly.';
    const tips = ['Explain reason for contact early.','Acknowledge lawful recording; set distance.','Narrate actions; check understanding.'];
    return Response.json({ scores, narrative, tips });
  }catch(e:any){
    return new Response(JSON.stringify({ error: String(e.message||e) }), { status:400 });
  }
}
