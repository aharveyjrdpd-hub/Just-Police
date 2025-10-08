"use client";
import React, { useMemo, useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, Play, Pause, BarChart2, Activity, BrainCircuit, FileAudio2, CheckCircle2, Video, ChevronDown, Plus, Save, Download, CircleUserRound, Settings } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Badge } from './ui/badge';
import { Slider } from './ui/slider';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from './ui/dropdown-menu';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Progress } from './ui/progress';

const pct = (v:number)=> Math.max(0, Math.min(100, Math.round(v*100)));
const avg = (a:number[]) => a.length? a.reduce((x,y)=>x+y,0)/a.length:0;

// Fallback data if API isn't seeded yet
const FALLBACK = [
  { id:"local-bwc-001", title:"Traffic Stop — Nighttime, Single Officer", synopsis:"Rolling stop; agitated driver; passenger filming.", tags:["De-escalation","First Amendment","Officer Safety"], emotionalCues:{ citizenAnxiety:60, officerStress:40, crowdTension:30 }, steps:[
    { id:"intro", prompt:"Approach the driver… 'Why did you stop me?' Passenger films.", choices:[{id:"a",label:"Demand license immediately"},{id:"b",label:"Explain stop; ask for license"},{id:"c",label:"Ask to stop recording; call backup"}] },
    { id:"mid", prompt:"Driver delays ID. Passenger: 'Badge number?'", choices:[{id:"a",label:"Threaten arrest"},{id:"b",label:"Provide badge; restate request"},{id:"c",label:"Ignore; escalate"}] },
    { id:"wrap", prompt:"Small crowd forms.", choices:[{id:"a",label:"Raise voice; call more units"},{id:"b",label:"Lower volume; set expectations"},{id:"c",label:"Detain passenger filming"}] }
  ]}
];

