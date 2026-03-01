-- Organizations
create table if not exists organizations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  name text not null,
  type text check (type in ('nonprofit','church','community')) default 'nonprofit',
  created_at timestamptz default now()
);
alter table organizations enable row level security;
create policy "org_owner" on organizations for all using (user_id = auth.uid());

-- Donors
create table if not exists donors (
  id uuid primary key default gen_random_uuid(),
  org_id uuid references organizations not null,
  first_name text not null,
  last_name text not null,
  email text,
  phone text,
  source text check (source in ('online','event','mail','referral','other')) default 'other',
  first_gift_date date,
  notes text,
  created_at timestamptz default now()
);
alter table donors enable row level security;
create policy "donor_owner" on donors for all using (
  org_id in (select id from organizations where user_id = auth.uid())
);

-- Donations
create table if not exists donations (
  id uuid primary key default gen_random_uuid(),
  org_id uuid references organizations not null,
  donor_id uuid references donors not null,
  amount numeric(10,2) not null,
  date date not null default current_date,
  campaign text,
  method text check (method in ('cash','check','card','online','recurring')) default 'online',
  recurring boolean default false,
  notes text,
  created_at timestamptz default now()
);
alter table donations enable row level security;
create policy "donation_owner" on donations for all using (
  org_id in (select id from organizations where user_id = auth.uid())
);

-- Campaigns
create table if not exists campaigns (
  id uuid primary key default gen_random_uuid(),
  org_id uuid references organizations not null,
  name text not null,
  goal_amount numeric(10,2),
  start_date date,
  end_date date,
  created_at timestamptz default now()
);
alter table campaigns enable row level security;
create policy "campaign_owner" on campaigns for all using (
  org_id in (select id from organizations where user_id = auth.uid())
);

-- Outreach Log
create table if not exists outreach_log (
  id uuid primary key default gen_random_uuid(),
  org_id uuid references organizations not null,
  donor_id uuid references donors not null,
  type text check (type in ('email','call','letter','visit')) default 'email',
  notes text,
  date date not null default current_date,
  created_at timestamptz default now()
);
alter table outreach_log enable row level security;
create policy "outreach_owner" on outreach_log for all using (
  org_id in (select id from organizations where user_id = auth.uid())
);
