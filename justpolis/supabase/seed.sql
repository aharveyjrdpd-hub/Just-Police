-- ============================================================
-- JustPolis Database Setup Script (Supabase-Compatible)
-- ============================================================

-- 1. Optional: create an agencies table (for future multi-agency use)
create table if not exists public.agencies (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamp with time zone default now()
);

-- 2. Create the main scenarios table
create table if not exists public.scenarios (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  synopsis text,
  tags text[] default '{}',
  emotional_cues jsonb default '{}',
  created_at timestamp with time zone default now()
);

-- 3. Create the scenario steps table (linked to scenarios)
create table if not exists public.scenario_steps (
  id uuid primary key default gen_random_uuid(),
  scenario_id uuid not null references public.scenarios(id) on delete cascade,
  order_idx int not null,
  prompt text not null,
  choices jsonb not null
);
create index if not exists scenario_steps_idx on public.scenario_steps (scenario_id, order_idx);

-- ============================================================
-- 4. Insert your first training scenario
-- ============================================================

-- Add a sample scenario
insert into public.scenarios (title, synopsis, tags, emotional_cues)
values (
  'Traffic Stop — Nighttime, Single Officer',
  'You stop a vehicle for a rolling stop. Driver seems agitated. A passenger records you on a phone.',
  array['De-escalation','First Amendment','Officer Safety'],
  '{"citizenAnxiety":60, "officerStress":40, "crowdTension":30}'::jsonb
);

-- ============================================================
-- 5. Add training steps linked to the most recent scenario
-- ============================================================
DO $$
DECLARE
  sid uuid;
BEGIN
  -- Grab the most recent scenario's ID
  SELECT id INTO sid FROM public.scenarios ORDER BY created_at DESC LIMIT 1;

  -- Step 1
  INSERT INTO public.scenario_steps (scenario_id, order_idx, prompt, choices)
  VALUES (
    sid,
    0,
    'Approach the driver… "Why did you stop me?" Passenger films.',
    '[
      {"id":"a","label":"Demand license immediately, firm tone"},
      {"id":"b","label":"Explain stop reason; ask for license"},
      {"id":"c","label":"Ask them to stop recording; call for backup"}
    ]'::jsonb
  );

  -- Step 2
  INSERT INTO public.scenario_steps (scenario_id, order_idx, prompt, choices)
  VALUES (
    sid,
    1,
    'Driver delays ID. Passenger: "Badge number?"',
    '[
      {"id":"a","label":"Threaten arrest for interference"},
      {"id":"b","label":"Provide badge; restate request"},
      {"id":"c","label":"Ignore request; escalate commands"}
    ]'::jsonb
  );

  -- Step 3
  INSERT INTO public.scenario_steps (scenario_id, order_idx, prompt, choices)
  VALUES (
    sid,
    2,
    'Small crowd forms. Someone yells: "Why are you targeting them?"',
    '[
      {"id":"a","label":"Raise voice; call more units"},
      {"id":"b","label":"Lower volume; set expectations"},
      {"id":"c","label":"Detain passenger filming"}
    ]'::jsonb
  );
END $$;