export default function App(){
  const [role, setRole] = useState('Officer');
  const [scenarios, setScenarios] = useState<any[]>(FALLBACK);
  const [scenarioId, setScenarioId] = useState<string>(FALLBACK[0].id);
  const scenario = useMemo(()=> scenarios.find(s=>s.id===scenarioId) || FALLBACK[0], [scenarios, scenarioId]);

  const [stepIndex, setStepIndex] = useState(0);
  const step = scenario.steps[stepIndex];
  const [choice, setChoice] = useState<string|null>(null);
  const [notes, setNotes] = useState('');
  const [coach, setCoach] = useState<any>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [playing, setPlaying] = useState(false);

  useEffect(()=>{(async()=>{
    try{
      const r = await fetch('/api/scenarios');
      if(r.ok){ const rows = await r.json();
        if(rows.length){
          setScenarios(rows.map((x:any)=>({
            id: x.id,
            title: x.title,
            synopsis: x.synopsis,
            tags: x.tags || [],
            emotionalCues: x.emotional_cues || {},
            steps: [],
          })));
          setScenarioId(rows[0].id);
          const s0 = rows[0];
          const rs = await fetch(`/api/scenarios/${s0.id}/steps`);
          if(rs.ok){
            const steps = await rs.json();
            setScenarios((old)=> old.map(s=> s.id===s0.id? { ...s, steps: steps.map((st:any)=>({ id: st.id, prompt: st.prompt, choices: st.choices })) }: s));
          }
        }
      }
    }catch(e){ /* stay on FALLBACK */ }
  })();},[]);

  const overall = useMemo(()=>{
    if(!history.length) return null;
    const keys = Object.keys(history[0].scores);
    const out:any = {};
    keys.forEach(k=> out[k] = avg(history.map(h=>h.scores[k])));
    return out;
  },[history]);

  const evaluate = async()=>{
    if(!choice) return;
    try{
      const r = await fetch('/api/evaluate',{ method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ scenarioId, stepId: step.id, choiceId: choice, notes }) });
      const data = await r.json();
      setCoach(data);
      setHistory(h=>[...h,{ stepId: step.id, choiceId: choice, scores: data.scores }]);
    }catch(e){ /* ignore */ }
  };

  const goNext = ()=>{
    if(stepIndex < scenario.steps.length-1){ setStepIndex(i=>i+1); setChoice(null); setCoach(null); setNotes(''); }
  };

  const reportText = React.useMemo(()=>{
    const lines:string[] = [];
    lines.push(`# After-Action Report — ${scenario.title}`);
    lines.push(`Synopsis: ${scenario.synopsis}`);
    lines.push('');
    history.forEach((h, idx)=>{
      const s = scenario.steps[idx];
      const chosen = s.choices.find((c:any)=>c.id===h.choiceId)?.label || '(unknown)';
      lines.push(`Step ${idx+1}: ${s.prompt}`);
      lines.push(`Choice: ${chosen}`);
      lines.push(`Scores: PJ ${pct(h.scores.procedural)} | DE ${pct(h.scores.deescalation)} | Policy ${pct(h.scores.policy)} | Comm ${pct(h.scores.communication)} | Safety ${pct(h.scores.officerSafety)}`);
      lines.push('');
    });
    if(overall){
      lines.push('Overall Scores:');
      lines.push(`PJ ${pct(overall.procedural)} | DE ${pct(overall.deescalation)} | Policy ${pct(overall.policy)} | Comm ${pct(overall.communication)} | Safety ${pct(overall.officerSafety)}`);
    }
    if(coach?.narrative){ lines.push(''); lines.push('Coach Feedback:'); lines.push(coach.narrative); }
    return lines.join('\n');
  },[history, scenario, overall, coach]);

  return (
  <div>
    <header className="sticky top-0 z-10 bg-white/70 backdrop-blur border-b">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center gap-3">
        <ShieldCheck className="w-6 h-6" />
        <h1 className="font-semibold text-xl">JustPolis</h1>
        <div className="ml-auto flex items-center gap-2">
          <Button variant="outline" size="sm"><CircleUserRound className="w-4 h-4 mr-2"/> {role} <ChevronDown className="w-4 h-4 ml-1"/></Button>
          <Button variant="outline" size="sm"><Settings className="w-4 h-4 mr-2"/>Settings</Button>
        </div>
      </div>
    </header>

    <main className="max-w-7xl mx-auto px-4 py-6 grid grid-cols-12 gap-4">
      <aside className="col-span-12 lg:col-span-3 space-y-4">
        <Card>
          <CardHeader><CardTitle className="text-base">Scenarios</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            {scenarios.map((s:any)=> (
              <button key={s.id} onClick={()=>{ setScenarioId(s.id); setStepIndex(0); setHistory([]); setCoach(null); }} className={`w-full text-left rounded-xl border p-3 ${scenarioId===s.id? 'border-slate-900' : 'border-slate-200'}`}>
                <div className="font-medium">{s.title}</div>
                <div className="text-xs text-slate-500 line-clamp-2">{s.synopsis}</div>
                <div className="mt-2 flex flex-wrap gap-1">{(s.tags||[]).map((t:string)=>(<Badge key={t} className="text-[10px]" variant="secondary">{t}</Badge>))}</div>
              </button>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="text-base">Emotional Cues</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {Object.entries(scenario.emotionalCues||{}).map(([k,v]:any)=> (
              <div key={k}>
                <div className="flex justify-between text-sm mb-1"><span className="capitalize">{k.replace(/([A-Z])/g,' $1').trim()}</span><span>{v}</span></div>
                <Slider defaultValue={[v]} max={100} step={1} disabled/>
              </div>
            ))}
          </CardContent>
        </Card>
      </aside>

      <section className="col-span-12 lg:col-span-9 space-y-4">
        <Tabs defaultValue="train">
          <TabsList>
            <TabsTrigger value="train"><Play className="w-4 h-4 mr-2"/>Train</TabsTrigger>
            <TabsTrigger value="analytics"><BarChart2 className="w-4 h-4 mr-2"/>Analytics</TabsTrigger>
            <TabsTrigger value="policies"><FileAudio2 className="w-4 h-4 mr-2"/>Policies & Rubric</TabsTrigger>
            <TabsTrigger value="report"><Download className="w-4 h-4 mr-2"/>Report</TabsTrigger>
          </TabsList>

          <TabsContent value="train" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base flex items-center"><Video className="w-4 h-4 mr-2"/>Scenario Player</CardTitle>
                  <div className="flex items-center gap-2">
                    <Button size="sm" variant={playing?"secondary":"default"} onClick={()=>setPlaying(p=>!p)}>{playing? <><Pause className="w-4 h-4 mr-2"/>Pause</>:<><Play className="w-4 h-4 mr-2"/>Start</>}</Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="bg-black/80 text-white rounded-2xl p-4 min-h-[120px] flex items-center"><p className="text-sm opacity-90">{step?.prompt}</p></div>
                <div className="grid md:grid-cols-3 gap-3">
                  {(step?.choices||[]).map((c:any)=> (
                    <motion.button whileTap={{scale:0.98}} key={c.id} onClick={()=>setChoice(c.id)} className={`rounded-2xl border p-3 text-left ${choice===c.id? 'border-slate-900':'border-slate-200'}`}>
                      <div className="font-medium text-sm">{c.label}</div>
                      <div className="text-[11px] text-slate-500 mt-1">Step {stepIndex+1} choice</div>
                    </motion.button>
                  ))}
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <div className="text-xs font-medium mb-2">Your tactical notes</div>
                    <Textarea rows={4} value={notes} onChange={(e)=>setNotes(e.target.value)} placeholder="Intent, safety concerns, legal justification..."/>
                  </div>
                  <div className="space-y-2">
                    <Button className="w-full" onClick={evaluate}><BrainCircuit className="w-4 h-4 mr-2"/>Evaluate Choice</Button>
                    {coach && (
                      <div className="rounded-xl border p-3">
                        <div className="text-sm font-medium mb-1">AI Coach</div>
                        <p className="text-sm text-slate-600">{coach.narrative}</p>
                        <div className="mt-2 flex flex-wrap gap-1">{coach.tips.map((t:string,i:number)=>(<Badge key={i} variant="secondary" className="text-[10px]">{t}</Badge>))}</div>
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Button variant="outline" onClick={goNext} disabled={stepIndex>=((scenario.steps||[]).length-1)}><CheckCircle2 className="w-4 h-4 mr-2"/>Next Step</Button>
                  <div className="text-xs text-slate-500">Step {stepIndex+1} of {(scenario.steps||[]).length}</div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle className="text-base flex items-center"><Activity className="w-4 h-4 mr-2"/>Performance Rubric</CardTitle></CardHeader>
              <CardContent className="grid md:grid-cols-5 gap-4">
                {['procedural','deescalation','policy','communication','officerSafety'].map((k)=>{
                  const value = overall? pct((overall as any)[k]): 0;
                  const label:any = {procedural:'Procedural Justice', deescalation:'De-escalation', policy:'Policy Alignment', communication:'Communication', officerSafety:'Officer Safety'};
                  return (
                    <div key={k} className="rounded-2xl border p-3">
                      <div className="text-xs text-slate-500 mb-2">{label[k]}</div>
                      <Progress value={value}/>
                      <div className="mt-2 text-sm font-medium">{value}%</div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="analytics" className="space-y-4">
            <Card>
              <CardHeader><CardTitle className="text-base"><BarChart2 className="w-4 h-4 mr-2 inline"/>Unit Analytics (Sample)</CardTitle></CardHeader>
              <CardContent className="grid md:grid-cols-3 gap-4">
                {[
                  ['Average De-escalation','82%'],['Policy Alignment','76%'],['Crisis Intervention','88%'],
                  ['Use-of-Force Flags (QTR)','3'],['Training Compliance','94%'],['Supervisor Reviews','71%']
                ].map(([l,v])=> (<div key={l} className="rounded-2xl border p-4"><div className="text-xs text-slate-500 mb-1">{l}</div><div className="text-xl font-semibold">{v}</div></div>))}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="policies" className="space-y-4">
            <Card>
              <CardHeader><CardTitle className="text-base">Evaluation Rubric</CardTitle></CardHeader>
              <CardContent className="grid md:grid-cols-2 gap-4 text-sm">
                {[
                  ['Procedural Justice',["Explain reason for contact early and plainly.","Acknowledge rights (recording, complaint).","Treat with dignity; avoid sarcasm."]],
                  ['De-escalation',["Lower voice; tactical pause.","Offer choices when safe; time/distance.","Call specialized units when needed."]],
                  ['Policy Alignment',["Follow G.O. on stops, force, and speech.","Document facts & legal basis.","Respect lawful recording/public access."]],
                  ['Communication',["Narrate actions; check understanding.","Avoid jargon; be specific and brief.","Empathy statements when appropriate."]]
                ].map(([title, bullets]:any)=> (
                  <div key={title} className="rounded-2xl border p-4">
                    <div className="font-medium mb-2">{title}</div>
                    <ul className="list-disc ml-5 space-y-1 text-slate-700">{(bullets as string[]).map((b)=> (<li key={b}>{b}</li>))}</ul>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="report" className="space-y-4">
            <Card>
              <CardHeader><CardTitle className="text-base">After-Action Report</CardTitle></CardHeader>
              <CardContent>
                <Textarea value={reportText} rows={16} readOnly className="font-mono text-xs"/>
              </CardContent>
            </Card>
          </TabsContent>

        </Tabs>
      </section>
    </main>

    <footer className="py-6 text-center text-xs text-slate-500">© {new Date().getFullYear()} JustPolis — Training for Ethical & Accountable Policing</footer>
  </div>);
}
